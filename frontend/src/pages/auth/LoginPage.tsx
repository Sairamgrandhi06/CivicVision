import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
  Checkbox,
  FormControlLabel,
  Link,
  Stack,
  Paper,
  Container,
  Grid,
  CircularProgress
} from '@mui/material';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Building2,
  User,
  ShieldAlert,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  FileText,
  Clock,
  Cpu
} from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';

type RoleType = 'CITIZEN' | 'OFFICER' | 'ADMIN';

export const LoginPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<RoleType>('CITIZEN');
  const [email, setEmail] = useState('citizen@civicvision.ai');
  const [password, setPassword] = useState('Citizen@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  // Role Selection Handler
  const handleRoleSelect = (role: RoleType) => {
    setSelectedRole(role);
    setError(null);

    if (role === 'CITIZEN') {
      setEmail('citizen@civicvision.ai');
      setPassword('Citizen@123');
    } else if (role === 'OFFICER') {
      setEmail('officer@civicvision.ai');
      setPassword('Officer@123');
    } else if (role === 'ADMIN') {
      setEmail('admin@civicvision.ai');
      setPassword('Admin@123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setShake(false);

    if (!email.trim()) {
      setError('Please enter your email address.');
      setShake(true);
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      setShake(true);
      return;
    }

    setLoading(true);

    try {
      const data = await authService.login(email.trim(), password);
      setAuth(data.user, data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      setSuccessMsg(`Welcome back, ${data.user.fullName || data.user.email}! Redirecting...`);

      setTimeout(() => {
        const roles = data.user.roles || [];
        if (roles.includes('ROLE_ADMIN')) {
          navigate('/admin/dashboard');
        } else if (roles.includes('ROLE_FIELD_OFFICER')) {
          navigate('/officer/dashboard');
        } else {
          navigate('/citizen/dashboard');
        }
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please check credentials.');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        bgcolor: '#F8FAFC',
        display: 'flex',
        alignItems: 'center',
        justify: 'center',
        fontFamily: "'Inter', sans-serif",
        py: { xs: 3, md: 5 },
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={0}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
            border: '1px solid #E2E8F0',
            bgcolor: '#FFFFFF',
          }}
        >
          {/* Left Panel: Clean Municipal Branding & City Illustration */}
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              bgcolor: '#F1F5F9',
              p: { xs: 4, md: 5 },
              display: 'flex',
              flexDirection: 'column',
              justify: 'space-between',
              borderRight: { md: '1px solid #E2E8F0' },
            }}
          >
            <Box>
              {/* CivicVision Logo Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
                <Box
                  sx={{
                    p: 1.2,
                    borderRadius: 2.5,
                    bgcolor: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <Building2 size={26} color="#FFFFFF" />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', tracking: '-0.02em' }}>
                    CivicVision <span style={{ color: '#2563EB' }}>AI</span>
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                    Municipal Governance Portal
                  </Typography>
                </Box>
              </Box>

              {/* Title & Short Description */}
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: '#1E293B',
                  mb: 2,
                  lineHeight: 1.3,
                  fontSize: { xs: '1.6rem', md: '1.9rem' },
                }}
              >
                Smart Municipal Complaint Management System
              </Typography>

              <Typography variant="body1" sx={{ color: '#475569', mb: 4, lineHeight: 1.6 }}>
                Report civic issues, track progress, and help build a smarter city with AI.
              </Typography>

              {/* Modern City & Civic Illustration Vector */}
              <Box
                sx={{
                  p: 3,
                  bgcolor: '#FFFFFF',
                  borderRadius: 3,
                  border: '1px solid #E2E8F0',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
                }}
              >
                <svg
                  viewBox="0 0 400 220"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ width: '100%', height: 'auto', maxHeight: 180 }}
                >
                  <rect width="400" height="220" rx="16" fill="#EFF6FF" />
                  <path d="M40 180H360" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                  <rect x="70" y="80" width="50" height="100" rx="4" fill="#2563EB" opacity="0.85" />
                  <rect x="130" y="50" width="70" height="130" rx="4" fill="#1D4ED8" />
                  <rect x="210" y="90" width="55" height="90" rx="4" fill="#3B82F6" opacity="0.9" />
                  <rect x="275" y="110" width="50" height="70" rx="4" fill="#60A5FA" opacity="0.8" />
                  {/* Windows */}
                  <rect x="85" y="100" width="8" height="12" rx="1" fill="#FFFFFF" />
                  <rect x="100" y="100" width="8" height="12" rx="1" fill="#FFFFFF" />
                  <rect x="145" y="70" width="10" height="15" rx="1" fill="#FFFFFF" />
                  <rect x="175" y="70" width="10" height="15" rx="1" fill="#FFFFFF" />
                  <rect x="145" y="100" width="10" height="15" rx="1" fill="#FFFFFF" />
                  <rect x="175" y="100" width="10" height="15" rx="1" fill="#FFFFFF" />
                  <circle cx="200" cy="35" r="14" fill="#F59E0B" />
                  <path d="M190 35H210M200 25V45" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600, mt: 1.5 }}>
                  🏛️ Digital City Administration & Public Service Portal
                </Typography>
              </Box>
            </Box>

            {/* Bottom Footer Note */}
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 4, textAlign: 'center', display: 'block' }}>
              © 2026 CivicVision AI • Official Municipal Services Platform
            </Typography>
          </Grid>

          {/* Right Panel: Clean White Login Portal */}
          <Grid
            item
            xs={12}
            md={7}
            sx={{
              p: { xs: 4, md: 5 },
              bgcolor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              justify: 'center',
            }}
          >
            <Box
              sx={{
                animation: shake ? 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both' : 'none',
                '@keyframes shake': {
                  '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
                  '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
                  '30%, 50%, 70%': { transform: 'translate3d(-4px, 0, 0)' },
                  '40%, 60%': { transform: 'translate3d(4px, 0, 0)' },
                },
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mb: 0.5 }}>
                Portal Sign In
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
                Select your user role and enter your portal credentials below.
              </Typography>

              {/* 4. Select Login Type Section */}
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 700, mb: 1.5, display: 'block', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Select Login Type
              </Typography>

              <Grid container spacing={1.5} sx={{ mb: 3.5 }}>
                {[
                  { id: 'CITIZEN' as RoleType, label: 'Citizen', icon: <User size={20} /> },
                  { id: 'OFFICER' as RoleType, label: 'Field Officer', icon: <Briefcase size={20} /> },
                  { id: 'ADMIN' as RoleType, label: 'Administrator', icon: <ShieldAlert size={20} /> },
                ].map((role) => {
                  const isSelected = selectedRole === role.id;
                  return (
                    <Grid item xs={4} key={role.id}>
                      <Paper
                        elevation={0}
                        onClick={() => handleRoleSelect(role.id)}
                        sx={{
                          py: 1.8,
                          px: 1,
                          textAlign: 'center',
                          borderRadius: 3,
                          cursor: 'pointer',
                          border: isSelected ? '2px solid #2563EB' : '1px solid #E2E8F0',
                          bgcolor: isSelected ? '#EFF6FF' : '#F8FAFC',
                          color: isSelected ? '#2563EB' : '#475569',
                          transition: 'all 0.2s ease-in-out',
                          boxShadow: isSelected ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none',
                          transform: isSelected ? 'scale(1.02)' : 'none',
                          '&:hover': {
                            borderColor: '#2563EB',
                            bgcolor: isSelected ? '#EFF6FF' : '#FFFFFF',
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.5 }}>
                          {role.icon}
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                          {role.label}
                        </Typography>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>

              {/* Error & Success Feedback Alerts */}
              {error && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              {successMsg && (
                <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }}>
                  {successMsg}
                </Alert>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  {/* Email Field */}
                  <Box>
                    <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.8, display: 'block' }}>
                      Email Address
                    </Typography>
                    <TextField
                      fullWidth
                      type="email"
                      placeholder="name@civicvision.ai"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Mail size={18} color="#64748B" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: '#FFFFFF',
                          borderRadius: 2.5,
                          '& fieldset': { borderColor: '#CBD5E1' },
                          '&:hover fieldset': { borderColor: '#2563EB' },
                          '&.Mui-focused fieldset': { borderColor: '#2563EB' },
                        },
                      }}
                    />
                  </Box>

                  {/* Password Field */}
                  <Box>
                    <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.8, display: 'block' }}>
                      Password
                    </Typography>
                    <TextField
                      fullWidth
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock size={18} color="#64748B" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{ color: '#64748B' }}
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: '#FFFFFF',
                          borderRadius: 2.5,
                          '& fieldset': { borderColor: '#CBD5E1' },
                          '&:hover fieldset': { borderColor: '#2563EB' },
                          '&.Mui-focused fieldset': { borderColor: '#2563EB' },
                        },
                      }}
                    />
                  </Box>

                  {/* Remember Me & Forgot Password */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          sx={{
                            color: '#64748B',
                            '&.Mui-checked': { color: '#2563EB' },
                          }}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: '#475569' }}>Remember me</Typography>}
                    />
                    <Link
                      href="/forgot-password"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/forgot-password');
                      }}
                      variant="body2"
                      sx={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}
                    >
                      Forgot password?
                    </Link>
                  </Box>

                  {/* Sign In Button */}
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    endIcon={!loading && <ArrowRight size={18} />}
                    sx={{
                      py: 1.5,
                      borderRadius: 2.5,
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: '1rem',
                      bgcolor: '#2563EB',
                      boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                      '&:hover': {
                        bgcolor: '#1D4ED8',
                        boxShadow: '0 6px 18px rgba(37, 99, 235, 0.4)',
                      },
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                  </Button>

                  {/* 6. Prominent "Create Citizen Account" Button */}
                  <Button
                    fullWidth
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/register')}
                    sx={{
                      py: 1.4,
                      borderRadius: 2.5,
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: '0.95rem',
                      borderColor: '#2563EB',
                      color: '#2563EB',
                      '&:hover': {
                        borderColor: '#1D4ED8',
                        bgcolor: '#EFF6FF',
                      },
                    }}
                  >
                    Create Citizen Account
                  </Button>
                </Stack>
              </form>

              {/* 7. Three Simple Feature Cards */}
              <Box sx={{ mt: 4 }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, mb: 1.5, display: 'block', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Municipal Service Portal Highlights
                </Typography>
                <Grid container spacing={1.5}>
                  {[
                    { title: 'Report Civic Issues', desc: 'Potholes, garbage, lights & leaks', icon: <FileText size={18} color="#2563EB" /> },
                    { title: 'Track Complaint Status', desc: 'Real-time officer resolution updates', icon: <Clock size={18} color="#2563EB" /> },
                    { title: 'AI-Powered Resolution', desc: 'Automated triage & department routing', icon: <Cpu size={18} color="#2563EB" /> },
                  ].map((feat, i) => (
                    <Grid item xs={12} sm={4} key={i}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          borderRadius: 2.5,
                          bgcolor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          height: '100%',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          {feat.icon}
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B', fontSize: '0.82rem' }}>
                            {feat.title}
                          </Typography>
                        </Box>
                        <Typography variant="caption" sx={{ color: '#64748B', display: 'block', lineHeight: 1.3 }}>
                          {feat.desc}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
