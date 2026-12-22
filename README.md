# fair-fx

FX execution check for stablecoin payments on Stellar.

## What it is

A payment app that converts USDC to EURC gets the rate of whatever liquidity sits in one pool or order
book at that moment. That is not the foreign exchange rate, and neither the app nor its user sees the
difference. FairFX measures it, so the app can answer three questions:

1. How far is each Stellar venue from the FX rate, for this amount, right now?
2. What is the largest amount I can swap and stay inside my limit?
3. Can the swap fail by itself when the rate is worse than my limit?

It does so by asking each venue what a swap would pay (a quote), reading the FX rate from an oracle (the
reference), and expressing the gap in basis points (the shortfall).

## Status

Early. The collector runs on mainnet every 5 minutes: Cloud Scheduler starts it as a Cloud Run job, set up
outside this repo. The API that reads the stored measurements is public at
https://api-453742152970.us-east4.run.app, with its reference at [`/v1/docs`](https://api-453742152970.us-east4.run.app/v1/docs): a Cloud Run service
over the same database, put there by `deploy/api/deploy.sh`.

| Part | What it does | State |
| --- | --- | --- |
| Venue quotes | Asks SDEX and the Classic AMM, Soroswap and Aquarius what a swap would pay | Built |
| Reference rate | Reads the fiat FX rate from the Reflector feed | Built |
| Rate math | Reference output, shortfall and the lowest output a limit allows, in integers | Built |
| Storage | Postgres schema and the write of one collector run | Built |
| Collector | Takes the quotes and the reference of one 5 minute slot and stores them as a run | Built; runs every 5 minutes on Cloud Run, or once by hand |
| Guard | The `fx_guard` Soroban contract, which makes a swap fail past a limit | Started: the oracle is fixed at deployment, an owner sets and removes one policy per direction, `floor` and `check` read the FX rate against it, and `guarded_swap` undoes a swap that paid under the floor; deployed on testnet by `pnpm deploy:testnet`, where `fairfx swap` and the rule matrix (`pnpm e2e:testnet`) run against it |
| SDK, CLI | `fairfx quote`: what each venue would pay for one swap now, compared with the FX rate. `fairfx policy set`, `policy show`, `floor`, `check`: set an `fx_guard` policy and see what it allows. `fairfx swap`: swap through `guarded_swap` (Soroswap), or as an SDEX path payment with the floor as `destMin` | `quote`; the guard reads run against testnet by simulation; `policy set` and `swap` sign with `FAIRFX_SECRET_KEY` and send on testnet only; `swap` goes through Soroswap (Mode A) and SDEX (Mode B), not yet through Aquarius |
| API | Read-only REST over the stored runs: what each venue paid for a size, the largest size inside a limit, a history, a health check and the stored quotes as CSV, with a limit on requests per address. It describes itself as a page and as an OpenAPI document | Built; live on Cloud Run |
| Dashboard | How a person reads the stored measurements, and swaps under a limit with their own wallet: the rates pages, the swap, the limits, what was done, the documentation and a landing page | Built; swaps and limits on testnet only. Live, without the newest pages until the next deploy, at https://dashboard-453742152970.us-east4.run.app |

## Try it with Docker only

Nothing to install but Docker. One command starts a Postgres server, applies the migrations, and does
one collector run on mainnet:

```sh
docker compose run --rm --build --quiet-build collector
```

- It prints one JSON line. `"outcome":"written"` means the run is stored, with 60 quotes when every
  venue answers. It reads mainnet only and sends no transaction.
- Run it again in the same 5 minute slot and it reports `slot_taken`: a slot is stored once.
- The first run downloads two images and builds a third, so it is the slow one. A later run reuses them.

Look at what was stored, then remove the server and its data:

```sh
docker compose exec postgres psql --username postgres --dbname fairfx \
  --command 'SELECT slot, reference_state, ledger FROM run ORDER BY slot' \
  --command 'SELECT venue, direction, amount_in, amount_out, shortfall_bps FROM quote_sample LIMIT 12'
docker compose down --volumes
```

