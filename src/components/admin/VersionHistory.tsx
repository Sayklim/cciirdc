import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Dialog from '../ui/Dialog';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import StatusBadge from './StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { workflowService, type ContentEntity, type Revision } from '../../services/workflowService';

const ACTION: Record<string, string> = {
    create: 'Created', update: 'Edited', publish: 'Published', unpublish: 'Taken offline', submit_review: 'Sent for review',
    delete: 'Moved to trash', restore: 'Restored from trash', restore_version: 'Restored an earlier version',
};

/** Every saved version of an item, with the option for administrators to put one back. */
const VersionHistory = ({ entity, id, onClose, onRestored }: { entity: ContentEntity; id: string; onClose: () => void; onRestored?: () => void }) => {
    const { can } = useAuth();
    const [revisions, setRevisions] = useState<Revision[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => { // mounted only while the dialog is open
        let active = true;
        workflowService.revisions(entity, id)
            .then((list) => { if (active) { setRevisions(list); setFailed(false); } })
            .catch(() => { if (active) setFailed(true); });
        return () => { active = false; };
    }, [entity, id]);

    const restore = async (rev: Revision) => {
        if (!confirm('Put this version back? The current text will be replaced (it stays in the history).')) return;
        try {
            await workflowService.restoreRevision(entity, id, rev.id);
            toast.success('Version restored');
            onRestored?.();
            onClose();
        } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not restore this version'); }
    };

    return (
        <Dialog open title="Version history" onClose={onClose} closeLabel="Close history">
            {failed && <Alert tone="error">The history could not be loaded.</Alert>}
            {!revisions && !failed && <p role="status" className="text-slate-600">Loading…</p>}
            {revisions && revisions.length === 0 && <Alert tone="info">No saved versions yet.</Alert>}
            {revisions && revisions.length > 0 && (
                <ol className="divide-y divide-slate-100">
                    {revisions.map((r, i) => (
                        <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                            <div>
                                <p className="font-semibold text-slate-900">{ACTION[r.action] || r.action}{i === 0 && <span className="ml-2 text-xs font-normal text-slate-600">(latest)</span>}</p>
                                <p className="text-sm text-slate-600">{new Date(r.createdAt).toLocaleString()} · {r.username || 'unknown'}</p>
                                <StatusBadge status={r.status || undefined} className="mt-1" />
                            </div>
                            {can('content.restore') && i > 0 && r.action !== 'delete' && (
                                <Button variant="secondary" onClick={() => restore(r)}>Restore this version</Button>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </Dialog>
    );
};
export default VersionHistory;
