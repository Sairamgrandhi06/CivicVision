import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
} from '@mui/material';
import { Award, CheckCircle2, Clock, Star, TrendingUp, Zap, ShieldCheck } from 'lucide-react';

export const OfficerPerformancePage: React.FC = () => {
  const stats = [
    { title: 'Complaints Completed', value: '142', sub: '+18% vs last month', color: '#10B981', icon: <CheckCircle2 size={24} /> },
    { title: 'Pending Work', value: '4', sub: '3 within SLA limit', color: '#F59E0B', icon: <Clock size={24} /> },
    { title: 'Avg Resolution Time', value: '18.5 hrs', sub: 'Municipal Benchmark: 24h', color: '#2563EB', icon: <Zap size={24} /> },
    { title: 'Citizen Rating', value: '4.8 / 5.0', sub: 'Based on 110 reviews', color: '#8B5CF6', icon: <Star size={24} /> },
    { title: 'SLA Compliance Rate', value: '96.4%', sub: 'Target: 90%', color: '#059669', icon: <ShieldCheck size={24} /> },
    { title: 'Efficiency Score', value: '94 / 100', sub: 'Rank #2 in Ward 12', color: '#06B6D4', icon: <Award size={24} /> },
  ];

  return (
    <Container maxWidth="xl">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Officer Performance Analytics
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Personal performance metrics, resolution benchmarks, and citizen satisfaction ratings.
          </Typography>
        </Box>

        <Chip label="🎖️ Top Performer Ward 12" color="success" sx={{ fontWeight: 800, py: 2, px: 1, borderRadius: 3 }} />
      </Box>

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((st, idx) => (
          <Grid item xs={12} sm={6} md={4} key={idx}>
            <Card variant="outlined" sx={{ borderRadius: 3.5, height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                    {st.title}
                  </Typography>
                  <Box sx={{ color: st.color, bgcolor: `${st.color}15`, p: 1.2, borderRadius: 2.5 }}>
                    {st.icon}
                  </Box>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                  {st.value}
                </Typography>
                <Typography variant="caption" sx={{ color: st.color, fontWeight: 700 }}>
                  {st.sub}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Performance Visual Breakdown */}
      <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
          Monthly Resolution & Efficiency Breakdown
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2 }}>MONTHLY TICKET RESOLUTION COMPARED TO TARGET</Typography>
            <Stack spacing={2}>
              {[
                { month: 'March 2026', count: 32, pct: 80 },
                { month: 'April 2026', count: 38, pct: 90 },
                { month: 'May 2026', count: 41, pct: 95 },
                { month: 'June 2026', count: 45, pct: 100 },
              ].map((m) => (
                <Box key={m.month}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{m.month}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#2563EB' }}>{m.count} resolved</Typography>
                  </Box>
                  <Box sx={{ height: 10, width: '100%', bgcolor: 'action.hover', borderRadius: 5, overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', width: `${m.pct}%`, bgcolor: '#2563EB', borderRadius: 5 }} />
                  </Box>
                </Box>
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2 }}>CATEGORY WORKLOAD DISTRIBUTION</Typography>
            <Stack spacing={2}>
              {[
                { label: 'Road & Pothole Asphalt Repair', pct: 50, color: '#2563EB' },
                { label: 'Sanitation & Commercial Waste', pct: 25, color: '#10B981' },
                { label: 'Electrical & Streetlight Pole', pct: 15, color: '#F59E0B' },
                { label: 'Water Leakage & Drainage', pct: 10, color: '#06B6D4' },
              ].map((c) => (
                <Box key={c.label}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{c.label}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: c.color }}>{c.pct}%</Typography>
                  </Box>
                  <Box sx={{ height: 10, width: '100%', bgcolor: 'action.hover', borderRadius: 5, overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', width: `${c.pct}%`, bgcolor: c.color, borderRadius: 5 }} />
                  </Box>
                </Box>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};
