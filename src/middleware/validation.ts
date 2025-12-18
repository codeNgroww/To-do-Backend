import { z } from 'zod';
import type { Request, Response, NextFunction } from 'express';

export const validate = (schema: z.ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: error.issues.map(e => ({
                    path: e.path.join('.'),
                    message: e.message,
                })),
            });
        }
        next(error);
    }
};

export const taskSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required'),
        description: z.string().optional(),
        group: z.string().min(1, 'Group is required'),
        priority: z.enum(['Low', 'Medium', 'High']),
        status: z.enum(['TO DO', 'IN PROGRESS', 'IN REVIEW', 'BLOCKED', 'COMPLETED']),
        assignedTo: z.string().min(1, 'Assigned to is required'),
        deadline: z.string().optional(),
    }),
});

export const updateTaskSchema = z.object({
    body: taskSchema.shape.body.partial(),
    params: z.object({
        id: z.string().uuid('Invalid task ID format'),
    }),
});

export const getTaskSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid task ID format'),
    }),
});
