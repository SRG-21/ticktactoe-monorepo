import { Board } from '@/types/game';
import { getBestMove } from './minimax';
import { getLegalMoves } from '@/utils/board';
import { randomChoice } from '@/utils/helpers';

export function getEasyMove(board: Board, aiPlayer: 'X' | 'O'): number {
  const legalMoves = getLegalMoves(board);
  
  // 70% random move, 30% smart move
  if (Math.random() < 0.7) {
    return randomChoice(legalMoves);
  }
  
  // Limited depth minimax
  const result = getBestMove(board, aiPlayer, 2);
  
  // Miss obvious winning moves 40% of the time
  if (result.score >= 9 && Math.random() < 0.4) {
    const otherMoves = legalMoves.filter(m => m !== result.move);
    if (otherMoves.length > 0) {
      return randomChoice(otherMoves);
    }
  }
  
  return result.move;
}

export function getMediumMove(board: Board, aiPlayer: 'X' | 'O'): number {
  // Full minimax for medium - perfect play
  const result = getBestMove(board, aiPlayer);
  return result.move;
}

export function getHardMove(board: Board, aiPlayer: 'X' | 'O'): number {
  // Full minimax - perfect play
  const result = getBestMove(board, aiPlayer);
  return result.move;
}

export function getAIMove(board: Board, aiPlayer: 'X' | 'O', difficulty: 'easy' | 'medium' | 'hard'): number {
  switch (difficulty) {
    case 'easy':
      return getEasyMove(board, aiPlayer);
    case 'medium':
      return getMediumMove(board, aiPlayer);
    case 'hard':
      return getHardMove(board, aiPlayer);
  }
}
