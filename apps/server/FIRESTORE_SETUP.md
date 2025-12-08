# Firestore Setup Guide

> 📖 **For detailed environment variable setup, see [ENV_SETUP.md](./ENV_SETUP.md)**

## Quick Start: Connect to Real Firebase

1. **Get Service Account Key**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project (or create one)
   - Go to **Project Settings** → **Service Accounts** tab
   - Click **Generate New Private Key**
   - Download the JSON file

2. **Create `.env` file**:
   ```bash
   cd apps/server
   echo "GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account-key.json" > .env
   echo "GCLOUD_PROJECT=your-project-id" >> .env
   ```

3. **Run the Server**:
   ```bash
   cd apps/server
   pnpm dev
   ```

## Cloud Functions Deployment

When deploying to Cloud Functions, Firebase Admin SDK automatically uses Application Default Credentials. No additional configuration is needed.

## Environment Variables

See [ENV_SETUP.md](./ENV_SETUP.md) for complete details on:
- Required environment variables
- Where to get Firebase credentials
- Troubleshooting guide

## Collections

The application uses two Firestore collections:

- **`users`**: Stores user data
  - Fields: `email`, `createdAt` (Timestamp)
  
- **`tasks`**: Stores task data
  - Fields: `userId`, `title`, `description`, `completed`, `createdAt` (Timestamp), `updatedAt` (Timestamp)

## Mock Users

On server startup, the following mock users are automatically created if they don't exist:
- `test@example.com`
- `admin@test.com`
- `user@demo.com`
