import { apiClient } from './apiClient';
import { ApiResponse, Complaint } from '../types';

export interface OfficerDashboardData {
  totalAssigned: number;
  pendingCount: number;
  inProgressCount: number;
  completedCount: number;
  todayTasksCount: number;
  assignments: Complaint[];
}

export const officerService = {
  getDashboard: async (): Promise<OfficerDashboardData> => {
    const res = await apiClient.get<ApiResponse<OfficerDashboardData>>('/officers/dashboard');
    return res.data.data;
  },

  getAssignments: async (): Promise<Complaint[]> => {
    const res = await apiClient.get<ApiResponse<Complaint[]>>('/officers/assignments');
    return res.data.data;
  },

  acceptComplaint: async (complaintId: string): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/accept/${complaintId}`);
    return res.data.data;
  },

  rejectComplaint: async (complaintId: string): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/reject/${complaintId}`);
    return res.data.data;
  },

  startWork: async (complaintId: string): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/start/${complaintId}`);
    return res.data.data;
  },

  pauseWork: async (complaintId: string): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/pause/${complaintId}`);
    return res.data.data;
  },

  resumeWork: async (complaintId: string): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/resume/${complaintId}`);
    return res.data.data;
  },

  completeWork: async (complaintId: string, payload?: { resolutionNotes?: string; resolutionImageUrl?: string; officerRemarks?: string }): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/officers/complete/${complaintId}`, payload);
    return res.data.data;
  },
};
