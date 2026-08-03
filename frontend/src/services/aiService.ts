import { apiClient } from './apiClient';
import { ApiResponse } from '../types';

export interface AiClassification {
  detectedCategory: string;
  predictedSeverity: string;
  confidenceScore: number;
  piiBlurApplied: boolean;
  modelVersion: string;
}

export interface AiPriority {
  predictedPriority: string;
  confidence: number;
  executionTimeMs: number;
  reason: string;
}

export interface AiDepartment {
  recommendedDepartment: string;
  confidence: number;
  reason: string;
}

export interface AiDuplicate {
  isDuplicate: boolean;
  similarityScore: number;
  duplicateTicketNumbers: string[];
  message: string;
}

export interface AiRisk {
  riskScore: number;
  isSpam: boolean;
  isFraud: boolean;
  riskLevel: string;
  flags: string[];
}

export const aiService = {
  classify: async (imageUrl?: string): Promise<AiClassification> => {
    const res = await apiClient.post<ApiResponse<AiClassification>>(`/ai/classify?imageUrl=${encodeURIComponent(imageUrl || '')}`);
    return res.data.data;
  },

  predictPriority: async (category?: string, severity?: string, description?: string): Promise<AiPriority> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (severity) params.append('severity', severity);
    if (description) params.append('description', description);
    const res = await apiClient.post<ApiResponse<AiPriority>>(`/ai/priority?${params.toString()}`);
    return res.data.data;
  },

  predictDepartment: async (category?: string, description?: string): Promise<AiDepartment> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (description) params.append('description', description);
    const res = await apiClient.post<ApiResponse<AiDepartment>>(`/ai/department?${params.toString()}`);
    return res.data.data;
  },

  checkDuplicates: async (latitude?: number, longitude?: number, addressText?: string): Promise<AiDuplicate> => {
    const params = new URLSearchParams();
    if (latitude) params.append('latitude', String(latitude));
    if (longitude) params.append('longitude', String(longitude));
    if (addressText) params.append('addressText', addressText);
    const res = await apiClient.post<ApiResponse<AiDuplicate>>(`/ai/duplicate?${params.toString()}`);
    return res.data.data;
  },

  assessRisk: async (category?: string, severity?: string): Promise<AiRisk> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (severity) params.append('severity', severity);
    const res = await apiClient.post<ApiResponse<AiRisk>>(`/ai/risk?${params.toString()}`);
    return res.data.data;
  },

  checkHealth: async (): Promise<boolean> => {
    const res = await apiClient.get<ApiResponse<boolean>>('/ai/health');
    return res.data.data;
  }
};
