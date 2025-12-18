import { describe, it, expect, beforeEach, vi } from 'vitest';
import { register, login } from '../authController.js';
import type { Request, Response } from 'express';
import prisma from '../../lib/prisma.js';
import bcrypt from 'bcryptjs';

vi.mock('../../lib/prisma.js', () => ({
    default: {
        user: {
            findUnique: vi.fn(),
            create: vi.fn(),
        },
    },
}));

describe('Auth Controller', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let responseData: any;
    let responseStatus: number;

    beforeEach(() => {
        vi.clearAllMocks();
        mockRequest = {};
        mockResponse = {
            json: vi.fn((data) => {
                responseData = data;
                return mockResponse as Response;
            }),
            status: vi.fn((code) => {
                responseStatus = code;
                return mockResponse as Response;
            }),
        };
    });

    it('should register a new user', async () => {
        mockRequest.body = { username: 'testuser', password: 'password123' };
        (prisma.user.findUnique as any).mockResolvedValue(null);
        (prisma.user.create as any).mockResolvedValue({ id: '1', username: 'testuser' });

        await register(mockRequest as Request, mockResponse as Response);

        expect(responseStatus).toBe(201);
        expect(responseData.message).toBe('User registered successfully');
    });

    it('should not register an existing user', async () => {
        mockRequest.body = { username: 'testuser', password: 'password123' };
        (prisma.user.findUnique as any).mockResolvedValue({ id: '1', username: 'testuser' });

        await register(mockRequest as Request, mockResponse as Response);

        expect(responseStatus).toBe(400);
        expect(responseData.message).toBe('User already exists');
    });
});
