import { Task } from '../../domain/entities/task.entity';
import { TaskRepository } from '../../domain/repositories/task.repository';
import { db } from '../firestore';
import { Timestamp } from 'firebase-admin/firestore';

const COLLECTION_NAME = 'tasks';

export class FirestoreTaskRepository implements TaskRepository {
  async findByUserId(userId: string): Promise<Task[]> {
    try {
      const snapshot = await db
        .collection(COLLECTION_NAME)
        .where('userId', '==', userId)
        .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        return new Task(
          doc.id,
          data.userId,
          data.title,
          data.description || '',
          data.completed || false,
          data.createdAt?.toDate() || new Date(),
          data.updatedAt?.toDate() || new Date()
        );
      });
    } catch (error) {
      console.error('Error finding tasks by userId:', error);
      throw error;
    }
  }

  async create(task: Task): Promise<Task> {
    try {
      const docRef = db.collection(COLLECTION_NAME).doc(task.id);
      
      await docRef.set({
        userId: task.userId,
        title: task.title,
        description: task.description,
        completed: task.completed,
        createdAt: Timestamp.fromDate(task.createdAt),
        updatedAt: Timestamp.fromDate(task.updatedAt)
      });

      return task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async update(id: string, taskUpdate: Partial<Task>): Promise<Task | null> {
    try {
      const docRef = db.collection(COLLECTION_NAME).doc(id);
      const doc = await docRef.get();

      if (!doc.exists) {
        return null;
      }

      const updateData: any = {
        updatedAt: Timestamp.fromDate(new Date())
      };

      if (taskUpdate.title !== undefined) updateData.title = taskUpdate.title;
      if (taskUpdate.description !== undefined) updateData.description = taskUpdate.description;
      if (taskUpdate.completed !== undefined) updateData.completed = taskUpdate.completed;
      if (taskUpdate.userId !== undefined) updateData.userId = taskUpdate.userId;

      await docRef.update(updateData);

      const updatedDoc = await docRef.get();
      const data = updatedDoc.data()!;

      return new Task(
        updatedDoc.id,
        data.userId,
        data.title,
        data.description || '',
        data.completed || false,
        data.createdAt?.toDate() || new Date(),
        data.updatedAt?.toDate() || new Date()
      );
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const docRef = db.collection(COLLECTION_NAME).doc(id);
      const doc = await docRef.get();

      if (!doc.exists) {
        return false;
      }

      await docRef.delete();
      return true;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<Task | null> {
    try {
      const doc = await db.collection(COLLECTION_NAME).doc(id).get();

      if (!doc.exists) {
        return null;
      }

      const data = doc.data()!;
      
      return new Task(
        doc.id,
        data.userId,
        data.title,
        data.description || '',
        data.completed || false,
        data.createdAt?.toDate() || new Date(),
        data.updatedAt?.toDate() || new Date()
      );
    } catch (error) {
      console.error('Error finding task by id:', error);
      throw error;
    }
  }
}
