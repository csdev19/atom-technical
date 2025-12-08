import 'dotenv/config'; // Load environment variables from .env file - MUST be first
import express from 'express';
import cors from 'cors';
import './infrastructure/firestore'; // Initialize Firestore
import userRoutes from './presentation/routes/user.routes';
import taskRoutes from './presentation/routes/task.routes';
import authRoutes from './presentation/routes/auth.routes';
import { Task } from '@atom-technical/domain/types';

const task: Task = {
  id: '1',
  userId: '1',
  title: 'Test Task',
  description: 'This is a test task',
  completed: false,
  createdAt: new Date(),
  updatedAt: new Date()
};
console.log(task);

const app: express.Express = express();

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// For local development
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

export default app;
