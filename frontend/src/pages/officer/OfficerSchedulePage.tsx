import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Stack,
  Divider,
  LinearProgress,
} from '@mui/material';
import { Clock, Calendar, CheckCircle2, MapPin, Play, User, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OfficerSchedulePage: React.FC = () => {
  const navigate = useNavigate();

  const scheduleSlots = [
    {
      time: '09:00 AM - 10:30 AM',
      ticketNumber: 'TK-B4855877',
      category: 'Pothole Patching',
      location: 'Road No 5, Jubilee Hills',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      citizen: 'Sairam Grandhi',
    },
    {
      time: '11:00 AM - 12:30 PM',
      ticketNumber: 'TK-G9921021',
      category: 'Garbage Dump Clearance',
      location: 'Metro Pillar 18, Madhapur',
      status: 'ASSIGNED',
      priority: 'HIGH',
      citizen: 'Priya Sharma',
    },
    {
      time: '02:00 PM - 03:30 PM',
      ticketNumber: 'TK-W3321104',
      category: 'Pipeline Leakage Inspection',
      location: 'Begumpet Green Park Area',
      status: 'IN_PROGRESS',
      priority: 'CRITICAL',
      citizen: 'Anil Reddy',
    },
    {
      time: '04:00 PM - 05:00 PM',
      ticketNumber: 'TK-L7741289',
      category: 'Streetlight Pole Audit',
      location: 'Kavuri Hills Phase 2',
      status: 'SUBMITTED',
      priority: 'MEDIUM',
      citizen: 'Vikram Mehta',
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Daily Field Schedule & Work Planner
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Time-slotted itinerary for inspections, site repairs, and citizen verifications.
          </Typography>
        </Box>
        <Chip label="Today: 4 Planned Visits" color="primary" sx={{ fontWeight: 800, py: 2, px: 1, borderRadius: 3 }} />
      </Box>

      {/* Progress Card */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
              Today's Dispatch Execution Status
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              1 of 4 inspections completed. On track to fulfill 100% Ward 12 SLA target by 05:00 PM.
            </Typography>
            <LinearProgress variant="determinate" value={35} sx={{ height: 10, borderRadius: 5, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: '#2563EB' } }} />
          </Grid>
          <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
            <Typography variant="h3" sx={{ fontWeight: 800, color: '#2563EB' }}>
              35%
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>DAILY GOAL COMPLETED</Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Time-Slotted Work Itinerary */}
      <Stack spacing={2.5}>
        {scheduleSlots.map((slot, idx) => (
          <Card key={idx} variant="outlined" sx={{ borderRadius: 3.5 }}>
            <CardContent sx={{ p: 3 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#2563EB', mb: 0.5 }}>
                    <Clock size={18} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{slot.time}</Typography>
                  </Box>
                  <Chip
                    label={slot.priority}
                    size="small"
                    color={slot.priority === 'CRITICAL' ? 'error' : slot.priority === 'HIGH' ? 'warning' : 'info'}
                    sx={{ fontWeight: 700 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                    {slot.category} ({slot.ticketNumber})
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', mb: 0.5 }}>
                    <MapPin size={16} />
                    <Typography variant="body2">{slot.location}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <User size={16} />
                    <Typography variant="caption">Citizen: {slot.citizen}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={3} sx={{ textAlign: { sm: 'right' } }}>
                  <Button
                    variant="contained"
                    startIcon={<Play size={16} />}
                    onClick={() => navigate('/officer/assignments')}
                    sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', textTransform: 'none' }}
                  >
                    Start Inspection
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
};
