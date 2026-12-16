import { cn } from '../../lib/utils';
import type { ContentStatus } from '../../services/types';
import { STATUS_LABEL } from '../../services/workflowService';

const STYLE: Record<ContentStatus, string> = {
    draft: 'bg-slate-100 text-slate-800 border-slate-300',
    in_review: 'bg-amber-100 text-amber-900 border-amber-300',
    published: 'bg-emerald-100 text-emerald-900 border-emerald-300',
};

/** Small label showing whether an item is a draft, waiting for review, or live. Renders nothing for old data without a status. */
const StatusBadge = ({ status, className }: { status?: ContentStatus; className?: string }) =>
    status ? <span className={cn('inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold', STYLE[status], className)}>{STATUS_LABEL[status]}</span> : null;

export default StatusBadge;
