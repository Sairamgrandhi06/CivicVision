import { CategoryEnum } from '../types';

export interface MunicipalDepartment {
  id: string;
  code: string;
  name: string;
  description: string;
  iconName: string;
  headName: string;
  contactEmail: string;
  contactPhone: string;
  categories: CategoryEnum[] | string[];
}

export const MUNICIPAL_DEPARTMENTS: MunicipalDepartment[] = [
  {
    id: 'dept-1',
    code: 'ROADS',
    name: 'Roads Department',
    description: 'Asphalt paving, pothole repairs, footpath restoration, and speed breaker maintenance.',
    iconName: 'Road',
    headName: 'Chief Engineer V. K. Sharma',
    contactEmail: 'roads@civicvision.gov.in',
    contactPhone: '+91 40 2345 0001',
    categories: ['POTHOLE', 'ROAD_DAMAGE', 'BROKEN_FOOTPATH', 'SPEED_BREAKER'],
  },
  {
    id: 'dept-2',
    code: 'WATER',
    name: 'Water Supply Department',
    description: 'Underground pipeline leaks, main supply bursts, valve maintenance, and water pressure control.',
    iconName: 'Droplet',
    headName: 'Executive Director K. R. Reddy',
    contactEmail: 'watersupply@civicvision.gov.in',
    contactPhone: '+91 40 2345 0002',
    categories: ['WATER_LEAKAGE', 'PIPELINE_BURST', 'LOW_WATER_PRESSURE'],
  },
  {
    id: 'dept-3',
    code: 'DRAINAGE',
    name: 'Drainage & Sewerage Department',
    description: 'Stormwater canal clearance, sewage pipeline unblocking, manhole cover repairs, and drain overflows.',
    iconName: 'Waves',
    headName: 'Superintending Engineer S. Rao',
    contactEmail: 'drainage@civicvision.gov.in',
    contactPhone: '+91 40 2345 0003',
    categories: ['SEWAGE', 'DRAIN_BLOCKAGE', 'MANHOLE', 'OPEN_DRAIN'],
  },
  {
    id: 'dept-4',
    code: 'LIGHTING',
    name: 'Electrical Department',
    description: 'Smart LED streetlight grids, transformer maintenance, pole replacement, and loose wiring safety.',
    iconName: 'Zap',
    headName: 'Chief Electrical Officer A. Verma',
    contactEmail: 'electrical@civicvision.gov.in',
    contactPhone: '+91 40 2345 0004',
    categories: ['STREET_LIGHT', 'ELECTRIC_POLE', 'BROKEN_WIRE', 'BROKEN_STREETLIGHT'],
  },
  {
    id: 'dept-5',
    code: 'SANITATION',
    name: 'Sanitation Department',
    description: 'Solid waste management, commercial garbage clearing, public toilet hygiene, and illegal dumping control.',
    iconName: 'Trash2',
    headName: 'Sanitation Commissioner Dr. P. Mehta',
    contactEmail: 'sanitation@civicvision.gov.in',
    contactPhone: '+91 40 2345 0005',
    categories: ['GARBAGE', 'GARBAGE_ACCUMULATION', 'PUBLIC_TOILET', 'ILLEGAL_DUMPING'],
  },
  {
    id: 'dept-6',
    code: 'PARKS',
    name: 'Parks & Horticulture Department',
    description: 'Tree pruning, storm-damaged tree clearance, public park maintenance, and green belt preservation.',
    iconName: 'Trees',
    headName: 'Horticulture Director Mrs. S. Roy',
    contactEmail: 'parks@civicvision.gov.in',
    contactPhone: '+91 40 2345 0006',
    categories: ['TREE_FALL', 'PARK_DAMAGE'],
  },
  {
    id: 'dept-7',
    code: 'TRAFFIC',
    name: 'Traffic Department',
    description: 'Smart traffic signal repairs, road signage restoration, barricades, and traffic safety hazards.',
    iconName: 'Navigation',
    headName: 'Traffic Engineer Major R. Singh',
    contactEmail: 'traffic@civicvision.gov.in',
    contactPhone: '+91 40 2345 0007',
    categories: ['TRAFFIC_SIGNAL', 'ROAD_SIGN'],
  },
  {
    id: 'dept-8',
    code: 'BUILDING',
    name: 'Building & Public Assets Department',
    description: 'Public property maintenance, municipal structure integrity audits, and community asset repairs.',
    iconName: 'Building2',
    headName: 'Asset Manager T. N. Prasad',
    contactEmail: 'assets@civicvision.gov.in',
    contactPhone: '+91 40 2345 0008',
    categories: ['BUILDING_ASSET'],
  },
  {
    id: 'dept-9',
    code: 'EMERGENCY',
    name: 'Disaster & Emergency Department',
    description: 'Monsoon flooding emergency response, de-watering pump deployment, and structural hazard control.',
    iconName: 'AlertTriangle',
    headName: 'Disaster Commandant C. V. Naidu',
    contactEmail: 'emergency@civicvision.gov.in',
    contactPhone: '+91 40 2345 0009',
    categories: ['FLOODING', 'EMERGENCY'],
  },
  {
    id: 'dept-10',
    code: 'ANIMAL',
    name: 'Animal Control Department',
    description: 'Stray animal management, rabies immunization, and public animal nuisance handling.',
    iconName: 'PawPrint',
    headName: 'Veterinary Officer Dr. K. Patel',
    contactEmail: 'animalcontrol@civicvision.gov.in',
    contactPhone: '+91 40 2345 0010',
    categories: ['ANIMAL_NUISANCE'],
  },
];

export const getDepartmentForCategory = (category: string): MunicipalDepartment => {
  const catUpper = category.toUpperCase();
  const matched = MUNICIPAL_DEPARTMENTS.find((d) =>
    d.categories.some((c) => c.toUpperCase() === catUpper)
  );
  return matched || MUNICIPAL_DEPARTMENTS[0]; // Default to Roads
};
