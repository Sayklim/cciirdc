import { API_BASE_URL } from '../lib/apiConfig';

export type UserRole = 'admin' | 'editor' | 'guest';

export interface User {
    id: string;
    username: string;
    role: UserRole;
    email: string;
    lastActive?: string;
    mfaEnabled?: boolean;
}

/** Result of the first sign-in step. */
export type LoginResult =
    | { status: 'ok'; user: User; mfaEnrollmentRequired: boolean }
    | { status: 'mfa'; mfaToken: string }
    | { status: 'failed'; message: string };

export interface AuthSession {
    user: User;
    token: string;
    expiresAt: number; // unix ms timestamp
}



const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_KEY = 'cciirdc_session';
const LEGACY_SESSION_KEY = 'etidi_session'; // pre-rename key; removed on first load so old tokens are not left behind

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

    private storeSession(data: { user: User; token: string }) {
        const session: AuthSession = { user: data.user, token: data.token, expiresAt: Date.now() + SESSION_TTL_MS };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    }

    /** Replaces the stored token (after a password change the server issues a fresh one). */
    updateToken(token: string) {
        const raw = localStorage.getItem(this.SESSION_KEY);
        if (!raw) return;
        try {
            const session: AuthSession = JSON.parse(raw);
            localStorage.setItem(this.SESSION_KEY, JSON.stringify({ ...session, token }));
        } catch { /* ignore a corrupt session */ }
    }

    async login(username: string, rawPassword: string): Promise<LoginResult> {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password: rawPassword })
            });
            const data = await response.json().catch(() => ({}));
            if (response.ok && data.mfaRequired) return { status: 'mfa', mfaToken: data.mfaToken };
            if (response.ok && data.token) {
                this.storeSession(data);
                return { status: 'ok', user: data.user, mfaEnrollmentRequired: !!data.mfaEnrollmentRequired };
            }
            if (response.status === 429) return { status: 'failed', message: 'Too many attempts. Try again in a few minutes.' };
            return { status: 'failed', message: 'Sign-in failed. Check your username and password.' };
        } catch (error) {
            console.error("Login failed", error);
            return { status: 'failed', message: 'The server could not be reached. Check your connection.' };
        }
    }

    /** Second sign-in step: a code from the authenticator app, or a recovery code. */
    async verifyMfa(mfaToken: string, code: string): Promise<LoginResult> {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/mfa/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mfaToken, code })
            });
            const data = await response.json().catch(() => ({}));
            if (response.ok && data.token) {
                this.storeSession(data);
                return { status: 'ok', user: data.user, mfaEnrollmentRequired: false };
            }
            if (response.status === 429) return { status: 'failed', message: 'Too many attempts. Try again in a few minutes.' };
            return { status: 'failed', message: data.message || 'That code is not correct.' };
        } catch {
            return { status: 'failed', message: 'The server could not be reached. Check your connection.' };
        }
    }

    logout() {
        localStorage.removeItem(this.SESSION_KEY);
        localStorage.removeItem(LEGACY_SESSION_KEY);
    }

    getCurrentUser(): User | null {
        localStorage.removeItem(LEGACY_SESSION_KEY);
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

    // ---- User directory (admin only; backed by the `users` table via /api/users) ----

    async getUsers(): Promise<User[]> {
        const response = await fetch(`${API_BASE_URL}/users`, {
            headers: this.getAuthHeader()
        });
        if (response.ok) return await response.json();
        return [];
    }

    async addUser(user: Omit<User, 'id'>, password?: string): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...this.getAuthHeader() },
            body: JSON.stringify({ username: user.username, email: user.email, role: user.role, password })
        });
        if (!response.ok) throw new Error(await this.errorMessage(response, 'Failed to create user'));
        return await response.json();
    }

    async updateUser(updatedUser: User): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(updatedUser.id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...this.getAuthHeader() },
            body: JSON.stringify({ username: updatedUser.username, email: updatedUser.email, role: updatedUser.role })
        });
        if (!response.ok) throw new Error(await this.errorMessage(response, 'Failed to update user'));
    }

    async deleteUser(id: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: this.getAuthHeader()
        });
        if (!response.ok) throw new Error(await this.errorMessage(response, 'Failed to delete user'));
    }

    async setPassword(userId: string, rawPassword: string): Promise<void> {
        // The raw password is sent over HTTPS; the backend hashes it with bcrypt.
        const response = await fetch(`${API_BASE_URL}/auth/set_password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...this.getAuthHeader() },
            body: JSON.stringify({ userId, hash: rawPassword })
        });
        if (!response.ok) throw new Error(await this.errorMessage(response, 'Failed to update password'));
        const data = await response.json().catch(() => null);
        if (data?.token) this.updateToken(data.token); // the server ends other sessions and gives this one a fresh token
    }

    private async errorMessage(response: Response, fallback: string): Promise<string> {
        try {
            const data = await response.json();
            return data?.message || fallback;
        } catch {
            return fallback;
        }
    }
}

export const userService = new UserService();

