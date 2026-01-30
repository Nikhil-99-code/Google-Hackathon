import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, Obstacle, ObstacleType, Particle } from '../types';
import { CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_SIZE, GORILLA_SIZE, ASSETS } from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onGameOver, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game State Refs (Mutable for performance loop)
  const scoreRef = useRef(0);
  const speedRef = useRef(CONFIG.baseSpeed);
  
  // Position Logic: Player at x=160, Gorilla at x=40 (approx) for a 120px gap.
  const PLAYER_X = 160; 
  const playerYRef = useRef(CANVAS_HEIGHT - CONFIG.groundHeight - PLAYER_SIZE.height);
  const playerVelocityRef = useRef(0);
  const isJumpingRef = useRef(false);
  
  const obstaclesRef = useRef<Obstacle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef(0);
  const backgroundOffsetRef = useRef(0);

  // Helper to spawn particles
  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random(),
        x,
        y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 1.0,
        color
      });
    }
  };

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    speedRef.current = CONFIG.baseSpeed;
    playerYRef.current = CANVAS_HEIGHT - CONFIG.groundHeight - PLAYER_SIZE.height;
    playerVelocityRef.current = 0;
    isJumpingRef.current = false;
    obstaclesRef.current = [];
    particlesRef.current = [];
    frameCountRef.current = 0;
    onScoreUpdate(0);
  }, [onScoreUpdate]);

  // Jump Action
  const jump = useCallback(() => {
    if (!isJumpingRef.current && gameState === GameState.PLAYING) {
      playerVelocityRef.current = CONFIG.jumpForce;
      isJumpingRef.current = true;
      // Spawn dust particles
      spawnParticles(PLAYER_X, playerYRef.current + PLAYER_SIZE.height, '#e2e8f0', 5);
    }
  }, [gameState]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault(); // Prevent scrolling
        jump();
      }
    };
    
    const handleTouch = (e: TouchEvent) => {
      e.preventDefault(); // Prevent scrolling/zoom
      jump();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouch, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, [jump]);

  // Start/Stop Loop based on GameState
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      // Fix: Always reset game state when entering PLAYING mode to ensure "Try Again" works cleanly
      resetGame();
      requestRef.current = requestAnimationFrame(gameLoop);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, resetGame]);

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // --- UPDATE ---
    frameCountRef.current++;
    scoreRef.current += 0.1 * (speedRef.current / CONFIG.baseSpeed);
    speedRef.current += CONFIG.speedIncrement;
    backgroundOffsetRef.current = (backgroundOffsetRef.current + speedRef.current * 0.5) % CANVAS_WIDTH;

    // Report score periodically to React state (for UI)
    if (frameCountRef.current % 10 === 0) {
      onScoreUpdate(Math.floor(scoreRef.current));
    }

    // Player Physics
    playerVelocityRef.current += CONFIG.gravity;
    playerYRef.current += playerVelocityRef.current;

    const groundY = CANVAS_HEIGHT - CONFIG.groundHeight - PLAYER_SIZE.height;
    
    if (playerYRef.current >= groundY) {
      playerYRef.current = groundY;
      playerVelocityRef.current = 0;
      isJumpingRef.current = false;
    }

    // Spawn Obstacles
    const spawnChance = 0.012 + (speedRef.current * 0.0005); 
    if (Math.random() < spawnChance && frameCountRef.current > 60) {
      const minGap = 350; // Proper gap between obstacles
      const lastObstacle = obstaclesRef.current[obstaclesRef.current.length - 1];
      
      if (!lastObstacle || (CANVAS_WIDTH - lastObstacle.x > minGap)) {
        const typeRoll = Math.random();
        let newObstacle: Obstacle;
        
        // Distribution of obstacle types
        if (typeRoll < 0.15) {
          // Rock (Classic)
          newObstacle = {
            id: Date.now(),
            type: ObstacleType.ROCK,
            x: CANVAS_WIDTH,
            y: CANVAS_HEIGHT - CONFIG.groundHeight - 40,
            width: 40, height: 40, speedMultiplier: 1.0,
          };
        } else if (typeRoll < 0.30) {
           // Log (Wide)
           newObstacle = {
            id: Date.now(),
            type: ObstacleType.LOG,
            x: CANVAS_WIDTH,
            y: CANVAS_HEIGHT - CONFIG.groundHeight - 30,
            width: 60, height: 30, speedMultiplier: 1.0,
          };
        } else if (typeRoll < 0.45) {
           // Snake (Low)
           newObstacle = {
            id: Date.now(),
            type: ObstacleType.SNAKE,
            x: CANVAS_WIDTH,
            y: CANVAS_HEIGHT - CONFIG.groundHeight - 35,
            width: 40, height: 35, speedMultiplier: 1.1,
          };
        } else if (typeRoll < 0.55) {
           // Trap (Spider Web)
           newObstacle = {
            id: Date.now(),
            type: ObstacleType.TRAP,
            x: CANVAS_WIDTH,
            y: CANVAS_HEIGHT - CONFIG.groundHeight - 45,
            width: 45, height: 45, speedMultiplier: 1.0,
          };
        } else if (typeRoll < 0.70) {
           // Thorny Bush (New)
           newObstacle = {
            id: Date.now(),
            type: ObstacleType.BUSH,
            x: CANVAS_WIDTH,
            y: CANVAS_HEIGHT - CONFIG.groundHeight - 40,
            width: 45, height: 40, speedMultiplier: 1.0,
          };
        } else if (typeRoll < 0.85) {
            // Quicksand Pit (New - Low profile)
            newObstacle = {
             id: Date.now(),
             type: ObstacleType.QUICKSAND,
             x: CANVAS_WIDTH,
             y: CANVAS_HEIGHT - CONFIG.groundHeight - 20, 
             width: 60, height: 20, speedMultiplier: 1.0,
           };
        } else {
           // Falling Coconut (New)
           newObstacle = {
            id: Date.now(),
            type: ObstacleType.COCONUT,
            x: CANVAS_WIDTH,
            y: -50, // Spawn above screen
            width: 35, height: 35,
            speedMultiplier: 1.2,
            vy: 3 + Math.random() * 2 // Falling speed
           };
        }
        obstaclesRef.current.push(newObstacle);
      }
    }

    // Move Obstacles
    obstaclesRef.current.forEach(obs => {
      obs.x -= speedRef.current * obs.speedMultiplier;

      // Handle Falling mechanics
      if (obs.type === ObstacleType.COCONUT && obs.vy) {
        obs.y += obs.vy;
        const groundLevel = CANVAS_HEIGHT - CONFIG.groundHeight - obs.height;
        if (obs.y > groundLevel) {
            obs.y = groundLevel;
            obs.vy = 0; // Stop falling
            // Optional: bounce effect could go here
        }
      }
    });

    // Remove off-screen obstacles
    obstaclesRef.current = obstaclesRef.current.filter(obs => obs.x + obs.width > -50);

    // Update Particles
    particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);


    // Collision Detection (AABB)
    // Reduce hitbox slightly to be forgiving
    const playerHitbox = {
        x: PLAYER_X - PLAYER_SIZE.width / 2 + 15, 
        y: playerYRef.current + 10,
        width: PLAYER_SIZE.width - 30,
        height: PLAYER_SIZE.height - 15
    };

    for (const obs of obstaclesRef.current) {
        const obsHitbox = {
            x: obs.x + 10,
            y: obs.y + 10,
            width: obs.width - 20,
            height: obs.height - 15
        };

        if (
            playerHitbox.x < obsHitbox.x + obsHitbox.width &&
            playerHitbox.x + playerHitbox.width > obsHitbox.x &&
            playerHitbox.y < obsHitbox.y + obsHitbox.height &&
            playerHitbox.height + playerHitbox.y > obsHitbox.y
        ) {
            // Collision!
            spawnParticles(playerHitbox.x + playerHitbox.width/2, playerHitbox.y + playerHitbox.height/2, 'red', 20);
            onGameOver(Math.floor(scoreRef.current));
            return; // Stop loop
        }
    }


    // --- DRAW ---
    
    // Clear
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, "#87CEEB");
    gradient.addColorStop(1, "#E0F7FA");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Sun
    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH - 50, 50, 30, 0, Math.PI * 2);
    ctx.fill();

    // Draw Background Trees (Parallax)
    // Use Emoji font for trees too
    ctx.font = "60px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
    const treeSpacing = 200;
    const bgOffset = backgroundOffsetRef.current * 0.5;
    for (let i = 0; i < CANVAS_WIDTH / treeSpacing + 2; i++) {
        const x = (i * treeSpacing) - (bgOffset % treeSpacing);
        ctx.fillText(ASSETS.BACKGROUND_TREE, x, CANVAS_HEIGHT - CONFIG.groundHeight - 30);
    }
    
    // Draw Ground
    ctx.fillStyle = "#4a7c59"; // Jungle Green
    ctx.fillRect(0, CANVAS_HEIGHT - CONFIG.groundHeight, CANVAS_WIDTH, CONFIG.groundHeight);
    
    // Ground detail lines
    ctx.strokeStyle = "#2d4f36";
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Just simple lines moving
    const lineSpeedOffset = (frameCountRef.current * speedRef.current) % 50;
    for(let i=0; i<CANVAS_WIDTH; i+=50) {
        ctx.moveTo(i - lineSpeedOffset, CANVAS_HEIGHT - CONFIG.groundHeight);
        ctx.lineTo(i - lineSpeedOffset - 20, CANVAS_HEIGHT);
    }
    ctx.stroke();

    // Draw Obstacles
    ctx.textAlign = 'left'; // Reset alignment for obstacles
    obstaclesRef.current.forEach(obs => {
        let sprite = ASSETS.OBSTACLE_ROCK;
        if (obs.type === ObstacleType.LOG) sprite = ASSETS.OBSTACLE_LOG;
        if (obs.type === ObstacleType.SNAKE) sprite = ASSETS.OBSTACLE_SNAKE;
        if (obs.type === ObstacleType.TRAP) sprite = ASSETS.OBSTACLE_TRAP;
        if (obs.type === ObstacleType.MUSHROOM) sprite = ASSETS.OBSTACLE_MUSHROOM;
        if (obs.type === ObstacleType.COCONUT) sprite = ASSETS.OBSTACLE_COCONUT;
        if (obs.type === ObstacleType.BUSH) sprite = ASSETS.OBSTACLE_BUSH;
        if (obs.type === ObstacleType.QUICKSAND) sprite = ASSETS.OBSTACLE_QUICKSAND;
        
        // CRITICAL FIX: Use specific Emoji fonts to prevent "hollow squares"
        ctx.font = `${obs.height}px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif`;
        ctx.fillText(sprite, obs.x, obs.y + obs.height - 5);
        
        // Debug Hitbox
        // ctx.strokeStyle = 'red';
        // ctx.strokeRect(obs.x + 10, obs.y + 10, obs.width - 20, obs.height - 15);
    });

    // Helper for flipping direction
    // Emojis often face left by default (like 🏃). To face right, we scale(-1, 1).
    const drawFlippedEmoji = (emoji: string, x: number, y: number, size: number) => {
        ctx.save();
        ctx.font = `${size}px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif`;
        ctx.translate(x, y); // Translate to position
        ctx.scale(-1, 1); // Flip horizontally around the translated point
        ctx.textAlign = 'center'; // Center alignment makes flipping easier
        ctx.fillText(emoji, 0, 0); 
        ctx.restore();
    };

    // Draw Player (Flipped to run Right)
    // Bobbing animation
    const bob = isJumpingRef.current ? 0 : Math.sin(frameCountRef.current * 0.2) * 5;
    drawFlippedEmoji(
        ASSETS.PLAYER, 
        PLAYER_X, // Drawn centered at PLAYER_X
        playerYRef.current + PLAYER_SIZE.height - 5 + bob, 
        PLAYER_SIZE.height
    );

    // Draw Gorilla (Flipped to run Right)
    // Oscillating chase
    const gorillaX = 40 + Math.sin(frameCountRef.current * 0.05) * 10;
    const gorillaY = CANVAS_HEIGHT - CONFIG.groundHeight - 5;
    
    drawFlippedEmoji(
        ASSETS.GORILLA, 
        gorillaX, 
        gorillaY + bob, 
        GORILLA_SIZE.height
    );

    // Draw Particles
    particlesRef.current.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="w-full h-full max-w-4xl object-contain bg-gray-800 rounded-lg shadow-2xl touch-none"
    />
  );
};