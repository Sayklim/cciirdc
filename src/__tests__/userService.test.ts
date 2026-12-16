import { describe, it, expect, beforeEach } from 'vitest';
import { userService, getAuthHeader } from '../services/userService';

const user = { id: 'u1', username: 'a', role: 'admin' as const, email: 'a@example.test' };
const store = (expiresAt: number) =>
    localStorage.setItem('cciirdc_session', JSON.stringify({ user, token: 't0k', expiresAt }));

beforeEach(() => localStorage.clear());

describe('session handling', () => {
    it('returns the stored user while the session is valid', () => {
        store(Date.now() + 60_000);
        expect(userService.getCurrentUser()).toEqual(user);
        expect(getAuthHeader()).toEqual({ Authorization: 'Bearer t0k' });
    });

    it('drops an expired session', () => {
        store(Date.now() - 1);
        expect(userService.getCurrentUser()).toBeNull();
        expect(localStorage.getItem('cciirdc_session')).toBeNull();
    });

    it('survives corrupt storage', () => {
        localStorage.setItem('cciirdc_session', '{not json');
        expect(userService.getCurrentUser()).toBeNull();
        expect(getAuthHeader()).toEqual({ Authorization: '' });
    });

    it('removes the legacy session key left by older builds', () => {
        localStorage.setItem('etidi_session', 'old');
        userService.getCurrentUser();
        expect(localStorage.getItem('etidi_session')).toBeNull();
    });

    it('logout clears the session', () => {
        store(Date.now() + 60_000);
        userService.logout();
        expect(userService.getCurrentUser()).toBeNull();
    });
});
