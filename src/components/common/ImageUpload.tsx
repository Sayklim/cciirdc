import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { uploadFile, IMAGE_TYPES, MAX_IMAGE_BYTES } from '../../lib/upload';

interface ImageUploadProps {
    value?: string;
    onChange: (value: string) => void;
    label?: string;
    className?: string;
}

/** Uploads an image to the server; the saved value is its URL (never the image data itself). */
const ImageUpload = ({ value, onChange, label, className }: ImageUploadProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const preview = value || null; // the parent owns the value

    const handleFile = async (file: File) => {
        setError('');
        if (!IMAGE_TYPES.includes(file.type)) {
            setError('Choose a PNG, JPEG, WebP or GIF image.');
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setError('This image is larger than 5 MB. Choose a smaller image.');
            return;
        }
        setBusy(true);
        try {
            onChange((await uploadFile(file)).url);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Upload failed. Try again.');
        } finally {
            setBusy(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    };

    return (
        <div className={cn('space-y-3', className)}>
            {label && <p className="text-sm font-semibold text-slate-700">{label}</p>}

            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                className={cn(
                    'relative flex min-h-48 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed text-center transition-colors',
                    preview ? 'border-emerald-300' : 'border-slate-300 bg-slate-50',
                    isDragging && 'border-emerald-500 bg-emerald-50'
                )}
            >
                <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(',')} className="sr-only"
                    aria-label={label ? `${label}: choose an image` : 'Choose an image'}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

                {preview && <img src={preview} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}

                {busy ? (
                    <p role="status" className="relative z-10 flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2 text-slate-800"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Uploading…</p>
                ) : preview ? (
                    <div className="relative z-10 mt-auto flex w-full justify-center gap-2 bg-white/90 p-3">
                        <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50">Replace image</button>
                        <button type="button" onClick={() => onChange('')} className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
                            <X className="h-4 w-4" aria-hidden="true" /> Remove
                        </button>
                    </div>
                ) : (
                    <>
                        <Upload className="h-8 w-8 text-slate-500" aria-hidden="true" />
                        <p className="text-sm text-slate-700">Drag an image here, or</p>
                        <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800">Choose an image</button>
                        <p className="text-xs text-slate-600">PNG, JPEG, WebP or GIF. Maximum 5 MB.</p>
                    </>
                )}
            </div>
            {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        </div>
    );
};

export default ImageUpload;