- The server listens on `127.0.0.1:5433`, so `psql` or a database tool on this machine can read it at
  `postgres://postgres:local@127.0.0.1:5433/fairfx`. The password is for this throwaway server only.
- `--build` rebuilds the image when the code changed, so the run is always the code that is checked out.
- With pnpm installed, the same three steps are `pnpm local:collect`, `pnpm local:psql` and
  `pnpm local:down`.

## Setup

To work on the code: Node 26 and pnpm 12. For the contracts: rustup, which installs the Rust version in
`rust-toolchain.toml`, and stellar-cli 30 to build them to wasm.

```sh
pnpm install
pnpm check
```

`pnpm check` runs audit, lint, typecheck, the dependency rules and the tests. The tests of `packages/db`,
`apps/collector` and `apps/api` start a Postgres server in a container, so Docker has to be running.

CI runs on git.anth.ing, which reads `.gitea/workflows` only. A pull request and a push to `dev` run the
`ci` workflow, in two jobs: `checks` (audit, lint, typecheck, the dependency rules, every test and the
dashboard build) and `secrets` (a scan for secrets). The other workflows run only when something they
cover changes:

| Workflow | Runs when a change touches | What it does |
| --- | --- | --- |
| `contracts` | `contracts/`, `spec/vectors/` | format, clippy, tests, wasm build |
| `collector-image` | a package, the API, the collector, `config/` | builds the collector image and starts it |
| `e2e` | `tests/e2e/`, `config/networks.json`; on `dev` also `core`, `sdk`, `venues` and the rest of `config/` | the rule matrix on testnet (`pnpm e2e:testnet`), its table in the run's summary |

`e2e` also runs by hand. Each job gets the Docker daemon that runs inside the runner's container, not the
host's. The `smoke` workflow runs every night (see Commands). `.github/workflows` holds the same workflows
for GitHub Actions.

## Commands

Run from the repo root.

```sh
pnpm check                                     # check:repo, then test
pnpm check:repo                                # audit, lint, typecheck and deps: no tests
pnpm lint                                      # ESLint
pnpm typecheck                                 # tsc on every package
pnpm deps                                      # which package may import which
pnpm test                                      # the tests of every package
pnpm --filter @fair-fx/venues test             # the tests of one package
pnpm --filter @fair-fx/venues test aquarius    # only the test files with "aquarius" in their name
pnpm test:smoke                                # live read-only calls to mainnet and testnet
pnpm db:migrate                                # apply the migrations to the database at DATABASE_URL
pnpm build                                     # compile every package to dist/, needed before pnpm collect
pnpm collect                                   # one collector run on mainnet, stored at DATABASE_URL
pnpm --silent export:csv --pair USDC/EURC --from 2026-11-26 --to 2026-11-27 > quotes.csv   # stored quotes as CSV
pnpm api                                       # the read-only API over the database at DATABASE_URL, on 127.0.0.1:8080
pnpm fairfx quote --pair USDC/EURC --amount 10000   # what each venue pays now, against the FX rate
pnpm fairfx check --owner G... --pair USDC/EURC --amount 100 --out 91.8 --network testnet   # would the guard accept it
FAIRFX_SECRET_KEY=S... pnpm fairfx swap --owner G... --pair USDC/EURC --amount 100 --venue soroswap --network testnet   # swap through the guard
FAIRFX_SECRET_KEY=S... pnpm fairfx swap --owner G... --pair USDC/EURC --amount 100 --venue sdex --network testnet       # path payment, destMin = floor
pnpm build && pnpm e2e:testnet                 # the fx_guard rule matrix on testnet, with fresh accounts and tokens
pnpm local:collect                             # the same run in Docker, with its own Postgres server
pnpm local:psql                                # psql in that server
pnpm local:down                                # remove that server and its data
```

The contracts are a Cargo workspace of their own. Run from `contracts/`:

