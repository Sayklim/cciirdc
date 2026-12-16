import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { userService, type User, type UserRole, type LoginResult } from '../services/userService';
import { securityService, type Me } from '../services/securityService';
import { ApiError } from '../lib/apiConfig';

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    /** First sign-in step. A result of status "mfa" means a code is still needed (see verifyMfa). */
    login: (username: string, password: string) => Promise<LoginResult>;
    verifyMfa: (mfaToken: string, code: string) => Promise<LoginResult>;
    logout: () => void;
    isAuthorized: (allowedRoles: UserRole[]) => boolean;
    /** What the server says this user may do (see server/permissions.js). */
    can: (permission: string) => boolean;
    /** Administrators must set up two-factor authentication before anything else (REQUIRE_ADMIN_MFA). */
    mfaEnrollmentRequired: boolean;
    refreshProfile: () => Promise<void>;
    profile: Me | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // Read (and validate expiry of) any stored session synchronously on first render
    const [user, setUser] = useState<User | null>(() => userService.getCurrentUser());
    const [profile, setProfile] = useState<Me | null>(null);
    const isLoading = false;

    const logout = useCallback(() => {
        userService.logout();
        setUser(null);
        setProfile(null);
    }, []);

    const refreshProfile = useCallback(async () => {
        try {
            const me = await securityService.me();
            setProfile(me);
            setUser((u) => (u ? { ...u, role: me.user.role, mfaEnabled: me.user.mfaEnabled } : u));
        } catch (error) {
            // A revoked session (password changed, signed out everywhere, user removed) is ended here
            if (error instanceof ApiError && (error.status === 401 || error.status === 403)) logout();
        }
    }, [logout]);

    // Load permissions for a stored session (state is set in the promise callbacks, not synchronously)
    const signedInId = user?.id;
    useEffect(() => {
        if (!signedInId) return;
        let active = true;
        securityService.me().then((me) => {
            if (!active) return;
            setProfile(me);
            setUser((u) => (u ? { ...u, role: me.user.role, mfaEnabled: me.user.mfaEnabled } : u));
        }).catch((error) => {
            // A revoked session (password changed, signed out everywhere, user removed) is ended here
            if (active && error instanceof ApiError && (error.status === 401 || error.status === 403)) logout();
        });
        return () => { active = false; };
    }, [signedInId, logout]);

    // Auto-check for session expiry every minute
    useEffect(() => {
        const interval = setInterval(() => {
            if (!userService.getCurrentUser() && user) logout();
        }, 60_000);
        return () => clearInterval(interval);
    }, [user, logout]);

    const finish = (result: LoginResult) => {
        if (result.status === 'ok') setUser(result.user);
        return result;
    };
    const login = async (username: string, password: string) => finish(await userService.login(username, password));
    const verifyMfa = async (mfaToken: string, code: string) => finish(await userService.verifyMfa(mfaToken, code));

    const isAuthorized = (allowedRoles: UserRole[]): boolean => !!user && allowedRoles.includes(user.role);
    const can = (permission: string) => !!profile?.permissions[permission];
    const mfaEnrollmentRequired = !!profile && profile.mfa.required && !profile.mfa.enabled;

    return (
        <AuthContext.Provider value={{ user, isLoading, login, verifyMfa, logout, isAuthorized, can, mfaEnrollmentRequired, refreshProfile, profile }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
};
