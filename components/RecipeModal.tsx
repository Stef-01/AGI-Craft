import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ElementData } from '../types';
import { RECIPES, ALL_ELEMENTS } from '../constants';
import { ElementIcon } from './ElementIcon';
import { audio } from '../utils/audio';

interface RecipeModalProps {
    element: ElementData | null;
    onClose: () => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({ element, onClose }) => {
    if (!element) return null;

    // Find recipe(s) that create this element
    const recipes = Object.entries(RECIPES)
        .filter(([_, resultId]) => resultId === element.id)
        .map(([key]) => {
            const [id1, id2] = key.split('+');
            return [ALL_ELEMENTS[id1], ALL_ELEMENTS[id2]];
        });

    return (
        <AnimatePresence>
            {element && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900/90 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl shadow-violet-500/20 relative overflow-hidden"
                    >
                        {/* Background Glow */}
                        <div className="absolute -top-20 -right-20 w-60 h-60 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col items-center">
                            <h2 className="text-2xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">
                                Recipe Journal
                            </h2>

                            <div className="flex items-center justify-center mb-8">
                                <ElementIcon element={element} className="w-24 h-24 !text-5xl" />
                            </div>

                            <div className="w-full space-y-4">
                                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider text-center mb-4">Created By</h3>

                                {recipes.length > 0 ? (
                                    recipes.map((ingredients, idx) => (
                                        <div key={idx} className="flex items-center justify-center space-x-4 bg-white/5 p-3 rounded-xl border border-white/5">
                                            <ElementIcon element={ingredients[0]} className="w-12 h-12 !text-2xl" />
                                            <span className="text-gray-400 font-bold">+</span>
                                            <ElementIcon element={ingredients[1]} className="w-12 h-12 !text-2xl" />
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 italic">
                                        Primal Element (No Recipe)
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    audio.playHover();
                                    onClose();
                                }}
                                className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-medium transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
