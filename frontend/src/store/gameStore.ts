import { create } from 'zustand';
import { Board, Move, GameStatus, Difficulty } from '@/types/game';
import { EMPTY_BOARD } from '@/utils/constants';
import { checkWinner, makeMove as makeBoardMove, isValidMove } from '@/utils/board';

interface GameState {
  // Board state
  board: Board;
  currentPlayer: 'X' | 'O';
  gameStatus: GameStatus;
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;

  // AI state
  difficulty: Difficulty;
  teachingMode: boolean;
  lastAIExplanation: string | null;
  isAIThinking: boolean;

  // Game stats
  moveHistory: Move[];
  startTime: number;
  endTime: number | null;
  playerSymbol: 'X' | 'O';

  // Hint system
  lastHintTime: number;
  hintCell: number | null;

  // Actions
  makeMove: (cell: number) => boolean;
  setAIMove: (cell: number, explanation?: string) => void;
  setDifficulty: (level: Difficulty) => void;
  toggleTeachingMode: () => void;
  resetGame: () => void;
  setPlayerSymbol: (symbol: 'X' | 'O') => void;
  setAIThinking: (thinking: boolean) => void;
  showHint: (cell: number) => void;
  clearHint: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  board: [...EMPTY_BOARD],
  currentPlayer: 'X',
  gameStatus: 'idle',
  winner: null,
  winningLine: null,
  difficulty: 'medium',
  teachingMode: false,
  lastAIExplanation: null,
  isAIThinking: false,
  moveHistory: [],
  startTime: Date.now(),
  endTime: null,
  playerSymbol: 'X',
  lastHintTime: 0,
  hintCell: null,

  // Make a move
  makeMove: (cell: number) => {
    const state = get();
    
    if (state.gameStatus === 'finished') {
      return false;
    }

    if (!isValidMove(state.board, cell)) {
      return false;
    }

    const newBoard = makeBoardMove(state.board, cell, state.currentPlayer);
    const move: Move = {
      cell,
      player: state.currentPlayer,
      timestamp: Date.now(),
      isAI: false,
    };

    const { winner, winningLine } = checkWinner(newBoard);

    set({
      board: newBoard,
      currentPlayer: state.currentPlayer === 'X' ? 'O' : 'X',
      moveHistory: [...state.moveHistory, move],
      winner,
      winningLine,
      gameStatus: winner !== null ? 'finished' : 'playing',
      endTime: winner !== null ? Date.now() : null,
      hintCell: null,
      startTime: state.gameStatus === 'idle' ? Date.now() : state.startTime, // Start timer on first move
    });

    return true;
  },

  // Set AI move
  setAIMove: (cell: number, explanation?: string) => {
    const state = get();
    
    const newBoard = makeBoardMove(state.board, cell, state.currentPlayer);
    const move: Move = {
      cell,
      player: state.currentPlayer,
      timestamp: Date.now(),
      isAI: true,
    };

    const { winner, winningLine } = checkWinner(newBoard);

    set({
      board: newBoard,
      currentPlayer: state.currentPlayer === 'X' ? 'O' : 'X',
      moveHistory: [...state.moveHistory, move],
      winner,
      winningLine,
      gameStatus: winner !== null ? 'finished' : 'playing',
      endTime: winner !== null ? Date.now() : null,
      lastAIExplanation: explanation || null,
      isAIThinking: false,
      hintCell: null,
      startTime: state.gameStatus === 'idle' ? Date.now() : state.startTime, // Start timer on first move
    });
  },

  setDifficulty: (level: Difficulty) => {
    set({ difficulty: level });
  },

  toggleTeachingMode: () => {
    set(state => ({ teachingMode: !state.teachingMode }));
  },

  resetGame: () => {
    set({
      board: [...EMPTY_BOARD],
      currentPlayer: 'X',
      gameStatus: 'idle',
      winner: null,
      winningLine: null,
      moveHistory: [],
      startTime: Date.now(),
      endTime: null,
      lastAIExplanation: null,
      isAIThinking: false,
      hintCell: null,
    });
  },

  setPlayerSymbol: (symbol: 'X' | 'O') => {
    set({ playerSymbol: symbol });
  },

  setAIThinking: (thinking: boolean) => {
    set({ isAIThinking: thinking });
  },

  showHint: (cell: number) => {
    set({
      hintCell: cell,
      lastHintTime: Date.now(),
    });
  },

  clearHint: () => {
    set({ hintCell: null });
  },
}));
