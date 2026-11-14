import WebSocket from 'ws';
import { redisSubscriber } from '../redis/subscriber';

export const MAX_CONNECTIONS_PER_USER = 5;

export interface AuthenticatedSocket extends WebSocket {
  userId: string;
}

class ConnectionManager {
  private connections: Map<string, Set<AuthenticatedSocket>> = new Map();

  addConnection(userId: string, socket: AuthenticatedSocket): boolean {
    if (!this.connections.has(userId)) {
      this.connections.set(userId, new Set());
    }

    const userSockets = this.connections.get(userId)!;
    if (userSockets.size >= MAX_CONNECTIONS_PER_USER) {
      console.warn(`[WARN] User ${userId} reached max connections (${MAX_CONNECTIONS_PER_USER}). Rejecting.`);
      return false;
    }

    const isFirstConnection = userSockets.size === 0;
    userSockets.add(socket);
    console.log(`[INFO] User ${userId} connected. Active connections: ${userSockets.size}`);

    // Subscribe to Redis only on the FIRST connection for this user
    if (isFirstConnection) {
      redisSubscriber.subscribeUser(userId).catch(err =>
        console.error(`[ERROR] Failed to subscribe Redis for user ${userId}:`, err)
      );
    }

    return true;
  }

  removeConnection(userId: string, socket: AuthenticatedSocket): void {
    const userSockets = this.connections.get(userId);
    if (userSockets) {
      userSockets.delete(socket);

      if (userSockets.size === 0) {
        this.connections.delete(userId);
        // Unsubscribe from Redis when the LAST connection closes
        redisSubscriber.unsubscribeUser(userId).catch(err =>
          console.error(`[ERROR] Failed to unsubscribe Redis for user ${userId}:`, err)
        );
        console.log(`[INFO] User ${userId} fully disconnected`);
      } else {
        console.log(`[INFO] User ${userId} disconnected. Remaining: ${userSockets.size}`);
      }
    }
  }

  getConnections(userId: string): Set<AuthenticatedSocket> | undefined {
    return this.connections.get(userId);
  }

  getUserConnectionCount(userId: string): number {
    return this.connections.get(userId)?.size ?? 0;
  }

  getTotalConnections(): number {
    let total = 0;
    for (const sockets of this.connections.values()) {
      total += sockets.size;
    }
    return total;
  }

  getConnectedUsers(): number {
    return this.connections.size;
  }
}

export const connectionManager = new ConnectionManager();