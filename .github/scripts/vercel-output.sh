#!/usr/bin/env bash
#
# Packages Hugo's output for Vercel's Build Output API (v3), so Vercel serves
# finished files and runs no build of its own.
#
# Shared by the production deploy and the PR preview so both publish byte
# identical output -- a preview that differs from production is worse than no
# preview.
#
# Usage: .github/scripts/vercel-output.sh [public-dir]

set -euo pipefail

PUBLIC="${1:-public}"
OUT=".vercel/output"

if [ ! -d "$PUBLIC" ]; then
    printf 'error: "%s" does not exist -- build the site first\n' "$PUBLIC" >&2
    exit 2
fi

rm -rf "$OUT"
mkdir -p "$OUT"
cp -r "$PUBLIC" "$OUT/static"

# Routes are declared here rather than in static/_redirects, which is Netlify
# syntax that Vercel ignores. The rules that file carried were dead anyway:
# they pointed at /zh-cn/404.html and /fr/404.html, neither of which this site
# builds, since only en and pt-br are enabled.
#
# "handle": "filesystem" serves any real file first; the two rules after it are
# the fallbacks, so a missing Portuguese page gets the Portuguese 404 instead of
# the English one.
#
# /apps/earthmarks/ is the landing, privacy and support pages of the Earthmarks
# iPhone app. They live in the app's own repo (italolelis/earthmarks, site/) and
# deploy to their own Vercel project, so this route proxies to it rather than
# copying the pages in here: one source, and an app release never needs a site
# release. The App Store listing links to these URLs, App Review included, so
# they must keep answering. The pages use relative links only, which is what
# lets them work under this prefix. The route sits after "filesystem", so a
# Hugo page at /apps/earthmarks/ would shadow it; check-build.sh asserts there
# is none. The bare /apps/earthmarks gets its own redirect before "filesystem":
# trailingSlash only adds the slash to paths that exist here, so without it the
# link without a slash was a 404.
# The stylesheet and the scripts carry a hash of their content in their names, and a font
# its version, so what is behind one of those URLs never changes: a browser may keep it for
# a year and not ask again. Vercel's default asks on every page. "continue" lets the
# request go on to the file.
cat > "$OUT/config.json" <<'JSON'
{
  "version": 3,
  "trailingSlash": true,
  "routes": [
    { "src": "/(css|js|fonts)/[^/]*\\.(css|js|woff2)", "headers": { "Cache-Control": "public, max-age=31536000, immutable" }, "continue": true },
    { "src": "/apps/earthmarks", "status": 308, "headers": { "Location": "/apps/earthmarks/" } },
    { "handle": "filesystem" },
    { "src": "/apps/earthmarks/(.*)", "dest": "https://earthmarks.vercel.app/$1" },
    { "src": "/pt-br/.*", "status": 404, "dest": "/pt-br/404.html" },
    { "src": "/.*", "status": 404, "dest": "/404.html" }
  ]
}
JSON

printf 'packaged %s files for Vercel\n' "$(find "$OUT/static" -type f | wc -l | tr -d ' ')"
