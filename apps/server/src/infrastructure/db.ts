import { FirestoreUserRepository } from './repositories/user.repository.impl';
import { FirestoreTaskRepository } from './repositories/task.repository.impl';

export const userRepository = new FirestoreUserRepository();
export const taskRepository = new FirestoreTaskRepository();

