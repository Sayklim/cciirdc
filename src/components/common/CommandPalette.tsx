import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Command, ArrowRight, Home, Info, Briefcase, Mail, Settings, Newspaper, Terminal } from 'lucide-react';
import { useLocalizedNavigate } from '../../lib/useLocalizedNavigate';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const CommandPalette = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const navigate = useLocalizedNavigate();
    const inputRef = useRef<HTMLInputElement>(null);

    const items = [
        { icon: <Home className="h-4 w-4" />, label: 'Home', path: '/', category: 'Navigation' },
        { icon: <Info className="h-4 w-4" />, label: 'About Us', path: '/about', category: 'Navigation' },
        { icon: <Briefcase className="h-4 w-4" />, label: 'Services', path: '/services', category: 'Navigation' },
        { icon: <Newspaper className="h-4 w-4" />, label: 'Intelligence Feed', path: '/news', category: 'Information' },
        { icon: <Mail className="h-4 w-4" />, label: 'Contact', path: '/contact', category: 'Navigation' },
        { icon: <Settings className="h-4 w-4" />, label: 'Admin Dashboard', path: '/admin', category: 'System' },
    ];

    const filteredItems = items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setQuery('');
                setSelectedIndex(0);
                setIsOpen(prev => !prev);
            }
            if (e.key === 'Escape') setIsOpen(false);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => inputRef.current?.focus(), 100);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    const handleSelect = (path: string) => {
        navigate(path);
        setIsOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            setSelectedIndex(prev => (prev + 1) % filteredItems.length);
        } else if (e.key === 'ArrowUp') {
            setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
        } else if (e.key === 'Enter') {
            if (filteredItems[selectedIndex]) {
                handleSelect(filteredItems[selectedIndex].path);
            }
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="absolute inset-0 bg-[#0a0a0a]/80 backdrop-blur-xl"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden border border-white"
                        >
                            <div className="absolute inset-0 pattern-technical-grid opacity-10 pointer-events-none" />
                            
                            <div className="relative flex items-center px-10 py-8 border-b border-gray-50">
                                <Search className="h-5 w-5 text-[#003366] mr-6" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Execute command or search node..."
                                    className="flex-1 bg-transparent border-none outline-none text-xl font-bold text-[#0a0a0a] uppercase tracking-tight placeholder:text-gray-200"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100">
                                    <span className="text-[10px] font-black text-gray-400 font-technical uppercase">ESC</span>
                                </div>
                            </div>

                            <div className="relative max-h-[60vh] overflow-y-auto p-6">
                                {filteredItems.length === 0 ? (
                                    <div className="py-20 text-center">
                                       <Terminal className="h-10 w-10 text-gray-100 mx-auto mb-6" />
                                       <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">SIGNAL_NOT_FOUND</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {filteredItems.map((item, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => handleSelect(item.path)}
                                                onMouseEnter={() => setSelectedIndex(idx)}
                                                className={cn(
                                                    "flex items-center justify-between p-5 rounded-[2rem] cursor-pointer transition-all duration-300 border",
                                                    selectedIndex === idx 
                                                        ? 'bg-[#0a0a0a] text-white border-[#0a0a0a] shadow-industrial-lg translate-x-3' 
                                                        : 'hover:bg-gray-50 text-[#0a0a0a] border-transparent'
                                                )}
                                            >
                                                <div className="flex items-center space-x-6">
                                                    <div className={cn(
                                                        "h-12 w-12 rounded-2xl flex items-center justify-center transition-all",
                                                        selectedIndex === idx ? 'bg-[#c5a059] text-[#0a0a0a]' : 'bg-gray-50 text-gray-400'
                                                    )}>
                                                        {item.icon}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-base uppercase tracking-tight leading-none mb-2">{item.label}</p>
                                                        <p className={cn(
                                                            "text-[9px] font-black uppercase tracking-[0.3em] font-technical",
                                                            selectedIndex === idx ? 'text-white/40' : 'text-gray-300'
                                                        )}>
                                                            {item.category}
                                                        </p>
                                                    </div>
                                                </div>
                                                {selectedIndex === idx && (
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-technical text-[8px] text-[#c5a059] uppercase tracking-widest">DEPLOY_READY</span>
                                                        <ArrowRight className="h-5 w-5 text-[#c5a059]" />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="relative px-10 py-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                                <div className="flex items-center space-x-10">
                                    <div className="flex items-center space-x-3 text-[9px] font-black text-gray-400 uppercase font-technical">
                                        <ArrowRight className="h-3 w-3 rotate-90" /> <span>Navigate</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-[9px] font-black text-gray-400 uppercase font-technical">
                                        <Command className="h-3 w-3 text-[#003366]" /> <span>Execute</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse" />
                                    <div className="text-[9px] font-black text-[#003366] uppercase tracking-[0.3em] font-technical">
                                        SYSTEM_GATEWAY_V1.2_ALPHA
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default CommandPalette;
