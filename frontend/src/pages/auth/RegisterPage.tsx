import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
  Stack,
  Paper,
  Container,
  Grid,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Building2,
  ShieldCheck,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { authService } from '../../services/authService';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

/* ─────────────── 6-Digit Individual OTP Input ─────────────── */
const OtpDigitInputs: React.FC<{
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled }) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = value.padEnd(OTP_LENGTH, '').split('').slice(0, OTP_LENGTH);

  const focusInput = (idx: number) => {
    if (idx >= 0 && idx < OTP_LENGTH) {
      inputRefs.current[idx]?.focus();
    }
  };

  const handleChange = (idx: number, char: string) => {
    if (!/^\d?$/.test(char)) return;
    const arr = [...digits];
    arr[idx] = char;
    const newVal = arr.join('').replace(/\s/g, '');
    onChange(newVal);
    if (char && idx < OTP_LENGTH - 1) {
      focusInput(idx + 1);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[idx] && idx > 0) {
        focusInput(idx - 1);
      }
      const arr = [...digits];
      arr[idx] = '';
      onChange(arr.join('').replace(/\s/g, ''));
    } else if (e.key === 'ArrowLeft') {
      focusInput(idx - 1);
    } else if (e.key === 'ArrowRight') {
      focusInput(idx + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    onChange(pasted);
    focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  return (
    <Box sx={{ display: 'flex', gap: { xs: 1, sm: 1.5 }, justifyContent: 'center' }}>
      {digits.map((d, idx) => (
        <Box
          key={idx}
          sx={{
            width: { xs: 44, sm: 52 },
            height: { xs: 52, sm: 60 },
          }}
        >
          <input
            ref={(el) => { inputRefs.current[idx] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={d.trim()}
            disabled={disabled}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            style={{
              width: '100%',
              height: '100%',
              textAlign: 'center',
              fontSize: '1.5rem',
              fontWeight: 800,
              fontFamily: "'Inter', monospace",
              border: d.trim() ? '2px solid #2563EB' : '2px solid #CBD5E1',
              borderRadius: 12,
              outline: 'none',
              background: d.trim() ? '#EFF6FF' : '#F8FAFC',
              color: '#1E293B',
              transition: 'all 0.2s ease',
              caretColor: '#2563EB',
            }}
            aria-label={`OTP digit ${idx + 1}`}
          />
        </Box>
      ))}
    </Box>
  );
};

/* ─────────────── Countdown Timer Component ─────────────── */
const CountdownTimer: React.FC<{ seconds: number; total: number }> = ({ seconds, total }) => {
  const progress = (seconds / total) * 100;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: 'center' }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={progress}
          size={40}
          thickness={4}
          sx={{ color: seconds <= 10 ? '#DC2626' : '#2563EB' }}
        />
        <Box
          sx={{
            top: 0, left: 0, bottom: 0, right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Timer size={16} color={seconds <= 10 ? '#DC2626' : '#2563EB'} />
        </Box>
      </Box>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 700,
          fontFamily: "'Inter', monospace",
          color: seconds <= 10 ? '#DC2626' : '#475569',
        }}
      >
        {mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`}
      </Typography>
    </Box>
  );
};

/* ─────────────── Register Page ─────────────── */
export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  // Registration Form State
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');

  // Password Visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtpHint, setGeneratedOtpHint] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // UI Feedback State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Live Resend OTP Cooldown Timer
  useEffect(() => {
    let timer: any;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Handle Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!fullName.trim()) {
      setError('Full Name is required');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (!phoneNumber.trim()) {
      setError('Mobile Number is required');
      return;
    }
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match');
      return;
    }

    try {
      setLoading(true);
      const otp = await authService.sendRegistrationOtp(email.trim());
      setGeneratedOtpHint(otp);
      setOtpCode('');
      setStep(2);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMsg(`6-Digit OTP code sent to ${email.trim()}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to send OTP code. Please check details.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    try {
      setLoading(true);
      const otp = await authService.sendRegistrationOtp(email.trim());
      setGeneratedOtpHint(otp);
      setOtpCode('');
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMsg(`A new 6-Digit OTP has been sent to ${email.trim()}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 2: Verify OTP & Create Account
  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!otpCode.trim() || otpCode.trim().length !== OTP_LENGTH) {
      setError(`Please enter a valid ${OTP_LENGTH}-digit OTP code.`);
      return;
    }

    try {
      setLoading(true);
      await authService.register({
        fullName,
        email: email.trim(),
        phoneNumber,
        password,
        address,
        otpCode: otpCode.trim(),
      });

      setSuccessMsg('Account created successfully! Redirecting to Login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Invalid or expired OTP. Please try again.');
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
          {/* Left Panel: Municipal Portal Info & Branding */}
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
              {/* Header Logo */}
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
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B' }}>
                    CivicVision <span style={{ color: '#2563EB' }}>AI</span>
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                    Citizen Self-Service Registration
                  </Typography>
                </Box>
              </Box>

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
                Join Your Digital Smart City Community
              </Typography>

              <Typography variant="body1" sx={{ color: '#475569', mb: 4, lineHeight: 1.6 }}>
                Register your verified citizen account to submit complaints, track real-time resolution timelines, and access official municipal AI services.
              </Typography>

              {/* Registration Benefits */}
              <Stack spacing={2} sx={{ mb: 4 }}>
                {[
                  { title: 'Instant 6-Digit Email OTP Verification', desc: 'Secure 5-minute time-bound OTP verification' },
                  { title: 'Personalized Citizen Resolution Portal', desc: 'Track ticket status, officer notes & photo proof' },
                  { title: 'Encrypted & Confidential Data Protection', desc: 'BCrypt password hashing & privacy controls' },
                ].map((b, i) => (
                  <Paper
                    key={i}
                    elevation={0}
                    sx={{ p: 2, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      ✓ {b.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      {b.desc}
                    </Typography>
                  </Paper>
                ))}
              </Stack>

              {/* Step indicator */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Box
                    sx={{
                      width: 28, height: 28, borderRadius: '50%',
                      bgcolor: '#2563EB', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700,
                    }}
                  >
                    1
                  </Box>
                  <Box sx={{ flex: 1, height: 3, bgcolor: step === 2 ? '#2563EB' : '#CBD5E1', borderRadius: 2, transition: 'background 0.3s' }} />
                  <Box
                    sx={{
                      width: 28, height: 28, borderRadius: '50%',
                      bgcolor: step === 2 ? '#2563EB' : '#CBD5E1',
                      color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700,
                      transition: 'background 0.3s',
                    }}
                  >
                    2
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700 }}>Personal Details</Typography>
                  <Typography variant="caption" sx={{ color: step === 2 ? '#2563EB' : '#94A3B8', fontWeight: 700, transition: 'color 0.3s' }}>Verify OTP</Typography>
                </Box>
              </Box>
            </Box>

            <Button
              startIcon={<ArrowLeft size={18} />}
              onClick={() => navigate('/login')}
              sx={{ color: '#475569', textTransform: 'none', fontWeight: 600, alignSelf: 'flex-start' }}
            >
              Back to Portal Login
            </Button>
          </Grid>

          {/* Right Panel: Step 1 Details / Step 2 OTP Verification */}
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
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mb: 0.5 }}>
                {step === 1 ? 'Create Citizen Account' : 'Verify Email OTP'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
                {step === 1
                  ? 'Fill out your personal details to receive your 6-digit verification code.'
                  : `Enter the 6-digit OTP sent to ${email}`}
              </Typography>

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

              {/* STEP 1: Personal Details Form */}
              {step === 1 && (
                <form onSubmit={handleSendOtp}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Full Name *
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <User size={18} color="#64748B" />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Email Address *
                      </Typography>
                      <TextField
                        fullWidth
                        type="email"
                        placeholder="citizen@example.com"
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
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Mobile Number *
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="+91 9876543210"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Phone size={18} color="#64748B" />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Password * (Min 8 chars)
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
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Confirm Password *
                      </Typography>
                      <TextField
                        fullWidth
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Lock size={18} color="#64748B" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.5, display: 'block' }}>
                        Residential Address (Optional)
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="Flat / House No, Street, Ward, Area, City"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <MapPin size={18} color="#64748B" />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>
                  </Grid>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
                    endIcon={!loading && <ArrowRight size={18} />}
                    sx={{
                      mt: 3,
                      py: 1.5,
                      borderRadius: 2.5,
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: '1rem',
                      bgcolor: '#2563EB',
                      '&:hover': { bgcolor: '#1D4ED8' },
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Send 6-Digit OTP'}
                  </Button>
                </form>
              )}

              {/* STEP 2: OTP Verification Form */}
              {step === 2 && (
                <form onSubmit={handleVerifyAndRegister}>
                  <Stack spacing={3}>
                    {/* Dev OTP Hint */}
                    {generatedOtpHint && (
                      <Paper
                        elevation={0}
                        sx={{ p: 2, bgcolor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 2.5 }}
                      >
                        <Typography variant="caption" sx={{ color: '#1E40AF', fontWeight: 700, display: 'block' }}>
                          🔑 Development OTP Hint:
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 800, color: '#1E3A8A', fontFamily: 'monospace' }}>
                          Your 6-Digit Verification Code is: [{generatedOtpHint}]
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Valid for 5 minutes. (Stored in PostgreSQL `otp_verifications`)
                        </Typography>
                      </Paper>
                    )}

                    {/* OTP Input Label */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ color: '#334155', fontWeight: 700, mb: 2, display: 'block', textAlign: 'center' }}
                      >
                        Enter 6-Digit OTP Code
                      </Typography>

                      {/* 6 Individual Digit Boxes */}
                      <OtpDigitInputs
                        value={otpCode}
                        onChange={setOtpCode}
                        disabled={loading}
                      />
                    </Box>

                    {/* Countdown Timer */}
                    {resendCooldown > 0 && (
                      <CountdownTimer seconds={resendCooldown} total={RESEND_COOLDOWN_SECONDS} />
                    )}

                    {/* Verify Button */}
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading || otpCode.length !== OTP_LENGTH}
                      endIcon={!loading && <ShieldCheck size={20} />}
                      sx={{
                        py: 1.6,
                        borderRadius: 2.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '1.05rem',
                        bgcolor: '#2563EB',
                        '&:hover': { bgcolor: '#1D4ED8' },
                        '&.Mui-disabled': {
                          bgcolor: '#94A3B8',
                          color: '#fff',
                        },
                      }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP & Create Account'}
                    </Button>

                    {/* Edit / Resend actions */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Button
                        variant="text"
                        onClick={() => { setStep(1); setError(null); setSuccessMsg(null); }}
                        startIcon={<ArrowLeft size={16} />}
                        sx={{ textTransform: 'none', color: '#64748B' }}
                      >
                        Edit Information
                      </Button>

                      <Button
                        variant="text"
                        onClick={handleResendOtp}
                        disabled={resendCooldown > 0 || loading}
                        startIcon={<RotateCcw size={16} />}
                        sx={{ textTransform: 'none', fontWeight: 600, color: '#2563EB' }}
                      >
                        {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
                      </Button>
                    </Box>
                  </Stack>
                </form>
              )}
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
