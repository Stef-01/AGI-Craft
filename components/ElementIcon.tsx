import React, { useState, useEffect } from 'react';
import type { ElementData } from '../types';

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

export const ElementIcon: React.FC<ElementIconProps> = ({ element, onClick, className = '', isResult = false }) => {
  const animationClass = isResult ? 'animate-emerge' : 'animate-scale-in-bounce';

  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-2 bg-slate-700 rounded-lg cursor-pointer transition-all duration-200 aspect-square ${animationClass} ${className}`}
      title={element.name}
    >
      <div className="text-3xl md:text-4xl select-none">{element.emoji}</div>
      <div className="text-xs text-center truncate w-full mt-1 select-none">{element.name}</div>
    </div>
  );
};

export const DraggableElementIcon: React.FC<DraggableElementIconProps> = ({ element, lastDiscovery, isNewDiscovery }) => {
  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (isNewDiscovery && lastDiscovery?.id === element.id) {
      setIsHighlighted(true);
      const timer = setTimeout(() => setIsHighlighted(false), 1200); // Corresponds to pulse-glow animation
      return () => clearTimeout(timer);
    }
  }, [lastDiscovery, isNewDiscovery, element.id]);
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/json', JSON.stringify(element));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={`flex flex-col items-center justify-center p-2 bg-slate-700 rounded-lg cursor-grab active:cursor-grabbing active:scale-95 hover:bg-violet-600 hover:-translate-y-1 transition-all duration-200 aspect-square ${isHighlighted ? 'animate-pulse-glow' : ''}`}
      title={element.name}
    >
      <div className="text-3xl md:text-4xl select-none">{element.emoji}</div>
      <div className="text-xs text-center truncate w-full mt-1 select-none">{element.name}</div>
    </div>
  );
};