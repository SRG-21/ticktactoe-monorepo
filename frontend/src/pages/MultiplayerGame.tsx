import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useMultiplayerStore } from '@/store/multiplayerStore';
import { Board } from '@/components/game/Board';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export default function MultiplayerGame() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const hasInitialized = useRef(false);
  
  // Get player credentials from localStorage
  const [playerId] = useState(() => localStorage.getItem('ttt_player_id'));
  const [token] = useState(() => localStorage.getItem('ttt_player_token'));
  const [playerName] = useState(() => localStorage.getItem('ttt_player_name') || 'Player');
  
  console.log('🔧 MultiplayerGame render:', { hasInitialized: hasInitialized.current });
  console.log('🔧 ENV CHECK - VITE_WS_URL:', import.meta.env.VITE_WS_URL);
  console.log('🔧 ENV CHECK - VITE_API_URL:', import.meta.env.VITE_API_URL);
  console.log('MultiplayerGame credentials:', { playerId, token, playerName, gameId });
  
  // Get game state from store
  const gameState = useMultiplayerStore();
  const { 
    board, 
    currentTurn, 
    gameStatus, 
    opponentName, 
    playerSymbol, 
    winner, 
    winningLine,
    connectionStatus 
  } = gameState;
  
  // Initialize WebSocket connection
  const { makeMove, isConnected } = useWebSocket(
    gameId || null,
    playerId,
    token
  );
  
  // Determine if it's the current player's turn
  const isMyTurn = currentTurn === playerId;

  // Redirect if no credentials
  useEffect(() => {
    if (!playerId || !token || !gameId) {
      console.error('Missing credentials or gameId');
      navigate('/multiplayer');
    }
  }, [playerId, token, gameId, navigate]);

  const handleCellClick = (index: number) => {
    console.log('🖱️ Cell clicked:', index);
    console.log('📊 Current state:', {
      isConnected,
      gameStatus,
      isMyTurn,
      currentTurn,
      playerId,
      opponentName,
      boardCell: board[index]
    });
    
    if (!isConnected) {
      console.warn('❌ Not connected to game');
      return;
    }
    
    if (!opponentName) {
      console.warn('❌ Opponent not connected yet');
      return;
    }
    
    if (gameStatus === 'finished') {
      console.warn('❌ Game is finished');
      return;
    }
    
    if (!isMyTurn) {
      console.warn('❌ Not your turn. Current turn:', currentTurn, 'Your ID:', playerId);
      return;
    }
    
    if (board[index] !== null && board[index] !== '') {
      console.warn('❌ Cell already occupied:', board[index]);
      return;
    }
    
    console.log('✅ Making move at index:', index);
    makeMove(index);
  };

  const handleLeaveGame = () => {
    navigate('/multiplayer');
  };

  // Show loading while connecting
  if (connectionStatus === 'connecting') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8">
          <div className="flex flex-col items-center gap-4">
            <Spinner size="lg" />
            <p className="text-gray-600 dark:text-gray-400">Connecting to game...</p>
          </div>
        </Card>
      </div>
    );
  }

  // Show error if connection failed
  if (connectionStatus === 'disconnected') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8">
          <div className="flex flex-col items-center gap-4">
            <p className="text-red-500 font-semibold">Connection Lost</p>
            <p className="text-gray-600 dark:text-gray-400">Unable to connect to the game server</p>
            <Button onClick={() => navigate('/multiplayer')}>Back to Lobby</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board - Main Area */}
        <div className="lg:col-span-2">
          <Card>
            <h1 className="text-3xl font-bold mb-6 text-center text-gray-900 dark:text-white">
              Multiplayer Game
            </h1>
            
            {/* Game Status */}
            <div className="mb-8 text-center">
              {gameStatus === 'waiting' && (
                <div className="space-y-2">
                  <p className="text-xl text-gray-600 dark:text-gray-400">
                    Waiting for opponent to join...
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    Game Code: <span className="font-mono font-bold">{gameId}</span>
                  </p>
                </div>
              )}
              {(gameStatus === 'playing' || (gameStatus === 'waiting' && opponentName)) && (
                <p className="text-2xl font-semibold">
                  {isMyTurn ? (
                    <span className="text-green-600 dark:text-green-400">Your turn!</span>
                  ) : (
                    <span className="text-blue-600 dark:text-blue-400">Opponent's turn...</span>
                  )}
                </p>
              )}
              {gameStatus === 'finished' && (
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    Game Over!
                  </p>
                  {winner && (
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      {winner === playerId ? 'You won! 🎉' : 'Opponent won!'}
                    </p>
                  )}
                  {!winner && (
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      It's a draw!
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Game Board */}
            <div className="mt-8">
              <Board
                key={board.join('-')}
                board={board}
                winningLine={winningLine}
                onCellClick={handleCellClick}
                disabled={!isConnected || gameStatus === 'finished' || !isMyTurn || !opponentName}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-center gap-4 mt-8">
              <Button
                variant="secondary"
                onClick={handleLeaveGame}
              >
                Leave Game
              </Button>
            </div>
          </Card>
        </div>

        {/* Sidebar - Game Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Connection Status */}
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
              Connection
            </h3>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <span className="text-green-500 font-medium flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Connected
                </span>
              ) : (
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <Spinner size="sm" />
                  Connecting...
                </span>
              )}
            </div>
          </Card>

          {/* Player Info */}
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
              Players
            </h3>
            <div className="space-y-3">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">You</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {playerName} {playerSymbol ? `(${playerSymbol})` : ''}
                </p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Opponent</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {opponentName || 'Waiting...'}
                </p>
              </div>
            </div>
          </Card>

          {/* Game Code */}
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
              Game Code
            </h3>
            <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-center">
              <p className="text-2xl font-mono font-bold text-gray-900 dark:text-white tracking-wider">
                {gameId}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Share this code with your opponent
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
