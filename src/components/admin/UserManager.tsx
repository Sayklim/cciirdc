import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Edit2, Trash2, Shield, Save,
    UserPlus, Users, Mail
} from 'lucide-react';
import { userService, type User, type UserRole } from '../../services/userService';
import { securityService } from '../../services/securityService';
import Dialog from '../ui/Dialog';
import ConfirmDialog from '../ui/ConfirmDialog';
import Button from '../ui/Button';
import { TextField } from '../ui/Field';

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
                    <h2 className="text-2xl font-bold text-[#111111] tracking-tight">User Management</h2>
                    <p className="text-xs font-bold text-slate-600 mt-1">Manage admin accounts</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold text-xs"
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
                                    'bg-gray-50 border-gray-100 text-slate-600 group-hover:bg-[#111111] group-hover:text-white'
                                }`}>
                                <Users className="h-8 w-8" />
                            </div>
                            <div className="flex items-center space-x-3">
                                <button
                                    onClick={() => handleOpenModal(user)}
                                    aria-label={`Edit ${user.username}`}
                                    className="h-10 w-10 rounded-xl bg-white text-slate-600 hover:text-blue-600 hover:shadow-xl transition-all flex items-center justify-center border border-gray-100"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setIsDeleting(user.id)}
                                    aria-label={`Delete ${user.username}`}
                                    className="h-10 w-10 rounded-xl bg-white text-slate-600 hover:text-red-500 hover:shadow-xl transition-all flex items-center justify-center border border-gray-100"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="text-xs font-bold text-slate-600 mb-1.5">Username</div>
                                <h3 className="text-2xl font-bold text-[#111111] tracking-tight italic leading-none">{user.username}</h3>
                            </div>
                            <div>
                                <div className="text-xs font-bold text-slate-600 mb-1.5">Role</div>
                                <div className={`inline-flex items-center px-4 py-1.5 rounded-xl text-xs font-bold   border transition-all ${user.role === 'admin' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' :
                                    user.role === 'editor' ? 'bg-[#111111] border-[#111111] text-white shadow-lg shadow-gray-900/10' :
                                        'bg-gray-100 border-gray-200 text-slate-600'
                                    }`}>
                                    <Shield className="h-3 w-3 mr-2" /> {user.role}
                                </div>
                                <p className="mt-2 flex items-center gap-2 text-xs text-slate-700">
                                    <span className={`rounded-full border px-2 py-0.5 font-semibold ${user.mfaEnabled ? 'border-emerald-300 bg-emerald-100 text-emerald-900' : 'border-slate-300 bg-slate-100 text-slate-800'}`}>{user.mfaEnabled ? 'Two-factor on' : 'Two-factor off'}</span>
                                    {user.mfaEnabled && <button type="button" onClick={() => resetMfa(user)} className="min-h-8 font-semibold text-emerald-800 underline">Reset</button>}
                                </p>
                            </div>
                            <div className="flex items-center text-xs font-bold text-slate-600 pt-6 border-t border-gray-50 italic opacity-80">
                                <Mail className="h-3.5 w-3.5 mr-3 text-slate-600" /> {user.email}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <Dialog
                open={isModalOpen}
                title={editingUser ? 'Edit user' : 'Add user'}
                onClose={() => setIsModalOpen(false)}
                closeOnBackdrop={false}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>Cancel</Button>
                        <Button onClick={handleSave} loading={isSaving}>
                            <Save className="h-4 w-4" aria-hidden="true" /> {isSaving ? 'Saving...' : (editingUser ? 'Save changes' : 'Create user')}
                        </Button>
                    </>
                }
            >
                <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <TextField
                            label="Username"
                            autoComplete="off"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            placeholder="e.g. john_doe"
                        />
                        <TextField
                            label="Email"
                            type="email"
                            autoComplete="off"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="user@example.com"
                        />
                    </div>

                    <fieldset>
                        <legend className="mb-1.5 block text-sm font-semibold text-slate-800">Role</legend>
                        <div className="flex gap-3">
                            {(['admin', 'editor', 'guest'] as UserRole[]).map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    aria-pressed={formData.role === r}
                                    onClick={() => setFormData({ ...formData, role: r })}
                                    className={`min-h-11 flex-1 rounded-xl border-2 text-sm font-semibold capitalize transition-colors ${
                                        formData.role === r
                                            ? 'border-emerald-700 bg-emerald-700 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </fieldset>

                    <TextField
                        label={editingUser ? 'New password' : 'Password'}
                        type="password"
                        autoComplete="new-password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        hint={editingUser ? 'Leave blank to keep the current password' : 'At least 10 characters'}
                    />
                </div>
            </Dialog>

            <ConfirmDialog
                open={!!isDeleting}
                danger
                title="Delete user?"
                message="This account will be permanently removed. This cannot be undone."
                confirmLabel="Delete"
                onConfirm={() => isDeleting && handleDelete(isDeleting)}
                onCancel={() => setIsDeleting(null)}
            />
        </div>
    );
};

export default UserManager;
