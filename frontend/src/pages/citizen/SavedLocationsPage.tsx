import React, { useState } from 'react';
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
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Alert,
} from '@mui/material';
import { MapPin, Plus, Trash2, Edit, Home, Briefcase, Star, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SavedLoc {
  id: string;
  name: string;
  address: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  pincode: string;
}

export const SavedLocationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [locations, setLocations] = useState<SavedLoc[]>([
    {
      id: 'loc1',
      name: 'My Residence',
      address: 'Flat 402, Green Valley Apts, Road No 5, Jubilee Hills',
      type: 'HOME',
      pincode: '500033',
    },
    {
      id: 'loc2',
      name: 'Office Complex',
      address: 'Cyber Towers, Hitech City, Madhapur',
      type: 'WORK',
      pincode: '500081',
    },
  ]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locPincode, setLocPincode] = useState('');
  const [locType, setLocType] = useState<'HOME' | 'WORK' | 'OTHER'>('OTHER');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName || !locAddress) return;

    const newLoc: SavedLoc = {
      id: 'loc_' + Date.now(),
      name: locName,
      address: locAddress,
      pincode: locPincode || '500081',
      type: locType,
    };

    setLocations((prev) => [...prev, newLoc]);
    setDialogOpen(false);
    setLocName('');
    setLocAddress('');
    setLocPincode('');
    setSuccessMsg('New saved location added successfully!');
  };

  const handleDelete = (id: string) => {
    setLocations((prev) => prev.filter((l) => l.id !== id));
    setSuccessMsg('Location removed from saved list.');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B' }}>
            Saved Locations
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Store your home, workplace, or frequent spots for quick civic complaint filing.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setDialogOpen(true)}
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#2563EB' }}
        >
          Add New Location
        </Button>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      <Grid container spacing={3}>
        {locations.map((loc) => (
          <Grid item xs={12} sm={6} md={4} key={loc.id}>
            <Card variant="outlined" sx={{ borderRadius: 3.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {loc.type === 'HOME' ? (
                      <Home size={20} color="#2563EB" />
                    ) : loc.type === 'WORK' ? (
                      <Briefcase size={20} color="#2563EB" />
                    ) : (
                      <Star size={20} color="#2563EB" />
                    )}
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
                      {loc.name}
                    </Typography>
                  </Box>

                  <IconButton size="small" onClick={() => handleDelete(loc.id)} sx={{ color: '#94A3B8', '&:hover': { color: '#DC2626' } }}>
                    <Trash2 size={18} />
                  </IconButton>
                </Box>

                <Typography variant="body2" sx={{ color: '#475569', mb: 2, lineHeight: 1.5 }}>
                  {loc.address}
                </Typography>

                <Chip label={`Pincode: ${loc.pincode}`} size="small" sx={{ mb: 2, fontWeight: 700, bgcolor: '#F1F5F9' }} />

                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<MapPin size={16} />}
                  onClick={() => navigate(`/citizen/report-issue?address=${encodeURIComponent(loc.address)}`)}
                  sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
                >
                  File Complaint Here
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Location Modal */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
        <form onSubmit={handleAddLocation}>
          <DialogTitle sx={{ fontWeight: 800, color: '#1E293B' }}>Add Saved Location</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField fullWidth label="Location Nickname (e.g. Home, Work)" value={locName} onChange={(e) => setLocName(e.target.value)} required />
              <TextField fullWidth label="Full Address" value={locAddress} onChange={(e) => setLocAddress(e.target.value)} multiline rows={3} required />
              <TextField fullWidth label="Pincode" value={locPincode} onChange={(e) => setLocPincode(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setDialogOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ textTransform: 'none', borderRadius: 2.5, bgcolor: '#2563EB' }}>
              Save Location
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};
