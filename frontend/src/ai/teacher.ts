import { Board } from '@/types/game';
import { MoveExplanation } from './types';
import { getBestMove, getAllMovesWithScores } from './minimax';
import { CELL_LABELS } from '@/utils/constants';
import { checkWinner, makeMove, getOpponent } from '@/utils/board';
import { countThreats, hasForkOpportunity } from './heuristics';

export function generateMoveExplanation(
  board: Board,
  move: number,
  aiPlayer: 'X' | 'O'
): MoveExplanation {
  const score = getBestMove(board, aiPlayer).score;
  const cellLabel = CELL_LABELS[move];
  const opponent = getOpponent(aiPlayer);
  
  // Check if this is a winning move
  const testBoard = makeMove(board, move, aiPlayer);
  const { winner } = checkWinner(testBoard);
  
  if (winner === aiPlayer) {
    return {
      move,
      reason: `I played ${cellLabel.toLowerCase()} (${move}) to win the game!`,
      score,
    };
  }
  
  // Check if blocking opponent's win
  const opponentThreats = countThreats(board, opponent);
  if (opponentThreats > 0) {
    const testOpponentBoard = makeMove(board, move, opponent);
    const { winner: oppWinner } = checkWinner(testOpponentBoard);
    if (oppWinner === opponent) {
      return {
        move,
        reason: `I played ${cellLabel.toLowerCase()} (${move}) to block your winning move`,
        score,
      };
    }
  }
  
  // Check for fork creation
  if (hasForkOpportunity(testBoard, aiPlayer)) {
    return {
      move,
      reason: `I played ${cellLabel.toLowerCase()} (${move}) to create a fork (multiple winning paths)`,
      score,
    };
  }
  
  // Center control
  if (move === 4 && board[4] === '') {
    return {
      move,
      reason: `I played center (${move}) to maximize future winning opportunities`,
      score,
    };
  }
  
  // Corner play
  if ([0, 2, 6, 8].includes(move)) {
    return {
      move,
      reason: `I played corner ${cellLabel.toLowerCase()} (${move}) for strategic positioning`,
      score,
    };
  }
  
  // Default strategic move
  const evaluation = score > 0 ? 'advantage AI' : score < 0 ? 'advantage player' : 'balanced position';
  return {
    move,
    reason: `I played ${cellLabel.toLowerCase()} (${move}) for optimal positioning (${evaluation})`,
    score,
  };
}

export function getAlternativeMoves(board: Board, aiPlayer: 'X' | 'O'): MoveExplanation['alternativeMoves'] {
  const allMoves = getAllMovesWithScores(board, aiPlayer);
  
  return allMoves.slice(0, 3).map(({ move, score }) => ({
    move,
    score,
    reason: `${CELL_LABELS[move]}: Score ${score > 0 ? '+' : ''}${score}`,
  }));
}

export function generatePostGameAnalysis(
  board: Board,
  moveHistory: Array<{ cell: number; player: 'X' | 'O' }>,
  playerSymbol: 'X' | 'O'
): string {
  const { winner } = checkWinner(board);
  
  if (winner === playerSymbol) {
    return "Congratulations! You found the winning strategy.";
  }
  
  if (winner === 'draw') {
    return "Well played! You managed to achieve a draw against optimal play.";
  }
  
  // Analyze where player went wrong
  let analysis = "Analysis: ";
  
  // Find first suboptimal move
  for (let i = 0; i < moveHistory.length; i++) {
    const move = moveHistory[i];
    if (move.player === playerSymbol) {
      const prevBoard = reconstructBoard(moveHistory.slice(0, i));
      const bestMove = getBestMove(prevBoard, playerSymbol);
      
      if (bestMove.move !== move.cell && bestMove.score > -5) {
        analysis += `Move ${i + 1}: Playing ${CELL_LABELS[bestMove.move]} would have been stronger. `;
        break;
      }
    }
  }
  
  return analysis || "You played well, but the AI played perfectly!";
}

function reconstructBoard(moves: Array<{ cell: number; player: 'X' | 'O' }>): Board {
  const board: Board = ['', '', '', '', '', '', '', '', ''];
  moves.forEach(({ cell, player }) => {
    board[cell] = player;
  });
  return board;
}
