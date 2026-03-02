import { useState, useEffect } from 'react';
import {
    ClipboardCheck,
    Users,
    Activity,
    Search,
    Filter,
    AlertCircle,
    MoreHorizontal,
    ShieldCheck
} from 'lucide-react';
import { getPendingVerifications, verifyProductionNode } from '../api';
import { cn } from '../../../lib/utils';

const KPICard = ({ title, value, icon: Icon, color }: { title: string, value: any, icon: any, color: string }) => (
    <div className="card-industrial flex items-center gap-8">
        <div className={cn("w-20 h-20 rounded-[1.5rem] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110", color)}>
            <Icon size={40} strokeWidth={1.5} />
        </div>
        <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">{title}</p>
            <p className="text-5xl font-black text-slate-900 tracking-tighter leading-none">{value}</p>
        </div>
    </div>
);

const SupervisorDashboardPage = () => {
    const [loading, setLoading] = useState(true);
    const [verifications, setVerifications] = useState<any[]>([]);

    useEffect(() => {
        const load = async () => {
            const data = await getPendingVerifications();
            setVerifications(data);
            setLoading(false);
        };
        load();
    }, []);

    const handleVerify = async (id: string) => {
        await verifyProductionNode(id);
        setVerifications(prev => prev.filter(v => v.id !== id));
        alert('Node verified and synced to master database.');
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-black uppercase tracking-[0.4em] animate-pulse">Initializing Supervisor Control...</div>;

    return (
        <div className="p-10 space-y-12 bg-slate-50/50 min-h-screen">
            {/* Header */}
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-3">Line Verification</h1>
                    <p className="text-slate-500 font-bold tracking-tight text-xl">Shift-level audit, operator oversight, and bottleneck analysis</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-6 py-3 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 shadow-sm">
                        <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Line A - ACTIVE</span>
                    </div>
                </div>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <KPICard title="Audit Required" value={verifications.length} icon={ClipboardCheck} color="bg-orange-50 text-primary border border-orange-100" />
                <KPICard title="Deployment" value="12 Nodes" icon={Users} color="bg-blue-50 text-primary border border-blue-100" />
                <KPICard title="Line Yield %" value="98.2" icon={Activity} color="bg-emerald-50 text-emerald-600 border border-emerald-100" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                {/* Main: Verifications */}
                <div className="xl:col-span-2 space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Pending Verifications</h2>
                    </div>

                    <div className="card-industrial p-0 overflow-hidden">
                        <div className="p-8 bg-slate-50/50 border-b border-slate-100 flex gap-6">
                            <div className="relative flex-1">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search VIN or Sequence..."
                                    className="w-full pl-16 pr-6 py-4 bg-white border border-slate-200 rounded-[1.5rem] text-base font-bold outline-none focus:ring-8 focus:ring-orange-500/5 placeholder:text-slate-300 transition-all"
                                />
                            </div>
                            <button className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-primary transition-all shadow-sm">
                                <Filter size={24} />
                            </button>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {verifications.map((item) => (
                                <div key={item.id} className="p-10 flex items-center justify-between group hover:bg-slate-50 transition-all duration-300">
                                    <div className="flex items-start gap-8">
                                        <div className="w-16 h-16 rounded-[1.5rem] bg-orange-50 text-primary border border-orange-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                                            <AlertCircle size={32} strokeWidth={1.5} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-4 mb-2">
                                                <span className="text-2xl font-black text-slate-900 tracking-tighter">{item.id}</span>
                                                <span className={cn(
                                                    "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                                                    item.status === 'Pending' ? 'bg-orange-50 text-primary border-orange-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                                )}>
                                                    {item.status}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-6 text-xs font-bold text-slate-400">
                                                <span className="uppercase tracking-widest">{item.model}</span>
                                                <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                                                <span className="text-slate-900 font-black uppercase tracking-tight">{item.variant}</span>
                                                <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                                                <span className="text-primary font-black uppercase tracking-widest">DEO: {item.deo}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right mr-6">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Logged At</p>
                                            <p className="text-lg font-black text-slate-900 tracking-tight">{item.time}</p>
                                        </div>
                                        <button
                                            onClick={() => handleVerify(item.id)}
                                            className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary shadow-xl shadow-slate-200 transition-all active:scale-95 flex items-center gap-3"
                                        >
                                            <ShieldCheck size={18} strokeWidth={3} />
                                            Verify
                                        </button>
                                        <button className="p-3 text-slate-300 hover:text-slate-900 transition-all">
                                            <MoreHorizontal size={24} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar: Shift Context */}
                <div className="space-y-10">
                    <section className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
                        <div className="absolute -top-24 -right-24 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
                        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-12">Shift Summary</h2>
                        <div className="space-y-10 relative z-10">
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Plan Completion</p>
                                <div className="flex items-end gap-4 mb-4">
                                    <span className="text-6xl font-black tracking-tighter">72%</span>
                                    <span className="text-xl font-black text-emerald-400 mb-2 italic">+4%</span>
                                </div>
                                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(243,112,33,0.5)]" style={{ width: '72%' }} />
                                </div>
                            </div>
                            <div className="pt-10 border-t border-white/5">
                                <button className="w-full py-5 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-xl shadow-white/5">
                                    Finalize Shift Report
                                </button>
                            </div>
                        </div>
                    </section>

                    <section className="card-industrial p-12">
                        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10">Operator Status</h2>
                        <div className="space-y-8">
                            {[
                                { name: 'Vikram M', role: 'Sub-Assy 1', status: 'Active' },
                                { name: 'Rahul D', role: 'Line Control', status: 'Active' },
                                { name: 'Sachin T', role: 'Logistics', status: 'Break' }
                            ].map((op, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-6">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-slate-400 text-sm group-hover:bg-white group-hover:shadow-md transition-all">
                                            {op.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-base font-black text-slate-900">{op.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{op.role}</p>
                                        </div>
                                    </div>
                                    <div className={cn(
                                        "w-3.5 h-3.5 rounded-full shadow-sm",
                                        op.status === 'Active' ? 'bg-emerald-500 shadow-emerald-200 animate-pulse' : 'bg-slate-200'
                                    )} />
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default SupervisorDashboardPage;
