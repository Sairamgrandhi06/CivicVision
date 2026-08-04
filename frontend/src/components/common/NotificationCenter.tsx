import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { IconButton, Badge, Menu, MenuItem, Typography, Box, Divider, Button, List, ListItem, ListItemText, Chip } from '@mui/material';
import { Bell, CheckCheck, Trash2, Send } from 'lucide-react';
import { notificationService, AppNotification } from '../../services/notificationService';

export const NotificationCenter: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const queryClient = useQueryClient();

  const { data: unreadList } = useQuery({
    queryKey: ['unreadNotifications'],
    queryFn: notificationService.getUnreadNotifications,
    refetchInterval: 5000,
  });

  const { data: allNotifications } = useQuery({
    queryKey: ['allNotifications'],
    queryFn: () => notificationService.getNotifications(0, 10),
  });

  const markReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const deleted: string[] = JSON.parse(localStorage.getItem('deleted_notif_ids') || '[]');
      if (!deleted.includes(id)) {
        deleted.push(id);
        localStorage.setItem('deleted_notif_ids', JSON.stringify(deleted));
      }
      try {
        await notificationService.deleteNotification(id);
      } catch {
        // Handled locally
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const testMutation = useMutation({
    mutationFn: notificationService.sendTestNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const unreadCount = unreadList?.length || 0;

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen} aria-label="notifications">
        <Badge badgeContent={unreadCount} color="error">
          <Bell size={24} />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: { width: 380, maxHeight: 480, p: 1 }
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, py: 1 }}>
          <Typography variant="h3">Notifications</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              startIcon={<Send size={14} />}
              onClick={() => testMutation.mutate()}
            >
              Test
            </Button>
            {unreadCount > 0 && (
              <Button
                size="small"
                startIcon={<CheckCheck size={14} />}
                onClick={() => markAllReadMutation.mutate()}
              >
                Read All
              </Button>
            )}
          </Box>
        </Box>
        <Divider />

        <List sx={{ pt: 0 }}>
          {allNotifications?.content && allNotifications.content.length > 0 ? (
            allNotifications.content.map((item: AppNotification) => (
              <MenuItem
                key={item.id}
                onClick={() => !item.isRead && markReadMutation.mutate(item.id)}
                sx={{
                  bgcolor: item.isRead ? 'transparent' : 'action.hover',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  whiteSpace: 'normal',
                  py: 1.5,
                  borderBottom: '1px solid #eee'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 0.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: item.isRead ? 'normal' : 'bold' }}>
                    {item.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={item.notificationType} size="small" variant="outlined" />
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMutation.mutate(item.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {item.messageBody}
                </Typography>
                <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5 }}>
                  {new Date(item.createdAt).toLocaleString()}
                </Typography>
              </MenuItem>
            ))
          ) : (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">No notifications yet.</Typography>
            </Box>
          )}
        </List>
      </Menu>
    </>
  );
};
