import React, { useState } from 'react';
import {
    ScrollText,
    Tags as TagsIcon,
    Palette,
    Sparkles,
    ChevronRight,
    Plus,
    Trash2,
    Search
} from 'lucide-react';
import { useStore } from '../../store';

const StoryBible = () => {
    const { storyTheme, updateStoryTheme } = useStore();
    const [newTag, setNewTag] = useState('');

    const handleAddTag = (e) => {
        if (e.key === 'Enter' && newTag.trim()) {
            updateStoryTheme({ tags: [...storyTheme.tags, newTag.trim()] });
            setNewTag('');
        }
    };

    const removeTag = (tagToRemove) => {
        updateStoryTheme({ tags: storyTheme.tags.filter(t => t !== tagToRemove) });
    };

    return (
        <div className="p-8 h-full overflow-y-auto no-scrollbar bg-[var(--bg-primary)]">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold font-outfit mb-2">The Codex</h1>
                        <p className="text-[var(--text-secondary)]">The core DNA of your narrative, themes, and global organization.</p>
                    </div>
                    <div className="flex-1 md:flex-none min-w-[300px] flex justify-center items-center gap-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl px-6 py-3 focus-within:border-[var(--accent-primary)] transition-all">
                        <Search size={16} className="text-[var(--text-secondary)]" />
                        <input
                            type="text"
                            placeholder="Search Codex..."
                            className="bg-transparent text-sm text-[var(--text-primary)] focus:outline-none placeholder:text-[var(--text-disabled)] text-center w-full"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    {/* Theme & Premise Section */}
                    <section className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl p-8 shadow-xl">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex-center">
                                <Palette size={20} />
                            </div>
                            <h2 className="text-xl font-bold font-outfit">Core Theme & Tone</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest pl-1">Primary Genre</label>
                                <input
                                    type="text"
                                    value={storyTheme.genre}
                                    onChange={(e) => updateStoryTheme({ genre: e.target.value })}
                                    className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                                    placeholder="e.g. Science Fiction, Epic Fantasy"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest pl-1">Overall Tone</label>
                                <input
                                    type="text"
                                    value={storyTheme.tone}
                                    onChange={(e) => updateStoryTheme({ tone: e.target.value })}
                                    className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                                    placeholder="e.g. Grimdark, Hopeful, Suspenseful"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest pl-1">Story Premise / Logline</label>
                            <textarea
                                rows="4"
                                value={storyTheme.premise}
                                onChange={(e) => updateStoryTheme({ premise: e.target.value })}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-all resize-none"
                                placeholder="In a world where islands float in the sky, a disgraced knight must..."
                            />
                        </div>
                    </section>

                    {/* Tags & Taxonomy Section */}
                    <section className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl p-8 shadow-xl">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex-center">
                                <TagsIcon size={20} />
                            </div>
                            <h2 className="text-xl font-bold font-outfit">Global Tags</h2>
                        </div>

                        <div className="mb-6">
                            <p className="text-sm text-[var(--text-secondary)] mb-4 leading-relaxed">
                                Add global tags to categorize chapters, characters, and locations. These help in filtering and cross-referencing your world-building.
                            </p>

                            <div className="flex flex-wrap gap-2 mb-6">
                                {storyTheme.tags.map(tag => (
                                    <div key={tag} className="flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg group transition-all hover:border-purple-500/50">
                                        <span className="text-xs font-semibold text-[var(--text-primary)]">{tag}</span>
                                        <button
                                            onClick={() => removeTag(tag)}
                                            className="text-[var(--text-secondary)] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                ))}

                                {storyTheme.tags.length === 0 && (
                                    <div className="text-xs text-[var(--text-secondary)] italic p-2 bg-[var(--bg-tertiary)]/50 rounded-lg border border-dashed border-[var(--border-color)]">
                                        No tags added yet. Try "Steampunk", "Magic System", or "Political Intrigue".
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <input
                                    type="text"
                                    value={newTag}
                                    onChange={(e) => setNewTag(e.target.value)}
                                    onKeyDown={handleAddTag}
                                    placeholder="Type tag and press Enter..."
                                    className="w-full pl-4 pr-12 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl text-sm focus:outline-none focus:border-purple-500 transition-all"
                                />
                                <button
                                    onClick={() => handleAddTag({ key: 'Enter' })}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-purple-500 hover:scale-110 transition-transform"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* AI Insights Button */}
                    <button className="w-full p-6 rounded-3xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-between group hover:scale-[1.01] transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl gradient-bg flex-center text-white shadow-lg">
                                <Sparkles size={24} />
                            </div>
                            <div className="text-left">
                                <h4 className="font-bold text-[var(--text-primary)]">AI Alignment Analysis</h4>
                                <p className="text-xs text-[var(--text-secondary)] mt-0.5">Check if your current chapters align with the core theme and tone.</p>
                            </div>
                        </div>
                        <ChevronRight size={24} className="text-[var(--text-secondary)] group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StoryBible;
