import React from 'react';
import { Timer, Trophy } from 'lucide-react';

interface TimerDisplayProps {
    elapsedTime: number;
    bestTime: number | null;
    isGoalReached: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({ elapsedTime, bestTime, isGoalReached }) => {
    const formatTime = (ms: number) => {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex items-center space-x-4 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 shadow-lg">
            <div className="flex items-center space-x-2">
                <Timer className={`w-4 h-4 ${isGoalReached ? 'text-green-400' : 'text-violet-400'}`} />
                <span className={`font-mono font-bold ${isGoalReached ? 'text-green-400' : 'text-slate-200'}`}>
                    {formatTime(elapsedTime)}
                </span>
            </div>

            {bestTime !== null && (
                <div className="flex items-center space-x-2 pl-4 border-l border-white/10">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span className="font-mono text-yellow-500/80 text-sm">
                        {formatTime(bestTime)}
                    </span>
                </div>
            )}
        </div>
    );
};
