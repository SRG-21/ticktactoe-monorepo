import { Board, CellValue } from '@/types/game';
import { WIN_PATTERNS } from './constants';

export function checkWinner(board: Board): {
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;
} {
  // Check all winning patterns
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a] as 'X' | 'O',
        winningLine: pattern,
      };
    }
  }

  // Check for draw
  if (isBoardFull(board)) {
    return { winner: 'draw', winningLine: null };
  }

  // Game still in progress
  return { winner: null, winningLine: null };
}

export function isBoardFull(board: Board): boolean {
  return board.every(cell => cell !== '');
}

export function getLegalMoves(board: Board): number[] {
  return board
    .map((cell, index) => (cell === '' ? index : -1))
    .filter(index => index !== -1);
}

export function isValidMove(board: Board, cell: number): boolean {
  return cell >= 0 && cell < 9 && board[cell] === '';
}

export function makeMove(board: Board, cell: number, player: CellValue): Board {
  if (!isValidMove(board, cell)) {
    return board;
  }
  const newBoard = [...board] as Board;
  newBoard[cell] = player;
  return newBoard;
}

export function getOpponent(player: 'X' | 'O'): 'X' | 'O' {
  return player === 'X' ? 'O' : 'X';
}

export function boardToString(board: Board): string {
  return board.join('');
}

export function stringToBoard(str: string): Board {
  if (str.length !== 9) {
    throw new Error('Invalid board string');
  }
  return str.split('') as Board;
}

export function cloneBoard(board: Board): Board {
  return [...board] as Board;
}
