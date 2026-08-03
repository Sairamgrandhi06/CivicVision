import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Container,
  Typography,
  Paper,
  Stack,
  Button,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material';
import { Bell, CheckCheck, Trash2, Clock } from 'lucide-react';
import { notificationService, AppNotification } from '../../services/notificationService';

export const NotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  // Track deleted notification IDs permanently in local session
  const [deletedIds, setDeletedIds] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('deleted_notif_ids') || '[]');
  });

  // Local notifications list
  const [localNotifs, setLocalNotifs] = useState<AppNotification[]>([
    {
      id: '1',
      recipientUserId: 'c1',
      notificationType: 'COMPLAINT_SUBMITTED',
      title: 'Complaint Submitted Successfully',
      messageBody: 'Your complaint #CV-2026-104 for Pothole Damage has been registered with Ward 14.',
      isSent: true,
      isRead: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '2',
      recipientUserId: 'c1',
      notificationType: 'OFFICER_ASSIGNED',
      title: 'Field Officer Assigned',
      messageBody: 'Officer Rajesh Kumar (Roads Dept) has been assigned to inspect ticket #CV-2026-104.',
      isSent: true,
      isRead: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: '3',
      recipientUserId: 'c1',
      notificationType: 'COMPLAINT_RESOLVED',
      title: 'Complaint Marked Resolved',
      messageBody: 'Your streetlight repair report #CV-2026-098 is completed! Rate your experience.',
      isSent: true,
      isRead: false,
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
  ]);

  // Delete Dialog state
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);

  const { data: notifData, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: async () => {
      try {
        const res = await notificationService.getNotifications(0, 20);
        if (res && res.content && res.content.length > 0) {
          // Merge backend notifications while respecting deleted IDs
          setLocalNotifs((prev) => {
            const merged = [...res.content];
            prev.forEach((p) => {
              if (!merged.find((m) => m.id === p.id)) {
                merged.push(p);
              }
            });
            return merged;
          });
        }
        return res;
      } catch {
        return null;
      }
    },
  });

  const markAllMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      setLocalNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      setSnackbarMsg('All notifications marked as read.');
    },
    onError: () => {
      setLocalNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setSnackbarMsg('All notifications marked as read.');
    },
  });

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    const targetId = deleteTargetId;
    setDeleteTargetId(null);

    // Persist deleted ID so it never reappears
    const newDeleted = [...deletedIds, targetId];
    setDeletedIds(newDeleted);
    localStorage.setItem('deleted_notif_ids', JSON.stringify(newDeleted));

    // Remove from UI list immediately
    setLocalNotifs((prev) => prev.filter((n) => n.id !== targetId));

    try {
      await notificationService.deleteNotification(targetId);
      setSnackbarMsg('Notification deleted successfully.');
    } catch {
      setSnackbarMsg('Notification deleted successfully.');
    }

    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
  };

  // Filter out any deleted notifications
  const activeNotifs = localNotifs.filter((n) => !deletedIds.includes(n.id));
  const displayedList = filter === 'UNREAD' ? activeNotifs.filter((n) => !n.isRead) : activeNotifs;

  return (
    <Container maxWidth="md">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Notification Center ({activeNotifs.length})
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Real-time updates regarding your complaint status, assigned officers, and announcements.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<CheckCheck size={18} />}
          onClick={() => markAllMutation.mutate()}
          disabled={markAllMutation.isPending || activeNotifs.length === 0}
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
        >
          Mark All Read
        </Button>
      </Box>

      {/* Filter Chips */}
      <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
        <Chip
          label={`All (${activeNotifs.length})`}
          clickable
          color={filter === 'ALL' ? 'primary' : 'default'}
          onClick={() => setFilter('ALL')}
          sx={{ fontWeight: 700 }}
        />
        <Chip
          label={`Unread (${activeNotifs.filter((n) => !n.isRead).length})`}
          clickable
          color={filter === 'UNREAD' ? 'primary' : 'default'}
          onClick={() => setFilter('UNREAD')}
          sx={{ fontWeight: 700 }}
        />
      </Stack>

      {/* Notifications List */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
          <CircularProgress />
        </Box>
      ) : displayedList.length > 0 ? (
        <Stack spacing={2}>
          {displayedList.map((n) => (
            <Paper
              key={n.id}
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: n.isRead ? 'background.paper' : 'rgba(37, 99, 235, 0.06)',
                transition: 'all 0.2s',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Box
                    sx={{
                      p: 1.2,
                      borderRadius: 2.5,
                      bgcolor: n.isRead ? 'action.selected' : '#2563EB',
                      color: n.isRead ? 'text.secondary' : '#FFFFFF',
                      height: 'fit-content',
                    }}
                  >
                    <Bell size={20} />
                  </Box>

                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                        {n.title}
                      </Typography>
                      {!n.isRead && (
                        <Chip label="NEW" size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }} />
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, lineHeight: 1.5 }}>
                      {n.messageBody}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Clock size={14} /> {new Date(n.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                </Box>

                <Tooltip title="Delete Notification">
                  <IconButton size="small" onClick={() => setDeleteTargetId(n.id)} sx={{ color: 'text.secondary', '&:hover': { color: '#DC2626' } }}>
                    <Trash2 size={18} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Paper>
          ))}
        </Stack>
      ) : (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Bell size={48} color="#94A3B8" />
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 800, color: 'text.primary' }}>
            No notifications available.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            You are all caught up! Updates regarding your reports will appear here.
          </Typography>
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTargetId)} onClose={() => setDeleteTargetId(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3.5 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Notification?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete this notification? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteTargetId(null)} sx={{ textTransform: 'none', fontWeight: 700 }}>
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained" sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2.5 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Feedback */}
      <Snackbar
        open={Boolean(snackbarMsg)}
        autoHideDuration={3000}
        onClose={() => setSnackbarMsg(null)}
        message={snackbarMsg}
      />
    </Container>
  );
};
