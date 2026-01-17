import { ServerMessage, ClientMessage, ConnectionStatus } from './types';
import { ReconnectManager } from './ReconnectManager';
import { MessageHandlerClass } from './MessageHandler';

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string = '';
  private status: ConnectionStatus = 'disconnected';
  private reconnectManager = new ReconnectManager();
  private messageHandler = new MessageHandlerClass();
  private pingInterval: number | null = null;

  // Event handlers
  public onOpen: (() => void) | null = null;
  public onClose: ((reason: string) => void) | null = null;
  public onError: ((error: Error) => void) | null = null;
  public onStatusChange: ((status: ConnectionStatus) => void) | null = null;

  connect(gameId: string, playerId: string, token: string): void {
    const wsURL = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws';
    console.log('🔧 VITE_WS_URL from env:', import.meta.env.VITE_WS_URL);
    console.log('🔧 Using WebSocket URL:', wsURL);
    this.url = `${wsURL}?gameId=${gameId}&playerId=${playerId}&token=${token}`;
    console.log('🔧 Full WebSocket connection URL:', this.url);

    this.setStatus('connecting');
    this.createWebSocket();
  }

  private createWebSocket(): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.setStatus('connected');
        this.reconnectManager.reset();
        this.startPingInterval();
        
        if (this.onOpen) {
          this.onOpen();
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message: ServerMessage = JSON.parse(event.data);
          this.messageHandler.dispatch(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      };

      this.ws.onerror = (event) => {
        console.error('WebSocket error:', event);
        if (this.onError) {
          this.onError(new Error('WebSocket error'));
        }
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        this.stopPingInterval();
        this.setStatus('disconnected');

        if (this.onClose) {
          this.onClose(event.reason || 'Connection closed');
        }

        // Attempt to reconnect
        if (!this.reconnectManager.hasReachedMax()) {
          this.setStatus('reconnecting');
          this.reconnectManager.scheduleReconnect(() => {
            this.createWebSocket();
          });
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      if (this.onError) {
        this.onError(error instanceof Error ? error : new Error('Failed to create WebSocket'));
      }
    }
  }

  disconnect(): void {
    this.reconnectManager.cancelReconnect();
    this.stopPingInterval();
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    
    this.setStatus('disconnected');
  }

  send(message: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not open. Ready state:', this.ws?.readyState);
      throw new Error('WebSocket is not connected');
    }
  }

  onMessage(handler: (message: ServerMessage) => void): void {
    this.messageHandler.on('*', handler);
  }

  onMessageType(type: string, handler: (message: ServerMessage) => void): void {
    this.messageHandler.on(type, handler);
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  getReconnectAttempts(): number {
    return this.reconnectManager.getAttempts();
  }

  private setStatus(status: ConnectionStatus): void {
    this.status = status;
    if (this.onStatusChange) {
      this.onStatusChange(status);
    }
  }

  private startPingInterval(): void {
    // Disabled: Backend sends pings to us, we don't need to send our own
    // The backend doesn't handle client-initiated ping messages
    /*
    this.pingInterval = window.setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000); // Ping every 30 seconds
    */
  }

  private stopPingInterval(): void {
    if (this.pingInterval !== null) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }
}
