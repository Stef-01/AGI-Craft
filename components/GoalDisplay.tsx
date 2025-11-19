import React from 'react';

interface GoalDisplayProps {
  isComplete: boolean;
}

export const GoalDisplay: React.FC<GoalDisplayProps> = ({ isComplete }) => {
  if (isComplete) {
    return (
      <div className="absolute top-0 md:top-8 text-center p-4 rounded-lg border border-green-500/50 bg-green-900/30 w-full max-w-md animate-emerge">
        <h2 className="text-xl font-bold text-green-300">Guardian AGI Created!</h2>
        <p className="text-green-400/80 mt-1">You have successfully navigated the path to safe, beneficial Artificial General Intelligence. Congratulations!</p>
      </div>
    );
  }
  
  return (
    <div className="absolute top-0 md:top-8 text-center p-2 rounded-lg border border-slate-700 bg-slate-800/50 w-full max-w-md">
      <h2 className="text-md font-semibold text-violet-300">
        Your Goal: Create{' '}
        <span className="font-bold tracking-wide">
            🛡️🤖👑 Guardian AGI
        </span>
      </h2>
    </div>
  );
};