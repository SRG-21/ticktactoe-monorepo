import React from 'react';
import { Difficulty } from '@/types/game';
import { Button } from '../ui/Button';

interface DifficultySelectorProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({
  difficulty,
  onDifficultyChange,
  disabled = false,
}) => {
  const difficulties: { value: Difficulty; label: string; icon: string }[] = [
    { value: 'easy', label: 'Easy', icon: '😊' },
    { value: 'medium', label: 'Medium', icon: '🤔' },
    { value: 'hard', label: 'Hard', icon: '🔥' },
  ];

  return (
    <div className="flex flex-col space-y-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        AI Difficulty
      </label>
      <div className="flex gap-2">
        {difficulties.map((diff) => (
          <Button
            key={diff.value}
            variant={difficulty === diff.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onDifficultyChange(diff.value)}
            disabled={disabled}
            className="flex-1"
          >
            <span className="mr-1">{diff.icon}</span>
            {diff.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
