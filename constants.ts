import { GameConfig } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 400;

export const CONFIG: GameConfig = {
  gravity: 0.6,
  jumpForce: -12,
  groundHeight: 50,
  baseSpeed: 5,
  speedIncrement: 0.001,
};

export const PLAYER_SIZE = { width: 40, height: 60 };
export const GORILLA_SIZE = { width: 70, height: 80 }; // Slightly larger gorilla

export const ASSETS = {
  PLAYER: '🏃',
  GORILLA: '🦍',
  OBSTACLE_ROCK: '🪨',
  OBSTACLE_LOG: '🪵',
  OBSTACLE_SNAKE: '🐍',
  OBSTACLE_TRAP: '🕸️',
  OBSTACLE_MUSHROOM: '🍄',
  OBSTACLE_COCONUT: '🥥',
  OBSTACLE_BUSH: '🌵',
  OBSTACLE_QUICKSAND: '🕳️',
  BACKGROUND_TREE: '🌴', // Changed to Palm tree for jungle vibe
  CLOUD: '☁️',
};