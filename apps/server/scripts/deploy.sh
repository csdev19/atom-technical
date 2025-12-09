#!/bin/bash
set -e

echo "🔨 Building server functions..."
cd "$(dirname "$0")/.."
pnpm build:functions

echo "🚀 Deploying to Firebase..."
firebase deploy --only functions

echo "✅ Deployment complete!"
echo ""
echo "Your API is now available at:"
echo "https://<region>-<project-id>.cloudfunctions.net/api"

