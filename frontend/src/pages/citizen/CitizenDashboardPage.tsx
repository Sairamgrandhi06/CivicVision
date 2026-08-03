import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  LinearProgress,
  Paper,
  Stack,
  Avatar,
} from '@mui/material';
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  FileText,
  TrendingUp,
  Award,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { analyticsService } from '../../services/analyticsService';
import { useAuthStore } from '../../store/authStore';
import { useLanguageContext } from '../../context/LanguageContext';

export const CitizenDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { t } = useLanguageContext();

  const { data: complaints, isLoading: complaintsLoading } = useQuery({
    queryKey: ['myComplaints'],
    queryFn: complaintService.getMyComplaints,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['citizenDashboard'],
    queryFn: analyticsService.getCitizenDashboard,
  });

  const isLoading = complaintsLoading || statsLoading;

  // Greeting based on current hour
  const currentHour = new Date().getHours();
  const greetingKey = currentHour < 12 ? 'greetingMorning' : currentHour < 18 ? 'greetingAfternoon' : 'greetingEvening';
  const greetingText = t(greetingKey);

  const statusColor = (status: string) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return 'success';
      case 'IN_PROGRESS':
      case 'ASSIGNED':
      case 'WORK_PAUSED':
        return 'info';
      default:
        return 'warning';
    }
  };

  const totalCount = stats?.totalComplaints || complaints?.length || 0;
  const pendingCount = (stats?.pendingComplaints || 0) + (stats?.assignedComplaints || 0);
  const inProgressCount = stats?.inProgressComplaints || 0;
  const resolvedCount = (stats?.resolvedComplaints || 0) + (stats?.closedComplaints || 0);
  const resRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 88;

  return (
    <Container maxWidth="xl">
      {/* ──────────────── 1. COMPACT WELCOME BANNER ──────────────── */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.5 },
          mb: 3,
          borderRadius: 3.5,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 2px 12px rgba(0,0,0,0.02)',
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  width: 44,
                  height: 44,
                  bgcolor: '#2563EB',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)',
                }}
              >
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'C'}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                  {greetingText}, {user?.fullName || 'Citizen'}! 👋
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4} sx={{ textAlign: { sm: 'right' } }}>
            <Button
              variant="contained"
              size="medium"
              startIcon={<PlusCircle size={18} />}
              onClick={() => navigate('/citizen/report-issue')}
              sx={{
                py: 1.2,
                px: 2.5,
                borderRadius: 2.5,
                fontWeight: 700,
                fontSize: '0.92rem',
                bgcolor: '#2563EB',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              {t('raiseNewIssue')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* ──────────────── 2. DASHBOARD KPI SUMMARY CARDS (Exactly 5 Cards) ──────────────── */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: t('kpiTotal'), value: totalCount, icon: <FileText size={20} color="#2563EB" />, bg: 'rgba(37, 99, 235, 0.1)' },
          { label: t('kpiPending'), value: pendingCount, icon: <Clock size={20} color="#D97706" />, bg: 'rgba(217, 119, 6, 0.1)' },
          { label: t('kpiInProgress'), value: inProgressCount, icon: <TrendingUp size={20} color="#0284C7" />, bg: 'rgba(2, 132, 199, 0.1)' },
          { label: t('kpiResolved'), value: resolvedCount, icon: <CheckCircle2 size={20} color="#16A34A" />, bg: 'rgba(22, 163, 74, 0.1)' },
          { label: t('kpiCitizenScore'), value: '850 Pts', icon: <Award size={20} color="#EA580C" />, bg: 'rgba(234, 88, 12, 0.1)' },
        ].map((kpi, i) => (
          <Grid item xs={6} sm={4} md={2.4} key={i}>
            <Paper
              elevation={0}
              sx={{
                p: 2.2,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                transition: 'transform 0.2s ease, boxShadow 0.2s ease',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
              }}
            >
              <Box
                sx={{
                  p: 0.9,
                  borderRadius: 2,
                  bgcolor: kpi.bg,
                  width: 'fit-content',
                  mb: 1.2,
                }}
              >
                {kpi.icon}
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', mb: 0.2 }}>
                {kpi.value}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.78rem' }}>
                {kpi.label}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* ──────────────── 3. RESOLUTION PROGRESS & FULL-WIDTH RECENT COMPLAINTS ──────────────── */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          {/* Resolution Progress Card */}
          <Paper elevation={0} sx={{ p: 2.5, mb: 2.5, borderRadius: 3.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              {t('wardProgressTitle')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Box sx={{ flexGrow: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={resRate}
                  sx={{ height: 10, borderRadius: 5, '& .MuiLinearProgress-bar': { bgcolor: '#10B981' } }}
                />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#10B981', minWidth: 45 }}>
                {resRate}%
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {resolvedCount} out of {totalCount || 1} complaints resolved within official SLA guidelines.
            </Typography>
          </Paper>

          {/* Full Width Recent Complaints */}
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                {t('recentComplaintsTitle')}
              </Typography>
              <Button size="small" onClick={() => navigate('/citizen/complaints')} sx={{ textTransform: 'none', fontWeight: 700 }}>
                {t('viewAll')}
              </Button>
            </Box>

            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}><CircularProgress size={32} /></Box>
            ) : complaints && complaints.length > 0 ? (
              <Grid container spacing={2}>
                {complaints.slice(0, 4).map((item) => (
                  <Grid item xs={12} sm={6} key={item.id}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2.5, cursor: 'pointer', '&:hover': { opacity: 0.9, borderColor: '#2563EB' } }}
                      onClick={() => navigate(`/citizen/complaints/${item.id}`)}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#2563EB' }}>
                          {item.ticketNumber}
                        </Typography>
                        <Chip label={item.status} color={statusColor(item.status) as any} size="small" sx={{ fontWeight: 700 }} />
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                        {item.category?.replace(/_/g, ' ')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        {item.addressText || 'Coordinates Recorded'} • {new Date(item.createdAt).toLocaleDateString()}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 3 }}>
                {t('noComplaintsYet')}
              </Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
