import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import StatusBadge from './StatusBadge';
import { ENTITIES, workflowService, type QueueItem } from '../../services/workflowService';

const entityLabel = (id: string) => ENTITIES.find((e) => e.id === id)?.label ?? id;

/** Review queue (items waiting for approval) and trash (deleted items), across all content types. */
const WorkflowManager = () => {
    const { can } = useAuth();
    const [tab, setTab] = useState<'review' | 'trash'>('review');
    const [items, setItems] = useState<QueueItem[] | null>(null);
    const [failed, setFailed] = useState(false);
    const mayTrash = can('content.restore');

    const [reload, setReload] = useState(0); // bump to fetch the list again
    useEffect(() => {
        let active = true;
        (tab === 'review' ? workflowService.listInReview() : workflowService.listTrash())
            .then((list) => { if (active) { setItems(list); setFailed(false); } })
            .catch(() => { if (active) setFailed(true); });
        return () => { active = false; };
    }, [tab, reload]);

    const act = async (fn: () => Promise<void>, done: string) => {
        try { await fn(); toast.success(done); setItems(null); setReload((n) => n + 1); }
        catch (e) { toast.error(e instanceof Error ? e.message : 'That did not work'); }
    };

    return (
        <div className="space-y-6">
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <h2 className="text-2xl font-bold text-slate-900">Review and trash</h2>
                <p className="text-sm text-slate-600">Editors send work for review; administrators publish it. Deleted items stay in the trash until an administrator restores or removes them.</p>
                <div role="tablist" aria-label="Review and trash" className="mt-4 flex gap-2">
                    {(['review', 'trash'] as const).filter((t) => t === 'review' || mayTrash).map((t) => (
                        <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setItems(null); setTab(t); }}
                            className={`min-h-11 rounded-xl px-5 text-sm font-semibold ${tab === t ? 'bg-emerald-700 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
                            {t === 'review' ? 'Waiting for review' : 'Trash'}
                        </button>
                    ))}
                </div>
            </div>

            {failed && <Alert tone="error">The list could not be loaded.</Alert>}
            {!items && !failed && <p role="status" className="text-slate-600">Loading…</p>}
            {items && items.length === 0 && <Alert tone="info">{tab === 'review' ? 'Nothing is waiting for review.' : 'The trash is empty.'}</Alert>}

            {items && items.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <caption className="sr-only">{tab === 'review' ? 'Items waiting for review' : 'Deleted items'}</caption>
                        <thead className="bg-slate-50 text-slate-700">
                            <tr><th scope="col" className="px-4 py-3">Title</th><th scope="col" className="px-4 py-3">Type</th><th scope="col" className="px-4 py-3">Last changed by</th><th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((it) => (
                                <tr key={`${it.entity}-${it.id}`}>
                                    <td className="px-4 py-3 font-semibold text-slate-900">{it.title} <StatusBadge status={it.status} className="ml-2" /></td>
                                    <td className="px-4 py-3">{entityLabel(it.entity)}</td>
                                    <td className="px-4 py-3">{it.updatedBy || '—'}{it.updatedAt ? <span className="block text-slate-600">{new Date(it.updatedAt).toLocaleString()}</span> : null}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap justify-end gap-2">
                                            {tab === 'review' && can('content.publish') && (<>
                                                <Button onClick={() => act(() => workflowService.setStatus(it.entity, it.id, 'published'), 'Published')}>Approve and publish</Button>
                                                <Button variant="secondary" onClick={() => act(() => workflowService.setStatus(it.entity, it.id, 'draft'), 'Sent back as a draft')}>Send back</Button>
                                            </>)}
                                            {tab === 'review' && !can('content.publish') && <span className="text-slate-600">Waiting for an administrator</span>}
                                            {tab === 'trash' && (<>
                                                <Button variant="secondary" onClick={() => act(() => workflowService.restore(it.entity, it.id), 'Restored as a draft')}>Restore</Button>
                                                {can('content.purge') && <Button variant="danger" onClick={() => { if (confirm('Delete this item permanently? This cannot be undone.')) void act(() => workflowService.purge(it.entity, it.id), 'Deleted permanently'); }}>Delete forever</Button>}
                                            </>)}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};
export default WorkflowManager;
