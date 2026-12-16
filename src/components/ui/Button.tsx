import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: Size;
    /** Shows a busy state and blocks repeat clicks while an action is running. */
    loading?: boolean;
    children: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
    primary: 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-emerald-700/60',
    secondary: 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
    danger: 'bg-red-700 text-white hover:bg-red-800 disabled:bg-red-700/60',
};
const SIZES: Record<Size, string> = {
    md: 'min-h-11 px-5 py-2.5 text-sm',
    lg: 'min-h-12 px-7 py-3.5 text-base',
};

/** Standard button: 44px minimum target, visible focus ring (global), busy state. */
const Button = ({ variant = 'primary', size = 'md', loading = false, className, disabled, children, type = 'button', ...rest }: ButtonProps) => (
    <button
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
            'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed',
            VARIANTS[variant], SIZES[size], className,
        )}
        {...rest}
    >
        {children}
    </button>
);
export default Button;
