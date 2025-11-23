import React, { useEffect } from 'react';
import type { ElementData } from '../types';
import { motion } from 'framer-motion';

interface DiscoveryToastProps {
  element: ElementData | null;
  isNew: boolean;
  onClose: () => void;
}

export const DiscoveryToast: React.FC<DiscoveryToastProps> = ({ element, isNew, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 1500);

    return () => clearTimeout(timer);
  }, [element, onClose]);

  if (!element) return null;

  const isGoal = element.id === 'guardian_agi';
  const message = isGoal ? 'Goal Achieved!' : (isNew ? 'New Discovery!' : 'Crafted');

  const getMessageColor = () => {
    if (isGoal) return 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500';
    if (isNew) return 'text-emerald-400';
    return 'text-violet-400';
  }

  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50 perspective-[1200px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.5, rotateX: 90, y: 100 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, rotateX: -20, y: -20, transition: { duration: 0.2 } }}
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 20,
          mass: 1.2
        }}
        className="relative transform-style-3d"
      >
        {/* God Rays Background */}
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{
            rotate: { duration: 10, repeat: Infinity, ease: "linear" },
            scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }}
          className="absolute inset-0 -m-32 bg-gradient-to-tr from-violet-500/30 via-fuchsia-500/30 to-cyan-500/30 rounded-full blur-3xl -z-10"
        />

        <div className="flex flex-col items-center bg-slate-900/90 backdrop-blur-2xl border border-white/10 text-white p-8 rounded-3xl shadow-2xl shadow-violet-500/40 min-w-[320px] transform-style-3d backface-hidden">
          <motion.div
            initial={{ scale: 0, rotateY: -180 }}
            animate={{ scale: 1, rotateY: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
            className="mb-6 filter drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]"
          >
            {element.image ? (
              <img src={element.image} alt={element.name} className="w-32 h-32 object-contain mix-blend-screen rounded-full" />
            ) : (
              <div className="text-7xl">{element.emoji}</div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="text-center"
          >
            <div className={`font-bold text-2xl mb-2 ${getMessageColor()} tracking-wide uppercase`}>{message}</div>
            <div className="text-3xl font-bold text-white tracking-tight">{element.name}</div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};