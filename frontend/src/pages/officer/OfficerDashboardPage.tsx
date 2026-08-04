import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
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
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
} from '@mui/material';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Zap,
  Flame,
  Play,
  Map,
  Bell,
  Eye,
  Calendar,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { officerService, SpecializedOfficerProfile } from '../../services/officerService';
import { useLanguageContext } from '../../context/LanguageContext';
import { OfficerMapPage } from './OfficerMapPage';

export const OfficerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguageContext();

  const [activeOfficerId, setActiveOfficerId] = useState<string>(() => {
    return localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
  });

  const [activeOfficer, setActiveOfficer] = useState<SpecializedOfficerProfile | null>(null);

  useEffect(() => {
    officerService.getProfile(activeOfficerId).then((prof) => setActiveOfficer(prof));

    const handleProfileChange = (e: any) => {
      const newId = e.detail || localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
      setActiveOfficerId(newId);
      officerService.getProfile(newId).then((prof) => setActiveOfficer(prof));
    };

    window.addEventListener('officer_profile_changed', handleProfileChange);
    return () => window.removeEventListener('officer_profile_changed', handleProfileChange);
  }, [activeOfficerId]);

  // Query complaints SCOPED ONLY to the active officer's department (Requirement 7)
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['officerDashboard', activeOfficer?.departmentCode],
    queryFn: () => officerService.getDashboard(activeOfficer?.departmentCode),
    refetchInterval: 10000,
  });

  const assignments = dashboard?.assignments || [];

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greetingMorning') : hour < 18 ? t('greetingAfternoon') : t('greetingEvening');
  const currentDateFormatted = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // 5 KPI Cards in Single Row (Requirement 3)
  const kpis = [
    { title: t('offAssignedToday'), value: dashboard?.totalAssigned || 0, color: '#2563EB', icon: <ClipboardList size={22} /> },
    { title: t('offPending'), value: dashboard?.pendingCount || 0, color: '#F59E0B', icon: <Clock size={22} /> },
    { title: t('offInProgress'), value: dashboard?.inProgressCount || 0, color: '#3B82F6', icon: <Zap size={22} /> },
    { title: t('offCompletedToday'), value: dashboard?.completedCount || 0, color: '#10B981', icon: <CheckCircle2 size={22} /> },
    { title: t('offHighPriority'), value: dashboard?.highPriorityCount || 0, color: '#EF4444', icon: <Flame size={22} /> },
  ];

  return (
    <Container maxWidth="xl">
      {/* 1. TOP HEADER: Officer Badge (Requirement 8) */}
      <Paper elevation={0} sx={{ p: 3.5, mb: 3.5, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Avatar src={activeOfficer?.photoUrl} sx={{ width: 56, height: 56, bgcolor: '#2563EB', fontWeight: 800 }}>
                {activeOfficer?.fullName.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.1 }}>
                  {greeting}, {activeOfficer?.fullName || 'Rajesh Kumar'} 👋
                </Typography>
                <Typography variant="subtitle2" sx={{ color: '#2563EB', fontWeight: 800, mt: 0.5 }}>
                  {activeOfficer?.designation} • {activeOfficer?.departmentName}
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
              <Chip label={activeOfficer?.wardName || 'Ward 12'} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
              <Chip label="● Online & Available" size="small" color="success" sx={{ fontWeight: 800 }} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, ml: 1 }}>
                {currentDateFormatted}
              </Typography>
            </Stack>
          </Grid>

          {/* Quick Actions (Requirement 6) */}
          <Grid item xs={12} md={5}>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<Play size={16} />}
                onClick={() => navigate('/officer/assignments')}
                sx={{ borderRadius: 2.5, fontWeight: 800, bgcolor: '#2563EB', textTransform: 'none', py: 1 }}
              >
                {t('offStartWork')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<ClipboardList size={16} />}
                onClick={() => navigate('/officer/assignments')}
                sx={{ borderRadius: 2.5, fontWeight: 700, textTransform: 'none', py: 1 }}
              >
                {t('offAssignedComplaints')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<Map size={16} />}
                onClick={() => navigate('/officer/map')}
                sx={{ borderRadius: 2.5, fontWeight: 700, textTransform: 'none', py: 1 }}
              >
                {t('offComplaintMap')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<Bell size={16} />}
                onClick={() => navigate('/officer/notifications')}
                sx={{ borderRadius: 2.5, fontWeight: 700, textTransform: 'none', py: 1 }}
              >
                {t('offNotifications')}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* 2. SINGLE ROW 5 KPI CARDS */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {kpis.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={2.4} key={idx}>
            <Card variant="outlined" sx={{ borderRadius: 3.5, height: '100%' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                    {kpi.title}
                  </Typography>
                  <Box sx={{ color: kpi.color, bgcolor: `${kpi.color}15`, p: 1, borderRadius: 2 }}>
                    {kpi.icon}
                  </Box>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {kpi.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 3. TODAY'S ASSIGNED DEPARTMENT COMPLAINTS (Department Scoped!) */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
              {t('offTodaysAssigned')} ({assignments.length})
            </Typography>

            <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700 }}>
              FILTERED BY DEPARTMENT: {activeOfficer?.departmentName?.toUpperCase()}
            </Typography>
          </Box>

          <Button onClick={() => navigate('/officer/assignments')} sx={{ fontWeight: 700, textTransform: 'none' }}>
            View All Department Tasks
          </Button>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Ticket #</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Priority</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assignments.length > 0 ? (
                assignments.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell sx={{ fontWeight: 700, color: '#2563EB' }}>{c.ticketNumber}</TableCell>
                    <TableCell>{(c.category || 'Civic Issue').replace(/_/g, ' ')}</TableCell>
                    <TableCell>
                      <Chip
                        label={c.severity || 'MEDIUM'}
                        size="small"
                        color={c.severity === 'CRITICAL' ? 'error' : c.severity === 'HIGH' ? 'warning' : 'info'}
                        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={(c.status || 'SUBMITTED').replace(/_/g, ' ')}
                        size="small"
                        color={c.status === 'RESOLVED' ? 'success' : 'primary'}
                        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.addressText}
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Eye size={14} />}
                        onClick={() => navigate(`/officer/complaints/${c.id}`)}
                        sx={{ borderRadius: 2, fontSize: '0.75rem', fontWeight: 700, textTransform: 'none' }}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No assigned tasks found for {activeOfficer?.departmentName}.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* 4. INTERACTIVE COMPLAINT MAP */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
          {t('offInteractiveMap')}
        </Typography>
        <Box sx={{ height: 380, width: '100%', borderRadius: 3, overflow: 'hidden' }}>
          <OfficerMapPage />
        </Box>
      </Paper>

      {/* 5. RECENT NOTIFICATIONS */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {t('offRecentNotifs')}
          </Typography>
          <Button onClick={() => navigate('/officer/notifications')} sx={{ fontWeight: 700, textTransform: 'none' }}>
            View Notification Center
          </Button>
        </Box>

        <Stack spacing={1.5}>
          {[
            { title: '🚨 High Priority Ticket Dispatched', msg: `Ticket assigned to ${activeOfficer?.departmentName} queue.`, time: '10 mins ago' },
            { title: '⚠️ SLA Warning', msg: 'Water Supply & Leakage inspection reaching SLA deadline.', time: '45 mins ago' },
          ].map((notif, i) => (
            <Paper key={i} variant="outlined" sx={{ p: 2, borderRadius: 2.5, bgcolor: 'action.hover' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#2563EB' }}>{notif.title}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{notif.time}</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>{notif.msg}</Typography>
            </Paper>
          ))}
        </Stack>
      </Paper>
    </Container>
  );
};
