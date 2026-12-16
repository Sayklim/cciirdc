import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FileText } from 'lucide-react';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import Dialog from '../ui/Dialog';
import { TextField } from '../ui/Field';
import ImageUpload from '../common/ImageUpload';
import FileUpload from '../common/FileUpload';
import { useAuth } from '../../context/AuthContext';
import { securityService, type MediaFile, type UsageItem } from '../../services/securityService';

const PAGE = 24;
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Every uploaded image and document, with English and Amharic alt text and a check of where it is used. */
const MediaLibrary = () => {
    const { can } = useAuth();
    const [files, setFiles] = useState<MediaFile[] | null>(null);
    const [total, setTotal] = useState(0);
    const [offset, setOffset] = useState(0);
    const [kind, setKind] = useState<'all' | 'image' | 'document'>('all');
    const [failed, setFailed] = useState(false);
    const [selected, setSelected] = useState<MediaFile | null>(null);
    const [altEn, setAltEn] = useState('');
    const [altAm, setAltAm] = useState('');
    const [usage, setUsage] = useState<UsageItem[] | null>(null);
    const [adding, setAdding] = useState(false);

    const [reload, setReload] = useState(0); // bump to fetch the list again
    const load = () => { setFiles(null); setReload((n) => n + 1); };
    useEffect(() => {
        let active = true;
        securityService.media({ limit: PAGE, offset, kind: kind === 'all' ? undefined : kind })
            .then((r) => { if (active) { setFiles(r.items); setTotal(r.total); setFailed(false); } })
            .catch(() => { if (active) setFailed(true); });
        return () => { active = false; };
    }, [offset, kind, reload]);

    const open = async (f: MediaFile) => {
        setSelected(f); setAltEn(f.altEn || ''); setAltAm(f.altAm || ''); setUsage(null);
        try { setUsage(await securityService.mediaUsage(f.id)); } catch { setUsage([]); }
    };
    const save = async () => {
        if (!selected) return;
        try { await securityService.saveAlt(selected.id, altEn, altAm); toast.success('Saved'); setSelected(null); load(); }
        catch (e) { toast.error(e instanceof Error ? e.message : 'Could not save'); }
    };
    const remove = async () => {
        if (!selected || !confirm('Delete this file permanently? This cannot be undone.')) return;
        try { await securityService.deleteMedia(selected.id); toast.success('File deleted'); setSelected(null); load(); }
        catch (e) { toast.error(e instanceof Error ? e.message : 'Could not delete'); }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Media library</h2>
                    <p className="text-sm text-slate-600">Add alt text so that people using screen readers know what each picture shows.</p>
                </div>
                <div className="flex flex-wrap items-end gap-3">
                    <label className="text-sm font-semibold text-slate-800">Show{' '}
                        <select value={kind} onChange={(e) => { setFiles(null); setOffset(0); setKind(e.target.value as typeof kind); }} className="ml-2 min-h-11 rounded-xl border border-slate-300 bg-white px-3">
                            <option value="all">All files</option><option value="image">Images</option><option value="document">Documents</option>
                        </select>
                    </label>
                    {can('media.upload') && <Button onClick={() => setAdding(true)}>Add a file</Button>}
                </div>
            </div>

            {failed && <Alert tone="error">The library could not be loaded.</Alert>}
            {!files && !failed && <p role="status" className="text-slate-600">Loading…</p>}
            {files && files.length === 0 && <Alert tone="info">No files yet.</Alert>}
            {files && files.length > 0 && (
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {files.map((f) => (
                        <li key={f.id}>
                            <button type="button" onClick={() => open(f)} className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left hover:border-emerald-500">
                                <div className="flex h-32 items-center justify-center bg-slate-100">
                                    {f.kind === 'image' ? <img src={f.url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <FileText className="h-10 w-10 text-slate-500" aria-hidden="true" />}
                                </div>
                                <div className="p-3">
                                    <p className="truncate text-sm font-semibold text-slate-900">{f.name || f.url.split('/').pop()}</p>
                                    <p className="text-xs text-slate-600">{kb(f.size)}{f.kind === 'image' && !f.altEn && !f.altAm ? ' · no alt text' : ''}</p>
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {files && total > PAGE && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-700">{offset + 1}–{offset + files.length} of {total}</p>
                    <div className="flex gap-2">
                        <Button variant="secondary" disabled={offset === 0} onClick={() => { setFiles(null); setOffset(Math.max(0, offset - PAGE)); }}>Previous</Button>
                        <Button variant="secondary" disabled={offset + PAGE >= total} onClick={() => { setFiles(null); setOffset(offset + PAGE); }}>Next</Button>
                    </div>
                </div>
            )}

            <Dialog open={!!selected} title={selected?.name || 'File'} onClose={() => setSelected(null)} closeLabel="Close">
                {selected && (
                    <div className="space-y-4">
                        {selected.kind === 'image' && <img src={selected.url} alt="" className="max-h-60 w-full rounded-xl bg-slate-100 object-contain" />}
                        <p className="break-all text-sm text-slate-700">Address: <code>{selected.url}</code></p>
                        <TextField label="Alt text (English)" hint="Describe what the picture shows." value={altEn} onChange={(e) => setAltEn(e.target.value)} />
                        <TextField label="Alt text (Amharic)" value={altAm} onChange={(e) => setAltAm(e.target.value)} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">Used in</p>
                            {!usage ? <p role="status" className="text-sm text-slate-600">Checking…</p> : usage.length === 0 ? <p className="text-sm text-slate-600">Not used anywhere.</p> : (
                                <ul className="list-disc pl-5 text-sm text-slate-700">{usage.map((u) => <li key={`${u.type}-${u.id}`}>{u.type}: {u.title}</li>)}</ul>
                            )}
                        </div>
                        <div className="flex flex-wrap justify-end gap-3">
                            {can('media.delete') && <Button variant="danger" disabled={!usage || usage.length > 0} onClick={remove}>Delete file</Button>}
                            <Button onClick={save}>Save alt text</Button>
                        </div>
                    </div>
                )}
            </Dialog>

            <Dialog open={adding} title="Add a file" onClose={() => { setAdding(false); load(); }} closeLabel="Close">
                <div className="space-y-6">
                    <ImageUpload label="Image" onChange={(url) => { if (url) { toast.success('Image added'); load(); } }} />
                    <FileUpload label="Document" onChange={(url) => { if (url) { toast.success('Document added'); load(); } }} />
                </div>
            </Dialog>
        </div>
    );
};
export default MediaLibrary;
