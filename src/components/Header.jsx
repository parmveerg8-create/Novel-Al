import React from 'react';
import {
    Plus,
    Share2,
    Eye,
    Download,
    Clock,
    Zap,
    Maximize,
    MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store';
import FocusTimer from './FocusTimer';

const Header = ({ className }) => {
    const { toggleDistractionFree, toggleAetheris, activeTab, isSaving, hasUnsavedChanges } = useStore();

    const getTitle = () => {
        switch (activeTab) {
            case 'editor': return 'Manuscript';
            case 'characters': return 'Registry';
            case 'plot': return 'Timeline';
            case 'lore': return 'World Lore';
            case 'world': return 'World Atlas';
            case 'bible': return 'The Codex';
            case 'settings': return 'Project Settings';
            default: return 'Novel AI';
        }
    };

    return (
        <header className={`h-14 md:h-16 border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-3 md:px-6 flex items-center justify-between z-10 glass-panel ${className}`}>
            <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
                <div className="flex flex-col">
                    <motion.h2
                        key={activeTab}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm md:text-lg font-bold text-[var(--text-primary)] font-outfit truncate"
                    >
                        {getTitle()}
                    </motion.h2>
                    <AnimatePresence>
                        {(isSaving || hasUnsavedChanges) && (
                            <motion.span
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className={`text-[8px] font-black uppercase tracking-widest leading-none ${hasUnsavedChanges ? 'text-amber-400/80' : 'text-indigo-400/60'}`}
                            >
                                {isSaving ? 'Synchronizing Lore...' : 'Waiting to Sync...'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>
                <div className="hidden sm:block h-4 w-[1px] bg-[var(--border-color)]" />
                <div className="hidden lg:flex items-center gap-2 uppercase tracking-tight">
                    <FocusTimer />
                </div>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleDistractionFree}
                    className="hidden sm:flex-center w-8 h-8 md:w-9 md:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
                >
                    <Maximize size={18} />
                </motion.button>

                <button className="hidden md:flex h-9 px-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[10px] font-bold uppercase tracking-wider items-center gap-2 premium-button">
                    <Download size={14} />
                    Export
                </button>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={toggleAetheris}
                    className="h-8 md:h-9 px-3 md:px-4 rounded-xl gradient-bg text-white text-[10px] md:text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-500/20 active-push premium-button"
                >
                    <Zap size={14} fill="white" className="shrink-0" />
                    <span>Aetheris</span>
                </motion.button>

                <button className="flex-center w-8 h-8 md:w-9 md:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                    <MoreVertical size={18} />
                </button>
            </div>
        </header>
    );
};

export default Header;
