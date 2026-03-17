import React, { useState } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    Shield,
    Users,
    Search,
    Moon,
    Sun,
    Flame,
    Droplets,
    Wind,
    Skull,
    Heart,
    Crown,
    Book,
    Scroll,
    Sword,
    Feather,
    Eye,
    Star,
    Anchor
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';

const ICON_MAP = {
    Shield, Users, Moon, Sun, Flame, Droplets, Wind, Skull, Heart, Crown, Book, Scroll, Sword, Feather, Eye, Star, Anchor
};

const LoreModal = ({ item, type, onClose, onSave }) => {
    const [formData, setFormData] = useState(item || {
        name: '',
        desc: '',
        traditions: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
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
                        {item ? `Edit ${type}` : `Create New ${type}`}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
                        <Plus className="rotate-45" size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                            placeholder={`Name of this ${type.toLowerCase()}...`}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Description</label>
                        <textarea
                            value={formData.desc}
                            onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500 min-h-[100px] resize-none"
                            placeholder={`Describe the core beliefs or social structure...`}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">
                            {type === 'Culture' ? 'Traditions & Customs' : 'Rituals & Practices'}
                        </label>
                        <textarea
                            value={formData.traditions}
                            onChange={(e) => setFormData({ ...formData, traditions: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500 min-h-[80px] resize-none"
                            placeholder={type === 'Culture' ? 'Cultural practices and traditions...' : 'Religious ceremonies and practices...'}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Symbol</label>
                        <div className="flex flex-wrap gap-2 p-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl">
                            {Object.keys(ICON_MAP).map(iconName => {
                                const IconComp = ICON_MAP[iconName];
                                return (
                                    <button
                                        key={iconName}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, icon: iconName })}
                                        className={`p-2.5 rounded-lg border transition-all ${(formData.icon || (type === 'Culture' ? 'Users' : 'Shield')) === iconName
                                            ? 'bg-indigo-500 text-white border-transparent shadow-lg scale-110'
                                            : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-indigo-500 hover:scale-105'
                                            }`}
                                        title={iconName}
                                    >
                                        <IconComp size={20} />
                                    </button>
                                );
                            })}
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
                            {item ? 'Save Changes' : `Create ${type}`}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

const LoreCard = ({ item, type, onEdit, onDelete }) => {
    const Icon = ICON_MAP[item.icon] || (type === 'culture' ? Users : Shield);

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl overflow-hidden group cursor-pointer"
        >
            <div className={`h-32 flex-center ${type === 'culture' ? 'bg-amber-500/10' : 'bg-cyan-500/10'}`}>
                <div className="w-16 h-16 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex-center text-[var(--text-primary)] group-hover:scale-110 transition-transform shadow-lg">
                    <Icon size={28} />
                </div>
            </div>
            <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold font-outfit text-[var(--text-primary)]">{item.name}</h3>
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${type === 'culture' ? 'bg-amber-500/10 text-amber-500' : 'bg-cyan-500/10 text-cyan-500'}`}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                    </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed mb-4">
                    {item.desc || `Explore the unique traditions, values, and history of the ${item.name} ${type}.`}
                </p>
                <div className="flex items-center gap-3 pt-5 border-t border-[var(--border-color)]/30">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                        className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-[1.25rem] hover:border-indigo-500 active:scale-95 transition-all text-xs font-black uppercase tracking-widest text-[var(--accent-primary)]"
                    >
                        <Edit2 size={16} />
                        Edit
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDelete(item.id); }}
                        className="btn-delete flex-center w-14 h-14"
                        aria-label="Delete lore entry"
                    >
                        <Trash2 size={24} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

const LoreGrid = () => {
    const { cultures, religions, addCulture, updateCulture, deleteCulture, addReligion, updateReligion, deleteReligion } = useStore();
    const [activeTab, setActiveTab] = useState('cultures');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const items = (activeTab === 'cultures' ? (cultures || []) : (religions || []));
    const displayItems = items.filter(item =>
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.desc?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const type = activeTab === 'cultures' ? 'Culture' : 'Religion';

    const handleSave = (itemData) => {
        if (activeTab === 'cultures') {
            if (editingItem) {
                updateCulture(editingItem.id, itemData);
            } else {
                addCulture(itemData);
            }
        } else {
            if (editingItem) {
                updateReligion(editingItem.id, itemData);
            } else {
                addReligion(itemData);
            }
        }
        setEditingItem(null);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setModalOpen(true);
    };

    const handleDelete = (id) => {
        const itemType = activeTab === 'cultures' ? 'culture' : 'religion';
        console.log(`[LoreGrid] handleDelete called for ${itemType} with ID:`, id);
        if (activeTab === 'cultures') {
            deleteCulture(id);
        } else {
            deleteReligion(id);
        }
    };

    return (
        <div className="p-8 h-full overflow-y-auto no-scrollbar">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold font-outfit mb-1">World Lore</h1>
                        <p className="text-[var(--text-secondary)]">Define the cultures, religions, and social structures of your world.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                        {/* Search Bar */}
                        <div className="flex-1 md:flex-none min-w-[240px] flex justify-center items-center gap-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl px-6 py-3 focus-within:border-[var(--accent-primary)] transition-all">
                            <Search size={16} className="text-[var(--text-secondary)]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Search ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}...`}
                                className="bg-transparent text-sm text-[var(--text-primary)] focus:outline-none placeholder:text-[var(--text-disabled)] text-center w-40"
                            />
                        </div>

                        <div className="flex bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-color)]">
                            <button
                                onClick={() => setActiveTab('cultures')}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'cultures' ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                            >
                                Cultures
                            </button>
                            <button
                                onClick={() => setActiveTab('religions')}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'religions' ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                            >
                                Religions
                            </button>
                        </div>
                        <button
                            onClick={() => { setEditingItem(null); setModalOpen(true); }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all whitespace-nowrap"
                        >
                            <Plus size={18} />
                            Add {type}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {displayItems.map(item => (
                        <LoreCard
                            key={item.id}
                            item={item}
                            type={activeTab === 'cultures' ? 'culture' : 'religion'}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                    {displayItems.length === 0 && (
                        <div className="col-span-full py-20 text-center opacity-50 border-2 border-dashed border-[var(--border-color)] rounded-3xl">
                            <p className="text-lg font-medium mb-2">No {activeTab} found</p>
                            <p className="text-sm">Create your first entry to start building your world.</p>
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {modalOpen && (
                    <LoreModal
                        item={editingItem}
                        type={type}
                        onClose={() => { setModalOpen(false); setEditingItem(null); }}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default LoreGrid;
