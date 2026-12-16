import { useRef, useState } from 'react';
import { Upload, X, FileText, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { uploadFile, MAX_DOCUMENT_BYTES } from '../../lib/upload';

interface FileUploadProps {
    value?: string;
    onChange: (value: string, fileName?: string, fileSize?: string) => void;
    label?: string;
    className?: string;
}

const formatSize = (bytes: number) =>
    bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${(bytes / 1024).toFixed(1)} KB`;

/** Uploads a document to the server; the saved value is its URL, not the file contents. */
const FileUpload = ({ value, onChange, label, className }: FileUploadProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        setError('');
        if (file.size > MAX_DOCUMENT_BYTES) {
            setError('This file is larger than 20 MB. Choose a smaller file.');
            return;
        }
        setBusy(true);
        try {
            const uploaded = await uploadFile(file);
            setFileName(file.name);
            onChange(uploaded.url, file.name, formatSize(file.size));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Upload failed. Try again.');
        } finally {
            setBusy(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    };

    const clear = () => {
        setFileName(null);
        setError('');
        onChange('', '', '');
    };

    return (
        <div className={cn('space-y-3', className)}>
            {label && <p className="text-sm font-semibold text-slate-700">{label}</p>}

            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                className={cn(
                    'relative flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors',
                    value ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-300 bg-slate-50',
                    isDragging && 'border-emerald-500 bg-emerald-50'
                )}
            >
                <input
                    ref={inputRef}
                    id={`file-${label ?? 'upload'}`}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
                {busy ? (
                    <p role="status" className="flex items-center gap-2 text-slate-700"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Uploading…</p>
                ) : value ? (
                    <>
                        <FileText className="h-8 w-8 text-emerald-700" aria-hidden="true" />
                        <p className="max-w-full truncate text-sm font-semibold text-slate-900">{fileName || value.split('/').pop()}</p>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50">Replace file</button>
                            <button type="button" onClick={clear} className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
                                <X className="h-4 w-4" aria-hidden="true" /> Remove
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <Upload className="h-8 w-8 text-slate-500" aria-hidden="true" />
                        <p className="text-sm text-slate-700">Drag a file here, or</p>
                        <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800">Choose a file</button>
                        <p className="text-xs text-slate-600">PDF, Word, Excel, PowerPoint, ZIP or image. Maximum 20 MB.</p>
                    </>
                )}
            </div>
            {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        </div>
    );
};

export default FileUpload;
