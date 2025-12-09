import { AuthService } from './auth.service.js';
import { userRepository } from '../../infrastructure/db.js';
import { User } from '../../domain/entities/index.js';
import { FirebaseAuthProvider } from '../../infrastructure/auth/firebase-auth.provider.js';

export class UserService {
  private authService = new AuthService(new FirebaseAuthProvider());

  async createUser(email: string, password: string): Promise<User> {
    // Create user in Firebase Auth with password
    const authUser = await this.authService.createUser(email, password);
    
    // Create corresponding user in Firestore
    const user = new User(
      authUser.uid,
      authUser.email,
      authUser.createdAt
    );
    
    await userRepository.create(user);
    return user;
  }

  async syncUser(uid: string, email: string): Promise<User> {
    // Sync user from Firebase Auth to Firestore (called after frontend creates user)
    const existingUser = await userRepository.findById(uid);
    if (existingUser) {
      return existingUser;
    }
    
    // Create user in Firestore if doesn't exist
    const user = new User(uid, email, new Date());
    await userRepository.create(user);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    // First check Firebase Auth
    const authUser = await this.authService.getUserByEmail(email);
    if (!authUser) {
      return null;
    }
    
    // Then get from Firestore
    return await userRepository.findById(authUser.uid);
  }

  async getUserById(uid: string): Promise<User | null> {
    return await userRepository.findById(uid);
  }
}

