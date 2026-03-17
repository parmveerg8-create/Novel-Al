import React from 'react';
import {
    BookOpen,
    Users,
    Map,
    GitBranch,
    Settings,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Search,
    FolderOpen,
    Plus,
    Library,
    Globe,
    Tags,
    Check,
    Edit2,
    Trash2,
    ScrollText
} from 'lucide-react';
import { useStore } from '../store';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const Sidebar = ({ isMobileMenu }) => {
    const {
        isSidebarOpen, toggleSidebar, projectName, chapters, currentChapterId,
        setCurrentChapterId, addChapter, deleteChapter, renameChapter,
        activeTab, setActiveTab
    } = useStore();
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const startEditing = (chapter) => {
        setEditingId(chapter.id);
        setEditTitle(chapter.title);
    };

    const saveEditing = (id) => {
        if (editTitle.trim()) {
            renameChapter(id, editTitle);
        }
        setEditingId(null);
    };

    const handleDelete = (e, id) => {
        e.stopPropagation();
        deleteChapter(id);
    };

    const filteredChapters = chapters.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const navItems = [
        { id: 'editor', label: 'Manuscript', icon: BookOpen },
        { id: 'characters', label: 'Characters', icon: Users },
        { id: 'lore', label: 'World Lore', icon: Library },
        { id: 'world', label: 'World Atlas', icon: Map },
        { id: 'plot', label: 'Plot & Timeline', icon: GitBranch },
        { id: 'bible', label: 'The Codex', icon: ScrollText },
    ];

    const isOpen = isMobileMenu || isSidebarOpen;

    return (
        <motion.aside
            initial={false}
            animate={{ width: isMobileMenu ? 280 : (isSidebarOpen ? 260 : 80) }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full border-r border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col relative z-20 ${isMobileMenu ? '!w-full border-r-0' : ''}`}
        >
            {/* Logo / Project Name */}
            {!isMobileMenu && (
                <div className="h-16 flex items-center px-6 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <motion.div
                            whileHover={{ rotate: 15, scale: 1.1 }}
                            className="w-8 h-8 rounded-lg gradient-bg flex-center shrink-0 shadow-lg glow-on-hover"
                        >
                            <Sparkles size={18} color="white" />
                        </motion.div>
                        {isOpen && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="font-semibold text-sm truncate uppercase tracking-wider text-[var(--text-primary)] font-outfit text-glow"
                            >
                                {projectName}
                            </motion.span>
                        )}
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto no-scrollbar">
                {navItems.map((item) => (
                    <motion.button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${activeTab === item.id
                            ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-indigo-500/20 active-push glow-on-hover'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                            }`}
                    >
                        <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'group-hover:text-[var(--accent-primary)] transition-colors'} />
                        {isOpen && (
                            <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                        )}
                    </motion.button>
                ))}

                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="pt-6 mt-6 border-t border-[var(--border-color)]"
                    >
                        <div className="flex items-center justify-between px-3 mb-4">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Chapters</span>
                            <button
                                onClick={addChapter}
                                className="p-1.5 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--border-color)] transition-all active-push"
                                title="Add Chapter"
                            >
                                <Plus size={12} />
                            </button>
                        </div>
                        <div className="space-y-1">
                            <AnimatePresence>
                                {filteredChapters.map((chapter) => (
                                    <motion.div
                                        key={chapter.id}
                                        layout
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className={`group relative w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${currentChapterId === chapter.id
                                            ? 'bg-indigo-500/10 text-[var(--accent-primary)] border border-indigo-500/20 shadow-sm'
                                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                                            }`}
                                        onClick={() => setCurrentChapterId(chapter.id)}
                                    >
                                        {editingId === chapter.id ? (
                                            <div className="flex items-center w-full gap-2" onClick={e => e.stopPropagation()}>
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    value={editTitle}
                                                    onChange={(e) => setEditTitle(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') saveEditing(chapter.id);
                                                        if (e.key === 'Escape') setEditingId(null);
                                                    }}
                                                    onBlur={() => saveEditing(chapter.id)}
                                                    className="w-full bg-transparent border-b border-[var(--accent-primary)] focus:outline-none text-[var(--text-primary)]"
                                                />
                                                <button onClick={() => saveEditing(chapter.id)} className="text-green-500">
                                                    <Check size={12} />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <span className="flex-1 truncate" onDoubleClick={() => startEditing(chapter)}>
                                                    {chapter.title}
                                                </span>
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); startEditing(chapter); }}
                                                        className="p-1 hover:text-[var(--accent-primary)]"
                                                        title="Rename Chapter"
                                                    >
                                                        <Edit2 size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleDelete(e, chapter.id)}
                                                        className="p-1 hover:text-red-500"
                                                        title="Delete Chapter"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )}

                <div className="pt-4 mt-4 border-t border-[var(--border-color)] opacity-50 px-2">
                    {isOpen ? (
                        <div className="w-full flex justify-center items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-transparent focus-within:border-[var(--accent-primary)] transition-all">
                            <Search size={14} className="text-[var(--text-secondary)]" />
                            <input
                                type="text"
                                placeholder="Search Chapters..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-24 bg-transparent text-xs text-center text-[var(--text-primary)] focus:outline-none placeholder:text-[var(--text-disabled)]"
                            />
                        </div>
                    ) : (
                        <button className="w-full flex-center py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                            <Search size={20} />
                        </button>
                    )}
                </div>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-[var(--border-color)]">
                <button
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                >
                    <Settings size={20} />
                    {isOpen && <span className="text-sm font-medium">Project Settings</span>}
                </button>
            </div>

            {/* Toggle Button */}
            {!isMobileMenu && (
                <motion.button
                    whileHover={{ scale: 1.1, x: 2 }}
                    onClick={toggleSidebar}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition-all shadow-xl z-30"
                >
                    {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </motion.button>
            )}
        </motion.aside>
    );
};

export default Sidebar;
