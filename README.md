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
outside this repo. Nothing reads the stored measurements yet but the CSV export.

| Part | What it does | State |
| --- | --- | --- |
| Venue quotes | Asks SDEX and the Classic AMM, Soroswap and Aquarius what a swap would pay | Built |
| Reference rate | Reads the fiat FX rate from the Reflector feed | Built |
| Rate math | Reference output, shortfall and the lowest output a limit allows, in integers | Built |
| Storage | Postgres schema and the write of one collector run | Built |
| Collector | Takes the quotes and the reference of one 5 minute slot and stores them as a run | Built; runs every 5 minutes on Cloud Run, or once by hand |
| Guard | The `fx_guard` Soroban contract, which makes a swap fail past a limit | Started: the oracle is fixed at deployment, an owner sets and removes one policy per direction, `floor` and `check` read the FX rate against it, and `guarded_swap` undoes a swap that paid under the floor; deployed on testnet by `pnpm deploy:testnet`, where `fairfx swap` and the rule matrix (`pnpm e2e:testnet`) run against it |
| SDK, CLI | `fairfx quote`: what each venue would pay for one swap now, compared with the FX rate. `fairfx policy set`, `policy show`, `floor`, `check`: set an `fx_guard` policy and see what it allows. `fairfx swap`: swap through `guarded_swap` (Soroswap), or as an SDEX path payment with the floor as `destMin` | `quote`; the guard reads run against testnet by simulation; `policy set` and `swap` sign with `FAIRFX_SECRET_KEY` and send on testnet only; `swap` goes through Soroswap (Mode A) and SDEX (Mode B), not yet through Aquarius |
| API, dashboard | How an app or a person reads the stored measurements | Not built |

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

`pnpm check` runs audit, lint, typecheck, the dependency rules and the tests. The tests of `packages/db`
and `apps/collector` start a Postgres server in a container, so Docker has to be running.

CI runs on git.anth.ing, which reads `.gitea/workflows` only. The `ci` workflow runs on every pull
request and every push to `dev`: one job per repo check, one test job per package and the contract
checks (format, clippy, tests, wasm build). Its jobs get no Docker socket, so it leaves out the `db`
and `collector` tests, the scan for secrets and the build of the collector image. The `e2e` workflow
runs the rule matrix on testnet (`pnpm e2e:testnet`) on every push to `dev`, on a pull request that
changes `tests/e2e`, and by hand, and writes its table to the run's summary. `.github/workflows` holds
the same checks with the ones left out above, and the nightly smoke run, for GitHub Actions.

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
On GitHub Actions, the `smoke` workflow runs them every night at 02:23 UTC, with one collector run on
mainnet from the image into a throwaway database. git.anth.ing does not run it.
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

### The collector image

```sh
docker build --platform linux/amd64 --file deploy/collector/Dockerfile --tag fairfx-collector .
docker run --rm -e DATABASE_URL=postgres://... fairfx-collector
```

- The image holds the compiled collector and `config/`, and does one run per start, like `pnpm collect`.
  It reads no `.env` file: the settings come from the container's environment.
- Build it from the repo root. `.dockerignore` lets in only the files it names.
- It does not apply migrations. Run `pnpm db:migrate` against the database first.

## Layout

```text
fair-fx/
├── compose.yaml             the collector and a Postgres server on this machine, with Docker only
├── config/                  networks, endpoints, contracts and pairs: code reads addresses from here
├── apps/
│   └── collector/           the worker, private: one run per start, `pnpm collect`; the CSV export, `pnpm export:csv`
├── packages/
│   ├── core/                shared types and the rate math, no I/O in the main entry
│   │   ├── src/stellar/     entry that reads the network through the Stellar SDK: the reference and latest ledger readers
│   │   └── src/node/        Node-only entry: the config loader
│   ├── venues/              one quote adapter per venue: ok, no_route or error, with the cause
│   │   └── src/             sdex/, soroswap/, aquarius/
│   ├── sdk/                 venue quotes against the FX rate, fx_guard reads, policy and guarded swap
│   ├── cli/                 the `fairfx` command, uses the SDK only: `quote`, `policy`, `floor`, `check`, `swap`
│   └── db/                  all Postgres access, private and not published
│       ├── migrations/      the schema, as SQL files
│       ├── src/writes/      the write of one collector run
│       └── src/reads/       the read of stored quotes for the CSV export
├── deploy/
│   └── collector/           the Dockerfile of the collector image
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
│   └── workflows/           CI on git.anth.ing: repo checks, one test job per package, the contract checks; the rule matrix on testnet
└── .github/
    └── workflows/           CI on GitHub Actions: the same checks, the db and collector tests, the collector image and a scan for secrets; a nightly smoke run
```

Packages may only import in the allowed direction: `venues` and `db` use `core`, and `core` uses
neither. `sdk` uses `core` and `venues`, and `cli` uses `sdk` only. The collector may use `core`,
`venues` and `db`, and no package may use the collector. The rules are in
`.dependency-cruiser.ts` (`pnpm deps`).

## License

Apache-2.0
