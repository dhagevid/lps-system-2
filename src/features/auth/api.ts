import { localDB } from "../../lib/localDatabase";
import type { User } from "../../lib/storage";

interface LoginResponse {
    success: boolean;
    data: {
        access_token: string;
        user: User;
    };
    message: string;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
    // Simulating API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const user = localDB.getUserByUsername(username);

    if (user && user.password === password) {
        return {
            success: true,
            data: {
                access_token: 'mock-jwt-token-' + Date.now(),
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role,
                    shop: user.shop
                }
            },
            message: 'Login successful'
        };
    }

    return {
        success: false,
        data: {} as any,
        message: 'Invalid username or password'
    };
}
