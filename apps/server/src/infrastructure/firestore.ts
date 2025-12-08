import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

// Initialize Firebase Admin
// Uses service account for custom token generation (createCustomToken requires it)
// For local development, set GOOGLE_APPLICATION_CREDENTIALS in .env file
if (getApps().length === 0) {
  const projectId = process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID;
  
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Use service account for custom token generation
    try {
      const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
      
      // Validate it's a service account file, not Application Default Credentials
      if (serviceAccount.type !== 'service_account') {
        throw new Error(
          `Invalid service account file. Expected type "service_account" but got "${serviceAccount.type}". ` +
          `Please download the service account JSON from Firebase Console: ` +
          `Project Settings → Service Accounts → Generate new private key`
        );
      }
      
      if (!serviceAccount.project_id && !projectId) {
        throw new Error(
          'Service account file missing project_id. Please ensure you downloaded the correct service account JSON from Firebase Console.'
        );
      }
      
      initializeApp({
        credential: cert(serviceAccount),
        projectId: projectId || serviceAccount.project_id
      });
      console.log(`🔥 Firebase initialized with service account for project: ${projectId || serviceAccount.project_id}`);
    } catch (error: any) {
      if (error.message?.includes('Invalid service account file')) {
        console.error('❌', error.message);
      } else {
        console.error('Error loading service account:', error.message || error);
      }
      throw error;
    }
  } else if (projectId) {
    // Fallback to Application Default Credentials (won't work for createCustomToken)
    initializeApp({
      projectId: projectId
    });
    console.log(`🔥 Firebase initialized for project: ${projectId} (Note: createCustomToken will not work without service account)`);
  } else {
    // Will use Application Default Credentials (works in Cloud Functions)
    initializeApp();
    console.log('🔥 Firebase initialized with Application Default Credentials');
  }
}

export const db = getFirestore();
console.log('✅ Firestore database initialized');



