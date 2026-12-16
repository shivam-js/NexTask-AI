import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  getTaskStats,
  updateTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/taskValidator.js';

const router = Router();

router.use(protect);

router.get('/stats', getTaskStats);
router.get('/', validate(taskQuerySchema, 'query'), getTasks);
router.post('/', validate(createTaskSchema), createTask);
router.get('/:id', getTaskById);
router.patch('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

export default router;
