export const EMPTY_BOARD: ['', '', '', '', '', '', '', '', ''] = ['', '', '', '', '', '', '', '', ''];

export const WIN_PATTERNS = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal top-left to bottom-right
  [2, 4, 6], // Diagonal top-right to bottom-left
];

export const CELL_LABELS = [
  'Top left', 'Top center', 'Top right',
  'Middle left', 'Center', 'Middle right',
  'Bottom left', 'Bottom center', 'Bottom right'
];

export const MOVE_ORDERING = [4, 0, 2, 6, 8, 1, 3, 5, 7]; // Center, corners, edges

export const DEFAULT_PLAYER_NAME = 'Guest';
export const GAME_CODE_LENGTH = 6;
export const MAX_RECONNECT_ATTEMPTS = 10;
export const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000, 30000];
export const AI_MOVE_DELAY = 500; // ms
export const HINT_COOLDOWN = 10000; // 10 seconds
export const REPLAY_SPEED = 500; // ms per move
