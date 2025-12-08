import { getAuth } from 'firebase-admin/auth';
import type { DecodedIdToken, UserRecord } from 'firebase-admin/auth';
import { AuthProvider } from '@atom-technical/domain/auth';

export class FirebaseAuthProvider implements AuthProvider {
  private auth = getAuth();

  createUser(email: string, password: string): Promise<UserRecord> {
    return this.auth.createUser({
      email,
      password,
      emailVerified: false
    });
  }

  getUserByEmail(email: string): Promise<UserRecord> {
    return this.auth.getUserByEmail(email);
  }

  getUser(uid: string): Promise<UserRecord> {
    return this.auth.getUser(uid);
  }

  createCustomToken(uid: string): Promise<string> {
    return this.auth.createCustomToken(uid);
  }

  verifyIdToken(idToken: string): Promise<DecodedIdToken> {
    return this.auth.verifyIdToken(idToken);
  }

  deleteUser(uid: string): Promise<void> {
    return this.auth.deleteUser(uid);
  }
}

