import { Board } from '@/types/game';
import { MinimaxResult } from './types';
import { checkWinner, getLegalMoves, makeMove, getOpponent } from '@/utils/board';
import { evaluateTerminal, evaluateHeuristic } from './heuristics';
import { MOVE_ORDERING } from '@/utils/constants';

const memoCache = new Map<string, MinimaxResult>();

export function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number,
  aiPlayer: 'X' | 'O',
  maxDepth: number = Infinity,
  evaluations: { count: number } = { count: 0 }
): MinimaxResult {
  evaluations.count++;

  // Check for terminal state FIRST
  const { winner } = checkWinner(board);
  if (winner !== null) {
    return {
      score: evaluateTerminal(board, aiPlayer, depth),
      move: -1,
      depth,
      evaluations: evaluations.count,
    };
  }

  // Depth limit reached (for medium difficulty)
  if (depth >= maxDepth) {
    // Even at depth limit, check if there's an immediate win/loss on next move
    const legalMoves = getLegalMoves(board);
    const opponent = getOpponent(aiPlayer);
    
    // Check if AI can win immediately
    for (const move of legalMoves) {
      const testBoard = makeMove(board, move, aiPlayer);
      const { winner: testWinner } = checkWinner(testBoard);
      if (testWinner === aiPlayer) {
        return {
          score: 100, // Immediate win!
          move,
          depth,
          evaluations: evaluations.count,
        };
      }
    }
    
    // Check if opponent can win immediately (must block!)
    for (const move of legalMoves) {
      const testBoard = makeMove(board, move, opponent);
      const { winner: testWinner } = checkWinner(testBoard);
      if (testWinner === opponent) {
        // Blocking is critical
        return {
          score: -100, // Must block or lose!
          move,
          depth,
          evaluations: evaluations.count,
        };
      }
    }
    
    // No immediate threats, use heuristic
    return {
      score: evaluateHeuristic(board, aiPlayer),
      move: -1,
      depth,
      evaluations: evaluations.count,
    };
  }

  // Memoization check
  const boardKey = board.join('') + isMaximizing;
  if (memoCache.has(boardKey)) {
    return memoCache.get(boardKey)!;
  }

  const legalMoves = getLegalMoves(board);
  
  // Order moves for better alpha-beta pruning
  const orderedMoves = orderMoves(legalMoves);

  if (isMaximizing) {
    let best: MinimaxResult = {
      score: -Infinity,
      move: orderedMoves[0],
      depth,
      evaluations: evaluations.count,
    };

    const moveScores: Array<{move: number, score: number}> = [];

    for (const move of orderedMoves) {
      const newBoard = makeMove(board, move, aiPlayer);
      
      // Debug logging at root level
      if (depth === 0) {
        console.log(`  Trying AI move ${move}:`, JSON.stringify(newBoard));
      }
      
      const result = minimax(
        newBoard,
        depth + 1,
        false,
        alpha,
        beta,
        aiPlayer,
        maxDepth,
        evaluations
      );

      moveScores.push({ move, score: result.score });
      
      // Debug logging at root level
      if (depth === 0) {
        console.log(`  Move ${move} -> score ${result.score}`);
      }

      if (result.score > best.score) {
        best = {
          score: result.score,
          move,
          depth,
          evaluations: evaluations.count,
        };
      }

      alpha = Math.max(alpha, result.score);
      
      // Don't prune at root level (depth 0) - evaluate all moves
      if (depth > 0 && beta <= alpha) {
        break; // Beta cutoff
      }
    }

    // Log at root level (depth 0)
    if (depth === 0) {
      console.log('All move evaluations:', moveScores.sort((a, b) => b.score - a.score));
      console.log('Best move chosen:', best.move, 'with score:', best.score);
    }

    memoCache.set(boardKey, best);
    return best;
  } else {
    let best: MinimaxResult = {
      score: Infinity,
      move: orderedMoves[0],
      depth,
      evaluations: evaluations.count,
    };

    const opponent = getOpponent(aiPlayer);
    for (const move of orderedMoves) {
      const newBoard = makeMove(board, move, opponent);
      const result = minimax(
        newBoard,
        depth + 1,
        true,
        alpha,
        beta,
        aiPlayer,
        maxDepth,
        evaluations
      );

      if (result.score < best.score) {
        best = {
          score: result.score,
          move,
          depth,
          evaluations: evaluations.count,
        };
      }

      beta = Math.min(beta, result.score);
      if (beta <= alpha) {
        break; // Alpha cutoff
      }
    }

    memoCache.set(boardKey, best);
    return best;
  }
}

// Order moves for better pruning (center, corners, edges)
function orderMoves(moves: number[]): number[] {
  return moves.sort((a, b) => {
    const aIndex = MOVE_ORDERING.indexOf(a);
    const bIndex = MOVE_ORDERING.indexOf(b);
    return aIndex - bIndex;
  });
}

export function getBestMove(board: Board, aiPlayer: 'X' | 'O', maxDepth: number = Infinity): MinimaxResult {
  memoCache.clear(); // Clear cache for new game position
  const result = minimax(board, 0, true, -Infinity, Infinity, aiPlayer, maxDepth);
  
  // Tiebreaker: If there are multiple moves with the same best score, prefer blocking moves
  const legalMoves = getLegalMoves(board);
  const opponent = getOpponent(aiPlayer);
  const allResults: MinimaxResult[] = [];
  
  for (const move of legalMoves) {
    const newBoard = makeMove(board, move, aiPlayer);
    const moveResult = minimax(newBoard, 1, false, -Infinity, Infinity, aiPlayer, maxDepth);
    allResults.push({ ...moveResult, move });
  }
  
  // Find all moves with the best score
  const bestScore = Math.max(...allResults.map(r => r.score));
  const bestMoves = allResults.filter(r => r.score === bestScore);
  
  if (bestMoves.length > 1) {
    // Check if any of the best moves blocks an immediate opponent win
    for (const moveResult of bestMoves) {
      const testBoard = makeMove(board, moveResult.move, opponent);
      const { winner } = checkWinner(testBoard);
      if (winner === opponent) {
        // This move blocks an immediate win - prefer it!
        return moveResult;
      }
    }
  }
  
  return result;
}

// Get all moves with their scores
export function getAllMovesWithScores(board: Board, aiPlayer: 'X' | 'O'): Array<{ move: number; score: number }> {
  const legalMoves = getLegalMoves(board);
  const movesWithScores: Array<{ move: number; score: number }> = [];

  for (const move of legalMoves) {
    const newBoard = makeMove(board, move, aiPlayer);
    const result = minimax(newBoard, 1, false, -Infinity, Infinity, aiPlayer);
    movesWithScores.push({ move, score: result.score });
  }

  return movesWithScores.sort((a, b) => b.score - a.score);
}
