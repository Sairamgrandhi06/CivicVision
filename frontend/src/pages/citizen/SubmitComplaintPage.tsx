import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Typography, Card, CardContent, Button, MenuItem, TextField, Alert, Box, Chip, Divider, CircularProgress } from '@mui/material';
import { Sparkles, AlertTriangle, ShieldCheck, Building2 } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { aiService, AiPriority, AiDepartment, AiDuplicate } from '../../services/aiService';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { CategoryEnum } from '../../types';

export const SubmitComplaintPage: React.FC = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState<CategoryEnum>('POTHOLE');
  const [lat, setLat] = useState(37.774929);
  const [lng, setLng] = useState(-122.419416);
  const [addressText, setAddressText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // AI Telemetry State
  const [aiPriority, setAiPriority] = useState<AiPriority | null>(null);
  const [aiDept, setAiDept] = useState<AiDepartment | null>(null);
  const [aiDup, setAiDup] = useState<AiDuplicate | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const fetchAiPredictions = async () => {
      setIsAiLoading(true);
      try {
        const [p, d, dup] = await Promise.all([
          aiService.predictPriority(category, 'MEDIUM', addressText),
          aiService.predictDepartment(category, addressText),
          aiService.checkDuplicates(lat, lng, addressText)
        ]);
        setAiPriority(p);
        setAiDept(d);
        setAiDup(dup);
      } catch (err) {
        console.warn('AI preview fetch warning:', err);
      } finally {
        setIsAiLoading(false);
      }
    };

    fetchAiPredictions();
  }, [category, addressText, lat, lng]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Unsupported image file type. Please select an image.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size exceeds 5MB limit.');
        return;
      }
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setError('Invalid geographic coordinates selected.');
      setIsSubmitting(false);
      return;
    }

    try {
      await complaintService.createComplaint({
        category,
        latitude: lat,
        longitude: lng,
        addressText,
        imageUrl,
      });
      navigate('/citizen/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Please verify all inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h1" color="primary" gutterBottom>Report Infrastructure Defect</Typography>
      <Card variant="outlined" sx={{ p: 2 }}>
        <CardContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField
              select
              fullWidth
              label="Defect Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryEnum)}
              sx={{ mb: 3 }}
            >
              <MenuItem value="POTHOLE">Pothole</MenuItem>
              <MenuItem value="GARBAGE_ACCUMULATION">Garbage Accumulation</MenuItem>
              <MenuItem value="BROKEN_STREETLIGHT">Broken Streetlight</MenuItem>
              <MenuItem value="WATER_LEAKAGE">Water Leakage</MenuItem>
              <MenuItem value="OPEN_DRAIN">Open Drain</MenuItem>
            </TextField>

            <Typography variant="h3" sx={{ mb: 1 }}>Select Location on Map</Typography>
            <LocationPickerMap onLocationSelect={(latitude, longitude) => { setLat(latitude); setLng(longitude); }} />

            <TextField
              fullWidth
              label="Address / Landmark Description"
              multiline
              rows={3}
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
              sx={{ mt: 3, mb: 3 }}
            />

            {/* AI Live Intelligence Card */}
            <Card variant="outlined" sx={{ bgcolor: 'action.hover', mb: 3, p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Sparkles size={20} color="#1976d2" />
                <Typography variant="h3" color="primary">CivicVision AI Live Intelligence Preview</Typography>
                {isAiLoading && <CircularProgress size={16} sx={{ ml: 1 }} />}
              </Box>
              <Divider sx={{ mb: 1.5 }} />

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                {aiPriority && (
                  <Chip
                    icon={<AlertTriangle size={14} />}
                    label={`Predicted Priority: ${aiPriority.predictedPriority} (${Math.round(aiPriority.confidence * 100)}%)`}
                    color={aiPriority.predictedPriority === 'HIGH' || aiPriority.predictedPriority === 'CRITICAL' ? 'warning' : 'info'}
                  />
                )}
                {aiDept && (
                  <Chip
                    icon={<Building2 size={14} />}
                    label={`Target Dept: ${aiDept.recommendedDepartment}`}
                    variant="outlined"
                    color="primary"
                  />
                )}
                <Chip
                  icon={<ShieldCheck size={14} />}
                  label="Auto PII Privacy Blur Enabled"
                  variant="outlined"
                  color="success"
                />
              </Box>

              {aiDup?.isDuplicate && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  AI Duplicate Warning: Similar complaint ticket {aiDup.duplicateTicketNumbers.join(', ')} already exists near this location ({Math.round(aiDup.similarityScore * 100)}% match).
                </Alert>
              )}
            </Card>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>Upload Photo Evidence (Optional)</Typography>
              <Button variant="outlined" component="label">
                Choose Image File
                <input type="file" hidden accept="image/*" onChange={handleImageChange} />
              </Button>
              {imageUrl && (
                <Box sx={{ mt: 2 }}>
                  <img src={imageUrl} alt="Evidence Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} />
                </Box>
              )}
            </Box>

            <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Submitting Report...' : 'Submit Report'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};
