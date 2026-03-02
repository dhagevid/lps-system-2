export const UserRole = {
    DEO: 'DEO',
    SUPERVISOR: 'Supervisor',
    ADMIN: 'Admin',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
