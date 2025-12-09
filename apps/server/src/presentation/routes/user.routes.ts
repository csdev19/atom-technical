import { Router } from 'express';
import { userRepository } from '../../infrastructure/db.js';
import { User } from '../../domain/entities/index.js';

const router: Router = Router();

router.get('/:email', async (req, res) => {
  try {
    const user = await userRepository.findByEmail(req.params.email);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error finding user', error });
  }
});

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ message: 'Email is required' });
      return;
    }

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      res.status(409).json({ message: 'User already exists' });
      return;
    }

    const newUser = new User(
      Date.now().toString(),
      email,
      new Date()
    );

    const createdUser = await userRepository.create(newUser);
    res.status(201).json(createdUser);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error });
  }
});

export default router;
