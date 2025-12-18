import { describe, it, expect, beforeEach, vi } from 'vitest';
import { listTasks, createTask } from '../todoController.js';
import type { Request, Response } from 'express';
import prisma from '../../lib/prisma.js';

vi.mock('../../lib/prisma.js', () => ({
    default: {
        task: {
            count: vi.fn(),
            findMany: vi.fn(),
            findUnique: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
    },
}));

describe('Todo Controller', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let responseData: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockRequest = {};
        mockResponse = {
            json: vi.fn((data) => {
                responseData = data;
                return mockResponse as Response;
            }),
            status: vi.fn((code) => {
                return mockResponse as Response;
            }),
        };
    });

    it('should list tasks with pagination', async () => {
        mockRequest.query = { page: '1', limit: '10' };
        (prisma.task.count as any).mockResolvedValue(1);
        (prisma.task.findMany as any).mockResolvedValue([{ id: '1', name: 'Test Task' }]);

        await listTasks(mockRequest as Request, mockResponse as Response);

        expect(prisma.task.count).toHaveBeenCalled();
        expect(prisma.task.findMany).toHaveBeenCalled();
        expect(responseData).toHaveProperty('data');
        expect(responseData.total).toBe(1);
    });

    it('should create a task', async () => {
        mockRequest.body = { name: 'New Task', group: 'Work', priority: 'High', status: 'TO DO', assignedTo: 'rizwan' };
        (req: any) => (req.user = { id: 'user-1' });
        (prisma.task.create as any).mockResolvedValue({ id: '1', ...mockRequest.body });

        await createTask(mockRequest as any, mockResponse as Response);

        expect(prisma.task.create).toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(201);
    });
});
