import { FirestoreUserRepository } from './repositories/user.repository.impl.js';
import { FirestoreTaskRepository } from './repositories/task.repository.impl.js';

export const userRepository = new FirestoreUserRepository();
export const taskRepository = new FirestoreTaskRepository();

