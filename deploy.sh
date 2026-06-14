#!/bin/bash

# Configuration
PROJECT_ID="solace-andaman"
REGION="asia-east1"
REPO_NAME="cloud-run-source-deploy"
SERVICE_NAME="stech"
IMAGE_TAG="latest"

IMAGE_URL="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:${IMAGE_TAG}"

echo "🚀 Starting deployment for ${SERVICE_NAME}..."

# 1. Authenticate Docker with GCR (Artifact Registry)
echo "🔑 Authenticating Docker..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# 2. Build the image locally
echo "🏗️  Building Docker image for platform linux/amd64..."
docker build --platform linux/amd64 -t ${IMAGE_URL} .

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Exiting."
    exit 1
fi

# 3. Push the image to Artifact Registry
echo "📤 Pushing image to Artifact Registry..."
docker push ${IMAGE_URL}

if [ $? -ne 0 ]; then
    echo "❌ Push failed. Exiting."
    exit 1
fi

# 4. Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_URL} \
  --region ${REGION} \
  --allow-unauthenticated \
  --project ${PROJECT_ID}

if [ $? -ne 0 ]; then
    echo "❌ Deployment failed."
    exit 1
fi

echo "✅ Successfully deployed to Cloud Run!"
