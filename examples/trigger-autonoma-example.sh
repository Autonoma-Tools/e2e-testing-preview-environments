#!/usr/bin/env bash
# Example: trigger an Autonoma run against a local or remote preview URL.
#
# Usage:
#   AUTONOMA_API_KEY=sk_... \
#   AUTONOMA_PROJECT_ID=proj_... \
#   PREVIEW_URL=https://my-pr-42.preview.example.com \
#   COMMIT_SHA=$(git rev-parse HEAD) \
#   BRANCH=$(git rev-parse --abbrev-ref HEAD) \
#     ./examples/trigger-autonoma-example.sh
#
# This wraps `node scripts/trigger-autonoma.js` and is the exact pattern you
# would drop into a non-Vercel CI pipeline (Netlify, Render, Railway, k8s).

set -euo pipefail

: "${AUTONOMA_API_KEY:?Must set AUTONOMA_API_KEY}"
: "${AUTONOMA_PROJECT_ID:?Must set AUTONOMA_PROJECT_ID}"
: "${PREVIEW_URL:?Must set PREVIEW_URL}"

export COMMIT_SHA="${COMMIT_SHA:-$(git rev-parse HEAD 2>/dev/null || echo '')}"
export BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo '')}"

echo "Triggering Autonoma run:"
echo "  preview_url = $PREVIEW_URL"
echo "  commit_sha  = $COMMIT_SHA"
echo "  branch      = $BRANCH"

node "$(dirname "$0")/../scripts/trigger-autonoma.js"
