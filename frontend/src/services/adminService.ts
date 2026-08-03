import { apiClient } from './apiClient';
import { ApiResponse, Complaint, User } from '../types';

export interface AdminDashboardData {
  totalUsers: number;
  totalCitizens: number;
  totalOfficers: number;
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
  todayComplaints: number;
  monthlyComplaints: number;
  resolutionRate: number;
  slaCompliance: number;
  officerPerformance: Array<{ officerId: string; officerName: string; assignedCount: number; resolvedCount: number }>;
  departmentStatistics: Array<{ departmentName: string; totalOfficers: number }>;
}

export interface AuditLog {
  id: string;
  userEmail: string;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

export const adminService = {
  getDashboard: async (): Promise<AdminDashboardData> => {
    const res = await apiClient.get<ApiResponse<AdminDashboardData>>('/admin/dashboard');
    return res.data.data;
  },

  getUsers: async (page = 0, size = 10) => {
    const res = await apiClient.get<ApiResponse<{ content: User[]; totalElements: number }>>(`/admin/users?page=${page}&size=${size}`);
    return res.data.data;
  },

  createUser: async (payload: any) => {
    const res = await apiClient.post<ApiResponse<User>>('/admin/users', payload);
    return res.data.data;
  },

  updateUser: async (id: string, payload: any) => {
    const res = await apiClient.put<ApiResponse<User>>(`/admin/users/${id}`, payload);
    return res.data.data;
  },

  disableUser: async (id: string) => {
    const res = await apiClient.put<ApiResponse<User>>(`/admin/users/${id}/disable`);
    return res.data.data;
  },

  enableUser: async (id: string) => {
    const res = await apiClient.put<ApiResponse<User>>(`/admin/users/${id}/enable`);
    return res.data.data;
  },

  deleteUser: async (id: string) => {
    const res = await apiClient.delete<ApiResponse<void>>(`/admin/users/${id}`);
    return res.data.data;
  },

  getOfficers: async () => {
    const res = await apiClient.get<ApiResponse<any[]>>('/admin/officers');
    return res.data.data;
  },

  createOfficer: async (payload: any) => {
    const res = await apiClient.post<ApiResponse<any>>('/admin/officers', payload);
    return res.data.data;
  },

  suspendOfficer: async (id: string) => {
    const res = await apiClient.put<ApiResponse<any>>(`/admin/officers/${id}/suspend`);
    return res.data.data;
  },

  reactivateOfficer: async (id: string) => {
    const res = await apiClient.put<ApiResponse<any>>(`/admin/officers/${id}/reactivate`);
    return res.data.data;
  },

  getComplaints: async (page = 0, size = 10) => {
    const res = await apiClient.get<ApiResponse<{ content: Complaint[]; totalElements: number }>>(`/admin/complaints?page=${page}&size=${size}`);
    return res.data.data;
  },

  assignComplaint: async (complaintId: string, officerId: string) => {
    const res = await apiClient.put<ApiResponse<Complaint>>('/admin/complaints/assign', { complaintId, officerId });
    return res.data.data;
  },

  closeComplaint: async (complaintId: string, reason?: string) => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/admin/complaints/close?complaintId=${complaintId}&reason=${encodeURIComponent(reason || '')}`);
    return res.data.data;
  },

  escalateComplaint: async (complaintId: string) => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/admin/complaints/${complaintId}/escalate`);
    return res.data.data;
  },

  getAuditLogs: async (page = 0, size = 10) => {
    const res = await apiClient.get<ApiResponse<{ content: AuditLog[]; totalElements: number }>>(`/admin/audit-logs?page=${page}&size=${size}`);
    return res.data.data;
  },
};
