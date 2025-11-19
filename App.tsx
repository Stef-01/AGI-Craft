import React, { useState, useEffect, useCallback } from 'react';
import { ALL_ELEMENTS, INITIAL_ELEMENTS, RECIPES } from './constants';
import type { ElementData } from './types';
import { ElementPanel } from './components/ElementPanel';
import { CraftingArea } from './components/CraftingArea';
import { DiscoveryToast } from './components/DiscoveryToast';
import { ResetButton } from './components/ResetButton';
import { GithubIcon } from './components/GithubIcon';
import { GoalDisplay } from './components/GoalDisplay';

const App: React.FC = () => {
  const [discovered, setDiscovered] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('discoveredElements');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
            return new Set(parsed);
        }
      } catch (e) {
        // Fallback to default if parsing fails
      }
    }
    return new Set(INITIAL_ELEMENTS.map(e => e.id));
  });

  const [craftingSlots, setCraftingSlots] = useState<(ElementData | null)[]>([null, null]);
  const [lastDiscovery, setLastDiscovery] = useState<ElementData | null>(null);
  const [isNewDiscovery, setIsNewDiscovery] = useState<boolean>(false);
  const [shake, setShake] = useState(false);
  const [isCombining, setIsCombining] = useState(false);
  const [justCrafted, setJustCrafted] = useState(false);
  const [isGoalReached, setIsGoalReached] = useState(false);

  useEffect(() => {
    if (discovered.has('guardian_agi')) {
      setIsGoalReached(true);
    }
  }, [discovered]);

  const discoveredElements = React.useMemo(() => 
    Array.from(discovered).map((id: string) => ALL_ELEMENTS[id]).filter(Boolean).sort((a,b) => a.name.localeCompare(b.name)),
    [discovered]
  );

  useEffect(() => {
    localStorage.setItem('discoveredElements', JSON.stringify(Array.from(discovered)));
  }, [discovered]);

  const handleDrop = (element: ElementData) => {
    if (isCombining) return;
    setJustCrafted(false); // A drop is not a craft result
    if (!craftingSlots[0]) {
      setCraftingSlots([element, null]);
    } else if (!craftingSlots[1]) {
      setCraftingSlots([craftingSlots[0], element]);
    }
  };

  const combineElements = useCallback((el1: ElementData, el2: ElementData) => {
    const key1 = `${el1.id}+${el2.id}`;
    const key2 = `${el2.id}+${el1.id}`;

    const resultId = RECIPES[key1] || RECIPES[key2];

    if (resultId && ALL_ELEMENTS[resultId]) {
      const newElement = ALL_ELEMENTS[resultId];
      const isNew = !discovered.has(resultId);
      setIsNewDiscovery(isNew);
      if (isNew) {
        setDiscovered(prev => new Set(prev).add(resultId));
      }
      setLastDiscovery(newElement);
      setJustCrafted(true);
      setCraftingSlots([newElement, null]);
    } else {
      setShake(true);
      setTimeout(() => {
          setShake(false);
          setCraftingSlots([null, null]);
      }, 400); // Corresponds to shake animation
    }
    
    // Short delay to allow result to render before enabling interaction
    setTimeout(() => setIsCombining(false), 50);

  }, [discovered]);

  useEffect(() => {
    if (craftingSlots[0] && craftingSlots[1]) {
        const [el1, el2] = craftingSlots;
        if(el1 && el2) {
            setIsCombining(true);
            setTimeout(() => {
              combineElements(el1, el2);
            }, 400); // Corresponds to merge animation duration
        }
    }
  }, [craftingSlots, combineElements]);

  const clearCraftingSlot = (index: number) => {
    if (isCombining) return;
    setJustCrafted(false);
    const newSlots = [...craftingSlots] as [ElementData | null, ElementData | null];
    newSlots[index] = null;
    setCraftingSlots(newSlots);
  }
  
  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all your progress?')) {
      localStorage.removeItem('discoveredElements');
      setDiscovered(new Set(INITIAL_ELEMENTS.map(e => e.id)));
      setCraftingSlots([null, null]);
      setLastDiscovery(null);
      setJustCrafted(false);
      setIsGoalReached(false);
    }
  };


  return (
    <div className="flex flex-col h-screen font-sans bg-gray-950 text-gray-200 overflow-hidden">
      <header className="p-4 border-b border-slate-800 flex justify-between items-center z-10 shadow-md bg-gray-950/80 backdrop-blur-sm">
        <h1 className="text-2xl font-bold tracking-wider">
          <span className="text-violet-400">AGI</span> Craft
        </h1>
        <div className="flex items-center space-x-4">
          <ResetButton onReset={handleReset} />
          <a href="https://github.com/google/generative-ai-docs/tree/main/demos/infinite-craft" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors" title="View on GitHub">
            <GithubIcon />
          </a>
        </div>
      </header>

      <div className="flex flex-1 flex-col-reverse md:flex-row overflow-hidden">
        <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
          <GoalDisplay isComplete={isGoalReached} />
          <CraftingArea 
            slots={craftingSlots} 
            onDrop={handleDrop}
            onSlotClick={clearCraftingSlot}
            shake={shake}
            isCombining={isCombining}
            justCrafted={justCrafted}
          />
           <div className="mt-8 text-center text-gray-500">
            <p>Combine concepts to build towards Artificial General Intelligence.</p>
            <p>Drag elements from the panel into the crafting area.</p>
          </div>
        </main>

        <aside className="w-full md:w-80 lg:w-96 bg-slate-800/50 border-t md:border-t-0 md:border-l border-slate-800 overflow-hidden flex flex-col h-1/3 md:h-auto">
          <ElementPanel elements={discoveredElements} lastDiscovery={lastDiscovery} isNewDiscovery={isNewDiscovery}/>
        </aside>
      </div>

      <DiscoveryToast 
        element={lastDiscovery}
        isNew={isNewDiscovery}
        key={lastDiscovery?.id ? `${lastDiscovery.id}-${Date.now()}` : 'toast'} // Force re-render
      />
    </div>
  );
};

export default App;