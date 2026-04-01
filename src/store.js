import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

/**
 * Story Engine Store v7.5 - Dynamic Timeline Geometry
 */
export const useStore = create((set, get) => ({
    // --- Narrative Entropy (Atomic State) ---
    projectName: 'Untitled Story',
    author: '',
    storyTheme: { genre: 'Fantasy', premise: '', tone: 'Epic', tags: [] },
    chapters: [],
    scenes: [],
    acts: [],
    characters: [],
    locations: [],
    cultures: [],
    religions: [],

    // --- Systems State ---
    currentChapterId: null,
    isSidebarOpen: true,
    isDistractionFree: false,
    isAetherisOpen: false,
    isInitialized: false,
    isSaving: false,
    hasUnsavedChanges: false, // New: UI Warning control
    fontSize: 18,
    theme: 'dark',
    activeTab: 'editor',

    // --- Intelligence Feed ---
    aetherisSettings: { model: 'Balanced', creativity: 0.7, provider: 'openai', openaiApiKey: '', geminiApiKey: '', brainMode: 'OpenAI' },
    chatHistory: [{ role: 'assistant', content: "Timeline Coordination Systems online." }],

    // --- Lifecycle Interface ---
    init: async () => {
        console.log("[Store] Initializing Global Story Matrix...");
        try {
            const [chapters, acts, scenes, chars, locs, cultures, religions, meta] = await Promise.all([
                get().loadChapters(),
                get().loadActs(),
                get().loadScenes(),
                get().loadCharacters(),
                get().loadLocations(),
                get().loadWorldItems('culture'),
                get().loadWorldItems('religion'),
                invoke('get_project_metadata', { id: 1 })
            ]);

            // Mirror Recovery: If something exists in draft but not in DB
            const phantomDraft = await invoke('get_setting', { key: 'aetheris-mirror-draft' });
            if (phantomDraft) {
                try {
                    const { id, content, timestamp } = JSON.parse(phantomDraft);
                    console.log(`[Store] Neural reconstitution: Recovery draft found for ID ${id}`);
                    set(s => ({
                        chapters: s.chapters.map(c => String(c.id) === String(id) ? { ...c, content } : c)
                    }));
                } catch (e) {
                    console.error("[Store] Draft parse failure:", e);
                }
            }
            
            // Load Settings
            const savedAetherisSettings = await invoke('get_setting', { key: 'aetheris-settings' });
            if (savedAetherisSettings) {
                try {
                    const parsed = JSON.parse(savedAetherisSettings);
                    set({ aetherisSettings: parsed });
                    
                    // Sync keys to Neural Engine
                    import('./core/ai/manager').then(({ aiManager }) => {
                        if (parsed.openaiApiKey) aiManager.setApiKey(parsed.openaiApiKey, 'openai');
                        if (parsed.geminiApiKey) aiManager.setApiKey(parsed.geminiApiKey, 'gemini');
                        if (parsed.provider) aiManager.setProvider(parsed.provider);
                    }).catch(console.error);
                } catch (e) {
                    console.error("[Store] Settings parse failure:", e);
                }
            }

            if (meta) {
                set({
                    projectName: meta.name,
                    author: meta.author || '',
                    storyTheme: {
                        genre: meta.theme_genre,
                        premise: meta.theme_premise,
                        tone: meta.theme_tone,
                        tags: []
                    }
                });
            }
            
            const savedSize = await invoke('get_setting', { key: 'aetheris-font-size' });
            if (savedSize) set({ fontSize: parseInt(savedSize) });

            const savedTab = await invoke('get_setting', { key: 'aetheris-active-tab' });
            if (savedTab) set({ activeTab: savedTab });

            const savedChapter = await invoke('get_setting', { key: 'aetheris-current-chapter' });
            if (savedChapter && get().chapters.some(c => String(c.id) === String(savedChapter))) {
                set({ currentChapterId: String(savedChapter) });
            }

            // CRITICAL SYNC TRIGGERS
            const flushStore = () => {
                if (get().hasUnsavedChanges) {
                    console.log("[Store] Pulse-syncing data to disk...");
                    get().forceSave();
                }
            };

            // iOS-native: UIApplicationDidEnterBackground (reliable in WKWebView)
            // Rust emits this event via NSNotificationCenter before OS suspends the process.
            listen('app-did-enter-background', () => {
                console.log('[Store] iOS background signal received — flushing to SQLite.');
                get().forceSave();
            }).catch(console.error);

            // Web-level fallbacks (work on desktop / macOS, less reliable on iOS)
            window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushStore(); });
            window.addEventListener('pagehide', flushStore);
            window.addEventListener('blur', flushStore);

            set({ isInitialized: true });
        } catch (e) {
            console.error("[Store] Sync disruption:", e);
            set({ isInitialized: true });
        }
    },

    setFontSize: async (size) => {
        const newSize = Math.max(12, Math.min(48, size));
        set({ fontSize: newSize });
        await invoke('set_setting', { key: 'aetheris-font-size', value: newSize.toString() });
    },

    setAiProvider: async (provider) => {
        const updated = { ...get().aetherisSettings, provider };
        set({ aetherisSettings: updated });
        await invoke('set_setting', { key: 'aetheris-settings', value: JSON.stringify(updated) });
        
        // Immediate sync to Neural Engine
        import('./core/ai/manager').then(({ aiManager }) => {
            aiManager.setProvider(provider);
        }).catch(console.error);
    },

    setApiKey: async (key, provider = 'openai') => {
        const updated = { ...get().aetherisSettings };
        if (provider === 'openai') updated.openaiApiKey = key;
        if (provider === 'gemini') updated.geminiApiKey = key;
        set({ aetherisSettings: updated });
        await invoke('set_setting', { key: 'aetheris-settings', value: JSON.stringify(updated) });

        // Immediate sync to Neural Engine
        import('./core/ai/manager').then(({ aiManager }) => {
            aiManager.setApiKey(key, provider);
        }).catch(console.error);
    },

    updateAetherisSettings: async (updates) => {
        const updated = { ...get().aetherisSettings, ...updates };
        set({ aetherisSettings: updated });
        await invoke('set_setting', { key: 'aetheris-settings', value: JSON.stringify(updated) });
    },


    // --- Chapter Matrix ---
    loadChapters: async () => {
        try {
            const data = await invoke('get_chapters', { project_id: 1 });
            if (data && data.length > 0) {
                const list = data.map(c => ({ ...c, id: c.id.toString() }));
                set({ chapters: list, currentChapterId: list[0].id });
            } else { await get().addChapter(); }
        } catch (e) {
            console.error(e);
            set({ chapters: [{ id: '1', title: 'Chapter 1', content: '' }], currentChapterId: '1' });
        }
    },

    addChapter: async () => {
        set({ isSaving: true });
        const title = `Chapter ${get().chapters.length + 1}`;
        try {
            const id = await invoke('add_chapter', { project_id: 1, title });
            const idStr = id.toString();
            set(state => ({
                chapters: [...state.chapters, { id: idStr, title, content: '' }],
                currentChapterId: idStr,
                activeTab: 'editor',
                isSaving: false
            }));
            await invoke('set_setting', { key: 'aetheris-current-chapter', value: idStr });
        } catch (e) {
            console.error("[Store] Add Chapter fail:", e);
            const tempId = `temp-${Date.now()}`;
            set(state => ({
                chapters: [...state.chapters, { id: tempId, title, content: '' }],
                currentChapterId: tempId,
                activeTab: 'editor',
                isSaving: false
            }));
        }
    },

    setActiveTab: async (tab) => {
        if (get().hasUnsavedChanges) await get().forceSave();
        set({ activeTab: tab });
        await invoke('set_setting', { key: 'aetheris-active-tab', value: tab });
    },

    setCurrentChapterId: async (id) => {
        if (get().hasUnsavedChanges) await get().forceSave();
        const idStr = String(id);
        set({ currentChapterId: idStr, activeTab: 'editor' });
        await invoke('set_setting', { key: 'aetheris-current-chapter', value: idStr });
    },

    // Debounce timer for auto-save
    _saveTimeout: null,

    forceSave: async () => {
        const id = get().currentChapterId;
        const chapter = get().chapters.find(c => c.id === id);
        if (id && chapter && !id.startsWith('temp-')) {
            set({ isSaving: true, hasUnsavedChanges: false });
            try {
                await invoke('save_chapter', { id: parseInt(id), content: chapter.content });
                set({ lastSaved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
            } catch (e) {
                console.error("[Store] Force save fail:", e);
                set({ hasUnsavedChanges: true });
            } finally {
                set({ isSaving: false });
            }
        }
    },

    updateChapterContent: (content) => {
        const id = get().currentChapterId;
        if (!id) return;

        // UI Mirror (Zustand)
        set(state => ({
            chapters: state.chapters.map(c => String(c.id) === String(id) ? { ...c, content } : c),
            isSaving: true,
            hasUnsavedChanges: true
        }));

        // Mirror Sync (SQLite fallback for mobile safety)
        invoke('set_setting', { 
            key: 'aetheris-mirror-draft', 
            value: JSON.stringify({
                id,
                content,
                timestamp: Date.now()
            })
        }).catch(e => console.error("[Store] Mirror sync fail:", e));

        if (get()._saveTimeout) clearTimeout(get()._saveTimeout);
        const timeout = setTimeout(async () => {
            const currentId = get().currentChapterId;
            if (currentId && !String(currentId).startsWith('temp-')) {
                try {
                    await invoke('save_chapter', { id: parseInt(currentId), content });
                    set({
                        hasUnsavedChanges: false,
                        lastSaved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    });
                    // Clear mirror on successful DB sync
                    await invoke('set_setting', { key: 'aetheris-mirror-draft', value: '' });
                } catch (e) {
                    console.error("[Store] Auto-save fail:", e);
                } finally {
                    set({ isSaving: false });
                }
            } else {
                set({ isSaving: false });
            }
        }, 300);
        set({ _saveTimeout: timeout });
    },

    renameChapter: async (id, title) => {
        set(state => ({
            chapters: state.chapters.map(c => c.id === id ? { ...c, title } : c),
            isSaving: true,
            hasUnsavedChanges: true
        }));

        if (get()._renameTimeout) clearTimeout(get()._renameTimeout);
        const timeout = setTimeout(async () => {
            if (id && !id.startsWith('temp-')) {
                try {
                    await invoke('rename_chapter', { id: parseInt(id), title });
                    set({
                        hasUnsavedChanges: false,
                        lastSaved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    });
                } catch (e) {
                    console.error(e);
                } finally {
                    set({ isSaving: false });
                }
            } else {
                set({ isSaving: false });
            }
        }, 1000);
        set({ _renameTimeout: timeout });
    },

    deleteChapter: async (id) => {
        const idStr = String(id);
        set(state => {
            const remaining = state.chapters.filter(c => String(c.id) !== idStr);
            const newCurrent = state.currentChapterId === idStr ? (remaining[0]?.id || null) : state.currentChapterId;
            return { chapters: remaining, currentChapterId: newCurrent };
        });

        if (!idStr.startsWith('temp-')) {
            try { await invoke('delete_chapter', { id: parseInt(idStr) }); } catch (e) { console.error(e) }
        }
    },

    // --- Dynamic Act System (Event Folders) ---
    // ... (rest of the functions remain the same)
    loadActs: async () => {
        try {
            const data = await invoke('get_acts', { project_id: 1 });
            if (data && data.length > 0) {
                set({ acts: data.map(a => ({ ...a, id: a.id.toString() })) });
            } else {
                console.log("[Acts] Matrix empty. Initializing defaults.");
                await get().addAct('Act I', 'Departure');
                await get().addAct('Act II', 'Initiation');
                await get().addAct('Act III', 'Return');
            }
        } catch (e) {
            console.error("[Acts] Sync Fail:", e);
            set({
                acts: [
                    { id: '1', title: 'Act I', subtitle: 'Departure' },
                    { id: '2', title: 'Act II', subtitle: 'Initiation' },
                    { id: '3', title: 'Act III', subtitle: 'Return' }
                ]
            });
        }
    },

    addAct: async (title, subtitle = '', color = 'indigo') => {
        try {
            const id = await invoke('add_act', { project_id: 1, title, subtitle, color });
            const idStr = id.toString();
            const newAct = { id: idStr, title, subtitle, color, order_index: get().acts.length + 1 };
            set(state => ({ acts: [...state.acts, newAct] }));
            return idStr;
        } catch (e) {
            console.error("[Acts] Addition disruptive error:", e);
            const tempId = `temp-${Date.now()}`;
            set(state => ({ acts: [...state.acts, { id: tempId, title, subtitle, color }] }));
            return tempId;
        }
    },

    updateAct: async (id, updates) => {
        set(state => ({ acts: state.acts.map(a => a.id === id ? { ...a, ...updates } : a) }));
        const act = get().acts.find(a => a.id === id);
        if (act && !id.startsWith('temp-')) {
            try {
                await invoke('update_act', { id: parseInt(id), title: act.title, subtitle: act.subtitle || '', color: act.color || 'indigo' });
            } catch (e) { console.error(e); }
        }
    },

    deleteAct: async (id) => {
        set(state => ({ acts: state.acts.filter(a => String(a.id) !== String(id)) }));
        if (!id.startsWith('temp-')) {
            try { await invoke('delete_act', { id: parseInt(id) }); } catch (e) { console.error(e); }
        }
    },

    // --- Narrative Thread (Timeline Events) ---
    loadScenes: async () => {
        try {
            const data = await invoke('get_scenes', { project_id: 1 });
            if (data) {
                set({ scenes: data.map(s => ({ ...s, id: s.id.toString(), type: s.scene_type || 'Standard' })) });
            }
        } catch (e) { console.error(e); }
    },

    addScene: async (act, title, initialData = {}) => {
        console.log("[Store] Initializing Event Sequence for Act:", act);
        const tempId = `temp-${Date.now()}`;
        const newScene = {
            id: tempId, title: title || 'Untitled Event', summary: initialData.summary || '', act: String(act),
            pov: initialData.pov || '', setting: initialData.setting || '', status: initialData.status || 'Draft',
            type: initialData.type || 'Standard', order_index: get().scenes.length
        };

        set(state => ({ scenes: [...state.scenes, newScene] }));

        try {
            const dbId = await invoke('add_scene', {
                project_id: 1,
                title: newScene.title,
                summary: newScene.summary,
                act: String(newScene.act),
                pov: newScene.pov,
                setting: newScene.setting,
                status: newScene.status,
                scene_type: newScene.type
            });
            const realId = dbId.toString();
            set(state => ({ scenes: state.scenes.map(s => s.id === tempId ? { ...s, id: realId } : s) }));
            return realId;
        } catch (e) {
            console.error("[Store] Critical Creation Fail:", e);
            return tempId;
        }
    },

    updateScene: async (id, updates) => {
        set(state => ({ scenes: state.scenes.map(s => String(s.id) === String(id) ? { ...s, ...updates } : s) }));
        if (!id.toString().startsWith('temp-')) {
            const scene = get().scenes.find(s => String(s.id) === String(id));
            if (scene) {
                try {
                    await invoke('update_scene', {
                        id: parseInt(id), title: scene.title, summary: scene.summary || '', act: String(scene.act),
                        pov: scene.pov || '', setting: scene.setting || '', status: scene.status || 'Draft', scene_type: scene.type || 'Standard'
                    });
                } catch (e) { console.error("[Store] Persist Fail:", e) }
            }
        }
    },

    deleteScene: async (id) => {
        set(state => ({
            scenes: state.scenes.filter(s => String(s.id) !== String(id))
        }));
        if (!id.toString().startsWith('temp-')) {
            try {
                await invoke('delete_scene', { id: parseInt(id) });
            } catch (e) { console.error("[Store] Deletion Hard Fail:", e) }
        }
    },

    // --- Narrative Entropy (World Items) ---
    loadCharacters: async () => {
        try {
            const data = await invoke('get_characters', { project_id: 1 });
            set({ characters: data.map(c => ({ ...c, id: String(c.id) })) });
        } catch (e) { console.error(e); }
    },
    addCharacter: async (char) => {
        const tempId = `temp-${Date.now()}`;
        set(s => ({ characters: [...s.characters, { ...char, id: tempId }] }));
        try {
            const id = await invoke('save_character', { character: { ...char, id: 0, project_id: 1, traits: char.traits || '' } });
            set(s => ({ characters: s.characters.map(c => c.id === tempId ? { ...c, id: String(id) } : c) }));
        } catch (e) { console.error(e); }
    },
    updateCharacter: async (id, char) => {
        set(s => ({ characters: s.characters.map(c => String(c.id) === String(id) ? { ...c, ...char } : c) }));
        if (!String(id).startsWith('temp-')) {
            try {
                const existing = get().characters.find(c => String(c.id) === String(id));
                await invoke('save_character', { character: { ...existing, id: parseInt(id), project_id: 1, traits: existing.traits || '' } });
            } catch (e) { console.error(e); }
        }
    },
    deleteCharacter: async (id) => {
        const idStr = String(id);
        set(s => ({ characters: s.characters.filter(c => String(c.id) !== idStr) }));
        if (!idStr.startsWith('temp-')) {
            try { await invoke('delete_character', { id: parseInt(idStr) }); } catch (e) { console.error(e); }
        }
    },

    loadLocations: async () => {
        try {
            const data = await invoke('get_locations', { project_id: 1 });
            set({ locations: data.map(l => ({ ...l, id: String(l.id) })) });
        } catch (e) { console.error(e); }
    },
    addLocation: async (loc) => {
        const tempId = `temp-${Date.now()}`;
        set(s => ({ locations: [...s.locations, { ...loc, id: tempId }] }));
        try {
            const id = await invoke('save_location', { location: { ...loc, id: 0, project_id: 1, importance: loc.importance || '' } });
            set(s => ({ locations: s.locations.map(l => l.id === tempId ? { ...l, id: String(id) } : l) }));
        } catch (e) { console.error(e); }
    },
    updateLocation: async (id, loc) => {
        set(s => ({ locations: s.locations.map(l => String(l.id) === String(id) ? { ...l, ...loc } : l) }));
        if (!String(id).startsWith('temp-')) {
            try {
                const existing = get().locations.find(l => String(l.id) === String(id));
                await invoke('save_location', { location: { ...existing, id: parseInt(id), project_id: 1, importance: existing.importance || '' } });
            } catch (e) { console.error(e); }
        }
    },
    deleteLocation: async (id) => {
        const idStr = String(id);
        set(s => ({ locations: s.locations.filter(l => String(l.id) !== idStr) }));
        if (!idStr.startsWith('temp-')) {
            try { await invoke('delete_location', { id: parseInt(idStr) }); } catch (e) { console.error(e); }
        }
    },

    loadWorldItems: async (type) => {
        try {
            const data = await invoke('get_world_items', { project_id: 1, item_type: type });
            const list = data.map(item => ({ ...item, id: String(item.id) }));
            if (type === 'culture') set({ cultures: list });
            else if (type === 'religion') set({ religions: list });
        } catch (e) { console.error(e); }
    },
    addCulture: async (c) => {
        const tempId = `temp-${Date.now()}`;
        set(s => ({ cultures: [...(s.cultures || []), { ...c, id: tempId }] }));
        try {
            const id = await invoke('save_world_item', { item: { ...c, id: 0, project_id: 1, item_type: 'culture' } });
            set(s => ({ cultures: s.cultures.map(item => item.id === tempId ? { ...item, id: String(id) } : item) }));
        } catch (e) { console.error(e); }
    },
    updateCulture: async (id, c) => {
        set(s => ({ cultures: s.cultures.map(item => String(item.id) === String(id) ? { ...item, ...c } : item) }));
        if (!String(id).startsWith('temp-')) {
            try {
                const existing = get().cultures.find(item => String(item.id) === String(id));
                await invoke('save_world_item', { item: { ...existing, id: parseInt(id), project_id: 1, item_type: 'culture' } });
            } catch (e) { console.error(e); }
        }
    },
    deleteCulture: async (id) => {
        const idStr = String(id);
        set(s => ({ cultures: (s.cultures || []).filter(item => String(item.id) !== idStr) }));
        if (!idStr.startsWith('temp-')) {
            try { await invoke('delete_world_item', { id: parseInt(idStr) }); } catch (e) { console.error(e); }
        }
    },

    addReligion: async (r) => {
        const tempId = `temp-${Date.now()}`;
        set(s => ({ religions: [...(s.religions || []), { ...r, id: tempId }] }));
        try {
            const id = await invoke('save_world_item', { item: { ...r, id: 0, project_id: 1, item_type: 'religion' } });
            set(s => ({ religions: s.religions.map(item => item.id === tempId ? { ...item, id: String(id) } : item) }));
        } catch (e) { console.error(e); }
    },
    updateReligion: async (id, r) => {
        set(s => ({ religions: s.religions.map(item => String(item.id) === String(id) ? { ...item, ...r } : item) }));
        if (!String(id).startsWith('temp-')) {
            try {
                const existing = get().religions.find(item => String(item.id) === String(id));
                await invoke('save_world_item', { item: { ...existing, id: parseInt(id), project_id: 1, item_type: 'religion' } });
            } catch (e) { console.error(e); }
        }
    },
    deleteReligion: async (id) => {
        const idStr = String(id);
        set(s => ({ religions: (s.religions || []).filter(item => String(item.id) !== idStr) }));
        if (!idStr.startsWith('temp-')) {
            try { await invoke('delete_world_item', { id: parseInt(idStr) }); } catch (e) { console.error(e); }
        }
    },

    updateStoryTheme: async (updates) => {
        set(s => ({ storyTheme: { ...s.storyTheme, ...updates } }));
        const t = get().storyTheme;
        try {
            await invoke('update_project_theme', { id: 1, genre: t.genre, premise: t.premise, tone: t.tone });
        } catch (e) { console.error(e); }
    },

    // --- Global Interface ---
    toggleSidebar: () => set(s => ({ isSidebarOpen: !s.isSidebarOpen })),
    toggleDistractionFree: () => set(s => ({ isDistractionFree: !s.isDistractionFree })),
    setProjectName: (name) => {
        set({ projectName: name });
        invoke('update_project_metadata', { id: 1, name, author: get().author }).catch(console.error);
    },
    setAuthor: (author) => {
        set({ author });
        invoke('update_project_metadata', { id: 1, name: get().projectName, author }).catch(console.error);
    },
}));
