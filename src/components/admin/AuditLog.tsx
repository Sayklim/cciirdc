import { useEffect, useState } from 'react';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { TextField } from '../ui/Field';
import { securityService, type AuditEntry } from '../../services/securityService';

const PAGE = 50;

/** Read-only activity log: who did what, when and from where. Entries cannot be edited or deleted. */
const AuditLog = () => {
    const [entries, setEntries] = useState<AuditEntry[] | null>(null);
    const [total, setTotal] = useState(0);
    const [offset, setOffset] = useState(0);
    const [user, setUser] = useState('');
    const [action, setAction] = useState('');
    const [filters, setFilters] = useState({ user: '', action: '' });
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let active = true;
        securityService.audit({ limit: PAGE, offset, user: filters.user || undefined, action: filters.action || undefined })
            .then((r) => { if (active) { setEntries(r.items); setTotal(r.total); setFailed(false); } })
            .catch(() => { if (active) setFailed(true); });
        return () => { active = false; };
    }, [offset, filters]);

    return (
        <div className="space-y-6">
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <h2 className="text-2xl font-bold text-slate-900">Activity log</h2>
                <p className="text-sm text-slate-600">Sign-ins, publishing, deletions, user and security changes. Entries cannot be changed or removed.</p>
                <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => { e.preventDefault(); setEntries(null); setOffset(0); setFilters({ user: user.trim(), action: action.trim() }); }}>
                    <TextField label="Person" value={user} onChange={(e) => setUser(e.target.value)} />
                    <TextField label="Action starts with" hint="For example: news. or auth." value={action} onChange={(e) => setAction(e.target.value)} />
                    <Button type="submit" variant="secondary">Filter</Button>
                </form>
            </div>
            {failed && <Alert tone="error">The log could not be loaded.</Alert>}
            {!entries && !failed && <p role="status" className="text-slate-600">Loading…</p>}
            {entries && entries.length === 0 && <Alert tone="info">No entries match.</Alert>}
            {entries && entries.length > 0 && (
                <>
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-sm">
                            <caption className="sr-only">Activity log</caption>
                            <thead className="bg-slate-50 text-slate-700"><tr>
                                <th scope="col" className="px-4 py-3">When</th><th scope="col" className="px-4 py-3">Who</th><th scope="col" className="px-4 py-3">Action</th><th scope="col" className="px-4 py-3">Item</th><th scope="col" className="px-4 py-3">From</th>
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {entries.map((e) => (
                                    <tr key={e.id}>
                                        <td className="whitespace-nowrap px-4 py-2">{new Date(e.createdAt).toLocaleString()}</td>
                                        <td className="px-4 py-2">{e.username || '—'}{e.role ? <span className="text-slate-600"> ({e.role})</span> : null}</td>
                                        <td className="px-4 py-2 font-mono text-xs">{e.action}</td>
                                        <td className="px-4 py-2">{e.entity ? `${e.entity} ${e.entityId ?? ''}` : '—'}{e.summary ? <span className="block text-slate-600">{e.summary}</span> : null}</td>
                                        <td className="px-4 py-2 font-mono text-xs">{e.ip || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-700">{offset + 1}–{offset + entries.length} of {total}</p>
                        <div className="flex gap-2">
                            <Button variant="secondary" disabled={offset === 0} onClick={() => { setEntries(null); setOffset(Math.max(0, offset - PAGE)); }}>Newer</Button>
                            <Button variant="secondary" disabled={offset + PAGE >= total} onClick={() => { setEntries(null); setOffset(offset + PAGE); }}>Older</Button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
export default AuditLog;
