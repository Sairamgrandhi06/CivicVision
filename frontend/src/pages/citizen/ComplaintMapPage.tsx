import React, { useState, useEffect } from 'react';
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
  FormControl,
  Select,
  MenuItem,
  Stack,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
} from '@mui/material';
import { MapPin, Eye, Filter, CheckCircle2, AlertCircle, Clock, Navigation, Search } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { useLanguageContext } from '../../context/LanguageContext';

// Fix default Leaflet icon paths in Webpack/Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Status Markers
const redIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const yellowIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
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

// Helper component to smoothly center map
const RecenterMap: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 14);
  }, [center, map]);
  return null;
};

export const ComplaintMapPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguageContext();

  const DEFAULT_CENTER: [number, number] = [17.38504, 78.48667];
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Filters & Search
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch complaints
  const { data: complaints, isLoading } = useQuery({
    queryKey: ['myComplaints'],
    queryFn: complaintService.getMyComplaints,
  });

  // Browser Geolocation on load
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setUserLocation(coords);
          setMapCenter(coords);
        },
        () => {
          setGeoError('GPS location permission denied. Displaying default city center.');
        },
        { timeout: 8000 }
      );
    }
  }, []);

  const handleLocateMe = () => {
    if (userLocation) {
      setMapCenter(userLocation);
    } else if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setUserLocation(coords);
          setMapCenter(coords);
        },
        () => alert('Could not retrieve current location. Permission denied.')
      );
    }
  };

  const getMarkerIcon = (status: string) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return greenIcon;
      case 'IN_PROGRESS':
      case 'ASSIGNED':
      case 'WORK_PAUSED':
        return yellowIcon;
      default:
        return redIcon;
    }
  };

  // Filter complaints
  const filteredComplaints = (complaints || []).filter((c) => {
    const matchesSearch =
      (c.ticketNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.addressText || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (filterStatus === 'RESOLVED') return matchesSearch && (c.status === 'RESOLVED' || c.status === 'CLOSED');
    if (filterStatus === 'IN_PROGRESS') return matchesSearch && (c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED');
    if (filterStatus === 'PENDING') return matchesSearch && (c.status === 'SUBMITTED' || c.status === 'TRIAGED');
    return matchesSearch;
  });

  return (
    <Container maxWidth="xl">
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {t('mapTitle')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('mapSub')}
          </Typography>
        </Box>

        {/* Legend */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip label="🔴 Pending" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#EF4444', color: '#B91C1C' }} />
          <Chip label="🟡 In Progress" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#F59E0B', color: '#B45309' }} />
          <Chip label="🟢 Resolved" size="small" variant="outlined" sx={{ fontWeight: 700, borderColor: '#10B981', color: '#047857' }} />
        </Stack>
      </Box>

      {geoError && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: 2.5 }} onClose={() => setGeoError(null)}>
          {geoError}
        </Alert>
      )}

      {/* Control Bar */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Ticket # or Category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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

          {/* Status Filter */}
          <Grid item xs={6} sm={4}>
            <Stack direction="row" spacing={1}>
              {['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
                <Chip
                  key={st}
                  label={st.replace(/_/g, ' ')}
                  clickable
                  color={filterStatus === st ? 'primary' : 'default'}
                  onClick={() => setFilterStatus(st)}
                  sx={{ fontWeight: 700, fontSize: '0.78rem' }}
                />
              ))}
            </Stack>
          </Grid>

          {/* Locate Me Button */}
          <Grid item xs={6} sm={4} sx={{ textAlign: 'right' }}>
            <Button
              variant="contained"
              startIcon={<Navigation size={16} />}
              onClick={handleLocateMe}
              sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#2563EB' }}
            >
              {t('locateMe')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Map Box (Explicit Height Guarantees Map Always Renders!) */}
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
          position: 'relative',
        }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress />
          </Box>
        ) : (
          <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%', minHeight: '520px' }}>
            <RecenterMap center={mapCenter} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredComplaints.length > 0 ? (
              filteredComplaints.map((c) => {
                const lat = c.location?.latitude || 17.38504 + (Math.random() - 0.5) * 0.04;
                const lng = c.location?.longitude || 78.48667 + (Math.random() - 0.5) * 0.04;

                return (
                  <Marker key={c.id} position={[lat, lng]} icon={getMarkerIcon(c.status)}>
                    <Popup>
                      <Box sx={{ p: 0.5, minWidth: 200 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#2563EB' }}>
                          {c.ticketNumber}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: '#1E293B' }}>
                          {(c.category || 'Civic Issue').replace(/_/g, ' ')}
                        </Typography>
                        <Stack spacing={0.4} sx={{ mb: 1.5 }}>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            <strong>Priority:</strong> {c.severity || 'MEDIUM'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            <strong>Status:</strong> {c.status || 'SUBMITTED'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            <strong>Date:</strong> {new Date(c.createdAt).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            <strong>Officer:</strong> {c.assignedOfficerName || 'Ward Officer'}
                          </Typography>
                        </Stack>

                        <Button
                          size="small"
                          fullWidth
                          variant="contained"
                          onClick={() => navigate(`/citizen/complaints/${c.id}`)}
                          sx={{ fontSize: '0.75rem', textTransform: 'none', borderRadius: 2, bgcolor: '#2563EB' }}
                        >
                          View Details
                        </Button>
                      </Box>
                    </Popup>
                  </Marker>
                );
              })
            ) : (
              <Box
                sx={{
                  position: 'absolute',
                  top: 20,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 1000,
                }}
              >
                <Paper sx={{ px: 3, py: 1.5, borderRadius: 3, bgcolor: '#FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#64748B' }}>
                    {t('noComplaintsAvail')}
                  </Typography>
                </Paper>
              </Box>
            )}
          </MapContainer>
        )}
      </Paper>
    </Container>
  );
};
