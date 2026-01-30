export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export enum ObstacleType {
  ROCK = 'ROCK',
  LOG = 'LOG',
  SNAKE = 'SNAKE',
  TRAP = 'TRAP',
  MUSHROOM = 'MUSHROOM',
  COCONUT = 'COCONUT',
  BUSH = 'BUSH',
  QUICKSAND = 'QUICKSAND'
}

export interface Obstacle {
  id: number;
  type: ObstacleType;
  x: number;
  y: number;
  width: number;
  height: number;
  speedMultiplier: number; // Some obstacles might move faster
  vy?: number; // Vertical velocity for falling obstacles
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface GameConfig {
  gravity: number;
  jumpForce: number;
  groundHeight: number;
  baseSpeed: number;
  speedIncrement: number;
}

// AI Service Types
export interface TauntResponse {
  taunt: string;
}