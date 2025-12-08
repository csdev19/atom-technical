# Firebase Frontend Setup - Quick Guide

## Get Your Firebase Web App Config

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select project**: `atom-technical-assessment`
3. **Click ⚙️ → Project Settings**
4. **Scroll to "Your apps" section**
5. **If no web app exists**:
   - Click `</>` (Web icon)
   - Register app with nickname: `web-app`
   - Click "Register app"
6. **Copy the `firebaseConfig` object**

## Update Environment Files

Once you have the config, update these files:
- `apps/web/src/environments/environment.ts`
- `apps/web/src/environments/environment.development.ts`

Replace the placeholder values with your actual Firebase config values.

## Quick Copy-Paste Template

After getting your config from Firebase Console, update both environment files:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_ACTUAL_API_KEY_HERE",
    authDomain: "atom-technical-assessment.firebaseapp.com",
    projectId: "atom-technical-assessment",
    storageBucket: "atom-technical-assessment.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  },
  apiUrl: 'http://localhost:3000/api'
};
```

## What Each Value Means

- **apiKey**: Web API key (starts with "AIza...")
- **authDomain**: `your-project-id.firebaseapp.com`
- **projectId**: `atom-technical-assessment`
- **storageBucket**: `your-project-id.firebasestorage.app`
- **messagingSenderId**: Numeric sender ID
- **appId**: App identifier (format: `1:123456789:web:abcdef`)

