import React, { useState } from 'react';
import type { ElementData } from '../types';
import { DraggableElementIcon } from './ElementIcon';
import { SearchIcon, XIcon } from './Icons';

interface ElementPanelProps {
  elements: ElementData[];
  lastDiscovery: ElementData | null;
  isNewDiscovery: boolean;
}

export const ElementPanel: React.FC<ElementPanelProps> = ({ elements, lastDiscovery, isNewDiscovery }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredElements = elements.filter(element =>
    element.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full p-4 bg-slate-800/70">
      <div className="relative mb-4">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder={`Search ${elements.length} elements...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto pr-2 -mr-2">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-2">
          {filteredElements.map((element) => (
            <DraggableElementIcon 
              key={element.id} 
              element={element} 
              lastDiscovery={lastDiscovery}
              isNewDiscovery={isNewDiscovery}
            />
          ))}
        </div>
      </div>
    </div>
  );
};