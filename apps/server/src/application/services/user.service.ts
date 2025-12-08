import { AuthService } from './auth.service';
import { userRepository } from '../../infrastructure/db';
import { User } from '../../domain/entities/user.entity';

export class UserService {
  private authService = new AuthService();

  async createUser(email: string): Promise<User> {
    // Create user in Firebase Auth
    const authUser = await this.authService.createUser(email);
    
    // Create corresponding user in Firestore
    const user = new User(
      authUser.uid,
      authUser.email,
      authUser.createdAt
    );
    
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

  async initializeMockUsers() {
    const mockUsers = [
      { email: 'test@example.com' },
      { email: 'admin@test.com' },
      { email: 'user@demo.com' }
    ];

    for (const mockUser of mockUsers) {
      try {
        const existing = await this.getUserByEmail(mockUser.email);
        if (!existing) {
          await this.createUser(mockUser.email);
          console.log(`✅ Created mock user: ${mockUser.email}`);
        }
      } catch (error: any) {
        // User might already exist in Firebase Auth but not in Firestore
        if (error.message !== 'User already exists') {
          console.error(`Error creating mock user ${mockUser.email}:`, error);
        }
      }
    }
  }
}

