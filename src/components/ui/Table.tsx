import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface Column<T> {
    key: string;
    header: string;
    render: (row: T) => ReactNode;
    /** Right-align (numbers, actions). */
    align?: 'left' | 'right';
}

interface TableProps<T> {
    /** Describes the table for screen readers; shown visually only if `showCaption`. */
    caption: string;
    showCaption?: boolean;
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    /** Rendered inside the table when `rows` is empty. */
    empty?: ReactNode;
    className?: string;
}

/** Accessible data table: caption, header cells with scope, and a keyboard-scrollable wrapper on small screens. */
function Table<T>({ caption, showCaption = false, columns, rows, rowKey, empty, className }: TableProps<T>) {
    return (
        <div
            tabIndex={0}
            role="region"
            aria-label={caption}
            className={cn('overflow-x-auto rounded-2xl border border-slate-200 bg-white', className)}
        >
            <table className="w-full text-left text-sm">
                <caption className={showCaption ? 'px-4 py-3 text-left text-sm font-semibold text-slate-700' : 'sr-only'}>{caption}</caption>
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                        {columns.map(c => (
                            <th key={c.key} scope="col" className={cn('px-4 py-3', c.align === 'right' && 'text-right')}>{c.header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.map(row => (
                        <tr key={rowKey(row)} className="hover:bg-slate-50/60">
                            {columns.map(c => (
                                <td key={c.key} className={cn('px-4 py-3 align-middle text-slate-700', c.align === 'right' && 'text-right')}>{c.render(row)}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {rows.length === 0 && empty}
        </div>
    );
}
export default Table;
