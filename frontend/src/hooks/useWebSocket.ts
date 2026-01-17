import { useEffect, useRef } from 'react';
import { useMultiplayerStore } from '@/store/multiplayerStore';

export function useWebSocket(gameId: string | null, playerId: string | null, token: string | null) {
  const {
    ws,
    connectionStatus,
    connect,
    disconnect,
    sendMove,
  } = useMultiplayerStore();
  
  const isConnecting = useRef(false);

  useEffect(() => {
    console.log('🔌 useWebSocket effect running:', { 
      gameId, 
      playerId, 
      hasWs: !!ws,
      isConnecting: isConnecting.current,
      connectionStatus
    });
    
    if (gameId && playerId && token) {
      // Only connect if we don't have a connection AND we're not already connecting
      if (!ws && !isConnecting.current) {
        console.log('✅ Creating new WebSocket connection');
        isConnecting.current = true;
        connect(gameId, playerId, token);
        
        // Safety timeout: reset isConnecting after 10 seconds
        // This prevents permanent blocking if connection fails
        const resetTimeout = setTimeout(() => {
          if (isConnecting.current && !ws) {
            console.warn('⚠️ Connection timeout - resetting isConnecting flag');
            isConnecting.current = false;
          }
        }, 10000);
        
        return () => clearTimeout(resetTimeout);
      } else if (ws) {
        console.log('⚠️ WebSocket already exists, skipping connection');
        // Reset isConnecting flag if we have a connection
        isConnecting.current = false;
      } else if (isConnecting.current) {
        console.log('⚠️ Connection already in progress, skipping');
      }
    }

    // Cleanup function
    return () => {
      console.log('🧹 useWebSocket cleanup');
      // Don't disconnect here - let the component unmount handle it
      // This prevents disconnection on React StrictMode double-render
    };
  }, [gameId, playerId, token, ws]); // Added ws back to detect when connection succeeds
  
  // Separate effect for cleanup on component unmount
  useEffect(() => {
    return () => {
      console.log('🧹 Component unmounting - disconnecting WebSocket');
      if (ws) {
        disconnect();
        isConnecting.current = false;
      }
    };
  }, []); // Empty deps - only runs on mount/unmount

  const makeMove = (cell: number) => {
    if (connectionStatus !== 'connected') {
      console.error('Cannot make move: not connected');
      return false;
    }

    try {
      sendMove(cell);
      return true;
    } catch (error) {
      console.error('Failed to send move:', error);
      return false;
    }
  };

  return {
    connectionStatus,
    makeMove,
    isConnected: connectionStatus === 'connected',
    isReconnecting: connectionStatus === 'reconnecting',
  };
}
