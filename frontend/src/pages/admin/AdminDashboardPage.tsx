import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Container, Typography, Card, CardContent, Grid, Box, CircularProgress, Alert, Table, TableBody, TableCell, TableHead, TableRow, Paper } from '@mui/material';
import { Users, ShieldAlert, CheckCircle, Clock, FileText, Activity, TrendingUp, BarChart3 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { analyticsService } from '../../services/analyticsService';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js';
import { Pie, Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

const CHART_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export const AdminDashboardPage: React.FC = () => {
  const { data: dashboard, isLoading, isError } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: adminService.getDashboard,
  });

  const { data: charts } = useQuery({
    queryKey: ['analyticsCharts'],
    queryFn: analyticsService.getCharts,
  });

  const { data: telemetry } = useQuery({
    queryKey: ['analyticsTelemetry'],
    queryFn: analyticsService.getTelemetry,
  });

  const { data: auditLogs } = useQuery({
    queryKey: ['adminAuditLogs'],
    queryFn: () => adminService.getAuditLogs(0, 5),
  });

  if (isLoading) return <Container sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Container>;
  if (isError) return <Container sx={{ mt: 4 }}><Alert severity="error">Failed to load live admin dashboard statistics.</Alert></Container>;

  // Chart data builders
  const categoryPieData = charts?.categoryDistribution ? {
    labels: charts.categoryDistribution.map(d => d.label.replace(/_/g, ' ')),
    datasets: [{
      data: charts.categoryDistribution.map(d => d.value),
      backgroundColor: CHART_COLORS.slice(0, charts.categoryDistribution.length),
      borderWidth: 2,
      borderColor: '#1e1e2f',
    }],
  } : null;

  const statusBarData = charts?.statusDistribution ? {
    labels: charts.statusDistribution.map(d => d.label.replace(/_/g, ' ')),
    datasets: [{
      label: 'Complaints',
      data: charts.statusDistribution.map(d => d.value),
      backgroundColor: charts.statusDistribution.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
      borderRadius: 6,
    }],
  } : null;

  const priorityDoughnutData = charts?.priorityDistribution ? {
    labels: charts.priorityDistribution.map(d => d.label),
    datasets: [{
      data: charts.priorityDistribution.map(d => d.value),
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#7c3aed'],
      borderWidth: 2,
      borderColor: '#1e1e2f',
    }],
  } : null;

  const monthlyLineData = charts?.monthlyTrends ? {
    labels: charts.monthlyTrends.map(d => d.label),
    datasets: [{
      label: 'Complaints',
      data: charts.monthlyTrends.map(d => d.count),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      tension: 0.4,
      fill: true,
      pointRadius: 4,
      pointBackgroundColor: '#6366f1',
    }],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' as const, labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 } } },
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h1" color="primary" gutterBottom>System Executive Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Live Operations, SLA Telemetry & Analytics — All data from PostgreSQL
      </Typography>

      {/* KPI Row 1 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { icon: <Users size={24} />, label: 'Total Users', value: dashboard?.totalUsers || 0, sub: `Citizens: ${dashboard?.totalCitizens || 0} | Officers: ${dashboard?.totalOfficers || 0}`, bg: '#6366f1' },
          { icon: <FileText size={24} />, label: 'Total Complaints', value: dashboard?.totalComplaints || 0, sub: `Today: +${dashboard?.todayComplaints || 0} | Monthly: +${dashboard?.monthlyComplaints || 0}`, bg: '#0284c7' },
          { icon: <CheckCircle size={24} />, label: 'Resolution Rate', value: `${dashboard?.resolutionRate || 0}%`, sub: `Resolved: ${dashboard?.resolvedComplaints || 0} | Closed: ${dashboard?.closedComplaints || 0}`, bg: '#16a34a' },
          { icon: <Activity size={24} />, label: 'SLA Compliance', value: `${dashboard?.slaCompliance || 0}%`, sub: `Avg Resolution: ${telemetry?.averageResolutionHours || 0}h`, bg: '#7c3aed' },
          { icon: <Clock size={24} />, label: 'Pending', value: dashboard?.pendingComplaints || 0, sub: `In Progress: ${dashboard?.inProgressComplaints || 0}`, bg: '#d97706' },
        ].map((kpi, i) => (
          <Grid item xs={12} sm={6} md={2.4} key={i}>
            <Card sx={{ bgcolor: kpi.bg, color: 'white', borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {kpi.icon}
                  <Typography variant="caption">{kpi.label}</Typography>
                </Box>
                <Typography variant="h1" sx={{ mt: 1 }}>{kpi.value}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.85, fontSize: '0.75rem' }}>{kpi.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Monthly Trends - Line/Area Chart */}
        <Grid item xs={12} md={8}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2 }}>
            <Typography variant="h3" sx={{ mb: 2 }}><TrendingUp size={18} style={{ marginRight: 8 }} />Monthly Complaint Trends</Typography>
            <Box sx={{ height: 300 }}>
              {monthlyLineData ? <Line data={monthlyLineData} options={chartOptions} /> : <Typography color="text.secondary">No trend data yet</Typography>}
            </Box>
          </Card>
        </Grid>

        {/* Category Distribution - Pie Chart */}
        <Grid item xs={12} md={4}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>Category Distribution</Typography>
            <Box sx={{ height: 300 }}>
              {categoryPieData ? <Pie data={categoryPieData} options={pieOptions} /> : <Typography color="text.secondary">No data</Typography>}
            </Box>
          </Card>
        </Grid>

        {/* Status Distribution - Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2 }}>
            <Typography variant="h3" sx={{ mb: 2 }}><BarChart3 size={18} style={{ marginRight: 8 }} />Status Distribution</Typography>
            <Box sx={{ height: 280 }}>
              {statusBarData ? <Bar data={statusBarData} options={chartOptions} /> : <Typography color="text.secondary">No data</Typography>}
            </Box>
          </Card>
        </Grid>

        {/* Priority Distribution - Doughnut Chart */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>Priority Distribution</Typography>
            <Box sx={{ height: 280 }}>
              {priorityDoughnutData ? <Doughnut data={priorityDoughnutData} options={pieOptions} /> : <Typography color="text.secondary">No data</Typography>}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Officer Performance Table */}
      {dashboard?.officerPerformance && dashboard.officerPerformance.length > 0 && (
        <>
          <Typography variant="h2" sx={{ mb: 2 }}>Officer Performance</Typography>
          <Paper variant="outlined" sx={{ p: 2, mb: 4, borderRadius: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Officer</strong></TableCell>
                  <TableCell align="center"><strong>Assigned</strong></TableCell>
                  <TableCell align="center"><strong>Resolved</strong></TableCell>
                  <TableCell align="center"><strong>Rate</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dashboard.officerPerformance.map((off, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{off.officerName}</TableCell>
                    <TableCell align="center">{off.assignedCount}</TableCell>
                    <TableCell align="center">{off.resolvedCount}</TableCell>
                    <TableCell align="center">
                      {off.assignedCount > 0 ? Math.round((off.resolvedCount / off.assignedCount) * 100) : 0}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}

      {/* Department Statistics */}
      {dashboard?.departmentStatistics && dashboard.departmentStatistics.length > 0 && (
        <>
          <Typography variant="h2" sx={{ mb: 2 }}>Department Overview</Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {dashboard.departmentStatistics.map((dept, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Typography variant="h3">{dept.departmentName}</Typography>
                    <Typography variant="body2" color="text.secondary">Officers: {dept.totalOfficers}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Audit Log Table */}
      <Typography variant="h2" sx={{ mb: 2 }}>Recent System Audit Logs</Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 4, borderRadius: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Module</TableCell>
              <TableCell>Details</TableCell>
              <TableCell>Timestamp</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auditLogs?.content && auditLogs.content.length > 0 ? (
              auditLogs.content.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{log.userEmail}</TableCell>
                  <TableCell><strong>{log.action}</strong></TableCell>
                  <TableCell>{log.module}</TableCell>
                  <TableCell>{log.details}</TableCell>
                  <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">No audit logs registered yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
};
