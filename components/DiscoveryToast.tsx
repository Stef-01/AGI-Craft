import React, { useEffect, useState } from 'react';
import type { ElementData } from '../types';

interface DiscoveryToastProps {
  element: ElementData | null;
  isNew: boolean;
}

export const DiscoveryToast: React.FC<DiscoveryToastProps> = ({ element, isNew }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (element) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 3500); // Increased duration for goal toast

      return () => clearTimeout(timer);
    }
  }, [element]);

  if (!element) return null;

  const isGoal = element.id === 'guardian_agi';
  const message = isGoal ? 'Goal Achieved!' : (isNew ? 'New Discovery!' : 'Crafted');

  const getMessageColor = () => {
    if (isGoal) return 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500';
    if (isNew) return 'text-green-400';
    return 'text-violet-400';
  }

  return (
    <div
      className={`fixed bottom-5 left-1/2 transform -translate-x-1/2 ${
        visible ? 'animate-slide-in-up' : 'animate-slide-out-down'
      }`}
    >
      <div className="flex items-center space-x-4 bg-slate-800/80 backdrop-blur-md border border-slate-700 text-white p-3 rounded-lg shadow-2xl">
        <span className={`font-bold text-lg ${getMessageColor()}`}>{message}</span>
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{element.emoji}</span>
          <span className="text-lg">{element.name}</span>
        </div>
      </div>
    </div>
  );
};