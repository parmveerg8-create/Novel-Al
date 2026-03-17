import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import { motion } from 'framer-motion';
import { useStore } from '../../store';
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Quote,
    Undo,
    Redo,
    Sparkles,
    Type
} from 'lucide-react';

const MenuBar = ({ editor }) => {
    if (!editor) return null;
    const { isSaving, forceSave, fontSize, setFontSize, lastSaved } = useStore();

    const buttons = [
        { icon: Bold, onClick: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold'), label: 'Bold' },
        { icon: Italic, onClick: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic'), label: 'Italic' },
        { icon: List, onClick: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList'), label: 'Bullets' },
        { icon: ListOrdered, onClick: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList'), label: 'Numbers' },
    ];

    return (
        <div className="flex items-center gap-1 p-2 md:p-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] glass-panel backdrop-blur-3xl sticky top-0 z-20 overflow-x-auto no-scrollbar touch-scroll">
            <div className="flex items-center gap-2 mr-4 border-r border-[var(--border-color)] pr-4">
                <button
                    onClick={() => setFontSize(fontSize - 2)}
                    className="w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] flex-center text-[var(--text-secondary)] active:scale-95"
                >
                    <Type size={12} />-
                </button>
                <span className="text-[10px] font-black w-6 text-center text-[var(--text-secondary)]">{fontSize}</span>
                <button
                    onClick={() => setFontSize(fontSize + 2)}
                    className="w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] flex-center text-[var(--text-secondary)] active:scale-95"
                >
                    <Type size={16} />+
                </button>
            </div>

            {buttons.map((btn, i) => (
                <motion.button
                    key={i}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={btn.onClick}
                    className={`p-2 rounded-xl transition-all duration-300 active-push ${btn.active ? 'text-white bg-[var(--accent-primary)] shadow-lg shadow-indigo-500/20' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'}`}
                >
                    <btn.icon size={16} />
                </motion.button>
            ))}

            <div className="flex items-center ml-auto gap-3">
                {lastSaved && !isSaving && (
                    <span className="hidden sm:block text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-tighter opacity-60">
                        Saved {lastSaved}
                    </span>
                )}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={forceSave}
                    disabled={isSaving}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-wider transition-all shadow-lg ${isSaving ? 'bg-indigo-500/20 text-indigo-300' : 'gradient-bg text-white shadow-indigo-500/20'}`}
                >
                    <Sparkles size={12} className={isSaving ? 'animate-spin' : ''} />
                    <span>{isSaving ? 'Syncing...' : 'Sync Now'}</span>
                </motion.button>
            </div>
        </div>
    );
};

const Editor = () => {
    const { currentChapterId, chapters, updateChapterContent, fontSize } = useStore();
    const currentChapter = chapters.find(c => c.id === currentChapterId);

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: 'Begin your legend here...',
            }),
            CharacterCount,
        ],
        content: currentChapter?.content || '',
        onUpdate: ({ editor }) => {
            useStore.getState().updateChapterContent(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-invert max-w-none focus:outline-none min-h-[400px] md:min-h-[600px] leading-[1.8] font-inter text-[var(--text-primary)]/90 selection:bg-indigo-500/30 selection:text-white',
                style: `font-size: ${fontSize}px`,
            },
        },
    });

    useEffect(() => {
        if (editor && currentChapter) {
            if (editor.getHTML() !== currentChapter.content) {
                editor.commands.setContent(currentChapter.content);
            }
        }
    }, [currentChapterId]);

    // Update style when fontSize changes
    useEffect(() => {
        if (editor) {
            editor.setOptions({
                editorProps: {
                    attributes: {
                        style: `font-size: ${fontSize}px`,
                    }
                }
            });
        }
    }, [fontSize, editor]);

    return (
        <div className="flex flex-col h-full bg-[var(--bg-primary)] overflow-hidden">
            <MenuBar editor={editor} />
            <div className="flex-1 overflow-y-auto p-4 md:p-16 flex justify-center no-scrollbar bg-[url('/bg-pattern.svg')] bg-fixed bg-center touch-scroll">
                <motion.div
                    key={currentChapterId}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-4xl w-full bg-[var(--bg-secondary)] rounded-2xl md:rounded-[2.5rem] p-4 md:p-12 shadow-2xl border border-[var(--border-color)]/50 relative glass-panel mb-24 h-fit"
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.02] to-transparent rounded-2xl md:rounded-[2.5rem] pointer-events-none" />
                    <input
                        type="text"
                        key={`title-${currentChapterId}`}
                        defaultValue={currentChapter?.title}
                        onChange={(e) => useStore.getState().renameChapter(currentChapterId, e.target.value)}
                        className="w-full bg-transparent border-none text-xl md:text-5xl font-black mb-4 md:mb-8 focus:outline-none font-outfit text-[var(--text-primary)] placeholder:opacity-20 tracking-tight"
                        placeholder="Untitled Chapter"
                    />
                    <div className="editor-container" style={{ fontSize: `${fontSize}px` }}>
                        <EditorContent editor={editor} />
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Editor;
