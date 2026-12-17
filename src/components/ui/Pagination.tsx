import { cn } from '../../lib/utils';

export interface PaginationLabels {
    nav: string;        // e.g. "Pagination"
    previous: string;
    next: string;
    page: (n: number) => string; // e.g. n => `Page ${n}`
}

/** Page numbers to show: always first and last, the current page and its neighbours, "…" in the gaps. */
// eslint-disable-next-line react-refresh/only-export-components
export const pageWindow = (page: number, pageCount: number): (number | '…')[] => {
    const want = new Set([1, pageCount, page - 1, page, page + 1].filter(n => n >= 1 && n <= pageCount));
    const sorted = [...want].sort((a, b) => a - b);
    const out: (number | '…')[] = [];
    sorted.forEach((n, i) => {
        if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
        out.push(n);
    });
    return out;
};

const btn = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors';

const Pagination = ({ page, pageCount, onChange, labels, className }: {
    page: number; pageCount: number; onChange: (page: number) => void; labels: PaginationLabels; className?: string;
}) => {
    if (pageCount <= 1) return null;
    return (
        <nav aria-label={labels.nav} className={cn('flex flex-wrap items-center justify-center gap-2', className)}>
            <button type="button" className={cn(btn, 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50')}
                disabled={page <= 1} onClick={() => onChange(page - 1)}>{labels.previous}</button>
            {pageWindow(page, pageCount).map((n, i) => n === '…'
                ? <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-slate-500">…</span>
                : (
                    <button key={n} type="button" aria-label={labels.page(n)} aria-current={n === page ? 'page' : undefined}
                        className={cn(btn, n === page ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')}
                        onClick={() => onChange(n)}>{n}</button>
                ))}
            <button type="button" className={cn(btn, 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50')}
                disabled={page >= pageCount} onClick={() => onChange(page + 1)}>{labels.next}</button>
        </nav>
    );
};
export default Pagination;
