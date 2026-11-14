import { config } from '../config';
import { tokenManager } from '../auth/token';
import {
  Notification,
  NotificationListResponse,
  UnreadCountResponse,
  ApiResponse,
} from '../../types/notification';

function authHeaders(): HeadersInit {
  const token = tokenManager.get();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(res: globalThis.Response): Promise<T> {
  const data: ApiResponse<T> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || `Request failed: ${res.status}`);
  }
  return data.data as T;
}

export const notificationsApi = {
  async getNotifications(page = 1, limit = 20, signal?: AbortSignal): Promise<NotificationListResponse> {
    const res = await fetch(
      `${config.API_URL}/notifications?page=${page}&limit=${limit}`,
      { headers: authHeaders(), signal }
    );
    return handleResponse<NotificationListResponse>(res);
  },

  async getUnreadCount(): Promise<UnreadCountResponse> {
    const res = await fetch(`${config.API_URL}/notifications/unread-count`, {
      headers: authHeaders(),
    });
    // Backend returns { unreadCount } — normalize to { count }
    const raw = await handleResponse<{ unreadCount: number }>(res);
    return { count: raw.unreadCount };
  },

  async markRead(id: string, status: 'READ' | 'UNREAD'): Promise<Notification> {
    const res = await fetch(`${config.API_URL}/notifications/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse<Notification>(res);
  },

  async markAllRead(): Promise<{ updatedCount: number }> {
    const res = await fetch(`${config.API_URL}/notifications/read-all`, {
      method: 'POST',
      headers: authHeaders(),
    });
    return handleResponse<{ updatedCount: number }>(res);
  },

  async bulkAction(ids: string[], action: 'read' | 'unread' | 'delete'): Promise<void> {
    const res = await fetch(`${config.API_URL}/notifications/bulk-action`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ids, action }),
    });
    await handleResponse<unknown>(res);
  },

  async deleteAll(): Promise<{ deletedCount: number }> {
    const res = await fetch(`${config.API_URL}/notifications`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return handleResponse<{ deletedCount: number }>(res);
  },
};
