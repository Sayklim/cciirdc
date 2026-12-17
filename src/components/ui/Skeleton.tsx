import { cn } from '../../lib/utils';

/** Grey placeholder block. Decorative: hidden from screen readers (use LoadingRegion to announce loading). */
export const Skeleton = ({ className }: { className?: string }) => (
    <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />
);

/**
 * Wraps placeholders so assistive technology hears one "loading" message instead of nothing.
 * `label` must be translated by the caller.
 */
export const LoadingRegion = ({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) => (
    <div role="status" aria-busy="true" className={className}>
        <span className="sr-only">{label}</span>
        {children}
    </div>
);

export default Skeleton;
