import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function MultiplayerLobby() {
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState('');
  const [gameCode, setGameCode] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateGame = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    
    setIsCreating(true);
    setError('');
    
    try {
      // Step 1: Register player to get playerId and token
      const registerResponse = await api.register(playerName);
      
      // Step 2: Create game with BOTH playerId AND token
      const createResponse = await api.createGame(
        registerResponse.playerId,
        registerResponse.token
      );
      
      // Store player info in localStorage
      localStorage.setItem('ttt_player_id', registerResponse.playerId);
      localStorage.setItem('ttt_player_token', registerResponse.token);
      localStorage.setItem('ttt_player_name', playerName);
      localStorage.setItem('ttt_player_symbol', 'X'); // Host is always X
      
      console.log('Stored credentials:', {
        playerId: registerResponse.playerId,
        token: registerResponse.token,
        playerName,
        symbol: 'X'
      });
      
      // Navigate to game
      navigate(`/multiplayer/${createResponse.gameId}`);
    } catch (err) {
      console.error('Failed to create game:', err);
      setError(err instanceof Error ? err.message : 'Failed to create game');
      setIsCreating(false);
    }
  };

  const handleJoinGame = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!gameCode.trim()) {
      setError('Please enter a game code');
      return;
    }
    
    setIsJoining(true);
    setError('');
    
    try {
      // Step 1: Register the player to get playerId and token
      const registerResponse = await api.register(playerName);
      
      // Step 2: Join the game with gameId, playerId AND token
      const joinResponse = await api.joinGame(
        gameCode.toUpperCase(),
        registerResponse.playerId,
        registerResponse.token
      );
      
      // Store player info in localStorage (including token for WebSocket auth)
      localStorage.setItem('ttt_player_id', joinResponse.playerId);
      localStorage.setItem('ttt_player_token', registerResponse.token);
      localStorage.setItem('ttt_player_name', playerName);
      localStorage.setItem('ttt_player_symbol', joinResponse.playerSymbol);
      
      console.log('Stored credentials:', {
        playerId: joinResponse.playerId,
        token: registerResponse.token,
        playerName,
        symbol: joinResponse.playerSymbol
      });
      
      // Navigate to game
      navigate(`/multiplayer/${joinResponse.gameId}`);
    } catch (err) {
      console.error('Failed to join game:', err);
      setError(err instanceof Error ? err.message : 'Failed to join game');
      setIsJoining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Multiplayer Lobby
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Create a new game or join an existing one
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 rounded-lg">
          <p className="text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Create Game Card */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Create Game
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start a new game and share the code with a friend
          </p>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="create-name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Your Name
              </label>
              <input
                id="create-name"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-400 dark:placeholder-gray-500"
                disabled={isCreating}
              />
            </div>

            <Button
              onClick={handleCreateGame}
              disabled={isCreating || !playerName.trim()}
              className="w-full"
            >
              {isCreating ? 'Creating...' : 'Create Game'}
            </Button>
          </div>
        </Card>

        {/* Join Game Card */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Join Game
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter a game code to join an existing game
          </p>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="join-name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Your Name
              </label>
              <input
                id="join-name"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-400 dark:placeholder-gray-500"
                disabled={isJoining}
              />
            </div>

            <div>
              <label
                htmlFor="game-code"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Game Code
              </label>
              <input
                id="game-code"
                type="text"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                placeholder="Enter game code"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-400 dark:placeholder-gray-500
                         uppercase"
                disabled={isJoining}
              />
            </div>

            <Button
              onClick={handleJoinGame}
              disabled={isJoining || !playerName.trim() || !gameCode.trim()}
              className="w-full"
            >
              {isJoining ? 'Joining...' : 'Join Game'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
