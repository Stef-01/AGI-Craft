import React from 'react';
import type { ElementData } from '../types';
import { ElementIcon } from './ElementIcon';
import { PlusIcon } from './Icons';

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
  <div className="w-28 h-28 md:w-32 md:h-32 bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center transition-colors duration-300">
    {element ? (
      <div className="w-full h-full p-1">
        <ElementIcon element={element} onClick={onClick} className="w-full h-full" isResult={isResult} />
      </div>
    ) : (
      <span className="text-slate-600 select-none">Drop here</span>
    )}
  </div>
);

export const CraftingArea: React.FC<CraftingAreaProps> = ({ slots, onDrop, onSlotClick, shake, isCombining, justCrafted }) => {
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    try {
      const elementData = JSON.parse(e.dataTransfer.getData('application/json'));
      onDrop(elementData);
    } catch (error) {
      console.error("Failed to parse dropped data:", error);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`flex items-center justify-center space-x-4 p-6 rounded-2xl transition-transform duration-500 ${shake ? 'animate-shake' : ''} ${isCombining ? 'is-combining' : ''}`}
    >
      <CraftingSlot element={slots[0]} onClick={() => onSlotClick(0)} isResult={justCrafted} />
      <PlusIcon className={`w-8 h-8 text-slate-600 transition-opacity duration-200 ${isCombining ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}`} />
      <CraftingSlot element={slots[1]} onClick={() => onSlotClick(1)} />
    </div>
  );
};