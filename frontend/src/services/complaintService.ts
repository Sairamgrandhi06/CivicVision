import { apiClient } from './apiClient';
import { ApiResponse, Complaint } from '../types';

export interface CreateComplaintPayload {
  title?: string;
  category: string;
  description?: string;
  latitude: number;
  longitude: number;
  addressText?: string;
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
  imageUrl?: string;
  imageUrlList?: string[];
  estimatedResolutionDays?: number;
}

export const complaintService = {
  createComplaint: async (payload: CreateComplaintPayload): Promise<Complaint> => {
    const res = await apiClient.post<ApiResponse<Complaint>>('/complaints', payload);
    return res.data.data;
  },

  getMyComplaints: async (): Promise<Complaint[]> => {
    const res = await apiClient.get<ApiResponse<{ content: Complaint[] }>>('/complaints/my');
    return res.data.data.content;
  },

  getComplaintById: async (id: string): Promise<Complaint> => {
    const res = await apiClient.get<ApiResponse<Complaint>>(`/complaints/${id}`);
    return res.data.data;
  },

  upvoteComplaint: async (id: string): Promise<Complaint> => {
    const res = await apiClient.post<ApiResponse<Complaint>>(`/complaints/${id}/upvote`);
    return res.data.data;
  },

  analyzeAi: async (params: { category?: string; description?: string; imageUrl?: string }) => {
    try {
      const [deptRes, priorityRes] = await Promise.all([
        apiClient.post<ApiResponse<{ predictedDepartment: string; confidenceScore: number }>>('/ai/department', null, { params }),
        apiClient.post<ApiResponse<{ predictedPriority: string; estimatedResolutionDays: number }>>('/ai/priority', null, { params }),
      ]);
      return {
        department: deptRes.data.data.predictedDepartment,
        priority: priorityRes.data.data.predictedPriority,
        estimatedDays: priorityRes.data.data.estimatedResolutionDays || (priorityRes.data.data.predictedPriority === 'HIGH' ? 2 : 5),
        confidence: Math.round((deptRes.data.data.confidenceScore || 0.88) * 100),
      };
    } catch {
      return {
        department: params.category === 'POTHOLE' || params.category === 'ROAD_DAMAGE' ? 'Roads Department' :
                    params.category === 'GARBAGE' || params.category === 'GARBAGE_ACCUMULATION' ? 'Sanitation Department' :
                    params.category === 'STREET_LIGHT' || params.category === 'BROKEN_STREETLIGHT' ? 'Electrical Department' :
                    params.category === 'WATER_LEAKAGE' ? 'Water Supply Department' : 'Drainage Department',
        priority: 'MEDIUM',
        estimatedDays: 5,
        confidence: 90,
      };
    }
  },

  detectDuplicates: async (params: { latitude: number; longitude: number; addressText?: string }) => {
    try {
      const res = await apiClient.post<ApiResponse<{ isDuplicate: boolean; similarityScore: number; candidateComplaints: any[] }>>('/ai/duplicate', null, { params });
      return res.data.data;
    } catch {
      return { isDuplicate: false, similarityScore: 0, candidateComplaints: [] };
    }
  },

  updateComplaint: async (id: string, payload: Partial<Complaint>): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/complaints/${id}`, payload);
    return res.data.data;
  },

  deleteComplaint: async (id: string): Promise<void> => {
    await apiClient.delete(`/complaints/${id}`);
  },
};
