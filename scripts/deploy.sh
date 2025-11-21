#!/bin/bash

set -e

echo "🚀 Deploying PDF Rule Checker..."

# Build frontend
echo "📦 Building frontend..."
cd frontend
npm run build
cd ..

# Check if environment variables are set
if [ -z "$OPENAI_API_KEY" ] && [ -z "$ANTHROPIC_API_KEY" ]; then
    echo "❌ Please set either OPENAI_API_KEY or ANTHROPIC_API_KEY environment variable"
    exit 1
fi

# Start production server
echo "🌐 Starting production server..."
cd backend
npm start