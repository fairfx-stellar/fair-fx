#!/usr/bin/env bash
# Puts the dashboard of the commit that is checked out on Google Cloud, as a public Cloud Run service. It
# reads the public API only, so its service account is granted nothing. It creates only what is missing,
# so it is safe to run again.
#
#   FAIRFX_GCP_PROJECT=my-project deploy/dashboard/deploy.sh
#
# Before the first run: the image repository of the collector's cloud setup exists, and the API answers.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$HERE/../.." && pwd)"

: "${FAIRFX_GCP_PROJECT:?set FAIRFX_GCP_PROJECT to the id of your Google Cloud project}"
PROJECT="$FAIRFX_GCP_PROJECT"
REGION="${FAIRFX_GCP_REGION:-us-east4}"
REGISTRY="${REGION}-docker.pkg.dev"
IMAGE_REPOSITORY="${FAIRFX_IMAGE_REPOSITORY:-fairfx}"
ACCOUNT_NAME="${FAIRFX_DASHBOARD_ACCOUNT:-dashboard-run}"
ACCOUNT="${ACCOUNT_NAME}@${PROJECT}.iam.gserviceaccount.com"
SERVICE="${FAIRFX_DASHBOARD_SERVICE:-dashboard}"
# Empty: the dashboard reads the public API it was built against.
API_URL="${FAIRFX_API_URL:-}"

export CLOUDSDK_CORE_PROJECT="$PROJECT"
export CLOUDSDK_CORE_DISABLE_PROMPTS=1

say() {
  printf '\n== %s\n' "$*"
}

exists() {
  "$@" > /dev/null 2>&1
}

for tool in gcloud docker git; do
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
IMAGE="${REGISTRY}/${PROJECT}/${IMAGE_REPOSITORY}/dashboard:${COMMIT}"

say "Service account $ACCOUNT_NAME, with no role"
if ! exists gcloud iam service-accounts describe "$ACCOUNT"; then
  gcloud iam service-accounts create "$ACCOUNT_NAME" --display-name="FairFX dashboard"
fi

say "Build $IMAGE"
docker build --platform linux/amd64 --file "$REPO_ROOT/deploy/dashboard/Dockerfile" --tag "$IMAGE" "$REPO_ROOT"
gcloud auth configure-docker "$REGISTRY" --quiet
docker push "$IMAGE"

say "Serve it as $SERVICE"
# One instance at most: it keeps the API's answers in its own cache, and every visitor shares its
# address against the API's limit, so a second instance would only ask twice.
gcloud run deploy "$SERVICE" \
  --image="$IMAGE" \
  --region="$REGION" \
  --service-account="$ACCOUNT" \
  ${API_URL:+--set-env-vars="FAIRFX_API_URL=${API_URL}"} \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=1 \
  --cpu=1 \
  --memory=512Mi

say "Done. The dashboard of $COMMIT answers at $(gcloud run services describe "$SERVICE" --region="$REGION" --format='value(status.url)')"
