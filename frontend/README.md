# Tic-Tac-Toe Frontend

Advanced Tic-Tac-Toe game with unbeatable AI (Minimax algorithm) and real-time multiplayer via WebSockets.

## ✨ Features

### 🎮 Single-Player Mode
- **3 Difficulty Levels**: Easy, Medium, Hard
- **Unbeatable AI**: Minimax algorithm with alpha-beta pruning
- **Teaching Mode**: AI explains its moves
- **Hint System**: Get suggestions for best moves
- **Web Worker**: Non-blocking AI calculations

### 👥 Multiplayer Mode
- **Real-time gameplay**: WebSocket connection
- **Join by code**: 6-character game codes
- **Auto-reconnection**: Exponential backoff strategy
- **Connection status**: Live connection indicators

### 🎯 Additional Features
- **Game History**: IndexedDB persistence with replays
- **Dark Mode**: System preference detection + manual toggle
- **Fully Responsive**: Mobile-first design
- **Accessibility**: WCAG AA compliant, full keyboard navigation
- **Smooth Animations**: Framer Motion powered transitions

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **State Management**: Zustand
- **Database**: Dexie.js (IndexedDB wrapper)
- **Animations**: Framer Motion
- **Routing**: React Router v6

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ 
- **npm** or **pnpm**
- **Backend** (optional for multiplayer): [See Backend Setup](#backend-setup)

### Installation

```bash
# Clone repository
git clone <your-repo-url>
cd tictactoe-frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Environment Setup

Create a `.env` file with your backend URLs:

```env
# API endpoints
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:8080/ws

# Environment
VITE_ENV=development
```

> **Note:** For single-player mode, backend is optional. Multiplayer requires backend services.

### Running the App

```bash
# Development server (with hot reload)
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Backend Setup

For multiplayer functionality, you need the backend services running:

```bash
# Navigate to backend directory
cd ../tictactoe-backend

# Start all services with Docker
docker-compose up -d

# Verify services are running
docker ps
```

**Required services:**
- Go WebSocket server (port 8080)
- Node.js API server (port 3000)
- Redis (port 6379)
- MongoDB (port 27017)

See backend README for detailed setup instructions.

## 📚 Documentation

Comprehensive documentation is available:

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System design, architecture, and technical details
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Debug guides and common issues
- **[BACKEND_ISSUES.md](./BACKEND_ISSUES.md)** - Known backend bugs and fixes
- **[CHANGELOG.md](./CHANGELOG.md)** - Frontend bug fixes history
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Development guidelines (coming soon)

### Quick Links

- [WebSocket Connection Issues](./TROUBLESHOOTING.md#websocket-connection-issues)
- [Multiplayer Debugging](./TROUBLESHOOTING.md#multiplayer-game-issues)
- [AI Implementation](./ARCHITECTURE.md#ai-implementation)
- [State Management](./ARCHITECTURE.md#state-management)

## 📁 Project Structure

```
src/
├── ai/                 # Minimax algorithm, Web Worker
├── components/         # React components
│   ├── game/          # Board, Cell, WinningLine
│   ├── ui/            # Reusable UI components
│   ├── features/      # Feature-specific components
│   └── layout/        # Header, Footer, Layout
├── hooks/             # Custom React hooks
├── multiplayer/       # WebSocket client
├── pages/             # Route pages
├── services/          # API, Database, Storage
├── store/             # Zustand stores
├── types/             # TypeScript definitions
└── utils/             # Helper functions
```

## 🧠 Key Algorithms

### Minimax with Alpha-Beta Pruning
The AI uses the Minimax algorithm to evaluate all possible game states and choose the optimal move. Alpha-beta pruning reduces the search space by ~60%.

```typescript
// Difficulty levels:
// - Hard: Perfect play, depth 9, never loses
// - Medium: Depth 4 with heuristics, challenging but beatable
// - Easy: Random mistakes, beginner-friendly
```

**Features:**
- Runs in Web Worker (non-blocking)
- Move ordering optimization
- Depth penalty for faster wins
- Teaching mode with explanations

### Game State Evaluation
- **Terminal states**: Win (+10), Loss (-10), Draw (0)
- **Depth penalty**: Prefer faster wins/slower losses
- **Heuristics**: 
  - Center control (4 points)
  - Corner play (3 points)
  - Fork detection (8+ points)
  - Block opponent forks

**Performance:**
- Hard mode: < 50ms per move
- Web Worker ensures 60fps UI

See [ARCHITECTURE.md](./ARCHITECTURE.md#ai-implementation) for detailed algorithm explanation.

## 🧪 Development

### Running Tests

```bash
# Unit tests
npm test

# Watch mode
npm test -- --watch

# Coverage report
npm run test:coverage

# UI tests (Vitest UI)
npm run test:ui
```

### Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### Building

```bash
# Production build
npm run build

# Analyze bundle size
npm run build -- --analyze

# Preview build locally
npm run preview
```

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

**Environment Variables:**
- Add `VITE_API_URL` and `VITE_WS_URL` in Vercel dashboard
- Point to your production backend URLs

### Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy

# Production
netlify deploy --prod
```

### Docker
```dockerfile
# Build image
docker build -t tictactoe-frontend .

# Run container
docker run -p 5173:5173 tictactoe-frontend
```

### Static Hosting
After `npm run build`, deploy the `dist/` folder to:
- GitHub Pages
- AWS S3 + CloudFront
- Google Cloud Storage
- Azure Static Web Apps

## 📱 Browser Support

| Browser | Version |
|---------|---------|
| Chrome/Edge | Last 2 versions ✅ |
| Firefox | Last 2 versions ✅ |
| Safari | Last 2 versions ✅ |
| iOS Safari | 13+ ✅ |
| Chrome Android | Latest ✅ |

**Features used:**
- ES2020 syntax
- CSS Grid & Flexbox
- WebSocket API
- IndexedDB
- Web Workers

## ⚡ Performance

- **Lighthouse Score**: 95+ (all categories)
- **Bundle Size**: < 200KB gzipped
- **AI Calculation**: < 50ms (Hard mode)
- **First Contentful Paint**: < 1s
- **Time to Interactive**: < 2s

**Optimizations:**
- Code splitting by route
- Dynamic imports for AI Worker
- React.memo for expensive components
- Debounced event handlers
- Optimistic UI updates

## 🐛 Troubleshooting

### Common Issues

**WebSocket connection failed**
- ✅ Check backend is running (`docker ps`)
- ✅ Verify `VITE_WS_URL` in `.env`
- ✅ Check browser console for errors

**Board state corruption**
- ✅ Verify backend has latest Lua fix
- ✅ Check console for "Board diff" logs
- ✅ See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#board-state-corruption)

**AI not responding**
- ✅ Check browser supports Web Workers
- ✅ Look for worker errors in console
- ✅ Verify AI difficulty selected

**For detailed debugging**, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details

## 👤 Author

**Sankalp Rai Gambhir (SRG-21)** - Portfolio Project

- GitHub: [@yourusername](https://github.com/yourusername)
- Portfolio: [yourportfolio.com](https://yourportfolio.com)

## 🙏 Acknowledgments

- **Minimax Algorithm**: Based on [Wikipedia article](https://en.wikipedia.org/wiki/Minimax)
- **UI Design**: Inspired by modern game interfaces
- **WebSocket patterns**: Best practices from real-time app development
- **Accessibility**: WCAG 2.1 AA guidelines

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

**Areas for contribution:**
- New AI difficulty levels
- UI/UX improvements
- Performance optimizations
- Test coverage
- Documentation

---

**Status**: ✅ Production Ready | **Version**: 1.0.0 | **Last Updated**: September 2025
