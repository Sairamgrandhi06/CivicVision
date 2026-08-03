import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Alert,
} from '@mui/material';
import { Settings, Bell, Globe, Shield, Trash2, CheckCircle2 } from 'lucide-react';
import { useLanguageContext, LanguageCode } from '../../context/LanguageContext';
import { useThemeContext } from '../../context/ThemeContext';

export const SettingsPage: React.FC = () => {
  const { language, setLanguage, t } = useLanguageContext();
  const { mode, toggleTheme, setMode } = useThemeContext();

  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSaveSettings = () => {
    setSavedMsg('Settings and portal preferences saved successfully!');
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Portal Settings & Preferences
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Customize notification alerts, display theme, language, and security preferences.
        </Typography>
      </Box>

      {savedMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSavedMsg(null)}>
          {savedMsg}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* Notification Preferences */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Bell size={20} color="#2563EB" />
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
              Notification Preferences
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Choose how you receive status updates and officer progress alerts.
          </Typography>

          <Stack spacing={1}>
            <FormControlLabel
              control={<Switch checked={emailNotifs} onChange={(e) => setEmailNotifs(e.target.checked)} color="primary" />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Email Alerts (Gmail OTP & SLA Updates)</Typography>}
            />
            <FormControlLabel
              control={<Switch checked={smsNotifs} onChange={(e) => setSmsNotifs(e.target.checked)} color="primary" />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>SMS Notifications</Typography>}
            />
            <FormControlLabel
              control={<Switch checked={pushNotifs} onChange={(e) => setPushNotifs(e.target.checked)} color="primary" />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>In-App Push Notifications</Typography>}
            />
          </Stack>
        </Paper>

        {/* Display & Language */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Globe size={20} color="#2563EB" />
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
              Language & Regional Display
            </Typography>
          </Box>

          <Stack spacing={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('langSelect')}</InputLabel>
              <Select
                value={language}
                label={t('langSelect')}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                sx={{ borderRadius: 2.5 }}
              >
                <MenuItem value="en">English (Default)</MenuItem>
                <MenuItem value="te">తెలుగు (Telugu)</MenuItem>
                <MenuItem value="hi">हिन्दी (Hindi)</MenuItem>
              </Select>
            </FormControl>

            <FormControlLabel
              control={<Switch checked={mode === 'dark'} onChange={() => toggleTheme()} color="primary" />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>{t('themeLightDark')}</Typography>}
            />
          </Stack>
        </Paper>

        {/* Privacy & Account Deletion */}
        <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Shield size={20} color="#DC2626" />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#DC2626' }}>
              Privacy & Data Controls
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Manage account deletion or request export of reported civic records.
          </Typography>

          <Button
            variant="outlined"
            color="error"
            startIcon={<Trash2 size={16} />}
            onClick={() => alert('Account deletion request submitted to Municipal Admin for security verification.')}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
          >
            Request Account Deletion
          </Button>
        </Paper>

        <Box sx={{ textAlign: 'right' }}>
          <Button
            variant="contained"
            onClick={handleSaveSettings}
            sx={{ py: 1.5, px: 4, borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
          >
            Save All Preferences
          </Button>
        </Box>
      </Stack>
    </Container>
  );
};
