# Server App

Express server with Firebase Cloud Functions support.

## Local Development

Run the Express server locally (without Firebase):

```bash
pnpm dev
```

## Firebase Cloud Functions

### Setup

1. Install Firebase CLI globally (if not already installed):
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase in this directory (if not already done):
```bash
firebase init functions
```

4. Update `.firebaserc` with your Firebase project ID.

### Development with Firebase Emulators

```bash
pnpm serve:functions
```

This will start the Firebase emulator and you can test your functions locally.

### Build Functions

```bash
pnpm build:functions
```

### Deploy to Firebase

```bash
pnpm deploy:functions
```

## Project Structure

- `src/index.ts` - Express app (works for both local dev and Cloud Functions)
- `src/functions.ts` - Firebase Cloud Functions wrapper
- `lib/` - Compiled JavaScript for Cloud Functions (generated)

## Environment Variables

For local development, create a `.env` file:
```
PORT=3000
NODE_ENV=development
```

For Cloud Functions, use Firebase config:
```bash
firebase functions:config:set app.env="production"
```
