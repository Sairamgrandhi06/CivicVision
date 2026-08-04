import { apiClient } from './apiClient';
import { ApiResponse } from '../types';

export interface SavedLocationItem {
  id: string;
  name: string;
  fullAddress: string;
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude: number;
  longitude: number;
  createdAt?: string;
}

export interface CreateSavedLocationPayload {
  name: string;
  fullAddress: string;
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude: number;
  longitude: number;
}

export const locationService = {
  getSavedLocations: async (): Promise<SavedLocationItem[]> => {
    try {
      const res = await apiClient.get<ApiResponse<SavedLocationItem[]>>('/saved-locations');
      if (res.data && res.data.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
        localStorage.setItem('civicvision_saved_locations', JSON.stringify(res.data.data));
        return res.data.data;
      }
    } catch {
      // Fallback to local storage if API fails or empty
    }

    const localData = localStorage.getItem('civicvision_saved_locations');
    if (localData) {
      try {
        return JSON.parse(localData);
      } catch {
        // Fallthrough
      }
    }

    // Initial default fallback locations
    const defaults: SavedLocationItem[] = [
      {
        id: 'loc1',
        name: 'My Residence',
        fullAddress: 'Flat 402, Green Valley Apts, Road No 5, Jubilee Hills, Hyderabad, Telangana - 500033',
        pincode: '500033',
        latitude: 17.4312,
        longitude: 78.4072,
      },
      {
        id: 'loc2',
        name: 'Office Complex',
        fullAddress: 'Cyber Towers, Hitech City, Madhapur, Hyderabad, Telangana - 500081',
        pincode: '500081',
        latitude: 17.4504,
        longitude: 78.3808,
      },
    ];
    localStorage.setItem('civicvision_saved_locations', JSON.stringify(defaults));
    return defaults;
  },

  createSavedLocation: async (payload: CreateSavedLocationPayload): Promise<SavedLocationItem> => {
    let savedItem: SavedLocationItem | null = null;
    try {
      const res = await apiClient.post<ApiResponse<SavedLocationItem>>('/saved-locations', payload);
      if (res.data && res.data.data) {
        savedItem = res.data.data;
      }
    } catch {
      // API call error fallback
    }

    if (!savedItem) {
      savedItem = {
        id: 'loc_' + Date.now(),
        ...payload,
      };
    }

    // Persist to localStorage
    const existing = localStorage.getItem('civicvision_saved_locations');
    let list: SavedLocationItem[] = [];
    if (existing) {
      try { list = JSON.parse(existing); } catch { list = []; }
    }
    list.unshift(savedItem);
    localStorage.setItem('civicvision_saved_locations', JSON.stringify(list));

    return savedItem;
  },

  deleteSavedLocation: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/saved-locations/${id}`);
    } catch {
      // Ignore API fail fallback
    }

    const existing = localStorage.getItem('civicvision_saved_locations');
    if (existing) {
      try {
        const list: SavedLocationItem[] = JSON.parse(existing);
        const filtered = list.filter((item) => item.id !== id);
        localStorage.setItem('civicvision_saved_locations', JSON.stringify(filtered));
      } catch {
        // Fallthrough
      }
    }
  },
};
