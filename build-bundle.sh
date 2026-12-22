#!/usr/bin/env bash
set -euo pipefail
MIAU_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$MIAU_ROOT/build-android.sh" --bundle "$@"
