import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Car,
    Search,
    User,
    Calendar,
    Loader2,
    ChevronRight,
    Info,
    Edit2
} from 'lucide-react';
import { localDB } from '../../lib/localDatabase';
import DemandFormModal from '../admin/demand/DemandFormModal';

// Type Definitions
interface Demand {
    id: number;
    formatted_id?: string;
    model_id: string;
    model_name: string;
    quantity: number;
    start_date: string;
    end_date: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    line?: string;
    manager?: string;
    customer?: string;
    createdAt: string;
}


// Sub-component: Grid Card (For Planning/Ready)
const DemandGridCard = ({ demand }: { demand: Demand }) => {
    const navigate = useNavigate();
    const isReady = demand.status === 'COMPLETED';
    const isInPlanning = demand.status === 'IN_PROGRESS';

    // Formatting for Schedule (e.g., April 2025)
    const date = new Date(demand.start_date);
    const schedule = date.toLocaleString('default', { month: 'long', year: 'numeric' }).toUpperCase();

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`
                rounded-[2rem] p-6 shadow-sm border transition-all relative overflow-hidden group h-full flex flex-col backdrop-blur-sm
                ${isReady
                    ? 'bg-emerald-50/40 border-emerald-100/60 hover:border-emerald-300/50 shadow-[0_8px_30px_rgb(16,185,129,0.05)]'
                    : isInPlanning
                        ? 'bg-amber-50/40 border-amber-100/60 hover:border-amber-300/50 shadow-[0_8px_30px_rgb(251,191,36,0.05)]'
                        : 'bg-white border-slate-100'}
            `}
        >
            {/* Top accent bar */}
            <div className={`absolute top-0 left-0 w-full h-1 ${isReady ? 'bg-emerald-500' : isInPlanning ? 'bg-amber-400' : 'bg-indigo-500'}`} />

            {/* Header: Icon, Name and Badge */}
            <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className={`
                        w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 duration-500 
                        ${isReady
                            ? 'bg-white/90 text-emerald-600 shadow-sm'
                            : isInPlanning
                                ? 'bg-white/90 text-amber-600 shadow-sm'
                                : 'bg-orange-50 text-[#F37021]'}
                    `}>
                        <Car size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">
                            {demand.model_name}
                        </h3>
                        <span className={`text-[10px] font-black text-slate-400 px-2 py-0.5 rounded-md mt-2 inline-block ${isReady ? 'bg-white/60' : 'bg-slate-50/80'}`}>
                            {demand.formatted_id || `DEM-${demand.id}`}
                        </span>
                    </div>
                </div>
                <div className={`
                    px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border
                    ${isReady
                        ? 'bg-white text-emerald-600 border-emerald-100 shadow-sm'
                        : isInPlanning
                            ? 'bg-white text-orange-600 border-orange-100 shadow-sm'
                            : 'bg-indigo-50 text-indigo-600 border-indigo-100'}
                `}>
                    {isReady ? 'APPROVED' : isInPlanning ? 'IN PLANNING' : 'IN PROGRESS'}
                </div>
            </div>

            {/* Details Box */}
            <div className={`rounded-3xl p-5 grid grid-cols-2 gap-4 mb-8 ${isReady ? 'bg-white/60' : isInPlanning ? 'bg-white/60' : 'bg-slate-50/50'}`}>
                <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        <Loader2 size={10} className={isReady ? 'text-emerald-500' : isInPlanning ? 'text-amber-500' : 'text-indigo-400'} />
                        LINE NAME
                    </div>
                    <div className="text-base font-black text-slate-700">{demand.line || 'T4-LINE'}</div>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        <Calendar size={10} className={isReady ? 'text-emerald-500' : isInPlanning ? 'text-amber-500' : 'text-indigo-400'} />
                        SCHEDULE
                    </div>
                    <div className="text-base font-black text-slate-700">{schedule}</div>
                </div>
            </div>

            {/* Footer: Quantity and Action */}
            <div className="mt-auto flex items-end justify-between">
                <div>
                    <span className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">TARGET QUANTITY</span>
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-900 tracking-tighter">{demand.quantity.toLocaleString()}</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase">UNITS TO PRODUCE</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => navigate(`/manager/planning/${demand.id}`)}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-400 hover:text-[#F37021] hover:border-orange-200 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center gap-1.5"
                        title="View Details"
                    >
                        <Info size={14} />
                        <span>Details</span>
                    </button>
                    <button
                        onClick={() => {
                            if (isInPlanning || isReady) {
                                navigate(`/manager/planning/${demand.id}`);
                            }
                        }}
                        className={`
                        rounded-2xl px-5 py-3.5 flex items-center gap-2 group/btn transition-all
                        ${isReady
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-500/20'
                                : isInPlanning
                                    ? 'bg-[#F37021] text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20'
                                    : 'bg-slate-900 text-white hover:bg-[#F37021]'}
                    `}>
                        <span className="text-[10px] font-black uppercase tracking-widest">{isReady ? 'VIEW RECORD' : 'OPEN PLAN'}</span>
                        <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

// Sub-component: List Row (For New Requests)
const DemandListRow = ({ demand, onEdit }: { demand: Demand, onEdit: (demand: Demand) => void }) => {
    const navigate = useNavigate();
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-[1.5rem] p-5 shadow-[0_2px_20px_-5px_rgba(0,0,0,0.05)] border border-slate-100 hover:border-[#F37021]/30 transition-all group relative overflow-hidden md:grid md:grid-cols-12 md:gap-4 md:items-center"
        >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-100 group-hover:bg-[#F37021] transition-colors" />

            {/* Demand Details */}
            <div className="col-span-4 pl-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-[#F37021] shadow-sm group-hover:scale-110 transition-transform duration-500">
                        <Car size={24} />
                    </div>
                    <div>
                        <h3 className="text-base font-black text-slate-800 tracking-tight mb-0.5">{demand.model_name}</h3>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-500">{demand.formatted_id || `DEM-${demand.id}`}</span>
                            <span>•</span>
                            <span>{demand.line || 'Line 1'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Status */}
            <div className="col-span-3">
                <div className="flex flex-col items-center justify-center gap-1">
                    <span className={`
                        px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm
                        ${demand.status === 'PENDING' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            demand.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                demand.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                    'bg-slate-50 text-slate-600 border-slate-200'}
                    `}>
                        {demand.status.replace('_', ' ')}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                        <User size={10} /> {demand.manager || 'Supervisor'}
                    </span>
                </div>
            </div>

            {/* Target */}
            <div className="col-span-2 text-right">
                <div className="flex flex-col items-end">
                    <span className="text-xl font-black text-slate-800 tracking-tight">{demand.quantity.toLocaleString()}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Target Units</span>
                </div>
            </div>

            <div className="col-span-3 flex justify-end gap-2 pr-2">
                <button
                    onClick={() => navigate(`/manager/planning/${demand.id}`)}
                    className="px-4 py-2 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl text-[10px] font-black uppercase tracking-widest border border-transparent hover:border-blue-100 transition-all flex items-center gap-1.5"
                    title="View Details"
                >
                    <Info size={14} />
                    <span>Details</span>
                </button>
                <button
                    onClick={() => onEdit(demand)}
                    className="p-2 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                    title="Edit Demand"
                >
                    <Edit2 size={16} />
                </button>
            </div>
        </motion.div>
    );
};

const ManagerDemandPage = () => {
    // Data State
    const [demands, setDemands] = useState<Demand[]>([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });

    // UI State
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('ALL');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDemand, setEditingDemand] = useState<Demand | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const allDemands = localDB.getDemands();

        // Presentation Dummy Data: Always ensure at least one READY card exists
        const dummyReady: Demand = {
            id: 999,
            formatted_id: 'DEM-READY-777',
            model_id: '1',
            model_name: 'THAR ROXX',
            quantity: 1200,
            start_date: '2025-01-01',
            end_date: '2025-01-31',
            status: 'COMPLETED',
            line: 'T4-LINE',
            manager: 'Suresh Raina',
            customer: 'Presentation Demo',
            createdAt: new Date().toISOString()
        };

        const finalDemands = [...allDemands];
        if (!finalDemands.find(d => d.status === 'COMPLETED')) {
            finalDemands.push(dummyReady);
        }

        setDemands(finalDemands.sort((a: Demand, b: Demand = { createdAt: '' } as any) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()));
        calculateStats(finalDemands);
    };

    const calculateStats = (data: Demand[]) => {
        const stats = {
            total: data.length,
            pending: data.filter(d => d.status === 'PENDING').length,
            inProgress: data.filter(d => d.status === 'IN_PROGRESS').length,
            completed: data.filter(d => d.status === 'COMPLETED').length,
        };
        setStats(stats);
    };

    const handleEdit = (demand: Demand) => {
        setEditingDemand(demand);
        setIsModalOpen(true);
    };

    // Filter Logic
    const filteredDemands = demands.filter(demand => {
        const matchesSearch =
            demand.model_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            demand.manager?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            demand.formatted_id?.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesTab = true;
        if (activeTab === 'NEW REQUESTS') {
            matchesTab = demand.status === 'PENDING';
        } else if (activeTab === 'IN PLANNING') {
            matchesTab = demand.status === 'IN_PROGRESS';
        } else if (activeTab === 'READY') {
            matchesTab = demand.status === 'COMPLETED';
        }

        return matchesSearch && matchesTab;
    });

    const isListView = activeTab === 'NEW REQUESTS' || activeTab === 'ALL';

    return (
        <div className="max-w-[1800px] mx-auto min-h-screen font-sans bg-slate-50/50">
            {/* Sticky Header Container */}
            <div className="sticky top-0 z-30 bg-slate-50/95 backdrop-blur-xl border-b border-slate-200/60 shadow-sm transition-all">
                <div className="px-8 pt-5 pb-3 space-y-4">
                    {/* Header Section with Stats */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-[#F37021] flex items-center justify-center text-white shadow-lg shadow-orange-500/10 mt-0.5">
                                <Car size={22} strokeWidth={2.5} />
                            </div>
                            <div className="space-y-0.5">
                                <h1 className="text-xl font-black text-slate-800 tracking-tight">
                                    NEW DEMAND CAR MODEL
                                </h1>
                                <p className="text-[11px] font-bold text-slate-400 max-w-lg leading-relaxed">
                                    Review and coordinate production designs for vehicle models assigned by Administration.
                                </p>
                            </div>
                        </div>

                        {/* Stats Box */}
                        <div className="flex bg-white rounded-2xl border border-slate-200/50 p-1 shadow-sm h-fit overflow-hidden">
                            <div className="px-5 py-1.5 text-center border-r border-slate-100 min-w-[70px]">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">TOTAL</span>
                                <span className="block text-xl font-black text-slate-800 leading-none tracking-tight">{stats.total}</span>
                            </div>
                            <div className="px-5 py-1.5 text-center border-r border-slate-100 min-w-[70px]">
                                <span className="block text-[8px] font-bold text-orange-500 uppercase tracking-wider mb-0.5">PENDING</span>
                                <span className="block text-xl font-black text-orange-500 leading-none tracking-tight">{stats.pending}</span>
                            </div>
                            <div className="px-5 py-1.5 text-center border-r border-slate-100 min-w-[70px]">
                                <span className="block text-[8px] font-bold text-blue-500 uppercase tracking-wider mb-0.5">IN PROGRESS</span>
                                <span className="block text-xl font-black text-blue-500 leading-none tracking-tight">{stats.inProgress}</span>
                            </div>
                            <div className="px-5 py-1.5 text-center min-w-[70px]">
                                <span className="block text-[8px] font-bold text-emerald-500 uppercase tracking-wider mb-0.5">COMPLETED</span>
                                <span className="block text-xl font-black text-emerald-500 leading-none tracking-tight">{stats.completed}</span>
                            </div>
                        </div>
                    </div>

                    {/* Controls Section */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4">
                        {/* Tabs */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
                            {['ALL', 'NEW REQUESTS', 'IN PLANNING', 'READY'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`
                                        text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap px-6 py-2.5 rounded-full
                                        ${activeTab === tab
                                            ? 'bg-[#F37021] text-white shadow-lg shadow-orange-500/20'
                                            : 'text-slate-400 hover:text-slate-600 hover:bg-white'}
                                    `}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <div className="relative group w-full md:w-96">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#F37021] transition-colors" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search models, lines or targets..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white border border-slate-200 focus:border-[#F37021] rounded-full py-2.5 pl-14 pr-6 text-slate-600 font-bold text-xs tracking-wide placeholder:text-slate-300 outline-none transition-all shadow-sm"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* List Header (Only for List View) */}
                {isListView && (
                    <div className="hidden md:grid grid-cols-12 gap-4 px-8 pb-2 text-[9px] font-black text-slate-400 uppercase tracking-widest pt-3 border-t border-slate-100/50">
                        <div className="col-span-4">Demand Details</div>
                        <div className="col-span-3 text-center">Production Status</div>
                        <div className="col-span-2 text-right">Target</div>
                        <div className="col-span-3 text-right">Actions</div>
                    </div>
                )}
            </div>

            {/* Content Area */}
            <div className={`px-8 py-6 ${isListView ? 'space-y-2.5' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'} pb-24`}>
                <AnimatePresence mode="popLayout">
                    {filteredDemands.map((demand) => (
                        isListView ? (
                            <DemandListRow
                                key={demand.id}
                                demand={demand}
                                onEdit={handleEdit}
                            />
                        ) : (
                            <DemandGridCard
                                key={demand.id}
                                demand={demand}
                            />
                        )
                    ))}
                </AnimatePresence>
            </div>


            <DemandFormModal
                isOpen={isModalOpen}
                editingDemand={editingDemand}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingDemand(null);
                }}
                onSuccess={() => {
                    loadData();
                    setIsModalOpen(false);
                    setEditingDemand(null);
                }}
            />
        </div>
    );
};

export default ManagerDemandPage;
