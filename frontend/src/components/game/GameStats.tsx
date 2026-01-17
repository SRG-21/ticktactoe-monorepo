import React, { useEffect, useState } from 'react';
import { Move } from '@/types/game';

interface GameStatsProps {
  moveHistory: Move[];
  startTime: number;
  gameStatus: 'idle' | 'playing' | 'finished';
}

export const GameStats: React.FC<GameStatsProps> = ({
  moveHistory,
  startTime,
  gameStatus,
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, gameStatus]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">Moves</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {moveHistory.length}
        </div>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">Time</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {formatTime(elapsedTime)}
        </div>
      </div>
    </div>
  );
};
