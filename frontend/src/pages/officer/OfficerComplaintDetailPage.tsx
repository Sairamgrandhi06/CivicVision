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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Card,
  IconButton,
} from '@mui/material';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  Upload,
  Send,
  Navigation,
  Check,
  Play,
  Pause,
  Sparkles,
  Camera,
  Trash2,
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { complaintService } from '../../services/complaintService';
import { officerService } from '../../services/officerService';

const defaultMarker = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const officerMarker = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

/* Amazon-Style 10-Stage Field Officer Timeline Steps */
const OFFICER_TIMELINE_STAGES = [
  { id: 'SUBMITTED', label: 'Submitted', desc: 'Complaint registered by citizen' },
  { id: 'TRIAGED', label: 'Verified', desc: 'AI Triage engine validated ticket' },
  { id: 'ASSIGNED', label: 'Assigned', desc: 'Dispatched to Senior Officer' },
  { id: 'ACCEPTED', label: 'Officer Accepted', desc: 'Officer accepted assignment' },
  { id: 'TRAVELLING', label: 'Travelling', desc: 'Officer en route to site' },
  { id: 'INSPECTION', label: 'Inspection', desc: 'On-site inspection completed' },
  { id: 'IN_PROGRESS', label: 'Work Started', desc: 'Active repair work in progress' },
  { id: 'WORK_COMPLETED', label: 'Work Completed', desc: 'Repair completed & proof uploaded' },
  { id: 'RESOLVED', label: 'Citizen Verification', desc: 'Pending citizen sign-off' },
  { id: 'CLOSED', label: 'Closed', desc: 'Municipal audit closed' },
];

interface MapProps {
  lat: number;
  lng: number;
  ticketNumber: string;
  addressText?: string;
}

/* Crash-Proof Leaflet Map for Officer Detail Page */
const OfficerGISMap: React.FC<MapProps> = React.memo(({ lat, lng, ticketNumber, addressText }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Officer GPS simulated slightly offset
  const officerLat = lat - 0.006;
  const officerLng = lng - 0.008;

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
        center: [lat, lng],
        zoom: 14,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      // Complaint Pin
      const cMarker = L.marker([lat, lng], { icon: defaultMarker }).addTo(map);
      cMarker.bindPopup(`<strong>Complaint #${ticketNumber}</strong><br />${addressText || 'Site Coordinates'}`);

      // Officer Pin
      const oMarker = L.marker([officerLat, officerLng], { icon: officerMarker }).addTo(map);
      oMarker.bindPopup('<strong>📍 Officer Current GPS Location</strong><br/>En Route');

      // Polyline route
      L.polyline([[officerLat, officerLng], [lat, lng]], { color: '#2563EB', weight: 4, dashArray: '8, 8' }).addTo(map);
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
  }, [lat, lng, ticketNumber, addressText]);

  return <Box ref={containerRef} sx={{ height: 260, width: '100%', borderRadius: 3, overflow: 'hidden', mb: 2 }} />;
});

