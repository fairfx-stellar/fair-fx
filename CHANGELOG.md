# Changelog

## v0.2.0-beta.1

A pre-release of Sprint 2: the API and the dashboard. The SDK of Sprint 2 is not in it yet; v0.2.0 is the
release with it.

### What is new

- **API** (`apps/api`, `packages/api-schema`): a read-only REST API over the stored runs. What each venue
  paid for a size, the largest size inside a limit, a history of at most 7 days, a health check and the
  stored quotes as CSV, over at most 31 days. It describes itself as a page (`/v1/docs`) and as an OpenAPI
  document (`/v1/openapi.json`), limits requests per address and can be read from any site.
- **The API on mainnet data**: live at https://api-453742152970.us-east4.run.app, a Cloud Run service over
  the collector's database, put there by `deploy/api/deploy.sh`. It reads through a login of its own that
  can only read, made by SQL by the owner of the tables.
- **Dashboard** (`apps/dashboard`): a Next.js app over the API. The overview, every venue at every size,
  each venue against the FX rate over 24 hours, 7 days or 30 days, and what FairFX measures with links to
  the CSV. It is styled with the design catalog of design.anth.ing and Tailwind, and works on a phone.
- **Fixes**: a feed time that Postgres cannot store is read as an invalid reading (#41); a connection lost
  during a transaction is reported instead of crashing (#40).
- **CI on git.anth.ing**: the secret scan, the collector image and the `db` and `collector` tests run there
  too (#38, #44), the nightly smoke run (#39), which now also checks the live API, and the dashboard's
  tests and build.

### On testnet

The contracts have not changed since v0.1.0 and keep its version: the addresses and wasm hashes of v0.1.0
still hold.

### Not in it

- The SDK: `FairFX.evaluate`, `buildSwap`, `explain` and the npm package (tickets 2.10 to 2.15).
- The dashboard is not deployed: it runs on a machine with `pnpm --filter @fair-fx/dashboard start`.
- `/v1/export.csv` sends no `Content-Disposition`, so some browsers open the CSV instead of saving it.
- No contract on mainnet, and no third party audit.

## v0.1.0

The first release: Sprint 1. It measures how far each Stellar venue pays from the FX rate on mainnet, and
it ships `fx_guard`, a contract that makes a swap fail past a limit, on testnet only.

### What is in it

- **Collector** (`apps/collector`): every 5 minutes it asks each venue what a swap would pay, reads the
  Reflector fiat rate and the latest ledger, and stores one run in Postgres. It reads mainnet only and
  sends no transaction.
- **Venues** (`packages/venues`): SDEX and the Classic AMM, Soroswap and Aquarius.
- **Rate math** (`packages/core`, `contracts/fx-guard`): the output at the FX rate, the shortfall and the
  floor, in integers. Rust and TypeScript run the same cases from `spec/vectors/rate-math.json`.
- **CSV export** (`pnpm export:csv`): the stored quotes of one pair over a time range.
- **`fx_guard`** (`contracts/fx-guard`): one policy per owner and direction, `floor` and `check` against the
  oracle, `guarded_swap` that undoes a swap paying under the floor, and a closed market window.
- **CLI** (`fairfx`): `quote` on mainnet, and on testnet `policy set`, `policy show`, `floor`, `check` and
  `swap`. `swap` goes through `guarded_swap` over Soroswap (Mode A), or pays an SDEX path payment with the
  floor as `destMin` (Mode B).
- **Rule matrix** (`tests/e2e`): the rules of `fx_guard` run against testnet, 32 cases.

### On testnet

| Contract | Address | wasm sha256 |
| --- | --- | --- |
| `fx_guard` | `CCHWAXHOXDOLIAX67RKWEVZ765V5M7I3YEOZ6RCI2S2EC5PEEMOBQ56Y` | `47cdf65f8bb36a7ecc30bd6c7699fcced8a4151c34acc2179d3c7e207eea0fbd` |
| `test-venue` | `CAL5LAMRQURJH42PZFLME5MOJFIKJLBMBDHJK2EFK52SKRBVHNH3USO7` | `1bcb4e44f64937e4430d5fc648823a934d44afde037c557ae4215cef08186f7c` |
| `test-oracle` | `CBM7DNRPIAZHLQFXFKBM3U3CFY6DUQXYSFGQDOBU7V5ZZC5PLHHRRLEC` | `bec48ececb8f2d9e9c3c46e2e763e40b86575b8353100331de1926f3684e94e0` |

`stellar contract build` (stellar-cli 30.0.1) on this release gives these hashes, and they are the hashes
of the code deployed at those addresses (`stellar contract fetch`, 2026-12-10).

### Not in it

- No contract on mainnet, and no third party audit.
- `swap` signs on testnet only. Aquarius is quoted but not yet a `swap` venue.
- Rule R15 is not checked on chain: every refusal in the rule matrix happens in simulation.
- No API or dashboard, and the SDK (`packages/sdk`) is not published to npm: those are Sprint 2.
- CI runs on git.anth.ing from `.gitea/workflows`, without the secret scan, the collector image and the
  `db` and `collector` tests, which need Docker in the job.
