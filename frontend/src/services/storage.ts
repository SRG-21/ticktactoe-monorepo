export function getItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove from localStorage:', error);
  }
}

export function clear(): void {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
}

// Specific keys
export const STORAGE_KEYS = {
  DARK_MODE: 'ttt_dark_mode',
  PLAYER_ID: 'ttt_player_id',
  PLAYER_TOKEN: 'ttt_player_token',
  PLAYER_NAME: 'ttt_player_name',
  GAME_PREFERENCES: 'ttt_game_prefs',
} as const;
