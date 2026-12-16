import { API_BASE_URL } from '../lib/apiConfig';

export type UserRole = 'admin' | 'editor' | 'guest';

export interface User {
    id: string;
    username: string;
    role: UserRole;
    email: string;
    lastActive?: string;
}

export interface AuthSession {
    user: User;
    token: string;
    expiresAt: number; // unix ms timestamp
}



const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_KEY = 'etidi_session';

export function getAuthHeader(): { Authorization: string } {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { Authorization: '' };
    try {
        const session: AuthSession = JSON.parse(raw);
        return { Authorization: `Bearer ${session.token}` };
    } catch {
        return { Authorization: '' };
    }
}

class UserService {
    private readonly SESSION_KEY = SESSION_KEY;

    // ---- Auth actions ----

    async login(username: string, rawPassword: string): Promise<User | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, passwordHash: rawPassword })
            });

            if (response.ok) {
                const data = await response.json();
                const session: AuthSession = {
                    user: data.user,
                    token: data.token,
                    expiresAt: Date.now() + SESSION_TTL_MS,
                };
                localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
                return data.user;
            }
            return null;
        } catch (error) {
            console.error("Login failed", error);
            return null;
        }
    }

    logout() {
        localStorage.removeItem(this.SESSION_KEY);
    }

    getCurrentUser(): User | null {
        const raw = localStorage.getItem(this.SESSION_KEY);
        if (!raw) return null;
        try {
            const session: AuthSession = JSON.parse(raw);
            if (Date.now() > session.expiresAt) {
                this.logout();
                return null;
            }
            return session.user;
        } catch {
            this.logout();
            return null;
        }
    }

    private getAuthHeader() {
        return getAuthHeader();
    }

    // ---- User directory CRUD (Proxy to backend in real app) ----

    async getUsers(): Promise<User[]> {
        const response = await fetch(`${API_BASE_URL}/content/users_list`, {
            headers: this.getAuthHeader()
        });
        if (response.ok) return await response.json();
        return [];
    }

    async addUser(user: Omit<User, 'id'>, password?: string): Promise<User> {
        const id = `USR-${Date.now()}`;
        const newUser: User = { ...user, id };
        const users = await this.getUsers();
        users.push(newUser);
        await fetch(`${API_BASE_URL}/content/users_list`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...this.getAuthHeader()
            },
            body: JSON.stringify(users)
        });

        if (password) {
            await this.setPassword(id, password);
        }

        return newUser;
    }

    async updateUser(updatedUser: User): Promise<void> {
        const users = await this.getUsers();
        const index = users.findIndex(u => u.id === updatedUser.id);
        if (index !== -1) {
            users[index] = updatedUser;
            await fetch(`${API_BASE_URL}/content/users_list`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    ...this.getAuthHeader()
                },
                body: JSON.stringify(users)
            });
        }
    }

    async deleteUser(id: string): Promise<void> {
        const users = await this.getUsers();
        const filtered = users.filter(u => u.id !== id);
        await fetch(`${API_BASE_URL}/content/users_list`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...this.getAuthHeader()
            },
            body: JSON.stringify(filtered)
        });
    }

    async setPassword(userId: string, rawPassword: string): Promise<void> {
        // Now sending raw password - backend handles hashing via bcrypt
        await fetch(`${API_BASE_URL}/auth/set_password`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...this.getAuthHeader()
            },
            body: JSON.stringify({ userId, hash: rawPassword })
        });
    }
}

export const userService = new UserService();

