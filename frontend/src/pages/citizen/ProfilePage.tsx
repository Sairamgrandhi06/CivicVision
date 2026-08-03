import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Avatar,
  Button,
  Chip,
  Divider,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  IconButton,
  InputAdornment,
  Stack,
  Card,
  CardContent,
} from '@mui/material';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  ShieldCheck,
  Calendar,
  Clock,
  Camera,
  Edit,
  KeyRound,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';

export const ProfilePage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const accessToken = useAuthStore((state) => state.accessToken);

  // Edit Profile Dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || 'Citizen User');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '+91 9876543210');
  const [address, setAddress] = useState('Flat 402, Green Valley Apartments, Road No 5');
  const [city, setCity] = useState('Hyderabad');
  const [state, setState] = useState('Telangana');
  const [pincode, setPincode] = useState('500081');

  // Change Password Dialog state
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Feedback state
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Profile Photo upload simulate
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      if (user && accessToken) {
        const updatedUser = {
          ...user,
          fullName,
          phoneNumber,
        };
        setAuth(updatedUser, accessToken);
      }
      setSuccessMsg('Profile details updated successfully!');
      setLoading(false);
      setEditOpen(false);
    }, 600);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setAvatarSrc(uploadEvent.target?.result as string);
        setSuccessMsg('Profile photo updated successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newPassword || newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setSuccessMsg('Password changed successfully!');
      setLoading(false);
      setPasswordOpen(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }, 800);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B' }}>
          My Citizen Profile
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B' }}>
          Manage your personal information, address, security credentials, and municipal account status.
        </Typography>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Avatar & Account Summary */}
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 4,
              bgcolor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            }}
          >
            <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
              <Avatar
                src={avatarSrc || undefined}
                sx={{
                  width: 110,
                  height: 110,
                  bgcolor: '#2563EB',
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  mx: 'auto',
                  border: '4px solid #EFF6FF',
                  boxShadow: '0 8px 24px rgba(37, 99, 235, 0.2)',
                }}
              >
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'C'}
              </Avatar>
              <IconButton
                component="label"
                sx={{
                  position: 'absolute',
                  bottom: 4,
                  right: 4,
                  bgcolor: '#2563EB',
                  color: '#FFFFFF',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                  '&:hover': { bgcolor: '#1D4ED8' },
                }}
              >
                <Camera size={16} />
                <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
              </IconButton>
            </Box>

            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {user?.fullName || 'Citizen User'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
              {user?.email || 'citizen@civicvision.ai'}
            </Typography>

            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 3 }}>
              <Chip label="Registered Citizen" size="small" color="primary" sx={{ fontWeight: 700 }} />
              <Chip label="Verified Account" size="small" color="success" icon={<ShieldCheck size={14} />} sx={{ fontWeight: 700 }} />
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1.5} sx={{ textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Calendar size={18} color="#64748B" />
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Member Since</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>January 2026</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Clock size={18} color="#64748B" />
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Last Portal Access</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>Today, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
                </Box>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* Right Column: Full Profile Details & Actions */}
        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 4,
              bgcolor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
                Account Information
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button
                  variant="outlined"
                  startIcon={<Edit size={16} />}
                  onClick={() => setEditOpen(true)}
                  sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
                >
                  Edit Profile
                </Button>
                <Button
                  variant="contained"
                  startIcon={<KeyRound size={16} />}
                  onClick={() => setPasswordOpen(true)}
                  sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
                >
                  Change Password
                </Button>
              </Stack>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: 3, p: 2, bgcolor: '#F8FAFC' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.5 }}>
                    FULL NAME
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <User size={18} color="#2563EB" />
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {user?.fullName || 'Citizen User'}
                    </Typography>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: 3, p: 2, bgcolor: '#F8FAFC' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.5 }}>
                    EMAIL ADDRESS
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Mail size={18} color="#2563EB" />
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {user?.email || 'citizen@civicvision.ai'}
                    </Typography>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: 3, p: 2, bgcolor: '#F8FAFC' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.5 }}>
                    MOBILE NUMBER
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Phone size={18} color="#2563EB" />
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {phoneNumber}
                    </Typography>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: 3, p: 2, bgcolor: '#F8FAFC' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.5 }}>
                    ACCOUNT STATUS
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ShieldCheck size={18} color="#16A34A" />
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#16A34A' }}>
                      Active (Good Standing)
                    </Typography>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card variant="outlined" sx={{ borderRadius: 3, p: 2.5, bgcolor: '#F8FAFC' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 1 }}>
                    RESIDENTIAL ADDRESS DETAILS
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <MapPin size={18} color="#2563EB" style={{ marginTop: 2 }} />
                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#1E293B' }}>
                          {address}
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid item xs={4}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>City</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>{city}</Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>State</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>{state}</Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Pincode</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>{pincode}</Typography>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* Edit Profile Modal */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
        <form onSubmit={handleSaveProfile}>
          <DialogTitle sx={{ fontWeight: 800, color: '#1E293B' }}>Edit Profile Information</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField fullWidth label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              <TextField fullWidth label="Mobile Number" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
              <TextField fullWidth label="Residential Address" value={address} onChange={(e) => setAddress(e.target.value)} multiline rows={2} />
              <Grid container spacing={2}>
                <Grid item xs={4}><TextField fullWidth label="City" value={city} onChange={(e) => setCity(e.target.value)} /></Grid>
                <Grid item xs={4}><TextField fullWidth label="State" value={state} onChange={(e) => setState(e.target.value)} /></Grid>
                <Grid item xs={4}><TextField fullWidth label="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} /></Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setEditOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading} sx={{ textTransform: 'none', borderRadius: 2.5, bgcolor: '#2563EB' }}>
              Save Changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog open={passwordOpen} onClose={() => setPasswordOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
        <form onSubmit={handleChangePasswordSubmit}>
          <DialogTitle sx={{ fontWeight: 800, color: '#1E293B' }}>Change Password</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                type={showPass ? 'text' : 'password'}
                label="Old Password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
              <TextField
                fullWidth
                type={showPass ? 'text' : 'password'}
                label="New Password (Min 8 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <TextField
                fullWidth
                type={showPass ? 'text' : 'password'}
                label="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setPasswordOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading} sx={{ textTransform: 'none', borderRadius: 2.5, bgcolor: '#2563EB' }}>
              Update Password
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};
