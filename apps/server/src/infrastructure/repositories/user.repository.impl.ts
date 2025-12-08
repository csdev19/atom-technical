import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository';
import { db } from '../firestore';
import { Timestamp } from 'firebase-admin/firestore';

const COLLECTION_NAME = 'users';

export class FirestoreUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    try {
      const snapshot = await db
        .collection(COLLECTION_NAME)
        .where('email', '==', email)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const data = doc.data();
      
      return new User(
        doc.id,
        data.email,
        data.createdAt?.toDate() || new Date()
      );
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async create(user: User): Promise<User> {
    try {
      const docRef = db.collection(COLLECTION_NAME).doc(user.id);
      
      await docRef.set({
        email: user.email,
        createdAt: Timestamp.fromDate(user.createdAt)
      });

      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    try {
      const doc = await db.collection(COLLECTION_NAME).doc(id).get();
      
      if (!doc.exists) {
        return null;
      }

      const data = doc.data()!;
      
      return new User(
        doc.id,
        data.email,
        data.createdAt?.toDate() || new Date()
      );
    } catch (error) {
      console.error('Error finding user by id:', error);
      throw error;
    }
  }
}
