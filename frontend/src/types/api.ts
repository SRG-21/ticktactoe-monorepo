export interface RegisterResponse {
  playerId: string;
  token: string;
  displayName?: string;
}

export interface CreateGameResponse {
  gameId: string;
  hostId: string;
  createdAt: string;
}

export interface JoinGameResponse {
  gameId: string;
  playerId: string;
  playerSymbol: 'X' | 'O';
  opponentName?: string;
}

export interface ValidateResponse {
  valid: boolean;
  playerId?: string;
}

export interface GameHistoryResponse {
  gameId: string;
  moves: Array<{
    cell: number;
    player: string;
    timestamp: string;
  }>;
  result: {
    winner: string | null;
    winningLine: number[] | null;
    isDraw: boolean;
  };
}

export interface APIError {
  code: string;
  message: string;
  details?: any;
}
