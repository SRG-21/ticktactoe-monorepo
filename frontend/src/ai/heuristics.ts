import { Board } from '@/types/game';
import { checkWinner, getOpponent } from '@/utils/board';
import { WIN_PATTERNS } from '@/utils/constants';

// Evaluate terminal states
export function evaluateTerminal(board: Board, aiPlayer: 'X' | 'O', depth: number): number {
  const { winner } = checkWinner(board);
  
  if (winner === aiPlayer) {
    return 10 - depth; // Prefer faster wins
  } else if (winner && winner !== 'draw') {
    return depth - 10; // Prefer slower losses
  } else if (winner === 'draw') {
    return 0;
  }
  
  return 0; // Not terminal
}

// Heuristic evaluation for non-terminal states (Medium difficulty)
export function evaluateHeuristic(board: Board, aiPlayer: 'X' | 'O'): number {
  const opponent = getOpponent(aiPlayer);
  let score = 0;

  // Center control bonus
  if (board[4] === aiPlayer) score += 3;
  if (board[4] === opponent) score -= 3;

  // Corner control
  const corners = [0, 2, 6, 8];
  corners.forEach(corner => {
    if (board[corner] === aiPlayer) score += 2;
    if (board[corner] === opponent) score -= 2;
  });

  // Evaluate each winning pattern
  WIN_PATTERNS.forEach(pattern => {
    const aiCount = pattern.filter(i => board[i] === aiPlayer).length;
    const oppCount = pattern.filter(i => board[i] === opponent).length;
    const emptyCount = pattern.filter(i => board[i] === '').length;

    // Two in a row with empty third (near win/block)
    if (aiCount === 2 && emptyCount === 1) score += 50; // Winning move is critical!
    if (oppCount === 2 && emptyCount === 1) score -= 40; // Blocking is also critical!

    // Fork opportunities
    if (aiCount === 1 && emptyCount === 2) score += 1;
    if (oppCount === 1 && emptyCount === 2) score -= 1;
  });

  return score;
}

// Count winning opportunities
export function countThreats(board: Board, player: 'X' | 'O'): number {
  let threats = 0;
  
  WIN_PATTERNS.forEach(pattern => {
    const playerCount = pattern.filter(i => board[i] === player).length;
    const emptyCount = pattern.filter(i => board[i] === '').length;
    
    if (playerCount === 2 && emptyCount === 1) {
      threats++;
    }
  });
  
  return threats;
}

// Detect fork opportunities (two ways to win)
export function hasForkOpportunity(board: Board, player: 'X' | 'O'): boolean {
  return countThreats(board, player) >= 2;
}
