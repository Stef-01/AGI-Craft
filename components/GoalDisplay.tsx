import React from 'react';
import { motion } from 'framer-motion';

interface GoalDisplayProps {
  isComplete: boolean;
}

export const GoalDisplay: React.FC<GoalDisplayProps> = ({ isComplete }) => {
  if (isComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="absolute top-0 md:top-8 text-center p-6 rounded-2xl border border-emerald-500/30 bg-emerald-900/40 backdrop-blur-md w-full max-w-md shadow-2xl shadow-emerald-500/20 z-20"
      >
        <motion.h2
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-300"
        >
          Guardian AGI Created!
        </motion.h2>
        <p className="text-emerald-100/80 mt-2 text-sm leading-relaxed">
          You have successfully navigated the path to safe, beneficial Artificial General Intelligence. Congratulations!
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="absolute top-0 md:top-8 text-center p-3 px-6 rounded-full border border-white/5 bg-slate-900/40 backdrop-blur-md w-auto max-w-md shadow-lg"
    >
      <h2 className="text-sm font-medium text-violet-200/80 flex items-center gap-2">
        <span>Target:</span>
        <span className="font-bold text-violet-100 tracking-wide flex items-center gap-1">
          <span className="text-lg">🛡️</span> Guardian AGI
        </span>
      </h2>
    </motion.div>
  );
};