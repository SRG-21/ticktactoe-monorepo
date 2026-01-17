# Tic-Tac-Toe - Technical Architecture

## System Overview

Advanced Tic-Tac-Toe game with unbeatable AI (Minimax algorithm) and real-time multiplayer via WebSockets.

**Stack:**
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + Framer Motion
- **State**: Zustand
- **Storage**: IndexedDB (Dexie.js)
- **Backend**: Go WebSocket Server + Node.js API
- **Database**: Redis (game state) + MongoDB (persistence)

---

## Frontend Architecture

### Directory Structure

```
src/
├── ai/                      # AI & Minimax
│   ├── minimax.ts          # Core algorithm
│   ├── minimax.worker.ts   # Web Worker
│   ├── difficulty.ts       # Easy/Medium/Hard
│   ├── heuristics.ts       # Board evaluation
│   ├── teacher.ts          # Move explanations
│   └── types.ts
│
├── components/             # React components
│   ├── game/              # Game-specific
│   │   ├── Board.tsx
│   │   ├── GameStatus.tsx
│   │   ├── GameControls.tsx
│   │   └── DifficultySelector.tsx
│   ├── layout/            # Layout components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Layout.tsx
│   └── ui/                # Reusable UI
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Modal.tsx
│       └── Toast.tsx
│
├── hooks/                 # Custom React hooks
│   ├── useGame.ts         # Game logic
│   ├── useAI.ts          # AI integration
│   ├── useWebSocket.ts   # WebSocket connection
│   ├── useKeyboard.ts    # Keyboard navigation
│   └── useHint.ts        # Hint system
│
├── multiplayer/          # WebSocket system
│   ├── WebSocketClient.ts
│   ├── MessageHandler.ts
│   ├── ReconnectManager.ts
│   └── types.ts
│
├── pages/                # Route pages
│   ├── Home.tsx
│   ├── SinglePlayer.tsx
│   ├── MultiplayerLobby.tsx
│   ├── MultiplayerGame.tsx
│   ├── History.tsx
│   └── NotFound.tsx
│
├── services/             # External services
│   ├── api.ts           # Backend API
│   ├── database.ts      # IndexedDB
│   ├── analytics.ts     # Stats tracking
│   └── storage.ts       # LocalStorage
│
├── store/               # Zustand state
│   ├── gameStore.ts
│   ├── multiplayerStore.ts
│   └── uiStore.ts
│
├── types/               # TypeScript types
│   ├── game.ts
│   ├── player.ts
│   └── api.ts
│
└── utils/               # Utilities
    ├── board.ts         # Board operations
    ├── validation.ts    # Input validation
    ├── constants.ts     # App constants
    └── helpers.ts       # Helper functions
```

---

## State Management (Zustand)

### 1. Game Store (`gameStore.ts`)
Manages single-player game state:

```typescript
interface GameStore {
  // State
  board: Board;
  currentPlayer: Player;
  winner: Player | null;
  isDraw: boolean;
  gameMode: 'single' | 'multi';
  difficulty: Difficulty;
  
  // Actions
  makeMove: (index: number) => void;
  reset: () => void;
  setDifficulty: (diff: Difficulty) => void;
}
```

**Key Features:**
- ✅ Immutable state updates
- ✅ Win/draw detection
- ✅ Move validation
- ✅ AI integration

### 2. Multiplayer Store (`multiplayerStore.ts`)
Manages WebSocket connection and multiplayer state:

```typescript
interface MultiplayerStore {
  // Connection
  ws: WebSocketClient | null;
  connectionStatus: ConnectionStatus;
  
  // Game State
  gameId: string | null;
  playerId: string | null;
  playerSymbol: 'X' | 'O' | null;
  board: Board;
  currentTurn: string | null;
  gameStatus: GameStatus;
  
  // Actions
  connect: (gameId, playerId, token) => void;
  disconnect: () => void;
  sendMove: (cell: number) => void;
  handleServerMessage: (msg: ServerMessage) => void;
}
```

