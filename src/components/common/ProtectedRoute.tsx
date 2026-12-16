import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldOff, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { type UserRole } from '../../services/userService';

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: UserRole[];
}

const SessionLoader = () => (
    <div className="fixed inset-0 bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
            <div className="h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-black text-blue-500 tracking-[0.4em] uppercase animate-pulse font-technical">
                Validating Session
            </p>
        </div>
    </div>
);

const AccessDenied = () => (
    <div className="fixed inset-0 bg-slate-950 flex items-center justify-center p-6">
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
        >
            <div className="h-24 w-24 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                <ShieldOff className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase mb-4">
                Access Denied
            </h2>
            <p className="text-slate-500 text-[10px] font-bold tracking-[0.3em] uppercase leading-relaxed">
                Your current clearance level does not grant access to this module. Contact the system administrator.
            </p>
        </motion.div>
    </div>
);

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
    const { user, isLoading } = useAuth();

    if (isLoading) return <SessionLoader />;
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <AccessDenied />;

    return <>{children}</>;
};

// Inline guard for component-level protection (hides element entirely if unauthorized)
export const AuthGuard = ({
    allowedRoles,
    children,
}: {
    allowedRoles: UserRole[];
    children: ReactNode;
}) => {
    const { isAuthorized } = useAuth();
    if (!isAuthorized(allowedRoles)) return null;
    return <>{children}</>;
};

// Read-only guard — renders children with a locked icon overlay if not authorized
export const ReadOnlyGuard = ({
    allowedRoles,
    children,
}: {
    allowedRoles: UserRole[];
    children: ReactNode;
}) => {
    const { isAuthorized } = useAuth();
    if (isAuthorized(allowedRoles)) return <>{children}</>;

    return (
        <div className="relative pointer-events-none select-none">
            {children}
            <div className="absolute inset-0 bg-slate-50/70 backdrop-blur-[1px] rounded-[inherit] flex items-center justify-center z-10">
                <div className="flex items-center bg-white border border-slate-200 shadow-xl px-6 py-3 rounded-2xl">
                    <Lock className="h-4 w-4 mr-3 text-slate-400" />
                    <span className="text-[10px] font-black tracking-widest uppercase text-slate-400">
                        Read-Only Access
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ProtectedRoute;
