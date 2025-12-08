import express from 'express';
import cors from 'cors';
import './infrastructure/firestore'; // Initialize Firestore
import userRoutes from './presentation/routes/user.routes';
import taskRoutes from './presentation/routes/task.routes';
import authRoutes from './presentation/routes/auth.routes';
import { UserService } from './application/services/user.service';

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

// Initialize mock users on startup
const userService = new UserService();
userService.initializeMockUsers().catch(console.error);

// For local development
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Mock users will be created: test@example.com, admin@test.com, user@demo.com`);
  });
}

export default app;