```sh
cargo test                                     # the unit tests of every contract
cargo clippy --all-targets -- -D warnings      # lints, warnings fail
cargo fmt --all                                # format; add --check to only report
stellar contract build                         # wasm in target/wasm32v1-none/release/
```

Add `--reporter=verbose` to a test command to see each test by name. The smoke tests call public
third-party endpoints, so one failure can mean an endpoint is down: run them again before trusting it.
The `smoke` workflow runs them every night at 02:23 UTC, with one collector run on mainnet from the
image into a throwaway database. They include the live API, which answers from the production database.
[`packages/db/README.md`](packages/db/README.md) has the steps for a local database.

### One collector run

```sh
export DATABASE_URL=postgres://postgres:local@127.0.0.1:5433/fairfx   # a migrated database
pnpm build
pnpm collect
```

- It reads mainnet only and sends no transaction. It quotes every pair of `config/pairs.json` both
  ways at every venue, reads the reference prices, then the latest ledger, and stores one run.
- It prints one JSON line on standard output: the slot, the ledger's close time and how far it was
  from this machine's clock, the age of each price, and how each venue answered. A failure prints one
  `run_failed` line on standard error and exits with 1.
- A second run in the same 5 minute slot stores nothing and reports `slot_taken`, with exit code 0.
- `DATABASE_URL` can also go in a `.env` file at the repo root. `FAIRFX_NETWORK` (default `mainnet`)
  and `FAIRFX_CONFIG_DIR` (default the repo's `config/`) are optional.
- This machine's clock must be kept in time (NTP): a run whose clock is more than 30 seconds from the
  ledger's is stored as `unknown`.

### Export the stored quotes as CSV

```sh
export DATABASE_URL=postgres://postgres:local@127.0.0.1:5433/fairfx
pnpm build
pnpm --silent export:csv --pair USDC/EURC --from 2026-11-26 --to 2026-11-27 > quotes.csv
```

- One line per stored quote of the pair in the runs whose slot is in `[--from, --to)`, with the run's
  columns and the Reflector price of the pair's currency other than USD (empty when the run has none).
- `--from` and `--to` are a day (midnight UTC) or a time with its offset, like `2026-11-27T08:20:00Z`.
- `--silent` keeps pnpm's own banner out of the file. The CSV goes to standard output; one `export` line
  with the row count, or one `export_failed` line and exit code 1, goes to standard error. A failed
  export leaves an incomplete file.
- It reads only, and pages through the runs one day at a time, so a long range does not fill memory.

### The API

It is live at https://api-453742152970.us-east4.run.app: the reference page is [`/v1/docs`](https://api-453742152970.us-east4.run.app/v1/docs).
To run it on this machine:

```sh
export DATABASE_URL=postgres://postgres:local@127.0.0.1:5433/fairfx   # a migrated database with runs in it
pnpm build
pnpm api
curl 'http://127.0.0.1:8080/v1/rates?pair=USDC/EURC&direction=base_to_quote&amount=10000'
```

| Endpoint | Answers with |
| --- | --- |
| `GET /v1/pairs` | The pairs with their pinned tokens, the ladder and the directions |
| `GET /v1/rates?pair=&direction=&amount=` | Per venue: what it paid for the amount, the rate, the shortfall and the status, with the reference price |
| `GET /v1/safe-size?pair=&direction=&max_shortfall_bps=` | Per venue: the largest rung inside the limit, every smaller rung being inside it too |
| `GET /v1/history?pair=&direction=&venue=&amount=&from=&to=` | What one venue paid for the amount, run after run, over at most 7 days |
| `GET /v1/health` | When the latest run started, and how many quotes each venue answered `ok`, `no_route` or `error` |
| `GET /v1/export.csv?pair=&from=&to=` | Every stored quote of the pair in the range as CSV, over at most 31 days |
| `GET /v1/docs` | The reference as a page: every endpoint with its parameters, the fields of its answer and its errors |
| `GET /v1/openapi.json` | The same reference as an OpenAPI 3.1 document, for a tool |

- The reference is written from the schemas the endpoints read and answer through, and from the pairs,
  the ladder and the limits the server was started with, so it describes the API that is running. The
  page is plain HTML: it loads nothing and runs no script.
- It reads the database only: it calls no venue and sends no transaction. `/v1/rates`, `/v1/safe-size` and
  `/v1/health` answer from the run with the latest slot and carry `run_time`, when that run started.
- `stale` is `true` once that run started more than 15 minutes ago. `reference_state` says what the run
  could tell about its reference price: only a `fresh` or `closed` run has a shortfall.
- Amounts are decimal strings in whole units of their token. `amount` must be a rung of the ladder,
  because only the rungs are quoted. A quote with no amount keeps its status and its cause, and is never
  shown as zero.
- `/v1/export.csv` answers with the file `pnpm export:csv` writes for the same pair and range, both
  directions and every venue in it. A range with no run is the header line alone. The server reads 4
  hours of runs at a time, so an export of 31 days, about 124 MB for one pair, is never in memory whole.
  If the database fails after the first lines were sent, the connection is cut and the file is
  incomplete: a client must treat a download that did not end cleanly as failed.
- A request it cannot answer gets `{"error":{"code","message"}}`: 400 for a parameter that is missing,
  unknown or wrong, or a URL it cannot decode, 404 for another path or method, 429 with `rate_limited`
  for an address over its limit, 503 with `no_run` while no run is stored or with `busy` while too many
  exports are under way, 500 otherwise. A 500 never says why; the cause is in the server's log.
- One address gets `RATE_LIMIT_PER_MINUTE` requests a minute (default `120`) over every path but the
  export, and `EXPORT_LIMIT_PER_HOUR` requests to the export an hour (default `10`). A request that is
  refused counts too. A 429 carries `retry-after`, the seconds to wait. The counts are kept in the memory of the process: they start again when it restarts,
  and two servers would each count on their own.
- At most `EXPORTS_AT_ONCE` exports (default `5`) are under way at once, whoever asked for them, because
  each holds a page of rows in memory. An export whose client stops reading is cut after one to two
  minutes. When the server stops, it cuts every export under way.
- A read the database does not answer in 15 seconds fails with a 500.
- Behind a proxy or a load balancer, set `TRUSTED_PROXIES` to its addresses: IPs or CIDR ranges with
  commas between, like `10.0.0.0/8`. The API then counts the client the proxy names in
  `X-Forwarded-For`. Left unset, no header is believed and every client behind the proxy shares one
  count. Never name an address a client can connect from: it could then give itself any address. A
  value that is not an address stops the start with an `api_failed` line that repeats it.
- A page on any site may read every answer, errors and 429s included, with `retry-after` and the
  `x-ratelimit-*` headers: each answer carries `access-control-allow-origin: *`, and a preflight gets a
  204 for GET and HEAD with any header. The API takes no cookie and no key, so a page reads nothing it
  could not fetch itself.
- `HOST` (default `127.0.0.1`) and `PORT` (default `8080`) say where it listens. `DATABASE_URL`,
  `FAIRFX_NETWORK` and `FAIRFX_CONFIG_DIR` are read as the collector reads them.
- [`packages/api-schema`](packages/api-schema) has the shape of every response, as types and as schemas
  that check one.

### Quote a swap now

```sh
pnpm build
pnpm --silent fairfx quote --pair USDC/EURC --amount 10000
```

```text
USDC/EURC base_to_quote, 10000.0000000 USDC to EURC
Reference EUR 1.08237240119603 USD, set 2026-12-04T02:50:00.000Z, 47 s old at ledger 65813304
Reference state: fresh
At the FX rate: 9238.9643240 EURC
sdex      9224.6295181 EURC  0.16% less (-14.3348059 EURC)
soroswap  8912.4630417 EURC  3.54% less (-326.5012823 EURC)
aquarius  9178.5067587 EURC  0.66% less (-60.4575653 EURC)
Quotes, not executed trades. Assumes 1 USDC = 1 USD and 1 EURC = 1 EUR.
```

- Reads mainnet only and sends no transaction. Needs no database and no key.
- `--amount` is in whole units of the input token. `--direction` is `base_to_quote` (default) or
  `quote_to_base`. `--network` defaults to `mainnet`; `config/networks.json` has no testnet entry yet.
- `At the FX rate` is what the amount is worth at the Reflector price, with each token taken as its fiat.
  Each venue line says how much less (or more) it pays than that, in percent (rounded up) and in the
  output token. A gap mixes the venue's spread with how far each stablecoin trades from its peg.
- The price's age is counted at the close time of the latest ledger. When the price cannot be judged
  (`Reference state: unknown`), each venue still shows what it pays, with no comparison.
- A wrong call prints the usage on standard error and exits with 1. A venue that fails is one line
  with its cause; the others still print.

### The dashboard

```sh
pnpm --filter "@fair-fx/dashboard..." build   # the packages it uses, then the dashboard
pnpm --filter @fair-fx/dashboard start         # http://localhost:3000
pnpm --filter @fair-fx/dashboard dev           # the same, rebuilt on each change
```

- Live at https://dashboard-453742152970.us-east4.run.app, put there by `deploy/dashboard/deploy.sh`
  (below).
- A Next.js app over the public API: it reads no database and holds no key. `FAIRFX_API_URL` points it at another API,
  such as `pnpm api` on this machine.
- `/` says what FairFX is for, with the numbers of the latest run. `/docs` has the CLI, the SDK and the API,
  and `/about` the method, what a number does not say, and the last 31 days as CSV.
- The rates are on three pages. `/overview`: the most one swap gets and on which venue, what the others pay
  for it, and how each venue pays less as the swap grows, with the largest size inside the limit.
  `/pair/usdc-eurc`: every venue at every size of the ladder. `/pair/usdc-eurc/history`: each venue against
  the FX rate over 24 hours, 7 days or 30 days, with how often it stayed inside the limit, and every point
  as a table. The overview was at `/`: an old link with a choice in it still leads there.
- Three pages need a wallet, and work on testnet. `/swap`: an amount, the venue, the least it may pay, and
  each step until the receipt. `/limits`: the policy of each direction in `fx_guard`, to set, change and
  remove. `/activity`: what this account did from this browser. That list is in the browser's own storage
  and nowhere else.
- What needs a wallet runs in the browser, through the SDK: the server never sees an address or a
  transaction. It signs with Varial (called Freighter before October 2026), xBull or Albedo. LOBSTR is not
  offered, since its extension cannot be told to sign for testnet. xBull and Albedo can sign in a window of
  their own, which a browser only opens right after a click, so the page can ask for one more.
- The green line is always the FX rate, a venue under it pays less, and the dashed line is the limit. A
  run that cannot be judged, or a page that could not load, has its lines unlit. A venue has a shape and
  a name beside its colour: a circle for SDEX, a square for Aquarius, a triangle for Soroswap.
- Under 840 pixels a page has the drawing of a phone: Rates, Swap, Limits and Activity at the bottom, the
  three rates pages as tabs that stay while the page scrolls, the choices as wide as the screen, the rest
  behind the menu button, and dialogs as sheets. A step of a swap or of a limit has the screen to itself,
  with a way back. The answer stands over its picture, the sizes slide under the chart, the comparison
  keeps every venue in view with the FX rate under each size, and a finger on the history moves the reading
  over it. Every control takes a finger of 48 pixels. A part that needs room follows the width of its card
  instead, so it fits a narrow window too.
- A page that loads already has its headings, its choices and the names of the venues, and a current runs
  along the unlit FX line. With the numbers the light comes on and the lines are drawn. A new choice shows
  at once, and the numbers before it are dimmed until its own are there. No amount or line is shown on its
  way to another, since those in between were not measured. At rest nothing moves, and with reduced motion
  everything is there at once. The timings are in `src/app/app.css`, the classes in `src/view/motion.constants.ts`.
- The choices of a page (direction, limit, size, range) are kept in its address, so a link shows what
  its sender saw.
- The server asks the API, not the browser, and keeps each answer: a minute for the latest run, 5
  minutes for a history. The API limits requests per address, and every visitor shares the server's.
  The CSV link goes from the browser to the API (`/csv` leads there), so each visitor's downloads count
  against their own address.
- The page is styled with Tailwind, whose theme in `src/app/app.css` holds the look's colours, type,
  spacing and radii (`text-ink-2`, `gap-5`, `rounded-card`); there is a dark look only. The button, the
  table, the checkbox, the switch, the field, the dialog, the messages and the loading shapes are the
  design catalog's, from design.anth.ing. Tailwind's
  reset is left out, so those parts look as they came. No other CSS is written.
- The parts under `src/anthing/` are copied as they are, with the catalog's `add.sh`; the lint rules for
  the rest of the repo do not apply to them. For them the dashboard's `tsconfig.json` also turns off
  `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- Next is set not to write an `AGENTS.md` into the app (`agentRules`, `experimental.agentUpgrade`).

### The collector image

```sh
docker build --platform linux/amd64 --file deploy/collector/Dockerfile --tag fairfx-collector .
docker run --rm -e DATABASE_URL=postgres://... fairfx-collector
```

- The image holds every compiled package and `config/`, and does one collector run per start, like
  `pnpm collect`. It reads no `.env` file: the settings come from the container's environment.
- The API is in the same image and starts with another command: `node apps/api/dist/main.js`, with
  `HOST=0.0.0.0` so that it is reached from outside the container.
- Build it from the repo root. `.dockerignore` lets in only the files it names.
- It does not apply migrations. Run `pnpm db:migrate` against the database first.

### The dashboard on Google Cloud

```sh
FAIRFX_GCP_PROJECT=my-project deploy/dashboard/deploy.sh
```

- It builds the dashboard of the checked out commit into an image of its own (`deploy/dashboard/Dockerfile`),
  pushes it as `dashboard:<commit>` to the image repository `fairfx` and serves it as the public Cloud Run
  service `dashboard`. It refuses a working tree with changes, and can be run again for each new commit.
- The image runs Next's standalone server as `node`. `Dockerfile.dockerignore` beside it lets in only
  `core`, `venues`, `sdk`, `api-schema`, `config/` and the dashboard.
- The service runs as `dashboard-run`, which is granted nothing: the dashboard reads the public API only.
  It has at most one instance, which keeps the API's answers in its cache, and none while nobody visits.
  `FAIRFX_API_URL` points it at another API.

### The API on Google Cloud

```sh
FAIRFX_GCP_PROJECT=my-project deploy/api/deploy.sh
```

- It puts the API of the checked out commit on Cloud Run as the public service `api`, over the
  collector's database, and can be run again for each new commit. It refuses a working tree with changes,
  because the image is tagged `api:<commit>`.
- It needs what the collector's setup made: the project, the image repository `fairfx`, the database
  `fairfx` on `fairfx-db` and the secret `collector-database-url` with the URL of the login that owns the
  tables. `gcloud` signed in as an owner of the project, Docker and `openssl`.
- The API reads through a login of its own, `api`, with a random password that only the secret
  `api-database-url` keeps, made on the first run. Its URL starts every session read-only. The job
  `api-grant` runs `node apps/api/dist/grant-main.js` as the owner of the tables: it creates the login
  by SQL, or sets its password again, lets it read every table, and every table a later migration makes,
  and fails when the login can still do more than read. A second run leaves the password as it is.
- The login is never made with `gcloud sql users create`: Cloud SQL makes such a login a member of
  `cloudsqlsuperuser`, which owns the database, so it could create objects and drop the tables, and no
  grant takes that back. To replace one, take back what it was granted, then delete it with `gcloud sql
  users delete`.
- The service runs as `api-run`, which may only connect to the database and read its secret. It has at
  most one instance, because the rate limit is counted in memory, and none while nobody calls it.
- `TRUSTED_PROXIES` is `169.254.0.0/16`, the range Cloud Run's front end connects from (checked on
  2026-12-21: the API sees the caller's address, and an `X-Forwarded-For` the caller sends does not
  change its count). `FAIRFX_API_TRUSTED_PROXIES` changes it; the script lists every other name it reads.
- The smoke run checks the live API every night (`packages/api-schema/src/live-api.smoke.test.ts`):
  each endpoint answers in its schema, to a page on another site, from a run under 15 minutes old.
  `FAIRFX_API_URL` points it at another deployment.

## Layout

```text
fair-fx/
├── compose.yaml             the collector and a Postgres server on this machine, with Docker only
├── config/                  networks, endpoints, contracts and pairs: code reads addresses from here
├── apps/
│   ├── collector/           the worker, private: one run per start, `pnpm collect`; the CSV export, `pnpm export:csv`
│   ├── api/                 the read-only REST API over the stored runs, private: `pnpm api`
│   └── dashboard/           the Next.js pages over the API, private
│       ├── src/app/         one folder per page
│       ├── src/anthing/     parts copied from the design catalog; the rest is styled with Tailwind
│       ├── src/display/     how a number is said: shortfall, verdict, time, venue
│       ├── src/wallet/      the wallets it can ask to sign; `src/chain/` reads the account on testnet
│       └── src/swap/        the swap; `limits/`, `activity/`, `docs/` and `landing/` beside it are a page each
├── packages/
│   ├── core/                shared types and the rate math, no I/O in the main entry
│   │   ├── src/stellar/     entry that reads the network through the Stellar SDK: the reference and latest ledger readers
│   │   └── src/node/        Node-only entry: the config loader
│   ├── venues/              one quote adapter per venue: ok, no_route or error, with the cause
│   │   └── src/             sdex/, soroswap/, aquarius/
│   ├── api-schema/          what the API answers: the paths and the shape of each response, with its schema
│   ├── sdk/                 venue quotes against the FX rate, fx_guard reads, policy and guarded swap
│   ├── cli/                 the `fairfx` command, uses the SDK only: `quote`, `policy`, `floor`, `check`, `swap`
│   └── db/                  all Postgres access, private and not published
│       ├── migrations/      the schema, as SQL files
│       ├── src/writes/      the write of one collector run
│       └── src/reads/       the reads of stored runs: the export and its CSV columns, the latest run and a history
├── deploy/
│   ├── collector/           the Dockerfile of the image, which holds the collector and the API
│   ├── api/                 `deploy.sh`: the API as a public Cloud Run service
│   └── dashboard/           the dashboard's Dockerfile and `deploy.sh`: the dashboard as a public Cloud Run service
├── contracts/               Soroban contracts, a Cargo workspace of their own
│   ├── fx-guard/            the `fx_guard` contract
│   ├── test-oracle/         a feed whose prices a test sets, for tests only
│   └── test-venue/          a venue that takes, pays and reports what a test tells it to, for tests only
├── spec/
│   └── vectors/             rate math cases with expected results, for TypeScript and later Rust
├── tests/
│   └── fixtures/            answers recorded from the real venues, replayed by the unit tests
├── .gitea/
│   ├── scripts/             installs a pinned stellar-cli for CI
│   └── workflows/           CI on git.anth.ing: the checks and a scan for secrets on every change; the contracts, the collector image and the rule matrix on testnet when they change; a nightly smoke run
└── .github/
    └── workflows/           CI on GitHub Actions: the same workflows
```

Packages may only import in the allowed direction: `venues` and `db` use `core`, and `core` uses
neither. `api-schema` uses `core`. `sdk` uses `core` and `venues`, and `cli` uses `sdk` only. The
collector may use `core`, `venues` and `db`; the API may use `core`, `db` and `api-schema`; the
dashboard may use the main entry of `core`, `api-schema` and `sdk`; and no package may use any of them. The rules are in `.dependency-cruiser.ts` (`pnpm deps`).

## License

Apache-2.0
