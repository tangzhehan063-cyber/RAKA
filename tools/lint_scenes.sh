#!/usr/bin/env bash
# Lint kode adegan sebelum render: tools/lint_scenes.sh <slug> [slug2 ...]   (keluar 1 bila ada error; peringatan tidak menggagalkan)
# Pertama kali memasang eslint ke ${TMPDIR:-/tmp}/raka-eslint (bukan ke repo, tanpa dependency baru di repo).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; K="${TMPDIR:-/tmp}/raka-eslint"
if [ ! -x "$K/node_modules/.bin/eslint" ]; then mkdir -p "$K" && (cd "$K" && npm init -y >/dev/null 2>&1 && npm i eslint@9 --silent) ; fi
rc=0
for slug in "$@"; do
  for d in "$ROOT/studio/projects/${slug}-shorts/scenes" "$ROOT/studio/projects/${slug}-cover/scenes"; do
    [ -d "$d" ] || continue
    pd="$(dirname "$d")"; cp "$ROOT/tools/eslint.scene.config.mjs" "$pd/.eslint.tmp.config.mjs"   # basePath config = folder proyek
    (cd "$pd" && "$K/node_modules/.bin/eslint" --no-config-lookup -c .eslint.tmp.config.mjs scenes --format stylish) || rc=1
    rm -f "$pd/.eslint.tmp.config.mjs"
  done
done
[ $rc -eq 0 ] && echo "lint ok" || echo "!! lint: ada ERROR, perbaiki sebelum render"
exit $rc
