import type { ReactNode } from 'react';
import Dialog from './Dialog';
import Button from './Button';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    /** Red confirm button, for deletions. */
    danger?: boolean;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

/** Yes/No question in an accessible modal. Cancel is first in tab order so Enter is not destructive by accident. */
const ConfirmDialog = ({ open, title, message, confirmLabel, cancelLabel = 'Cancel', danger = false, busy = false, onConfirm, onCancel }: ConfirmDialogProps) => (
    <Dialog
        open={open}
        title={title}
        onClose={onCancel}
        footer={
            <>
                <Button variant="secondary" onClick={onCancel} disabled={busy}>{cancelLabel}</Button>
                <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={busy}>{confirmLabel}</Button>
            </>
        }
    >
        <p className="text-sm text-slate-700">{message}</p>
    </Dialog>
);
export default ConfirmDialog;
