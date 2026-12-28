#!/bin/bash
set -eu

/opt/alma-server/runtime/node /lzcapp/pkg/content/proxy.mjs &
proxy_pid=$!
alma-server &
alma_pid=$!

trap 'kill "$proxy_pid" "$alma_pid" 2>/dev/null || true' EXIT
wait -n
