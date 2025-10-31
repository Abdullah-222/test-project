#!/bin/sh

set -e

echo "=== Environment Variables (subset) ==="
echo "NODE_ENV: ${NODE_ENV}"
echo "DATABASE_HOST: ${DATABASE_HOST}"
echo "DATABASE_PORT: ${DATABASE_PORT}"
echo "DATABASE_USER: ${DATABASE_USER}"
echo "DATABASE_NAME: ${DATABASE_NAME}"
echo "PORT: ${PORT}"
echo "======================================"

# Run DB migrations (compiled against dist)
echo "Running database migrations..."
npm run migration:run || echo "Migration failed or nothing to run, continuing..."

echo "Starting application..."
exec npm run start:prod