**Key Features:**
- ✅ Auto-reconnection with exponential backoff
- ✅ Message queuing during disconnection
- ✅ Turn validation
- ✅ Opponent tracking

### 3. UI Store (`uiStore.ts`)
Manages UI state and preferences:

```typescript
interface UIStore {
  darkMode: boolean;
  soundEnabled: boolean;
  showHints: boolean;
  teachingMode: boolean;
  
  toggleDarkMode: () => void;
  toggleSound: () => void;
}
```

---

## AI Implementation

### Minimax Algorithm

**File:** `src/ai/minimax.ts`

**Algorithm:**
```
function minimax(board, depth, isMaximizing, alpha, beta):
  if (terminal state):
    return evaluation score
  
  if (isMaximizing):
    maxScore = -∞
    for each empty cell:
      score = minimax(makeMove, depth+1, false, alpha, beta)
      maxScore = max(maxScore, score)
      alpha = max(alpha, score)
      if beta <= alpha:
        break  // Alpha-beta pruning
    return maxScore
  else:
    minScore = +∞
    for each empty cell:
      score = minimax(makeMove, depth+1, true, alpha, beta)
      minScore = min(minScore, score)
      beta = min(beta, score)
      if beta <= alpha:
        break
    return minScore
```

**Optimizations:**
- ✅ Alpha-beta pruning (reduces search space)
- ✅ Move ordering (best moves first)
- ✅ Symmetry detection
- ✅ Transposition table (memoization)

### Difficulty Levels

**File:** `src/ai/difficulty.ts`

```typescript
Easy:    Random move 80%, Minimax 20%
Medium:  Random move 40%, Minimax 60%
Hard:    Minimax 100% (unbeatable)
```

### Web Worker

**File:** `src/ai/minimax.worker.ts`

- Runs minimax in separate thread
- Non-blocking UI
- Message-based communication
- Handles multiple difficulty levels

---

## WebSocket Communication

### Connection Flow

```mermaid
sequenceDiagram
    Frontend->>Backend: Connect (gameId, playerId, token)
    Backend->>Redis: Validate & get game state
    Backend->>Frontend: state message
    Frontend->>Frontend: Initialize board
    
    Frontend->>Backend: move message
    Backend->>Redis: Validate & apply move (Lua)
    Backend->>All Players: move_applied message
```

### Message Types

**Client → Server:**
```typescript
type ClientMessage = 
  | { type: 'move', cell: number, gameId: string, playerId: string }
  | { type: 'ping' }
```

**Server → Client:**
```typescript
type ServerMessage = 
  | { type: 'state', board: Board, status: string, turn: string }
  | { type: 'move_applied', cell: number, board: Board }
  | { type: 'game_over', winner: string, winningLine: number[] }
  | { type: 'error', message: string }
  | { type: 'pong' }
```

### Reconnection Strategy

**File:** `src/multiplayer/ReconnectManager.ts`

**Exponential Backoff:**
```
Attempt 1: 1s delay
Attempt 2: 2s delay
Attempt 3: 4s delay
Attempt 4: 8s delay
Attempt 5: 16s delay
Attempt 6+: 30s delay
Max: 10 attempts
```

**Features:**
- ✅ Automatic reconnection on disconnect
- ✅ Preserves game state during reconnection
- ✅ Visual feedback (connection status indicator)
- ✅ Graceful failure after max attempts

---

## Data Persistence

### IndexedDB (Dexie.js)

**File:** `src/services/database.ts`

**Schema:**
```typescript
// Games table
interface GameRecord {
  id: string;
  mode: 'single' | 'multi';
  winner: Player | null;
  moves: Move[];
  duration: number;
  timestamp: number;
  difficulty?: Difficulty;
}

// Stats table
interface StatsRecord {
  id: string;
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
}
```

**Features:**
- ✅ Game history with replay
- ✅ Win/loss statistics
- ✅ Offline support
- ✅ Automatic cleanup (old games)

