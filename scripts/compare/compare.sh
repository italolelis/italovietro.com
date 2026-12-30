#!/usr/bin/env bash
#
# Does the site still look and behave as it did before LoveIt came out?
#
#   scripts/compare/compare.sh            against 7010fc7, the last build before the work
#   scripts/compare/compare.sh <commit>   against another one
#
# Builds that commit and the working tree, screenshots 16 pages of each at two widths,
# light and dark, and lists every one that differs, with the before, the after and the
# difference in .cache/compare/report/. Then five quick checks that the phone menu, the
# theme switch, the Contents box and the code blocks still work.
#
# Run by hand, not in CI: a listed difference is a question for a person, not a failure
# of the build. Temporary: it goes when LoveIt does (ADR-0007), since a comparison with
# the old site has no use after that.
#
# HUGO overrides the Hugo binary, as in scripts/build.sh. CHROME is a Chromium to use;
# without it, the newest one Playwright has installed. Its sandbox is off, because it
# only ever opens this build, on localhost.

set -euo pipefail

cd "$(dirname "$0")/../.."
ref=$(git rev-parse --verify "${1:-7010fc7}^{commit}")
work=.cache/compare
base=$work/base

[ -d scripts/compare/node_modules ] || npm ci --prefix scripts/compare --silent

# A worktree, not an export: the dates on a page come from the git history. LoveIt is
# unpacked from the local submodule at the commit the base pins, so nothing is fetched.
git worktree remove --force "$base" 2>/dev/null || true
mkdir -p "$work"
git worktree add --quiet --force --detach "$base" "$ref"
trap 'git worktree remove --force "$base"' EXIT
git -C themes/LoveIt archive "$(git rev-parse "$ref:themes/LoveIt")" | tar -x -C "$base/themes/LoveIt"

"$base/scripts/build.sh" --quiet &
./scripts/build.sh --quiet
wait $!

node scripts/compare/compare.mjs "$base/public" public "$work"