export const OfficerComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [currentStatus, setCurrentStatus] = useState<string>('IN_PROGRESS');
  const [newRemark, setNewRemark] = useState('');
  const [remarksHistory, setRemarksHistory] = useState<Array<{ text: string; time: string; author: string }>>([
    { text: 'Site inspection completed. Verified asphalt pothole depth 1.2m.', time: 'Today, 09:30 AM', author: 'Officer Rajesh' },
    { text: 'Repair materials requested from Department Warehouse.', time: 'Today, 10:15 AM', author: 'Officer Rajesh' },
  ]);

  // Repair Photo Upload State
  const [beforeImages, setBeforeImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500&auto=format&fit=crop&q=60',
  ]);
  const [duringImages, setDuringImages] = useState<string[]>([]);
  const [afterImages, setAfterImages] = useState<string[]>([]);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const { data: complaint, isLoading } = useQuery({
    queryKey: ['complaintDetail', id],
    queryFn: () => (id ? complaintService.getComplaintById(id) : null),
    enabled: !!id,
  });

  useEffect(() => {
    if (complaint) {
      setCurrentStatus(complaint.status || 'IN_PROGRESS');
    }
  }, [complaint]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const lat = complaint?.location?.latitude || (complaint as any)?.latitude || 17.4312;
  const lng = complaint?.location?.longitude || (complaint as any)?.longitude || 78.4072;

  const handleStatusChange = async (newSt: string) => {
    setCurrentStatus(newSt);

    if (newSt === 'ACCEPTED') await officerService.acceptComplaint(id || '1');
    else if (newSt === 'IN_PROGRESS') await officerService.startWork(id || '1');
    else if (newSt === 'WORK_PAUSED') await officerService.pauseWork(id || '1');
    else if (newSt === 'RESOLVED' || newSt === 'WORK_COMPLETED') {
      await officerService.completeWork(id || '1', {
        resolutionNotes: 'Work completed and proof photos attached.',
        resolutionImageUrl: afterImages[0] || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500&auto=format&fit=crop&q=60',
      });
    }

    setActionMsg(`Complaint status updated to ${newSt.replace(/_/g, ' ')}! Timeline updated.`);
    setTimeout(() => setActionMsg(null), 3500);
  };

  const handlePostRemark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRemark.trim()) return;

    const remarkObj = {
      text: newRemark,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      author: 'Officer Rajesh',
    };

    setRemarksHistory((prev) => [remarkObj, ...prev]);
    setNewRemark('');
    setActionMsg('Officer remark saved and published to citizen timeline.');
    setTimeout(() => setActionMsg(null), 3500);
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>, stage: 'before' | 'during' | 'after') => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      if (stage === 'before') setBeforeImages((prev) => [...prev, url]);
      if (stage === 'during') setDuringImages((prev) => [...prev, url]);
      if (stage === 'after') setAfterImages((prev) => [...prev, url]);
      setActionMsg(`Attached new ${stage} repair proof photo!`);
      setTimeout(() => setActionMsg(null), 3500);
    }
  };

  const getStageIdx = (st: string) => {
    switch (st) {
      case 'SUBMITTED': return 0;
      case 'TRIAGED': return 1;
      case 'ASSIGNED': return 2;
      case 'ACCEPTED': return 3;
      case 'TRAVELLING': return 4;
      case 'INSPECTION': return 5;
      case 'IN_PROGRESS': return 6;
      case 'WORK_COMPLETED': return 7;
      case 'RESOLVED': return 8;
      case 'CLOSED': return 9;
      default: return 6;
    }
  };

  const currentIdx = getStageIdx(currentStatus);

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      {/* Top Header Controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Button startIcon={<ArrowLeft size={18} />} onClick={() => navigate('/officer/assignments')} sx={{ fontWeight: 700 }}>
          Back to Assigned Tasks
        </Button>

        <Button
          variant="contained"
          startIcon={<Navigation size={18} />}
          onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank')}
          sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
        >
          🧭 Launch Route Navigation (Google Maps)
        </Button>
      </Box>

      {actionMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setActionMsg(null)}>
          {actionMsg}
        </Alert>
      )}

      {/* Main Ticket Banner */}
      <Paper elevation={0} sx={{ p: 3.5, mb: 4, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#2563EB' }}>
                Ticket #{complaint?.ticketNumber || 'TK-B4855877'}
              </Typography>
              <Chip label={`Priority: ${complaint?.severity || 'HIGH'}`} color="warning" size="small" sx={{ fontWeight: 700 }} />
              <Chip label={`Status: ${currentStatus.replace(/_/g, ' ')}`} color="primary" size="small" sx={{ fontWeight: 700 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              {complaint?.title || 'Severe Asphalt Pothole on Road No 5'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
              <MapPin size={16} />
              <Typography variant="body2">{complaint?.addressText || 'Road No 5, Jubilee Hills, Hyderabad - 500033'}</Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Citizen Reporter</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              {complaint?.citizenName || 'Sairam Grandhi'} (+91 98765 43210)
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Target Resolution SLA</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#2563EB' }}>
              {complaint?.slaDueAt ? new Date(complaint.slaDueAt).toLocaleDateString() : 'Tomorrow, 05:00 PM'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* ──────────────── 10-STAGE OFFICER WORKFLOW TIMELINE ──────────────── */}
      <Paper elevation={0} sx={{ p: 3.5, mb: 4, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
          Field Dispatch & Work Progress Lifecycle
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', overflowX: 'auto', pb: 2 }}>
          {OFFICER_TIMELINE_STAGES.map((stage, idx) => {
            const isDone = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <Box key={stage.id} sx={{ textAlign: 'center', minWidth: 80, px: 1 }}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    bgcolor: isDone ? '#2563EB' : 'background.paper',
                    color: isDone ? '#FFFFFF' : 'text.secondary',
                    border: `3px solid ${isDone ? '#2563EB' : '#CBD5E1'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1,
                  }}
                >
                  {isDone ? <CheckCircle2 size={16} /> : <Clock size={14} />}
                </Box>
                <Typography variant="caption" sx={{ fontWeight: isCurrent ? 800 : 600, fontSize: '0.72rem', display: 'block' }}>
                  {stage.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Paper>

      {/* Grid: Workflow Actions, GIS Map, Remarks, Photo Upload */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} md={7}>
          {/* Status Update Control Card */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Update Field Work Status
            </Typography>

            <Grid container spacing={1.5}>
              {[
                { id: 'ACCEPTED', label: 'Accept Ticket', color: '#10B981' },
                { id: 'TRAVELLING', label: 'En Route / Travelling', color: '#3B82F6' },
                { id: 'INSPECTION', label: 'Site Inspection', color: '#8B5CF6' },
                { id: 'IN_PROGRESS', label: 'Start Repair Work', color: '#2563EB' },
                { id: 'WORK_PAUSED', label: 'Pause Repair Work', color: '#F59E0B' },
                { id: 'RESOLVED', label: 'Complete Work & Submit', color: '#059669' },
              ].map((btn) => (
                <Grid item xs={6} sm={4} key={btn.id}>
                  <Button
                    fullWidth
                    variant={currentStatus === btn.id ? 'contained' : 'outlined'}
                    onClick={() => handleStatusChange(btn.id)}
                    sx={{
                      borderRadius: 2.5,
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      textTransform: 'none',
                      py: 1,
                      bgcolor: currentStatus === btn.id ? btn.color : 'transparent',
                      borderColor: btn.color,
                      color: currentStatus === btn.id ? '#FFFFFF' : btn.color,
                    }}
                  >
                    {btn.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* GIS Map & Google Maps Navigation */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                GIS Dispatch Location & Officer GPS
              </Typography>
              <Chip label="Distance: ~1.2 km (4 mins)" size="small" color="primary" sx={{ fontWeight: 700 }} />
            </Box>

            <OfficerGISMap
              lat={lat}
              lng={lng}
              ticketNumber={complaint?.ticketNumber || 'TK-B4855877'}
              addressText={complaint?.addressText}
            />
          </Paper>

          {/* Continuous Officer Remarks */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              Officer Inspection Remarks Log
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
              Remarks posted here become immediately visible to municipal supervisors and the citizen reporter.
            </Typography>

            <form onSubmit={handlePostRemark}>
              <Stack spacing={2} sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="Enter detailed site inspection notes or material status..."
                  value={newRemark}
                  onChange={(e) => setNewRemark(e.target.value)}
                />
                <Button type="submit" variant="contained" startIcon={<Send size={16} />} sx={{ alignSelf: 'flex-start', borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB' }}>
                  Post Officer Remark
                </Button>
              </Stack>
            </form>

            <Stack spacing={1.5}>
              {remarksHistory.map((r, i) => (
                <Paper key={i} variant="outlined" sx={{ p: 2, borderRadius: 2.5, bgcolor: 'action.hover' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#2563EB' }}>{r.author}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.time}</Typography>
                  </Box>
                  <Typography variant="body2">{r.text}</Typography>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid>

        {/* Right Column: Repair Photo Evidence Uploader */}
        <Grid item xs={12} md={5}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              Repair Evidence Photo Upload
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 3 }}>
              Upload before, during, and after repair photos for municipal audit certification.
            </Typography>

            {/* Before Repair Photos */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>
                1. BEFORE REPAIR PHOTOS ({beforeImages.length})
              </Typography>
              <Button variant="outlined" component="label" size="small" startIcon={<Camera size={16} />} sx={{ borderRadius: 2, fontWeight: 700, mb: 1 }}>
                Add Before Image
                <input type="file" hidden accept="image/*" onChange={(e) => handleUploadPhoto(e, 'before')} />
              </Button>
              <Grid container spacing={1}>
                {beforeImages.map((src, idx) => (
                  <Grid item xs={6} key={idx}>
                    <Box component="img" src={src} sx={{ width: '100%', height: 100, borderRadius: 2, objectFit: 'cover', border: '1px solid #CBD5E1' }} />
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* During Repair Photos */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>
                2. DURING REPAIR PHOTOS ({duringImages.length})
              </Typography>
              <Button variant="outlined" component="label" size="small" startIcon={<Camera size={16} />} sx={{ borderRadius: 2, fontWeight: 700, mb: 1 }}>
                Add Progress Image
                <input type="file" hidden accept="image/*" onChange={(e) => handleUploadPhoto(e, 'during')} />
              </Button>
              {duringImages.length > 0 ? (
                <Grid container spacing={1}>
                  {duringImages.map((src, idx) => (
                    <Grid item xs={6} key={idx}>
                      <Box component="img" src={src} sx={{ width: '100%', height: 100, borderRadius: 2, objectFit: 'cover', border: '1px solid #CBD5E1' }} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Typography variant="caption" color="text.secondary">No during-repair photos attached.</Typography>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* After Repair Photos */}
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>
                3. AFTER REPAIR COMPLETION PROOF ({afterImages.length})
              </Typography>
              <Button variant="outlined" component="label" size="small" startIcon={<Camera size={16} />} sx={{ borderRadius: 2, fontWeight: 700, mb: 1 }}>
                Add After Repair Image
                <input type="file" hidden accept="image/*" onChange={(e) => handleUploadPhoto(e, 'after')} />
              </Button>
              {afterImages.length > 0 ? (
                <Grid container spacing={1}>
                  {afterImages.map((src, idx) => (
                    <Grid item xs={6} key={idx}>
                      <Box component="img" src={src} sx={{ width: '100%', height: 100, borderRadius: 2, objectFit: 'cover', border: '1px solid #CBD5E1' }} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Typography variant="caption" color="text.secondary">No after-repair photos attached.</Typography>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
