import { getAuth } from 'firebase-admin/auth';
import { UserRecord } from 'firebase-admin/auth';

export interface AuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  createdAt: Date;
}

export class AuthService {
  private auth = getAuth();

  async createUser(email: string, password: string): Promise<AuthUser> {
    try {
      const userRecord = await this.auth.createUser({
        email: email,
        password: password, // Firebase Admin SDK handles password hashing
        emailVerified: false
      });

      return {
        uid: userRecord.uid,
        email: userRecord.email || email,
        emailVerified: userRecord.emailVerified,
        createdAt: new Date(userRecord.metadata.creationTime)
      };
    } catch (error: any) {
      if (error.code === 'auth/email-already-exists') {
        throw new Error('User already exists');
      }
      if (error.code === 'auth/invalid-password') {
        throw new Error('Invalid password');
      }
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<AuthUser | null> {
    try {
      const userRecord = await this.auth.getUserByEmail(email);
      return {
        uid: userRecord.uid,
        email: userRecord.email || email,
        emailVerified: userRecord.emailVerified,
        createdAt: new Date(userRecord.metadata.creationTime)
      };
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  }

  async getUserById(uid: string): Promise<AuthUser | null> {
    try {
      const userRecord = await this.auth.getUser(uid);
      return {
        uid: userRecord.uid,
        email: userRecord.email || '',
        emailVerified: userRecord.emailVerified,
        createdAt: new Date(userRecord.metadata.creationTime)
      };
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  }

  async createCustomToken(uid: string): Promise<string> {
    return await this.auth.createCustomToken(uid);
  }

  async verifyIdToken(idToken: string): Promise<AuthUser> {
    try {
      const decodedToken = await this.auth.verifyIdToken(idToken);
      const userRecord = await this.auth.getUser(decodedToken.uid);
      
      return {
        uid: userRecord.uid,
        email: userRecord.email || '',
        emailVerified: userRecord.emailVerified,
        createdAt: new Date(userRecord.metadata.creationTime)
      };
    } catch (error: any) {
      throw new Error('Invalid or expired token');
    }
  }

  async deleteUser(uid: string): Promise<void> {
    await this.auth.deleteUser(uid);
  }
}

