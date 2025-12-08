import { taskRepository } from '../../infrastructure/db';
import { Task } from '../../domain/entities/task.entity';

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
      Date.now().toString() + Math.random().toString(36).substring(2, 9),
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

