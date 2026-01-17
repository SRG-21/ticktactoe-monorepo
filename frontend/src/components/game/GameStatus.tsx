import React from 'react';
import { GameStatus as GameStatusType } from '@/types/game';
import { Spinner } from '../ui/Spinner';

interface GameStatusProps {
  gameStatus: GameStatusType;
  currentPlayer: 'X' | 'O';
  playerSymbol: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
  isAIThinking: boolean;
  lastAIExplanation: string | null;
  teachingMode: boolean;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  gameStatus,
  currentPlayer,
  playerSymbol,
  winner,
  isAIThinking,
  lastAIExplanation,
  teachingMode,
}) => {
  const getStatusMessage = () => {
    if (gameStatus === 'finished') {
      if (winner === 'draw') {
        return {
          message: "It's a draw!",
          icon: '🤝',
          color: 'text-yellow-600 dark:text-yellow-400',
        };
      } else if (winner === playerSymbol) {
        return {
          message: 'You won! 🎉',
          icon: '🏆',
          color: 'text-green-600 dark:text-green-400',
        };
      } else {
        return {
          message: 'AI won!',
          icon: '🤖',
          color: 'text-red-600 dark:text-red-400',
        };
      }
    }

    if (isAIThinking) {
      return {
        message: 'AI is thinking...',
        icon: <Spinner size="sm" />,
        color: 'text-blue-600 dark:text-blue-400',
      };
    }

    if (currentPlayer === playerSymbol) {
      return {
        message: 'Your turn',
        icon: '👆',
        color: 'text-blue-600 dark:text-blue-400',
      };
    } else {
      return {
        message: "AI's turn",
        icon: '🤖',
        color: 'text-purple-600 dark:text-purple-400',
      };
    }
  };

  const status = getStatusMessage();

  return (
    <div className="text-center space-y-3">
      <div className={`text-2xl font-bold ${status.color} flex items-center justify-center gap-2`}>
        {typeof status.icon === 'string' ? (
          <span className="text-3xl">{status.icon}</span>
        ) : (
          status.icon
        )}
        <span>{status.message}</span>
      </div>

      {teachingMode && lastAIExplanation && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-xl">💡</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                AI's Strategy:
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {lastAIExplanation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
