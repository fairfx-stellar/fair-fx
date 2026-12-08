#!/usr/bin/env bash
# Sets up a USDC/EURC test pair on testnet that FairFX controls, and records it in config/pairs.json.
#
# Usage: pnpm deploy:testnet-pair
#
# Three `stellar keys` identities, created and funded through friendbot when missing:
#   fairfx-issuer  issues USDC and EURC. They are FairFX test assets, worth nothing, pinned by SAC.
#   fairfx-maker   holds the liquidity: a Soroswap pool and two SDEX offers.
#   fairfx-user    holds a small balance of both, to swap with.
# The maker is not the user, because a path payment cannot cross the sender's own offer.
#
# Prices come from the testnet Reflector feed when the pool is first made: the pool holds 100,000
# EURC and its worth in USDC, and each offer sells 50,000 and asks 20 bps over the FX rate. A rerun tops
# balances up, resets both offers to the feed's current rate and leaves an existing pool alone, so
# its rate stays the one it was made at. This is liquidity FairFX seeded at a rate it chose: it shows
# the flow works, it says nothing about real liquidity.
set -euo pipefail

root="$(git rev-parse --show-toplevel)"
networks="$root/config/networks.json"
pairs="$root/config/pairs.json"

for tool in stellar jq curl awk; do
  command -v "$tool" >/dev/null || { echo "pair: $tool is not installed" >&2; exit 1; }
done

rpc_url="$(jq -er '.testnet.rpcUrl' "$networks")"
passphrase="$(jq -er '.testnet.passphrase' "$networks")"
horizon="$(jq -er '.testnet.horizonUrl' "$networks")"
oracle="$(jq -er '.testnet.reflectorFiatFeed' "$networks")"
router="$(jq -er '.testnet.soroswapRouter' "$networks")"
network=(--rpc-url "$rpc_url" --network-passphrase "$passphrase")

UNIT=10000000             # 7 decimals
POOL_EURC=100000          # EURC in the pool when it is made
OFFER_AMOUNT=50000        # each offer, in units of what it sells
OFFER_MARKUP_BPS=20       # each offer asks this much over the FX rate
USER_BALANCE=10000        # what the user is topped up to, of each asset
MAKER_BALANCE=1000000     # what the maker is topped up to, of each asset

# Creates `id` when missing, funds it (a no-op once funded) and prints its address.
account() {
  local id="$1"
  if ! stellar keys address "$id" >/dev/null 2>&1; then
    stellar keys generate "$id" "${network[@]}" >&2 || exit 1
  fi
  stellar keys fund "$id" "${network[@]}" >&2 || exit 1
  stellar keys address "$id"
}

# Balance of `code:issuer` held by `account`, in stroops, or nothing without a trustline.
balance() {
  local json
  json="$(curl -sf "$horizon/accounts/$1")" || exit 1
  jq -r --arg code "$2" --arg issuer "$3" \
    '.balances[] | select(.asset_code == $code and .asset_issuer == $issuer) | .balance' <<<"$json" |
    awk '{ split($0, p, "."); printf "%.0f\n", p[1] * 10000000 + substr(p[2] "0000000", 1, 7) }'
}

# Adds the trustline when missing, then pays `account` up to `target` whole units.
top_up() {
  local id="$1" account="$2" code="$3" target="$4"
  local held
  held="$(balance "$account" "$code" "$issuer")" || exit 1
  if [[ -z "$held" ]]; then
    stellar tx new change-trust --source-account "$id" "${network[@]}" --line "$code:$issuer" >/dev/null || exit 1
    held=0
  fi
  local missing=$(( target * UNIT - held ))
  if (( missing > 0 )); then
    stellar tx new payment --source-account fairfx-issuer "${network[@]}" \
      --destination "$account" --asset "$code:$issuer" --amount "$missing" >/dev/null || exit 1
  fi
}

# Deploys the SAC of `code:issuer` when it is not there yet and prints its contract ID.
sac() {
  local asset="$1:$issuer" id
  id="$(stellar contract id asset "${network[@]}" --asset "$asset")" || exit 1
  if ! stellar contract info interface "${network[@]}" --id "$id" >/dev/null 2>&1; then
    stellar contract asset deploy --source-account fairfx-issuer "${network[@]}" --asset "$asset" >/dev/null || exit 1
  fi
  echo "$id"
}

