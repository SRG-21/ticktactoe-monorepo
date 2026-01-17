import { Board } from '../types/game';
import { getAIMove } from './difficulty';

export interface WorkerRequest {
  type: 'calculate';
  board: Board;
  aiPlayer: 'X' | 'O';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface WorkerResponse {
  type: 'result' | 'error';
  move?: number;
  error?: string;
  timestamp: number;
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { type, board, aiPlayer, difficulty } = e.data;
  
  if (type === 'calculate') {
    try {
      const startTime = performance.now();
      const move = getAIMove(board, aiPlayer, difficulty);
      const endTime = performance.now();
      
      const response: WorkerResponse = {
        type: 'result',
        move,
        timestamp: endTime - startTime,
      };
      
      self.postMessage(response);
    } catch (error) {
      const response: WorkerResponse = {
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now(),
      };
      
      self.postMessage(response);
    }
  }
};

export {};
