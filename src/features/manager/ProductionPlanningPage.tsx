import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Plus,
    Trash2,
    Layers,
    Car,
    Download,
    ArrowLeft,
    Box,
} from 'lucide-react';
import { localDB } from '../../lib/localDatabase';
import curveData from '../../lib/curveData.json';

// Simulated Backend Service
const fetchBOMForModel = async (modelName: string): Promise<any[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // For now, we return the curveData ONLY for CURVV as that's the only real data provided.
    if (modelName.toUpperCase() === 'CURVV') {
        return curveData;
    }

    // Return empty for other models to avoid showing incorrect data
    return [];
};

const ProductionPlanningPage = () => {
    const { demandId } = useParams<{ demandId: string }>();
    const navigate = useNavigate();
    const [demand, setDemand] = useState<any>(null);
    const [requirements, setRequirements] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Dynamic Columns State - MATCHING USER MOCKUP
    const [columns, setColumns] = useState([
        { id: 'parent_part', label: 'PART NUMBER', width: '200px' },
        { id: 'child_part', label: 'SAP PART NUMBER', width: '220px' },
        { id: 'description', label: 'PART DESCRIPTION', width: '300px' },
        { id: 'attribute_0', label: 'ATTRIBUTE 0', width: '150px' },
        { id: 'attribute_1', label: 'ATTRIBUTE 1', width: '150px' },
        { id: 'required_qty', label: 'REQUIREMENT FOR 100 UNITS', width: '200px', align: 'right' }
    ]);

    const [isAddingColumn, setIsAddingColumn] = useState(false);
    const [newColumnName, setNewColumnName] = useState('');
    const [editingColumnId, setEditingColumnId] = useState<string | null>(null);

    useEffect(() => {
        const loadData = async () => {
            if (!demandId) return;

            setIsLoading(true);
            try {
                // 1. Fetch Demand Details
                const allDemands = localDB.getDemands();
                const foundDemand = allDemands.find((d: any) => d.id === Number(demandId));

                if (foundDemand) {
                    setDemand(foundDemand);

                    // Update dynamic columns based on demand quantity
                    setColumns(prev => prev.map(col =>
                        col.id === 'required_qty'
                            ? { ...col, label: `REQUIREMENT FOR ${foundDemand.quantity} UNITS` }
                            : col
                    ));

                    // 2. Fetch BOM for this specific model (Simulated Backend)
                    const bomData = await fetchBOMForModel(foundDemand.model_name);

                    // 3. Calculate Requirements
                    calculateRequirements(foundDemand.quantity, bomData);
                }
            } catch (error) {
                console.error("Failed to load production plan", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [demandId]);

    const calculateRequirements = (quantity: number, bomData: any[]) => {
        const calculated = bomData.map((item, index) => ({
            id: index + 1, // Start from 1 for Master Index
            ...item,
            required_qty: quantity,
            attribute_0: '', // Initialize empty attributes
            attribute_1: ''
        }));
        setRequirements(calculated);
    };

    const handleCellEdit = (rowId: number, colId: string, value: string) => {
        setRequirements(prev => prev.map(req => {
            if (req.id === rowId) {
                return { ...req, [colId]: value };
            }
            return req;
        }));
    };

    const addRow = () => {
        const newRow: any = { id: Date.now() }; // Temporary ID for new rows
        columns.forEach(col => newRow[col.id] = '');
        setRequirements([...requirements, newRow]);
    };

    const addColumn = () => {
        if (!newColumnName.trim()) return;
        const colId = newColumnName.toLowerCase().replace(/\s+/g, '_');

        // Find index of 'required_qty' to insert before it
        const insertIndex = columns.findIndex(c => c.id === 'required_qty');

        if (insertIndex !== -1) {
            const newColumns = [...columns];
            newColumns.splice(insertIndex, 0, { id: colId, label: newColumnName.toUpperCase(), width: '150px' });
            setColumns(newColumns);
        } else {
            setColumns([...columns, { id: colId, label: newColumnName.toUpperCase(), width: '150px' }]);
        }

        setNewColumnName('');
        setIsAddingColumn(false);

        // Populate new column in rows
        setRequirements(prev => prev.map(req => ({ ...req, [colId]: '' })));
    };

    const deleteRow = (id: number) => {
        if (window.confirm('Are you sure you want to delete this row?')) {
            setRequirements(prev => prev.filter(req => req.id !== id));
        }
    };

    const deleteColumn = (colId: string) => {
        // Prevent deleting core columns to maintain data integrity
        const coreColumns = ['parent_part', 'child_part', 'description', 'required_qty'];
        if (coreColumns.includes(colId)) {
            alert('Cannot delete core system columns.');
            return;
        }

        if (window.confirm(`Delete column "${columns.find(c => c.id === colId)?.label}"?`)) {
            setColumns(prev => prev.filter(c => c.id !== colId));
        }
    };

    const handleHeaderEdit = (colId: string, newLabel: string) => {
        setColumns(prev => prev.map(col =>
            col.id === colId ? { ...col, label: newLabel.toUpperCase() } : col
        ));
    };

    const saveChanges = () => {
        // Placeholder for saving data
        alert('Changes saved successfully (Simulation)');
    };

    const filteredRequirements = requirements.filter(req =>
        Object.values(req).some(val =>
            String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (isLoading || !demand) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col gap-4">
                <div className="animate-spin text-[#F37021]">
                    <Layers size={40} />
                </div>
                <p className="font-black text-slate-300 text-xs tracking-widest uppercase animate-pulse">Fetching BOM Data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 font-sans w-full max-w-full overflow-x-hidden">
            {/* Unified Production Planning Header - Ultra Compact & Dynamic */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] p-5 mb-5 relative overflow-hidden group">
                {/* Subtle Ghost Background Icon - Minimalist */}
                <div className="absolute top-1/2 right-4 -translate-y-1/2 opacity-[0.015] pointer-events-none group-hover:opacity-[0.03] transition-opacity duration-1000">
                    <Car size={150} strokeWidth={0.5} />
                </div>

                <div className="relative z-10">
                    {/* Top Row: Navigation, Title & Primary Action */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="w-7 h-7 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all shadow-sm"
                                >
                                    <ArrowLeft size={12} />
                                </button>
                                <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2 uppercase">
                                    PRODUCTION REQUIREMENT PLAN
                                    <span className="px-2 py-0.5 bg-orange-50 text-[#F37021] text-[8px] font-black rounded-md border border-orange-100/30 tracking-[0.02em]">
                                        AUTOMATED
                                    </span>
                                </h1>
                            </div>
                            <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.1em] flex items-center gap-2 pl-10">
                                BREAKDOWN FOR <span className="text-[#F37021]">{demand.model_name}</span>
                                <span className="text-slate-200 mx-1">•</span>
                                ORDER: <span className="text-slate-600 font-extrabold">{demand.formatted_id || `DEM-${demand.id.toString().padStart(3, '0')}`}</span>
                            </p>
                        </div>

                        <button className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl font-black text-[9px] uppercase tracking-[0.1em] hover:bg-black hover:shadow-lg transition-all active:scale-[0.98]">
                            PROCEED TO MANIFEST
                        </button>
                    </div>

                    {/* Middle Row: The 3 Summary Cards - Ultra Condensed */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                        {/* 1. Target Production */}
                        <div className="bg-slate-50/20 rounded-xl border border-slate-100 p-3.5 flex flex-col relative overflow-hidden group/card hover:bg-white transition-all">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Target Production</span>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-slate-900 tracking-tighter">{demand.quantity}</span>
                                <span className="text-[9px] font-black text-slate-400 uppercase">Vehicles</span>
                            </div>
                            <div className="absolute top-3.5 right-4 text-indigo-500/20">
                                <Box size={14} />
                            </div>
                        </div>

                        {/* 2. Total Parts */}
                        <div className="bg-slate-50/20 rounded-xl border border-slate-100 p-3.5 flex flex-col relative overflow-hidden group/card hover:bg-white transition-all">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Total Unique Parts</span>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-slate-900 tracking-tighter">{requirements.length}</span>
                                <span className="text-[9px] font-black text-slate-400 uppercase">Components</span>
                            </div>
                            <div className="absolute top-3.5 right-4 text-emerald-500/20">
                                <Layers size={14} />
                            </div>
                        </div>

                        {/* 3. Total Material Units */}
                        <div className="bg-slate-50/20 rounded-xl border border-slate-100 p-3.5 flex flex-col relative overflow-hidden group/card hover:bg-white transition-all">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Total Requirements</span>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-[#F37021] tracking-tighter">
                                    {requirements.reduce((sum, req) => {
                                        const val = String(req.required_qty).replace(/,/g, '');
                                        return sum + (parseFloat(val) || 0);
                                    }, 0).toLocaleString()}
                                </span>
                                <span className="text-[9px] font-black text-slate-400 uppercase">Units</span>
                            </div>
                            <div className="absolute top-3.5 right-4 text-orange-500/20">
                                <Download size={14} />
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row: Ultra Slim Metadata Inline Bar */}
                    <div className="flex items-center gap-6 px-4 py-2 bg-slate-50/30 rounded-lg border border-slate-100/30">
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-indigo-400 mr-1" />
                            <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest">Line:</span>
                            <span className="text-[9px] font-black text-slate-600 uppercase">{demand.line || 'T4 LINE'}</span>
                        </div>
                        <div className="w-px h-2.5 bg-slate-200" />
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-emerald-400 mr-1" />
                            <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest">Responsible:</span>
                            <span className="text-[9px] font-black text-slate-600 uppercase">{demand.manager || 'RAJESH SHARMA'}</span>
                        </div>
                        <div className="w-px h-2.5 bg-slate-200" />
                        <div className="flex items-center gap-2">
                            <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest">Customer:</span>
                            <span className="text-[9px] font-black text-slate-500 uppercase">{demand.customer || 'TATA MOTORS'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[700px]">

                {/* Simplified Toolbar - Matching Mockup */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-end gap-3 bg-white z-20">
                    {/* Search */}
                    <div className="relative group w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#F37021] transition-colors" size={14} />
                        <input
                            type="text"
                            placeholder="Quick search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#F37021] rounded-xl py-2 pl-10 pr-4 text-slate-600 font-bold text-xs placeholder:text-slate-400 outline-none transition-all"
                        />
                    </div>

                    {/* Add Column Button */}
                    {isAddingColumn ? (
                        <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-[#F37021] shadow-sm animate-in fade-in slide-in-from-right-4">
                            <input
                                autoFocus
                                type="text"
                                placeholder="COL NAME"
                                className="text-[10px] font-bold text-slate-700 outline-none px-2 w-24 uppercase"
                                value={newColumnName}
                                onChange={e => setNewColumnName(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addColumn()}
                            />
                            <button onClick={addColumn} className="p-1 bg-[#F37021] text-white rounded hover:bg-orange-600">
                                <Plus size={10} />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsAddingColumn(true)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-slate-500 font-bold text-[10px] uppercase tracking-wider hover:bg-slate-50 transition-all"
                        >
                            <Plus size={12} />
                            Column
                        </button>
                    )}

                    {/* Save Button */}
                    <button
                        onClick={saveChanges}
                        className="flex items-center gap-2 px-6 py-2 rounded-xl bg-slate-900 text-white font-black text-[10px] uppercase tracking-wider hover:bg-[#F37021] transition-all shadow-lg shadow-slate-900/10 active:scale-95 ml-2"
                    >
                        <Download size={12} />
                        Save Changes
                    </button>
                </div>

                {/* Table Container with Horizontal Scroll */}
                <div className="flex-1 w-full relative bg-white overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-auto w-full border-b border-slate-100">
                        <table className="min-w-full border-collapse">
                            <thead className="sticky top-0 z-30 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
                                <tr>
                                    {/* Master Index Header */}
                                    <th className="py-4 px-6 text-center w-16 sticky left-0 bg-white z-40 border-r border-slate-50">
                                        <span className="text-[9px] font-black text-slate-300 uppercase">#</span>
                                    </th>

                                    {/* Dynamic Columns Headers */}
                                    {columns.map((col) => (
                                        <th
                                            key={col.id}
                                            style={{ width: col.width }}
                                            className={`
                                                    py-4 px-6 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] 
                                                    ${col.align === 'right' ? 'text-right' : 'text-left'} 
                                                    group/col relative border-b border-slate-100 whitespace-nowrap
                                                `}
                                        >
                                            <div className={`flex items-center gap-2 ${col.align === 'right' ? 'justify-end' : 'justify-start'} ${col.id === 'required_qty' ? 'text-[#F37021]' : ''}`}>
                                                {editingColumnId === col.id ? (
                                                    <input
                                                        autoFocus
                                                        type="text"
                                                        className="bg-slate-50 border border-[#F37021] rounded px-2 py-1 text-[9px] font-black text-slate-700 outline-none w-full uppercase"
                                                        value={col.label}
                                                        onChange={(e) => handleHeaderEdit(col.id, e.target.value)}
                                                        onBlur={() => setEditingColumnId(null)}
                                                        onKeyDown={(e) => e.key === 'Enter' && setEditingColumnId(null)}
                                                    />
                                                ) : (
                                                    <span
                                                        className="cursor-pointer hover:text-slate-600 border-b border-transparent hover:border-slate-200 transition-all"
                                                        onClick={() => setEditingColumnId(col.id)}
                                                    >
                                                        {col.label}
                                                    </span>
                                                )}

                                                {!['parent_part', 'child_part', 'description', 'required_qty'].includes(col.id) && (
                                                    <button
                                                        onClick={() => deleteColumn(col.id)}
                                                        className="opacity-0 group-hover/col:opacity-100 p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded transition-all"
                                                        title="Delete Column"
                                                    >
                                                        <Trash2 size={10} />
                                                    </button>
                                                )}
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredRequirements.map((req, index) => (
                                    <tr key={req.id} className="group hover:bg-slate-50/30 transition-colors">
                                        {/* Master Index Cell with "MASTER" badge */}
                                        <td className="py-4 px-4 sticky left-0 bg-white group-hover:bg-slate-50/30 z-30 border-r border-slate-50 text-center align-middle">
                                            <div className="flex flex-col items-center gap-1 group/delete">
                                                <span className="text-[8px] font-black text-indigo-200 uppercase tracking-widest bg-indigo-50 px-1.5 py-0.5 rounded">MASTER</span>
                                                <span className="text-sm font-black text-indigo-500">{index + 1}</span>
                                                <button
                                                    onClick={() => deleteRow(req.id)}
                                                    className="absolute inset-0 w-full h-full bg-rose-50 flex items-center justify-center opacity-0 group-hover/delete:opacity-100 transition-all z-20"
                                                    title="Delete Row"
                                                >
                                                    <Trash2 size={14} className="text-rose-500" />
                                                </button>
                                            </div>
                                        </td>

                                        {columns.map((col) => (
                                            <td
                                                key={`${req.id}-${col.id}`}
                                                className={`
                                                        py-3 px-6 align-middle border-b border-slate-50 whitespace-nowrap
                                                        ${col.align === 'right' ? 'text-right' : 'text-left'}
                                                    `}
                                            >
                                                <input
                                                    type="text"
                                                    className={`
                                                            w-full bg-transparent outline-none text-[11px] font-bold tracking-tight
                                                            ${col.align === 'right' ? 'text-right' : 'text-left'}
                                                            ${col.id === 'required_qty' ? 'text-[#F37021] font-black' : 'text-slate-600'}
                                                            focus:bg-white focus:shadow-sm focus:px-2 rounded transition-all
                                                        `}
                                                    value={req[col.id] || ''}
                                                    onChange={(e) => handleCellEdit(req.id, col.id, e.target.value)}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                                {filteredRequirements.length === 0 && (
                                    <tr>
                                        <td colSpan={columns.length + 1} className="py-32">
                                            <div className="flex flex-col items-center justify-center text-slate-400 gap-4">
                                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 shadow-inner">
                                                    <Layers size={24} className="text-slate-300" />
                                                </div>
                                                <div className="text-center space-y-1">
                                                    <h3 className="text-base font-black uppercase tracking-tight text-slate-600">
                                                        {requirements.length === 0 ? `No BOM Data for ${demand?.model_name}` : 'No matching parts found'}
                                                    </h3>
                                                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] opacity-60 leading-relaxed px-10">
                                                        {requirements.length === 0
                                                            ? "You can start by adding a new row or column using the buttons above and below."
                                                            : "Try adjusting your search query or clear the filter."}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                                {/* Padding for bottom scrolling */}
                                <tr className="h-24 border-none">
                                    <td colSpan={columns.length + 1}></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer - Add Row Button */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40">
                    <button
                        onClick={addRow}
                        className="bg-white border border-slate-200 shadow-xl shadow-slate-200/50 text-slate-600 hover:text-[#F37021] hover:border-[#F37021] rounded-full px-8 py-3 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all hover:-translate-y-1"
                    >
                        <Plus size={14} />
                        Add New Part Row
                    </button>
                </div>

            </div>

        </div>
    );
};

export default ProductionPlanningPage;
