import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Avatar,
  TextField,
  Button,
  Stack,
  Alert,
  Divider,
  Chip,
} from '@mui/material';
import { Save, CheckCircle2, Building2, Shield, Award, Star, Briefcase, Wrench, Clock, Check } from 'lucide-react';
import { officerService, SpecializedOfficerProfile } from '../../services/officerService';

export const OfficerProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<SpecializedOfficerProfile | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const activeId = localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
    officerService.getProfile(activeId).then((prof) => {
      setProfile(prof);
      setFullName(prof.fullName);
      setEmail(prof.email);
      setPhoneNumber(prof.phoneNumber);
    });
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Specialized officer profile credentials updated successfully!');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  if (!profile) return null;

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Specialized Officer Profile & Credentials
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Departmental specialization, municipal skills matrix, and service performance scores.
        </Typography>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Officer Card & Skills */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', mb: 3 }}>
            <Avatar src={profile.photoUrl} sx={{ width: 96, height: 96, bgcolor: '#2563EB', fontSize: '2.4rem', fontWeight: 800, mx: 'auto', mb: 2 }}>
              {profile.fullName.charAt(0)}
            </Avatar>

            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
              {profile.fullName}
            </Typography>
            <Typography variant="subtitle2" sx={{ color: '#2563EB', fontWeight: 800 }}>
              {profile.designation}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 1 }}>
              Badge #{profile.badgeNumber}
            </Typography>

            <Chip
              label={profile.isAvailable ? '● Available (On Duty)' : '● On Call'}
              color={profile.isAvailable ? 'success' : 'warning'}
              size="small"
              sx={{ fontWeight: 800, mb: 2 }}
            />

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1.5} sx={{ textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Building2 size={18} color="#2563EB" />
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{profile.departmentName}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Briefcase size={18} color="#64748B" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{profile.specialization}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Shield size={18} color="#64748B" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{profile.wardName}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Award size={18} color="#64748B" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{profile.yearsExperience} Years Service</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Star size={18} color="#F59E0B" />
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#F59E0B' }}>{profile.rating} / 5.0 Rating</Typography>
              </Box>
            </Stack>
          </Paper>

          {/* Specialization Skills Matrix */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Wrench size={18} color="#2563EB" />
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Specialized Technical Skills
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
              {profile.skills.map((sk, idx) => (
                <Chip
                  key={idx}
                  label={`✓ ${sk}`}
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 700, fontSize: '0.8rem' }}
                />
              ))}
            </Stack>
          </Paper>
        </Grid>

        {/* Right Column: Work Metrics & Edit Form */}
        <Grid item xs={12} md={8}>
          {/* Work Metrics Row */}
          <Grid container spacing= {2} sx={{ mb: 3 }}>
            <Grid item xs={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>ACTIVE TICKETS</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#2563EB', mt: 0.5 }}>{profile.activeComplaints}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>COMPLETED</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981', mt: 0.5 }}>{profile.completedComplaints}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>AVG RESOLUTION</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#F59E0B', mt: 0.5 }}>{profile.avgResolutionTime}</Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Edit Profile Credentials Form */}
          <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Edit Officer Credentials
            </Typography>

            <form onSubmit={handleSave}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Officer Badge ID"
                    value={profile.badgeNumber}
                    disabled
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Department"
                    value={profile.departmentName}
                    disabled
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Designation"
                    value={profile.designation}
                    disabled
                  />
                </Grid>

                <Grid item xs={12} sx={{ mt: 1 }}>
                  <Button type="submit" variant="contained" startIcon={<Save size={18} />} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', py: 1.2, px: 3 }}>
                    Save Profile Changes
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
