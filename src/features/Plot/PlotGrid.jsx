import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    X,
    Edit2,
    Search,
    Layers,
    User,
    MapPin,
    Bookmark,
    Clock,
    FolderPlus,
    ChevronRight,
    Sparkles,
    Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';

/**
 * EventModal - The Precision Outlining Hub.
 * Optimized for a premium, high-contrast feel.
 */
const EventModal = ({ scene, actId, onClose, onSave, onDelete }) => {
    const [formData, setFormData] = useState(scene ? { ...scene } : {
        title: '',
        summary: '',
        act: actId,
        pov: '',
        setting: '',
        status: 'Draft',
        type: 'Standard'
    });

    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isProcessing) return;
        setIsProcessing(true);
        try {
            await onSave(formData);
            onClose();
        } catch (err) {
            console.error("[Timeline] Modal error:", err);
            setIsProcessing(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-[200] p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0f1115] border border-white/10 rounded-[2.5rem] p-12 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-[0_0_80px_rgba(0,0,0,0.5)] relative"
            >
                <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl gradient-bg flex items-center justify-center text-white shadow-lg">
                            <Clock size={24} />
                        </div>
                        <h2 className="text-2xl font-black font-outfit uppercase tracking-tighter text-glow-indigo">
                            {scene ? 'Calibrate Event' : 'Initialize Event'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-2xl transition-all">
                        <X size={24} className="text-white/30 hover:text-white" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400/60 ml-1">Event Identification</label>
                        <input
                            autoFocus
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="w-full px-8 py-5 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-indigo-500 font-bold text-lg transition-all focus:bg-white/[0.07]"
                            placeholder="Enter event handle..."
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 ml-1">Focal Point (POV)</label>
                            <input
                                type="text"
                                value={formData.pov}
                                onChange={(e) => setFormData({ ...formData, pov: e.target.value })}
                                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500 text-sm font-bold placeholder:opacity-20"
                                placeholder="Character focus..."
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 ml-1">Spatial Coordinate</label>
                            <input
                                type="text"
                                value={formData.setting}
                                onChange={(e) => setFormData({ ...formData, setting: e.target.value })}
                                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500 text-sm font-bold placeholder:opacity-20"
                                placeholder="Location setting..."
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 ml-1">Narrative Compression (Summary)</label>
                        <textarea
                            value={formData.summary}
                            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                            className="w-full px-8 py-6 bg-white/5 border border-white/10 rounded-3xl focus:outline-none focus:border-indigo-500 min-h-[160px] resize-none text-xs font-medium font-outfit tracking-wide leading-relaxed placeholder:opacity-10"
                            placeholder="Detail the event progression and consequences..."
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-5 border border-white/10 rounded-2xl hover:bg-white/5 transition-all font-black text-[11px] uppercase tracking-widest text-white/30 active:scale-95"
                        >
                            Abort
                        </button>

                        {scene && (
                            <button
                                type="button"
                                onClick={() => { onDelete(scene.id); onClose(); }}
                                className="px-8 py-5 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl hover:bg-red-500 hover:text-white transition-all font-black"
                            >
                                <Trash2 size={22} />
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={isProcessing}
                            className="flex-[2] py-5 gradient-bg text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-2xl shadow-indigo-500/30 active-push disabled:opacity-50"
                        >
                            {isProcessing ? 'Syncing...' : (scene ? 'Commit Changes' : 'Initialize Event')}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

/**
 * EventCard - Professional narrative unit.
 */
const EventCard = ({ scene, onEdit, onDelete }) => {
    const statusColor = {
        'Draft': 'text-amber-500 border-amber-500/20 bg-amber-500/5',
        'Polished': 'text-indigo-400 border-indigo-400/20 bg-indigo-400/5',
        'Final': 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5'
    }[scene.status] || 'text-white/40 border-white/10 bg-white/5';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ y: -4, borderColor: 'rgba(99, 102, 241, 0.4)' }}
            className="group bg-[#15171c]/40 border border-white/5 rounded-3xl p-6 shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer relative backdrop-blur-md"
            onClick={() => onEdit(scene)}
        >
            <div className="flex items-start justify-between mb-5">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-[7px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border ${statusColor}`}>
                            {scene.status}
                        </span>
                        <span className="text-[7px] font-bold text-white/20 uppercase tracking-[0.3em] font-outfit">{scene.type}</span>
                    </div>
                    <h4 className="font-black text-base text-white/90 group-hover:text-indigo-400 transition-colors leading-tight tracking-tight">
                        {scene.title || 'Untitled Segment'}
                    </h4>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDelete(scene.id); }}
                    className="btn-delete flex-center w-10 h-10 p-0"
                    aria-label="Delete event"
                >
                    <Trash2 size={20} />
                </button>
            </div>

            <p className="text-[11px] text-white/40 line-clamp-2 mb-6 font-medium leading-relaxed font-outfit tracking-wide">
                {scene.summary || 'Segment synchronization pending...'}
            </p>

            <div className="flex flex-wrap gap-2">
                {scene.pov && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/5 text-indigo-400 text-[8px] font-black rounded-lg border border-indigo-500/10 uppercase tracking-widest">
                        <User size={10} /> {scene.pov}
                    </div>
                )}
                {scene.setting && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 text-emerald-400 text-[8px] font-black rounded-lg border border-emerald-500/10 uppercase tracking-widest">
                        <MapPin size={10} /> {scene.setting}
                    </div>
                )}
            </div>

            <ChevronRight size={14} className="absolute right-6 bottom-6 text-white/5 group-hover:text-indigo-500 transition-all translate-x-1 opacity-0 group-hover:opacity-100" />
        </motion.div>
    );
};

/**
 * PlotGrid - Premium Vertical Timeline Matrix v12.0
 */
const PlotGrid = () => {
    const {
        scenes, loadScenes, addScene, updateScene, deleteScene,
        acts, loadActs, addAct, deleteAct
    } = useStore();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingScene, setEditingScene] = useState(null);
    const [activeActId, setActiveActId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const init = async () => {
            await loadActs();
            await loadScenes();
        };
        init();
    }, []);

    const handleCreateAct = async () => {
        const index = acts.length + 1;
        const title = `Act ${index}`;
        const subtitle = index === 1 ? 'Departure' : index === 2 ? 'Initiation' : index === 3 ? 'Return' : 'Evolution';
        await addAct(title, subtitle);
    };

    const handleAddEvent = (actId) => {
        setEditingScene(null);
        setActiveActId(actId);
        setModalOpen(true);
    };

    return (
        <div className="h-full flex flex-col bg-[#050608] p-8 md:p-14 overflow-hidden relative">
            {/* Background Atmosphere */}
            <div className="absolute top-0 right-0 w-[60vw] h-[60vh] bg-indigo-500/5 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[40vw] h-[40vh] bg-purple-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-10 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-indigo-500 px-1">
                        <Layout size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.5em] opacity-50">Narrative Architecture</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black font-outfit uppercase tracking-tighter text-glow-indigo leading-none">Sequence Engine</h1>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-5 bg-white/5 border border-white/10 rounded-3xl px-8 py-4 focus-within:border-indigo-500/50 transition-all shadow-2xl backdrop-blur-md">
                        <Search size={20} className="text-white/20" />
                        <input
                            type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter timeline sequence..."
                            className="bg-transparent text-sm font-bold text-white focus:outline-none placeholder:opacity-10 w-48 md:w-80"
                        />
                    </div>

                    <button
                        onClick={handleCreateAct}
                        className="flex items-center gap-3 px-8 py-4 gradient-bg text-white rounded-3xl font-black text-[11px] uppercase tracking-widest shadow-2xl shadow-indigo-500/20 active-push"
                    >
                        <FolderPlus size={18} />
                        Create Act
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-x-auto pb-12 no-scrollbar relative z-10">
                <div className="flex gap-12 h-full min-w-max px-4">
                    {acts.map((act, index) => (
                        <div key={act.id} className="w-[440px] flex flex-col gap-8">
                            {/* Act Header / Folder Hub */}
                            <div className="flex items-center justify-between px-10 py-7 bg-white/5 rounded-[3rem] border border-white/10 shadow-2xl backdrop-blur-2xl group hover:border-white/20 transition-all relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/40" />
                                <div className="flex items-center gap-6">
                                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                                        <Layers size={20} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-lg font-black uppercase tracking-widest text-white leading-none font-outfit">{act.title}</h3>
                                            <span className="text-[9px] font-black text-indigo-500/60 uppercase tracking-widest mt-1">/{index + 1}</span>
                                        </div>
                                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mt-3 leading-none">{act.subtitle || 'Sequential Phase'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {acts.length > 3 && (
                                        <button
                                            onClick={() => deleteAct(act.id)}
                                            className="p-3 text-red-500/10 hover:text-red-500 transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleAddEvent(act.id)}
                                        className="p-4 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all shadow-xl active-push group/btn"
                                    >
                                        <Plus size={24} className="group-hover/btn:rotate-90 transition-transform" />
                                    </button>
                                </div>
                            </div>

                            {/* Event Matrix Container */}
                            <div className="flex-1 bg-white/[0.03] border border-white/5 rounded-[4rem] p-8 space-y-8 overflow-y-auto no-scrollbar glass-panel relative flex flex-col">
                                <AnimatePresence mode="popLayout">
                                    {(scenes || [])
                                        .filter(s => String(s.act) === String(act.id))
                                        .filter(s => s.title?.toLowerCase().includes(searchQuery.toLowerCase()))
                                        .map(scene => (
                                            <EventCard
                                                key={scene.id}
                                                scene={scene}
                                                onEdit={() => { setEditingScene(scene); setActiveActId(act.id); setModalOpen(true); }}
                                                onDelete={deleteScene}
                                            />
                                        ))}
                                </AnimatePresence>

                                <button
                                    onClick={() => handleAddEvent(act.id)}
                                    className="w-full py-20 border-2 border-dashed border-white/5 rounded-[3.5rem] flex flex-col items-center justify-center gap-6 text-white/10 hover:text-indigo-500 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all active-push group"
                                >
                                    <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all shadow-2xl">
                                        <Plus size={32} />
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-[11px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 italic transition-opacity">Initialize Matrix Segment</span>
                                    </div>
                                </button>

                                <div className="mt-auto pointer-events-none opacity-[0.03] flex flex-col items-center gap-3 pb-6">
                                    <Sparkles size={28} />
                                    <span className="text-[10px] font-black uppercase tracking-[1em]">SYSTEM STABLE</span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Create Act Trigger Column */}
                    <div className="w-[440px] flex flex-col opacity-20 hover:opacity-100 transition-all group">
                        <button
                            onClick={handleCreateAct}
                            className="w-full h-full border-4 border-dashed border-white/5 rounded-[5rem] flex flex-col items-center justify-center gap-10 hover:bg-indigo-500/5 hover:border-indigo-500/20 transition-all"
                        >
                            <div className="w-24 h-24 bg-white/5 rounded-[3rem] flex items-center justify-center text-white/10 group-hover:text-indigo-500 group-hover:scale-110 transition-all shadow-2xl">
                                <FolderPlus size={52} />
                            </div>
                            <div className="text-center">
                                <h3 className="text-3xl font-black font-outfit uppercase tracking-tighter opacity-40 group-hover:opacity-100">Create Act</h3>
                                <p className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.4em] mt-3 opacity-40 group-hover:opacity-100">Integrate New Phase</p>
                            </div>
                        </button>
                    </div>

                    <div className="w-32 shrink-0" />
                </div>
            </div>

            <AnimatePresence>
                {modalOpen && (
                    <EventModal
                        actId={activeActId}
                        scene={editingScene}
                        onClose={() => setModalOpen(false)}
                        onSave={async (data) => {
                            if (editingScene) await updateScene(editingScene.id, data);
                            else await addScene(activeActId, data.title, data);
                            setModalOpen(false);
                        }}
                        onDelete={deleteScene}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default PlotGrid;
