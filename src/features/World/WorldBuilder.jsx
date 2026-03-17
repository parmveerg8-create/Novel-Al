import React, { useState, useEffect } from 'react';
import {
    Map as MapIcon,
    Maximize2,
    Layers,
    Navigation,
    Anchor,
    Mountain,
    Home,
    Plus,
    MousePointer2,
    X,
    Edit2,
    Trash2,
    MapPin,
    Castle,
    Trees,
    Building,
    Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';

const LOCATION_ICONS = {
    city: Building,
    port: Anchor,
    mountain: Mountain,
    village: Home,
    castle: Castle,
    forest: Trees,
    landmark: MapPin
};

const LocationModal = ({ location, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: location?.name || '',
        type: location?.type || 'city',
        x: location?.x ?? 50,
        y: location?.y ?? 50,
        description: location?.description || '',
        significance: location?.significance || ''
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
                        {location?.id ? 'Edit Location' : 'New Location'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Location Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                            placeholder="e.g., Cloud-Port Azura"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Type</label>
                        <select
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                        >
                            <option value="city">City</option>
                            <option value="port">Port</option>
                            <option value="mountain">Mountain</option>
                            <option value="village">Village</option>
                            <option value="castle">Castle</option>
                            <option value="forest">Forest</option>
                            <option value="landmark">Landmark</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-2">X Position (%)</label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={formData.x}
                                onChange={(e) => setFormData({ ...formData, x: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2">Y Position (%)</label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={formData.y}
                                onChange={(e) => setFormData({ ...formData, y: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500 min-h-[100px] resize-none"
                            placeholder="Describe this location..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">Story Significance</label>
                        <textarea
                            value={formData.significance}
                            onChange={(e) => setFormData({ ...formData, significance: e.target.value })}
                            className="w-full px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl focus:outline-none focus:border-indigo-500 min-h-[80px] resize-none"
                            placeholder="Why is this location important to your story?"
                        />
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
                            {location?.id ? 'Save Changes' : 'Create Location'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

const MapMarker = ({ location, onEdit, onDelete, isActive, onToggle }) => {
    const Icon = LOCATION_ICONS[location.type] || MapPin;

    // Explicit handlers
    const handleEditClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onEdit(location);
    };

    const handleDeleteClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('[MapMarker] Delete clicked for location:', location.id, location.name);
        onDelete(location.id);
    };

    const handleMarkerClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle(location.id);
    };

    return (
        <div
            className="absolute z-10 touch-none"
            style={{
                left: `${location.x}%`,
                top: `${location.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isActive ? 50 : 10
            }}
            onClick={handleMarkerClick}
        >
            <div className="flex flex-col items-center">
                <div className={`
                    w-12 h-12 md:w-14 md:h-14 rounded-full flex-center shadow-lg border-2 transition-transform cursor-pointer
                    ${isActive
                        ? 'bg-indigo-600 border-white text-white scale-110'
                        : 'bg-white border-indigo-600 text-indigo-600 hover:scale-105'
                    }
                `}>
                    <Icon size={isActive ? 28 : 24} />
                </div>

                {/* Always show menu if active */}
                <AnimatePresence>
                    {isActive && (
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="mt-3 cursor-default"
                            onClick={(e) => e.stopPropagation()} // Prevent map clicks when clicking menu
                        >
                            <div className="p-4 bg-[var(--bg-secondary)] border-2 border-[var(--border-color)] rounded-2xl text-[var(--text-primary)] shadow-2xl min-w-[180px]">
                                <div className="mb-3 text-center font-black text-base truncate">{location.name}</div>
                                <div className="flex gap-2 justify-center">
                                    <button
                                        type="button"
                                        onClick={handleEditClick}
                                        className="flex-1 px-3 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 font-bold text-xs"
                                        title="Edit Location"
                                    >
                                        <Edit2 size={14} />
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleDeleteClick}
                                        className="flex-1 px-3 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2 font-bold text-xs"
                                        title="Delete Location"
                                    >
                                        <Trash2 size={14} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const WorldBuilder = () => {
    const { locations, addLocation, updateLocation, deleteLocation } = useStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState(null);
    const [activeMarkerId, setActiveMarkerId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const mapRef = React.useRef(null);

    const filteredLocations = searchQuery.trim()
        ? (locations || []).filter(l => l.name?.toLowerCase().includes(searchQuery.toLowerCase()))
        : [];

    // Close marker menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            // Logic handled by map click, but safe fallback
        };
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, [activeMarkerId]);

    const handleSave = (locationData) => {
        console.log('[WorldBuilder] Saving location data:', locationData);
        if (editingLocation && editingLocation.id) {
            updateLocation(editingLocation.id, locationData);
        } else {
            addLocation(locationData);
        }
        setEditingLocation(null);
    };

    const handleEdit = (location) => {
        setEditingLocation(location);
        setActiveMarkerId(null); // Close menu
        setModalOpen(true);
    };

    const handleDelete = (id) => {
        // Direct deletion for smoother mobile UX, state filter handles UI removal instantly
        deleteLocation(id);
        setActiveMarkerId(null);
    };

    const handleSearchSelect = (loc) => {
        setActiveMarkerId(loc.id);
        setSearchQuery('');
    };

    const handleMapClick = (e) => {
        // If clicking a marker or menu, do nothing (stopPropagation handled there)
        if (e.target.closest('.group') || e.target.closest('button')) {
            return;
        }

        // If menu is open, close it
        if (activeMarkerId) {
            setActiveMarkerId(null);
            return;
        }

        // Get coordinates relative to map container
        if (mapRef.current) {
            const rect = mapRef.current.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;

            console.log(`[WorldBuilder] Map Click Coords: ${x.toFixed(2)}, ${y.toFixed(2)}`);

            // Always create if clicking map bounds
            // Using safe parsing for coordinates
            const safeX = isNaN(x) ? 50 : Math.round(x);
            const safeY = isNaN(y) ? 50 : Math.round(y);

            // Clamp to visible area
            const clampedX = Math.max(0, Math.min(100, safeX));
            const clampedY = Math.max(0, Math.min(100, safeY));

            setEditingLocation({
                name: '',
                type: 'city',
                x: clampedX,
                y: clampedY,
                description: '',
                significance: ''
            });
            setModalOpen(true);
        }
    };

    return (
        <div className="p-8 h-full bg-[var(--bg-primary)] flex flex-col overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 shrink-0 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-outfit mb-1">World Atlas</h1>
                    <p className="text-xs md:text-sm text-[var(--text-secondary)]">Manage your story locations.</p>
                </div>
                <div className="flex items-center gap-2 md:gap-3 relative z-30 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <div className="flex justify-center items-center gap-2 w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 focus-within:border-[var(--accent-primary)] transition-all">
                            <Search size={16} className="text-[var(--text-secondary)]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search Locations..."
                                className="bg-transparent text-sm text-[var(--text-primary)] focus:outline-none placeholder:text-[var(--text-disabled)] text-center w-full"
                            />
                        </div>

                        {/* Search Results Dropdown */}
                        <AnimatePresence>
                            {searchQuery && filteredLocations.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                                >
                                    {filteredLocations.map(loc => (
                                        <button
                                            key={loc.id}
                                            onClick={() => handleSearchSelect(loc)}
                                            className="w-full text-left px-4 py-3 hover:bg-[var(--bg-tertiary)] transition-colors border-b border-[var(--border-color)] last:border-0 flex items-center gap-2"
                                        >
                                            <MapPin size={14} className="text-[var(--accent-primary)]" />
                                            <span className="text-sm font-medium text-[var(--text-primary)]">{loc.name}</span>
                                            <span className="text-xs text-[var(--text-secondary)] ml-auto uppercase tracking-wider">{loc.type.charAt(0).toUpperCase() + loc.type.slice(1)}</span>
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        onClick={() => {
                            setEditingLocation({
                                name: '',
                                type: 'city',
                                x: 50,
                                y: 50,
                                description: '',
                                significance: ''
                            });
                            setModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all"
                    >
                        <Plus size={18} />
                        New Location
                    </button>
                </div>
            </div>

            <div
                ref={mapRef}
                onClick={handleMapClick}
                className="flex-1 bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-color)] relative overflow-hidden shadow-2xl cursor-crosshair"
            >
                {/* Background Grid - visual only, pointer-events-none to let clicks pass to mapRef */}
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#4f46e5_0%,transparent_50%)]" />
                    <div className="grid h-full w-full grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] border-t border-l border-[rgba(255,255,255,0.05)]">
                        {Array.from({ length: 400 }).map((_, i) => (
                            <div key={i} className="border-r border-b border-[rgba(255,255,255,0.05)]" />
                        ))}
                    </div>
                </div>

                {/* Map Markers */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Markers wrapper is absolutely positioned but pointer-events-none to allow clicks through empty spaces */}
                    {/* But markers themselves must have pointer-events-auto */}
                    {locations.map(loc => (
                        <div key={loc.id} className="pointer-events-auto">
                            <MapMarker
                                location={loc}
                                isActive={activeMarkerId === loc.id}
                                onToggle={(id) => setActiveMarkerId(activeMarkerId === id ? null : id)}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        </div>
                    ))}
                </div>

                {/* Empty State / Prompt */}
                {locations.length === 0 && (
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 text-xs font-medium text-white/80 pointer-events-none">
                        Click anywhere to add your first location
                    </div>
                )}

                {/* Count */}
                <div className="absolute bottom-6 right-6 bg-[var(--bg-tertiary)] border border-[var(--border-color)] px-4 py-2 rounded-xl text-xs font-bold pointer-events-none text-[var(--text-secondary)]">
                    {locations.length} Locations
                </div>
            </div>

            <AnimatePresence>
                {modalOpen && (
                    <LocationModal
                        location={editingLocation}
                        onClose={() => { setModalOpen(false); setEditingLocation(null); }}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </div >
    );
};

export default WorldBuilder;
