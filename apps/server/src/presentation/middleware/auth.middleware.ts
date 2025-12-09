import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/auth.service.js';
import { FirebaseAuthProvider } from '../../infrastructure/auth/firebase-auth.provider.js';

const authService = new AuthService(new FirebaseAuthProvider());

/**
 * Authentication middleware
 * Verifies Firebase ID token from Authorization header
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  authService.verifyIdToken(token)
    .then(authUser => {
      // Attach user info to request for use in route handlers
      (req as any).user = {
        uid: authUser.uid,
        email: authUser.email
      };
      next();
    })
    .catch(() => {
      res.status(401).json({ message: 'Invalid or expired token' });
    });
}
