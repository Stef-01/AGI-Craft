import React, { useState } from 'react';
import type { ElementData } from '../types';
import { DraggableElementIcon } from './ElementIcon';
import { SearchIcon, XIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';
import { audio } from '../utils/audio';

interface ElementPanelProps {
  elements: ElementData[];
  lastDiscovery: ElementData | null;
  isNewDiscovery: boolean;
  onElementClick?: (element: ElementData) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  },
  exit: { opacity: 0, scale: 0.5, transition: { duration: 0.2 } }
};

export const ElementPanel: React.FC<ElementPanelProps> = ({ elements, lastDiscovery, isNewDiscovery, onElementClick }) => {
  const [search, setSearch] = useState('');

  const filteredElements = elements.filter(element =>
    element.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Deep Glass Background */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-3xl -z-20" />

      {/* Gradient Border (Left) */}
      <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-white/20 via-violet-500/20 to-transparent -z-10" />

      {/* Decorative Gradient Blobs */}
      <div className="absolute top-[-10%] right-[-20%] w-96 h-96 bg-violet-600/20 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-20%] w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[100px] -z-10 pointer-events-none" />

      {/* Search Header */}
      <div className="p-6 border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-md z-10">
        <div className="relative group">
          <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-violet-400 transition-colors duration-300" />
          <input
            type="text"
            placeholder="Search elements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-black/30 border border-white/10 rounded-2xl pl-11 pr-10 py-3.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
          />
          {search && (
            <button
              onClick={() => {
                audio.playHover();
                setSearch('');
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors p-1.5 hover:bg-white/10 rounded-full"
            >
              <XIcon className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="mt-3 flex justify-between items-center px-1">
          <span className="text-[10px] uppercase tracking-widest text-violet-300/70 font-bold">
            Library
          </span>
          <span className="text-[10px] font-mono text-gray-500 bg-black/30 px-2 py-0.5 rounded-full border border-white/5">
            {filteredElements.length}
          </span>
        </div>
      </div>

      {/* Elements Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 pr-2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          key={search} // Trigger stagger on search change
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-4 pb-32"
        >
          <AnimatePresence mode='popLayout'>
            {filteredElements.map((element) => (
              <motion.div
                key={element.id}
                variants={itemVariants}
                layout
                whileHover={{ scale: 1.05, y: -2, transition: { type: "spring", stiffness: 400 } }}
                whileTap={{ scale: 0.95 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-violet-500/20 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
                <DraggableElementIcon
                  element={element}
                  onClick={() => onElementClick?.(element)}
                  lastDiscovery={lastDiscovery}
                  isNewDiscovery={isNewDiscovery}
                  className="!w-full !h-auto aspect-square shadow-lg border border-white/5 group-hover:border-violet-500/30 transition-colors duration-300"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredElements.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-48 text-slate-500 space-y-3"
          >
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
              <SearchIcon className="w-5 h-5 opacity-30" />
            </div>
            <span className="text-sm font-medium text-slate-400">No elements found</span>
          </motion.div>
        )}
      </div>
    </div>
  );
};