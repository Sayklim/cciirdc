import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { userService, type User, type UserRole } from '../services/userService';

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<User | null>;
    logout: () => void;
    isAuthorized: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // On mount: validate any existing session
    useEffect(() => {
        const existingUser = userService.getCurrentUser();
        setUser(existingUser);
        setIsLoading(false);
    }, []);

    // Auto-check for session expiry every minute
    useEffect(() => {
        const interval = setInterval(() => {
            const currentUser = userService.getCurrentUser();
            if (!currentUser && user) {
                setUser(null); // Session expired
            }
        }, 60_000);
        return () => clearInterval(interval);
    }, [user]);

    const login = async (username: string, password: string): Promise<User | null> => {
        const loggedInUser = await userService.login(username, password);
        if (loggedInUser) setUser(loggedInUser);
        return loggedInUser;
    };

    const logout = () => {
        userService.logout();
        setUser(null);
    };

    const isAuthorized = (allowedRoles: UserRole[]): boolean => {
        if (!user) return false;
        return allowedRoles.includes(user.role);
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthorized }}>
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
