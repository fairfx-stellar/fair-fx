#!/usr/bin/env bash
# Deploys fx_guard, test-venue and test-oracle to testnet and records the three contract IDs in
# config/networks.json.
#
# Usage: pnpm deploy:testnet [identity]
#   identity  a `stellar keys` name, default fairfx-deployer. Created and funded through friendbot
#             when missing, so the script also restores the deployer after a testnet reset.
#
# The RPC, passphrase and oracle come from the testnet entry of config/networks.json. The deployer
# becomes that entry's simulationSource, since it is the one account the script knows exists.
# A deploy always makes new contracts: fx_guard has no upgrade, so each code change is a new ID.
# test-venue is deployed empty: a test funds its own venue right before it runs. test-oracle is
# deployed with no price, and is meant to be copied per e2e run with an fx_guard bound to the copy,
# since anyone can set its prices.
set -euo pipefail

identity="${1:-fairfx-deployer}"
root="$(git rev-parse --show-toplevel)"
networks="$root/config/networks.json"
wasm_dir="$root/contracts/target/wasm32v1-none/release"

for tool in stellar jq shasum; do
  command -v "$tool" >/dev/null || { echo "deploy: $tool is not installed" >&2; exit 1; }
done

rpc_url="$(jq -er '.testnet.rpcUrl' "$networks")"
passphrase="$(jq -er '.testnet.passphrase' "$networks")"
oracle="$(jq -er '.testnet.reflectorFiatFeed' "$networks")"
# The decimals of a Reflector fiat feed, which fx_guard's constructor requires of its oracle.
oracle_decimals=14
network=(--rpc-url "$rpc_url" --network-passphrase "$passphrase")

echo "deploy: deployer $identity" >&2
if ! stellar keys address "$identity" >/dev/null 2>&1; then
  stellar keys generate "$identity" "${network[@]}"
fi
stellar keys fund "$identity" "${network[@]}" >&2
deployer="$(stellar keys address "$identity")"

echo "deploy: building the contracts" >&2
(cd "$root/contracts" && stellar contract build) >&2

# Deploys one wasm, checks the code on chain is the code built here, prints the contract ID.
# Bash turns off `set -e` inside `$(deploy ...)`, so each step exits on failure itself.
deploy() {
  local wasm="$1"
  shift
  local id
  id="$(stellar contract deploy --wasm "$wasm" --source-account "$identity" "${network[@]}" -- "$@")" || exit 1
  local fetched
  fetched="$(mktemp)" || exit 1
  stellar contract fetch --id "$id" "${network[@]}" --out-file "$fetched" || exit 1
  if [[ "$(shasum -a 256 <"$fetched")" != "$(shasum -a 256 <"$wasm")" ]]; then
    echo "deploy: the code of $id on chain is not $wasm" >&2
    exit 1
  fi
  rm "$fetched"
  echo "$id"
}

echo "deploy: fx_guard over the oracle $oracle" >&2
fx_guard="$(deploy "$wasm_dir/fx_guard.wasm" --oracle "$oracle")"

echo "deploy: test-venue" >&2
test_venue="$(deploy "$wasm_dir/test_venue.wasm")"

echo "deploy: test-oracle with ${oracle_decimals} decimals" >&2
test_oracle="$(deploy "$wasm_dir/test_oracle.wasm" --decimals "$oracle_decimals")"

# A read through simulation proves the instance answers. The three addresses are any that exist:
# a new fx_guard holds no policy, so anything but none means the wrong contract answered.
policy="$(stellar contract invoke --id "$fx_guard" --source-account "$identity" "${network[@]}" --send=no -- \
  get_policy --owner "$deployer" --asset_in "$test_venue" --asset_out "$oracle")"
if [[ -n "$policy" && "$policy" != "null" ]]; then
  echo "deploy: get_policy on a new fx_guard returned $policy" >&2
  exit 1
fi

decimals="$(stellar contract invoke --id "$test_oracle" --source-account "$identity" "${network[@]}" --send=no -- decimals)"
if [[ "$decimals" != "$oracle_decimals" ]]; then
  echo "deploy: decimals on the new test-oracle returned $decimals" >&2
  exit 1
fi

updated="$(mktemp)"
jq --indent 2 \
  --arg fx_guard "$fx_guard" --arg test_venue "$test_venue" --arg test_oracle "$test_oracle" --arg deployer "$deployer" \
  '.testnet += { simulationSource: $deployer, fxGuard: $fx_guard, testVenue: $test_venue, testOracle: $test_oracle }' \
  "$networks" >"$updated"
mv "$updated" "$networks"

echo "deploy: fx_guard   $fx_guard" >&2
echo "deploy: test-venue $test_venue" >&2
echo "deploy: test-oracle $test_oracle" >&2
echo "deploy: wasm sha256 $(shasum -a 256 <"$wasm_dir/fx_guard.wasm" | cut -d' ' -f1) (fx_guard)" >&2
echo "deploy: written to config/networks.json" >&2
