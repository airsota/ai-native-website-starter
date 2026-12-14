#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE_ID=$(python3 -c "import json; print(json.load(open('${ROOT_DIR}/site.config.json'))['site_id'])")
DB_FILE="${ROOT_DIR}/memory/${SITE_ID}.db"
BACKUP_DIR="${ROOT_DIR}/memory/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

mkdir -p "${BACKUP_DIR}"
if [ -f "${DB_FILE}" ]; then
  cp "${DB_FILE}" "${BACKUP_DIR}/${SITE_ID}_${TIMESTAMP}.db"
  echo "BACKUP_OK: ${BACKUP_DIR}/${SITE_ID}_${TIMESTAMP}.db"
else
  echo "BACKUP_SKIPPED: ${DB_FILE} does not exist yet."
fi
