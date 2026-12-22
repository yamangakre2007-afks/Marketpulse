#!/bin/bash
set -eu
cd "$(dirname "$0")"
dest=$(mktemp -d)/Marketpulse
echo "Separate checkout: $dest"
git clone --branch main https://github.com/yamangakre2007-afks/Marketpulse.git "$dest"
branch="marketpulse-cloud-$(date +%Y%m%d-%H%M%S)"
git -C "$dest" switch -c "$branch"
shasum -a 256 -c RELEASE.sha256 >/dev/null
while read -r hash file; do
  case "$file" in /*|*..*|.git/*|*.env) exit 1;; esac
  mkdir -p "$dest/$(dirname "$file")"
  cp "$file" "$dest/$file"
  git -C "$dest" add -- "$file"
done < RELEASE.sha256
cd "$dest"
git --no-pager diff --cached --stat
read -rp "Type push to publish this new branch to GitHub: " answer
[ "$answer" = push ] || exit 0
git commit -m "Prepare MarketPulse cloud deployment, AI limits and integration checks"
git push -u origin "$branch"
