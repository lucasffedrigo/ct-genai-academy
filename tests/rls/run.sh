#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 ]]; then
  echo "Uso: bash tests/rls/run.sh <contêiner PostgreSQL de teste>" >&2
  exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
cat tests/rls/setup.sql supabase/migrations/*.sql tests/rls/lesson-progress.sql |
  docker exec -i "$1" psql -X -v ON_ERROR_STOP=1 -U postgres -d academy_rls_test
