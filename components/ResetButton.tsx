
import React from 'react';
import { RefreshCwIcon } from './Icons';

interface ResetButtonProps {
    onReset: () => void;
}

export const ResetButton: React.FC<ResetButtonProps> = ({ onReset }) => {
    return (
        <button
            onClick={onReset}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600/20 text-red-300 border border-red-500/50 rounded-lg hover:bg-red-600/40 hover:text-red-200 transition-colors"
            title="Reset Progress"
        >
            <RefreshCwIcon className="w-4 h-4" />
            <span>Reset</span>
        </button>
    );
};
