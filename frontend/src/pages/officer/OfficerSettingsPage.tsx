import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Switch,
  FormControlLabel,
  Button,
  TextField,
  Divider,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
} from '@mui/material';
import { Settings, Moon, Globe, Bell, Lock, CheckCircle2 } from 'lucide-react';
import { useThemeContext } from '../../context/ThemeContext';
import { useLanguageContext, LanguageCode } from '../../context/LanguageContext';

export const OfficerSettingsPage: React.FC = () => {
  const { mode, toggleTheme } = useThemeContext();
  const { language, setLanguage } = useLanguageContext();

  const [notifSms, setNotifSms] = useState(true);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSla, setNotifSla] = useState(true);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    setSuccessMsg('Password updated successfully!');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Officer Portal Settings
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Manage your portal theme, language, dispatch notifications, and security credentials.
        </Typography>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* Appearance & Language */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
            Appearance & Language
          </Typography>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={<Switch checked={mode === 'dark'} onChange={toggleTheme} color="primary" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Moon size={18} />
                    <Typography variant="body1" sx={{ fontWeight: 700 }}>Dark Mode Interface</Typography>
                  </Box>
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Portal Language</InputLabel>
                <Select value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} label="Portal Language" sx={{ borderRadius: 2.5 }}>
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="hi">हिंदी (Hindi)</MenuItem>
                  <MenuItem value="te">తెలుగు (Telugu)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Notification Preferences */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
            Dispatch Notification Preferences
          </Typography>
          <Stack spacing={1}>
            <FormControlLabel
              control={<Switch checked={notifSla} onChange={(e) => setNotifSla(e.target.checked)} color="primary" />}
              label="Urgent SLA Breach Warning Push Notifications"
            />
            <FormControlLabel
              control={<Switch checked={notifSms} onChange={(e) => setNotifSms(e.target.checked)} color="primary" />}
              label="SMS Alerts for Emergency High Priority Tasks"
            />
            <FormControlLabel
              control={<Switch checked={notifEmail} onChange={(e) => setNotifEmail(e.target.checked)} color="primary" />}
              label="Daily Dispatch Report Email Summaries"
            />
          </Stack>
        </Paper>

        {/* Security / Password */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
            Security & Password Management
          </Typography>

          <form onSubmit={handleChangePassword}>
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="password"
                  label="Current Password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="password"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="password"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" startIcon={<Lock size={18} />} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB' }}>
                  Update Password
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Stack>
    </Container>
  );
};
