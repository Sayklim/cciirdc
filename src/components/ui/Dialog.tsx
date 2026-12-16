import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface DialogProps {
    open: boolean;
    title: string;
    onClose: () => void;
    closeLabel?: string;
    children: ReactNode;
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal: labelled, closes on Escape/backdrop, traps Tab inside, restores focus on close.
 */
const Dialog = ({ open, title, onClose, closeLabel = 'Close', children }: DialogProps) => {
    const titleId = useId();
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const panel = panelRef.current;
        panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') { onClose(); return; }
            if (e.key !== 'Tab' || !panel) return;
            const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (items.length === 0) { e.preventDefault(); return; }
            const first = items[0]; const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = overflow;
            previouslyFocused?.focus();
        };
    }, [open, onClose]);

    if (!open) return null;
    return createPortal(
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="absolute inset-0 bg-slate-900/60" aria-hidden="true" />
            <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
                className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <h2 id={titleId} className="text-xl font-bold text-slate-900">{title}</h2>
                    <button type="button" onClick={onClose} aria-label={closeLabel}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-2xl leading-none text-slate-600 hover:bg-slate-100">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
};
export default Dialog;
