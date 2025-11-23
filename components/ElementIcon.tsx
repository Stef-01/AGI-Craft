import React, { useState, useEffect } from 'react';
import type { ElementData } from '../types';
import { motion } from 'framer-motion';

interface ElementIconProps {
  element: ElementData;
  onClick?: () => void;
  className?: string;
  isResult?: boolean;
}

interface DraggableElementIconProps extends ElementIconProps {
  lastDiscovery?: ElementData | null;
  isNewDiscovery?: boolean;
}

import { audio } from '../utils/audio';

export const ElementIcon: React.FC<ElementIconProps> = ({ element, onClick, className = '', isResult = false }) => {
  // Random float duration between 3 and 6 seconds
  const floatDuration = React.useMemo(() => 3 + Math.random() * 3, []);

  return (
    <motion.div
      layoutId={isResult ? `element-${element.id}-result` : undefined}
      initial={isResult ? { scale: 0.5, opacity: 0 } : { scale: 1 }}
      animate={{
        scale: 1,
        opacity: 1,
        y: isResult ? 0 : [0, -5, 0]
      }}
      transition={{
        y: {
          duration: floatDuration,
          repeat: Infinity,
          ease: "easeInOut"
        }
      }}
      whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0], transition: { duration: 0.3 } }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      onMouseEnter={() => audio.playHover()}
      onMouseDown={() => audio.playPickup()}
      className={`flex flex-col items-center justify-center p-2 bg-slate-800/80 backdrop-blur-md border border-white/10 rounded-xl cursor-pointer shadow-lg hover:shadow-violet-500/20 hover:border-violet-500/30 transition-colors duration-200 aspect-square ${className}`}
      title={element.name}
    >
      {element.image ? (
        <img
          src={element.image}
          alt={element.name}
          className="w-10 h-10 md:w-12 md:h-12 object-contain filter drop-shadow-lg mix-blend-screen rounded-full"
          draggable={false}
        />
      ) : (
        <div className="text-3xl md:text-4xl select-none filter drop-shadow-lg">{element.emoji}</div>
      )}
      <div className="text-xs text-center truncate w-full mt-1 select-none text-gray-300 font-medium">{element.name}</div>
    </motion.div>
  );
};

export const DraggableElementIcon: React.FC<DraggableElementIconProps> = ({ element, lastDiscovery, isNewDiscovery }) => {
  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (isNewDiscovery && lastDiscovery?.id === element.id) {
      setIsHighlighted(true);
      const timer = setTimeout(() => setIsHighlighted(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [lastDiscovery, isNewDiscovery, element.id]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/json', JSON.stringify(element));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: 1,
        scale: 1,
        boxShadow: isHighlighted ? "0 0 0 2px rgba(167, 139, 250, 0.5), 0 0 20px rgba(167, 139, 250, 0.3)" : "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
      }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileDrag={{ scale: 1.1, zIndex: 50 }}
      draggable
      onDragStart={handleDragStart}
      onMouseEnter={() => audio.playHover()} // Added audio trigger
      className={`flex flex-col items-center justify-center p-2 bg-slate-800/40 backdrop-blur-sm border border-white/5 rounded-xl cursor-grab active:cursor-grabbing transition-colors duration-200 aspect-square`}
      title={element.name}
    >
      {element.image ? (
        <img
          src={element.image}
          alt={element.name}
          className="w-10 h-10 md:w-12 md:h-12 object-contain filter drop-shadow-md pointer-events-none mix-blend-screen rounded-full"
        />
      ) : (
        <div className="text-3xl md:text-4xl select-none filter drop-shadow-md">{element.emoji}</div>
      )}
      <div className="text-xs text-center truncate w-full mt-1 select-none text-gray-400 group-hover:text-gray-200">{element.name}</div>
    </motion.div>
  );
};