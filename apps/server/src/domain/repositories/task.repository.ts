import { Task } from '../entities/task.entity.js';

export interface TaskRepository {
  findByUserId(userId: string): Promise<Task[]>;
  create(task: Task): Promise<Task>;
  update(id: string, task: Partial<Task>): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
  findById(id: string): Promise<Task | null>;
}

