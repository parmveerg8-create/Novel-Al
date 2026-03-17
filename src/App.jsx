import React, { useState, useEffect } from 'react';
import { useStore } from './store';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Editor from './features/Editor/Editor';
import CharacterGrid from './features/Characters/CharacterGrid';
import PlotGrid from './features/Plot/PlotGrid';
import WorldBuilder from './features/World/WorldBuilder';
import LoreGrid from './features/Lore/LoreGrid';
import StoryBible from './features/Bible/StoryBible';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Menu, X, Sparkles } from 'lucide-react';
import AetherisCore from './components/AetherisCore';
import SettingsPanel from './features/Settings/SettingsPanel';


const App = () => {
  const { isDistractionFree, isAetherisOpen, isInitialized, activeTab, setActiveTab } = useStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showDeploymentPopup, setShowDeploymentPopup] = useState(true);

  useEffect(() => {
    useStore.getState().init();
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!isInitialized) {
    return (
      <div className="h-screen w-screen flex items-center justify-center flex-col gap-6 bg-[#0a0a0c] text-indigo-500/50">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-16 h-16 rounded-3xl border-2 border-indigo-500/20 flex items-center justify-center"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 blur-xl animate-pulse" />
        </motion.div>
        <div className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Initializing Aetheris Core</div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'editor': return <Editor />;
      case 'characters': return <CharacterGrid />;
      case 'plot': return <PlotGrid />;
      case 'world': return <WorldBuilder />;
      case 'lore': return <LoreGrid />;
      case 'bible': return <StoryBible />;
      case 'settings': return <SettingsPanel />;
      default: return <Editor />;
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (isMobile) setIsMenuOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-primary)] safe-top safe-bottom">
      {/* Sidebar for Desktop */}
      {!isMobile && !isDistractionFree && (
        <Sidebar />
      )}

      <AnimatePresence>
        {isMobile && isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 z-50 w-[280px] bg-[var(--bg-primary)] shadow-2xl safe-top safe-bottom"
            >
              <div className="p-6 flex justify-between items-center border-b border-[var(--border-color)]">
                <span className="font-outfit font-bold text-xl uppercase tracking-widest text-[var(--accent-primary)]">Library</span>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 text-[var(--text-secondary)] no-min-target">
                  <X size={24} />
                </button>
              </div>
              <div className="h-full overflow-y-auto no-scrollbar pb-20">
                <Sidebar isMobileMenu />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-col flex-1 relative overflow-hidden">
        {/* Header with Mobile Toggle */}
        {!isDistractionFree && (
          <div className="flex items-center">
            {isMobile && (
              <button
                onClick={() => setIsMenuOpen(true)}
                className="p-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Menu size={24} />
              </button>
            )}
            <Header className="flex-1" />
          </div>
        )}

        <main className={`flex-1 overflow-hidden relative transition-all duration-500 ${isDistractionFree ? 'p-0' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full w-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>

          {isDistractionFree && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => useStore.getState().toggleDistractionFree()}
              className="absolute top-8 right-8 p-3 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] z-50 shadow-xl"
            >
              <Maximize2 size={20} />
            </motion.button>
          )}
        </main>

        <AnimatePresence>
          {showDeploymentPopup && (
            <div className="fixed inset-0 z-[100] flex-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
                onClick={() => setShowDeploymentPopup(false)}
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-md bg-[var(--bg-secondary)] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl glass-panel"
              >
                <div className="gradient-bg h-32 flex-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="z-10 text-center">
                    <Sparkles size={40} className="text-white mb-2 mx-auto animate-pulse" />
                    <h2 className="text-white font-black uppercase tracking-[0.2em] text-sm">Mobile Patch v1.2</h2>
                  </div>
                  <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-3xl" />
                </div>

                <div className="p-8">
                  <div className="space-y-6 mb-10 text-center md:text-left">
                    <div>
                      <h3 className="text-lg font-bold font-outfit text-white mb-2">✨ Redesigned for Mobile</h3>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed">I've overhaulled the UI to feel native on your iPhone. Narrower layouts, safe-area support, and responsive text scales.</p>
                    </div>
                    <div className="border-t border-[var(--border-color)] pt-6">
                      <h3 className="text-lg font-bold font-outfit text-white mb-2">🗺️ World Atlas Fix</h3>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed">The delete button bug has been squashed! Floating menus are now touch-optimized.</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowDeploymentPopup(false)}
                    className="w-full py-4 rounded-2xl gradient-bg text-white font-black uppercase tracking-widest text-xs shadow-xl active-push hover:scale-[1.02] transition-all"
                  >
                    Enter the Manuscript
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isAetherisOpen && <AetherisCore isMobile={isMobile} />}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
