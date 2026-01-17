import { RECONNECT_DELAYS, MAX_RECONNECT_ATTEMPTS } from '@/utils/constants';

export class ReconnectManager {
  private reconnectAttempts = 0;
  private reconnectTimeout: number | null = null;
  private maxAttempts = MAX_RECONNECT_ATTEMPTS;

  getDelay(): number {
    const index = Math.min(this.reconnectAttempts, RECONNECT_DELAYS.length - 1);
    return RECONNECT_DELAYS[index];
  }

  scheduleReconnect(callback: () => void): void {
    if (this.reconnectAttempts >= this.maxAttempts) {
      return;
    }

    const delay = this.getDelay();
    this.reconnectAttempts++;

    this.reconnectTimeout = window.setTimeout(() => {
      callback();
    }, delay);
  }

  cancelReconnect(): void {
    if (this.reconnectTimeout !== null) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  reset(): void {
    this.reconnectAttempts = 0;
    this.cancelReconnect();
  }

  getAttempts(): number {
    return this.reconnectAttempts;
  }

  hasReachedMax(): boolean {
    return this.reconnectAttempts >= this.maxAttempts;
  }
}
