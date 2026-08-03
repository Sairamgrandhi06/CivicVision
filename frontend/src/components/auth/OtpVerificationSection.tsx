import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Typography,
  Stack,
  CircularProgress,
} from '@mui/material';
import { ShieldCheck, RotateCcw, ArrowLeft, Timer } from 'lucide-react';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

/* ─────────────── Keyframe animation for OTP error shake ─────────────── */
const shakeKeyframes = `
@keyframes otpShake {
  0% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
  100% { transform: translateX(0); }
}
`;

if (typeof document !== 'undefined' && !document.getElementById('otp-shake-style')) {
  const styleEl = document.createElement('style');
  styleEl.id = 'otp-shake-style';
  styleEl.innerHTML = shakeKeyframes;
  document.head.appendChild(styleEl);
}

/* ─────────────── 6-Digit Individual OTP Input Boxes ─────────────── */
export const OtpDigitInputs: React.FC<{
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  isError?: boolean;
}> = ({ value, onChange, disabled, isError }) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Always create an array of 6 elements regardless of value length
  const digitsArray = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] || '');

  useEffect(() => {
    // Auto focus first input box on mount
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const focusInput = (idx: number) => {
    if (idx >= 0 && idx < OTP_LENGTH) {
      inputRefs.current[idx]?.focus();
    }
  };

  const handleChange = (idx: number, inputVal: string) => {
    const cleanDigits = inputVal.replace(/\D/g, '');

    // Handle pasting or typing multiple digits at once
    if (cleanDigits.length > 1) {
      const pasted = cleanDigits.slice(0, OTP_LENGTH);
      onChange(pasted);
      focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
      return;
    }

    const newChar = cleanDigits.slice(-1);
    const updated = [...digitsArray];
    updated[idx] = newChar;

    const combined = updated.join('');
    onChange(combined);

    if (newChar && idx < OTP_LENGTH - 1) {
      focusInput(idx + 1);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const updated = [...digitsArray];
      if (updated[idx]) {
        updated[idx] = '';
        onChange(updated.join(''));
      } else if (idx > 0) {
        updated[idx - 1] = '';
        onChange(updated.join(''));
        focusInput(idx - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusInput(idx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusInput(idx + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    onChange(pasted);
    if (pasted.length > 0) {
      focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 1, sm: 1.5 },
        justifyContent: 'center',
        animation: isError ? 'otpShake 0.4s ease-in-out' : 'none',
      }}
    >
      {digitsArray.map((d, idx) => {
        const hasChar = Boolean(d && d.trim());
        let borderColor = '#CBD5E1';
        let bgColor = '#F8FAFC';

        if (isError) {
          borderColor = '#EF4444';
          bgColor = '#FEF2F2';
        } else if (hasChar) {
          borderColor = '#2563EB';
          bgColor = '#EFF6FF';
        }

        return (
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
              maxLength={6}
              value={d}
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
                border: `2px solid ${borderColor}`,
                borderRadius: 12,
                outline: 'none',
                background: bgColor,
                color: isError ? '#991B1B' : '#1E293B',
                transition: 'all 0.2s ease',
                caretColor: '#2563EB',
                boxShadow: isError
                  ? '0 0 0 3px rgba(239, 68, 68, 0.15)'
                  : hasChar
                  ? '0 0 0 3px rgba(37, 99, 235, 0.1)'
                  : 'none',
              }}
              aria-label={`OTP digit ${idx + 1}`}
            />
          </Box>
        );
      })}
    </Box>
  );
};

/* ─────────────── Countdown Timer Component ─────────────── */
export const CountdownTimer: React.FC<{ seconds: number; total?: number }> = ({
  seconds,
  total = RESEND_COOLDOWN_SECONDS,
}) => {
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
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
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

/* ─────────────── Shared Reusable OTP Verification Section ─────────────── */
interface OtpVerificationSectionProps {
  otpCode: string;
  setOtpCode: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onResend: () => void;
  resendCooldown: number;
  loading: boolean;
  error?: string | null;
  setError?: (err: string | null) => void;
  isOtpError?: boolean;
  setIsOtpError?: (val: boolean) => void;
  submitButtonText?: string;
  onBack?: () => void;
}

export const OtpVerificationSection: React.FC<OtpVerificationSectionProps> = ({
  otpCode,
  setOtpCode,
  onSubmit,
  onResend,
  resendCooldown,
  loading,
  error,
  setError,
  isOtpError,
  setIsOtpError,
  submitButtonText = 'Verify OTP & Continue',
  onBack,
}) => {
  return (
    <form onSubmit={onSubmit}>
      <Stack spacing={3}>
        {/* OTP Input Section */}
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
            onChange={(val) => {
              setOtpCode(val);
              if (setIsOtpError) setIsOtpError(false);
              if (setError && error) setError(null);
            }}
            disabled={loading}
            isError={isOtpError}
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
          {loading ? <CircularProgress size={24} color="inherit" /> : submitButtonText}
        </Button>

        {/* Action Controls */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {onBack && (
            <Button
              variant="text"
              onClick={onBack}
              startIcon={<ArrowLeft size={16} />}
              sx={{ textTransform: 'none', color: '#64748B' }}
            >
              Edit Details
            </Button>
          )}

          <Button
            variant="text"
            onClick={onResend}
            disabled={resendCooldown > 0 || loading}
            startIcon={<RotateCcw size={16} />}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#2563EB', ml: 'auto' }}
          >
            {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
          </Button>
        </Box>
      </Stack>
    </form>
  );
};
