import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Clock,
    Mail,
    CheckCircle2,
    Truck,
    Box,
    Calendar,
    ArrowRight,
    Zap,
    X,
    Filter,
    MoreVertical,
    Share2,
    Check,
    Car,
    Copy
} from 'lucide-react';
import { localDB, type OrderEmail } from '../../../lib/localDatabase';
import DemandFormModal from '../demand/DemandFormModal';

const OrderInboxPage = () => {
    const [emails, setEmails] = useState<OrderEmail[]>(localDB.getEmails());
    const [selectedEmailId, setSelectedEmailId] = useState<string | null>(emails[0]?.id || null);
    const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'READ' | 'REJECTED'>('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const selectedEmail = emails.find(e => e.id === selectedEmailId);

    // Filter Logic
    const filteredEmails = emails.filter(email => {
        const matchesSearch = email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.subject.toLowerCase().includes(searchTerm.toLowerCase());

        let matchesFilter = true;
        if (filter === 'UNREAD') matchesFilter = !email.is_read;
        if (filter === 'READ') matchesFilter = email.is_read;
        if (filter === 'REJECTED') matchesFilter = email.status === 'REJECTED';

        return matchesSearch && matchesFilter;
    });

    const handleEmailClick = (id: string) => {
        setSelectedEmailId(id);
        const email = emails.find(e => e.id === id);
        if (email && !email.is_read) {
            localDB.markEmailAsRead(id);
            setEmails(prev => prev.map(e => e.id === id ? { ...e, is_read: true } : e));
        }
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();

        // If less than 24 hours
        if (diff < 1000 * 60 * 60 * 24) {
            if (diff < 1000 * 60 * 60) return 'Just now';
            return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        }
        // If yesterday
        if (diff < 1000 * 60 * 60 * 48) return 'Yesterday';

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isRejecting, setIsRejecting] = useState(false);
    const [showRejectSuccess, setShowRejectSuccess] = useState(false);

    const handleRejectSubmit = () => {
        if (!selectedEmailId) return;
        setIsRejecting(true);
        setTimeout(() => {
            localDB.updateEmailStatus(selectedEmailId, 'REJECTED');
            const updatedEmails = localDB.getEmails();
            setEmails(updatedEmails);
            setIsRejecting(false);
            setShowRejectSuccess(true);
        }, 1500);
    };

    const handleRejectModalClose = () => {
        setIsRejectModalOpen(false);
        setRejectionReason('');
        setShowRejectSuccess(false);
    };

    const [isManualModalOpen, setIsManualModalOpen] = useState(false);

    const handleManualOrderSubmit = (data: Partial<OrderEmail>) => {
        localDB.simulateIncomingOrder({
            ...data,
            parsed_quantity: Number(data.parsed_quantity) || 100,
        });
        const updatedEmails = localDB.getEmails();
        setEmails(updatedEmails);
        if (updatedEmails.length > 0) {
            setSelectedEmailId(updatedEmails[0].id);
        }
        setIsManualModalOpen(false);
    };

    const handleAcceptClick = () => {
        setIsDemandModalOpen(true);
    };

    const handleSimulateOrder = (isModelRegistered: boolean) => {
        const model = isModelRegistered ? 'Thar Roxx' : 'LPS-Unknown-Model';
        localDB.simulateIncomingOrder({
            sender: 'Dynamic Client Inc.',
            sender_email: 'procurement@dynamic-client.com',
            subject: `Order for ${model} units`,
            body: `Dear Team, We need ${100 + Math.floor(Math.random() * 500)} units of ${model}.\nPlease process this asap.`,
            parsed_model: model,
            parsed_quantity: 100 + Math.floor(Math.random() * 500),
            parsed_priority: 'HIGH'
        });
        const updatedEmails = localDB.getEmails();
        setEmails(updatedEmails);
        if (updatedEmails.length > 0) {
            setSelectedEmailId(updatedEmails[0].id);
        }
    };

    return (
        <div className="h-[calc(100vh-64px)] bg-[#F8FAFC] flex flex-col font-sans">
            <DemandFormModal
                isOpen={isDemandModalOpen}
                onClose={() => setIsDemandModalOpen(false)}
                onSuccess={() => {
                    // Logic to update email status to PROCESSED
                    if (selectedEmailId) {
                        localDB.updateEmailStatus(selectedEmailId, 'PROCESSED');
                        const updatedEmails = localDB.getEmails();
                        setEmails(updatedEmails);
                    }
                    setIsDemandModalOpen(false);
                }}
                initialData={selectedEmail ? {
                    model_name: selectedEmail.parsed_model,
                    quantity: selectedEmail.parsed_quantity,
                    start_date: selectedEmail.parsed_date ? new Date(selectedEmail.parsed_date).toISOString().split('T')[0] : undefined,
                    customer: selectedEmail.sender
                } : undefined}
            />

            {/* Manual Order Modal */}
            <AnimatePresence>
                {isManualModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
                            onClick={() => setIsManualModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none"
                        >
                            <div className="w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden pointer-events-auto border border-slate-100">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const formData = new FormData(e.currentTarget);
                                        handleManualOrderSubmit({
                                            sender: formData.get('sender') as string,
                                            sender_email: formData.get('email') as string,
                                            subject: formData.get('subject') as string,
                                            body: formData.get('body') as string,
                                            parsed_model: formData.get('model') as string,
                                            parsed_quantity: Number(formData.get('quantity')),
                                            parsed_priority: formData.get('priority') as any
                                        });
                                    }}
                                    className="p-10 space-y-8"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl">
                                                <Mail size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">New Order Request</h3>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Manual Entry Protocol</p>
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => setIsManualModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center text-slate-400 transition-colors">
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Client Name</label>
                                            <input name="sender" required placeholder="e.g. Dynamic Client Inc." className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:border-[#F37021] transition-all" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                            <input name="email" type="email" required placeholder="client@example.com" className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:border-[#F37021] transition-all" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Car Model</label>
                                            <select name="model" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:border-[#F37021] appearance-none transition-all">
                                                <option value="Thar Roxx">Thar Roxx</option>
                                                <option value="Scorpio-N">Scorpio-N</option>
                                                <option value="XUV 700">XUV 700</option>
                                                <option value="Custom Model">Custom Model (External)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quantity</label>
                                            <input name="quantity" type="number" required defaultValue="100" className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:border-[#F37021] transition-all" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Content (Order Details)</label>
                                        <textarea name="body" required placeholder="Write the order details here..." className="w-full h-32 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:border-[#F37021] transition-all resize-none" defaultValue="Hi Team, We would like to place an order for the following units..." />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsManualModalOpen(false)}
                                            className="flex-1 px-8 py-4 bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-colors"
                                        >
                                            CANCEL
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-slate-800 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group"
                                        >
                                            <Zap size={14} className="text-orange-400 group-hover:scale-125 transition-transform" />
                                            SEND TO AUTO AGENT
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Rejection Modal */}
            <AnimatePresence>
                {isRejectModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
                            onClick={handleRejectModalClose}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none"
                        >
                            <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden pointer-events-auto">
                                {showRejectSuccess ? (
                                    <div className="p-12 text-center space-y-6">
                                        <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center text-[#F37021] mx-auto shadow-inner">
                                            <CheckCircle2 size={40} />
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Order Rejected</h3>
                                            <p className="text-slate-500 font-bold text-sm leading-relaxed">
                                                An automated rejection email has been sent to <br />
                                                <span className="text-[#F37021]">{selectedEmail?.sender_email}</span>
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleRejectModalClose}
                                            className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10"
                                        >
                                            OK, CLOSE
                                        </button>
                                    </div>
                                ) : (
                                    <div className="p-8 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-orange-50 text-[#F37021] rounded-xl">
                                                    <Mail size={18} />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Reject Order & Notify</span>
                                            </div>
                                            <button onClick={handleRejectModalClose} className="text-slate-300 hover:text-slate-600 transition-colors">
                                                <X size={20} />
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Recipient</label>
                                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100/80 text-sm font-bold text-slate-700">
                                                    {selectedEmail?.sender_email}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rejection Reason</label>
                                                <textarea
                                                    value={rejectionReason}
                                                    onChange={(e) => setRejectionReason(e.target.value)}
                                                    placeholder="e.g. Current production capacity full for this model. Suggest reapplying next month."
                                                    className="w-full h-32 bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm font-semibold text-slate-700 placeholder:text-slate-300 outline-none focus:border-[#F37021] transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-4">
                                            <button
                                                onClick={handleRejectModalClose}
                                                className="flex-1 px-6 py-4 border border-slate-100 text-slate-400 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-colors"
                                            >
                                                CANCEL
                                            </button>
                                            <button
                                                onClick={handleRejectSubmit}
                                                disabled={isRejecting || !rejectionReason.trim()}
                                                className="flex-2 bg-[#F37021] text-white px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-orange-500/20 hover:shadow-orange-500/40 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0"
                                            >
                                                {isRejecting ? 'SENDING...' : 'SEND REJECTION'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Page Header */}
            <div className="px-10 py-8 flex items-center justify-between shrink-0 bg-white/50 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-40">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-[#F37021] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-500/20 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                        <Mail size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Incoming Orders</h1>
                            <span className="px-2.5 py-1 bg-orange-50 text-[#F37021] text-[10px] font-black rounded-lg border border-orange-100/50 tracking-widest">
                                {emails.filter(e => !e.is_read).length} NEW
                            </span>
                        </div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Zap size={10} className="text-orange-400" />
                            Streamlined Procurement Pipeline
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsManualModalOpen(true)}
                        className="px-6 py-3 bg-slate-900 text-white text-[10px] font-black rounded-xl hover:bg-slate-800 transition-all uppercase tracking-widest shadow-xl shadow-slate-900/10 flex items-center gap-2 group mr-4"
                    >
                        <Mail size={16} className="text-[#F37021] group-hover:scale-110 transition-transform" />
                        New Request
                    </button>

                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2">Auto Agent:</span>
                        <button
                            onClick={() => handleSimulateOrder(true)}
                            className="px-3 py-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-lg hover:bg-emerald-600 transition-colors uppercase tracking-wider shadow-sm"
                        >
                            Receive Order
                        </button>
                        <button
                            onClick={() => handleSimulateOrder(false)}
                            className="px-3 py-1.5 bg-rose-500 text-white text-[9px] font-black rounded-lg hover:bg-rose-600 transition-colors uppercase tracking-wider shadow-sm"
                        >
                            Unregistered Model
                        </button>
                    </div>

                    <div className="flex bg-slate-100/50 p-1 rounded-xl border border-slate-200/50">
                        {['ALL', 'UNREAD', 'READ', 'REJECTED'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-5 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all duration-300 ${filter === f
                                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                                    : 'text-slate-400 hover:text-slate-600'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden p-8 flex gap-8">

                {/* 1. Left Column: Message List */}
                <div className="w-[440px] flex flex-col gap-6">
                    {/* Active Order Email Receipt Protocol */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl relative overflow-hidden group/email transform hover:-translate-y-1 transition-all duration-500">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-[#F37021] opacity-10 blur-[60px] rounded-full -mr-16 -mt-16 group-hover/email:scale-150 transition-transform duration-1000 pointer-events-none" />
                        <div className="relative z-10 space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-[#F37021] border border-white/10 shadow-inner group-hover/email:scale-110 group-hover/email:rotate-3 transition-all duration-500">
                                        <Mail size={22} strokeWidth={2} />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">Order Receipt Channel</h3>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-emerald-400 text-[9px] font-black uppercase tracking-widest">Live Integration</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-3 py-1.5 bg-[#F37021]/10 text-[#F37021] text-[9px] font-black rounded-xl border border-[#F37021]/20 tracking-widest uppercase">
                                    Primary
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-1 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group-hover/email:border-[#F37021]/30 transition-all duration-500">
                                    <div className="flex-1 px-5 py-4">
                                        <span className="text-sm font-black text-slate-100 tracking-tight block truncate">orders@lps-production.com</span>
                                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1 block">Internal System Node</span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText('orders@lps-production.com');
                                            // Optional: Add simple visual feedback if needed
                                        }}
                                        className="w-14 h-14 bg-white/5 text-slate-400 hover:text-white hover:bg-[#F37021] rounded-xl transition-all flex items-center justify-center mr-1 group/copy"
                                        title="Copy to Clipboard"
                                    >
                                        <Copy size={18} className="group-hover/copy:scale-110 transition-transform" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 px-2">
                                    <Zap size={10} className="text-[#F37021]" />
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Auto Schedule Agent: Monitoring Port 8080</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative group shrink-0">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#F37021] transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Search orders, clients or models..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white border border-slate-200/80 focus:border-[#F37021] rounded-2xl py-4 pl-14 pr-6 text-slate-700 font-bold text-[13px] placeholder:text-slate-300 outline-none transition-all shadow-sm"
                        />
                    </div>

                    {/* List Items */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                        {filteredEmails.map(email => (
                            <motion.div
                                layout
                                key={email.id}
                                onClick={() => handleEmailClick(email.id)}
                                className={`
                                    p-6 rounded-[2rem] cursor-pointer transition-all duration-300 border relative group overflow-hidden
                                    ${selectedEmailId === email.id
                                        ? 'bg-white border-[#F37021] shadow-[0_15px_40px_-5px_rgba(243,112,33,0.12)] z-10'
                                        : 'bg-white/40 border-slate-100 hover:border-slate-300 hover:bg-white/80'
                                    }
                                `}
                            >
                                {selectedEmailId === email.id && (
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-[#F37021]" />
                                )}

                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shadow-sm ${selectedEmailId === email.id ? 'bg-orange-50 text-[#F37021]' : 'bg-slate-100 text-slate-400'}`}>
                                            {getInitials(email.sender)}
                                        </div>
                                        <div>
                                            <h3 className={`text-[13px] tracking-tight leading-none mb-1 ${!email.is_read ? 'font-black text-slate-900' : 'font-bold text-slate-500'}`}>
                                                {email.sender}
                                            </h3>
                                            {!email.is_read && (
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                                                    <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest">New Priority</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-tight ${selectedEmailId === email.id ? 'text-[#F37021]' : 'text-slate-300'}`}>
                                        {formatTime(email.received_date)}
                                    </span>
                                </div>

                                <h4 className={`text-[11px] font-black mb-2 transition-colors uppercase tracking-[0.05em] leading-relaxed ${selectedEmailId === email.id ? 'text-slate-800' : 'text-slate-600'}`}>
                                    {email.subject}
                                </h4>
                                <p className="text-[11px] text-slate-400 line-clamp-2 font-bold leading-relaxed">
                                    {email.body}
                                </p>

                                <div className="mt-4 flex items-center gap-2">
                                    <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${email.status === 'PROCESSED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                        email.status === 'REJECTED' ? 'bg-red-50 text-red-600 border-red-100' :
                                            'bg-amber-50 text-amber-600 border-amber-100'
                                        }`}>
                                        {email.status}
                                    </span>
                                    {email.parsed_priority === 'HIGH' && (
                                        <div className="flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100/50">
                                            <Zap size={8} fill="currentColor" className="text-rose-500" />
                                            <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Urgent</span>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* 2. Right Column: Detailed View */}
                <div className="flex-1 bg-white rounded-[3rem] border border-slate-200/60 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden relative group/canvas">
                    {/* Ambient Background Glow */}
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-orange-100/20 blur-[100px] rounded-full pointer-events-none" />

                    {selectedEmail ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 flex flex-col h-full relative z-10"
                        >
                            <div className="flex-1 overflow-y-auto px-16 py-12 custom-scrollbar">
                                <div className="max-w-4xl mx-auto space-y-12">
                                    {/* Sender Profile Section */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-900/10 overflow-hidden relative group/avatar">
                                                <div className="absolute inset-0 bg-gradient-to-tr from-[#F37021] to-orange-400 opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-500" />
                                                <span className="relative z-10 text-lg font-black text-white">{selectedEmail.sender[0].toUpperCase()}</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h2 className="text-lg font-black text-slate-900 tracking-tight leading-none uppercase">{selectedEmail.sender}</h2>
                                                    <Check size={12} className="text-emerald-500" />
                                                </div>
                                                <p className="text-slate-400 font-bold text-[11px] tracking-wide flex items-center gap-2">
                                                    {selectedEmail.sender_email}
                                                    <span className="w-1 h-1 rounded-full bg-slate-200" />
                                                    <span className="text-slate-300">Verified Client</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <button title="Forward" className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-100/50 shadow-sm">
                                                <Share2 size={16} />
                                            </button>
                                            <button title="More Actions" className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-100/50 shadow-sm">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Subject Line */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="px-2.5 py-0.5 bg-slate-900 text-white text-[8px] font-black rounded-full tracking-widest uppercase">Official Request</div>
                                            <div className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em]">{formatTime(selectedEmail.received_date)}</div>
                                        </div>
                                        <h1 className="text-xl font-black text-slate-900 leading-[1.2] tracking-tight uppercase max-w-2xl">
                                            {selectedEmail.subject}
                                        </h1>
                                        <div className="h-0.5 bg-slate-50 rounded-full w-full" />
                                    </div>

                                    {/* Metadata Grid (The Big Specs) */}
                                    <div className="grid grid-cols-3 gap-4">
                                        {[
                                            { label: 'Model Detected', value: selectedEmail.parsed_model, icon: Car, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                                            { label: 'Target Quantity', value: `${selectedEmail.parsed_quantity} Units`, icon: Box, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                                            { label: 'Project Window', value: 'JAN - MAR 2025', icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50' }
                                        ].map((stat, i) => (
                                            <div key={i} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100/80 group/card hover:bg-white hover:border-[#F37021]/30 transition-all duration-500">
                                                <div className={`w-8 h-8 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center mb-3 shadow-sm group-hover/card:scale-110 transition-transform duration-500`}>
                                                    <stat.icon size={16} />
                                                </div>
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-1.5">{stat.label}</span>
                                                <span className="text-[13px] font-black text-slate-800 tracking-tight">{stat.value}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Body Text */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-1.5 bg-orange-50 text-orange-500 rounded-md">
                                                <CheckCircle2 size={14} />
                                            </div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Formal Message Content</span>
                                        </div>
                                        <p className="text-[13px] font-medium text-slate-500 leading-relaxed tracking-tight whitespace-pre-wrap px-4 border-l-2 border-slate-100">
                                            {selectedEmail.body}
                                        </p>
                                    </div>

                                    {/* Auto Reply / BOT Section */}
                                    {selectedEmail.auto_reply && (
                                        <div className={`p-6 rounded-[2rem] border relative overflow-hidden ${selectedEmail.auto_reply.status === 'SUCCESS'
                                            ? 'bg-emerald-50/50 border-emerald-100 shadow-[0_10px_30px_-5px_rgba(16,185,129,0.1)]'
                                            : 'bg-rose-50/50 border-rose-100 shadow-[0_10px_30px_-5px_rgba(244,63,94,0.1)]'
                                            }`}>
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedEmail.auto_reply.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-rose-500'} text-white shadow-lg`}>
                                                    <Zap size={14} fill="white" />
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest block">Auto Schedule Agent</span>
                                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatTime(selectedEmail.auto_reply.sent_date)}</span>
                                                </div>
                                            </div>
                                            <p className={`text-[12px] font-bold leading-relaxed ${selectedEmail.auto_reply.status === 'SUCCESS' ? 'text-emerald-700' : 'text-rose-700'}`}>
                                                {selectedEmail.auto_reply.message}
                                            </p>
                                        </div>
                                    )}

                                    {/* Signature Area */}
                                    <div className="pt-12 flex items-center justify-between border-t border-slate-50">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Procurement Channel</span>
                                            <span className="text-sm font-bold text-slate-900 tracking-tight">CIE Automotive Global Hub</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Truck size={16} className="text-slate-200" />
                                            <span className="text-[9px] font-black text-slate-200 uppercase tracking-widest">Priority Logistics Protocol</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Fixed Action Bar */}
                            <div className="px-12 py-6 border-t border-slate-100 bg-white/80 backdrop-blur-xl flex items-center justify-end gap-4 shrink-0 z-20">
                                <button
                                    onClick={() => setIsRejectModalOpen(true)}
                                    className="px-8 py-4 rounded-xl border border-slate-200 text-slate-500 font-black text-[9px] tracking-widest hover:bg-slate-50 hover:text-rose-600 hover:border-rose-100 transition-all uppercase shadow-sm group/reject"
                                >
                                    Reject & Notify
                                </button>
                                <button
                                    onClick={handleAcceptClick}
                                    className="px-8 py-4 rounded-xl bg-[#F37021] text-white font-black text-[9px] tracking-widest shadow-[0_15px_30px_-10px_rgba(243,112,33,0.3)] hover:shadow-[0_20px_40px_-12px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 transition-all flex items-center gap-3 uppercase active:scale-95 group/accept"
                                >
                                    Authorize & Schedule
                                    <ArrowRight size={14} className="group-hover/accept:translate-x-1.5 transition-transform duration-300" />
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-20 text-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="w-24 h-24 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-center mb-8 shadow-inner"
                            >
                                <Mail size={40} className="text-slate-200" strokeWidth={1.5} />
                            </motion.div>
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">No Order Selected</h3>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed max-w-xs">
                                Review your procurement pipeline from the message list on the left to begin processing.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderInboxPage;