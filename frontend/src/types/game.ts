export type CellValue = 'X' | 'O' | '';
export type Board = [
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue
];

export type GameStatus = 'idle' | 'playing' | 'finished';
export type GameResult = 'win' | 'loss' | 'draw';
export type GameMode = 'single' | 'multi';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Move {
  cell: number;
  player: 'X' | 'O';
  timestamp: number;
  isAI?: boolean;
}

export interface WinningLine {
  cells: number[];
  winner: 'X' | 'O';
}

export interface GameState {
  board: Board;
  currentPlayer: 'X' | 'O';
  gameStatus: GameStatus;
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;
  moveHistory: Move[];
  startTime: number;
  endTime: number | null;
}
