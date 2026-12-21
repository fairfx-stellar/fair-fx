#!/usr/bin/env bash
# Puts the API of the commit that is checked out on Google Cloud, as a public Cloud Run service over the
# collector's database. It reads through a login of its own that may only read, made by the owner of the
# tables and not by gcloud: a login gcloud makes is a member of cloudsqlsuperuser, which owns the database.
# It creates only what is missing, so it is safe to run again: it never replaces the login's password.
#
#   FAIRFX_GCP_PROJECT=my-project deploy/api/deploy.sh
#
# Before the first run: the collector's cloud setup has made the project, the image repository, the
# database, the login that owns its tables and the secret that holds that login's DATABASE_URL. Its
# scripts are on the branch feat/cloud-scripts, not yet in dev.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$HERE/../.." && pwd)"

: "${FAIRFX_GCP_PROJECT:?set FAIRFX_GCP_PROJECT to the id of your Google Cloud project}"
PROJECT="$FAIRFX_GCP_PROJECT"
REGION="${FAIRFX_GCP_REGION:-us-east4}"
REGISTRY="${REGION}-docker.pkg.dev"
IMAGE_REPOSITORY="${FAIRFX_IMAGE_REPOSITORY:-fairfx}"
SQL_INSTANCE="${FAIRFX_SQL_INSTANCE:-fairfx-db}"
SQL_CONNECTION="${PROJECT}:${REGION}:${SQL_INSTANCE}"
DATABASE="${FAIRFX_DATABASE:-fairfx}"
# The collector's: the login that applies the migrations owns the tables, so only it can share them.
OWNER_URL_SECRET="${FAIRFX_DATABASE_URL_SECRET:-collector-database-url}"
OWNER_ACCOUNT="${FAIRFX_RUN_ACCOUNT:-collector-run}@${PROJECT}.iam.gserviceaccount.com"
API_LOGIN="${FAIRFX_API_LOGIN:-api}"
API_URL_SECRET="${FAIRFX_API_DATABASE_URL_SECRET:-api-database-url}"
API_ACCOUNT_NAME="${FAIRFX_API_ACCOUNT:-api-run}"
API_ACCOUNT="${API_ACCOUNT_NAME}@${PROJECT}.iam.gserviceaccount.com"
SERVICE="${FAIRFX_API_SERVICE:-api}"
GRANT_JOB="${FAIRFX_API_GRANT_JOB:-api-grant}"
# Cloud Run's front end connects from this range and names the client in X-Forwarded-For.
TRUSTED_PROXIES="${FAIRFX_API_TRUSTED_PROXIES:-169.254.0.0/16}"
# Every session of the login starts read-only, as a second lock behind its grants.
READ_ONLY_OPTIONS='options=-c%20default_transaction_read_only%3Don'

export CLOUDSDK_CORE_PROJECT="$PROJECT"
export CLOUDSDK_CORE_DISABLE_PROMPTS=1

say() {
  printf '\n== %s\n' "$*"
}

exists() {
  "$@" > /dev/null 2>&1
}

for tool in gcloud docker git openssl; do
  command -v "$tool" > /dev/null || {
    echo "$tool is not installed" >&2
    exit 1
  }
done

if [[ -n "$(git -C "$REPO_ROOT" status --porcelain)" ]]; then
  echo "The working tree has changes. Commit or stash them: the image is tagged with the commit." >&2
  exit 1
fi
COMMIT="$(git -C "$REPO_ROOT" rev-parse --short HEAD)"
IMAGE="${REGISTRY}/${PROJECT}/${IMAGE_REPOSITORY}/api:${COMMIT}"

say "The secret $API_URL_SECRET, with the URL and password of the login $API_LOGIN"
if exists gcloud secrets describe "$API_URL_SECRET"; then
  echo "The secret exists, so the password is left as it is."
else
  password="$(openssl rand -hex 24)"
  printf 'postgresql://%s:%s@/%s?host=/cloudsql/%s&%s' "$API_LOGIN" "$password" "$DATABASE" "$SQL_CONNECTION" "$READ_ONLY_OPTIONS" \
    | gcloud secrets create "$API_URL_SECRET" --replication-policy=automatic --data-file=-
  unset password
fi

say "Service account $API_ACCOUNT_NAME"
exists gcloud iam service-accounts describe "$API_ACCOUNT" \
  || gcloud iam service-accounts create "$API_ACCOUNT_NAME" --display-name="Runs the API service"
gcloud projects add-iam-policy-binding "$PROJECT" \
  --member="serviceAccount:${API_ACCOUNT}" --role=roles/cloudsql.client --condition=None > /dev/null
gcloud secrets add-iam-policy-binding "$API_URL_SECRET" \
  --member="serviceAccount:${API_ACCOUNT}" --role=roles/secretmanager.secretAccessor > /dev/null
# The owner's account reads it too, to make the login with that password.
gcloud secrets add-iam-policy-binding "$API_URL_SECRET" \
  --member="serviceAccount:${OWNER_ACCOUNT}" --role=roles/secretmanager.secretAccessor > /dev/null

say "Build $IMAGE"
docker build --platform linux/amd64 --file "$REPO_ROOT/deploy/collector/Dockerfile" --tag "$IMAGE" "$REPO_ROOT"
gcloud auth configure-docker "$REGISTRY" --quiet
docker push "$IMAGE"

say "Make $API_LOGIN a login that only reads, as the owner of the tables"
gcloud run jobs deploy "$GRANT_JOB" \
  --image="$IMAGE" \
  --region="$REGION" \
  --service-account="$OWNER_ACCOUNT" \
  --set-cloudsql-instances="$SQL_CONNECTION" \
  --set-secrets="DATABASE_URL=${OWNER_URL_SECRET}:latest,API_DATABASE_URL=${API_URL_SECRET}:latest" \
  --command=node \
  --args=apps/api/dist/grant-main.js \
  --max-retries=0 \
  --task-timeout=120s \
  --cpu=1 \
  --memory=512Mi \
  --tasks=1
gcloud run jobs execute "$GRANT_JOB" --region="$REGION" --wait

say "Serve it as $SERVICE"
# One instance at most: the rate limit is counted in the memory of the process.
gcloud run deploy "$SERVICE" \
  --image="$IMAGE" \
  --region="$REGION" \
  --service-account="$API_ACCOUNT" \
  --set-cloudsql-instances="$SQL_CONNECTION" \
  --set-secrets="DATABASE_URL=${API_URL_SECRET}:latest" \
  --set-env-vars="HOST=0.0.0.0,TRUSTED_PROXIES=${TRUSTED_PROXIES}" \
  --command=node \
  --args=apps/api/dist/main.js \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=1 \
  --cpu=1 \
  --memory=512Mi

say "Done. The API of $COMMIT answers at $(gcloud run services describe "$SERVICE" --region="$REGION" --format='value(status.url)')"
