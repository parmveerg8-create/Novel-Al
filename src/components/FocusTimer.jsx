import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

const FocusTimer = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const resetTimer = () => {
        setTimeLeft(25 * 60);
        setIsActive(false);
    };

    return (
        <div className="flex items-center gap-4 px-4 py-2 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border-color)]">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Timer size={16} />
                <span className="text-sm font-mono font-bold text-[var(--accent-primary)] w-12">
                    {formatTime(timeLeft)}
                </span>
            </div>
            <div className="flex items-center gap-1 border-l border-[var(--border-color)] pl-3">
                <button
                    onClick={() => setIsActive(!isActive)}
                    className="p-1.5 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                    {isActive ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                    onClick={resetTimer}
                    className="p-1.5 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                    <RotateCcw size={14} />
                </button>
            </div>
        </div>
    );
};

export default FocusTimer;
