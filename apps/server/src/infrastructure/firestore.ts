import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin
// Uses Application Default Credentials (works in Cloud Functions automatically)
// For local development, set GOOGLE_APPLICATION_CREDENTIALS to your service account file
if (getApps().length === 0) {
  const projectId = process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID;
  
  if (projectId) {
    initializeApp({
      projectId: projectId
    });
    console.log(`🔥 Firebase initialized for project: ${projectId}`);
  } else {
    // Will use Application Default Credentials (works in Cloud Functions)
    initializeApp();
    console.log('🔥 Firebase initialized with Application Default Credentials');
  }
}

export const db = getFirestore();
console.log('✅ Firestore database initialized');



