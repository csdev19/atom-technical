# Firebase Web App Config - Example

## ❌ NOT This (Application Default Credentials - for backend only)
```json
{
  "account": "",
  "client_id": "...",
  "client_secret": "...",
  "quota_project_id": "atom-technical-assessment",
  "refresh_token": "...",
  "type": "authorized_user",
  "universe_domain": "googleapis.com"
}
```
**This file does NOT have an API key!** This is for backend/server authentication only.

## ✅ This is What You Need (Firebase Web App Config - for frontend)
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC1234567890abcdefghijklmnopqrstuvwxyz",  // ← THIS IS THE API KEY
  authDomain: "atom-technical-assessment.firebaseapp.com",
  projectId: "atom-technical-assessment",
  storageBucket: "atom-technical-assessment.firebasestorage.app",
  messagingSenderId: "123456789012",  // ← Numeric ID
  appId: "1:123456789012:web:abcdef1234567890"  // ← Format: 1:PROJECT_NUMBER:web:APP_ID
};
```

## Where to Get It

1. Go to: https://console.firebase.google.com/project/atom-technical-assessment/settings/general
2. Scroll down to **"Your apps"** section
3. If you see a web app (</> icon):
   - Click the gear icon ⚙️ next to it
   - Click **"SDK setup and configuration"**
   - Select **"Config"** tab
   - You'll see the `firebaseConfig` object
4. If NO web app exists:
   - Click the **`</>`** (Web icon) button
   - Register app with nickname: `web-app`
   - Click **"Register app"**
   - The config will be shown immediately

## Which Property is the API Key?

The **`apiKey`** property is what you need. It looks like:
- Starts with: `AIza...`
- Example: `"AIzaSyC1234567890abcdefghijklmnopqrstuvwxyz"`
- This is the **Web API Key** for your Firebase project

## How to Use It

Copy the `apiKey` value from the Firebase Console and paste it in:
- `apps/web/src/environments/environment.ts` (line 6)
- `apps/web/src/environments/environment.development.ts` (line 6)

Replace: `"YOUR_API_KEY_HERE"` with your actual API key.

