import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: ReactNode;
    /** Optional action, for example a Button to clear filters. */
    action?: ReactNode;
    className?: string;
}

/** Shown when a list or search has no results. Says what happened and what to do next. */
const EmptyState = ({ title, description, icon, action, className }: EmptyStateProps) => (
    <div role="status" className={cn('mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center', className)}>
        {icon && <div aria-hidden="true" className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">{icon}</div>}
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
        {action && <div className="mt-6">{action}</div>}
    </div>
);
export default EmptyState;
