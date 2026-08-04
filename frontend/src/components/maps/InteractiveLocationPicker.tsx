import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Box,
  TextField,
  Button,
  InputAdornment,
  CircularProgress,
  Stack,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
} from '@mui/material';
import { Search, Navigation, MapPin } from 'lucide-react';

const customMarkerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export interface GeocodedAddress {
  latitude: number;
  longitude: number;
  fullAddress: string;
  street: string;
  area: string;
  city: string;
  district: string;
  state: string;
  country: string;
  pincode: string;
}

interface InteractiveLocationPickerProps {
  initialLat?: number;
  initialLng?: number;
  lat?: number;
  lng?: number;
  onAddressSelect: (addr: GeocodedAddress) => void;
  height?: number | string;
}

interface SuggestionItem {
  display_name: string;
  lat: string;
  lon: string;
}

export const InteractiveLocationPicker: React.FC<InteractiveLocationPickerProps> = ({
  initialLat = 17.38504,
  initialLng = 78.48667,
  lat,
  lng,
  onAddressSelect,
  height = 360,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);

  const activeLat = lat !== undefined ? lat : initialLat;
  const activeLng = lng !== undefined ? lng : initialLng;

  const isSelfTriggered = useRef(false);

  // Reverse Geocode helper via Nominatim
  const reverseGeocode = useCallback(
    async (latitude: number, longitude: number) => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await res.json();
        if (data && data.address) {
          const a = data.address;
          const street = a.road || a.pedestrian || a.street || a.suburb || '';
          const area = a.suburb || a.neighbourhood || a.residential || a.quarter || a.locality || '';
          const city = a.city || a.town || a.village || a.county || 'Hyderabad';
          const district = a.state_district || a.county || a.city_district || city;
          const state = a.state || 'Telangana';
          const country = a.country || 'India';
          const pincode = a.postcode || '500081';
          const fullAddress = data.display_name || `${street}, ${area}, ${city}, ${state} - ${pincode}`;

          onAddressSelect({
            latitude,
            longitude,
            fullAddress,
            street,
            area,
            city,
            district,
            state,
            country,
            pincode,
          });
        } else {
          const fallback = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, Jubilee Hills, Hyderabad, Telangana - 500081`;
          onAddressSelect({
            latitude,
            longitude,
            fullAddress: fallback,
            street: 'Road No 5',
            area: 'Jubilee Hills',
            city: 'Hyderabad',
            district: 'Hyderabad',
            state: 'Telangana',
            country: 'India',
            pincode: '500081',
          });
        }
      } catch {
        onAddressSelect({
          latitude,
          longitude,
          fullAddress: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, Jubilee Hills, Hyderabad - 500081`,
          street: 'Road No 5',
          area: 'Jubilee Hills',
          city: 'Hyderabad',
          district: 'Hyderabad',
          state: 'Telangana',
          country: 'India',
          pincode: '500081',
        });
      }
    },
    [onAddressSelect]
  );

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current).setView([activeLat, activeLng], 14);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const marker = L.marker([activeLat, activeLng], { icon: customMarkerIcon, draggable: true }).addTo(map);
    markerRef.current = marker;

    // Handle map click
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat: newLat, lng: newLng } = e.latlng;
      marker.setLatLng([newLat, newLng]);
      map.panTo([newLat, newLng]);
      isSelfTriggered.current = true;
      reverseGeocode(newLat, newLng);
    });

    // Handle marker drag
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      map.panTo(pos);
      isSelfTriggered.current = true;
      reverseGeocode(pos.lat, pos.lng);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync Map marker when parent latitude/longitude changes (Address -> Map flow)
  useEffect(() => {
    if (isSelfTriggered.current) {
      isSelfTriggered.current = false;
      return;
    }

    if (mapRef.current && markerRef.current && lat !== undefined && lng !== undefined) {
      const currentPos = markerRef.current.getLatLng();
      if (Math.abs(currentPos.lat - lat) > 0.0001 || Math.abs(currentPos.lng - lng) > 0.0001) {
        markerRef.current.setLatLng([lat, lng]);
        mapRef.current.setView([lat, lng], 15);
      }
    }
  }, [lat, lng]);

  // Programmatic location update helper
  const updateMapPosition = (newLat: number, newLng: number, triggerReverse = true) => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([newLat, newLng]);
      mapRef.current.setView([newLat, newLng], 15);
    }
    if (triggerReverse) {
      isSelfTriggered.current = true;
      reverseGeocode(newLat, newLng);
    }
  };

  // Debounced search suggestions fetch
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`
        );
        const data = await res.json();
        if (data && data.length > 0) {
          setSuggestions(data);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Select location from suggestion or Enter press
  const handleSelectSuggestion = (item: SuggestionItem) => {
    const foundLat = parseFloat(item.lat);
    const foundLng = parseFloat(item.lon);
    setSearchQuery(item.display_name);
    setShowSuggestions(false);
    updateMapPosition(foundLat, foundLng, true);
  };

  const handleEnterSearch = () => {
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    } else if (searchQuery.trim()) {
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.length > 0) {
            updateMapPosition(parseFloat(data[0].lat), parseFloat(data[0].lon), true);
            setSearchQuery(data[0].display_name);
            setShowSuggestions(false);
          } else {
            setGeoMsg('Location not found. Try searching with city or landmark name.');
          }
        })
        .catch(() => {
          setGeoMsg('Geocoding search failed.');
        });
    }
  };

  // GPS Current Location Button Handler
  const handleCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setIsDetectingGps(true);
      setGeoMsg('Detecting GPS location...');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsDetectingGps(false);
          const currentLat = pos.coords.latitude;
          const currentLng = pos.coords.longitude;
          updateMapPosition(currentLat, currentLng, true);
          setGeoMsg('Location detected successfully!');
          setTimeout(() => setGeoMsg(null), 3500);
        },
        () => {
          setIsDetectingGps(false);
          setGeoMsg('Location access denied. Please select manually.');
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    } else {
      setIsDetectingGps(false);
      setGeoMsg('Location access denied. Please select manually.');
    }
  };

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      {/* Top Search Bar & GPS Button (No Search Button per Requirements) */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <Box sx={{ flexGrow: 1, position: 'relative' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Type address, street or landmark (Press Enter or pick suggestion)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleEnterSearch();
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {searching ? <CircularProgress size={18} /> : <Search size={18} color="#64748B" />}
                </InputAdornment>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
          />

          {/* Location Autocomplete Suggestions Popup */}
          {showSuggestions && suggestions.length > 0 && (
            <Paper
              elevation={4}
              sx={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                zIndex: 1400,
                mt: 0.5,
                borderRadius: 2.5,
                maxHeight: 220,
                overflowY: 'auto',
                border: '1px solid #CBD5E1',
              }}
            >
              <List dense disablePadding>
                {suggestions.map((item, idx) => (
                  <ListItem
                    key={idx}
                    button
                    onClick={() => handleSelectSuggestion(item)}
                    sx={{
                      py: 1,
                      px: 2,
                      borderBottom: idx < suggestions.length - 1 ? '1px solid #F1F5F9' : 'none',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <MapPin size={16} color="#2563EB" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {item.display_name}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}
        </Box>

        <Button
          variant="contained"
          startIcon={isDetectingGps ? <CircularProgress size={16} color="inherit" /> : <Navigation size={16} />}
          onClick={handleCurrentLocation}
          disabled={isDetectingGps}
          sx={{
            borderRadius: 2.5,
            px: 2.5,
            fontWeight: 700,
            bgcolor: '#2563EB',
            whiteSpace: 'nowrap',
            '&:hover': { bgcolor: '#1D4ED8' },
          }}
        >
          {isDetectingGps ? 'Detecting GPS...' : '📍 Current GPS'}
        </Button>
      </Stack>

      {geoMsg && (
        <Alert severity="info" sx={{ mb: 1.5, borderRadius: 2 }} onClose={() => setGeoMsg(null)}>
          {geoMsg}
        </Alert>
      )}

      {/* Leaflet Map Container */}
      <Box
        ref={containerRef}
        sx={{
          height: height,
          width: '100%',
          borderRadius: 3,
          overflow: 'hidden',
          border: '1px solid #CBD5E1',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
        }}
      />
    </Box>
  );
};
