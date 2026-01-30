import React, { useState, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Overlay } from './components/Overlay';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);

  const startGame = useCallback(() => {
    setScore(0);
    setGameState(GameState.PLAYING);
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setGameState(GameState.GAME_OVER);
  }, []);

  const updateScore = useCallback((currentScore: number) => {
    setScore(currentScore);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 select-none">
      <div className="relative w-full max-w-4xl aspect-[2/1] bg-black rounded-lg shadow-2xl overflow-hidden border border-gray-700">
        
        {/* Game Layer */}
        <GameCanvas 
            gameState={gameState} 
            onGameOver={handleGameOver} 
            onScoreUpdate={updateScore}
        />

        {/* UI Overlay Layer */}
        <Overlay 
            gameState={gameState} 
            score={score} 
            onStart={startGame} 
            onRestart={startGame}
        />
        
      </div>
      
      <div className="mt-6 text-gray-500 text-sm text-center max-w-lg">
        <p>Pro Tip: The gorilla gets faster over time. Don't trip!</p>
        <p className="mt-2 text-xs opacity-50">Powered by React, Tailwind & Gemini API</p>
      </div>
    </div>
  );
};

export default App;
