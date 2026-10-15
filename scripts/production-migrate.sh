#!/usr/bin/env bash
# BULLION Production migration runner.
#
# Modes:
#   bundle   Build the SQL bundle only (no database connection).
#   check    Read-only: compatibility checks + inventory. Safe to run at any time.
#   verify   Read-only: structural verification + inventory after the migration.
#   apply    check -> backup -> dry-run (rolled back) -> apply (one transaction) -> verify.
#            Requires CONFIRM_PRODUCTION_MIGRATION=MIGRAR-PRODUCTION.
#
# The connection string is read only from BULLION_PROD_DB_URL and is never printed.
# It must point at the Production project and never at DEV. Use the Supabase Session pooler
# string (port 5432) when running from an IPv4-only environment such as GitHub Actions.
#
# Recovery (see supabase/production/rollback_additive.sql):
#   - Before commit: automatic. The bundle is one transaction with built-in data guards.
#   - After commit: psql "$BULLION_PROD_DB_URL" --single-transaction -f supabase/production/rollback_additive.sql
#     then restore replaced functions from pre-functions.sql saved under $OUTPUT_DIR/backup.

set -euo pipefail

PROD_REF="ybrntycgieohohdolppy"
DEV_REF="vzljvvgmfohuhaohxvjg"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SQL_DIR="$ROOT/supabase/production"
OUTPUT_DIR="${OUTPUT_DIR:-$ROOT/production-migration-output}"
MODE="${1:-}"

export PGOPTIONS="${PGOPTIONS:--c lock_timeout=10000 -c statement_timeout=120000 -c idle_in_transaction_session_timeout=120000}"

usage() {
  sed -n '2,22p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit 2
}

log() { printf '[bullion-migrate] %s\n' "$*"; }
fail() { printf '[bullion-migrate] ERROR: %s\n' "$*" >&2; exit 1; }

build_bundle() {
  mkdir -p "$OUTPUT_DIR"
  : > "$OUTPUT_DIR/bundle.sql"
  while IFS= read -r entry || [ -n "$entry" ]; do
    [ -z "$entry" ] && continue
    file="$SQL_DIR/$entry"
    [ -f "$file" ] || fail "bundle entry not found: $entry"
    printf -- '\n-- >>> %s\n' "$entry" >> "$OUTPUT_DIR/bundle.sql"
    cat "$file" >> "$OUTPUT_DIR/bundle.sql"
  done < "$SQL_DIR/bundle.txt"
  { printf 'begin;\n'; cat "$OUTPUT_DIR/bundle.sql"; printf '\nrollback;\n'; } > "$OUTPUT_DIR/dry-run.sql"
  BUNDLE_SHA="$(sha256sum "$OUTPUT_DIR/bundle.sql" | cut -d' ' -f1)"
  log "bundle sha256: $BUNDLE_SHA"
}

require_connection() {
  command -v psql >/dev/null 2>&1 || fail "psql is not installed"
  [ -n "${BULLION_PROD_DB_URL:-}" ] || fail "BULLION_PROD_DB_URL is not set"
  case "$BULLION_PROD_DB_URL" in
    *"$DEV_REF"*) fail "connection string references the DEV project; refusing" ;;
  esac
  case "$BULLION_PROD_DB_URL" in
    *"$PROD_REF"*) ;;
    *) fail "connection string does not reference the Production project ($PROD_REF); refusing" ;;
  esac
}

psql_prod() { psql "$BULLION_PROD_DB_URL" -X -v ON_ERROR_STOP=1 "$@"; }

run_check() {
  log "read-only compatibility checks"
  psql_prod -f "$SQL_DIR/01_checks.sql"
  mkdir -p "$OUTPUT_DIR"
  psql_prod -f "$SQL_DIR/inventory.sql" | tee "$OUTPUT_DIR/inventory-$1.txt"
}

run_backup() {
  command -v pg_dump >/dev/null 2>&1 || fail "pg_dump is not installed; refusing to continue without a backup"
  local dir="$OUTPUT_DIR/backup"
  mkdir -p "$dir"
  log "backup: schema (public)"
  pg_dump "$BULLION_PROD_DB_URL" --schema-only --schema=public --no-owner --no-privileges -f "$dir/public-schema.sql"
  log "backup: data of profiles and licenses"
  pg_dump "$BULLION_PROD_DB_URL" --data-only --table=public.profiles --table=public.licenses --no-owner -f "$dir/profiles-licenses-data.sql"
  log "backup: function definitions"
  psql_prod -At -c "select pg_get_functiondef(p.oid) || ';' from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f' and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') order by p.oid::regprocedure::text" -o "$dir/pre-functions.sql"
  for f in public-schema.sql profiles-licenses-data.sql pre-functions.sql; do
    [ -s "$dir/$f" ] || fail "backup file is empty: $f"
  done
  log "backup written to $dir"
}

case "$MODE" in
  bundle)
    build_bundle
    ;;
  check)
    build_bundle
    require_connection
    run_check pre
    log "check finished: nothing was changed"
    ;;
  verify)
    require_connection
    psql_prod -f "$SQL_DIR/90_verify.sql"
    mkdir -p "$OUTPUT_DIR"
    psql_prod -f "$SQL_DIR/inventory.sql" | tee "$OUTPUT_DIR/inventory-post.txt"
    log "verification finished"
    ;;
  apply)
    [ "${CONFIRM_PRODUCTION_MIGRATION:-}" = "MIGRAR-PRODUCTION" ] || fail "set CONFIRM_PRODUCTION_MIGRATION=MIGRAR-PRODUCTION to apply"
    build_bundle
    require_connection
    run_check pre
    run_backup
    log "dry-run: full bundle inside a transaction that is rolled back"
    psql_prod -f "$OUTPUT_DIR/dry-run.sql" | tee "$OUTPUT_DIR/dry-run-output.txt"
    log "dry-run passed; applying in a single transaction"
    psql_prod --single-transaction -f "$OUTPUT_DIR/bundle.sql" | tee "$OUTPUT_DIR/apply-output.txt"
    log "applied; running post-migration verification"
    psql_prod -f "$SQL_DIR/90_verify.sql"
    mkdir -p "$OUTPUT_DIR"
    psql_prod -f "$SQL_DIR/inventory.sql" | tee "$OUTPUT_DIR/inventory-post.txt"
    log "migration finished successfully (bundle sha256 $BUNDLE_SHA)"
    ;;
  *)
    usage
    ;;
esac
