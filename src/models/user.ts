import { v4 as uuidv4 } from 'uuid';

export interface User {
    id: string;
    username: string;
    passwordHash: string;
}

export const users: User[] = [];
