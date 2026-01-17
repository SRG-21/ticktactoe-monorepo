import { create } from 'zustand';
import { Board } from '@/types/game';
import { WebSocketClient } from '@/multiplayer/WebSocketClient';
import { ConnectionStatus, ServerMessage, ClientMessage } from '@/multiplayer/types';
import { EMPTY_BOARD } from '@/utils/constants';

interface MultiplayerState {
  // Connection
  ws: WebSocketClient | null;
  connectionStatus: ConnectionStatus;

  // Game info
  gameId: string | null;
  playerId: string | null;
  token: string | null;
  playerSymbol: 'X' | 'O' | null;
  opponentName: string | null;
  opponentConnected: boolean;

  // Game state
  board: Board;
  currentTurn: string | null; // playerId
  gameStatus: 'waiting' | 'playing' | 'finished';
  winner: string | null;
  winningLine: number[] | null;

  // Actions
  connect: (gameId: string, playerId: string, token: string) => void;
  disconnect: () => void;
  sendMove: (cell: number) => void;
  handleServerMessage: (message: ServerMessage) => void;
  setGameInfo: (info: { gameId: string; playerId: string; token: string; playerSymbol: 'X' | 'O' }) => void;
  reset: () => void;
}

export const useMultiplayerStore = create<MultiplayerState>((set, get) => ({
  // Initial state
  ws: null,
  connectionStatus: 'disconnected',
  gameId: null,
  playerId: null,
  token: null,
  playerSymbol: null,
  opponentName: null,
  opponentConnected: false,
  board: [...EMPTY_BOARD],
  currentTurn: null,
  gameStatus: 'waiting',
  winner: null,
  winningLine: null,

  connect: (gameId: string, playerId: string, token: string) => {
    // Prevent multiple connections
    const existingWs = get().ws;
    if (existingWs) {
      console.error('🚨 MULTIPLE CONNECTION ATTEMPT DETECTED!');
      console.error('🚨 A WebSocket already exists for this game!');
      console.error('🚨 This should NOT happen - check useWebSocket hook!');
      console.error('🚨 Disconnecting old connection...');
      existingWs.disconnect();
    }
    
    console.log('🔌 Initiating NEW connection:', { gameId, playerId });
    console.log('📊 Current connections before new:', existingWs ? '1 (will be replaced)' : '0');
    const ws = new WebSocketClient();

    // Register message handler BEFORE connecting
    ws.onMessage((message) => {
      console.log('📩 Received message:', message);
      get().handleServerMessage(message);
    });

    ws.onOpen = () => {
      console.log('✅ WebSocket OPENED for game:', gameId, 'player:', playerId);
      set({ connectionStatus: 'connected' });
    };

    ws.onClose = (reason) => {
      console.log('❌ WebSocket CLOSED:', reason);
      set({ 
        connectionStatus: 'disconnected',
        ws: null // Clear the ws reference on close
      });
    };

    ws.onError = (error) => {
      console.error('⚠️ WebSocket error:', error);
    };

    ws.onStatusChange = (status) => {
      console.log('🔄 Status changed to:', status);
      set({ connectionStatus: status });
    };

    // Connect to WebSocket
    console.log('🚀 Calling ws.connect()...');
    ws.connect(gameId, playerId, token);

    set({
      ws,
      gameId,
      playerId,
      token,
      connectionStatus: 'connecting',
    });
  },

  disconnect: () => {
    const { ws } = get();
    if (ws) {
      ws.disconnect();
    }
    set({ ws: null, connectionStatus: 'disconnected' });
  },

  sendMove: (cell: number) => {
    const { ws, gameId, playerId, playerSymbol } = get();
    
    if (!ws || !gameId || !playerId) {
      console.error('❌ Cannot send move: missing connection info');
      return;
    }

    if (!playerSymbol) {
      console.error('❌ Cannot send move: playerSymbol not set');
      return;
    }

    const moveMessage: ClientMessage = {
      type: 'move',
      gameId,
      playerId,
      moveId: `${Date.now()}`,
      cell,
      playerSymbol, // Include the player's symbol in the message
    };

    console.log('📤 Sending move:', moveMessage);
    console.log('🎯 Move details:', {
      cell,
      playerSymbol,
      playerId,
      gameId,
    });
    
    // Store the pending move for verification
    console.log('🔴 PENDING MOVE TRACKING: Expecting cell', cell, 'to become', playerSymbol);

    try {
      ws.send(moveMessage);
      console.log('✅ Move sent successfully');
    } catch (error) {
      console.error('❌ Failed to send move:', error);
    }
  },

  handleServerMessage: (message: ServerMessage) => {
    console.log('🎮 Handling message type:', message.type, message);
    
    switch (message.type) {
      case 'state':
        console.log('📊 State update - RAW message:', JSON.stringify(message, null, 2));
        
        // Build updates object
        const stateUpdates: Partial<MultiplayerState> = {};
        
        if (message.board) {
          console.log('📋 Original board from backend:', message.board);
          // Convert backend board format (null for empty) to frontend format ('' for empty)
          // Also handle case where backend might send invalid values
          stateUpdates.board = message.board.map((cell: any) => {
            if (cell === null || cell === undefined || cell === '') {
              return '';
            }
            // Ensure we only have 'X' or 'O', not numbers or other values
            const cellStr = String(cell).toUpperCase();
            if (cellStr === 'X' || cellStr === 'O') {
              return cellStr;
            }
            // If it's a number like '0', '1', etc., treat it as empty
            if (!isNaN(Number(cellStr))) {
              console.warn('⚠️ Backend sent numeric value:', cell, '- treating as empty');
              return '';
            }
            console.warn('⚠️ Backend sent unexpected value:', cell);
            return '';
          }) as Board;
          console.log('📋 Converted board:', stateUpdates.board);
        }
        
        if (message.turn) {
          stateUpdates.currentTurn = message.turn;
          console.log('🎲 Turn updated to:', message.turn);
        }
        
        if (message.status) {
          stateUpdates.gameStatus = message.status as 'waiting' | 'playing' | 'finished';
          console.log('📍 Status updated to:', message.status);
        }
        
        // Extract player symbols and determine opponent
        if (message.players) {
          const currentPlayerId = get().playerId;
          const playerIds = Object.keys(message.players);
          
          console.log('👥 Players in game:', message.players);
          console.log('👤 Current player ID:', currentPlayerId);
          
          // Find opponent ID
          const opponentId = playerIds.find(id => id !== currentPlayerId);
          
          if (opponentId) {
            // Store opponent name (for now use ID, will be enhanced later)
            stateUpdates.opponentName = `Player ${message.players[opponentId]}`;
            stateUpdates.opponentConnected = true;
            console.log('🎯 Opponent found:', stateUpdates.opponentName);
          }
          
          // Store our symbol
          if (currentPlayerId && message.players[currentPlayerId]) {
            stateUpdates.playerSymbol = message.players[currentPlayerId] as 'X' | 'O';
            console.log('⭕ Your symbol:', stateUpdates.playerSymbol);
          }
        }
        
        console.log('🔄 Applying state updates:', stateUpdates);
        
        // Use function form to merge with existing state
        set((prev) => ({
          ...prev,
          ...stateUpdates,
        }));
        
        const currentState = get();
        console.log('✅ State updated. New state:', {
          gameStatus: currentState.gameStatus,
          currentTurn: currentState.currentTurn,
          opponentName: currentState.opponentName,
          playerSymbol: currentState.playerSymbol,
          myPlayerId: currentState.playerId,
          isMyTurn: currentState.currentTurn === currentState.playerId
        });
        break;

      case 'move_applied':
        console.log('✅ Move applied - RAW message:', JSON.stringify(message, null, 2));
        console.log('🎯 MOVE CELL FROM BACKEND:', message.cell);
        if (message.board) {
          console.log('📋 Original board from backend:', message.board);
          console.log('🔍 Analyzing board - cell by cell:');
          message.board.forEach((cell: any, idx: number) => {
            console.log(`  Cell ${idx}:`, cell, `(type: ${typeof cell})`);
          });
          
          // DIAGNOSTIC: Find differences between old and new board
          const currentBoard = get().board;
          console.log('🔄 BOARD DIFF ANALYSIS:');
          console.log('   Old board:', currentBoard.join(','));
          console.log('   New board:', message.board.join(','));
          const changes: string[] = [];
          message.board.forEach((cell: any, idx: number) => {
            const oldCell = currentBoard[idx];
            const newCell = cell === null || cell === undefined ? '' : String(cell).toUpperCase();
            if (oldCell !== newCell && (newCell === 'X' || newCell === 'O')) {
              changes.push(`Position ${idx}: "${oldCell}" → "${newCell}"`);
            }
          });
          console.log('   Changes detected:', changes.length > 0 ? changes : 'NONE');
          if (changes.length > 1) {
            console.error('🔴🔴🔴 CRITICAL: Multiple cells changed in ONE move!', changes);
          }
          if (changes.length === 1 && message.cell !== undefined) {
            const expectedChange = `Position ${message.cell}:`;
            if (!changes[0].startsWith(expectedChange)) {
              console.error('🔴🔴🔴 CRITICAL: Cell changed doesn\'t match move cell!');
              console.error('   Move was at cell:', message.cell);
              console.error('   But change was at:', changes[0]);
            }
          }
          
          // The diff analysis already logged the current board above
          console.log('📋 Current frontend board BEFORE update:', currentBoard);
          
          // Convert backend board format (null for empty) to frontend format ('' for empty)
          // Also handle case where backend might send invalid values
          const convertedBoard = message.board.map((cell: any) => {
            if (cell === null || cell === undefined || cell === '') {
              return '';
            }
            // Ensure we only have 'X' or 'O', not numbers or other values
            const cellStr = String(cell).toUpperCase();
            if (cellStr === 'X' || cellStr === 'O') {
              return cellStr;
            }
            // If it's a number like '0', '1', etc., treat it as empty
            if (!isNaN(Number(cellStr))) {
              console.warn('⚠️ Backend sent numeric value:', cell, '- treating as empty');
              return '';
            }
            console.warn('⚠️ Backend sent unexpected value:', cell);
            return '';
          }) as Board;
          console.log('📋 Converted board from backend:', convertedBoard);
          
          // Simply apply the backend state - it's the source of truth
          // The backend uses Lua scripts with atomic operations, so it's always correct
          console.log('✅ Applying backend board state (backend is source of truth)');
          
          // Parse winningLine - backend sends strings like ["0","1","2"], convert to numbers
          let parsedWinningLine: number[] | null = null;
          if (message.winningLine && Array.isArray(message.winningLine)) {
            parsedWinningLine = message.winningLine.map((v: string | number) => 
              typeof v === 'string' ? parseInt(v, 10) : v
            );
            console.log('🏆 Winning line:', parsedWinningLine);
          }
          
          // Use function form of set to merge with previous state
          set((prev) => ({
            ...prev,
            board: convertedBoard,
            currentTurn: message.turn || prev.currentTurn,
            gameStatus: (message.status as 'waiting' | 'playing' | 'finished') || prev.gameStatus,
            // Update winner and winningLine when game is finished
            ...(message.status === 'finished' && {
              winner: message.winner !== 'null' ? message.winner : null,
              winningLine: parsedWinningLine,
            }),
          }));
          
          console.log('🔄 Turn switched to:', message.turn);
          
          // Log final state
          const finalState = get();
          console.log('✅ Final board state:', finalState.board);
          console.log('🎮 Current turn after update:', finalState.currentTurn);
          console.log('👤 My player ID:', finalState.playerId);
        }
        break;

      case 'game_over':
        console.log('🏁 Game over:', message);
        set((prev) => ({
          ...prev,
          gameStatus: 'finished',
          winner: message.winner || null,
          winningLine: message.winningLine || null,
        }));
        break;

      case 'opponent_disconnected':
        console.log('👋 Opponent disconnected');
        set((prev) => ({ ...prev, opponentConnected: false }));
        break;

      case 'opponent_reconnected':
        console.log('👋 Opponent reconnected');
        set((prev) => ({ ...prev, opponentConnected: true }));
        break;

      case 'player_joined':
        // Handle when a new player joins the game
        console.log('👥 Player joined:', message);
        set((prev) => ({
          ...prev,
          opponentConnected: true,
          opponentName: message.playerName || 'Player 2',
          gameStatus: 'playing',
          // If we're X (first player), opponent is O
          ...(prev.playerSymbol === 'X' && { currentTurn: prev.playerId }),
        }));
        break;

      case 'game_start':
        // Handle explicit game start message
        console.log('🎮 Game starting:', message);
        set((prev) => ({
          ...prev,
          gameStatus: 'playing',
          opponentConnected: true,
          currentTurn: message.turn || prev.currentTurn,
        }));
        break;

      case 'ping':
        // Server sent ping for keepalive - just acknowledge it silently
        console.log('🏓 Received ping (keepalive)');
        // Don't send pong response - backend doesn't expect it
        break;

      case 'pong':
        // Server acknowledged our ping (not used currently)
        console.log('🏓 Received pong');
        break;

      case 'error':
        console.error('❌ Server error:', message.message);
        break;

      default:
        console.warn('⚠️ Unknown message type:', message.type, 'Full message:', message);
    }
  },

  setGameInfo: (info) => {
    set({
      gameId: info.gameId,
      playerId: info.playerId,
      token: info.token,
      playerSymbol: info.playerSymbol,
    });
  },

  reset: () => {
    const { ws } = get();
    if (ws) {
      ws.disconnect();
    }
    
    set({
      ws: null,
      connectionStatus: 'disconnected',
      gameId: null,
      playerId: null,
      token: null,
      playerSymbol: null,
      opponentName: null,
      opponentConnected: false,
      board: [...EMPTY_BOARD],
      currentTurn: null,
      gameStatus: 'waiting',
      winner: null,
      winningLine: null,
    });
  },
}));
