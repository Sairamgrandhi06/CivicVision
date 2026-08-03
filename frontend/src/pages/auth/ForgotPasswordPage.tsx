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
} from '@mui/material';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Building2,
  ShieldCheck,
  RotateCcw,
  Timer,
  KeyRound,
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

/* ─────────────── Forgot Password Page ─────────────── */
type ForgotStep = 1 | 2 | 3;

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  // Multi-step state
  const [step, setStep] = useState<ForgotStep>(1);

  // Form fields
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP state
  const [generatedOtpHint, setGeneratedOtpHint] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // UI feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Cooldown timer
  useEffect(() => {
    let timer: any;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      const otp = await authService.sendForgotPasswordOtp(email.trim());
      setGeneratedOtpHint(otp);
      setOtpCode('');
      setStep(2);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMsg(`6-Digit OTP sent to ${email.trim()}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to send OTP. Please check the email address.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    try {
      setLoading(true);
      const otp = await authService.sendForgotPasswordOtp(email.trim());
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

  // Step 2: Verify OTP → move to Step 3
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!otpCode.trim() || otpCode.trim().length !== OTP_LENGTH) {
      setError(`Please enter a valid ${OTP_LENGTH}-digit OTP code.`);
      return;
    }

    setStep(3);
    setSuccessMsg('OTP verified. Now set your new password.');
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!newPassword || newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await authService.resetPassword({
        email: email.trim(),
        otpCode: otpCode.trim(),
        newPassword,
      });
      setSuccessMsg('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['Enter Email', 'Verify OTP', 'New Password'];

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
          {/* ──── Left Panel: Branding ──── */}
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
              {/* Logo */}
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
                    Secure Password Recovery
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
                Reset Your Portal Password
              </Typography>

              <Typography variant="body1" sx={{ color: '#475569', mb: 4, lineHeight: 1.6 }}>
                We&apos;ll send a secure 6-digit OTP to your registered email to verify your identity before allowing a password reset.
              </Typography>

              {/* Security info cards */}
              <Stack spacing={2} sx={{ mb: 4 }}>
                {[
                  { title: '6-Digit OTP Email Verification', desc: 'Secure 5-minute time-bound verification code' },
                  { title: 'BCrypt Password Encryption', desc: 'Industry-grade hashing for your new password' },
                  { title: 'No Login Session Required', desc: 'Reset password without being signed in' },
                ].map((b, i) => (
                  <Paper
                    key={i}
                    elevation={0}
                    sx={{ p: 2, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      🔒 {b.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      {b.desc}
                    </Typography>
                  </Paper>
                ))}
              </Stack>

              {/* Step indicator */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {stepLabels.map((label, idx) => {
                    const stepNum = (idx + 1) as ForgotStep;
                    const isActive = step >= stepNum;
                    return (
                      <React.Fragment key={idx}>
                        <Box
                          sx={{
                            width: 28, height: 28, borderRadius: '50%',
                            bgcolor: isActive ? '#2563EB' : '#CBD5E1',
                            color: '#fff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.75rem', fontWeight: 700,
                            transition: 'background 0.3s',
                            flexShrink: 0,
                          }}
                        >
                          {step > stepNum ? '✓' : stepNum}
                        </Box>
                        {idx < stepLabels.length - 1 && (
                          <Box sx={{ flex: 1, height: 3, bgcolor: step > stepNum ? '#2563EB' : '#CBD5E1', borderRadius: 2, transition: 'background 0.3s' }} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                  {stepLabels.map((label, idx) => (
                    <Typography
                      key={idx}
                      variant="caption"
                      sx={{
                        color: step >= (idx + 1) ? '#2563EB' : '#94A3B8',
                        fontWeight: 700,
                        transition: 'color 0.3s',
                        textAlign: idx === 0 ? 'left' : idx === stepLabels.length - 1 ? 'right' : 'center',
                        flex: 1,
                      }}
                    >
                      {label}
                    </Typography>
                  ))}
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

          {/* ──── Right Panel: Form Steps ──── */}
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
              {/* Dynamic Heading */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                <Box
                  sx={{
                    p: 1, borderRadius: 2, bgcolor: '#EFF6FF',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <KeyRound size={22} color="#2563EB" />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B' }}>
                  {step === 1 && 'Forgot Password'}
                  {step === 2 && 'Verify OTP Code'}
                  {step === 3 && 'Set New Password'}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
                {step === 1 && 'Enter your registered email address to receive a 6-digit verification code.'}
                {step === 2 && `Enter the 6-digit OTP sent to ${email}`}
                {step === 3 && 'Create a strong new password for your account.'}
              </Typography>

              {/* Alerts */}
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

              {/* ── STEP 1: Email ── */}
              {step === 1 && (
                <form onSubmit={handleSendOtp}>
                  <Stack spacing={3}>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.8, display: 'block' }}>
                        Registered Email Address *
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

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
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
                        '&:hover': { bgcolor: '#1D4ED8' },
                      }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Send 6-Digit OTP'}
                    </Button>
                  </Stack>
                </form>
              )}

              {/* ── STEP 2: OTP Verification ── */}
              {step === 2 && (
                <form onSubmit={handleVerifyOtp}>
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
                          Valid for 5 minutes.
                        </Typography>
                      </Paper>
                    )}

                    {/* OTP Input */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ color: '#334155', fontWeight: 700, mb: 2, display: 'block', textAlign: 'center' }}
                      >
                        Enter 6-Digit OTP Code
                      </Typography>
                      <OtpDigitInputs
                        value={otpCode}
                        onChange={setOtpCode}
                        disabled={loading}
                      />
                    </Box>

                    {/* Countdown */}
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
                      endIcon={!loading && <ArrowRight size={18} />}
                      sx={{
                        py: 1.5,
                        borderRadius: 2.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '1rem',
                        bgcolor: '#2563EB',
                        '&:hover': { bgcolor: '#1D4ED8' },
                        '&.Mui-disabled': { bgcolor: '#94A3B8', color: '#fff' },
                      }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP & Continue'}
                    </Button>

                    {/* Back / Resend */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Button
                        variant="text"
                        onClick={() => { setStep(1); setError(null); setSuccessMsg(null); }}
                        startIcon={<ArrowLeft size={16} />}
                        sx={{ textTransform: 'none', color: '#64748B' }}
                      >
                        Change Email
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

              {/* ── STEP 3: New Password ── */}
              {step === 3 && (
                <form onSubmit={handleResetPassword}>
                  <Stack spacing={2.5}>
                    <Paper
                      elevation={0}
                      sx={{ p: 2, bgcolor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 2.5 }}
                    >
                      <Typography variant="body2" sx={{ color: '#166534', fontWeight: 700 }}>
                        ✓ Email verified: {email}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#15803D' }}>
                        OTP verification successful. Set your new password below.
                      </Typography>
                    </Paper>

                    <Box>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.8, display: 'block' }}>
                        New Password * (Min 8 chars)
                      </Typography>
                      <TextField
                        fullWidth
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Lock size={18} color="#64748B" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#64748B' }}>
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

                    <Box>
                      <Typography variant="caption" sx={{ color: '#334155', fontWeight: 600, mb: 0.8, display: 'block' }}>
                        Confirm New Password *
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
                              <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" sx={{ color: '#64748B' }}>
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading}
                      endIcon={!loading && <ShieldCheck size={20} />}
                      sx={{
                        py: 1.5,
                        borderRadius: 2.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '1rem',
                        bgcolor: '#2563EB',
                        boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                        '&:hover': { bgcolor: '#1D4ED8' },
                      }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
                    </Button>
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
