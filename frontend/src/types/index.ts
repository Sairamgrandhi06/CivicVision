export type UserRole = 'ROLE_CITIZEN' | 'ROLE_FIELD_OFFICER' | 'ROLE_SUPERVISOR' | 'ROLE_ADMIN';

export type CategoryEnum = 'POTHOLE' | 'GARBAGE_ACCUMULATION' | 'BROKEN_STREETLIGHT' | 'WATER_LEAKAGE' | 'OPEN_DRAIN';

export type SeverityEnum = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type StatusEnum = 'SUBMITTED' | 'TRIAGED' | 'ASSIGNED' | 'IN_PROGRESS' | 'WORK_PAUSED' | 'RESOLVED' | 'CLOSED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  roles: UserRole[];
}

export interface ComplaintLocation {
  latitude: number;
  longitude: number;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  title?: string;
  description?: string;
  citizenId: string;
  citizenName?: string;
  category: CategoryEnum;
  severity: SeverityEnum;
  status: StatusEnum;
  location: ComplaintLocation;
  addressText: string;
  departmentId?: number;
  wardId?: number;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  isDuplicate: boolean;
  slaDueAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}
