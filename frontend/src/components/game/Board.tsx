import React from 'react';
import { CellValue } from '@/types/game';
import { cn } from '@/utils/helpers';

interface BoardProps {
  board: CellValue[];
  winningLine: number[] | null;
  onCellClick: (cell: number) => void;
  disabled?: boolean;
  hintCell?: number | null;
}

export const Board: React.FC<BoardProps> = ({
  board,
  winningLine,
  onCellClick,
  disabled = false,
  hintCell = null,
}) => {
  console.log('🎨 Board component rendering with board:', board);
  console.log('🎨 Board as string:', board.join(','));
  console.log('🎨 Board details:');
  board.forEach((cell, idx) => {
    if (cell !== '') {
      console.log(`   Position ${idx}: ${cell}`);
    }
  });
  
  // Log winningLine for debugging
  if (winningLine) {
    console.log('🏆 Board received winningLine:', winningLine);
  }
  
  const getCellClasses = (index: number, value: CellValue) => {
    const isWinning = winningLine?.includes(index);
    const isEmpty = value === '';
    const isHint = hintCell === index;

    return cn(
      'aspect-square flex items-center justify-center text-4xl md:text-5xl font-bold rounded-lg transition-all duration-200',
      'border-2 border-gray-300 dark:border-gray-600',
      isEmpty && !disabled && 'hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer',
      isEmpty && disabled && 'cursor-not-allowed',
      !isEmpty && 'cursor-default',
      isWinning && 'bg-green-100 dark:bg-green-900 border-green-500 animate-pulse',
      isHint && 'ring-4 ring-blue-400 dark:ring-blue-600 animate-pulse',
      value === 'X' && 'text-blue-600 dark:text-blue-400',
      value === 'O' && 'text-red-600 dark:text-red-400'
    );
  };

  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-md mx-auto p-4">
      {board.map((value, index) => (
        <button
          key={`${index}-${value}-${board.join('')}`}
          className={getCellClasses(index, value)}
          onClick={() => !disabled && value === '' && onCellClick(index)}
          disabled={disabled || value !== ''}
          aria-label={`Cell ${index + 1}`}
        >
          {value && (
            <span className="animate-scale-in">
              {value}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};
