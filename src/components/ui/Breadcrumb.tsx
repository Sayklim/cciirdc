import { ChevronRight } from 'lucide-react';
import Link from '../common/LocalizedLink';
import { cn } from '../../lib/utils';

export interface Crumb { label: string; to?: string }

/** Trail of links ending in the current page (marked aria-current). `label` is the translated nav name. */
const Breadcrumb = ({ items, label, className, tone = 'dark' }: { items: Crumb[]; label: string; className?: string; tone?: 'dark' | 'light' }) => (
    <nav aria-label={label} className={className}>
        <ol className={cn('flex flex-wrap items-center gap-1 text-sm', tone === 'light' ? 'text-white/80' : 'text-slate-600')}>
            {items.map((c, i) => {
                const last = i === items.length - 1;
                return (
                    <li key={`${c.label}-${i}`} className="flex items-center gap-1">
                        {c.to && !last
                            ? <Link to={c.to} className={cn('inline-flex min-h-11 items-center font-medium underline-offset-2 hover:underline', tone === 'light' ? 'text-amber-300' : 'text-emerald-800')}>{c.label}</Link>
                            : <span aria-current={last ? 'page' : undefined} className={cn('max-w-[60vw] truncate', last && (tone === 'light' ? 'font-semibold text-white' : 'font-semibold text-slate-900'))}>{c.label}</span>}
                        {!last && <ChevronRight aria-hidden="true" className="h-4 w-4 opacity-60 rtl:rotate-180" />}
                    </li>
                );
            })}
        </ol>
    </nav>
);
export default Breadcrumb;
