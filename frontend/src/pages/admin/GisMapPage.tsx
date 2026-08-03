import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Container, Typography, Grid, Card, CardContent, Box, CircularProgress, Alert, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import { MapPin, Flame } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { analyticsService } from '../../services/analyticsService';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CATEGORY_COLORS: Record<string, string> = {
  POTHOLE: '#ef4444',
  GARBAGE_ACCUMULATION: '#f59e0b',
  BROKEN_STREETLIGHT: '#8b5cf6',
  WATER_LEAKAGE: '#06b6d4',
  OPEN_DRAIN: '#10b981',
};

const SEVERITY_RADIUS: Record<string, number> = {
  CRITICAL: 14,
  HIGH: 11,
  MEDIUM: 8,
  LOW: 5,
};

const CATEGORIES = ['ALL', 'POTHOLE', 'GARBAGE_ACCUMULATION', 'BROKEN_STREETLIGHT', 'WATER_LEAKAGE', 'OPEN_DRAIN'];

export const GisMapPage: React.FC = () => {
  const [category, setCategory] = useState('ALL');

  const { data: gisData, isLoading: gisLoading, isError: gisError } = useQuery({
    queryKey: ['gisData', category],
    queryFn: () => analyticsService.getGisData(category === 'ALL' ? undefined : category),
  });

  const { data: hotspots } = useQuery({
    queryKey: ['hotspots'],
    queryFn: analyticsService.getHotspots,
  });

  // Default center: Bangalore, India
  const defaultCenter: [number, number] = [12.9716, 77.5946];
  const pins = gisData?.pins || [];
  const center: [number, number] = pins.length > 0
    ? [pins[0].latitude, pins[0].longitude]
    : defaultCenter;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <div>
          <Typography variant="h1" color="primary"><MapPin size={28} style={{ marginRight: 8 }} />GIS Complaint Map</Typography>
          <Typography variant="body1" color="text.secondary">
            Live complaint locations, heatmap hotspots & ward boundaries
          </Typography>
        </div>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Category</InputLabel>
          <Select
            value={category}
            label="Filter by Category"
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map(cat => (
              <MenuItem key={cat} value={cat}>{cat.replace(/_/g, ' ')}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Stats Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: '#6366f1', color: 'white', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption">Total Map Pins</Typography>
              <Typography variant="h2">{gisData?.totalPins || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: '#ef4444', color: 'white', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption"><Flame size={14} /> Hotspots</Typography>
              <Typography variant="h2">{hotspots?.length || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>Category Legend</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
                  <Chip
                    key={cat}
                    label={cat.replace(/_/g, ' ')}
                    size="small"
                    sx={{ bgcolor: color, color: 'white', fontSize: '0.7rem' }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Map */}
      {gisLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}><CircularProgress /></Box>
      ) : gisError ? (
        <Alert severity="error">Failed to load GIS data.</Alert>
      ) : (
        <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ height: 550 }}>
            <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Complaint Pins */}
              {pins.map(pin => (
                <CircleMarker
                  key={pin.id}
                  center={[pin.latitude, pin.longitude]}
                  radius={SEVERITY_RADIUS[pin.severity] || 8}
                  pathOptions={{
                    color: CATEGORY_COLORS[pin.category] || '#6366f1',
                    fillColor: CATEGORY_COLORS[pin.category] || '#6366f1',
                    fillOpacity: 0.7,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <strong>{pin.ticketNumber}</strong><br />
                    Category: {pin.category.replace(/_/g, ' ')}<br />
                    Severity: {pin.severity}<br />
                    Status: {pin.status.replace(/_/g, ' ')}<br />
                    {pin.addressText && <>Address: {pin.addressText}<br /></>}
                    Date: {new Date(pin.createdAt).toLocaleDateString()}
                  </Popup>
                </CircleMarker>
              ))}

              {/* Hotspot Heatmap Circles */}
              {hotspots && hotspots.map((hs, idx) => (
                <CircleMarker
                  key={`hs-${idx}`}
                  center={[hs.latitude, hs.longitude]}
                  radius={Math.min(hs.intensity * 8, 40)}
                  pathOptions={{
                    color: '#ef4444',
                    fillColor: '#ef4444',
                    fillOpacity: 0.2,
                    weight: 1,
                    dashArray: '4',
                  }}
                >
                  <Popup>
                    <strong>Hotspot</strong><br />
                    Complaints: {hs.intensity}<br />
                    Lat: {hs.latitude}, Lng: {hs.longitude}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </Box>
        </Card>
      )}
    </Container>
  );
};
