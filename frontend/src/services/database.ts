import Dexie, { Table } from 'dexie';
import { GameMode, GameResult, Move } from '@/types/game';

export interface GameRecord {
  id?: number;
  gameId: string;
  mode: GameMode;
  difficulty?: 'easy' | 'medium' | 'hard';
  moves: Move[];
  result: GameResult;
  winner?: 'X' | 'O';
  winningLine?: number[];
  timestamp: number;
  playerId?: string;
  opponentName?: string;
  duration: number; // seconds
}

class GameDatabase extends Dexie {
  games!: Table<GameRecord, number>;

  constructor() {
    super('TicTacToeDB');
    this.version(1).stores({
      games: '++id, gameId, mode, result, timestamp, playerId',
    });
  }
}

export const db = new GameDatabase();

// Database operations
export async function saveGame(game: Omit<GameRecord, 'id'>): Promise<number> {
  return await db.games.add(game);
}

export async function getGame(id: number): Promise<GameRecord | undefined> {
  return await db.games.get(id);
}

export async function getAllGames(): Promise<GameRecord[]> {
  return await db.games.orderBy('timestamp').reverse().toArray();
}

export async function getGamesByMode(mode: GameMode): Promise<GameRecord[]> {
  return await db.games.where('mode').equals(mode).reverse().sortBy('timestamp');
}

export async function getGamesByResult(result: GameResult): Promise<GameRecord[]> {
  return await db.games.where('result').equals(result).reverse().sortBy('timestamp');
}

export async function deleteGame(id: number): Promise<void> {
  await db.games.delete(id);
}

export async function clearHistory(): Promise<void> {
  await db.games.clear();
}

export async function getGameStats(): Promise<{
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  avgDuration: number;
}> {
  const allGames = await getAllGames();
  
  const wins = allGames.filter(g => g.result === 'win').length;
  const losses = allGames.filter(g => g.result === 'loss').length;
  const draws = allGames.filter(g => g.result === 'draw').length;
  const totalDuration = allGames.reduce((sum, g) => sum + g.duration, 0);
  
  return {
    totalGames: allGames.length,
    wins,
    losses,
    draws,
    winRate: allGames.length > 0 ? (wins / allGames.length) * 100 : 0,
    avgDuration: allGames.length > 0 ? totalDuration / allGames.length : 0,
  };
}
