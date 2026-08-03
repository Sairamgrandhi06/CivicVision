import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box } from '@mui/material';

const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface LocationPickerMapProps {
  onLocationSelect: (lat: number, lng: number) => void;
  lat?: number;
  lng?: number;
}

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  onLocationSelect,
  lat = 17.38504,
  lng = 78.48667,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current).setView([lat, lng], 14);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const marker = L.marker([lat, lng], { icon: customIcon, draggable: true }).addTo(map);
    markerRef.current = marker;

    // Handle map click
    map.on('click', (e: L.LeafletMouseEvent) => {
      const newLat = e.latlng.lat;
      const newLng = e.latlng.lng;
      marker.setLatLng([newLat, newLng]);
      map.panTo([newLat, newLng]);
      onLocationSelect(newLat, newLng);
    });

    // Handle marker drag
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      map.panTo(position);
      onLocationSelect(position.lat, position.lng);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync marker position when props lat/lng change (e.g., from geocoding or GPS button)
  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (Math.abs(currentPos.lat - lat) > 0.0001 || Math.abs(currentPos.lng - lng) > 0.0001) {
        markerRef.current.setLatLng([lat, lng]);
        mapRef.current.setView([lat, lng], 14);
      }
    }
  }, [lat, lng]);

  return (
    <Box
      ref={containerRef}
      sx={{ height: 350, width: '100%', borderRadius: 3, overflow: 'hidden', border: '1px solid #CBD5E1' }}
    />
  );
};
