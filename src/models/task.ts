export const TaskStatus = {
    TODO: 'TO DO',
    IN_PROGRESS: 'IN PROGRESS',
    IN_REVIEW: 'IN REVIEW',
    BLOCKED: 'BLOCKED',
    COMPLETED: 'COMPLETED',
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export interface Task {
    id: string;
    name: string;
    description?: string;
    group: string;
    priority: 'Low' | 'Medium' | 'High';
    status: TaskStatus;
    assignedTo: string;
    deadline?: string;
}
