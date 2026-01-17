import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Board } from '../components/game/Board';
import { GameStatus } from '../components/game/GameStatus';
import { GameControls } from '../components/game/GameControls';
import { DifficultySelector } from '../components/game/DifficultySelector';
import { GameStats } from '../components/game/GameStats';
import { useGame } from '../hooks/useGame';
import { useGameStore } from '../store/gameStore';
import { useHint } from '../hooks/useHint';
import type { Difficulty } from '../types/game';

const SinglePlayer: React.FC = () => {
  const {
    board,
    currentPlayer,
    gameStatus,
    winner,
    winningLine,
    playerSymbol,
    handleCellClick,
    startNewGame,
  } = useGame();

  const {
    difficulty,
    setDifficulty,
    teachingMode,
    toggleTeachingMode,
    lastAIExplanation,
    isAIThinking,
    moveHistory,
    startTime,
    hintCell,
  } = useGameStore();

  const { requestHint, canShowHint } = useHint();
  const [selectedSymbol, setSelectedSymbol] = useState<'X' | 'O'>('X');

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
  };

  const handlePlayerSymbolChange = (symbol: 'X' | 'O') => {
    setSelectedSymbol(symbol);
  };

  const handleNewGame = () => {
    startNewGame(selectedSymbol);
  };

  const gameStarted = gameStatus === 'playing' || gameStatus === 'finished';
  const isBoardDisabled = gameStatus === 'finished' || currentPlayer !== playerSymbol || isAIThinking;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board - Main Area */}
        <div className="lg:col-span-2">
          <Card>
            <h1 className="text-3xl font-bold mb-6 text-center">Single Player Mode</h1>
            
            <GameStatus
              gameStatus={gameStatus}
              currentPlayer={currentPlayer}
              playerSymbol={playerSymbol}
              winner={winner}
              isAIThinking={isAIThinking}
              lastAIExplanation={lastAIExplanation}
              teachingMode={teachingMode}
            />

            <div className="mt-8">
              <Board
                board={board}
                winningLine={winningLine}
                onCellClick={handleCellClick}
                disabled={isBoardDisabled}
                hintCell={hintCell}
              />
            </div>

            {gameStarted && (
              <div className="mt-6">
                <GameStats
                  moveHistory={moveHistory}
                  startTime={startTime}
                  gameStatus={gameStatus}
                />
              </div>
            )}
          </Card>
        </div>

        {/* Controls - Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <h2 className="text-xl font-bold mb-4">Game Settings</h2>
            
            <div className="space-y-6">
              <DifficultySelector
                difficulty={difficulty}
                onDifficultyChange={handleDifficultyChange}
                disabled={gameStarted}
              />

              <GameControls
                onNewGame={handleNewGame}
                onPlayerSymbolChange={handlePlayerSymbolChange}
                playerSymbol={selectedSymbol}
                teachingMode={teachingMode}
                onTeachingModeToggle={toggleTeachingMode}
                onHint={requestHint}
                gameStarted={gameStarted}
                canShowHint={canShowHint}
              />
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h3 className="font-semibold text-sm text-blue-900 dark:text-blue-100 mb-2">
                💡 Tips
              </h3>
              <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Enable Teaching Mode to see AI's strategy</li>
                <li>• Use hints to learn optimal moves</li>
                <li>• Try different difficulty levels</li>
                <li>• Choose X to go first, O to go second</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SinglePlayer;
