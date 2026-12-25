#!/bin/sh
# Recount, rebuild, test and export.
set -e
cd "$(dirname "$0")"
python3 collect.py "$@"
python3 collect_git.py "$@"
python3 build.py
PART=slides node check.mjs & slides=$!
PART=controls node check.mjs && controls=0 || controls=1
wait $slides && exit $controls
