import React from 'react';
import type { ElementData } from '../types';
import { audio } from '../utils/audio';
import { ElementIcon } from './ElementIcon';
import { PlusIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';

interface CraftingAreaProps {
  slots: (ElementData | null)[];
  onDrop: (element: ElementData) => void;
  onSlotClick: (index: number) => void;
  shake: boolean;
  isCombining: boolean;
  justCrafted: boolean;
}

const CraftingSlot: React.FC<{
  element: ElementData | null;
  onClick: () => void;
  isResult?: boolean;
}> = ({ element, onClick, isResult }) => (
  <motion.div
    className="w-28 h-28 md:w-32 md:h-32 glass-panel rounded-2xl flex items-center justify-center relative overflow-hidden group"
    whileHover={{ scale: 1.02, borderColor: "rgba(139, 92, 246, 0.5)" }}
    transition={{ type: "spring", stiffness: 400, damping: 17 }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

    <AnimatePresence mode="wait">
      {element ? (
        <motion.div
          key={element.id}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="w-full h-full p-2 z-10"
        >
          <ElementIcon element={element} onClick={onClick} className="w-full h-full !bg-transparent !shadow-none !border-0" isResult={isResult} />
        </motion.div>
      ) : (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="text-slate-500/50 select-none text-sm font-medium z-10"
        >
          Drop Item
        </motion.span>
      )}
    </AnimatePresence>
  </motion.div>
);

export const CraftingArea: React.FC<CraftingAreaProps> = ({ slots, onDrop, onSlotClick, shake, isCombining, justCrafted }) => {

  React.useEffect(() => {
    if (isCombining) {
      audio.playCombineStart();
    }
  }, [isCombining]);

  React.useEffect(() => {
    if (justCrafted) {
      audio.playSuccess();
    }
  }, [justCrafted]);

  React.useEffect(() => {
    if (shake) {
      audio.playFail();
    }
  }, [shake]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const element = JSON.parse(data);
        onDrop(element);
        audio.playDrop();
      }
    } catch (err) {
      console.error('Failed to parse drop data', err);
    }
  };

  return (
    <motion.div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      animate={shake ? { x: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-center space-x-4 p-8 rounded-3xl bg-slate-900/30 backdrop-blur-sm border border-white/5 relative"
    >
      {/* Connecting Line */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-1 bg-slate-800/50 rounded-full -z-10" />

      <div className={`transition-all duration-500 ${isCombining ? 'translate-x-8 opacity-0 scale-50' : 'translate-x-0 opacity-100 scale-100'}`}>
        <CraftingSlot element={slots[0]} onClick={() => onSlotClick(0)} isResult={justCrafted} />
      </div>

      <div className="relative z-10">
        <motion.div
          animate={isCombining ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <PlusIcon className="w-8 h-8 text-slate-600/50" />
        </motion.div>

        {/* Epic Fusion Explosion Effect */}
        <AnimatePresence>
          {isCombining && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 pointer-events-none flex items-center justify-center z-50">

              {/* 1. Energy Gathering (Implosion) */}
              <motion.div
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 0.1, opacity: 1 }}
                transition={{ duration: 0.4, ease: "circIn" }}
                className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-white rounded-full blur-xl opacity-50"
              />

              {/* 2. The Singularity (Bright Core) */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.5, 0.5, 1], opacity: 1 }}
                exit={{ scale: 3, opacity: 0 }}
                transition={{ duration: 0.5, times: [0, 0.4, 0.6, 1] }}
                className="absolute w-16 h-16 bg-white rounded-full blur-md shadow-[0_0_50px_rgba(255,255,255,0.8)] z-20"
              />

              {/* 3. Shockwaves (Expanding Rings) - Enhanced */}
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0, borderWidth: "2px" }}
                  animate={{
                    scale: [0, 3],
                    opacity: [0.8, 0],
                    borderWidth: ["2px", "0px"],
                    borderColor: ["rgba(139, 92, 246, 0.8)", "rgba(217, 70, 239, 0)"]
                  }}
                  transition={{
                    duration: 1.2,
                    delay: 0.2 + (i * 0.15),
                    ease: "easeOut",
                    repeat: Infinity,
                    repeatDelay: 0.2
                  }}
                  className="absolute inset-0 rounded-full border-violet-500 z-10 mix-blend-screen"
                  style={{
                    boxShadow: i % 2 === 0 ? '0 0 20px rgba(139, 92, 246, 0.3)' : '0 0 20px rgba(6, 182, 212, 0.3)'
                  }}
                />
              ))}

              {/* 4. Energy Spikes (Burst) - More Dynamic */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 z-0"
              >
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
                  <motion.div
                    key={deg}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: [0, 120 + (i % 2 * 40), 0],
                      opacity: [0, 1, 0],
                      scaleY: [1, 1.5, 1]
                    }}
                    transition={{
                      duration: 0.4,
                      delay: 0.3 + (i * 0.02),
                      repeat: Infinity,
                      repeatDelay: 0.8
                    }}
                    className="absolute top-1/2 left-1/2 w-0.5 bg-gradient-to-t from-white via-fuchsia-400 to-transparent origin-bottom blur-[1px]"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-10px)`,
                    }}
                  />
                ))}
              </motion.div>

              {/* 5. Screen Flash Overlay (Subtle) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="absolute -inset-20 bg-white rounded-full blur-3xl -z-10"
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className={`transition-all duration-500 ${isCombining ? '-translate-x-8 opacity-0 scale-50' : 'translate-x-0 opacity-100 scale-100'}`}>
        <CraftingSlot element={slots[1]} onClick={() => onSlotClick(1)} />
      </div>
    </motion.div>
  );
};