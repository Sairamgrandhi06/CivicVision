import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Stack,
  Chip,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Divider,
  Alert,
} from '@mui/material';
import { Bell, Search, CheckCircle2, Trash2, Check, AlertTriangle, Megaphone, Flame } from 'lucide-react';

interface OfficerNotif {
  id: string;
  title: string;
  message: string;
  type: 'ASSIGNED' | 'SLA_WARNING' | 'EVIDENCE' | 'ANNOUNCEMENT';
  time: string;
  read: boolean;
}

export const OfficerNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<OfficerNotif[]>([
    {
      id: 'n1',
      title: '🚨 High Priority Ticket Dispatched',
      message: 'Ticket #TK-B4855877 (Jubilee Hills Road No 5 Pothole) has been assigned to your officer profile.',
      type: 'ASSIGNED',
      time: '10 mins ago',
      read: false,
    },
    {
      id: 'n2',
      title: '⚠️ SLA Breach Warning',
      message: 'Ticket #TK-W3321104 (Begumpet Water Leakage) is approaching 4-hour SLA deadline threshold.',
      type: 'SLA_WARNING',
      time: '45 mins ago',
      read: false,
    },
    {
      id: 'n3',
      title: '📸 New Citizen Evidence Uploaded',
      message: 'Citizen Sairam Grandhi attached 2 updated photos to ticket #TK-B4855877.',
      type: 'EVIDENCE',
      time: '2 hours ago',
      read: true,
    },
    {
      id: 'n4',
      title: '📢 Department Directive Announced',
      message: 'Public Works Dept issued mandatory asphalt compaction photo audit protocol for Ward 12.',
      type: 'ANNOUNCEMENT',
      time: 'Yesterday',
      read: true,
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setSuccessMsg('All officer notifications marked as read.');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filteredNotifs = notifications.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) || n.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'ALL' || n.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Officer Dispatch Alerts & Notifications
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Real-time notifications for task assignments, citizen photo updates, and SLA warnings.
          </Typography>
        </Box>

        <Button variant="outlined" startIcon={<Check size={18} />} onClick={handleMarkAllRead} sx={{ borderRadius: 2.5, fontWeight: 700 }}>
          Mark All Read
        </Button>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {/* Search & Filter Bar */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
          <TextField
            size="small"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#64748B" />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: '100%', sm: 300 }, '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
          />

          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', width: { xs: '100%', sm: 'auto' } }}>
            {['ALL', 'ASSIGNED', 'SLA_WARNING', 'EVIDENCE', 'ANNOUNCEMENT'].map((tp) => (
              <Chip
                key={tp}
                label={tp.replace(/_/g, ' ')}
                clickable
                color={filterType === tp ? 'primary' : 'default'}
                onClick={() => setFilterType(tp)}
                sx={{ fontWeight: 700, fontSize: '0.78rem' }}
              />
            ))}
          </Stack>
        </Stack>
      </Paper>

      {/* Notifications List */}
      <Stack spacing={2}>
        {filteredNotifs.length > 0 ? (
          filteredNotifs.map((n) => (
            <Paper
              key={n.id}
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3.5,
                border: '1px solid',
                borderColor: n.read ? 'divider' : '#2563EB',
                bgcolor: n.read ? 'background.paper' : 'rgba(37, 99, 235, 0.03)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box
                  sx={{
                    p: 1.2,
                    borderRadius: 2.5,
                    bgcolor: n.type === 'SLA_WARNING' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(37, 99, 235, 0.1)',
                    color: n.type === 'SLA_WARNING' ? '#EF4444' : '#2563EB',
                  }}
                >
                  {n.type === 'SLA_WARNING' ? <AlertTriangle size={22} /> : n.type === 'ANNOUNCEMENT' ? <Megaphone size={22} /> : <Flame size={22} />}
                </Box>

                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {n.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    {n.message}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                    {n.time}
                  </Typography>
                </Box>
              </Box>

              <IconButton onClick={() => handleDelete(n.id)} sx={{ color: 'text.secondary', '&:hover': { color: '#DC2626' } }}>
                <Trash2 size={18} />
              </IconButton>
            </Paper>
          ))
        ) : (
          <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>No Alerts Found</Typography>
          </Paper>
        )}
      </Stack>
    </Container>
  );
};
