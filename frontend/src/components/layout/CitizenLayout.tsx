import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Badge,
  Divider,
  Container,
  Paper,
  Button,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Stack,
  CircularProgress,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  User,
  ClipboardList,
  PlusCircle,
  Map,
  Bell,
  Star,
  Settings,
  HelpCircle,
  LogOut,
  Building2,
  Globe,
  Bot,
  Send,
  X,
  Sparkles,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { notificationService, AppNotification } from '../../services/notificationService';
import { complaintService } from '../../services/complaintService';
import { useLanguageContext, LanguageCode } from '../../context/LanguageContext';
import { useThemeContext } from '../../context/ThemeContext';

export const CitizenLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const { language, setLanguage, t } = useLanguageContext();
  const { mode, toggleTheme } = useThemeContext();

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [notifMenuAnchor, setNotifMenuAnchor] = useState<null | HTMLElement>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // AI Assistant Chatbot state
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    {
      sender: 'bot',
      text: `Hello ${user?.fullName || 'Citizen'}! I am CivicBot, your AI Municipal Smart Assistant. Ask me anything about your reported complaints, repair SLAs, or municipal services!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const NAV_ITEMS = [
    { label: t('navDashboard'), path: '/citizen/dashboard', icon: <Home size={20} /> },
    { label: t('navProfile'), path: '/citizen/profile', icon: <User size={20} /> },
    { label: t('navComplaints'), path: '/citizen/complaints', icon: <ClipboardList size={20} /> },
    { label: t('navRaise'), path: '/citizen/report-issue', icon: <PlusCircle size={20} /> },
    { label: t('navMap'), path: '/citizen/map', icon: <Map size={20} /> },
    { label: t('navNotifications'), path: '/citizen/notifications', icon: <Bell size={20} /> },
    { label: t('navSavedLocations'), path: '/citizen/saved-locations', icon: <Star size={20} /> },
    { label: t('navSettings'), path: '/citizen/settings', icon: <Settings size={20} /> },
    { label: t('navHelp'), path: '/citizen/help', icon: <HelpCircle size={20} /> },
  ];

  // Fetch unread notifications via React Query with automatic sync across components
  const { data: rawUnreadNotifs } = useQuery({
    queryKey: ['unreadNotifications'],
    queryFn: async () => {
      try {
        return await notificationService.getUnreadNotifications();
      } catch {
        return [];
      }
    },
    refetchInterval: 5000,
  });

  // Filter out any locally deleted notifications
  const deletedNotifIds: string[] = JSON.parse(localStorage.getItem('deleted_notif_ids') || '[]');
  const unreadNotifs = (rawUnreadNotifs || []).filter((n) => !deletedNotifIds.includes(n.id));

  // Open confirmation dialog on clicking logout
  const handleOpenLogoutConfirm = () => {
    setUserMenuAnchor(null);
    setLogoutConfirmOpen(true);
  };

  // Perform permanent logout
  const handleLogoutConfirm = () => {
    setLogoutConfirmOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  // AI Intelligent Natural Language & Live Backend Complaints Queries
  const handleSendChatMessage = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setAiMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setChatInput('');
    setIsTyping(true);

    try {
      let responseText = '';
      const q = query.toLowerCase();

      // Query live DB complaints if user is logged in
      if (q.includes('my complaint') || q.includes('how many') || q.includes('pending') || q.includes('track') || q.includes('latest') || q.includes('status')) {
        try {
          const userComplaints = await complaintService.getMyComplaints();
          const total = userComplaints ? userComplaints.length : 0;
          const pending = userComplaints ? userComplaints.filter((c) => c.status === 'SUBMITTED' || c.status === 'TRIAGED' || c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS').length : 0;
          const resolved = userComplaints ? userComplaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length : 0;

          if (q.includes('how many') || q.includes('total')) {
            responseText = `According to municipal records: You have raised a total of ${total} complaint(s) (${pending} pending, ${resolved} resolved).`;
          } else if (q.includes('pending')) {
            const pendingList = (userComplaints || []).filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
            if (pendingList.length > 0) {
              const tickets = pendingList.map((c) => `#${c.ticketNumber} (${c.category?.replace(/_/g, ' ') || 'Issue'} - ${c.status})`).join(', ');
              responseText = `Here are your pending complaints: ${tickets}. Field officers are working to complete repairs within SLA guidelines.`;
            } else {
              responseText = `Great news! You currently have 0 pending complaints. All your submitted reports have been resolved!`;
            }
          } else if (userComplaints && userComplaints.length > 0) {
            const latest = userComplaints[0];
            responseText = `Your latest complaint is #${latest.ticketNumber} (${latest.category?.replace(/_/g, ' ')}). Current Status: ${latest.status}. Assigned Officer: ${latest.assignedOfficerName || 'Ward Officer Rajesh Kumar'}. Address: ${latest.addressText || 'Coordinates Recorded'}.`;
          } else {
            responseText = `You currently have 0 complaints in your registry. Click 'Raise Complaint' to submit your first report!`;
          }
        } catch {
          responseText = `You can view all your active complaints and live status timelines on the 'My Complaints' page.`;
        }
      } else if (q.includes('report') || q.includes('how do i report') || q.includes('report pothole') || q.includes('submit')) {
        responseText = `Go to Raise Complaint, upload an image, choose your location using Current GPS or map, describe the issue, review AI prediction, then submit.`;
      } else if (q.includes('how long does pothole repair take') || q.includes('pothole repair take') || q.includes('pothole repair')) {
        responseText = `Normally pothole complaints are resolved within 3–7 working days depending on severity and workload. You can track progress in My Complaints.`;
      } else if (q.includes('sla') || q.includes('timeline') || q.includes('resolution time') || q.includes('how long')) {
        responseText = `Official Municipal Resolution Timelines (SLA):\n• High Priority (Critical damage/leaks): Within 24–48 hours\n• Medium Priority (Potholes/Garbage): 3 to 7 working days\n• Low Priority (Minor repairs): 5 to 10 working days\nTrack live progress anytime in My Complaints.`;
      } else if (q.includes('garbage') || q.includes('waste') || q.includes('trash')) {
        responseText = `For garbage accumulation or missed door-to-door collection: Go to 'Raise Complaint', select category 'Garbage Accumulation', pick location via map/GPS, and submit. Sanitation teams are dispatched within 4 hours.`;
      } else if (q.includes('water') || q.includes('leak')) {
        responseText = `For major water pipeline bursts or contaminated supply: Please report immediately under 'Water Supply Leakage' category or call the Water Board Helpline: 155313.`;
      } else if (q.includes('streetlight') || q.includes('light') || q.includes('dark')) {
        responseText = `For non-functional streetlights or dark spots: File a report under 'Street Light Defect'. Repairs are conducted within 48 hours by the Electrical Dept.`;
      } else if (q.includes('contact') || q.includes('officer') || q.includes('helpline') || q.includes('emergency')) {
        responseText = `Municipal Helplines & Contact:\n• Assigned Field Officer: Call from Complaint Details (+91 98765 00112)\n• Control Room Helpline: 1800-425-1999\n• Water Supply Emergency: 155313\n• Electricity Board: 1912`;
      } else if (q.includes('password') || q.includes('reset')) {
        responseText = `To reset your password: Go to 'My Profile' -> 'Change Password', or click 'Forgot Password?' on the login screen to verify via Gmail OTP.`;
      } else if (q.includes('update profile') || q.includes('profile')) {
        responseText = `To update your profile: Navigate to 'My Profile' from the sidebar menu to update your full name, phone number, and primary address.`;
      } else if (q.includes('category') || q.includes('categories')) {
        responseText = `Available Complaint Categories:\n1. 🛣️ Road Damage / Pothole\n2. 🗑️ Garbage Accumulation\n3. 💡 Street Light Defect\n4. 💧 Water Supply Leakage\n5. 🌊 Open Drain / Sewerage\n6. ⚠️ Illegal Dumping`;
      } else if (q.includes('pdf') || q.includes('download')) {
        responseText = `To download a complaint PDF summary: Open 'My Complaints', click 'View Details' on your ticket, and press the 'Download PDF' button at the top right.`;
      } else if (q.includes('gps') || q.includes('current location')) {
        responseText = `Using Current GPS: On the 'Raise Complaint' or 'Saved Locations' page, click the '📍 Current GPS' button. Your browser will prompt for location access, then auto-fill your exact street, area, city, and pincode!`;
      } else if (q.includes('notification') || q.includes('notif')) {
        const count = unreadNotifs.length;
        responseText = `You currently have ${count} unread notification(s). View all alerts on the 'Notifications' page or click the bell icon in the top header.`;
      } else {
        responseText = `Thank you for your question about "${query}". I am CivicBot, your municipal assistant! You can manage your reports via the sidebar menu or contact municipal support at 1800-425-1999.`;
      }

      setTimeout(() => {
        setIsTyping(false);
        setAiMessages((prev) => [
          ...prev,
          {
            sender: 'bot' as const,
            text: responseText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 400);
    } catch {
      setIsTyping(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      {/* ──────────────── 1. TOP NAVBAR ──────────────── */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          {/* Top Left Branding */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton edge="start" color="inherit" onClick={() => setDrawerOpen(!drawerOpen)} sx={{ color: 'text.primary' }}>
              <MenuIcon size={24} />
            </IconButton>

            <Box onClick={() => navigate('/citizen/dashboard')} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer' }}>
              <Box sx={{ p: 0.8, borderRadius: 2, bgcolor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={22} color="#FFFFFF" />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1, color: 'text.primary' }}>
                  {t('brandTitle')}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.72rem' }}>
                  {t('portalSub')}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Top Right Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
            {/* Dark / Light Mode Toggle */}
            <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              <IconButton onClick={toggleTheme} sx={{ color: 'text.primary' }}>
                {mode === 'dark' ? <Sun size={20} color="#F59E0B" /> : <Moon size={20} color="#475569" />}
              </IconButton>
            </Tooltip>

            {/* Language Selector */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <Globe size={18} color="#64748B" />
              <Select
                size="small"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                variant="standard"
                disableUnderline
                sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'text.primary', cursor: 'pointer' }}
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="te">తెలుగు</MenuItem>
                <MenuItem value="hi">हिन्दी</MenuItem>
              </Select>
            </Box>

            {/* Notification Bell */}
            <Tooltip title={t('navNotifications')}>
              <IconButton onClick={(e) => setNotifMenuAnchor(e.currentTarget)} sx={{ color: 'text.primary' }}>
                <Badge badgeContent={unreadNotifs.length} color="error">
                  <Bell size={22} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Notifications Menu */}
            <Menu
              anchorEl={notifMenuAnchor}
              open={Boolean(notifMenuAnchor)}
              onClose={() => setNotifMenuAnchor(null)}
              PaperProps={{
                sx: { width: 340, maxHeight: 420, borderRadius: 3, mt: 1.5, p: 0.5 },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Notifications ({unreadNotifs.length})
                </Typography>
                <Button size="small" onClick={() => { setNotifMenuAnchor(null); navigate('/citizen/notifications'); }} sx={{ fontWeight: 700 }}>
                  View All
                </Button>
              </Box>

              {unreadNotifs.length > 0 ? (
                unreadNotifs.map((n) => (
                  <MenuItem key={n.id} onClick={() => { setNotifMenuAnchor(null); navigate('/citizen/notifications'); }} sx={{ p: 1.5, whiteSpace: 'normal' }}>
                    <Box sx={{ display: 'flex', gap: 1.5 }}>
                      <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.light', color: '#FFFFFF', height: 'fit-content' }}>
                        <Bell size={18} />
                      </Box>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>{n.title}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>{n.messageBody}</Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))
              ) : (
                <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                  <Typography variant="body2">No unread notifications</Typography>
                </Box>
              )}
            </Menu>

            {/* Profile Avatar & Menu */}
            <Tooltip title={t('navProfile')}>
              <IconButton onClick={(e) => setUserMenuAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar sx={{ bgcolor: '#2563EB', width: 38, height: 38, fontSize: '1rem', fontWeight: 800 }}>
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'C'}
                </Avatar>
              </IconButton>
            </Tooltip>

            {/* Profile Menu */}
            <Menu
              anchorEl={userMenuAnchor}
              open={Boolean(userMenuAnchor)}
              onClose={() => setUserMenuAnchor(null)}
              PaperProps={{ sx: { width: 220, borderRadius: 3, mt: 1.5, p: 0.5 } }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {user?.fullName || 'Citizen User'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  {user?.email || 'citizen@civicvision.ai'}
                </Typography>
              </Box>

              <MenuItem onClick={() => { setUserMenuAnchor(null); navigate('/citizen/profile'); }}>
                <ListItemIcon><User size={18} /></ListItemIcon>
                <ListItemText primary={t('navProfile')} primaryTypographyProps={{ fontSize: '0.88rem', fontWeight: 600 }} />
              </MenuItem>

              <MenuItem onClick={() => { setUserMenuAnchor(null); navigate('/citizen/settings'); }}>
                <ListItemIcon><Settings size={18} /></ListItemIcon>
                <ListItemText primary={t('navSettings')} primaryTypographyProps={{ fontSize: '0.88rem', fontWeight: 600 }} />
              </MenuItem>

              <Divider sx={{ my: 0.5 }} />

              <MenuItem onClick={handleOpenLogoutConfirm} sx={{ color: '#DC2626' }}>
                <ListItemIcon><LogOut size={18} color="#DC2626" /></ListItemIcon>
                <ListItemText primary={t('navLogout')} primaryTypographyProps={{ fontSize: '0.88rem', fontWeight: 700 }} />
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* ──────────────── 2. SIDEBAR DRAWER ──────────────── */}
      <Drawer
        variant="persistent"
        open={drawerOpen}
        sx={{
          width: 260,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 260,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            mt: '64px',
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          },
        }}
      >
        {/* Scrollable Navigation List */}
        <Box sx={{ py: 2, px: 1.5, flexGrow: 1, overflowY: 'auto' }}>
          <List disablePadding>
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    sx={{
                      borderRadius: 2.5,
                      py: 1.2,
                      px: 2,
                      bgcolor: isActive ? 'primary.light' : 'transparent',
                      color: isActive ? '#FFFFFF' : 'text.primary',
                      '&:hover': {
                        bgcolor: isActive ? 'primary.main' : 'action.hover',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: isActive ? '#FFFFFF' : 'text.secondary' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isActive ? 700 : 600 }}
                    />
                    {isActive && <ChevronRight size={16} color="#FFFFFF" />}
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>

        {/* Permanent Fixed Bottom Logout Option */}
        <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleOpenLogoutConfirm}
              sx={{
                borderRadius: 2.5,
                py: 1.2,
                px: 2,
                color: 'text.primary',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: '#FEE2E2',
                  color: '#DC2626',
                  '& .MuiListItemIcon-root': {
                    color: '#DC2626',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary', transition: 'color 0.2s ease' }}>
                <LogOut size={20} />
              </ListItemIcon>
              <ListItemText
                primary="Logout"
                primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
              />
            </ListItemButton>
          </ListItem>
        </Box>
      </Drawer>

      {/* ──────────────── 3. MAIN PAGE CONTENT ──────────────── */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          mt: '64px',
          width: { sm: `calc(100% - ${drawerOpen ? 260 : 0}px)` },
        }}
      >
        <Outlet />
      </Box>

      {/* ──────────────── 4. FLOATING AI ASSISTANT CHATBOT ──────────────── */}
      <Tooltip title="CivicBot AI Assistant" placement="left">
        <Fab
          color="primary"
          onClick={() => setAiChatOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            bgcolor: '#2563EB',
            boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)',
            '&:hover': { bgcolor: '#1D4ED8' },
            zIndex: 1200,
          }}
        >
          <Bot size={28} />
        </Fab>
      </Tooltip>

      {/* AI Assistant Chat Modal */}
      <Dialog
        open={aiChatOpen}
        onClose={() => setAiChatOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            position: 'fixed',
            bottom: 80,
            right: 24,
            m: 0,
            borderRadius: 4,
            height: 520,
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: '#2563EB',
            color: '#FFFFFF',
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Box sx={{ p: 0.8, bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 2 }}>
              <Bot size={20} color="#FFFFFF" />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                CivicBot AI Assistant
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>
                PostgreSQL & Municipal Intelligence
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setAiChatOpen(false)} sx={{ color: '#FFFFFF' }}>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2, bgcolor: 'background.default', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box sx={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5, pr: 0.5 }}>
            {aiMessages.map((msg, index) => (
              <Box key={index} sx={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: msg.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    bgcolor: msg.sender === 'user' ? '#2563EB' : 'background.paper',
                    color: msg.sender === 'user' ? '#FFFFFF' : 'text.primary',
                    border: msg.sender === 'bot' ? '1px solid' : 'none',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '0.88rem', lineHeight: 1.5, whitespace: 'pre-line' }}>
                    {msg.text}
                  </Typography>
                </Paper>
                <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.secondary', mt: 0.4, display: 'block', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                  {msg.time}
                </Typography>
              </Box>
            ))}

            {isTyping && (
              <Box sx={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 1, p: 1, bgcolor: 'background.paper', borderRadius: 3 }}>
                <CircularProgress size={16} />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>CivicBot is checking municipal records...</Typography>
              </Box>
            )}
          </Box>

          {/* Quick Action Suggestion Chips (11 Core Municipal Suggestions) */}
          <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1, display: 'block' }}>
              Suggested Queries:
            </Typography>
            <Stack direction="row" spacing={0.8} sx={{ overflowX: 'auto', pb: 0.5 }}>
              {[
                'Track my complaint',
                'Report pothole',
                'Reset password',
                'Update profile',
                'Complaint categories',
                'Download complaint PDF',
                'Use current GPS',
                'Garbage collection',
                'Water leakage',
                'Streetlight repair',
                'Contact officer',
              ].map((q, i) => (
                <Chip
                  key={i}
                  label={q}
                  size="small"
                  onClick={() => handleSendChatMessage(q)}
                  sx={{
                    fontSize: '0.72rem',
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    '&:hover': { bgcolor: 'primary.main', color: '#FFFFFF' },
                  }}
                />
              ))}
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 1.5, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Ask about your complaints or municipal services..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendChatMessage();
            }}
            InputProps={{
              endAdornment: (
                <IconButton color="primary" onClick={() => handleSendChatMessage()} disabled={!chatInput.trim()}>
                  <Send size={18} />
                </IconButton>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
        </DialogActions>
      </Dialog>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: 'text.primary' }}>
          Logout
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Are you sure you want to logout from CivicVision AI?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setLogoutConfirmOpen(false)}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleLogoutConfirm}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#DC2626' }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
