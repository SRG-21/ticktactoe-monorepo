import { GameRecord } from './database';

export interface GameStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  avgDuration: number;
  longestWinStreak: number;
  currentStreak: number;
  singlePlayerStats: {
    easy: { played: number; won: number };
    medium: { played: number; won: number };
    hard: { played: number; won: number };
  };
}

export function calculateStats(games: GameRecord[]): GameStats {
  const wins = games.filter(g => g.result === 'win').length;
  const losses = games.filter(g => g.result === 'loss').length;
  const draws = games.filter(g => g.result === 'draw').length;
  const totalDuration = games.reduce((sum, g) => sum + g.duration, 0);

  // Calculate win streaks
  let currentStreak = 0;
  let longestWinStreak = 0;
  let tempStreak = 0;

  for (let i = games.length - 1; i >= 0; i--) {
    if (games[i].result === 'win') {
      tempStreak++;
      if (i === games.length - 1) {
        currentStreak = tempStreak;
      }
    } else {
      if (tempStreak > longestWinStreak) {
        longestWinStreak = tempStreak;
      }
      tempStreak = 0;
    }
  }
  longestWinStreak = Math.max(longestWinStreak, tempStreak);

  // Single player stats by difficulty
  const singlePlayerGames = games.filter(g => g.mode === 'single');
  const singlePlayerStats = {
    easy: {
      played: singlePlayerGames.filter(g => g.difficulty === 'easy').length,
      won: singlePlayerGames.filter(g => g.difficulty === 'easy' && g.result === 'win').length,
    },
    medium: {
      played: singlePlayerGames.filter(g => g.difficulty === 'medium').length,
      won: singlePlayerGames.filter(g => g.difficulty === 'medium' && g.result === 'win').length,
    },
    hard: {
      played: singlePlayerGames.filter(g => g.difficulty === 'hard').length,
      won: singlePlayerGames.filter(g => g.difficulty === 'hard' && g.result === 'win').length,
    },
  };

  return {
    totalGames: games.length,
    wins,
    losses,
    draws,
    winRate: games.length > 0 ? (wins / games.length) * 100 : 0,
    avgDuration: games.length > 0 ? totalDuration / games.length : 0,
    longestWinStreak,
    currentStreak,
    singlePlayerStats,
  };
}

export function filterGames(
  games: GameRecord[],
  filters: {
    mode?: 'single' | 'multi' | 'all';
    result?: 'win' | 'loss' | 'draw' | 'all';
    dateRange?: 'week' | 'month' | 'all';
  }
): GameRecord[] {
  let filtered = [...games];

  // Filter by mode
  if (filters.mode && filters.mode !== 'all') {
    filtered = filtered.filter(g => g.mode === filters.mode);
  }

  // Filter by result
  if (filters.result && filters.result !== 'all') {
    filtered = filtered.filter(g => g.result === filters.result);
  }

  // Filter by date range
  if (filters.dateRange && filters.dateRange !== 'all') {
    const now = Date.now();
    const ranges = {
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
    };
    const cutoff = now - ranges[filters.dateRange];
    filtered = filtered.filter(g => g.timestamp >= cutoff);
  }

  return filtered;
}
