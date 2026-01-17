export interface Player {
  id: string;
  name: string;
  symbol: 'X' | 'O';
  isOnline?: boolean;
}

export interface PlayerStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}
