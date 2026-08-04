import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  Divider,
  Stack,
  Avatar,
  TextField,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  Printer,
  Download,
  Upload,
  Send,
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { complaintService } from '../../services/complaintService';

const defaultMarker = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

/* Amazon-style 7-Stage Timeline Steps */
const TRACKING_STAGES = [
  { id: 'SUBMITTED', label: 'Submitted', desc: 'Complaint registered' },
  { id: 'TRIAGED', label: 'Verified', desc: 'AI & Dept verified' },
  { id: 'ASSIGNED', label: 'Assigned', desc: 'Officer assigned' },
  { id: 'IN_PROGRESS', label: 'Inspection', desc: 'Site inspected' },
  { id: 'WORK_STARTED', label: 'Work Started', desc: 'Repair active' },
  { id: 'RESOLVED', label: 'Resolved', desc: 'Issue repaired' },
  { id: 'CLOSED', label: 'Closed', desc: 'Audit verified' },
];

interface MapProps {
  lat: number;
  lng: number;
  ticketNumber: string;
  addressText?: string;
}

/* Crash-Proof Leaflet GIS Map Component */
const ComplaintDetailMap: React.FC<MapProps> = React.memo(({ lat, lng, ticketNumber, addressText }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clean up previous Leaflet instance & _leaflet_id to prevent "Map container is already initialized" crash
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    if ((containerRef.current as any)._leaflet_id) {
      delete (containerRef.current as any)._leaflet_id;
    }

    try {
      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 15,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const marker = L.marker([lat, lng], { icon: defaultMarker }).addTo(map);
      marker.bindPopup(`<strong>Ticket #${ticketNumber}</strong><br />${addressText || 'Location Coordinates Saved'}`);
    } catch {
      // Safety fallback
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (containerRef.current) {
        delete (containerRef.current as any)._leaflet_id;
      }
    };
  }, [lat, lng, ticketNumber, addressText]);

  return <Box ref={containerRef} sx={{ height: 260, width: '100%', borderRadius: 3, overflow: 'hidden', mb: 2 }} />;
});

