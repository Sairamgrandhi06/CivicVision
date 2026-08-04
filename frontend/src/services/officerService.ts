import { apiClient } from './apiClient';
import { ApiResponse, Complaint } from '../types';
import { MUNICIPAL_DEPARTMENTS, getDepartmentForCategory } from './departmentService';

export interface OfficerDashboardData {
  totalAssigned: number;
  pendingCount: number;
  inProgressCount: number;
  completedCount: number;
  todayTasksCount: number;
  highPriorityCount?: number;
  slaBreachedCount?: number;
  citizenRating?: number;
  avgResolutionHours?: number;
  assignments: Complaint[];
}

export interface SpecializedOfficerProfile {
  id: string;
  badgeNumber: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  departmentCode: string;
  departmentName: string;
  specialization: string;
  designation: string;
  wardName: string;
  yearsExperience: number;
  skills: string[];
  isAvailable: boolean;
  performanceScore: number;
  rating: number;
  completedComplaints: number;
  activeComplaints: number;
  avgResolutionTime: string;
  photoUrl: string;
}

const MOCK_SPECIALIZED_OFFICERS: SpecializedOfficerProfile[] = [
  {
    id: 'off-roads',
    badgeNumber: 'OFF-98421',
    fullName: 'Rajesh Kumar',
    email: 'officer.roads@civicvision.ai',
    phoneNumber: '+91 98765 00112',
    departmentCode: 'ROADS',
    departmentName: 'Roads Department',
    specialization: 'Asphalt Paving & Pothole Patching',
    designation: 'Senior Road Maintenance Officer',
    wardName: 'Ward 12 - Jubilee Hills',
    yearsExperience: 6,
    skills: ['Potholes', 'Road Damage', 'Footpaths', 'Speed Breakers'],
    isAvailable: true,
    performanceScore: 94,
    rating: 4.8,
    completedComplaints: 142,
    activeComplaints: 3,
    avgResolutionTime: '18.5 hrs',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'off-water',
    badgeNumber: 'OFF-44102',
    fullName: 'Suresh Reddy',
    email: 'officer.water@civicvision.ai',
    phoneNumber: '+91 98765 00223',
    departmentCode: 'WATER',
    departmentName: 'Water Supply Department',
    specialization: 'Underground Pipeline & Hydraulic Valve Repair',
    designation: 'Hydraulic Water Officer',
    wardName: 'Ward 12 - Jubilee Hills',
    yearsExperience: 8,
    skills: ['Water Leakage', 'Pipeline Burst', 'Valve Issues', 'Low Water Pressure'],
    isAvailable: true,
    performanceScore: 96,
    rating: 4.9,
    completedComplaints: 188,
    activeComplaints: 2,
    avgResolutionTime: '14.2 hrs',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'off-lighting',
    badgeNumber: 'OFF-11029',
    fullName: 'Mahesh Verma',
    email: 'officer.lighting@civicvision.ai',
    phoneNumber: '+91 98765 00334',
    departmentCode: 'LIGHTING',
    departmentName: 'Electrical Department',
    specialization: 'Smart LED Grid & Transformer Safety',
    designation: 'Electrical Grid Inspector',
    wardName: 'Ward 12 - Jubilee Hills',
    yearsExperience: 5,
    skills: ['Street Lights', 'Electric Poles', 'Transformers', 'Hanging Wires'],
    isAvailable: true,
    performanceScore: 92,
    rating: 4.7,
    completedComplaints: 115,
    activeComplaints: 2,
    avgResolutionTime: '12.0 hrs',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'off-sanitation',
    badgeNumber: 'OFF-33901',
    fullName: 'Priya Sharma',
    email: 'officer.sanitation@civicvision.ai',
    phoneNumber: '+91 98765 00445',
    departmentCode: 'SANITATION',
    departmentName: 'Sanitation Department',
    specialization: 'Solid Waste Management & Hygiene Inspection',
    designation: 'Chief Sanitation Inspector',
    wardName: 'Ward 12 - Jubilee Hills',
    yearsExperience: 7,
    skills: ['Garbage', 'Public Toilets', 'Waste Collection', 'Illegal Dumping'],
    isAvailable: true,
    performanceScore: 95,
    rating: 4.8,
    completedComplaints: 210,
    activeComplaints: 1,
    avgResolutionTime: '16.0 hrs',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'off-drainage',
    badgeNumber: 'OFF-77201',
    fullName: 'Ramesh Rao',
    email: 'officer.drainage@civicvision.ai',
    phoneNumber: '+91 98765 00556',
    departmentCode: 'DRAINAGE',
    departmentName: 'Drainage & Sewerage Department',
    specialization: 'Stormwater Debris Jetting & Sewer Clearance',
    designation: 'Drainage Operations Officer',
    wardName: 'Ward 12 - Jubilee Hills',
    yearsExperience: 9,
    skills: ['Sewage', 'Drain Blockage', 'Manholes', 'Open Drains'],
    isAvailable: true,
    performanceScore: 93,
    rating: 4.6,
    completedComplaints: 175,
    activeComplaints: 2,
    avgResolutionTime: '20.0 hrs',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
];

const ALL_MOCK_COMPLAINTS: Complaint[] = [
  {
    id: 'c101',
    ticketNumber: 'TK-B4855877',
    title: 'Severe Asphalt Pothole on Road No 5',
    description: 'Large dangerous pothole causing traffic slowdown on Jubilee Hills main road. Requires patch repair.',
    category: 'POTHOLE' as any,
    severity: 'HIGH' as any,
    status: 'IN_PROGRESS' as any,
    addressText: 'Road No 5, Jubilee Hills, Hyderabad, Telangana - 500033',
    location: { latitude: 17.4312, longitude: 78.4072 },
    citizenId: 'cit-101',
    citizenName: 'Sairam Grandhi',
    assignedOfficerId: 'off-roads',
    assignedOfficerName: 'Rajesh Kumar',
    departmentId: 1,
    isDuplicate: false,
    slaDueAt: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c102',
    ticketNumber: 'TK-G9921021',
    title: 'Uncollected Garbage Dump in Market Area',
    description: 'Commercial waste accumulation spilling onto pedestrian walkway near Metro Pillar 18.',
    category: 'GARBAGE_ACCUMULATION' as any,
    severity: 'HIGH' as any,
    status: 'ASSIGNED' as any,
    addressText: 'Metro Pillar 18, Madhapur, Hyderabad, Telangana - 500081',
    location: { latitude: 17.4504, longitude: 78.3808 },
    citizenId: 'cit-102',
    citizenName: 'Priya Sharma',
    assignedOfficerId: 'off-sanitation',
    assignedOfficerName: 'Priya Sharma',
    departmentId: 5,
    isDuplicate: false,
    slaDueAt: new Date(Date.now() + 172800000).toISOString(),
    createdAt: new Date(Date.now() - 21600000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c103',
    ticketNumber: 'TK-L7741289',
    title: 'Broken Streetlight Pole #44',
    description: 'Streetlight completely dark creating security hazard for evening pedestrians.',
    category: 'BROKEN_STREETLIGHT' as any,
    severity: 'MEDIUM' as any,
    status: 'SUBMITTED' as any,
    addressText: 'Kavuri Hills, Phase 2, Hyderabad, Telangana - 500081',
    location: { latitude: 17.4419, longitude: 78.3924 },
    citizenId: 'cit-103',
    citizenName: 'Vikram Mehta',
    assignedOfficerId: 'off-lighting',
    assignedOfficerName: 'Mahesh Verma',
    departmentId: 4,
    isDuplicate: false,
    slaDueAt: new Date(Date.now() + 259200000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c104',
    ticketNumber: 'TK-W3321104',
    title: 'Main Pipeline Water Supply Leakage',
    description: 'Water leaking heavily from underground valve pipe creating road flooding.',
    category: 'WATER_LEAKAGE' as any,
    severity: 'CRITICAL' as any,
    status: 'IN_PROGRESS' as any,
    addressText: 'Near Green Park Hotel, Begumpet, Hyderabad - 500016',
    location: { latitude: 17.4375, longitude: 78.4583 },
    citizenId: 'cit-104',
    citizenName: 'Anil Reddy',
    assignedOfficerId: 'off-water',
    assignedOfficerName: 'Suresh Reddy',
    departmentId: 2,
    isDuplicate: false,
    slaDueAt: new Date(Date.now() - 14400000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c105',
    ticketNumber: 'TK-D5519842',
    title: 'Blocked Drainage & Stormwater Overflow',
    description: 'Drainage choked with debris during heavy rains. Debris removal required.',
    category: 'OPEN_DRAIN' as any,
    severity: 'MEDIUM' as any,
    status: 'RESOLVED' as any,
    addressText: 'Road No 12, Banjara Hills, Hyderabad - 500034',
    location: { latitude: 17.4156, longitude: 78.4347 },
    citizenId: 'cit-105',
    citizenName: 'Kavita Rao',
    assignedOfficerId: 'off-drainage',
    assignedOfficerName: 'Ramesh Rao',
    departmentId: 3,
    isDuplicate: false,
    slaDueAt: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const officerService = {
  getSpecializedOfficers: async (): Promise<SpecializedOfficerProfile[]> => {
    return MOCK_SPECIALIZED_OFFICERS;
  },

  getActiveOfficer: (officerId = 'off-roads'): SpecializedOfficerProfile => {
    return MOCK_SPECIALIZED_OFFICERS.find((o) => o.id === officerId) || MOCK_SPECIALIZED_OFFICERS[0];
  },

  getDashboard: async (departmentCode?: string): Promise<OfficerDashboardData> => {
    const assignments = await officerService.getAssignments(departmentCode);
    return {
      totalAssigned: assignments.length,
      pendingCount: assignments.filter((c) => c.status === 'SUBMITTED' || c.status === 'TRIAGED' || c.status === 'ASSIGNED').length,
      inProgressCount: assignments.filter((c) => c.status === 'IN_PROGRESS' || c.status === 'WORK_PAUSED').length,
      completedCount: assignments.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length,
      todayTasksCount: assignments.length,
      highPriorityCount: assignments.filter((c) => c.severity === 'HIGH' || c.severity === 'CRITICAL').length,
      slaBreachedCount: 0,
      citizenRating: 4.8,
      avgResolutionHours: 18.5,
      assignments,
    };
  },

  // SCOPED TO OFFICER DEPARTMENT (Requirement 7)
  getAssignments: async (departmentCode?: string): Promise<Complaint[]> => {
    if (!departmentCode || departmentCode === 'ALL') {
      return ALL_MOCK_COMPLAINTS;
    }
    // Filter complaints belonging ONLY to officer's department!
    return ALL_MOCK_COMPLAINTS.filter((c) => {
      const dept = getDepartmentForCategory(c.category);
      return dept.code === departmentCode;
    });
  },

  getProfile: async (officerId = 'off-roads'): Promise<SpecializedOfficerProfile> => {
    return officerService.getActiveOfficer(officerId);
  },

  acceptComplaint: async (complaintId: string): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },

  rejectComplaint: async (complaintId: string): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },

  startWork: async (complaintId: string): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },

  pauseWork: async (complaintId: string): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },

  resumeWork: async (complaintId: string): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },

  completeWork: async (complaintId: string, payload?: { resolutionNotes?: string; resolutionImageUrl?: string; officerRemarks?: string }): Promise<Complaint> => {
    const list = ALL_MOCK_COMPLAINTS;
    return list.find((c) => c.id === complaintId) || list[0];
  },
};
