#!/usr/bin/env bash
# Start/stop a user-local Postgres 16 on 5433 without Docker (fallback when Docker
# socket is unavailable). Does not touch any server on 5432.
set -euo pipefail

PG_HOME="${USLY_PG_HOME:-$HOME/.local/pg-usly}"
DATA="$PG_HOME/data"
export PATH="$PG_HOME/bin:$PATH"
export LD_LIBRARY_PATH="${PG_HOME}/lib:${LD_LIBRARY_PATH:-}"

cmd="${1:-status}"

case "$cmd" in
  start)
    if [[ ! -x "$PG_HOME/bin/pg_ctl" ]]; then
      echo "Postgres binaries missing at $PG_HOME. See docs/IMPLEMENTATION.md Phase 3." >&2
      exit 1
    fi
    if [[ ! -f "$DATA/PG_VERSION" ]]; then
      echo "Data directory not initialized. Re-run Phase 3 local DB setup." >&2
      exit 1
    fi
    "$PG_HOME/bin/pg_ctl" -D "$DATA" -l "$PG_HOME/postgres.log" start
    ;;
  stop)
    "$PG_HOME/bin/pg_ctl" -D "$DATA" -l "$PG_HOME/postgres.log" stop || true
    ;;
  status)
    "$PG_HOME/bin/pg_ctl" -D "$DATA" status || true
    ;;
  *)
    echo "Usage: $0 {start|stop|status}" >&2
    exit 1
    ;;
esac
