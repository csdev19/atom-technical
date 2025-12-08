import { AuthProvider, AuthUser, AuthUserRecord } from '@atom-technical/domain/auth';

const toAuthUser = (record: AuthUserRecord, fallbackEmail: string): AuthUser => ({
  uid: record.uid,
  email: record.email || fallbackEmail,
  emailVerified: record.emailVerified,
  createdAt: new Date(record.metadata.creationTime ?? Date.now())
});

export class AuthService {
  constructor(private provider: AuthProvider) {}

  async createUser(email: string, password: string): Promise<AuthUser> {
    try {
      const userRecord = await this.provider.createUser(email, password);

      return toAuthUser(userRecord, email);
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
      const userRecord = await this.provider.getUserByEmail(email);
      return toAuthUser(userRecord, email);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  }

  async getUserById(uid: string): Promise<AuthUser | null> {
    try {
      const userRecord = await this.provider.getUser(uid);
      return toAuthUser(userRecord, '');
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  }

  async createCustomToken(uid: string): Promise<string> {
    return this.provider.createCustomToken(uid);
  }

  async verifyIdToken(idToken: string): Promise<AuthUser> {
    try {
      const decodedToken = await this.provider.verifyIdToken(idToken);
      const userRecord = await this.provider.getUser(decodedToken.uid);

      return toAuthUser(userRecord, '');
    } catch (error: any) {
      throw new Error('Invalid or expired token');
    }
  }

  async deleteUser(uid: string): Promise<void> {
    await this.provider.deleteUser(uid);
  }
}

