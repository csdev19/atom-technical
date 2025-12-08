import { Router, Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service';
import { UserService } from '../../application/services/user.service';

const router: Router = Router();
const authService = new AuthService();
const userService = new UserService();

/**
 * POST /api/auth/signup
 * Create a new user account
 */
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Create user in Firebase Auth and Firestore
    const user = await userService.createUser(email);
    
    // Generate custom token for the user
    const customToken = await authService.createCustomToken(user.id);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      },
      token: customToken
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    if (error.message === 'User already exists') {
      return res.status(409).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Error creating user', error: String(error) });
  }
});

/**
 * POST /api/auth/login
 * Login with email
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user by email
    const user = await userService.getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate custom token for the user
    const customToken = await authService.createCustomToken(user.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      },
      token: customToken
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error during login', error: String(error) });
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

/**
 * POST /api/auth/signup
 * Create a new user account
 */
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Create user in Firebase Auth
    const authUser = await authService.createUser(email);
    
    // Generate custom token for the user
    const customToken = await authService.createCustomToken(authUser.uid);

    res.status(201).json({
      user: {
        id: authUser.uid,
        email: authUser.email,
        createdAt: authUser.createdAt
      },
      token: customToken
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    if (error.message === 'User already exists') {
      return res.status(409).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Error creating user', error: String(error) });
  }
});

/**
 * POST /api/auth/login
 * Login with email
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user by email in Firebase Auth
    const authUser = await authService.getUserByEmail(email);
    if (!authUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate custom token for the user
    const customToken = await authService.createCustomToken(authUser.uid);

    res.json({
      user: {
        id: authUser.uid,
        email: authUser.email,
        createdAt: authUser.createdAt
      },
      token: customToken
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error during login', error: String(error) });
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

    res.json({
      id: authUser.uid,
      email: authUser.email,
      createdAt: authUser.createdAt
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
