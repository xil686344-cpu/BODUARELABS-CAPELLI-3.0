#!/bin/sh
set -e
cd "$(dirname "$0")"
sh ./copy-mobile.sh
DST="app/src/main/assets/web"
mkdir -p "$DST"
if [ -d ../../web ]; then cp -r ../../web/* "$DST"/; echo "AR web bundled"; fi
