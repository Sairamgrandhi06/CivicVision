import { apiClient } from './apiClient';
import { ApiResponse, LoginResponse, User } from '../types';

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', { email, password });
    return res.data.data;
  },

  sendRegistrationOtp: async (email: string): Promise<string> => {
    const res = await apiClient.post<ApiResponse<string>>(`/auth/send-registration-otp?email=${encodeURIComponent(email)}`);
    return res.data.data;
  },

  register: async (payload: { email: string; password: string; fullName: string; phoneNumber?: string; otpCode?: string; address?: string }): Promise<User> => {
    const res = await apiClient.post<ApiResponse<User>>('/auth/verify-registration-otp', payload);
    return res.data.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data.data;
  },

  sendForgotPasswordOtp: async (email: string): Promise<string> => {
    const res = await apiClient.post<ApiResponse<string>>(`/auth/send-reset-otp?email=${encodeURIComponent(email)}`);
    return res.data.data;
  },

  resetPassword: async (payload: { email: string; otpCode: string; newPassword: string }): Promise<string> => {
    const res = await apiClient.post<ApiResponse<string>>('/auth/reset-password', payload);
    return res.data.message;
  },
};
