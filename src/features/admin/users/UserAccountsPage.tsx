import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Plus,
    Search,
    Shield,
    Trash2,
    CheckCircle,
    X,
    Edit // Added Edit Icon
} from 'lucide-react';
import { localDB } from '../../../lib/localDatabase';
import { UserRole } from '../../../config/roles';
import { getUser } from '../../../lib/storage';

// Simple Alert Component
const Alert = ({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) => (
    <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`fixed top-24 right-8 z-50 p-4 rounded-xl shadow-lg border flex items-center gap-3 ${type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
    >
        {type === 'success' ? <CheckCircle size={20} /> : <X size={20} />}
        <span className="font-bold text-sm">{message}</span>
        <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-full">
            <X size={14} />
        </button>
    </motion.div>
);

const UserAccountsPage = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [alert, setAlert] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    // Edit Mode State
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    // Filter State
    const currentUser = getUser();
    const isSupervisor = currentUser?.role === UserRole.SUPERVISOR;

    // Filter State
    const tabs = isSupervisor
        ? ['ALL ACCESS', 'Supervisor', 'DEO']
        : ['ALL ACCESS', 'Admin', 'Supervisor', 'DEO'];

    const [activeTab, setActiveTab] = useState('ALL ACCESS');

    // Form State
    const [formData, setFormData] = useState({
        username: '',
        role: '',
        password: '',
        shop: '',
        name: '',
        isActive: true // Added active state
    });

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = () => {
        setIsLoading(true);
        // Simulate network delay
        setTimeout(() => {
            const allUsers = localDB.getUsers();
            setUsers(allUsers);
            setIsLoading(false);
        }, 500);
    };

    const handleOpenCreateModal = () => {
        setIsEditMode(false);
        setEditingUserId(null);
        setFormData({
            username: '',
            role: '',
            password: '',
            shop: '',
            name: '',
            isActive: true
        });
        setShowModal(true);
    };

    const handleOpenEditModal = (user: any) => {
        setIsEditMode(true);
        setEditingUserId(user.id);
        setFormData({
            username: user.username,
            role: user.role,
            password: '', // Keep blank to indicate no change unless typed
            shop: user.shop || '',
            name: user.name || '',
            isActive: user.isActive !== undefined ? user.isActive : true
        });
        setShowModal(true);
    };

    const handleSaveUser = (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (isEditMode && editingUserId) {
                // UPDATE USER
                const updates: any = {
                    username: formData.username,
                    role: formData.role,
                    shop: formData.shop,
                    name: formData.name || formData.username,
                    isActive: formData.isActive
                };

                // Only update password if provided
                if (formData.password) {
                    updates.password = formData.password;
                }

                localDB.updateUser(editingUserId, updates);
                setAlert({ message: 'User updated successfully', type: 'success' });

            } else {
                // CREATE USER
                // Validation
                if (!formData.username || !formData.password || !formData.role) {
                    setAlert({ message: 'Please fill in all required fields', type: 'error' });
                    return;
                }

                localDB.addUser({
                    username: formData.username,
                    role: formData.role,
                    password: formData.password,
                    shop: formData.shop,
                    name: formData.name || formData.username,
                    isActive: formData.isActive
                });
                setAlert({ message: 'User created successfully', type: 'success' });
            }

            setShowModal(false);
            loadUsers();
        } catch (error: any) {
            setAlert({ message: error.message || 'Operation failed', type: 'error' });
        }
    };

    const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean, userId: number | null }>({ isOpen: false, userId: null });

    const handleDeleteClick = (id: number) => {
        setDeleteConfirmation({ isOpen: true, userId: id });
    };

    const confirmDeleteUser = () => {
        if (deleteConfirmation.userId) {
            localDB.deleteUser(deleteConfirmation.userId);
            loadUsers();
            setAlert({ message: 'User deleted successfully', type: 'success' });
            setDeleteConfirmation({ isOpen: false, userId: null });
        }
    };

    // Filter users
    const filteredUsers = users.filter(user => {
        // Supervisor Restriction: Hide Admin users
        if (isSupervisor && user.role === UserRole.ADMIN) {
            return false;
        }

        const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = activeTab === 'ALL ACCESS' || user.role.toUpperCase() === activeTab.toUpperCase() || (activeTab === 'Admin' && user.role === 'Admin');
        return matchesSearch && matchesRole;
    });

    // Calculate Stats
    const stats = {
        total: users.length,
        active: users.filter(u => u.isActive !== false).length,
        admins: users.filter(u => u.role === UserRole.ADMIN).length
    };

    return (
        <div className="p-1 space-y-2 min-h-screen bg-slate-50/50">
            <AnimatePresence>
                {alert && (
                    <Alert
                        message={alert.message}
                        type={alert.type}
                        onClose={() => setAlert(null)}
                    />
                )}
            </AnimatePresence>

            {/* Sticky Header - Medium Size (Refined) */}
            <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl rounded-2xl p-3 shadow-sm border border-slate-200/60 mb-4 transition-all duration-300">
                <div className="flex flex-col gap-3">
                    {/* Top Row: Title & Stats */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-black text-slate-800 tracking-tight pl-1">
                                User Management
                            </h1>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total</p>
                                    <p className="text-lg font-black text-slate-700 leading-none">{stats.total}</p>
                                </div>
                                <div className="w-px h-6 bg-slate-200"></div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Active</p>
                                    <p className="text-lg font-black text-emerald-600 leading-none">{stats.active}</p>
                                </div>
                                {!isSupervisor && (
                                    <>
                                        <div className="w-px h-6 bg-slate-200"></div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Admins</p>
                                            <p className="text-lg font-black text-blue-600 leading-none">{stats.admins}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Controls Row */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                        {/* Tabs */}
                        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto scrollbar-hide select-none p-1">
                            {tabs.map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 whitespace-nowrap box-border border-2
                                        ${activeTab === tab
                                            ? 'bg-orange-500 border-orange-500 text-white shadow-[0_4px_12px_rgba(249,115,22,0.4)] transform hover:-translate-y-0.5'
                                            : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                                        }
                                    `}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Search & Add */}
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64 group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-xs tracking-wide shadow-sm"
                                />
                            </div>
                            <button
                                onClick={handleOpenCreateModal}
                                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-full font-bold text-[11px] uppercase tracking-widest shadow-[0_4px_12px_rgba(249,115,22,0.4)] transition-all flex items-center gap-2 transform hover:-translate-y-0.5 active:scale-95 shrink-0"
                            >
                                <Plus size={16} strokeWidth={3} />
                                <span className="hidden md:inline">Add User</span>
                            </button>
                        </div>
                    </div>

                    {/* User List Header - Moved Inside Sticky Header */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-2 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100/50 hidden md:grid">
                        <div className="col-span-4 pl-2">User Details</div>
                        <div className="col-span-3 text-center">System Role</div>
                        <div className="col-span-3 text-center">Access Status</div>
                        <div className="col-span-2 text-right pr-2">Actions</div>
                    </div>
                </div>
            </div>

            {/* User List Container */}
            <div className="px-5 pb-8 min-h-[500px]">

                <div className="space-y-3">
                    {isLoading ? (
                        <div className="text-center py-20 text-slate-400 font-bold">Loading users...</div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="text-center py-20 text-slate-400 font-bold">No users found matching your filters.</div>
                    ) : (
                        filteredUsers.map((user) => (
                            <div key={user.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 rounded-2xl border border-transparent hover:bg-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-slate-100 hover:scale-[1.01] hover:z-10 transition-all duration-300 group cursor-pointer">
                                {/* Mobile: Top Row with Avatar & Info */}
                                <div className="col-span-4 flex items-center gap-4 w-full">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold uppercase shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-3
                                        ${user.role === UserRole.ADMIN ? 'bg-orange-50 text-orange-600' :
                                            user.role === UserRole.DEO ? 'bg-slate-100 text-slate-500' :
                                                user.role === UserRole.SUPERVISOR ? 'bg-emerald-50 text-emerald-600' :
                                                    'bg-slate-50 text-slate-500'}
                                    `}>
                                        {user.username.substring(0, 1)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-700 text-sm group-hover:text-primary transition-colors">@{user.username.toLowerCase()}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">ID: #{user.id}</span>
                                    </div>
                                </div>

                                {/* Mobile: Role & Status Row */}
                                <div className="col-span-6 md:col-span-3 flex items-center justify-between md:justify-center w-full md:w-auto border-t md:border-none border-slate-50 pt-3 md:pt-0 mt-1 md:mt-0">
                                    <span className="md:hidden text-[10px] font-bold text-slate-400 uppercase">Role</span>
                                    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest
                                        ${user.role === UserRole.ADMIN ? 'bg-slate-100 text-slate-600' :
                                            user.role === UserRole.DEO ? 'bg-blue-50 text-blue-600' :
                                                user.role === UserRole.SUPERVISOR ? 'bg-emerald-50 text-emerald-600' :
                                                    'bg-slate-50 text-slate-500'}
                                     `}>
                                        {user.role}
                                    </span>
                                </div>

                                <div className="col-span-6 md:col-span-3 flex items-center justify-between md:justify-center w-full md:w-auto border-t md:border-none border-slate-50 pt-3 md:pt-0">
                                    <span className="md:hidden text-[10px] font-bold text-slate-400 uppercase">Status</span>
                                    {user.isActive !== false ? (
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse"></div>
                                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Active</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inactive</span>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2 border-t md:border-none border-slate-50 pt-3 md:pt-0">
                                    <button
                                        onClick={() => handleOpenEditModal(user)}
                                        className="w-10 h-10 rounded-xl border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 hover:bg-orange-50 flex items-center justify-center transition-all bg-white"
                                        title="Edit User"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(user.id)}
                                        className="w-10 h-10 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 flex items-center justify-center transition-all bg-white"
                                        title="Delete User"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Create/Edit User Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="p-8 pb-4 flex items-start justify-between">
                                <div>
                                    <h3 className="font-black text-slate-900 text-2xl tracking-tighter uppercase">
                                        {isEditMode ? 'Edit User' : 'Add New User'}
                                    </h3>
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">
                                        {isEditMode ? 'Modify user details and permissions.' : 'Update user information and system permissions.'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="w-10 h-10 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSaveUser} className="p-8 pt-4 space-y-6">
                                {/* Username & Password Grid */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                                        <div className="relative group">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                                <Users size={18} />
                                            </div>
                                            <input
                                                type="text"
                                                required
                                                className="w-full pl-12 pr-4 py-4 bg-blue-50/50 border-none rounded-2xl font-bold text-slate-700 placeholder:text-slate-300 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                                value={formData.username}
                                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                                placeholder="username"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                            {isEditMode ? 'New Password' : 'Password'}
                                        </label>
                                        <div className="relative group">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                                <Shield size={18} />
                                            </div>
                                            <input
                                                type="password"
                                                required={!isEditMode} // Required only in create mode
                                                className="w-full pl-12 pr-4 py-4 bg-blue-50/50 border-none rounded-2xl font-bold text-slate-700 placeholder:text-slate-300 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                                value={formData.password}
                                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                placeholder={isEditMode ? "Leave blank to keep" : "••••••••"}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Full Name */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 placeholder:text-slate-300 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. John Doe"
                                    />
                                </div>

                                {/* User Role */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">User Role</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">
                                            <Shield size={18} />
                                        </div>
                                        <select
                                            className="w-full pl-14 pr-6 py-4 bg-white border-2 border-slate-900 rounded-2xl font-bold text-slate-900 focus:outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
                                            value={formData.role}
                                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                                        >
                                            <option value="" disabled>Grant Access Level</option>
                                            {Object.values(UserRole).filter(role => {
                                                if (isSupervisor) {
                                                    return role === UserRole.DEO;
                                                }
                                                return true;
                                            }).map(role => (
                                                <option key={role} value={role}>{role}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                                        </div>
                                    </div>
                                </div>

                                {/* Global Auth Status */}
                                <div className="bg-slate-50 p-6 rounded-3xl flex items-center justify-between">
                                    <div>
                                        <h4 className="font-black text-slate-700 text-xs uppercase tracking-wide">Global Auth Status</h4>
                                        <p className="text-slate-400 text-[10px] font-bold mt-1">Control identity's ability to sync with core</p>
                                    </div>
                                    <div
                                        onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                                        className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 ${formData.isActive ? 'bg-orange-500' : 'bg-slate-200'}`}
                                    >
                                        <span className="sr-only">Use setting</span>
                                        <span
                                            aria-hidden="true"
                                            className={`${formData.isActive ? 'translate-x-6' : 'translate-x-0'} pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out`}
                                        ></span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="pt-4 flex items-center justify-between gap-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors px-4"
                                    >
                                        Abandon
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-orange-500 text-white py-4 rounded-full font-black text-xs uppercase tracking-widest hover:bg-orange-600 shadow-xl shadow-orange-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 border-[3px] border-orange-500 hover:border-orange-600"
                                    >
                                        <CheckCircle size={18} strokeWidth={3} />
                                        <span>{isEditMode ? 'Update User' : 'Save New User'}</span>
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {deleteConfirmation.isOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setDeleteConfirmation({ isOpen: false, userId: null })}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center"
                        >
                            <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-4">
                                <Trash2 size={32} />
                            </div>
                            <h3 className="font-black text-slate-800 text-xl tracking-tight mb-2">Delete User?</h3>
                            <p className="text-slate-500 text-sm font-medium mb-8">
                                Are you sure you want to remove this user from the system? This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setDeleteConfirmation({ isOpen: false, userId: null })}
                                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDeleteUser}
                                    className="flex-1 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/20 transition-colors"
                                >
                                    Yes, Delete
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default UserAccountsPage;
