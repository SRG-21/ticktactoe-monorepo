import {
  RegisterResponse,
  CreateGameResponse,
  JoinGameResponse,
  ValidateResponse,
  GameHistoryResponse,
  APIError,
} from '@/types/api';

class APIService {
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error');
    }
  }

  async register(displayName?: string): Promise<RegisterResponse> {
    return this.request<RegisterResponse>('/register', {
      method: 'POST',
      body: JSON.stringify({ displayName }),
    });
  }

  async createGame(playerId: string, token: string): Promise<CreateGameResponse> {
    return this.request<CreateGameResponse>('/create', {
      method: 'POST',
      body: JSON.stringify({ playerId, token }),
    });
  }

  async joinGame(gameId: string, playerId: string, token: string): Promise<JoinGameResponse> {
    return this.request<JoinGameResponse>('/join', {
      method: 'POST',
      body: JSON.stringify({ gameId, playerId, token }),
    });
  }

  async validateToken(token: string): Promise<ValidateResponse> {
    return this.request<ValidateResponse>('/validate', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async getGameHistory(gameId: string): Promise<GameHistoryResponse> {
    return this.request<GameHistoryResponse>(`/games/${gameId}`);
  }
}

export const api = new APIService();
