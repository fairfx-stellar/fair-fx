#!/usr/bin/env bash
# Installs the stellar-cli release binary for this machine into ~/.local/bin, after checking the archive
# against the sha256 pinned below. The pins are of the archives published at
# https://github.com/stellar/stellar-cli/releases/tag/v30.0.1; a new version needs new pins.
set -euo pipefail

version="$1"
case "$version-$(uname -m)" in
  30.0.1-aarch64) target=aarch64-unknown-linux-gnu sha256=145785bb4bfd9711a7af1b4cf13a38ae31034421401a5fed061be35baf01373a ;;
  30.0.1-x86_64) target=x86_64-unknown-linux-gnu sha256=48c70074020e09af0a3ebbd2bf62d53c9aec47935e49a112d3cd90fb4e37658f ;;
  *) echo "install-stellar-cli: no pinned sha256 for stellar-cli $version on $(uname -m)" >&2; exit 1 ;;
esac

archive="$(mktemp)"
trap 'rm -f "$archive"' EXIT
curl --fail --location --silent --show-error --retry 5 --output "$archive" \
  "https://github.com/stellar/stellar-cli/releases/download/v$version/stellar-cli-$version-$target.tar.gz"
echo "$sha256  $archive" | sha256sum --check --quiet

mkdir -p "$HOME/.local/bin"
tar --extract --gzip --file "$archive" --directory "$HOME/.local/bin" stellar
echo "$HOME/.local/bin" >> "$GITHUB_PATH"
"$HOME/.local/bin/stellar" --version
