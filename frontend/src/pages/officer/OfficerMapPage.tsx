import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  Stack,
  TextField,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { Search, Navigation, MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { officerService } from '../../services/officerService';
import { Complaint } from '../../types';

// Fix default Leaflet icon paths in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Priority Color-Coded Leaflet Markers
const redIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const orangeIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const greenIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const officerGpsIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [30, 48],
  iconAnchor: [15, 48],
  popupAnchor: [1, -34],
});

const getPriorityMarkerIcon = (severity: string) => {
  if (severity === 'CRITICAL' || severity === 'HIGH') return redIcon;
  if (severity === 'MEDIUM') return orangeIcon;
  return greenIcon;
};

interface MapViewProps {
  center: [number, number];
  complaints: Complaint[];
  onNavigate: (id: string) => void;
}

/* Crash-Proof Leaflet Map Component for Officer Map Page */
const OfficerFullMapView: React.FC<MapViewProps> = React.memo(({ center, complaints, onNavigate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    if ((containerRef.current as any)._leaflet_id) {
      delete (containerRef.current as any)._leaflet_id;
    }

    try {
      const map = L.map(containerRef.current, {
        center,
        zoom: 13,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      // Render Officer Current GPS Location
      const oMarker = L.marker(center, { icon: officerGpsIcon }).addTo(map);
      oMarker.bindPopup('<strong>📍 Officer Current GPS Location</strong><br/>Ward 12 Dispatcher');

      // Render Complaint Markers
      complaints.forEach((c) => {
        const lat = c.location?.latitude || (c as any).latitude || (17.4312 + (Math.random() - 0.5) * 0.04);
        const lng = c.location?.longitude || (c as any).longitude || (78.4072 + (Math.random() - 0.5) * 0.04);

        const marker = L.marker([lat, lng], { icon: getPriorityMarkerIcon(c.severity) }).addTo(map);

        const popupContent = document.createElement('div');
        popupContent.style.padding = '4px';
        popupContent.style.minWidth = '220px';
        popupContent.innerHTML = `
          <strong style="color: #2563EB; font-size: 0.95rem;">${c.ticketNumber}</strong><br/>
          <span style="font-weight: 700; color: #1E293B;">${(c.category || 'Civic Issue').replace(/_/g, ' ')}</span><br/>
          <small style="color: #64748B;">Priority: <strong>${c.severity || 'MEDIUM'}</strong> | Status: ${c.status || 'ASSIGNED'}</small><br/>
          <small style="color: #64748B;">Citizen: ${c.citizenName || 'Resident'}</small><br/><br/>
          <div style="display: flex; gap: 6px;">
            <button id="nav-${c.id}" style="flex: 1; background: #2563EB; color: white; border: none; padding: 6px 8px; border-radius: 6px; font-weight: 700; cursor: pointer;">Navigate</button>
            <button id="det-${c.id}" style="flex: 1; background: #1E293B; color: white; border: none; padding: 6px 8px; border-radius: 6px; font-weight: 700; cursor: pointer;">Details</button>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('popupopen', () => {
          const navBtn = document.getElementById(`nav-${c.id}`);
          const detBtn = document.getElementById(`det-${c.id}`);
          if (navBtn) {
            navBtn.onclick = () => window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
          }
          if (detBtn) {
            detBtn.onclick = () => onNavigate(c.id);
          }
        });
      });
    } catch {}

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (containerRef.current) {
        delete (containerRef.current as any)._leaflet_id;
      }
    };
  }, [center, complaints, onNavigate]);

  return <Box ref={containerRef} sx={{ height: '100%', width: '100%', minHeight: 520 }} />;
});

export const OfficerMapPage: React.FC = () => {
  const navigate = useNavigate();

  const [mapCenter, setMapCenter] = useState<[number, number]>([17.4312, 78.4072]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const activeOfficerId = localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
  const [activeDeptCode, setActiveDeptCode] = useState<string>('ROADS');

  useEffect(() => {
    officerService.getProfile(activeOfficerId).then((p) => setActiveDeptCode(p.departmentCode));

    const handleProfileChange = (e: any) => {
      const newId = e.detail || localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
      officerService.getProfile(newId).then((p) => setActiveDeptCode(p.departmentCode));
    };

    window.addEventListener('officer_profile_changed', handleProfileChange);
    return () => window.removeEventListener('officer_profile_changed', handleProfileChange);
  }, [activeOfficerId]);

  const { data: assignments, isLoading } = useQuery<Complaint[]>({
    queryKey: ['officerAssignments', activeDeptCode],
    queryFn: () => officerService.getAssignments(activeDeptCode),
  });

  const filteredComplaints = (assignments || []).filter((c) => {
    const matchesSearch =
      (c.ticketNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.addressText || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === 'ALL' || c.severity === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  return (
    <Container maxWidth="xl">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Officer GIS Complaint Dispatch Map
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Visual map of all assigned tasks with real-time GPS coordinates and route navigation launchers.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip label="🔴 High Priority" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#EF4444', color: '#B91C1C' }} />
          <Chip label="🟠 Medium" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#F59E0B', color: '#B45309' }} />
          <Chip label="🟢 Low" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#10B981', color: '#047857' }} />
          <Chip label="📍 Officer GPS" size="small" color="secondary" sx={{ fontWeight: 700 }} />
        </Stack>
      </Box>

      {/* Control Bar */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Ticket # or Location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} color="#64748B" />
                  </InputAdornment>
                ),
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((pr) => (
                <Chip
                  key={pr}
                  label={pr}
                  clickable
                  color={priorityFilter === pr ? 'primary' : 'default'}
                  onClick={() => setPriorityFilter(pr)}
                  sx={{ fontWeight: 700, fontSize: '0.78rem' }}
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Map Paper Box */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          height: 'calc(100vh - 270px)',
          minHeight: '520px',
          width: '100%',
        }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress />
          </Box>
        ) : (
          <OfficerFullMapView
            center={mapCenter}
            complaints={filteredComplaints}
            onNavigate={(id) => navigate(`/officer/complaints/${id}`)}
          />
        )}
      </Paper>
    </Container>
  );
};
