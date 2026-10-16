#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="bullion-dev-local"
DB_CONTAINER="supabase_db_${PROJECT_ID}"
API_URL="http://127.0.0.1:54321"

if ! docker inspect "${DB_CONTAINER}" >/dev/null 2>&1; then
  echo "Local Supabase is not running. Run: pnpm db:start" >&2
  exit 1
fi

STATUS_ENV="$(pnpm exec supabase status -o env)"
SERVICE_ROLE_KEY="$(printf '%s\n' "${STATUS_ENV}" | sed -n 's/^SERVICE_ROLE_KEY="\(.*\)"$/\1/p')"
if [[ -z "${SERVICE_ROLE_KEY}" ]]; then
  echo "Could not read the local service-role key." >&2
  exit 1
fi

RUN_ID="$(date +%s)-${RANDOM}"
PASSWORD="LocalTest-${RUN_ID}-Aa1!"

create_user() {
  local kind="$1"
  local email="bullion.${kind}.${RUN_ID}@gmail.com"
  local response
  response="$(curl --fail-with-body --silent --show-error \
    -X POST "${API_URL}/auth/v1/admin/users" \
    -H "apikey: ${SERVICE_ROLE_KEY}" \
    -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" \
    -H "Content-Type: application/json" \
    --data "{\"email\":\"${email}\",\"password\":\"${PASSWORD}\",\"email_confirm\":true}")"
  RESPONSE="${response}" node -e '
    const body = JSON.parse(process.env.RESPONSE);
    if (!body.id) throw new Error("Local GoTrue did not return a user id");
    process.stdout.write(body.id);
  '
}

ADMIN_ID="$(create_user admin)"
NON_ADMIN_ID="$(create_user user)"
CLIENT_ID="$(create_user client)"

# Promote only the disposable local fixture. Production credentials are never read.
docker exec -i "${DB_CONTAINER}" psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
  -v admin_id="${ADMIN_ID}" >/dev/null <<'SQL'
update public.profiles
set role = 'admin'
where id = :'admin_id'::uuid;
SQL

docker exec -i "${DB_CONTAINER}" psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
  -v admin_id="${ADMIN_ID}" \
  -v non_admin_id="${NON_ADMIN_ID}" \
  -v client_id="${CLIENT_ID}" \
  < supabase/tests/admin_license_management.sql

docker exec -i "${DB_CONTAINER}" psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
  < supabase/tests/security_regression.sql

echo "Administrative RPC and security regression tests passed against local Supabase."
