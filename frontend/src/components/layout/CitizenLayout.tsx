import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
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
  const [unreadNotifs, setUnreadNotifs] = useState<AppNotification[]>([]);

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

  // Fetch notifications
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const notifs = await notificationService.getUnreadNotifications();
        setUnreadNotifs(notifs || []);
      } catch {
        setUnreadNotifs([]);
      }
    };
    fetchUnread();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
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

      // Query live DB complaints if authenticated
      if (q.includes('my complaint') || q.includes('how many') || q.includes('pending') || q.includes('status')) {
        try {
          const userComplaints = await complaintService.getMyComplaints();
          const total = userComplaints.length;
          const pending = userComplaints.filter((c) => c.status === 'SUBMITTED' || c.status === 'TRIAGED' || c.status === 'ASSIGNED').length;
          const resolved = userComplaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

          if (q.includes('how many')) {
            responseText = `According to municipal PostgreSQL records: You have raised a total of ${total} complaint(s) (${pending} pending, ${resolved} resolved).`;
          } else if (q.includes('pending')) {
            const pendingList = userComplaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
            if (pendingList.length > 0) {
              const tickets = pendingList.map((c) => `#${c.ticketNumber} (${c.category?.replace(/_/g, ' ') || 'Issue'} - ${c.status})`).join(', ');
              responseText = `Here are your pending complaints: ${tickets}. Assignees are working to complete repairs within official SLA limits.`;
            } else {
              responseText = `Great news! You currently have 0 pending complaints. All your submitted reports have been resolved!`;
            }
          } else if (userComplaints.length > 0) {
            const latest = userComplaints[0];
            responseText = `Your latest complaint is #${latest.ticketNumber} (${latest.category?.replace(/_/g, ' ')}). Current Status: ${latest.status}. Assigned Officer: ${latest.assignedOfficerName || 'Ward Officer'}.`;
          } else {
            responseText = `You currently have 0 complaints in your registry. Click 'Raise Complaint' to submit your first report!`;
          }
        } catch {
          responseText = `You can view all your active complaints and live status timelines on the 'My Complaints' page.`;
        }
      } else if (q.includes('repair') || q.includes('days') || q.includes('sla') || q.includes('how long') || q.includes('pothole')) {
        responseText = `Official Municipal Resolution Timelines (SLA):\n• High Priority (Critical damage/leaks): Within 24 hours\n• Medium Priority (Potholes/Garbage): 2 to 5 working days\n• Low Priority (Minor repairs): 5 to 10 working days\nResolution depends on issue severity and weather conditions.`;
      } else if (q.includes('garbage') || q.includes('waste') || q.includes('trash')) {
        responseText = `For garbage accumulation or missed door-to-door collection: File a report under 'Garbage Accumulation' category. Ward sanitation trucks will be dispatched within 4 hours.`;
      } else if (q.includes('water') || q.includes('leak')) {
        responseText = `For major water pipeline bursts or contaminated supply: Please report immediately under 'Water Leakage' or call the Water Board Helpline: 155313.`;
      } else if (q.includes('contact') || q.includes('emergency') || q.includes('helpline')) {
        responseText = `Emergency Municipal Helplines:\n• Toll-Free Control Room: 1800-425-1999\n• Water Supply Emergency: 155313\n• Electricity Board: 1912\n• Disaster Helpline: 1070`;
      } else if (q.includes('password') || q.includes('reset') || q.includes('account')) {
        responseText = `To reset your password: Go to 'My Profile' -> 'Change Password', or click 'Forgot Password?' on the login screen to verify via Gmail OTP.`;
      } else {
        responseText = `Thank you for your question about "${query}". I am trained on CivicVision AI municipal workflows! You can easily manage your reports using the menu or contact municipal control at 1800-425-1999.`;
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
      }, 500);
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

              <MenuItem onClick={handleLogout} sx={{ color: '#DC2626' }}>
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
          },
        }}
      >
        <Box sx={{ py: 2, px: 1.5 }}>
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

          {/* Quick Action Suggestion Chips */}
          <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1, display: 'block' }}>
              Suggested Queries:
            </Typography>
            <Stack direction="row" spacing={0.8} sx={{ overflowX: 'auto', pb: 0.5 }}>
              {[
                'How many complaints have I raised?',
                'Show my pending complaints',
                'How many days does it take to repair a pothole?',
                'Emergency contacts',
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
    </Box>
  );
};