### LocalStorage

**File:** `src/services/storage.ts`

**Stored Data:**
- User preferences (dark mode, sound)
- Player name
- Last game ID (for rejoin)
- Settings

---

## Backend Integration

### Node.js API

**Endpoints:**
```
POST /api/games              # Create game
GET  /api/games/:id          # Get game state
POST /api/games/:id/join     # Join game
POST /api/games/:id/moves    # Make move (fallback)
```

### Go WebSocket Server

**Port:** 8080

**Connection URL:**
```
ws://localhost:8080/ws?gameId={id}&playerId={id}&token={jwt}
```

**Features:**
- ✅ Real-time bidirectional communication
- ✅ Room-based message broadcasting
- ✅ Connection pooling
- ✅ Heartbeat (ping/pong)

### Redis

**Game State Storage:**
```
Key: game:{id}
Type: Hash
Fields:
  - status: "waiting" | "playing" | "finished"
  - board: JSON array
  - turn: playerId
  - players: JSON object
  - winner: playerId | null
  - winningLine: JSON array | null
  - createdAt: timestamp
  - updatedAt: timestamp
```

**Move Validation (Lua Script):**
- Atomic operations (EVALSHA)
- Prevents race conditions
- Validates turn order
- Checks win/draw conditions
- Updates game state

---

## Performance Optimizations

### Frontend

✅ **Code Splitting**
- Route-based lazy loading
- Dynamic imports for heavy components

✅ **Memoization**
- React.memo for expensive components
- useMemo for complex calculations
- useCallback for stable references

✅ **Web Workers**
- AI calculations off main thread
- Non-blocking minimax

✅ **Debouncing**
- Input validation
- Resize handlers

### Backend

✅ **Redis Lua Scripts**
- Atomic operations
- Reduced network round-trips

✅ **Connection Pooling**
- Reuse WebSocket connections
- Efficient resource management

✅ **Message Batching**
- Group updates when possible

---

## Security

### Authentication
- JWT tokens for game access
- Player ID validation
- Token expiration

### Input Validation
- Cell range validation (0-8)
- Turn validation
- Game state validation

### WebSocket Security
- Origin validation
- Rate limiting
- Connection timeout

---

## Accessibility

✅ **WCAG AA Compliant**
- Semantic HTML
- ARIA labels
- Keyboard navigation (Tab, Arrow keys, Enter)
- Focus indicators
- Screen reader support

✅ **Responsive Design**
- Mobile-first approach
- Touch-friendly targets (44x44px minimum)
- Flexible layouts

---

## Testing Strategy

### Unit Tests
- AI algorithm correctness
- Board validation logic
- Win detection
- State management

### Integration Tests
- WebSocket connection flow
- API endpoints
- Game flow (create → join → play → finish)

### E2E Tests
- Full game playthrough
- Multiplayer scenarios
- Reconnection handling

---

## Deployment

### Frontend Build
```bash
npm run build
# Output: dist/
```

### Environment Variables
```env
VITE_WS_URL=ws://localhost:8080/ws
VITE_API_URL=http://localhost:3000/api
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

---

## Monitoring & Analytics

### Tracked Metrics
- Game completions
- Win/loss ratios
- Average game duration
- Connection stability
- Error rates

### Logging
- Console logs (development)
- Error tracking (production)
- Performance metrics

---

## Future Enhancements

🔮 **Planned Features:**
- [ ] Matchmaking system
- [ ] Spectator mode
- [ ] Tournament brackets
- [ ] Custom board sizes (4x4, 5x5)
- [ ] AI difficulty slider
- [ ] Game chat
- [ ] Replay sharing
- [ ] Leaderboards
- [ ] Achievements system

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines.

## Troubleshooting

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common issues and solutions.

## Backend Issues

See [BACKEND_ISSUES.md](./BACKEND_ISSUES.md) for known backend bugs and fixes.
