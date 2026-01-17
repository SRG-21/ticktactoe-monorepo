import { useGameStore } from '@/store/gameStore';
import { getBestMove } from '@/ai/minimax';
import { HINT_COOLDOWN } from '@/utils/constants';

export function useHint() {
  const {
    board,
    currentPlayer,
    playerSymbol,
    lastHintTime,
    gameStatus,
    showHint,
    clearHint,
  } = useGameStore();

  const canShowHint = () => {
    if (gameStatus !== 'playing') return false;
    if (currentPlayer !== playerSymbol) return false;
    
    const now = Date.now();
    const timeSinceLastHint = now - lastHintTime;
    return timeSinceLastHint >= HINT_COOLDOWN;
  };

  const requestHint = () => {
    if (!canShowHint()) return;

    const result = getBestMove(board, currentPlayer);
    if (result.move !== -1) {
      showHint(result.move);
      
      // Auto-clear hint after 3 seconds
      setTimeout(() => {
        clearHint();
      }, 3000);
    }
  };

  return {
    requestHint,
    canShowHint: canShowHint(),
  };
}
