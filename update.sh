#!/bin/sh
# Recount, rebuild, test and export.
set -e
cd "$(dirname "$0")"
python3 collect.py "$@"
python3 collect_git.py "$@"
python3 build.py
if [ -d public ]; then cp claude-wrapped.html public/index.html; fi   # the copy Vercel serves
PART=slides node check.mjs & a=$!
PART=controls node check.mjs & b=$!
wait $a && wait $b
PART=play node check.mjs
