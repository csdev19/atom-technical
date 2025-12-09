import { Router } from 'express';
import { TaskService } from '../../application/services/task.service.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router: Router = Router();
const taskService = new TaskService();

// All task routes require authentication
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const userId = (req as any).user.uid;
    const tasks = await taskService.getTasksByUserId(userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tasks', error });
  }
});

router.post('/', async (req, res) => {
  try {
    const userId = (req as any).user.uid;
    const { title, description } = req.body;
    
    if (!title) {
      res.status(400).json({ message: 'title is required' });
      return;
    }

    const createdTask = await taskService.createTask({
      userId,
      title,
      description: description || ''
    });
    
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.uid;
    const taskUpdate = req.body;
    
    // Verify task belongs to user
    const task = await taskService.getTaskById(id);
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    
    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden: Task does not belong to user' });
      return;
    }
    
    const updatedTask = await taskService.updateTask(id, taskUpdate);
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.uid;
    
    // Verify task belongs to user
    const task = await taskService.getTaskById(id);
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    
    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden: Task does not belong to user' });
      return;
    }
    
    await taskService.deleteTask(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error });
  }
});

export default router;
