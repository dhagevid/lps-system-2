import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    X,
    User,
    CheckCircle2,
    Briefcase,
    Target,
    Truck,
    Send,
    Zap,
    ChevronDown,
    Mail
} from 'lucide-react';
import { localDB } from '../../../lib/localDatabase';

interface DemandFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: {
        model_name?: string;
        quantity?: number;
        start_date?: string;
        customer?: string;
        requested_date?: string;
    };
    editingDemand?: any;
}

const DemandFormModal: React.FC<DemandFormModalProps> = ({ isOpen, onClose, onSuccess, initialData, editingDemand }) => {
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [models, setModels] = useState<any[]>([]);
    const [managers, setManagers] = useState<any[]>([]);

    // Form State
    const [selectedModel, setSelectedModel] = useState('');
    const [quantity, setQuantity] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [line, setLine] = useState('');
    const [manager, setManager] = useState('');
    const [customer, setCustomer] = useState('');

    useEffect(() => {
        if (isOpen) {
            setShowSuccess(false);
            const loadedModels = localDB.getCarModels();
            setModels(loadedModels);
            const loadedManagers = localDB.getManagers();
            setManagers(loadedManagers);

            if (editingDemand) {
                // Edit Mode pre-fill
                const foundModel = loadedModels.find((m: any) => m.name === editingDemand.model_name);
                if (foundModel) setSelectedModel(String(foundModel.id));
                else setSelectedModel(editingDemand.model_id);

                setQuantity(String(editingDemand.quantity));
                setStartDate(editingDemand.start_date);
                setEndDate(editingDemand.end_date);
                setLine(editingDemand.line || '');
                setManager(editingDemand.manager || '');
                setCustomer(editingDemand.customer || '');
            } else if (initialData) {
                // New from Email flow
                // ... existing pre-fill logic ...
                if (initialData.model_name) {
                    const foundModel = loadedModels.find((m: any) => m.name === initialData.model_name);
                    if (foundModel) setSelectedModel(String(foundModel.id));
                }
                if (initialData.quantity) setQuantity(String(initialData.quantity));

                // Set default dates
                const today = new Date().toISOString().split('T')[0];
                setStartDate(today);
                const end = new Date();
                end.setDate(end.getDate() + 14); // 2 weeks schedule by default
                setEndDate(end.toISOString().split('T')[0]);

                if (initialData.customer) {
                    // Extract name from "Name <email@gmail.com>"
                    const cleanCustomer = initialData.customer.split(' <')[0];
                    setCustomer(cleanCustomer);
                }

                // Default manager
                if (loadedManagers.length > 0) {
                    setManager(loadedManagers[0].name);
                }

                // Default line
                const lines = localDB.getProductionLines();
                if (lines.length > 0) setLine(lines[0]);

            } else {
                resetForm();
                // Set default dates for manual flow
                const today = new Date().toISOString().split('T')[0];
                setStartDate(today);
                const end = new Date();
                end.setDate(end.getDate() + 14);
                setEndDate(end.toISOString().split('T')[0]);
            }
        }
    }, [isOpen, initialData, editingDemand]);

    const resetForm = () => {
        setSelectedModel('');
        setQuantity('');
        setManager('');
        setStartDate('');
        setEndDate('');
        setCustomer('');
        setLine('');
    };

    const handleFinalClose = () => {
        onClose();
        resetForm();
        setShowSuccess(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        setTimeout(() => {
            try {
                const model = models.find(m => String(m.id) === selectedModel) ||
                    (initialData?.model_name ? { name: initialData.model_name, id: 'detected' } :
                        (editingDemand ? { name: editingDemand.model_name, id: editingDemand.model_id } : null));

                if (!model) {
                    setLoading(false);
                    return;
                }

                const demandData = {
                    model_id: String(model.id),
                    model_name: model.name,
                    quantity: Number(quantity),
                    line,
                    manager,
                    start_date: startDate,
                    end_date: endDate || startDate,
                    customer,
                    status: editingDemand ? editingDemand.status : 'PENDING',
                };

                if (editingDemand) {
                    localDB.updateDemand(editingDemand.id, demandData);
                } else {
                    localDB.addDemand(demandData);
                }

                setShowSuccess(true);
                onSuccess();
            } catch (error) {
                console.error('Failed to save demand', error);
            } finally {
                setLoading(false);
            }
        }, 800);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
                        onClick={handleFinalClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4"
                    >
                        <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden font-sans pointer-events-auto flex flex-col max-h-[90vh]">

                            {showSuccess ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-12 flex flex-col items-center text-center space-y-8"
                                >
                                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 shadow-inner">
                                        <CheckCircle2 size={40} strokeWidth={2.5} />
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Production Authorized</h2>
                                        <p className="text-slate-500 font-bold text-sm">Target has been successfully registered in the system.</p>
                                    </div>

                                    {/* Automated Email Reply Preview */}
                                    <div className="w-full bg-slate-50/80 rounded-[2rem] p-8 border border-slate-100 text-left space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-100 text-[#F37021] rounded-xl">
                                                <Mail size={16} />
                                            </div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Automated Approval Reply Sent</span>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-[11px] font-bold">
                                                <span className="text-slate-400 uppercase tracking-widest">Recipient:</span>
                                                <span className="text-indigo-600 font-black">{customer}</span>
                                            </div>
                                            <div className="h-px bg-slate-200/50" />
                                            <div className="space-y-2">
                                                <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                                                    "Dear Customer, we have approved your registration. Your model <span className="text-slate-900 font-black underline decoration-[#F37021] underline-offset-4">{models.find(m => String(m.id) === selectedModel)?.name || 'requested vehicle'}</span> will be ready and handover for you on <span className="text-slate-900 font-black">{new Date(endDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>."
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleFinalClose}
                                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10"
                                    >
                                        OK, CLOSE
                                    </button>
                                </motion.div>
                            ) : (
                                <>
                                    {/* Header Section */}
                                    <div className="p-8 pb-6 flex items-start justify-between bg-white border-b border-slate-50 shrink-0">
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                                                {editingDemand ? 'EDIT PRODUCTION TARGET' : 'REGISTER NEW PRODUCTION'}
                                            </h2>
                                            <p className="text-slate-400 font-bold text-xs mt-1">
                                                {editingDemand ? 'Modify production parameters for this order.' : 'Define production parameters and assign a manager.'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleFinalClose}
                                            className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-all"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-8 pt-6 custom-scrollbar">
                                        <form onSubmit={handleSubmit} className="space-y-6">

                                            {/* 1. DETECTED ORDER DETAILS (Image 2 Style) */}
                                            {initialData && (
                                                <div className="bg-slate-50/50 rounded-[2rem] p-8 border border-slate-100/60 transition-all">
                                                    <div className="flex items-center gap-3 mb-6">
                                                        <div className="bg-indigo-50 text-[#F37021] p-2 rounded-xl">
                                                            <Truck size={16} strokeWidth={3} />
                                                        </div>
                                                        <span className="text-[10px] font-black text-indigo-900/40 tracking-[0.2em] uppercase">Detected Order Details</span>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-4">
                                                        {/* Model Card */}
                                                        <div className="bg-white rounded-2xl p-5 border border-slate-50 shadow-sm">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase block mb-2 tracking-widest">Model</span>
                                                            <span className="text-sm font-black text-slate-800 tracking-tight">{initialData.model_name}</span>
                                                        </div>

                                                        {/* Quantity Card */}
                                                        <div className="bg-white rounded-2xl p-5 border border-slate-50 shadow-sm">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase block mb-2 tracking-widest">Quantity</span>
                                                            <span className="text-sm font-black text-slate-800 tracking-tight">
                                                                {initialData.quantity} Units
                                                            </span>
                                                        </div>

                                                        {/* Customer Card */}
                                                        <div className="bg-white rounded-2xl p-5 border border-slate-50 shadow-sm">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase block mb-2 tracking-widest">Customer</span>
                                                            <span className="text-sm font-black text-slate-800 tracking-tight leading-tight truncate">
                                                                {initialData.customer?.split(' <')[0] || 'Client'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* 2. PRODUCTION SCHEDULE (Image 3 Style) */}
                                            <div className="bg-slate-50/50 rounded-[2rem] p-8 border border-slate-100/60 space-y-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-400">
                                                        <Calendar size={18} />
                                                    </div>
                                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Production Schedule</h3>
                                                </div>

                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Demand From (Start Date)</label>
                                                        <div className="relative group">
                                                            <input
                                                                type="date"
                                                                value={startDate}
                                                                onChange={(e) => setStartDate(e.target.value)}
                                                                className="w-full bg-white border border-slate-100 rounded-xl py-4 px-5 text-slate-700 font-bold text-sm outline-none focus:border-[#F37021] focus:ring-4 focus:ring-orange-500/5 transition-all"
                                                                required
                                                            />
                                                            <Calendar className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={18} />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Scheduled Finish Date</label>
                                                        <div className="relative group">
                                                            <input
                                                                type="date"
                                                                value={endDate}
                                                                onChange={(e) => setEndDate(e.target.value)}
                                                                className="w-full bg-white border border-slate-100 rounded-xl py-4 px-5 text-slate-700 font-bold text-sm outline-none focus:border-[#F37021] focus:ring-4 focus:ring-orange-500/5 transition-all"
                                                                required
                                                            />
                                                            <Calendar className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={18} />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Automated Reply Banner */}
                                                <div className="bg-indigo-50/40 rounded-2xl p-4 flex items-center gap-3 border border-indigo-100/30">
                                                    <Send size={14} className="text-indigo-400" />
                                                    <p className="text-[11px] font-bold text-indigo-900/60">
                                                        Automated reply with these dates will be sent to customer upon acceptance.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* 3. REFINED FORM FIELDS (Image 4 Style) */}
                                            <div className="space-y-6 pt-2">

                                                {/* Model Select (Wide) */}
                                                <div className="relative group">
                                                    <select
                                                        value={selectedModel}
                                                        onChange={(e) => setSelectedModel(e.target.value)}
                                                        className="w-full bg-white border border-slate-100 rounded-2xl py-4 px-6 text-slate-700 font-black text-sm outline-none focus:border-[#F37021] transition-all appearance-none cursor-pointer"
                                                        required
                                                    >
                                                        <option value="">{initialData?.model_name || 'Select a vehicle model'}</option>
                                                        {models.map(m => (
                                                            <option key={m.id} value={m.id}>{m.name}</option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                                                </div>

                                                {/* Line and Quantity */}
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">LINE NAME</label>
                                                        <div className="relative group">
                                                            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-200">
                                                                <Target size={18} />
                                                            </div>
                                                            <select
                                                                value={line}
                                                                onChange={(e) => setLine(e.target.value)}
                                                                className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-14 pr-4 text-slate-700 font-black text-sm outline-none focus:border-[#F37021] transition-all appearance-none cursor-pointer"
                                                                required
                                                            >
                                                                <option value="">Select Line</option>
                                                                {localDB.getProductionLines().map(l => (
                                                                    <option key={l} value={l}>{l.replace('-', ' ')}</option>
                                                                ))}
                                                            </select>
                                                            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">TARGET QUANTITY</label>
                                                        <div className="relative group">
                                                            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-200">
                                                                <CheckCircle2 size={18} />
                                                            </div>
                                                            <input
                                                                type="number"
                                                                value={quantity}
                                                                onChange={(e) => setQuantity(e.target.value)}
                                                                className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-14 pr-4 text-slate-700 font-black text-sm outline-none focus:border-[#F37021] transition-all"
                                                                placeholder="50"
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Production Manager assignment */}
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-2 ml-1">
                                                        <Briefcase size={16} className="text-indigo-400" />
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PRODUCTION MANAGER ASSIGNMENT</label>
                                                    </div>
                                                    <div className="relative group">
                                                        <select
                                                            value={manager}
                                                            onChange={(e) => setManager(e.target.value)}
                                                            className="w-full bg-white border border-slate-100 rounded-2xl py-4 px-6 text-slate-700 font-black text-sm outline-none focus:border-[#F37021] transition-all appearance-none cursor-pointer"
                                                            required
                                                        >
                                                            <option value="">SELECT RESPONSIBLE MANAGER</option>
                                                            {managers.map(m => (
                                                                <option key={m.id} value={m.name}>{m.name.toUpperCase()}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300" />
                                                    </div>
                                                    <p className="text-[10px] italic text-slate-400 ml-1 font-bold">
                                                        * This manager will receive production targets in their dashboard.
                                                    </p>
                                                </div>

                                                {/* Customer */}
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">CUSTOMER</label>
                                                    <div className="relative group">
                                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300">
                                                            <User size={18} />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={customer}
                                                            onChange={(e) => setCustomer(e.target.value)}
                                                            className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-14 pr-4 text-slate-700 font-black text-sm outline-none focus:border-[#F37021] transition-all"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                            </div>
                                        </form>
                                    </div>

                                    {/* Actions Section (Image 4 Style) */}
                                    <div className="p-8 border-t border-slate-50 bg-white flex flex-col gap-4 shrink-0">
                                        <div className="grid grid-cols-2 gap-6">
                                            <button
                                                type="button"
                                                onClick={handleFinalClose}
                                                className="bg-white border border-slate-100 text-slate-400 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:border-slate-300 hover:text-slate-600 transition-all"
                                            >
                                                CANCEL
                                            </button>
                                            <button
                                                onClick={handleSubmit}
                                                disabled={loading}
                                                className="bg-[#F37021] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-orange-500/20 hover:shadow-orange-500/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 overflow-hidden group"
                                            >
                                                {loading ? (
                                                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                                                        <Send size={18} />
                                                    </motion.div>
                                                ) : (
                                                    <>
                                                        <Zap size={18} fill="white" strokeWidth={0} />
                                                        {editingDemand ? 'SAVE CHANGES' : 'AUTHORIZE PRODUCTION'}
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {editingDemand && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (window.confirm('Are you sure you want to delete this demand?')) {
                                                        localDB.deleteDemand(editingDemand.id);
                                                        onSuccess();
                                                        onClose();
                                                    }
                                                }}
                                                className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] hover:text-rose-600 transition-colors mx-auto"
                                            >
                                                Delete Permanent Demand Record
                                            </button>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default DemandFormModal;
