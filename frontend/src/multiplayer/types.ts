import { Board } from '@/types/game';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface ServerMessage {
  type: 'state' | 'move_applied' | 'game_over' | 'error' | 'opponent_disconnected' | 'opponent_reconnected' | 'ping' | 'pong' | 'player_joined' | 'game_start';
  gameId?: string;
  board?: Board;
  cell?: number;
  turn?: string;
  status?: string;
  players?: Record<string, string>; // Map of playerId -> symbol (X or O)
  result?: 'win' | 'draw';
  winner?: string;
  winningLine?: number[];
  code?: string;
  message?: string;
  playerId?: string;  // For player_joined message
  playerName?: string; // For player_joined message
}

export interface ClientMessage {
  type: 'move' | 'reconnect' | 'pong';
  gameId: string;
  playerId: string;
  moveId?: string;
  cell?: number;
  playerSymbol?: 'X' | 'O'; // Add player symbol for move validation
}
