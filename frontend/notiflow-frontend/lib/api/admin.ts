import { config } from '../config';
import { tokenManager } from '../auth/token';
import { ApiResponse } from '../../types/notification';

function authHeaders(): HeadersInit {
  const token = tokenManager.get();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export interface AdminStats {
  totalNotifications: number;
  unreadNotifications: number;
  userCount: number;
  timestamp: string;
}

async function handleResponse<T>(res: globalThis.Response): Promise<T> {
  const data: ApiResponse<T> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || `Request failed: ${res.status}`);
  }
  return data.data as T;
}

export const adminApi = {
  async createEvent(type: string, message: string): Promise<void> {
    const res = await fetch(`${config.API_URL}/admin/events`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ type, message }),
    });
    await handleResponse<unknown>(res);
  },

  async getStats(): Promise<AdminStats> {
    const res = await fetch(`${config.API_URL}/admin/stats`, {
      headers: authHeaders(),
    });
    return handleResponse<AdminStats>(res);
  },
};
