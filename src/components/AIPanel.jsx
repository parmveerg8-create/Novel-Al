/* eslint-disable no-unused-vars */
import React from 'react';
import { motion } from 'framer-motion';
import {
    Sparkles,
    X,
    MessageCircle,
    Zap,
    Brain,
    AlertCircle,
    ChevronRight,
    Globe
} from 'lucide-react';
import { useStore } from '../store';

const AIAction = ({ icon: Icon, title, desc }) => (
    <button className="w-full text-left p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-secondary)] transition-all group">
        <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-[var(--accent-primary)] group-hover:bg-indigo-500/20">
                <Icon size={16} />
            </div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed ml-11">
            {desc}
        </p>
    </button>
);

const AIPanel = () => {
    const { toggleAetheris } = useStore();

    return (
        <motion.aside
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="w-[380px] h-full bg-[var(--bg-secondary)] border-l border-[var(--border-color)] flex flex-col z-30 shadow-2xl"
        >
            <div className="h-16 flex items-center justify-between px-6 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <Sparkles size={20} className="text-[var(--accent-primary)]" />
                    <h3 className="font-bold font-outfit text-sm uppercase tracking-wider">AI Assistant</h3>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-bold text-green-500 ml-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        ONLINE
                    </div>
                </div>
                <button
                    onClick={toggleAetheris}
                    className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                <section>
                    <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-4">Context Awareness</h4>
                    <div className="space-y-3">
                        <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                            <div className="flex items-start gap-3">
                                <Brain size={18} className="text-[var(--accent-primary)] mt-1" />
                                <div>
                                    <p className="text-xs font-medium text-[var(--text-primary)] mb-1">Active Scene Detected</p>
                                    <p className="text-[10px] text-[var(--text-secondary)]">Currently analyzing "The Sky Port Market". Tone: Adventurous.</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                            <div className="flex items-start gap-3">
                                <Globe size={18} className="text-cyan-500 mt-1" />
                                <div>
                                    <p className="text-xs font-medium text-[var(--text-primary)] mb-1">Web Knowledge Base</p>
                                    <p className="text-[10px] text-[var(--text-secondary)]">High-bandwidth access to simulated internet data enabled.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="space-y-3">
                    <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-4">Quick Enhancements</h4>
                    <AIAction
                        icon={Zap}
                        title="Refine Dialogue"
                        desc="Make Elara's speech more formal to match her knightly background."
                    />
                    <AIAction
                        icon={MessageCircle}
                        title="Describe Atmosphere"
                        desc="Generate sensory details for the current market setting."
                    />
                    <AIAction
                        icon={AlertCircle}
                        title="Consistency Check"
                        desc="Verify if Elara's left-hand injury is mentioned correctly."
                    />
                </section>

                <section>
                    <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-4">Style Guides</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {['Gothic', 'Minimalist', 'Noir', 'Academic'].map(style => (
                            <button key={style} className="px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-all">
                                {style}
                            </button>
                        ))}
                    </div>
                </section>
            </div>

            <div className="p-4 border-t border-[var(--border-color)]">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Ask AI anything..."
                        className="w-full pl-4 pr-12 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--accent-primary)] hover:scale-110 transition-transform">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </motion.aside>
    );
};

export default AIPanel;
