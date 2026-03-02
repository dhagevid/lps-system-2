import { useState, useEffect } from 'react';
import {
    Clock,
    AlertCircle,
    CheckCircle2,
    Plus,
    Minus,
    Zap,
    History,
    TrendingUp,
    Activity
} from 'lucide-react';
import { getOperatorContext, submitHourlyLog } from '../api';
import { cn } from '../../../lib/utils';
import { getUser } from '../../../lib/storage';

const OperatorDashboardPage = () => {
    const user = getUser();
    const [loading, setLoading] = useState(true);
    const [context, setContext] = useState<any>(null);
    const [actualCount, setActualCount] = useState(0);
    const [planCount] = useState(5); // Mock plan for the hour
    const [remarks, setRemarks] = useState('');
    const [recentLogs, setRecentLogs] = useState<any[]>([]);

    useEffect(() => {
        const load = async () => {
            const ctx = await getOperatorContext();
            setContext(ctx);
            setRecentLogs([
                { hour: '08:00', plan: 5, actual: 5, status: 'Success' },
                { hour: '09:00', plan: 5, actual: 4, status: 'Shortage' },
            ]);
            setLoading(false);
        };
        load();
    }, []);

    const handleSubmit = async () => {
        await submitHourlyLog({
            shop_id: user?.shop || 'DEFAULT',
            hour_slot: context?.current_hour,
            actual: actualCount,
            plan: planCount,
            remarks
        });
        // Reset or show success
        alert('Production Node Logged');
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-black uppercase tracking-[0.4em] animate-pulse">Initializing DEO Console...</div>;

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50/50 overflow-hidden">
            {/* Left: Input Console */}
            <div className="flex-1 p-10 lg:p-14 overflow-y-auto">
                <header className="mb-14">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-primary rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-orange-200">
                            <Zap size={24} />
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">DEO Entry</h1>
                    </div>
                    <p className="text-slate-500 font-bold tracking-tight text-xl">Hourly Production Log — {user?.shop || 'General Shop'}</p>
                </header>

                <div className="max-w-3xl mx-auto space-y-10">
                    {/* Time Slot Node */}
                    <div className="card-industrial relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-44 h-44 bg-orange-50/50 rounded-full -mr-20 -mt-20 transition-transform group-hover:scale-110" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-4 text-primary mb-12">
                                <Clock size={32} strokeWidth={3} />
                                <span className="text-3xl font-black tracking-tighter uppercase">{context?.current_hour} - {(parseInt(context?.current_hour) + 1)}:00 SLOT</span>
                            </div>

                            <div className="grid grid-cols-2 gap-16">
                                {/* Plan Display */}
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Target Plan</p>
                                    <div className="text-7xl font-black text-slate-200 tracking-tighter leading-none">{planCount}</div>
                                </div>

                                {/* Actual Input */}
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em]">Actual Output</p>
                                    <div className="flex items-center gap-8">
                                        <button
                                            onClick={() => setActualCount(Math.max(0, actualCount - 1))}
                                            className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-primary hover:bg-white hover:shadow-xl transition-all active:scale-95"
                                        >
                                            <Minus size={32} strokeWidth={3} />
                                        </button>
                                        <span className="text-8xl font-black text-slate-900 tracking-tighter w-24 text-center leading-none">{actualCount}</span>
                                        <button
                                            onClick={() => setActualCount(actualCount + 1)}
                                            className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-95"
                                        >
                                            <Plus size={32} strokeWidth={3} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-14 space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Process Remarks / Anomalies</label>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Enter any line stoppages or quality alerts..."
                                    className="w-full bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8 text-base font-bold placeholder:text-slate-300 focus:outline-none focus:ring-8 focus:ring-orange-500/5 focus:bg-white transition-all shadow-inner h-40"
                                />
                            </div>

                            <button
                                onClick={handleSubmit}
                                className="w-full bg-slate-900 text-white mt-12 py-6 rounded-[2rem] font-black text-base uppercase tracking-widest shadow-2xl shadow-slate-300 hover:bg-primary transition-all duration-300 flex items-center justify-center gap-4 group active:scale-[0.98]"
                            >
                                <CheckCircle2 size={24} className="group-hover:scale-110 transition-transform" strokeWidth={3} />
                                Synchronize Log Node
                            </button>
                        </div>
                    </div>

                    {/* Quick Tools */}
                    <div className="grid grid-cols-2 gap-6">
                        <button className="flex items-center justify-center gap-4 p-8 bg-white border border-slate-200 rounded-[2.5rem] text-slate-500 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all group">
                            <AlertCircle size={20} className="text-rose-500 group-hover:scale-110 transition-transform" />
                            Report Stoppage
                        </button>
                        <button className="flex items-center justify-center gap-4 p-8 bg-white border border-slate-200 rounded-[2.5rem] text-slate-500 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-orange-50 hover:text-primary hover:border-orange-100 transition-all group">
                            <TrendingUp size={20} className="text-primary group-hover:scale-110 transition-transform" />
                            View My KPI
                        </button>
                    </div>
                </div>
            </div>

            {/* Right: Monitoring Sidebar */}
            <div className="w-full lg:w-[450px] bg-white border-l border-slate-200 p-10 lg:p-14 shrink-0 shadow-[-30px_0_60px_rgba(0,0,0,0.02)] relative z-10 overflow-y-auto">
                <div className="space-y-14">
                    <section>
                        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10">Production Status</h2>
                        <div className="space-y-8">
                            <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 relative overflow-hidden group shadow-lg shadow-emerald-100/20">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-2">Shift Adherence</p>
                                <p className="text-5xl font-black text-emerald-700 tracking-tighter">94% <span className="text-lg font-black text-emerald-500 ml-2">GOOD</span></p>
                                <Activity className="absolute bottom-4 right-4 text-emerald-100/50 group-hover:scale-125 transition-transform duration-500" size={64} />
                            </div>
                            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 shadow-inner">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Remaining Target</p>
                                <p className="text-5xl font-black text-slate-900 tracking-tighter">{context?.daily_target - context?.actual_so_far} <span className="text-lg font-black text-slate-300 ml-2 uppercase tracking-widest">Units</span></p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Hourly History</h2>
                            <History size={16} className="text-slate-300" />
                        </div>
                        <div className="space-y-3">
                            {recentLogs.map((log, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-transparent hover:border-slate-100 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="text-xs font-black text-slate-900">{log.hour}</div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">OUTPUT</p>
                                            <p className="text-sm font-black text-slate-900">{log.actual} / {log.plan}</p>
                                        </div>
                                    </div>
                                    <span className={cn(
                                        "text-[9px] font-black uppercase px-2 py-1 rounded-lg border",
                                        log.status === 'Success' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-rose-600 bg-rose-50 border-rose-100'
                                    )}>
                                        {log.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Line Announcements</h2>
                        <div className="space-y-4">
                            <div className="flex gap-4 p-4 border-l-2 border-primary bg-orange-50/30 rounded-r-2xl">
                                <AlertCircle size={18} className="text-primary shrink-0 mt-0.5" />
                                <p className="text-xs font-bold text-slate-600 leading-relaxed">
                                    <span className="font-black text-slate-900 uppercase tracking-tight block mb-1">Tooling Update</span>
                                    New torque settings for sub-assy 4 active in next shift.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default OperatorDashboardPage;
