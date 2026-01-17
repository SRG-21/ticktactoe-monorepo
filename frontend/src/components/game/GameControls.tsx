import React from 'react';
import { Button } from '../ui/Button';
import { Toggle } from '../ui/Toggle';

interface GameControlsProps {
  onNewGame: () => void;
  onPlayerSymbolChange: (symbol: 'X' | 'O') => void;
  playerSymbol: 'X' | 'O';
  teachingMode: boolean;
  onTeachingModeToggle: () => void;
  onHint?: () => void;
  gameStarted: boolean;
  canShowHint?: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  onNewGame,
  onPlayerSymbolChange,
  playerSymbol,
  teachingMode,
  onTeachingModeToggle,
  onHint,
  gameStarted,
  canShowHint = true,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Play as
        </label>
        <div className="flex gap-2">
          <Button
            variant={playerSymbol === 'X' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onPlayerSymbolChange('X')}
            disabled={gameStarted}
            className="flex-1"
          >
            X (First)
          </Button>
          <Button
            variant={playerSymbol === 'O' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onPlayerSymbolChange('O')}
            disabled={gameStarted}
            className="flex-1"
          >
            O (Second)
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Teaching Mode
        </label>
        <Toggle
          enabled={teachingMode}
          onChange={onTeachingModeToggle}
        />
      </div>

      <div className="flex gap-2">
        <Button
          variant="primary"
          onClick={onNewGame}
          className="flex-1"
        >
          {gameStarted ? 'Restart Game' : 'Start Game'}
        </Button>
        {onHint && gameStarted && (
          <Button
            variant="secondary"
            onClick={onHint}
            disabled={!canShowHint}
            title="Get a hint for the best move"
          >
            💡 Hint
          </Button>
        )}
      </div>
    </div>
  );
};
