import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { messageService, type MessageStatus, type StoredMessage } from '../../services/messageService';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import Alert from '../ui/Alert';

const STATUS_LABEL: Record<MessageStatus, string> = { new: 'New', read: 'Read', answered: 'Answered' };
const STATUS_STYLE: Record<MessageStatus, string> = {
    new: 'bg-amber-100 text-amber-900',
    read: 'bg-slate-100 text-slate-800',
    answered: 'bg-emerald-100 text-emerald-900',
};
const KIND_LABEL = { contact: 'Contact', service_request: 'Service inquiry' } as const;

/** Inbox for messages sent through the public contact and service inquiry forms. */
const MessagesManager = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<StoredMessage[]>([]);
    const [filter, setFilter] = useState<'all' | MessageStatus>('all');
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [selected, setSelected] = useState<StoredMessage | null>(null);

    const load = useCallback(async () => {
        try {
            setMessages(await messageService.list());
            setFailed(false);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => { load(); }, [load]);

    const open = async (m: StoredMessage) => {
        setSelected(m);
        if (m.status === 'new') await changeStatus(m, 'read', false);
    };

    const changeStatus = async (m: StoredMessage, status: MessageStatus, notify = true) => {
        try {
            await messageService.setStatus(m.id, status);
            setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, status } : x)));
            setSelected((cur) => (cur && cur.id === m.id ? { ...cur, status } : cur));
            if (notify) toast.success(`Marked as ${STATUS_LABEL[status].toLowerCase()}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not update the message');
        }
    };

    const remove = async (m: StoredMessage) => {
        if (!confirm('Delete this message permanently? This cannot be undone.')) return;
        try {
            await messageService.remove(m.id);
            setMessages((list) => list.filter((x) => x.id !== m.id));
            setSelected(null);
            toast.success('Message deleted');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not delete the message');
        }
    };

    const shown = filter === 'all' ? messages : messages.filter((m) => m.status === filter);
    const when = (iso: string) => new Date(iso).toLocaleString();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Messages</h2>
                    <p className="text-sm text-slate-600">Sent through the website contact and service inquiry forms.</p>
                </div>
                <label className="text-sm font-semibold text-slate-800">
                    Show{' '}
                    <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}
                        className="ml-2 min-h-11 rounded-xl border border-slate-300 bg-white px-3">
                        <option value="all">All ({messages.length})</option>
                        <option value="new">New ({messages.filter((m) => m.status === 'new').length})</option>
                        <option value="read">Read</option>
                        <option value="answered">Answered</option>
                    </select>
                </label>
            </div>

            {loading && <p role="status" className="text-slate-600">Loading messages…</p>}
            {failed && <Alert tone="error">Messages could not be loaded. Check your connection and try again.</Alert>}
            {!loading && !failed && shown.length === 0 && <Alert tone="info">No messages to show.</Alert>}

            {shown.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <caption className="sr-only">Messages from website visitors</caption>
                        <thead className="bg-slate-50 text-slate-700">
                            <tr>
                                <th scope="col" className="px-4 py-3">Received</th>
                                <th scope="col" className="px-4 py-3">From</th>
                                <th scope="col" className="px-4 py-3">Type</th>
                                <th scope="col" className="px-4 py-3">Subject</th>
                                <th scope="col" className="px-4 py-3">Status</th>
                                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {shown.map((m) => (
                                <tr key={m.id} className={m.status === 'new' ? 'font-semibold' : ''}>
                                    <td className="whitespace-nowrap px-4 py-3">{when(m.createdAt)}</td>
                                    <td className="px-4 py-3">{m.name}<br /><span className="font-normal text-slate-600">{m.email}</span></td>
                                    <td className="px-4 py-3">{KIND_LABEL[m.kind]}</td>
                                    <td className="px-4 py-3">{m.subject || '—'}</td>
                                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${STATUS_STYLE[m.status]}`}>{STATUS_LABEL[m.status]}</span></td>
                                    <td className="px-4 py-3 text-right">
                                        <Button variant="secondary" onClick={() => open(m)} aria-label={`Open message from ${m.name}`}>Open</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Dialog open={!!selected} title={selected?.subject || 'Message'} onClose={() => setSelected(null)} closeLabel="Close message">
                {selected && (
                    <div className="space-y-4">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                            <dt className="font-semibold">From</dt><dd>{selected.name}</dd>
                            <dt className="font-semibold">Email</dt><dd><a className="text-emerald-800 underline" href={`mailto:${selected.email}`}>{selected.email}</a></dd>
                            {selected.organization && (<><dt className="font-semibold">Organization</dt><dd>{selected.organization}</dd></>)}
                            {selected.jobTitle && (<><dt className="font-semibold">Job title</dt><dd>{selected.jobTitle}</dd></>)}
                            <dt className="font-semibold">Type</dt><dd>{KIND_LABEL[selected.kind]}</dd>
                            <dt className="font-semibold">Received</dt><dd>{when(selected.createdAt)}</dd>
                        </dl>
                        <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-slate-900">{selected.message}</p>
                        <div className="flex flex-wrap justify-end gap-3">
                            {selected.status !== 'answered' && <Button onClick={() => changeStatus(selected, 'answered')}>Mark as answered</Button>}
                            {selected.status !== 'new' && <Button variant="secondary" onClick={() => changeStatus(selected, 'new')}>Mark as new</Button>}
                            {user?.role === 'admin' && <Button variant="danger" onClick={() => remove(selected)}>Delete</Button>}
                        </div>
                    </div>
                )}
            </Dialog>
        </div>
    );
};
export default MessagesManager;
