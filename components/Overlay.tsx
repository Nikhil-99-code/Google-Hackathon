import React, { useEffect, useState } from 'react';
import { GameState } from '../types';
import { generateGorillaTaunt } from '../services/geminiService';

interface OverlayProps {
  gameState: GameState;
  score: number;
  onStart: () => void;
  onRestart: () => void;
}

export const Overlay: React.FC<OverlayProps> = ({ gameState, score, onStart, onRestart }) => {
  const [taunt, setTaunt] = useState<string>('');
  const [loadingTaunt, setLoadingTaunt] = useState(false);

  useEffect(() => {
    if (gameState === GameState.GAME_OVER) {
      setLoadingTaunt(true);
      generateGorillaTaunt(score).then(text => {
        setTaunt(text);
        setLoadingTaunt(false);
      });
    } else {
      setTaunt('');
    }
  }, [gameState, score]);

  if (gameState === GameState.PLAYING) {
    return (
      <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white font-bold py-2 px-6 rounded-full border border-white/30 text-xl shadow-lg">
        Distance: {Math.floor(score)}m
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10 transition-all duration-300">
      <div className="bg-gradient-to-br from-green-800 to-green-900 border-4 border-yellow-500 p-8 rounded-2xl shadow-2xl text-center max-w-md w-full transform transition-all hover:scale-105 mx-4">
        
        {gameState === GameState.START && (
          <>
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-2 drop-shadow-md">
              Jungle Escape
            </h1>
            <p className="text-green-100 mb-8 text-lg">Run from the Gorilla!</p>
            
            <div className="space-y-4">
              <div className="flex justify-center space-x-8 text-4xl mb-6">
                 <span className="animate-bounce" style={{ animationDelay: '0s' }}>🏃</span>
                 <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>💨</span>
                 <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🦍</span>
              </div>

              <p className="text-sm text-gray-300 mb-4">Space / Tap to Jump</p>
              
              <button
                onClick={onStart}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 text-white font-bold py-4 px-8 rounded-xl text-xl shadow-lg transform transition active:scale-95"
              >
                START RUNNING
              </button>
            </div>
          </>
        )}

        {gameState === GameState.GAME_OVER && (
          <>
            <h2 className="text-4xl font-bold text-red-500 mb-2 drop-shadow-md">CAUGHT!</h2>
            <div className="text-6xl mb-4">🦍</div>
            
            <div className="bg-black/30 p-4 rounded-lg mb-6">
                <p className="text-gray-300 text-sm uppercase tracking-wider mb-1">Final Distance</p>
                <p className="text-4xl font-mono font-bold text-white">{Math.floor(score)}m</p>
            </div>

            <div className="min-h-[80px] flex items-center justify-center mb-6 px-2">
                {loadingTaunt ? (
                    <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce delay-100"></div>
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce delay-200"></div>
                    </div>
                ) : (
                    <p className="text-yellow-200 italic font-medium text-lg">"{taunt}"</p>
                )}
            </div>

            <button
              onClick={onRestart}
              className="w-full bg-white text-green-900 hover:bg-gray-100 font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform transition active:scale-95 border-b-4 border-gray-300"
            >
              TRY AGAIN
            </button>
          </>
        )}
      </div>
    </div>
  );
};