# Creates or updates the maker's one offer that sells `selling` for `buying` at `price` (n:d), the
# amount of `buying` asked per unit sold. Both offers ask more than the FX rate, so they never cross.
offer() {
  local selling="$1:$issuer" buying="$2:$issuer" price="$3" existing
  existing="$(curl -sf "$horizon/offers?seller=$maker&selling=$selling&buying=$buying&limit=1" |
    jq -r '._embedded.records[0].id // 0')"
  stellar tx new manage-sell-offer --source-account fairfx-maker "${network[@]}" --offer-id "$existing" \
    --selling "$selling" --buying "$buying" --amount $(( OFFER_AMOUNT * UNIT )) --price "$price" >/dev/null || exit 1
}

issuer="$(account fairfx-issuer)"
maker="$(account fairfx-maker)"
user="$(account fairfx-user)"

echo "pair: assets USDC and EURC of $issuer" >&2
usdc="$(sac USDC)"
eurc="$(sac EURC)"
for code in USDC EURC; do
  top_up fairfx-maker "$maker" "$code" "$MAKER_BALANCE"
  top_up fairfx-user "$user" "$code" "$USER_BALANCE"
done

# USD per EUR with 14 decimals, from the feed the guard reads.
eur_price="$(stellar contract invoke --id "$oracle" --source-account fairfx-maker "${network[@]}" --send=no -- \
  lastprice --asset '{"Other":"EUR"}' | jq -er '.price')"
echo "pair: EUR is $(awk -v p="$eur_price" 'BEGIN { printf "%.6f", p / 1e14 }') USD on the feed" >&2

echo "pair: SDEX offers" >&2
offer EURC USDC "$(awk -v p="$eur_price" -v m="$OFFER_MARKUP_BPS" 'BEGIN { printf "%d:1000000", p / 1e14 * (1 + m / 1e4) * 1e6 }')"
offer USDC EURC "$(awk -v p="$eur_price" -v m="$OFFER_MARKUP_BPS" 'BEGIN { printf "%d:1000000", 1e14 / p * (1 + m / 1e4) * 1e6 }')"

reserves="$(stellar contract invoke --id "$router" --source-account fairfx-maker "${network[@]}" --send=no -- \
  router_get_amounts_out --amount_in "$UNIT" --path "[\"$usdc\",\"$eurc\"]" 2>/dev/null || true)"
if [[ -z "$reserves" ]]; then
  echo "pair: Soroswap pool" >&2
  pool_usdc="$(awk -v p="$eur_price" -v e="$POOL_EURC" -v u="$UNIT" 'BEGIN { printf "%d", e * p / 1e14 * u }')"
  stellar contract invoke --id "$router" --source-account fairfx-maker "${network[@]}" -- add_liquidity \
    --token_a "$usdc" --token_b "$eurc" \
    --amount_a_desired "$pool_usdc" --amount_b_desired $(( POOL_EURC * UNIT )) \
    --amount_a_min 0 --amount_b_min 0 --to "$maker" --deadline $(( $(date +%s) + 300 )) >/dev/null
else
  echo "pair: Soroswap pool exists, left as it is" >&2
fi

updated="$(mktemp)"
jq --indent 2 --arg usdc "$usdc" --arg eurc "$eurc" --arg issuer "$issuer" \
  '.pairs.testnet = [{
     base: { contract: $usdc, code: "USDC", issuer: $issuer, fiat: "USD", decimals: 7 },
     quote: { contract: $eurc, code: "EURC", issuer: $issuer, fiat: "EUR", decimals: 7 }
   }]' "$pairs" |
  # jq puts each rung of the ladder on its own line; keep the ladder on one, as in the repo.
  perl -0777 -pe 's/("ladder": \[)([^\]]*)\]/my ($head, $rungs) = ($1, $2); $rungs =~ s{\s+}{}g; $rungs =~ s{,}{, }g; "$head$rungs]"/e' \
    >"$updated"
mv "$updated" "$pairs"

echo "pair: USDC $usdc" >&2
echo "pair: EURC $eurc" >&2
echo "pair: user $user" >&2
echo "pair: written to config/pairs.json" >&2
