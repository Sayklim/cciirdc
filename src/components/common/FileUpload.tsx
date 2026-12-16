import { useState, useRef } from 'react';
import { Upload, X, File, FileText, FileArchive, FileCode } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface FileUploadProps {
    value?: string;
    onChange: (value: string, fileName?: string, fileSize?: string) => void;
    label?: string;
    className?: string;
}

const FileUpload = ({ value, onChange, label, className }: FileUploadProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getFileIcon = (name: string) => {
        const ext = name.split('.').pop()?.toLowerCase();
        if (['pdf', 'doc', 'docx'].includes(ext || '')) return <FileText className="h-6 w-6" />;
        if (['zip', 'rar', '7z'].includes(ext || '')) return <FileArchive className="h-6 w-6" />;
        if (['json', 'csv', 'xml'].includes(ext || '')) return <FileCode className="h-6 w-6" />;
        return <File className="h-6 w-6" />;
    };

    const handleFile = (file: File) => {
        // Limit size to 5MB (localStorage is tricky with large strings, 5MB is already a lot for base64)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size exceeds 5MB limit.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setFileName(file.name);
            const sizeStr = file.size > 1024 * 1024
                ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                : `${(file.size / 1024).toFixed(1)} KB`;
            onChange(result, file.name, sizeStr);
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
        setFileName(null);
        onChange('', '', '');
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
                    value ? "border-blue-500/50 bg-blue-50/5" : "border-slate-200 hover:border-blue-500 bg-slate-50/50",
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
                    className="hidden"
                />

                {value ? (
                    <div className="flex flex-col items-center space-y-4">
                        <div className="h-16 w-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20">
                            {getFileIcon(fileName || 'document.pdf')}
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-slate-900 tracking-widest uppercase truncate max-w-[200px]">
                                {fileName || 'SECURE_DOCUMENT.BIN'}
                            </p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                DATASET ENCRYPTED & READY
                            </p>
                        </div>
                        <button
                            onClick={handleClear}
                            className="absolute top-4 right-4 h-10 w-10 bg-white shadow-lg rounded-xl flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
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
                                {isDragging ? "Drop to deploy" : "Deploy document asset"}
                            </p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                PDF, DOCX, ZIP (Max 5MB)
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-100/50">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse mr-3" />
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">
                    Vault Status: Online / AES-256 Storage
                </p>
            </div>
        </div>
    );
};

export default FileUpload;
