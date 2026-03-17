import React from 'react';
import { motion } from 'framer-motion';
import {
    Shield,
    Zap,
    WifiOff,
    Wifi,
    HardDrive,
    Cpu,
    Database,
    Lock,
    Trash2,
    BookOpen,
    Users
} from 'lucide-react';
import { useStore } from '../../store';

const SettingItem = ({ icon: Icon, title, desc, children }) => (
    <div className="flex items-start justify-between p-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-2xl transition-all hover:border-[var(--accent-primary)]/30 group">
        <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-indigo-500/5 text-indigo-400 group-hover:scale-110 transition-transform">
                <Icon size={20} />
            </div>
            <div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">{title}</h4>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1 max-w-[280px] leading-relaxed">{desc}</p>
            </div>
        </div>
        <div className="flex items-center">
            {children}
        </div>
    </div>
);

const SettingsPanel = () => {
    const {
        aetherisSettings, setAiProvider, setApiKey,
        projectName, setProjectName,
        author, setAuthor,
        storyTheme, updateStoryTheme
    } = useStore();
    const [localApiKey, setLocalApiKey] = React.useState(aetherisSettings.apiKey || '');

    const handleProviderChange = async (e) => {
        const provider = e.target.value;
        setAiProvider(provider);

        // Import aiManager dynamically to avoid circular deps
        const { aiManager } = await import('../../core/ai/manager');
        await aiManager.setProvider(provider);
    };

    const handleApiKeyChange = (e) => {
        const key = e.target.value;
        setLocalApiKey(key);
    };

    const handleApiKeySave = async () => {
        setApiKey(localApiKey);
        const { aiManager } = await import('../../core/ai/manager');
        aiManager.setApiKey(localApiKey);
    };

    const genres = [
        'Dark Fantasy', 'Reincarnation', 'Horror', 'Romance', 'Sci-Fi',
        'Mystery', 'Thriller', 'Historical Fiction', 'Urban Fantasy',
        'LitRPG', 'Progression Fantasy', 'Slice of Life', 'Comedy',
        'Tragedy', 'Paranormal', 'Dystopian', 'Post-Apocalyptic',
        'Steampunk', 'Cyberpunk', 'Isekai', 'Cultivation', 'Xianxia'
    ];

    return (
        <div className="p-4 md:p-10 h-full overflow-y-auto no-scrollbar bg-[var(--bg-primary)]">
            <div className="max-w-3xl mx-auto space-y-8 md:space-y-12 pb-24">
                <header className="px-2">
                    <h1 className="text-3xl md:text-4xl font-black font-outfit mb-3 tracking-tight">App Configuration</h1>
                    <p className="text-sm md:text-base text-[var(--text-secondary)] font-medium opacity-80">Control your AI engine and writing preferences.</p>
                </header>

                <section className="space-y-4 px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                        <BookOpen size={12} className="text-[var(--accent-primary)]" />
                        Project Metadata
                    </h3>

                    <div className="space-y-3">
                        <SettingItem
                            icon={BookOpen}
                            title="Story Title"
                            desc="The main title of your project."
                        >
                            <input
                                type="text"
                                value={useStore(state => state.projectName)}
                                onChange={(e) => useStore.getState().setProjectName(e.target.value)}
                                className="bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[10px] md:text-xs rounded-xl px-3 py-2 outline-none w-56 focus:border-[var(--accent-primary)] transition-all font-bold"
                            />
                        </SettingItem>
                        <SettingItem
                            icon={Users}
                            title="Author Name"
                            desc="Your pen name or real name."
                        >
                            <input
                                type="text"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                placeholder="Enter Author Name"
                                className="bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[10px] md:text-xs rounded-xl px-3 py-2 outline-none w-56 focus:border-[var(--accent-primary)] transition-all font-bold"
                            />
                        </SettingItem>
                    </div>
                </section>

                <section className="space-y-4 px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                        <Zap size={12} className="text-amber-500" />
                        AI Neural Connectivity
                    </h3>

                    <div className="space-y-3">
                        <SettingItem
                            icon={Cpu}
                            title="Universal Intelligence Mode"
                            desc="Aetheris automatically links to global neural networks when internet (WiFi/Data) is present."
                        >
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                <Globe size={12} />
                                <span className="text-[9px] font-black tracking-widest uppercase">Auto-Bridge Active</span>
                            </div>
                        </SettingItem>

                        <SettingItem
                            icon={Wifi}
                            title="Primary Neural Link (OpenAI)"
                            desc="Optional: Power the high-fidelity brain with GPT-4o."
                        >
                            <div className="flex gap-2">
                                <input
                                    type="password"
                                    value={aetherisSettings.openaiApiKey}
                                    onChange={(e) => setApiKey(e.target.value, 'openai')}
                                    placeholder="Enter Neural Link Key"
                                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[10px] md:text-xs rounded-xl px-3 py-2 outline-none w-48 focus:border-indigo-500"
                                />
                            </div>
                        </SettingItem>

                        <SettingItem
                            icon={Zap}
                            title="Hyper-Context Link (Gemini)"
                            desc="Optional: Power the analytical brain with Gemini 1.5 Pro."
                        >
                            <div className="flex gap-2">
                                <input
                                    type="password"
                                    value={aetherisSettings.geminiApiKey}
                                    onChange={(e) => setApiKey(e.target.value, 'gemini')}
                                    placeholder="Enter Hyperlink Key"
                                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[10px] md:text-xs rounded-xl px-3 py-2 outline-none w-48 focus:border-amber-500"
                                />
                            </div>
                        </SettingItem>

                        <SettingItem
                            icon={Shield}
                            title="Auto-Fallback (Offline)"
                            desc="When no internet is detected, Aetheris automatically switches to the private Local Core."
                        >
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                <Shield size={12} />
                                <span className="text-[9px] font-black tracking-widest uppercase">Secure</span>
                            </div>
                        </SettingItem>
                    </div>
                </section>

                <section className="space-y-4 px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                        <Database size={12} className="text-purple-500" />
                        Writing Preferences
                    </h3>

                    <div className="space-y-3">
                        <SettingItem
                            icon={BookOpen}
                            title="Preferred Genre"
                            desc="Aetheris will tailor suggestions to your genre."
                        >
                            <select
                                value={storyTheme.genre || 'Fantasy'}
                                onChange={(e) => updateStoryTheme({ genre: e.target.value })}
                                className="bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[10px] md:text-xs rounded-xl px-2 md:px-3 py-2 outline-none cursor-pointer hover:border-purple-500 transition-all max-w-[180px] font-bold"
                            >
                                {genres.map(genre => (
                                    <option key={genre} value={genre}>{genre}</option>
                                ))}
                            </select>
                        </SettingItem>
                    </div>
                </section>

                <section className="space-y-4 px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                        <Database size={12} className="text-blue-500" />
                        Data & Persistence
                    </h3>

                    <div className="space-y-3">
                        <SettingItem
                            icon={HardDrive}
                            title="Storage Status"
                            desc="SQLite 3. Local database."
                        >
                            <span className="text-[9px] font-black text-green-500 bg-green-500/10 px-2 py-1 rounded">ACTIVE</span>
                        </SettingItem>

                        <SettingItem
                            icon={Lock}
                            title="Encryption"
                            desc="Secure your manuscripts."
                        >
                            <button className="text-[9px] font-bold px-3 py-1.5 rounded-xl border border-[var(--border-color)] hover:border-indigo-500 transition-all">ENABLE</button>
                        </SettingItem>
                    </div>
                </section>

                <footer className="text-center pt-6 text-[9px] md:text-[10px] text-[var(--text-secondary)] font-medium opacity-50 px-2">
                    Aetheris Engine v1.0.0-standalone • High-Performance Native Desktop Build
                </footer>
            </div>
        </div>
    );
}

export default SettingsPanel;
