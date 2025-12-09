import { Router, Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service.js';
import { UserService } from '../../application/services/user.service.js';
import { FirebaseAuthProvider } from '../../infrastructure/auth/firebase-auth.provider.js';

const router: Router = Router();
const authService = new AuthService(new FirebaseAuthProvider());
const userService = new UserService();

/**
 * POST /api/auth/signup
 * Create a new user account with email and password
 */
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Create user in Firebase Auth with password and Firestore
    const user = await userService.createUser(email, password);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    if (error.message === 'User already exists') {
      return res.status(409).json({ message: 'User already exists' });
    }
    if (error.message === 'Invalid password') {
      return res.status(400).json({ message: 'Invalid password' });
    }
    res.status(500).json({ message: 'Error creating user', error: String(error) });
  }
});

/**
 * POST /api/auth/login
 * Login with email and password
 * Note: Password verification happens on frontend via Firebase Client SDK
 * This endpoint just verifies the user exists
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // Find user by email (password verification happens on frontend)
    const user = await userService.getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user info (password verification is done by Firebase Client SDK on frontend)
    res.json({
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error during login', error: String(error) });
  }
});

/**
 * POST /api/auth/sync-user
 * Sync user from Firebase Auth to Firestore (called after frontend creates user)
 */
router.post('/sync-user', async (req: Request, res: Response) => {
  try {
    const { id, email } = req.body;

    if (!id || !email) {
      return res.status(400).json({ message: 'User id and email are required' });
    }

    const user = await userService.syncUser(id, email);

    res.status(201).json({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Sync user error:', error);
    res.status(500).json({ message: 'Error syncing user', error: String(error) });
  }
});

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Verify Firebase ID token
    const authUser = await authService.verifyIdToken(token);
    
    // Get user from Firestore
    const user = await userService.getUserById(authUser.uid);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt
    });
  } catch (error: any) {
    console.error('Get me error:', error);
    if (error.message === 'Invalid or expired token') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    res.status(500).json({ message: 'Error getting user', error: String(error) });
  }
});

/**
 * POST /api/auth/logout
 * Logout (client-side token removal, no server action needed for Firebase)
 */
router.post('/logout', async (req: Request, res: Response) => {
  // Firebase tokens are stateless, so logout is handled client-side
  // by removing the token from storage
  res.json({ message: 'Logged out successfully' });
});

export default router;
