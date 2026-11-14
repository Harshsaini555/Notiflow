export type NotificationStatus = 'UNREAD' | 'READ';
export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type NotificationType =
  | 'SYSTEM_ALERT'
  | 'FEATURE_ANNOUNCEMENT'
  | 'MAINTENANCE_NOTICE'
  | 'SERVICE_OUTAGE';

export interface NotificationPayload {
  message: string;
  priority?: NotificationPriority;
  source?: string;
  metadata?: Record<string, unknown>;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  payload: NotificationPayload;
  status: NotificationStatus;
  createdAt: string;
  readAt?: string;
}

export interface NotificationListResponse {
  data: Notification[];
  page: number;
  limit: number;
  total: number;
}

export interface UnreadCountResponse {
  count: number;
}

export interface BulkActionRequest {
  ids: string[];
  action: 'read' | 'unread' | 'delete';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: string;
  user?: { userId: string; role: 'USER' };
  admin?: { role: 'ADMIN' };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface DecodedToken {
  userId?: string;
  role: 'USER' | 'ADMIN';
  iat: number;
  exp: number;
}

export type FilterStatus = 'all' | 'unread' | 'read';
export type SortOrder = 'newest' | 'oldest';

export interface NotificationFilters {
  status: FilterStatus;
  type: NotificationType | 'all';
  search: string;
  sort: SortOrder;
}
