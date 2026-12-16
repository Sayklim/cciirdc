import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface FieldShellProps {
    label: ReactNode;
    hint?: ReactNode;
    error?: string;
    className?: string;
}

const CONTROL =
    'w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 ' +
    'disabled:bg-slate-100 disabled:text-slate-500';

const controlClass = (error?: string) => cn(CONTROL, error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400');

/**
 * Label + control + hint + error, wired together for assistive technology
 * (for/id, aria-describedby, aria-invalid). Use instead of bare inputs.
 */
function useIds(hint?: ReactNode, error?: string) {
    const id = useId();
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
    return { id, hintId, errorId, describedBy };
}

const Shell = ({ id, label, hint, hintId, error, errorId, required, className, children }: FieldShellProps & {
    id: string; hintId?: string; errorId?: string; required?: boolean; children: ReactNode;
}) => (
    <div className={cn('space-y-1.5', className)}>
        <label htmlFor={id} className="block text-sm font-semibold text-slate-800">
            {label}{required && <span aria-hidden="true" className="text-red-700"> *</span>}
        </label>
        {children}
        {hint && <p id={hintId} className="text-sm text-slate-600">{hint}</p>}
        {error && <p id={errorId} role="alert" className="text-sm font-medium text-red-700">{error}</p>}
    </div>
);

export const TextField = ({ label, hint, error, className, required, ...rest }: FieldShellProps & InputHTMLAttributes<HTMLInputElement>) => {
    const ids = useIds(hint, error);
    return (
        <Shell {...ids} label={label} hint={hint} error={error} required={required} className={className}>
            <input id={ids.id} required={required} aria-invalid={error ? true : undefined} aria-describedby={ids.describedBy} className={controlClass(error)} {...rest} />
        </Shell>
    );
};

export const TextAreaField = ({ label, hint, error, className, required, ...rest }: FieldShellProps & TextareaHTMLAttributes<HTMLTextAreaElement>) => {
    const ids = useIds(hint, error);
    return (
        <Shell {...ids} label={label} hint={hint} error={error} required={required} className={className}>
            <textarea id={ids.id} required={required} aria-invalid={error ? true : undefined} aria-describedby={ids.describedBy} className={cn(controlClass(error), 'resize-y')} {...rest} />
        </Shell>
    );
};

export const SelectField = ({ label, hint, error, className, required, children, ...rest }: FieldShellProps & SelectHTMLAttributes<HTMLSelectElement>) => {
    const ids = useIds(hint, error);
    return (
        <Shell {...ids} label={label} hint={hint} error={error} required={required} className={className}>
            <select id={ids.id} required={required} aria-invalid={error ? true : undefined} aria-describedby={ids.describedBy} className={controlClass(error)} {...rest}>
                {children}
            </select>
        </Shell>
    );
};
