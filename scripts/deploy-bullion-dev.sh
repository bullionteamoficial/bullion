#!/usr/bin/env bash
set -euo pipefail

readonly EXPECTED_PROJECT_REF="vzljvvgmfohuhaohxvjg"
readonly MODE="${1:-}"
readonly PROVIDED_PROJECT_REF="${BULLION_DEV_PROJECT_REF:-}"
readonly LINKED_REF_FILE="supabase/.temp/project-ref"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

[[ "${MODE}" == "dry-run" || "${MODE}" == "apply" ]] || \
  fail "usage: BULLION_DEV_PROJECT_REF=<ref> pnpm db:dev:dry-run|db:dev:apply"

[[ -n "${PROVIDED_PROJECT_REF}" ]] || \
  fail "BULLION_DEV_PROJECT_REF is required"

[[ "${PROVIDED_PROJECT_REF}" == "${EXPECTED_PROJECT_REF}" ]] || \
  fail "project reference does not match the approved BULLION DEV project"

command -v pnpm >/dev/null || fail "pnpm is required"
[[ -f supabase/config.toml ]] || fail "run this command from the repository root"

# Linking only records the approved public project reference locally. Authentication
# must already exist in the developer's Supabase CLI session; no token is accepted here.
pnpm exec supabase link --project-ref "${EXPECTED_PROJECT_REF}"

[[ -f "${LINKED_REF_FILE}" ]] || fail "Supabase CLI did not create ${LINKED_REF_FILE}"
LINKED_PROJECT_REF="$(tr -d '[:space:]' < "${LINKED_REF_FILE}")"
[[ "${LINKED_PROJECT_REF}" == "${EXPECTED_PROJECT_REF}" ]] || \
  fail "linked project changed unexpectedly; refusing remote database operation"

if [[ "${MODE}" == "dry-run" ]]; then
  pnpm exec supabase db push --linked --dry-run
  printf 'Dry run completed for approved BULLION DEV project %s.\n' "${EXPECTED_PROJECT_REF}"
  exit 0
fi

[[ "${BULLION_DEV_APPLY_CONFIRMATION:-}" == "APPLY_TO_BULLION_DEV_${EXPECTED_PROJECT_REF}" ]] || \
  fail "set BULLION_DEV_APPLY_CONFIRMATION=APPLY_TO_BULLION_DEV_${EXPECTED_PROJECT_REF} to apply"

pnpm exec supabase db push --linked
printf 'Migrations applied to approved BULLION DEV project %s.\n' "${EXPECTED_PROJECT_REF}"
