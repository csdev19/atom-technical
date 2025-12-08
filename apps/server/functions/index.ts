import { onRequest } from 'firebase-functions/v2/https';
import * as express from 'express';
import * as cors from 'cors';

const app = express();
app.use(cors({ origin: true }));

// Example Cloud Function endpoint
app.get('/hello', (req, res) => {
  res.json({ message: 'Hello from Cloud Function!' });
});

// Export as Cloud Function
export const api = onRequest(app);

