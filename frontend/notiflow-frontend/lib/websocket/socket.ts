import { config } from '../config';
import { tokenManager } from '../auth/token';
import { Notification } from '../../types/notification';

type MessageHandler = (notification: Notification) => void;
type ReconnectHandler = () => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private messageHandler: MessageHandler | null = null;
  private reconnectHandler: ReconnectHandler | null = null;
  private reconnectAttempts = 0;
  private maxDelay = 30000;
  private baseDelay = 1000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = false;

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  get reconnectCount(): number {
    return this.reconnectAttempts;
  }

  connect(onMessage: MessageHandler, onReconnect?: ReconnectHandler): void {
    const token = tokenManager.get();
    if (!token) return;

    const role = tokenManager.getRole();
    if (role !== 'USER') return;

    this.messageHandler = onMessage;
    this.reconnectHandler = onReconnect ?? null;
    this.shouldReconnect = true;
    this.openConnection(token);
  }

  private openConnection(token: string): void {
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
    }

    this.ws = new WebSocket(`${config.WS_URL}?token=${token}`);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      if (this.reconnectHandler && this.reconnectAttempts > 0) {
        this.reconnectHandler();
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data as string);
        if (message.type === 'notification' && message.data) {
          this.messageHandler?.(message.data as Notification);
        }
      } catch {
        // ignore malformed messages
      }
    };

    this.ws.onclose = () => {
      if (this.shouldReconnect) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = () => {
      // error will be followed by onclose
    };
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = Math.min(this.baseDelay * Math.pow(2, this.reconnectAttempts - 1), this.maxDelay);

    this.reconnectTimer = setTimeout(() => {
      const token = tokenManager.get();
      if (token && this.shouldReconnect) {
        this.openConnection(token);
        // Notify parent so it can re-fetch missed notifications
        this.reconnectHandler?.();
      }
    }, delay);
  }

  disconnect(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.messageHandler = null;
    this.reconnectHandler = null;
    this.reconnectAttempts = 0;
  }
}

export const webSocketClient = new WebSocketClient();
