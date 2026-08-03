import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Grid, Card, CardContent, Chip, CircularProgress, Alert, LinearProgress } from '@mui/material';
import { PlusCircle, AlertCircle, Clock, CheckCircle, FileText, TrendingUp } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { analyticsService } from '../../services/analyticsService';

export const CitizenDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: complaints, isLoading: complaintsLoading } = useQuery({
    queryKey: ['myComplaints'],
    queryFn: complaintService.getMyComplaints,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['citizenDashboard'],
    queryFn: analyticsService.getCitizenDashboard,
  });

  const isLoading = complaintsLoading || statsLoading;

  const statusColor = (status: string) => {
    switch (status) {
      case 'RESOLVED': case 'CLOSED': return 'success';
      case 'IN_PROGRESS': case 'ASSIGNED': return 'info';
      case 'WORK_PAUSED': return 'secondary';
      default: return 'warning';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <div>
          <Typography variant="h1" color="primary">Citizen Portal</Typography>
          <Typography variant="body1" color="text.secondary">Track and report municipal infrastructure issues</Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<PlusCircle />}
          onClick={() => navigate('/citizen/report-issue')}
          size="large"
        >
          Report New Issue
        </Button>
      </Box>

      {/* Stats Row */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {[
            { icon: <FileText size={22} />, label: 'My Complaints', value: stats.totalComplaints, bg: '#6366f1' },
            { icon: <Clock size={22} />, label: 'Pending', value: stats.pendingComplaints + stats.assignedComplaints, bg: '#d97706' },
            { icon: <TrendingUp size={22} />, label: 'In Progress', value: stats.inProgressComplaints, bg: '#0284c7' },
            { icon: <CheckCircle size={22} />, label: 'Resolved', value: stats.resolvedComplaints + stats.closedComplaints, bg: '#16a34a' },
          ].map((kpi, i) => (
            <Grid item xs={6} sm={3} key={i}>
              <Card sx={{ bgcolor: kpi.bg, color: 'white', borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-3px)' } }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {kpi.icon}
                    <Typography variant="caption">{kpi.label}</Typography>
                  </Box>
                  <Typography variant="h2" sx={{ fontWeight: 700 }}>{kpi.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Resolution Progress */}
      {stats && stats.totalComplaints > 0 && (
        <Card variant="outlined" sx={{ mb: 4, borderRadius: 3, p: 2 }}>
          <Typography variant="h3" sx={{ mb: 1 }}>Resolution Progress</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <LinearProgress
                variant="determinate"
                value={Math.round(((stats.resolvedComplaints + stats.closedComplaints) / stats.totalComplaints) * 100)}
                sx={{ height: 10, borderRadius: 5 }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 50 }}>
              {Math.round(((stats.resolvedComplaints + stats.closedComplaints) / stats.totalComplaints) * 100)}%
            </Typography>
          </Box>
        </Card>
      )}

      {/* Recent Activity Timeline */}
      {stats?.recentActivity && stats.recentActivity.length > 0 && (
        <>
          <Typography variant="h2" sx={{ mb: 2 }}>Recent Activity</Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {stats.recentActivity.map((activity) => (
              <Grid item xs={12} sm={6} key={activity.id}>
                <Card variant="outlined" sx={{ borderRadius: 2, transition: 'box-shadow 0.2s', '&:hover': { boxShadow: 3 } }}>
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h3" sx={{ fontSize: '0.95rem' }}>{activity.ticketNumber}</Typography>
                      <Chip label={activity.status.replace(/_/g, ' ')} color={statusColor(activity.status)} size="small" />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {activity.category.replace(/_/g, ' ')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Updated: {new Date(activity.updatedAt).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* My Complaints */}
      <Typography variant="h2" sx={{ mb: 2 }}>My Complaints</Typography>
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {complaints && complaints.length > 0 ? (
            complaints.map((item) => (
              <Grid item xs={12} md={6} key={item.id}>
                <Card variant="outlined" sx={{ borderRadius: 2, transition: 'box-shadow 0.2s', '&:hover': { boxShadow: 3 } }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h3">{item.ticketNumber}</Typography>
                      <Chip label={item.status} color={statusColor(item.status)} size="small" />
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Category: {item.category?.replace(/_/g, ' ')}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      Address: {item.addressText || 'Location Coordinates Saved'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Submitted on: {new Date(item.createdAt).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Card sx={{ p: 4, textAlign: 'center' }}>
                <AlertCircle size={48} color="#94A3B8" />
                <Typography variant="h3" sx={{ mt: 2 }}>No Complaints Reported Yet</Typography>
                <Typography color="text.secondary">Click 'Report New Issue' above to submit your first report.</Typography>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Container>
  );
};
