import type { Request, Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthRequest } from '../middleware/auth.js';

export const listTasks = async (req: Request, res: Response) => {
    const { q, status, page = '1', limit = '10' } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (q) {
        const query = q as string;
        where.OR = [
            { name: { contains: query } },
            { id: { contains: query } },
        ];
    }

    if (status) {
        where.status = status as string;
    }

    try {
        const [total, results] = await Promise.all([
            prisma.task.count({ where }),
            prisma.task.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { createdAt: 'desc' },
            }),
        ]);

        res.json({
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum),
            data: results
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tasks' });
    }
};

export const getTaskDetail = async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: 'Task ID is required' });

    try {
        const task = await prisma.task.findUnique({
            where: { id: id as string },
        });

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching task detail' });
    }
};

export const createTask = async (req: AuthRequest, res: Response) => {
    const { name, description, group, priority, status, assignedTo, deadline } = req.body;
    const userId = req.user?.id;

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const newTask = await prisma.task.create({
            data: {
                name,
                description,
                group,
                priority,
                status,
                assignedTo,
                deadline,
                userId: userId as string,
            },
        });

        res.status(201).json(newTask);
    } catch (error) {
        res.status(500).json({ message: 'Error creating task' });
    }
};

export const updateTask = async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: 'Task ID is required' });

    try {
        const updatedTask = await prisma.task.update({
            where: { id: id as string },
            data: req.body,
        });
        res.json(updatedTask);
    } catch (error) {
        res.status(404).json({ message: 'Task not found' });
    }
};

export const deleteTask = async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: 'Task ID is required' });

    try {
        await prisma.task.delete({
            where: { id: id as string },
        });
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ message: 'Task not found' });
    }
};
