import { apiClient } from './apiClient';
import { ApiResponse } from '../types';

export interface AppNotification {
  id: string;
  complaintId?: string;
  recipientUserId: string;
  notificationType: string;
  title: string;
  messageBody: string;
  isSent: boolean;
  isRead: boolean;
  sentAt?: string;
  readAt?: string;
  createdAt: string;
}

export const notificationService = {
  getNotifications: async (page = 0, size = 15) => {
    const res = await apiClient.get<ApiResponse<{ content: AppNotification[]; totalElements: number }>>(`/notifications?page=${page}&size=${size}`);
    return res.data.data;
  },

  getUnreadNotifications: async (): Promise<AppNotification[]> => {
    const res = await apiClient.get<ApiResponse<AppNotification[]>>('/notifications/unread');
    return res.data.data;
  },

  markAsRead: async (id: string) => {
    const res = await apiClient.patch<ApiResponse<void>>(`/notifications/${id}/read`);
    return res.data.data;
  },

  markAllAsRead: async () => {
    const res = await apiClient.patch<ApiResponse<void>>('/notifications/read-all');
    return res.data.data;
  },

  deleteNotification: async (id: string) => {
    const res = await apiClient.delete<ApiResponse<void>>(`/notifications/${id}`);
    return res.data.data;
  },

  sendTestNotification: async (): Promise<AppNotification> => {
    const res = await apiClient.post<ApiResponse<AppNotification>>('/notifications/test');
    return res.data.data;
  },
};
