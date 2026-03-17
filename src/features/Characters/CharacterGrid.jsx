import React, { useState } from 'react';
import { Plus, User, UserPlus, Search, X, Edit2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';

const CharacterModal = ({ character, onClose, onSave }) => {
    const [formData, setFormData] = useState(character || {
        name: '',
        role: 'Support',
        bio: '',
        tags: []
    });
    const [tagInput, setTagInput] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    const addTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
            setTagInput('');
        }
    };

    const removeTag = (tag) => {
        setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex-center z-50 p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-black font-outfit">
                        {character ? 'Edit Character' : 'New Character'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Character Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                            placeholder="e.g., Elara Vance"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Role</label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                        >
                            <option>Protagonist</option>
                            <option>Antagonist</option>
                            <option>Support</option>
                            <option>Mentor</option>
                            <option>Love Interest</option>
                            <option>Comic Relief</option>
                            <option>Villain</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Biography</label>
                        <textarea
                            value={formData.bio}
                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500 min-h-[120px] resize-none"
                            placeholder="Describe this character's backstory, personality, and motivations..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Tags</label>
                        <div className="flex gap-2 mb-3">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                className="flex-1 px-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                                placeholder="Add a tag..."
                            />
                            <button
                                type="button"
                                onClick={addTag}
                                className="px-4 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all"
                            >
                                Add
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {formData.tags.map(tag => (
                                <span
                                    key={tag}
                                    className="px-3 py-1 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-sm flex items-center gap-2"
                                >
                                    #{tag}
                                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500">
                                        <X size={14} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all font-bold"
                        >
                            {character ? 'Save Changes' : 'Create Character'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

const CharacterCard = ({ character, onEdit, onDelete }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -8, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
        className="glass-card rounded-[2rem] overflow-hidden group cursor-pointer relative"
    >
        <div className="h-44 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex-center relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:20px_20px]" />
            <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-24 h-24 rounded-3xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex-center text-[var(--accent-primary)] shadow-2xl z-10"
            >
                <User size={48} />
            </motion.div>
        </div>
        <div className="p-6">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold font-outfit text-[var(--text-primary)] tracking-tight">{character.name}</h3>
                <span className="text-[9px] uppercase tracking-widest font-black px-2.5 py-1 rounded-full bg-indigo-500/10 text-[var(--accent-primary)] border border-indigo-500/20">
                    {character.role}
                </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed mb-4 opacity-80">
                {character.bio || "No description provided yet. Click edit to add details about this character's backstory and traits."}
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
                {character.tags?.map(tag => (
                    <span key={tag} className="text-[9px] font-bold px-2 py-0.5 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-indigo-500/30 transition-colors">
                        #{tag}
                    </span>
                ))}
            </div>
            <div className="mt-auto flex items-center gap-3 pt-5 border-t border-[var(--border-color)]/30">
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(character); }}
                    className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-[1.25rem] hover:border-indigo-500 active:scale-95 transition-all text-xs font-black uppercase tracking-widest text-[var(--accent-primary)]"
                >
                    <Edit2 size={16} />
                    Edit
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDelete(character.id); }}
                    className="btn-delete flex-center w-14 h-14"
                    aria-label="Delete character"
                >
                    <Trash2 size={24} />
                </button>
            </div>
        </div>
    </motion.div>
);

const CharacterGrid = () => {
    const { characters, addCharacter, updateCharacter, deleteCharacter } = useStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCharacter, setEditingCharacter] = useState(null);

    const filteredCharacters = characters.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSave = (characterData) => {
        if (editingCharacter) {
            updateCharacter(editingCharacter.id, characterData);
        } else {
            addCharacter(characterData);
        }
        setEditingCharacter(null);
    };

    const handleEdit = (character) => {
        setEditingCharacter(character);
        setModalOpen(true);
    };

    const handleDelete = (id) => {
        // Direct deletion for better mobile responsiveness
        console.log('[CharacterGrid] Deleting character with ID:', id);
        deleteCharacter(id);
    };

    return (
        <div className="p-4 md:p-10 h-full overflow-y-auto no-scrollbar bg-[var(--bg-primary)]">
            <div className="max-w-7xl mx-auto pb-24">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-6"
                >
                    <div className="px-2">
                        <h1 className="text-3xl md:text-4xl font-black font-outfit mb-2 tracking-tight">Character Registry</h1>
                        <p className="text-[var(--text-secondary)] text-sm md:text-base font-medium max-w-md leading-relaxed opacity-80">
                            Orchestrate your cast and track their story arcs.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 px-2">
                        <div className="flex-1 md:flex-none min-w-[200px] flex justify-center items-center gap-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl px-6 py-3 focus-within:border-[var(--accent-primary)] transition-all">
                            <Search size={16} className="text-[var(--text-secondary)]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search Characters..."
                                className="bg-transparent text-sm text-[var(--text-primary)] focus:outline-none placeholder:text-[var(--text-disabled)] text-center w-40"
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { setEditingCharacter(null); setModalOpen(true); }}
                            className="flex items-center gap-2 px-5 py-3 rounded-2xl gradient-bg text-white font-bold text-xs md:text-sm shadow-xl shadow-indigo-500/10 transition-all premium-button"
                        >
                            <UserPlus size={18} />
                            <span className="hidden sm:inline">New Character</span>
                        </motion.button>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 px-2">
                    {filteredCharacters.map((char) => (
                        <CharacterCard key={char.id} character={char} onEdit={handleEdit} onDelete={handleDelete} />
                    ))}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        onClick={() => { setEditingCharacter(null); setModalOpen(true); }}
                        className="border-2 border-dashed border-[var(--border-color)] rounded-[2rem] flex-center flex-col gap-4 p-8 md:p-12 text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-all bg-[var(--bg-secondary)]/30 group"
                    >
                        <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl md:rounded-3xl bg-[var(--bg-tertiary)] flex-center border border-[var(--border-color)] transition-all shadow-sm">
                            <Plus size={24} />
                        </div>
                        <span className="font-bold text-[10px] md:text-sm tracking-widest uppercase">Add Character</span>
                    </motion.button>
                </div>
            </div>

            <AnimatePresence>
                {modalOpen && (
                    <CharacterModal
                        character={editingCharacter}
                        onClose={() => { setModalOpen(false); setEditingCharacter(null); }}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CharacterGrid;