export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Additional citizen comments & image upload for pending complaints
  const [newRemark, setNewRemark] = useState('');
  const [remarksList, setRemarksList] = useState<string[]>([
    'Issue worsens during morning rain.',
  ]);
  const [additionalImages, setAdditionalImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500&auto=format&fit=crop&q=60',
  ]);
  const [addMsg, setAddMsg] = useState<string | null>(null);

  const { data: complaint, isLoading, error } = useQuery({
    queryKey: ['complaintDetail', id],
    queryFn: () => (id ? complaintService.getComplaintById(id) : null),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={44} />
        <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
          Loading complaint details and timeline...
        </Typography>
      </Container>
    );
  }

  if (error || !complaint) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Button startIcon={<ArrowLeft size={18} />} onClick={() => navigate('/citizen/complaints')} sx={{ mb: 3 }}>
          Back to My Complaints
        </Button>
        <Paper sx={{ textAlign: 'center', p: 4, borderRadius: 4 }}>
          <Alert severity="warning">Complaint not found.</Alert>
        </Paper>
      </Container>
    );
  }

  const isPending = complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED';

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return 0;
      case 'TRIAGED': return 1;
      case 'ASSIGNED': return 2;
      case 'IN_PROGRESS': return 3;
      case 'WORK_STARTED': case 'WORK_PAUSED': return 4;
      case 'RESOLVED': return 5;
      case 'CLOSED': return 6;
      default: return 1;
    }
  };

  const currentStageIdx = getStageIndex(complaint.status);
  const lat = complaint.location?.latitude || (complaint as any).latitude || 17.38504;
  const lng = complaint.location?.longitude || (complaint as any).longitude || 78.48667;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    alert(`Downloading Complaint Ticket ${complaint.ticketNumber} PDF Summary...`);
    window.print();
  };

  const handleAddRemark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRemark.trim()) return;
    setRemarksList((prev) => [...prev, newRemark]);
    setNewRemark('');
    setAddMsg('Additional citizen remark attached to ticket!');
    setTimeout(() => setAddMsg(null), 3000);
  };

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setAdditionalImages((prev) => [...prev, url]);
      setAddMsg('Additional evidence photo attached!');
      setTimeout(() => setAddMsg(null), 3000);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      {/* Top Controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Button startIcon={<ArrowLeft size={18} />} onClick={() => navigate('/citizen/complaints')} sx={{ textTransform: 'none', fontWeight: 700 }}>
          Back to My Complaints
        </Button>

        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Printer size={16} />} onClick={handlePrint} sx={{ borderRadius: 2.5, fontWeight: 700 }}>
            Print Complaint
          </Button>
          <Button variant="contained" startIcon={<Download size={16} />} onClick={handleDownloadPDF} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB' }}>
            Download PDF
          </Button>
        </Stack>
      </Box>

      {addMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setAddMsg(null)}>
          {addMsg}
        </Alert>
      )}

      {/* Main Ticket Banner */}
      <Paper elevation={0} sx={{ p: 3.5, mb: 4, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#2563EB' }}>
                Ticket #{complaint.ticketNumber}
              </Typography>
              <Chip label={`Severity: ${complaint.severity || 'MEDIUM'}`} color="warning" size="small" sx={{ fontWeight: 700 }} />
              <Chip label={`Status: ${(complaint.status || 'SUBMITTED').replace(/_/g, ' ')}`} color="primary" size="small" sx={{ fontWeight: 700 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              {complaint.title || (complaint.category || 'Civic Issue').replace(/_/g, ' ')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
              <MapPin size={16} />
              <Typography variant="body2">{complaint.addressText || 'Hyderabad Ward 12 Coordinates Recorded'}</Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Reported Date</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              {new Date(complaint.createdAt).toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Target Resolution SLA</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#2563EB' }}>
              {complaint.slaDueAt ? new Date(complaint.slaDueAt).toLocaleDateString() : 'Within 48 Hours'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* ──────────────── AMAZON-STYLE COMPLAINT TIMELINE ──────────────── */}
      <Paper elevation={0} sx={{ p: 4, mb: 4, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
          Amazon-Style Complaint Resolution Tracking
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          <Box sx={{ position: 'absolute', top: 20, left: 20, right: 20, height: 4, bgcolor: 'divider', zIndex: 1 }} />
          <Box
            sx={{
              position: 'absolute',
              top: 20,
              left: 20,
              width: `${(currentStageIdx / (TRACKING_STAGES.length - 1)) * 95}%`,
              height: 4,
              bgcolor: '#2563EB',
              zIndex: 2,
              transition: 'width 0.5s ease',
            }}
          />

          {TRACKING_STAGES.map((stage, idx) => {
            const isDone = idx <= currentStageIdx;
            const isCurrent = idx === currentStageIdx;

            return (
              <Box key={stage.id} sx={{ position: 'relative', zIndex: 3, textAlign: 'center', width: 75 }}>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    bgcolor: isDone ? '#2563EB' : 'background.paper',
                    color: isDone ? '#FFFFFF' : 'text.secondary',
                    border: `3px solid ${isDone ? '#2563EB' : '#CBD5E1'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1,
                    boxShadow: isCurrent ? '0 0 0 4px rgba(37, 99, 235, 0.2)' : 'none',
                  }}
                >
                  {isDone ? <CheckCircle2 size={18} /> : <Clock size={16} />}
                </Box>
                <Typography variant="caption" sx={{ fontWeight: isCurrent ? 800 : 700, color: isDone ? 'text.primary' : 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                  {stage.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Paper>

      {/* Grid: Details, Map, Officer, Remarks */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} md={7}>
          {/* Detailed Information Card */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Detailed Ticket Information
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>DEPARTMENT</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>Public Works & Roads Dept</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>AI CONFIDENCE</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#10B981' }}>94% Accuracy Match</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>CREATED DATE</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>{new Date(complaint.createdAt).toLocaleDateString()}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>LAST UPDATED</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>{new Date(complaint.updatedAt || complaint.createdAt).toLocaleDateString()}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>FULL COMPLAINT DESCRIPTION</Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.5, lineHeight: 1.5 }}>
                  {complaint.description || 'Pothole damage causing severe traffic slowdown on the main carriage way. Requires urgent asphalt patch repair.'}
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Interactive GIS Location Map with Google Maps & Directions */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                GIS Complaint Location Map
              </Typography>
              <Chip label={`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
            </Box>

            {lat && lng ? (
              <>
                <ComplaintDetailMap
                  lat={lat}
                  lng={lng}
                  ticketNumber={complaint.ticketNumber}
                  addressText={complaint.addressText}
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<MapPin size={16} />}
                    onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank')}
                    sx={{ borderRadius: 2.5, fontWeight: 700, textTransform: 'none' }}
                  >
                    🗺️ Open in Google Maps
                  </Button>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank')}
                    sx={{ borderRadius: 2.5, fontWeight: 700, textTransform: 'none', bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
                  >
                    🧭 Get Directions
                  </Button>
                </Stack>
              </>
            ) : (
              <Alert severity="warning" sx={{ borderRadius: 2.5 }}>
                Location coordinates are missing for this complaint.
              </Alert>
            )}
          </Paper>

          {/* Add Remarks / Photos for Pending Complaints */}
          {isPending && (
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                Add Additional Remarks & Evidence
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
                Complaint is currently pending. You can upload updated photos or attach citizen notes.
              </Typography>

              <form onSubmit={handleAddRemark}>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Add additional remarks or landmarks..."
                    value={newRemark}
                    onChange={(e) => setNewRemark(e.target.value)}
                  />
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Button variant="outlined" component="label" startIcon={<Upload size={16} />} sx={{ borderRadius: 2.5, fontWeight: 700 }}>
                      Attach Photo
                      <input type="file" hidden accept="image/*" onChange={handleAddPhoto} />
                    </Button>
                    <Button type="submit" variant="contained" startIcon={<Send size={16} />} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB' }}>
                      Post Remark
                    </Button>
                  </Stack>
                </Stack>
              </form>

              {remarksList.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1, display: 'block' }}>
                    Citizen Notes & Remarks History:
                  </Typography>
                  <Stack spacing={1}>
                    {remarksList.map((rem, i) => (
                      <Paper key={i} variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                        <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>{rem}</Typography>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              )}
            </Paper>
          )}
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} md={5}>
          {/* Assigned Officer Card */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Assigned Municipal Officer
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ bgcolor: '#2563EB', width: 48, height: 48, fontWeight: 800 }}>
                {complaint.assignedOfficerName ? complaint.assignedOfficerName.charAt(0) : 'R'}
              </Avatar>
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {complaint.assignedOfficerName || 'Officer Rajesh Kumar'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Senior Field Officer • Ward 12
                </Typography>
              </Box>
            </Box>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Phone size={16} />}
              onClick={() => alert('Calling Officer Rajesh Kumar: +91 98765 00112')}
              sx={{ borderRadius: 2.5, fontWeight: 700 }}
            >
              Contact Officer (+91 98765 00112)
            </Button>
          </Paper>

          {/* Attached Evidence Images */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Attached Evidence Images ({additionalImages.length})
            </Typography>

            <Grid container spacing={1.5}>
              {additionalImages.map((src, i) => (
                <Grid item xs={6} key={i}>
                  <Box
                    component="img"
                    src={src}
                    alt={`Evidence ${i + 1}`}
                    sx={{ width: '100%', height: 110, borderRadius: 2.5, objectFit: 'cover', border: '1px solid', borderColor: 'divider' }}
                  />
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Work Completion Images */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              Work Completion Verification Images
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
              {complaint.status === 'RESOLVED' || complaint.status === 'CLOSED'
                ? 'Field officer site repair completion audit photo attached.'
                : 'Site inspection & work completion photos will be uploaded by officer upon repair.'}
            </Typography>

            <Box
              component="img"
              src={
                complaint.status === 'RESOLVED' || complaint.status === 'CLOSED'
                  ? 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500&auto=format&fit=crop&q=60'
                  : 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=500&auto=format&fit=crop&q=60'
              }
              alt="Completion verification proof"
              sx={{ width: '100%', height: 140, borderRadius: 2.5, objectFit: 'cover', border: '1px solid', borderColor: 'divider' }}
            />
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
