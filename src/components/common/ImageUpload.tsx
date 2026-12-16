import { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface ImageUploadProps {
    value?: string;
    onChange: (value: string) => void;
    label?: string;
    className?: string;
}

const ImageUpload = ({ value, onChange, label, className }: ImageUploadProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const [preview, setPreview] = useState<string | null>(value || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Sync external value changes (e.g., when editing different items)
    useEffect(() => {
        setPreview(value || null);
    }, [value]);

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file');
            return;
        }

        // Limit size to 2MB (localStorage limits)
        if (file.size > 2 * 1024 * 1024) {
            alert('Image size exceeds 2MB limit. Please choose a smaller file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setPreview(result);
            onChange(result);
        };
        reader.readAsDataURL(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        setPreview(null);
        onChange('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className={cn("space-y-3", className)}>
            {label && (
                <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase font-technical">
                    {label}
                </label>
            )}

            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                    "relative group cursor-pointer transition-all duration-500",
                    "h-48 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center overflow-hidden",
                    preview ? "border-blue-500/50" : "border-slate-200 hover:border-blue-500 bg-slate-50/50",
                    isDragging && "border-blue-500 bg-blue-50/50 scale-[0.98]"
                )}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                    }}
                    accept="image/*"
                    className="hidden"
                />

                {preview ? (
                    <>
                        <img src={preview} alt="Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                            <div className="flex space-x-3">
                                <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-slate-900 shadow-xl">
                                    <ImageIcon className="h-4 w-4" />
                                </div>
                                <button
                                    onClick={handleClear}
                                    className="h-10 w-10 bg-red-500 rounded-xl flex items-center justify-center text-white shadow-xl hover:bg-red-600 transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full flex items-center space-x-2 shadow-lg scale-90">
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                            <span className="text-[9px] font-black text-slate-900 tracking-widest uppercase">IMAGE READY</span>
                        </div>
                    </>
                ) : (
                    <div className="text-center space-y-4 px-6">
                        <div className={cn(
                            "h-14 w-14 rounded-2xl flex items-center justify-center mx-auto transition-all duration-500 shadow-inner ring-1 ring-slate-100",
                            isDragging ? "bg-blue-600 text-white scale-110 shadow-blue-500/20" : "bg-white text-slate-400 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-blue-500/20"
                        )}>
                            <Upload className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-slate-900 tracking-widest uppercase">
                                {isDragging ? "Drop to upload" : "Upload institutional image"}
                            </p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                Drag & drop or click to browse
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-100/50">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse mr-3" />
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">
                    Institutional Storage (Max 2MB per image)
                </p>
            </div>
        </div>
    );
};

export default ImageUpload;
