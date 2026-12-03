#!/bin/sh
set -eu

if [ -n "${DATABASE_URL:-}" ]; then
  case "$DATABASE_URL" in
    postgresql://*) database_url="${DATABASE_URL#postgresql://}" ;;
    postgres://*) database_url="${DATABASE_URL#postgres://}" ;;
    *) echo "DATABASE_URL must use postgres:// or postgresql://" >&2; exit 1 ;;
  esac

  database_authority="${database_url#*@}"
  database_host_port="${database_authority%%/*}"
  database_name="${database_authority#*/}"
  database_name="${database_name%%\?*}"
  database_name="${DB_NAME:-$database_name}"

  if [ -z "$database_host_port" ] || [ -z "$database_name" ]; then
    echo "DATABASE_URL must include a host, port, and database name" >&2
    exit 1
  fi

  export SPRING_DATASOURCE_URL="jdbc:postgresql://${database_host_port}/${database_name}"
fi

exec java -jar /app/app.jar
