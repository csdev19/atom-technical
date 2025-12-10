import 'dotenv/config'; // Load environment variables from .env file - MUST be first
import express from 'express';
import { onRequest } from 'firebase-functions/v2/https';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import './infrastructure/firestore.js'; // Initialize Firestore
import userRoutes from './presentation/routes/user.routes.js';
import taskRoutes from './presentation/routes/task.routes.js';
import authRoutes from './presentation/routes/auth.routes.js';

// Get package.json version
// Works in both development (src/) and production (lib/) contexts
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Try multiple possible paths for package.json
const possiblePaths = [
  join(__dirname, '../../package.json'), // From lib/ in production
  join(__dirname, '../package.json'),    // From src/ in development
  join(process.cwd(), 'package.json')     // Fallback to current working directory
];

let packageJson: any = { version: 'unknown', name: 'server' };
for (const path of possiblePaths) {
  try {
    packageJson = JSON.parse(readFileSync(path, 'utf-8'));
    break;
  } catch (error) {
    // Try next path
    continue;
  }
}

const serverVersion = packageJson.version || 'unknown';

const app: express.Express = express();

// CORS Configuration
// Allow requests from Firebase Hosting domain and localhost for development
const allowedOrigins = [
  'https://atom-technical-assessment.web.app',
  'https://atom-technical-assessment.firebaseapp.com',
  'http://localhost:4200', // Angular dev server
  'http://localhost:3000', // Local development
];

// Simplified CORS middleware - Firebase Functions handles CORS, but we add explicit headers for safety
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  // Check if origin is allowed or if we're in development
  const isAllowed = !origin || allowedOrigins.includes(origin);
  const isDevelopment = !process.env.FUNCTION_TARGET || process.env.NODE_ENV !== 'production';
  
  if (isAllowed || isDevelopment) {
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
    
    // Handle preflight requests immediately
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
  }
  
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint - must be before other routes and accessible without auth
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    functionTarget: process.env.FUNCTION_TARGET || 'local'
  });
});

// API Info endpoint - returns server version and API information
app.get('/api/info', (req, res) => {
  res.json({
    version: `v${serverVersion}`,
    name: packageJson.name || 'server',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      users: '/api/users',
      tasks: '/api/tasks'
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Export for Firebase Functions with optimized configuration
// CORS is handled by Express middleware above
// Firebase Functions will respect the Express CORS configuration
export const api = onRequest({
  memory: '256MiB',
  timeoutSeconds: 60,
  maxInstances: 5,
  cors: true, // Enable CORS - Express middleware handles specific origins
  invoker: 'public', // Allow unauthenticated invocations (required for public endpoints)
}, app);

// For local development only (not in Firebase Functions environment)
if (process.env.NODE_ENV !== 'production' && !process.env.FUNCTION_TARGET) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

export default app;
