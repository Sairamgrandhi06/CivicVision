import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Container, Typography, Card, CardContent, Grid, Box, Button, Chip, CircularProgress, Alert, LinearProgress } from '@mui/material';
import { CheckCircle, Play, Pause, RefreshCw, CheckCheck, Target, Clock, TrendingUp, Award } from 'lucide-react';
import { officerService } from '../../services/officerService';
import { analyticsService } from '../../services/analyticsService';

export const OfficerDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: dashboard, isLoading, isError } = useQuery({
    queryKey: ['officerDashboard'],
    queryFn: officerService.getDashboard,
  });

  const { data: analytics } = useQuery({
    queryKey: ['officerAnalytics'],
    queryFn: analyticsService.getOfficerAnalytics,
  });

  const acceptMutation = useMutation({
    mutationFn: officerService.acceptComplaint,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['officerDashboard'] }),
  });

  const startMutation = useMutation({
    mutationFn: officerService.startWork,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['officerDashboard'] }),
  });

  const pauseMutation = useMutation({
    mutationFn: officerService.pauseWork,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['officerDashboard'] }),
  });

  const resumeMutation = useMutation({
    mutationFn: officerService.resumeWork,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['officerDashboard'] }),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => officerService.completeWork(id, { resolutionNotes: 'Work verified and defect repaired by field officer.' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['officerDashboard'] }),
  });

  if (isLoading) return <Container sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Container>;
  if (isError) return <Container sx={{ mt: 4 }}><Alert severity="error">Failed to load officer dashboard live metrics.</Alert></Container>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h1" color="primary" gutterBottom>Field Officer Work Orders</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Live Task Assignments & Field Dispatch Operations
      </Typography>

      {/* KPI Metrics Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { icon: <Target size={22} />, label: 'Total Assigned', value: dashboard?.totalAssigned || analytics?.totalAssigned || 0, bg: '#6366f1' },
          { icon: <Clock size={22} />, label: 'Pending Review', value: dashboard?.pendingCount || analytics?.assignedCount || 0, bg: '#d97706' },
          { icon: <TrendingUp size={22} />, label: 'In Progress', value: dashboard?.inProgressCount || analytics?.inProgressCount || 0, bg: '#0284c7' },
          { icon: <CheckCircle size={22} />, label: 'Completed', value: dashboard?.completedCount || analytics?.resolvedCount || 0, bg: '#16a34a' },
          { icon: <Award size={22} />, label: "Today's Tasks", value: dashboard?.todayTasksCount || analytics?.completedToday || 0, bg: '#7c3aed' },
        ].map((kpi, i) => (
          <Grid item xs={12} sm={6} md={2.4} key={i}>
            <Card sx={{ bgcolor: kpi.bg, color: 'white', borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-3px)' } }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  {kpi.icon}
                  <Typography variant="caption">{kpi.label}</Typography>
                </Box>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>{kpi.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Performance Card */}
      {analytics && (
        <Card variant="outlined" sx={{ mb: 4, borderRadius: 3, p: 2 }}>
          <Typography variant="h3" sx={{ mb: 2 }}>Performance Overview</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">Performance Score</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <Box sx={{ flexGrow: 1 }}>
                  <LinearProgress variant="determinate" value={Math.min(analytics.performanceScore, 100)} sx={{ height: 8, borderRadius: 4 }} color={analytics.performanceScore >= 80 ? 'success' : analytics.performanceScore >= 50 ? 'warning' : 'error'} />
                </Box>
                <Typography variant="h3">{analytics.performanceScore}%</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">Avg Resolution Time</Typography>
              <Typography variant="h3" sx={{ mt: 1 }}>{analytics.averageResolutionHours}h</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">Completed Today</Typography>
              <Typography variant="h3" sx={{ mt: 1 }}>{analytics.completedToday} tasks</Typography>
            </Grid>
          </Grid>
        </Card>
      )}

      {/* Assignments List */}
      <Typography variant="h2" sx={{ mb: 2 }}>Assigned Complaints & Action Flow</Typography>
      <Grid container spacing={3}>
        {dashboard?.assignments && dashboard.assignments.length > 0 ? (
          dashboard.assignments.map((item) => (
            <Grid item xs={12} key={item.id}>
              <Card variant="outlined" sx={{ p: 2, borderRadius: 2, transition: 'box-shadow 0.2s', '&:hover': { boxShadow: 3 } }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box>
                      <Typography variant="h3">{item.ticketNumber} — {item.category?.replace(/_/g, ' ')}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Submitted by {item.citizenName || 'Citizen'} on {new Date(item.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Chip
                      label={item.status?.replace(/_/g, ' ')}
                      color={
                        item.status === 'RESOLVED' ? 'success' :
                        item.status === 'IN_PROGRESS' ? 'info' :
                        item.status === 'WORK_PAUSED' ? 'secondary' : 'warning'
                      }
                    />
                  </Box>

                  <Typography variant="body1" sx={{ mb: 2 }}>
                    Address / Landmark: {item.addressText || 'Location coordinates registered'}
                  </Typography>

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                    {item.status === 'ASSIGNED' && (
                      <>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle size={18} />}
                          onClick={() => acceptMutation.mutate(item.id)}
                        >
                          Accept Work
                        </Button>
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<Play size={18} />}
                          onClick={() => startMutation.mutate(item.id)}
                        >
                          Start Work
                        </Button>
                      </>
                    )}

                    {item.status === 'IN_PROGRESS' && (
                      <>
                        <Button
                          variant="outlined"
                          color="warning"
                          startIcon={<Pause size={18} />}
                          onClick={() => pauseMutation.mutate(item.id)}
                        >
                          Pause Work
                        </Button>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<CheckCheck size={18} />}
                          onClick={() => completeMutation.mutate(item.id)}
                        >
                          Mark Complete
                        </Button>
                      </>
                    )}

                    {item.status === 'WORK_PAUSED' && (
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<RefreshCw size={18} />}
                        onClick={() => resumeMutation.mutate(item.id)}
                      >
                        Resume Work
                      </Button>
                    )}

                    {item.status === 'RESOLVED' && (
                      <Chip icon={<CheckCircle size={16} />} label="Work Order Resolved" color="success" variant="outlined" />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Card sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No active work orders assigned to your officer profile.</Typography>
            </Card>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};
