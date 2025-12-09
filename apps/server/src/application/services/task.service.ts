import { taskRepository } from '../../infrastructure/db.js';
import { Task } from '../../domain/entities/index.js';

export class TaskService {
  async getTasksByUserId(userId: string): Promise<Task[]> {
    return await taskRepository.findByUserId(userId);
  }

  async createTask(taskData: {
    userId: string;
    title: string;
    description: string;
    completed?: boolean;
  }): Promise<Task> {
    const task = new Task(
      // Let Firestore generate the ID or use a UUID
      // But currently the repository uses set(doc(id))
      // It's better to let Firestore generate the ID if we pass a null ID
      // However, the Task entity constructor expects an ID.
      // So we can generate one here, but better is to change repo to add().
      // For now, let's keep it simple and generate a random ID or UUID.
      // Or we can rely on repository to use doc().set() with custom ID.
      // Let's use a cleaner ID generation or uuid library if available.
      // Falling back to random string for now as per existing code.
      Date.now().toString(36) + Math.random().toString(36).substring(2),
      taskData.userId,
      taskData.title,
      taskData.description || '',
      taskData.completed || false,
      new Date(),
      new Date()
    );

    return await taskRepository.create(task);
  }

  async updateTask(id: string, taskUpdate: Partial<Task>): Promise<Task | null> {
    return await taskRepository.update(id, taskUpdate);
  }

  async deleteTask(id: string): Promise<boolean> {
    return await taskRepository.delete(id);
  }

  async getTaskById(id: string): Promise<Task | null> {
    return await taskRepository.findById(id);
  }
}
