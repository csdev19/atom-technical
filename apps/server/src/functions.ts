import { onRequest } from 'firebase-functions/v2/https';
import app from './index.js';

// Export Express app as Cloud Function
export const api = onRequest(
  {
    cors: true,
    region: 'us-central1',
  },
  app
);

