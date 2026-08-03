import { apiClient } from './apiClient';
import { ApiResponse } from '../types';

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface MonthlyTrendPoint {
  label: string;
  month: number;
  year: number;
  count: number;
}

export interface TelemetryData {
  totalComplaints: number;
  pendingComplaints: number;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
  todayComplaints: number;
  monthlyComplaints: number;
  totalUsers: number;
  totalCitizens: number;
  totalOfficers: number;
  resolutionRate: number;
  slaCompliancePercentage: number;
  averageResolutionHours: number;
  activeFieldOfficers: number;
}

export interface ChartBundle {
  categoryDistribution: ChartDataPoint[];
  statusDistribution: ChartDataPoint[];
  priorityDistribution: ChartDataPoint[];
  monthlyTrends: MonthlyTrendPoint[];
}

export interface GisPin {
  id: string;
  ticketNumber: string;
  latitude: number;
  longitude: number;
  category: string;
  severity: string;
  status: string;
  addressText: string;
  createdAt: string;
}

export interface GisData {
  pins: GisPin[];
  totalPins: number;
}

export interface Hotspot {
  latitude: number;
  longitude: number;
  intensity: number;
}

export interface CitizenDashboardData {
  totalComplaints: number;
  pendingComplaints: number;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
  recentActivity: Array<{
    id: string;
    ticketNumber: string;
    category: string;
    status: string;
    updatedAt: string;
    createdAt: string;
  }>;
}

export interface OfficerAnalyticsData {
  totalAssigned: number;
  resolvedCount: number;
  inProgressCount: number;
  assignedCount: number;
  completedToday: number;
  averageResolutionHours: number;
  performanceScore: number;
}

export const analyticsService = {
  getTelemetry: async (): Promise<TelemetryData> => {
    const res = await apiClient.get<ApiResponse<TelemetryData>>('/analytics/telemetry');
    return res.data.data;
  },

  getCharts: async (): Promise<ChartBundle> => {
    const res = await apiClient.get<ApiResponse<ChartBundle>>('/analytics/charts');
    return res.data.data;
  },

  getMonthlyTrends: async (): Promise<{ monthlyTrends: MonthlyTrendPoint[] }> => {
    const res = await apiClient.get<ApiResponse<{ monthlyTrends: MonthlyTrendPoint[] }>>('/analytics/monthly-trends');
    return res.data.data;
  },

  getGisData: async (category?: string): Promise<GisData> => {
    const params = category ? `?category=${category}` : '';
    const res = await apiClient.get<ApiResponse<GisData>>(`/analytics/gis${params}`);
    return res.data.data;
  },

  getHotspots: async (): Promise<Hotspot[]> => {
    const res = await apiClient.get<ApiResponse<Hotspot[]>>('/analytics/hotspots');
    return res.data.data;
  },

  getCitizenDashboard: async (): Promise<CitizenDashboardData> => {
    const res = await apiClient.get<ApiResponse<CitizenDashboardData>>('/analytics/citizen-dashboard');
    return res.data.data;
  },

  getOfficerAnalytics: async (): Promise<OfficerAnalyticsData> => {
    const res = await apiClient.get<ApiResponse<OfficerAnalyticsData>>('/analytics/officer-dashboard');
    return res.data.data;
  },
};
