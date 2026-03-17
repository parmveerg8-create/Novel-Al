import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles,
    X,
    Send,
    Brain,
    Zap,
    MessageSquare,
    Settings2,
    ChevronDown,
    RefreshCw,
    Search,
    BookOpen,
    Globe,
    BarChart3,
    TrendingUp
} from 'lucide-react';
import { useStore } from '../store';
import { aiManager } from '../core/ai/manager';
import NovelRatingChart from './NovelRatingChart';

const AetherisCore = ({ isMobile }) => {
    const { toggleAetheris, chatHistory, addMessage } = useStore();
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [activeMode, setActiveMode] = useState('Creative');
    const [modelStatus, setModelStatus] = useState('idle'); // idle, loading, ready, error
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const chatEndRef = useRef(null);
    const settings = useStore(state => state.aetherisSettings);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory]);

    useEffect(() => {
        const handleStatus = () => setIsOnline(navigator.onLine);
        window.addEventListener('online', handleStatus);
        window.addEventListener('offline', handleStatus);
        return () => {
            window.removeEventListener('online', handleStatus);
            window.removeEventListener('offline', handleStatus);
        };
    }, []);

    // Sync settings with AI Manager reactively
    useEffect(() => {
        aiManager.setApiKey(settings.openaiApiKey, 'openai');
        aiManager.setApiKey(settings.geminiApiKey, 'gemini');
        aiManager.setProvider(settings.provider);
    }, [settings.openaiApiKey, settings.geminiApiKey, settings.provider]);

    // Initialize AI on mount
    useEffect(() => {
        const initAI = async () => {
            try {
                setModelStatus('loading');
                await aiManager.setProvider(settings.provider);
                setModelStatus('ready');
            } catch (err) {
                console.error('[Aetheris] Init failed:', err);
                setModelStatus('error');
            }
        };
        initAI();
    }, []);

    const handleSend = async () => {
        if (!input.trim() || isProcessing) return;

        const userMsg = input;
        setInput('');
        addMessage({ role: 'user', content: userMsg });
        setIsProcessing(true);

        try {
            // Ensure model is ready (only for local mode fallback)
            if (modelStatus !== 'ready' && !isOnline) {
                setModelStatus('loading');
                // The local init should ideally happen in the local-provider
                await aiManager.providers.local.init((progress) => {
                    setDownloadProgress(Math.round(progress.progress || 0));
                });
                setModelStatus('ready');
            }

            const response = await aiManager.generate(userMsg, {
                maxTokens: 500,
                temperature: 0.8,
            });

            if (response) {
                addMessage({ role: 'assistant', content: response });
            }
        } catch (error) {
            console.error('AI Inference failed:', error);

            let errorMessage = error.message || "An unexpected error occurred.";

            if (errorMessage.includes("API key not configured")) {
                errorMessage = "🔑 Neural Link Key is missing. Please add your API key in the App Configuration tab.";
            } else if (errorMessage.includes("401") || errorMessage.includes("invalid_api_key")) {
                errorMessage = "🚫 Invalid Neural Link Key. Please verify your API key in Settings.";
            } else if (errorMessage.includes("fetch") || errorMessage.includes("NetworkError")) {
                errorMessage = "🌐 Connectivity Issue: Even though you're online, the AI service could not be reached. Check your internet connection or try a different network.";
            }

            addMessage({
                role: 'assistant',
                content: errorMessage
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <motion.aside
            initial={{ x: isMobile ? '100%' : 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isMobile ? '100%' : 420, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className={`${isMobile ? 'fixed inset-0 w-full' : 'w-[420px]'} h-full bg-[var(--bg-secondary)] border-l border-[var(--border-color)] flex flex-col z-50 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] glass-panel`}
        >
            {/* Header */}
            <div className="h-20 flex items-center justify-between px-6 border-b border-[var(--border-color)] bg-gradient-to-br from-indigo-500/[0.05] to-transparent">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className={`absolute inset-0 ${isOnline ? 'bg-indigo-500' : 'bg-amber-500'} blur-xl opacity-20 animate-pulse`} />
                        <motion.div
                            animate={{ rotate: isOnline ? [0, 5, -5, 0] : 0 }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className={`w-10 h-10 rounded-2xl ${isOnline ? 'gradient-bg' : 'bg-amber-500/20 text-amber-500'} flex-center relative shadow-lg glow-on-hover transition-colors`}
                        >
                            <Sparkles size={20} />
                        </motion.div>
                    </div>
                    <div>
                        <h3 className="font-bold font-outfit text-sm uppercase tracking-widest text-[var(--text-primary)] text-glow">Aetheris AI</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            {modelStatus === 'loading' && (
                                <span className="text-[9px] text-yellow-400 font-mono animate-pulse uppercase tracking-tighter">Linking...</span>
                            )}
                            {modelStatus === 'ready' && (
                                <span className={`text-[9px] ${isOnline ? 'text-emerald-400' : 'text-amber-400'} font-mono flex items-center gap-1 uppercase font-bold tracking-tighter`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 pulse-glow' : 'bg-amber-400'} animate-pulse`} />
                                    {isOnline ? 'Neural Link (Connected)' : 'Local Core (Private)'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} onClick={toggleAetheris} className="p-2 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-[var(--text-secondary)] transition-all">
                        <X size={20} />
                    </motion.button>
                </div>
            </div>

            {/* Mode Selector */}
            <div className="px-6 py-5 flex gap-2">
                {['Creative', 'Analytical', 'Guard'].map(mode => (
                    <motion.button
                        key={mode}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setActiveMode(mode)}
                        className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${activeMode === mode
                            ? 'bg-[var(--accent-primary)] border-indigo-400 text-white shadow-xl shadow-indigo-500/20 active-push'
                            : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-color)]'
                            }`}
                    >
                        {mode}
                    </motion.button>
                ))}
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar scrolling-touch">
                <AnimatePresence>
                    {chatHistory.map((msg, i) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            key={i}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[90%] p-4 rounded-[1.5rem] text-sm leading-relaxed shadow-sm relative ${msg.role === 'user'
                                ? 'bg-[var(--accent-primary)] text-white rounded-tr-none shadow-lg shadow-indigo-500/10'
                                : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-tl-none glass-card'
                                }`}>
                                {msg.content}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {isProcessing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                    >
                        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-4 rounded-2xl rounded-tl-none flex gap-1.5 shadow-sm">
                            <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        </div>
                    </motion.div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className={`p-6 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] ${isMobile ? 'pb-12' : 'pb-10'}`}>
                <div className="relative group">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                        placeholder="Ask Aetheris AI..."
                        className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-[1.5rem] px-5 py-4 pr-14 text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-all resize-none min-h-[100px] no-scrollbar premium-input"
                    />
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleSend}
                        disabled={!input.trim() || isProcessing}
                        className={`absolute right-3.5 bottom-3.5 p-3 rounded-2xl transition-all shadow-xl ${input.trim() && !isProcessing
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] cursor-not-allowed border border-[var(--border-color)]'
                            }`}
                    >
                        <Send size={20} />
                    </motion.button>
                </div>
            </div>
        </motion.aside>
    );
};

export default AetherisCore;
