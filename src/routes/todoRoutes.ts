import { Router } from 'express';
import { listTasks, getTaskDetail, createTask, updateTask, deleteTask } from '../controllers/todoController.js';
import { validate, taskSchema, updateTaskSchema, getTaskSchema } from '../middleware/validation.js';
import { rateLimit } from 'express-rate-limit';

const createUpdateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes',
});

const router = Router();

router.get('/', listTasks);
router.get('/:id', validate(getTaskSchema), getTaskDetail);
router.post('/', createUpdateLimiter, validate(taskSchema), createTask);
router.put('/:id', createUpdateLimiter, validate(updateTaskSchema), updateTask);
router.delete('/:id', validate(getTaskSchema), deleteTask);

export default router;
