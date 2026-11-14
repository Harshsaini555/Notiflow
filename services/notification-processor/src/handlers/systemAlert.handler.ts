import { userRepository } from '../repositories/user.repository';

export interface AdminEvent {
  eventId: string;
  type: 'SYSTEM_ALERT' | 'FEATURE_ANNOUNCEMENT' | 'MAINTENANCE_NOTICE' | 'SERVICE_OUTAGE';
  payload: {
    message: string;
  };
  timestamp: number;
}

export interface NotificationIntent {
  userId: string;
  type: string;
  payload: {
    message: string;
  };
}

class SystemAlertHandler {
  async handleAdminEvent(event: AdminEvent): Promise<NotificationIntent[]> {
    const { type, payload } = event;
    try {
      const intents: NotificationIntent[] = [];
      for await (const userIdBatch of userRepository.getAllUserIdsCursor()) {
        for (const userId of userIdBatch) {
          intents.push({ userId, type, payload: { message: payload.message } });
        }
      }
      console.log(`[INFO] Creating ${type} fan-out for ${intents.length} users`);
      return intents;
    } catch (error) {
      console.error(`[ERROR] Failed to create ${type} fan-out:`, error);
      throw error;
    }
  }
}

export const systemAlertHandler = new SystemAlertHandler();