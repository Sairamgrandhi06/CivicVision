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
  Button,
  Select,
  FormControl,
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
  Paper,
} from '@mui/material';
import {
  Menu as MenuIcon,
  LayoutDashboard,
  ClipboardList,
  Map,
  Calendar,
  Bell,
  TrendingUp,
  FileText,
  User,
  Settings,
  HelpCircle,
  LogOut,
  Building2,
  Globe,
  Bot,
  Send,
  X,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { notificationService } from '../../services/notificationService';
import { officerService, SpecializedOfficerProfile } from '../../services/officerService';
import { analyzeOfficerQuery } from '../../services/officerAiKnowledge';
import { useLanguageContext, LanguageCode } from '../../context/LanguageContext';
import { useThemeContext } from '../../context/ThemeContext';

export const OfficerLayout: React.FC = () => {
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

  // Active Specialized Officer Profile Switcher (Requirement 8 & 13)
  const [officers, setOfficers] = useState<SpecializedOfficerProfile[]>([]);
  const [activeOfficerId, setActiveOfficerId] = useState<string>(() => {
    return localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
  });

  useEffect(() => {
    officerService.getSpecializedOfficers().then((list) => setOfficers(list));
  }, []);

  const activeOfficer = officers.find((o) => o.id === activeOfficerId) || officers[0];

  const handleOfficerSwitch = (newId: string) => {
    setActiveOfficerId(newId);
    localStorage.setItem('civicvision_active_officer_id', newId);
    window.dispatchEvent(new CustomEvent('officer_profile_changed', { detail: newId }));
  };

  // Field Officer AI Assistant Drawer
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    {
      sender: 'bot',
      text: `Greetings ${activeOfficer?.fullName || 'Officer Rajesh'}! I am CivicBot AI, your trained municipal dispatch assistant for ${activeOfficer?.departmentName || 'Roads Department'}. Ask me to prioritize tickets, generate inspection remarks, or route department dispatches!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const NAV_ITEMS = [
    { label: t('offDashboard'), path: '/officer/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: t('offAssignedComplaints'), path: '/officer/assignments', icon: <ClipboardList size={20} /> },
    { label: t('offComplaintMap'), path: '/officer/map', icon: <Map size={20} /> },
    { label: t('offDailySchedule'), path: '/officer/schedule', icon: <Calendar size={20} /> },
    { label: t('offNotifications'), path: '/officer/notifications', icon: <Bell size={20} /> },
    { label: t('offPerformance'), path: '/officer/performance', icon: <TrendingUp size={20} /> },
    { label: t('offReports'), path: '/officer/reports', icon: <FileText size={20} /> },
    { label: t('offProfile'), path: '/officer/profile', icon: <User size={20} /> },
    { label: t('offSettings'), path: '/officer/settings', icon: <Settings size={20} /> },
    { label: t('offHelp'), path: '/officer/help', icon: <HelpCircle size={20} /> },
  ];

  // Fetch unread notifications
  const { data: rawUnreadNotifs } = useQuery({
    queryKey: ['officerUnreadNotifs'],
    queryFn: async () => {
      try {
        return await notificationService.getUnreadNotifications();
      } catch {
        return [];
      }
    },
    refetchInterval: 6000,
  });

  const unreadNotifs = rawUnreadNotifs || [];

  const handleOpenLogoutConfirm = () => {
    setUserMenuAnchor(null);
    setLogoutConfirmOpen(true);
  };

  const handleLogoutConfirm = () => {
    setLogoutConfirmOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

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
      const assignments = await officerService.getAssignments(activeOfficer?.departmentCode);
      const aiResponse = analyzeOfficerQuery(query, assignments);

      setTimeout(() => {
        setAiMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: aiResponse.formattedText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setIsTyping(false);
      }, 600);
    } catch {
      setIsTyping(false);
    }
  };

  const drawerWidth = 260;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* App Topbar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton color="inherit" onClick={() => setDrawerOpen(!drawerOpen)} edge="start">
              <MenuIcon size={22} />
            </IconButton>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                bgcolor: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Building2 size={22} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1, color: '#2563EB' }}>
                CivicVision AI
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 0.5 }}>
                {t('offOfficerTitle')}
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            {/* SPECIALIZED DEPARTMENT OFFICER SWITCHER (Requirement 8 & 10) */}
            {officers.length > 0 && (
              <FormControl size="small" variant="outlined" sx={{ minWidth: 200, display: { xs: 'none', md: 'block' } }}>
                <Select
                  value={activeOfficerId}
                  onChange={(e) => handleOfficerSwitch(e.target.value)}
                  startAdornment={<Briefcase size={16} style={{ marginRight: 6, color: '#2563EB' }} />}
                  sx={{ fontSize: '0.82rem', fontWeight: 800, borderRadius: 2.5, bgcolor: 'action.hover' }}
                >
                  {officers.map((o) => (
                    <MenuItem key={o.id} value={o.id} sx={{ fontSize: '0.82rem', fontWeight: 700 }}>
                      {o.fullName} ({o.departmentName})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {/* Theme Toggle */}
            <Tooltip title={mode === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              <IconButton onClick={toggleTheme} color="inherit">
                {mode === 'dark' ? <Sun size={20} color="#F59E0B" /> : <Moon size={20} color="#475569" />}
              </IconButton>
            </Tooltip>

            {/* Language Selector */}
            <FormControl size="small" variant="standard" sx={{ minWidth: 100 }}>
              <Select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                disableUnderline
                startAdornment={<Globe size={16} style={{ marginRight: 6 }} />}
                sx={{ fontSize: '0.85rem', fontWeight: 700 }}
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="hi">हिंदी (Hindi)</MenuItem>
                <MenuItem value="te">తెలుగు (Telugu)</MenuItem>
              </Select>
            </FormControl>

            {/* Notification Bell */}
            <Tooltip title="Officer Notifications">
              <IconButton color="inherit" onClick={(e) => setNotifMenuAnchor(e.currentTarget)}>
                <Badge badgeContent={unreadNotifs.length} color="error">
                  <Bell size={20} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Active Officer Profile Badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', pl: 1 }} onClick={(e) => setUserMenuAnchor(e.currentTarget)}>
              <Avatar src={activeOfficer?.photoUrl} sx={{ bgcolor: '#2563EB', width: 36, height: 36, fontWeight: 800, fontSize: '0.9rem' }}>
                {activeOfficer?.fullName ? activeOfficer.fullName.charAt(0) : 'R'}
              </Avatar>
              <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  {activeOfficer?.fullName || 'Officer Rajesh Kumar'}
                </Typography>
                <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700 }}>
                  {activeOfficer?.departmentName || 'Roads Department'}
                </Typography>
              </Box>
            </Box>

            {/* Officer Menu Dropdown */}
            <Menu anchorEl={userMenuAnchor} open={Boolean(userMenuAnchor)} onClose={() => setUserMenuAnchor(null)} PaperProps={{ sx: { borderRadius: 3, mt: 1, minWidth: 220 } }}>
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{activeOfficer?.fullName || 'Officer Rajesh Kumar'}</Typography>
                <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700, display: 'block' }}>
                  {activeOfficer?.designation}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{activeOfficer?.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { setUserMenuAnchor(null); navigate('/officer/profile'); }}>
                <ListItemIcon><User size={18} /></ListItemIcon>
                <ListItemText primary={t('offProfile')} />
              </MenuItem>
              <MenuItem onClick={() => { setUserMenuAnchor(null); navigate('/officer/settings'); }}>
                <ListItemIcon><Settings size={18} /></ListItemIcon>
                <ListItemText primary={t('offSettings')} />
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleOpenLogoutConfirm} sx={{ color: 'error.main' }}>
                <ListItemIcon><LogOut size={18} color="#EF4444" /></ListItemIcon>
                <ListItemText primary={t('offLogout')} />
              </MenuItem>
            </Menu>

            {/* Notifications Menu Dropdown */}
            <Menu anchorEl={notifMenuAnchor} open={Boolean(notifMenuAnchor)} onClose={() => setNotifMenuAnchor(null)} PaperProps={{ sx: { borderRadius: 3, mt: 1, width: 340 } }}>
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Officer Alerts</Typography>
                <Chip label={`${unreadNotifs.length} New`} size="small" color="primary" sx={{ fontWeight: 700 }} />
              </Box>
              <Divider />
              {unreadNotifs.length > 0 ? (
                unreadNotifs.slice(0, 4).map((n) => (
                  <MenuItem key={n.id} onClick={() => { setNotifMenuAnchor(null); navigate('/officer/notifications'); }} sx={{ py: 1.5 }}>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{n.title}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{n.messageBody}</Typography>
                    </Box>
                  </MenuItem>
                ))
              ) : (
                <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                  <Typography variant="body2">No unread officer alerts.</Typography>
                </Box>
              )}
              <Divider />
              <Box sx={{ p: 1, textAlign: 'center' }}>
                <Button size="small" fullWidth onClick={() => { setNotifMenuAnchor(null); navigate('/officer/notifications'); }}>
                  View All Alerts
                </Button>
              </Box>
            </Menu>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Responsive Collapsible Sidebar */}
      <Drawer
        variant="persistent"
        open={drawerOpen}
        sx={{
          width: drawerOpen ? drawerWidth : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
            borderRight: '1px solid',
            borderColor: 'divider',
            mt: '64px',
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <Box sx={{ overflowY: 'auto', flexGrow: 1, py: 2, px: 1.5 }}>
          <List disablePadding>
            {NAV_ITEMS.map((item) => {
              const active = location.pathname === item.path;
              return (
                <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    selected={active}
                    sx={{
                      borderRadius: 2.5,
                      py: 1.2,
                      px: 2,
                      color: active ? '#2563EB' : 'text.primary',
                      bgcolor: active ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                      '&:hover': {
                        bgcolor: active ? 'rgba(37, 99, 235, 0.15)' : 'action.hover',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ color: active ? '#2563EB' : 'text.secondary', minWidth: 38 }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: active ? 800 : 600, fontSize: '0.9rem' }} />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>

        {/* Fixed Bottom Sidebar Logout Button */}
        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<LogOut size={18} color="#EF4444" />}
            onClick={handleOpenLogoutConfirm}
            sx={{
              borderRadius: 2.5,
              fontWeight: 800,
              textTransform: 'none',
              py: 1.2,
              borderColor: '#EF4444',
              color: '#EF4444',
              '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)', borderColor: '#DC2626' },
            }}
          >
            {t('offLogout')}
          </Button>
        </Box>
      </Drawer>

      {/* Main Content Viewport */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: '64px',
          transition: 'margin 0.2s ease',
          width: drawerOpen ? `calc(100% - ${drawerWidth}px)` : '100%',
        }}
      >
        <Outlet />
      </Box>

      {/* Floating Field Officer CivicBot FAB */}
      <Fab
        color="primary"
        onClick={() => setAiChatOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          bgcolor: '#2563EB',
          boxShadow: '0 4px 20px rgba(37,99,235,0.4)',
          '&:hover': { bgcolor: '#1D4ED8' },
        }}
      >
        <Bot size={26} />
      </Fab>

      {/* Officer AI CivicBot Chat Drawer */}
      <Drawer anchor="right" open={aiChatOpen} onClose={() => setAiChatOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 0 } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ p: 2.5, bgcolor: '#1E293B', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Sparkles size={22} color="#60A5FA" />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1rem' }}>CivicBot Officer AI</Typography>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>{activeOfficer?.departmentName} AI Assistant</Typography>
              </Box>
            </Box>
            <IconButton onClick={() => setAiChatOpen(false)} sx={{ color: '#FFFFFF' }}>
              <X size={20} />
            </IconButton>
          </Box>

          {/* Preset Prompts */}
          <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}>
              DEPARTMENT DISPATCH PROMPTS:
            </Typography>
            <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
              <Chip label="Which complaint first?" onClick={() => handleSendChatMessage('Which complaint should I attend first?')} size="small" clickable sx={{ fontWeight: 700 }} />
              <Chip label="Generate inspection remarks" onClick={() => handleSendChatMessage('Generate inspection remarks for field report')} size="small" clickable sx={{ fontWeight: 700 }} />
              <Chip label="Check SLA warnings" onClick={() => handleSendChatMessage('Which complaint is nearing SLA?')} size="small" clickable sx={{ fontWeight: 700 }} />
            </Stack>
          </Box>

          {/* Messages */}
          <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {aiMessages.map((msg, i) => (
              <Box key={i} sx={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '92%' }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: msg.sender === 'user' ? '#2563EB' : 'action.hover',
                    color: msg.sender === 'user' ? '#FFFFFF' : 'text.primary',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '0.88rem', whiteSpace: 'pre-line', lineHeight: 1.6 }}>{msg.text}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', mt: 1, opacity: 0.7, fontSize: '0.7rem' }}>
                    {msg.time}
                  </Typography>
                </Paper>
              </Box>
            ))}

            {isTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                <CircularProgress size={16} />
                <Typography variant="caption">CivicBot is analyzing department routing data...</Typography>
              </Box>
            )}
          </Box>

          {/* Input Box */}
          <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth
                size="small"
                placeholder="Ask CivicBot municipal assistant..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSendChatMessage(); }}
              />
              <IconButton onClick={() => handleSendChatMessage()} sx={{ bgcolor: '#2563EB', color: '#FFFFFF', '&:hover': { bgcolor: '#1D4ED8' } }}>
                <Send size={18} />
              </IconButton>
            </Stack>
          </Box>
        </Box>
      </Drawer>

      {/* Logout Confirmation Dialog */}
      <Dialog open={logoutConfirmOpen} onClose={() => setLogoutConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>{t('offLogoutConfirmTitle')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1">{t('offLogoutConfirmMsg')}</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setLogoutConfirmOpen(false)} color="inherit" sx={{ fontWeight: 700 }}>
            {t('offCancel')}
          </Button>
          <Button onClick={handleLogoutConfirm} color="error" variant="contained" sx={{ borderRadius: 2.5, fontWeight: 700 }}>
            {t('offLogout')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
