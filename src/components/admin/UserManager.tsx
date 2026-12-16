import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Edit2, Trash2, X, Shield, Save,
    UserPlus, Users, Key, Mail
} from 'lucide-react';
import { userService, type User, type UserRole } from '../../services/userService';
import { securityService } from '../../services/securityService';

const UserManager = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');

    const [formData, setFormData] = useState<Partial<User>>({
        username: '',
        email: '',
        role: 'guest'
    });

    useEffect(() => {
        const fetchUsers = async () => {
            const data = await userService.getUsers();
            setUsers(data);
        };
        fetchUsers();
    }, []);

    const handleOpenModal = (user: User | null = null) => {
        if (user) {
            setEditingUser(user);
            setFormData(user);
        } else {
            setEditingUser(null);
            setFormData({ username: '', email: '', role: 'guest' });
        }
        setPasswordInput('');
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.username || !formData.email) return;
        if (!editingUser && !passwordInput) return; // password required for new users
        setIsSaving(true);
        try {
            if (editingUser) {
                await userService.updateUser(formData as User);
                // Only update password if a new one was provided
                if (passwordInput) {
                    await userService.setPassword(editingUser.id, passwordInput);
                }
            } else {
                await userService.addUser(formData as Omit<User, 'id'>, passwordInput);
            }
            const data = await userService.getUsers();
            setUsers(data);
            setIsModalOpen(false);
            toast.success("Saved successfully");
        } catch (error) {
            console.error("Failed to save user", error);
            toast.error(error instanceof Error ? error.message : "Failed to save user");
        } finally {
            setIsSaving(false);
        }
    };

    const resetMfa = async (u: User) => {
        if (!confirm(`Turn off two-factor authentication for ${u.username} and sign them out? They will set it up again.`)) return;
        try {
            await securityService.resetUserMfa(u.id);
            setUsers(await userService.getUsers());
            toast.success('Two-factor authentication reset');
        } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not reset'); }
    };

    const handleDelete = async (id: string) => {
        // Prevent deleting the only admin or current user (simplified check)
        if (users.length <= 1) return;
        try {
            await userService.deleteUser(id);
            const data = await userService.getUsers();
            setUsers(data);
            setIsDeleting(null);
            toast.success("Deleted successfully");
        } catch (error) {
            console.error("Failed to delete user", error);
            toast.error(error instanceof Error ? error.message : "Failed to delete user");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">User Management</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1">Manage admin accounts</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-black text-[10px] tracking-widest uppercase"
                >
                    <UserPlus className="h-4 w-4 mr-2" /> Add User
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {users.map((user) => (
                    <motion.div
                        key={user.id}
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-8 rounded-3xl border border-gray-100 shadow-lg relative overflow-hidden group hover:border-blue-600/30 transition-all duration-500"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/[0.03] blur-[80px] group-hover:bg-blue-500/[0.08] transition-all pointer-events-none"></div>

                        <div className="flex justify-between items-start mb-10">
                            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shadow-inner border transition-colors duration-500 ${user.role === 'admin' ? 'bg-blue-50 border-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white' :
                                user.role === 'editor' ? 'bg-indigo-50 border-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white' :
                                    'bg-gray-50 border-gray-100 text-gray-400 group-hover:bg-[#111111] group-hover:text-white'
                                }`}>
                                <Users className="h-8 w-8" />
                            </div>
                            <div className="flex items-center space-x-3">
                                <button
                                    onClick={() => handleOpenModal(user)}
                                    className="h-10 w-10 rounded-xl bg-white text-gray-400 hover:text-blue-600 hover:shadow-xl transition-all flex items-center justify-center border border-gray-100"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setIsDeleting(user.id)}
                                    className="h-10 w-10 rounded-xl bg-white text-gray-400 hover:text-red-500 hover:shadow-xl transition-all flex items-center justify-center border border-gray-100"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="text-[10px] font-black text-gray-400 tracking-widest uppercase mb-1.5">Username</div>
                                <h3 className="text-2xl font-black text-[#111111] tracking-tighter uppercase italic leading-none">{user.username}</h3>
                            </div>
                            <div>
                                <div className="text-[10px] font-black text-gray-400 tracking-widest uppercase mb-1.5">Role</div>
                                <div className={`inline-flex items-center px-4 py-1.5 rounded-xl text-[10px] font-black tracking-[0.2em] uppercase border transition-all ${user.role === 'admin' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' :
                                    user.role === 'editor' ? 'bg-[#111111] border-[#111111] text-white shadow-lg shadow-gray-900/10' :
                                        'bg-gray-100 border-gray-200 text-gray-400'
                                    }`}>
                                    <Shield className="h-3 w-3 mr-2" /> {user.role}
                                </div>
                                <p className="mt-2 flex items-center gap-2 text-xs text-slate-700">
                                    <span className={`rounded-full border px-2 py-0.5 font-semibold ${user.mfaEnabled ? 'border-emerald-300 bg-emerald-100 text-emerald-900' : 'border-slate-300 bg-slate-100 text-slate-800'}`}>{user.mfaEnabled ? 'Two-factor on' : 'Two-factor off'}</span>
                                    {user.mfaEnabled && <button type="button" onClick={() => resetMfa(user)} className="min-h-8 font-semibold text-emerald-800 underline">Reset</button>}
                                </p>
                            </div>
                            <div className="flex items-center text-[12px] font-bold text-gray-500 pt-6 border-t border-gray-50 uppercase tracking-widest italic opacity-80">
                                <Mail className="h-3.5 w-3.5 mr-3 text-gray-300" /> {user.email}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {createPortal(
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 16 }}
                            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                                        <Key className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-[#111111] tracking-tight uppercase leading-none">{editingUser ? 'Edit User' : 'Add User'}</h3>
                                        <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-0.5">Account Management</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="h-9 w-9 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:text-[#111111] hover:bg-white transition-all">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="px-8 py-7 space-y-6">
                                <div className="grid grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Username</label>
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 focus:border-blue-600/30 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="e.g. john_doe"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Email</label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 focus:border-blue-600/30 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="user@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Role</label>
                                    <div className="flex gap-3">
                                        {(['admin', 'editor', 'guest'] as UserRole[]).map((r) => (
                                            <button
                                                key={r}
                                                onClick={() => setFormData({ ...formData, role: r })}
                                                className={`flex-1 py-3 rounded-2xl border-2 text-[11px] font-black uppercase tracking-widest transition-all ${
                                                    formData.role === r
                                                        ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                                        : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-gray-200'
                                                }`}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">
                                        {editingUser ? 'New Password' : 'Password'}
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordInput}
                                        onChange={(e) => setPasswordInput(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 focus:border-blue-600/30 outline-none transition-all placeholder:text-gray-300"
                                        placeholder={editingUser ? 'Leave blank to keep current' : 'Minimum 10 characters'}
                                    />
                                </div>

                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-[11px] tracking-widest py-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center uppercase disabled:opacity-60 gap-3"
                                >
                                    {isSaving ? (
                                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    {isSaving ? 'Saving...' : (editingUser ? 'Save Changes' : 'Create User')}
                                </button>
                            </div>
                        </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {createPortal(
                <AnimatePresence>
                    {isDeleting && (
                        <div className="fixed inset-0 z-[310] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 16 }}
                            className="relative w-full max-w-sm bg-white rounded-3xl p-10 text-center shadow-2xl border border-gray-100"
                        >
                            <div className="h-16 w-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <Trash2 className="h-7 w-7" />
                            </div>
                            <h3 className="text-xl font-black text-[#111111] uppercase tracking-tight mb-3 leading-none">Delete User</h3>
                            <p className="text-gray-400 text-sm font-bold leading-relaxed mb-8">
                                This account will be permanently removed. This action cannot be undone.
                            </p>
                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => handleDelete(isDeleting)}
                                    className="w-full py-4 bg-red-600 text-white rounded-2xl font-black text-[11px] tracking-widest uppercase transition-all hover:bg-red-700 shadow-lg shadow-red-600/20"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => setIsDeleting(null)}
                                    className="w-full py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[11px] tracking-widest uppercase transition-all hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default UserManager;
