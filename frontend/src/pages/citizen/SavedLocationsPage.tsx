import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Plus, Trash2, Home, Briefcase, Star, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { InteractiveLocationPicker, GeocodedAddress } from '../../components/maps/InteractiveLocationPicker';
import { locationService, SavedLocationItem } from '../../services/locationService';

export const SavedLocationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [locations, setLocations] = useState<SavedLocationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [locName, setLocName] = useState('');
  const [selectedGeo, setSelectedGeo] = useState<GeocodedAddress | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load saved locations on mount
  const fetchLocations = async () => {
    setLoading(true);
    const data = await locationService.getSavedLocations();
    setLocations(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim()) return;

    setSubmitting(true);
    const fullAddress = selectedGeo?.fullAddress || 'Road No 5, Jubilee Hills, Hyderabad - 500081';
    const pincode = selectedGeo?.pincode || '500081';
    const latitude = selectedGeo?.latitude || 17.38504;
    const longitude = selectedGeo?.longitude || 78.48667;
    const street = selectedGeo?.street || 'Road No 5';
    const area = selectedGeo?.area || 'Jubilee Hills';
    const city = selectedGeo?.city || 'Hyderabad';
    const state = selectedGeo?.state || 'Telangana';

    const created = await locationService.createSavedLocation({
      name: locName,
      fullAddress,
      street,
      area,
      city,
      state,
      pincode,
      latitude,
      longitude,
    });

    setLocations((prev) => [created, ...prev]);
    setDialogOpen(false);
    setLocName('');
    setSelectedGeo(null);
    setSubmitting(false);
    setSuccessMsg('New location saved permanently!');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleDelete = async (id: string) => {
    await locationService.deleteSavedLocation(id);
    setLocations((prev) => prev.filter((l) => l.id !== id));
    setSuccessMsg('Location removed from saved list.');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const getLocationType = (name: string): 'HOME' | 'WORK' | 'OTHER' => {
    const lower = name.toLowerCase();
    if (lower.includes('home') || lower.includes('residence')) return 'HOME';
    if (lower.includes('work') || lower.includes('office')) return 'WORK';
    return 'OTHER';
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Saved Locations
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Store your home, workplace, or frequent spots with map geolocation for fast civic reporting.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setDialogOpen(true)}
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
        >
          Add New Location
        </Button>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {locations.map((loc) => {
            const locType = getLocationType(loc.name);
            return (
              <Grid item xs={12} sm={6} md={4} key={loc.id}>
                <Card variant="outlined" sx={{ borderRadius: 3.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {locType === 'HOME' ? (
                          <Home size={20} color="#2563EB" />
                        ) : locType === 'WORK' ? (
                          <Briefcase size={20} color="#2563EB" />
                        ) : (
                          <Star size={20} color="#2563EB" />
                        )}
                        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                          {loc.name}
                        </Typography>
                      </Box>

                      <IconButton size="small" onClick={() => handleDelete(loc.id)} sx={{ color: 'text.secondary', '&:hover': { color: '#DC2626' } }}>
                        <Trash2 size={18} />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, minHeight: 40, lineHeight: 1.4 }}>
                      {loc.fullAddress}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 1 }}>
                      <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700 }}>
                        GPS: {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/citizen/report-issue?address=${encodeURIComponent(loc.fullAddress)}`)}
                        sx={{ textTransform: 'none', borderRadius: 2, fontSize: '0.75rem', fontWeight: 700 }}
                      >
                        Report Here
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add New Location Dialog with Interactive Map */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <form onSubmit={handleAddLocation}>
          <DialogTitle sx={{ fontWeight: 800 }}>Save New Location Spot</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Location Name / Tag *"
              placeholder="e.g. Home Residence, Office Branch, Parent's House"
              value={locName}
              onChange={(e) => setLocName(e.target.value)}
              required
              sx={{ my: 2 }}
            />

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              Pin Location on Map
            </Typography>
            <InteractiveLocationPicker
              height={260}
              onAddressSelect={(geo) => setSelectedGeo(geo)}
            />

            {selectedGeo && (
              <Paper variant="outlined" sx={{ p: 1.5, mt: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block' }}>
                  SELECTED LOCATION ADDRESS:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {selectedGeo.fullAddress}
                </Typography>
              </Paper>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting || !locName.trim()} sx={{ borderRadius: 2.5, bgcolor: '#2563EB' }}>
              {submitting ? <CircularProgress size={20} color="inherit" /> : 'Save Location'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};
