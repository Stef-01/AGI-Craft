import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor, MouseSensor, TouchSensor } from '@dnd-kit/core';
import { ALL_ELEMENTS, INITIAL_ELEMENTS, RECIPES } from './constants';
import type { ElementData } from './types';
import { ElementPanel } from './components/ElementPanel';
import { CraftingArea } from './components/CraftingArea';
import { DiscoveryToast } from './components/DiscoveryToast';
import { ResetButton } from './components/ResetButton';
import { GithubIcon } from './components/GithubIcon';
import { GoalDisplay } from './components/GoalDisplay';
import { DraggableElementIcon } from './components/ElementIcon';
import { motion, AnimatePresence } from 'framer-motion';
import { audio } from './utils/audio';
import { RecipeModal } from './components/RecipeModal';
import { Brain, Lock, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { BackgroundEffects } from './components/BackgroundEffects';
import { TimerDisplay } from './components/TimerDisplay';

const App: React.FC = () => {
  // --- State ---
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
  const [selectedElement, setSelectedElement] = useState<ElementData | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [devMode, setDevMode] = useState(false);

  const toggleMute = useCallback(() => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    audio.setEnabled(!newMuted);
  }, [isMuted]);

  // --- Timer State ---
  const [startTime, setStartTime] = useState<number>(() => {
    const saved = localStorage.getItem('runStartTime');
    return saved ? parseInt(saved) : Date.now();
  });
  const [elapsedTime, setElapsedTime] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(() => {
    const saved = localStorage.getItem('bestRunTime');
    return saved ? parseInt(saved) : null;
  });

  // --- Effects ---

  // Initialize start time if not present
  useEffect(() => {
    if (!localStorage.getItem('runStartTime')) {
      const now = Date.now();
      setStartTime(now);
      localStorage.setItem('runStartTime', now.toString());
    }
  }, []);

  // Timer Loop
  useEffect(() => {
    if (isGoalReached) return;

    const interval = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 100); // Update every 100ms

    return () => clearInterval(interval);
  }, [startTime, isGoalReached]);

  // Goal Check & Score Saving
  useEffect(() => {
    if (discovered.has('guardian_agi') && !isGoalReached) {
      setIsGoalReached(true);
      const finalTime = Date.now() - startTime;

      // Update Best Time
      if (bestTime === null || finalTime < bestTime) {
        setBestTime(finalTime);
        localStorage.setItem('bestRunTime', finalTime.toString());
        // Could show a "New Record!" toast here
      }

      // Clear current run start time so next reload starts fresh? 
      // Or keep it to show the finished time. Let's keep it.
    } else if (discovered.has('guardian_agi')) {
      // Already reached, just ensure state is consistent
      setIsGoalReached(true);
    }
  }, [discovered, startTime, bestTime, isGoalReached]);

  // Persist Discovered
  useEffect(() => {
    localStorage.setItem('discoveredElements', JSON.stringify(Array.from(discovered)));
  }, [discovered]);

  // Dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(MouseSensor),
    useSensor(TouchSensor)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    audio.playPickup();
    setLastDiscovery(null);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    // The actual drop logic for combining elements is now handled within CraftingArea
    // or by the `handleDrop` function if an element is dropped onto the crafting area.
    // This `handleDragEnd` primarily manages the drag overlay state.
  }, []);

  const handleDrop = useCallback((element: ElementData) => {
    if (isCombining) return;
    setLastDiscovery(null);
    setJustCrafted(false); // A drop is not a craft result
    if (!craftingSlots[0]) {
      setCraftingSlots([element, null]);
    } else if (!craftingSlots[1]) {
      setCraftingSlots([craftingSlots[0], element]);
    }
  }, [isCombining, craftingSlots]);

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
      if (el1 && el2) {
        setIsCombining(true);
        setTimeout(() => {
          combineElements(el1, el2);
        }, 400); // Corresponds to merge animation duration
      }
    }
  }, [craftingSlots, combineElements]);

  const clearCraftingSlot = useCallback((index: number) => {
    if (isCombining) return;
    setJustCrafted(false);
    setCraftingSlots(prev => {
      const newSlots = [...prev] as [ElementData | null, ElementData | null];
      newSlots[index] = null;
      return newSlots;
    });
  }, [isCombining]);

  const handleReset = useCallback(() => {
    if (window.confirm('Are you sure you want to reset all your progress?')) {
      localStorage.removeItem('discoveredElements');
      localStorage.removeItem('runStartTime');
      // We do NOT clear bestRunTime

      setDiscovered(new Set(INITIAL_ELEMENTS.map(e => e.id)));
      setCraftingSlots([null, null]);
      setLastDiscovery(null);
      setJustCrafted(false);
      setIsGoalReached(false);

      // Reset Timer
      const now = Date.now();
      setStartTime(now);
      localStorage.setItem('runStartTime', now.toString());
      setElapsedTime(0);
    }
  }, []);

  // Hint Logic
  const getHint = useCallback(() => {
    // 1 Hour Restriction (3600000 ms)
    if (elapsedTime < 3600000 && !devMode) {
      alert("Neural Link offline. System requires 1 hour of processing time to calibrate.");
      return;
    }

    const discoveredIds = Array.from(discovered);
    let possibleRecipe: string | null = null;

    // 1. Try to find a recipe that makes a NEW element
    for (const [key, result] of Object.entries(RECIPES)) {
      if (discovered.has(result)) continue; // Already found this result
      const [a, b] = key.split('+');
      if (discovered.has(a) && discovered.has(b)) { // Use discovered.has for Set
        possibleRecipe = `${ALL_ELEMENTS[a].name} + ${ALL_ELEMENTS[b].name}`;
        break;
      }
    }

    // 2. If no new elements can be made, suggest ANY valid combination
    if (!possibleRecipe) {
      for (const [key, result] of Object.entries(RECIPES)) {
        const [a, b] = key.split('+');
        if (discovered.has(a) && discovered.has(b)) { // Use discovered.has for Set
          possibleRecipe = `${ALL_ELEMENTS[a].name} + ${ALL_ELEMENTS[b].name}`;
          break;
        }
      }
    }

    if (possibleRecipe) {
      alert(`Neural Link Analysis:\nTry combining ${possibleRecipe}`);
    } else {
      alert("Neural Link Analysis:\nNo known combinations available with current elements. Keep exploring!");
    }
  }, [discovered, elapsedTime, devMode]);


  const discoveredElements = React.useMemo(() => {
    if (devMode) {
      return Object.values(ALL_ELEMENTS);
    }
    return Array.from(discovered).map((id: string) => ALL_ELEMENTS[id]).filter(Boolean);
  }, [discovered, devMode]);

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="h-screen bg-slate-950 text-slate-200 font-sans selection:bg-violet-500/30 overflow-hidden relative">

        <BackgroundEffects />

        {/* Header */}
        <motion.div
          className="flex flex-col h-full z-10"
          animate={isNewDiscovery ? { x: [-5, 5, -5, 5, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          <header className="relative z-10 p-4 border-b border-white/5 bg-white/5 backdrop-blur-md flex justify-between items-center shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20 animate-pulse">
                <span className="text-xl font-bold text-white">A</span>
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
                AGI Craft
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setDevMode(!devMode)}
                className={`p-2 rounded-full transition-all duration-300 ${devMode ? 'bg-violet-500/20 text-violet-300' : 'bg-white/5 text-slate-400 hover:bg-violet-500/20 hover:text-violet-300'}`}
                title={devMode ? "Disable Dev Mode" : "Enable Dev Mode"}
              >
                {devMode ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <button
                onClick={toggleMute}
                className="p-2 rounded-full bg-white/5 hover:bg-violet-500/20 text-slate-400 hover:text-violet-300 transition-all duration-300"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <TimerDisplay
                elapsedTime={elapsedTime}
                bestTime={bestTime}
                isGoalReached={isGoalReached}
              />

              <button
                onClick={getHint}
                className={`p-2 rounded-full bg-white/5 transition-all duration-300 group relative ${elapsedTime < 3600000 && !devMode
                  ? 'text-slate-600 cursor-not-allowed hover:bg-white/5'
                  : 'text-slate-400 hover:bg-violet-500/20 hover:text-violet-300'
                  }`}
                title={elapsedTime < 3600000 && !devMode ? "Neural Link Offline (Requires 1h)" : "Neural Link (Hint)"}
              >
                {elapsedTime < 3600000 && !devMode ? (
                  <Lock className="w-5 h-5" />
                ) : (
                  <>
                    <Brain className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="absolute -bottom-1 left-1/2 w-1 h-1 bg-violet-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  </>
                )}
              </button>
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-center text-gray-400/80 text-sm"
              >
                <p>Combine concepts to build towards Artificial General Intelligence.</p>
                <p>Drag elements from the panel into the crafting area.</p>
              </motion.div>
            </main>

            <aside className="w-full md:w-80 lg:w-96 glass-panel border-l border-white/5 overflow-hidden flex flex-col h-1/3 md:h-full">
              <ElementPanel
                elements={discoveredElements}
                lastDiscovery={lastDiscovery}
                isNewDiscovery={isNewDiscovery}
                onElementClick={(element) => {
                  audio.playHover();
                  setSelectedElement(element);
                  setLastDiscovery(null);
                }}
              />
            </aside>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {lastDiscovery && (isNewDiscovery || lastDiscovery.id === 'guardian_agi') && (
            <DiscoveryToast
              element={lastDiscovery}
              isNew={isNewDiscovery}
              key={lastDiscovery.id}
              onClose={() => setLastDiscovery(null)}
            />
          )}
        </AnimatePresence>

        <DragOverlay dropAnimation={{
          duration: 250,
          easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
        }}>
          {activeId ? (
            <div className="cursor-grabbing scale-110 pointer-events-none relative">
              {/* Drag Trail Effect */}
              <motion.div
                className="absolute inset-0 bg-violet-500/30 rounded-full blur-xl"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1.5 }}
                exit={{ opacity: 0, scale: 0 }}
              />
              <DraggableElementIcon
                element={ALL_ELEMENTS[activeId]}
                isOverlay
              />
            </div>
          ) : null}
        </DragOverlay>

        {selectedElement && (
          <RecipeModal
            element={selectedElement}
            onClose={() => setSelectedElement(null)}
          />
        )}
      </div>
    </DndContext>
  );
};

export default App;