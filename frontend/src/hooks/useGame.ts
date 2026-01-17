import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useAI } from './useAI';
import { saveGame } from '@/services/database';
import { GameResult } from '@/types/game';

export function useGame() {
  const {
    board,
    currentPlayer,
    gameStatus,
    winner,
    winningLine,
    playerSymbol,
    moveHistory,
    startTime,
    endTime,
    difficulty,
    makeMove,
    resetGame,
    setPlayerSymbol,
  } = useGameStore();

  const { requestAIMove } = useAI();

  // Check if AI should move
  useEffect(() => {
    if ((gameStatus === 'playing' || gameStatus === 'idle') && currentPlayer !== playerSymbol) {
      requestAIMove();
    }
  }, [currentPlayer, playerSymbol, gameStatus]);

  // Save game when finished
  useEffect(() => {
    if (gameStatus === 'finished' && endTime) {
      const duration = Math.floor((endTime - startTime) / 1000);
      
      let result: GameResult;
      if (winner === 'draw') {
        result = 'draw';
      } else if (winner === playerSymbol) {
        result = 'win';
      } else {
        result = 'loss';
      }

      saveGame({
        gameId: `single-${startTime}`,
        mode: 'single',
        difficulty,
        moves: moveHistory,
        result,
        winner: winner && winner !== 'draw' ? winner : undefined,
        winningLine: winningLine || undefined,
        timestamp: startTime,
        duration,
      }).catch(error => {
        console.error('Failed to save game:', error);
      });
    }
  }, [gameStatus, endTime]);

  const handleCellClick = (cell: number) => {
    if (currentPlayer !== playerSymbol) return; // Not player's turn
    if (gameStatus === 'finished') return; // Game is over

    const success = makeMove(cell);
    if (!success) {
      // Invalid move - could show animation or toast
      console.log('Invalid move');
    }
  };

  const startNewGame = (symbol: 'X' | 'O' = 'X') => {
    setPlayerSymbol(symbol);
    resetGame();

    // Start the game immediately
    useGameStore.setState({ gameStatus: 'playing' });

    // If AI goes first
    if (symbol === 'O') {
      setTimeout(() => {
        requestAIMove();
      }, 500);
    }
  };

  return {
    board,
    currentPlayer,
    gameStatus,
    winner,
    winningLine,
    playerSymbol,
    handleCellClick,
    startNewGame,
    resetGame,
  };
}
