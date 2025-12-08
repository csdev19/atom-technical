export interface AuthUserRecord {
  uid: string;
  email?: string | null;
  emailVerified: boolean;
  metadata: { creationTime?: string };
}

export interface AuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  createdAt: Date;
}

export interface AuthProvider {
  createUser(email: string, password: string): Promise<AuthUserRecord>;
  getUserByEmail(email: string): Promise<AuthUserRecord>;
  getUser(uid: string): Promise<AuthUserRecord>;
  createCustomToken(uid: string): Promise<string>;
  verifyIdToken(idToken: string): Promise<{ uid: string }>;
  deleteUser(uid: string): Promise<void>;
}

