import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { WorkerResponse } from '@/ai/minimax.worker';
import { generateMoveExplanation } from '@/ai/teacher';
import { AI_MOVE_DELAY } from '@/utils/constants';
import { sleep } from '@/utils/helpers';

export function useAI() {
  const workerRef = useRef<Worker | null>(null);
  const {
    board,
    difficulty,
    currentPlayer,
    playerSymbol,
    gameStatus,
    teachingMode,
    setAIMove,
    setAIThinking,
  } = useGameStore();

  useEffect(() => {
    // Initialize worker
    workerRef.current = new Worker(
      new URL('../ai/minimax.worker.ts', import.meta.url),
      { type: 'module' }
    );

    workerRef.current.onmessage = async (e: MessageEvent<WorkerResponse>) => {
      if (e.data.type === 'result' && e.data.move !== undefined) {
        // Add artificial delay for better UX
        await sleep(AI_MOVE_DELAY);

        const move = e.data.move;
        const aiPlayer = currentPlayer;

        // Generate explanation if teaching mode is on
        let explanation: string | undefined;
        if (teachingMode) {
          const exp = generateMoveExplanation(board, move, aiPlayer);
          explanation = exp.reason;
        }

        setAIMove(move, explanation);
      } else if (e.data.type === 'error') {
        console.error('AI worker error:', e.data.error);
        setAIThinking(false);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const requestAIMove = () => {
    if (!workerRef.current) return;
    if (gameStatus === 'finished') return;
    if (currentPlayer === playerSymbol) return; // Not AI's turn

    setAIThinking(true);

    const aiPlayer = currentPlayer;
    workerRef.current.postMessage({
      type: 'calculate',
      board,
      aiPlayer,
      difficulty,
    });
  };

  return { requestAIMove };
}
