#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 ]]; then
  echo "Uso: bash tests/auth/run.sh <contêiner PostgreSQL de teste em rede Docker privada>" >&2
  exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
pg="$1"
pg_name=$(docker inspect --format '{{.Name}}' "$pg")
network=$(docker inspect --format '{{range $name, $_ := .NetworkSettings.Networks}}{{$name}}{{end}}' "$pg")
db_url="postgres://postgres@${pg_name#/}:5432/academy_rls_test"
secret=$(node -p 'require("node:crypto").randomBytes(32).toString("hex")')
auth=""
rest=""
gateway=""
cleanup() {
  local status=$?
  if (( status != 0 )); then
    if [[ -n "$auth" ]]; then docker logs --tail=12 "$auth" >&2 || true; fi
    if [[ -n "$rest" ]]; then docker logs --tail=12 "$rest" >&2 || true; fi
  fi
  if [[ -n "$gateway" ]]; then kill "$gateway" 2>/dev/null || true; fi
  if [[ -n "$auth" ]]; then docker stop "$auth" >/dev/null || true; fi
  if [[ -n "$rest" ]]; then docker stop "$rest" >/dev/null || true; fi
}
trap cleanup EXIT

docker exec -i "$pg" psql -X -v ON_ERROR_STOP=1 -U postgres -d academy_rls_test <<'SQL'
create schema auth;
create role anon nologin;
create role authenticated nologin;
grant usage on schema auth to authenticated;
create function auth.uid() returns uuid language sql stable
as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
SQL

auth=$(docker run -d --rm --network "$network" -p 127.0.0.1::9999 \
  -e API_EXTERNAL_URL=http://127.0.0.1:3202/auth/v1 \
  -e GOTRUE_SITE_URL=http://127.0.0.1:3100 \
  -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 \
  -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_NAMESPACE=auth \
  -e GOTRUE_DB_DATABASE_URL="$db_url?sslmode=disable&search_path=auth" \
  -e GOTRUE_JWT_SECRET="$secret" -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated \
  -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=true supabase/gotrue:v2.185.0)
export ACADEMY_TEST_AUTH_ORIGIN="http://$(docker port "$auth" 9999/tcp)"
curl -fsS --retry 20 --retry-all-errors --retry-delay 1 "$ACADEMY_TEST_AUTH_ORIGIN/health" >/dev/null
cat supabase/migrations/*.sql | docker exec -i "$pg" psql -X -v ON_ERROR_STOP=1 -U postgres -d academy_rls_test

rest=$(docker run -d --rm --network "$network" -p 127.0.0.1::3000 \
  -e PGRST_DB_URI="$db_url" -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon \
  -e PGRST_JWT_SECRET="$secret" postgrest/postgrest:v13.0.7)
export ACADEMY_TEST_REST_ORIGIN="http://$(docker port "$rest" 3000/tcp)"
curl -fsS --retry 20 --retry-all-errors --retry-delay 1 "$ACADEMY_TEST_REST_ORIGIN/" >/dev/null
node tests/auth/gateway.mjs &
gateway=$!
export ACADEMY_AUTH_TEST_URL=http://127.0.0.1:3202
curl -fsS --retry 10 --retry-all-errors --retry-delay 1 "$ACADEMY_AUTH_TEST_URL/auth/v1/health" >/dev/null
npm run test:e2e -- --project=desktop
