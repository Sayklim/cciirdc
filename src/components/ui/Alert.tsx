import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

type Tone = 'success' | 'error' | 'info';
const TONES: Record<Tone, string> = {
    success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    error: 'border-red-300 bg-red-50 text-red-900',
    info: 'border-sky-300 bg-sky-50 text-sky-900',
};

/** Inline message. Errors use role="alert"; others role="status" so screen readers announce them. */
const Alert = ({ tone = 'info', children, className }: { tone?: Tone; children: ReactNode; className?: string }) => (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-xl border px-4 py-3 text-sm font-medium', TONES[tone], className)}>
        {children}
    </div>
);
export default Alert;
