import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  MenuItem,
  Card,
  Grid,
  Alert,
  IconButton,
  CircularProgress,
  Paper,
  Divider,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  ArrowLeft,
  Upload,
  Trash2,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Clock,
  Navigation,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';

export const ReportIssuePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Parse address query param if available
  const queryParams = new URLSearchParams(location.search);
  const initialAddressParam = queryParams.get('address') || '';

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ROAD_DAMAGE');
  const [description, setDescription] = useState('');

  // Address Components
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [state, setState] = useState('Telangana');
  const [pincode, setPincode] = useState('500081');
  const [addressText, setAddressText] = useState(initialAddressParam);

  // Location Coordinates (Default: Hyderabad City Center)
  const [lat, setLat] = useState(17.38504);
  const [lng, setLng] = useState(78.48667);

  // Multi-Image Upload
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  // UI State
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);

  // AI Analysis Preview State
  const [aiPreview, setAiPreview] = useState<{
    department: string;
    priority: string;
    estimatedDays: number;
    confidence: number;
  }>({
    department: 'Roads Department',
    priority: 'MEDIUM',
    estimatedDays: 5,
    confidence: 92,
  });

  // Duplicate Check State
  const [duplicateMatch, setDuplicateMatch] = useState<{
    found: boolean;
    complaintId?: string;
    ticketNumber?: string;
    similarity?: number;
    status?: string;
    location?: string;
  } | null>(null);

  // Reverse Geocode when coordinates selected from Map
  const handleLocationSelect = async (latitude: number, longitude: number) => {
    setLat(latitude);
    setLng(longitude);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address;
        const newStreet = addr.road || addr.pedestrian || addr.street || 'Road No 5';
        const newArea = addr.suburb || addr.neighbourhood || addr.residential || 'Jubilee Hills';
        const newCity = addr.city || addr.town || addr.county || 'Hyderabad';
        const newState = addr.state || 'Telangana';
        const newPincode = addr.postcode || '500081';

        setStreet(newStreet);
        setArea(newArea);
        setCity(newCity);
        setState(newState);
        setPincode(newPincode);
        setAddressText(`${newStreet}, ${newArea}, ${newCity}, ${newState} - ${newPincode}`);
      } else {
        setAddressText(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, Road No 5, Jubilee Hills, Hyderabad - 500081`);
      }
    } catch {
      setAddressText(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, Road No 5, Jubilee Hills, Hyderabad - 500081`);
    }

    checkDuplicates(latitude, longitude);
  };

  // Forward Geocode when Address Fields Change (Debounced)
  useEffect(() => {
    const fullQuery = [street, area, city, state, pincode].filter(Boolean).join(', ');
    if (fullQuery.length < 5) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullQuery)}`);
        const data = await res.json();
        if (data && data.length > 0) {
          const newLat = parseFloat(data[0].lat);
          const newLng = parseFloat(data[0].lon);
          setLat(newLat);
          setLng(newLng);
          setAddressText(data[0].display_name);
        }
      } catch {
        // Fallback
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [street, area, city, state, pincode]);

  // GPS Current Location Button Handler
  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setGeoMsg('Detecting current GPS coordinates...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latitude = pos.coords.latitude;
          const longitude = pos.coords.longitude;
          setLat(latitude);
          setLng(longitude);
          setGeoMsg('📍 GPS Location detected! Updating address fields...');
          handleLocationSelect(latitude, longitude);
          setTimeout(() => setGeoMsg(null), 3000);
        },
        () => {
          setGeoMsg('Location access denied. Please click on the map to set location manually.');
        },
        { timeout: 8000 }
      );
    } else {
      setGeoMsg('Geolocation is not supported by your browser.');
    }
  };

  // AI Analysis Preview
  useEffect(() => {
    if (description.length > 5 || category) {
      setAiLoading(true);
      const timer = setTimeout(async () => {
        const aiResult = await complaintService.analyzeAi({
          category,
          description,
          imageUrl: imagePreviews[0] || '',
        });
        setAiPreview(aiResult);
        setAiLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [category, description, imagePreviews]);

  // Duplicate Check
  const checkDuplicates = async (latitude: number, longitude: number) => {
    const dupResult = await complaintService.detectDuplicates({
      latitude,
      longitude,
      addressText,
    });

    if (dupResult.isDuplicate || (dupResult.similarityScore && dupResult.similarityScore > 0.6)) {
      setDuplicateMatch({
        found: true,
        complaintId: dupResult.candidateComplaints?.[0]?.id || 'DUP-1049',
        ticketNumber: dupResult.candidateComplaints?.[0]?.ticketNumber || 'TK-DUP8821',
        similarity: Math.round((dupResult.similarityScore || 0.85) * 100),
        status: 'IN_PROGRESS',
        location: addressText || 'Jubilee Hills, Hyderabad',
      });
    } else {
      setDuplicateMatch(null);
    }
  };

  // Image Upload Handlers
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);

    if (images.length + selectedFiles.length > 5) {
      setImageError('Maximum 5 images allowed');
      return;
    }

    const updatedFiles = [...images, ...selectedFiles];
    setImages(updatedFiles);
    const newPreviews = selectedFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Problem Title is required');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setError('Detailed Description is required (minimum 10 characters)');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const fullAddress = addressText || `${street}, ${area}, ${city}, ${state} - ${pincode}`;
      const firstImage = imagePreviews[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500&auto=format&fit=crop&q=60';

      await complaintService.createComplaint({
        title,
        category,
        description,
        latitude: lat,
        longitude: lng,
        addressText: fullAddress,
        street,
        area,
        city,
        state,
        pincode,
        imageUrl: firstImage,
        imageUrlList: imagePreviews.length > 0 ? imagePreviews : [firstImage],
        estimatedResolutionDays: aiPreview.estimatedDays,
      });

      setSubmitSuccess(true);
      setTimeout(() => navigate('/citizen/dashboard'), 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 2, mb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowLeft size={18} />} onClick={() => navigate('/citizen/dashboard')} sx={{ mr: 2 }} color="inherit">
          Back to Dashboard
        </Button>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Report New Civic Issue
        </Typography>
      </Box>

      {submitSuccess && (
        <Alert severity="success" icon={<CheckCircle2 size={20} />} sx={{ mb: 3, borderRadius: 2.5 }}>
          Issue reported successfully! AI Triage engine has processed your ticket. Redirecting to Dashboard...
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {geoMsg && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setGeoMsg(null)}>
          {geoMsg}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Form Controls */}
        <Grid item xs={12} md={7}>
          <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5, color: 'text.primary' }}>
              1. Issue Overview
            </Typography>

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Problem Title *"
                placeholder="e.g., Severe pothole on Road No 5 causing traffic slowdown"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                sx={{ mb: 3 }}
              />

              <TextField
                select
                fullWidth
                label="Problem Category *"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                sx={{ mb: 3 }}
              >
                <MenuItem value="ROAD_DAMAGE">🛣️ Road Damage / Pothole</MenuItem>
                <MenuItem value="GARBAGE">🗑️ Garbage Accumulation</MenuItem>
                <MenuItem value="STREET_LIGHT">💡 Street Light Defect</MenuItem>
                <MenuItem value="WATER_LEAKAGE">💧 Water Supply Leakage</MenuItem>
                <MenuItem value="DRAINAGE">🌊 Open Drain / Sewerage</MenuItem>
                <MenuItem value="ILLEGAL_DUMPING">⚠️ Illegal Dumping</MenuItem>
                <MenuItem value="OTHER">❓ Other Infrastructure Issue</MenuItem>
              </TextField>

              <TextField
                fullWidth
                multiline
                rows={4}
                label="Detailed Description *"
                placeholder="Describe the issue size, landmark, and severity in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                inputProps={{ maxLength: 1000 }}
                required
                sx={{ mb: 3 }}
              />

              <Divider sx={{ my: 3 }} />

              {/* Photos */}
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1, color: 'text.primary' }}>
                2. Upload Photos (Max 5, 10MB each)
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Button variant="outlined" component="label" startIcon={<Upload size={18} />} disabled={images.length >= 5} sx={{ borderRadius: 2.5, fontWeight: 700 }}>
                  Choose Files ({images.length}/5)
                  <input type="file" hidden multiple accept="image/jpeg,image/png,image/jpg" onChange={handleImageChange} />
                </Button>

                {imagePreviews.length > 0 && (
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {imagePreviews.map((src, index) => (
                      <Grid item key={index} xs={4} sm={3}>
                        <Card sx={{ position: 'relative', borderRadius: 2 }}>
                          <img src={src} alt={`Preview ${index}`} style={{ width: '100%', height: 80, objectFit: 'cover' }} />
                          <IconButton size="small" color="error" onClick={() => handleRemoveImage(index)} sx={{ position: 'absolute', top: 2, right: 2, bgcolor: 'rgba(255, 255, 255, 0.9)' }}>
                            <Trash2 size={14} />
                          </IconButton>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Location Picker & GPS Button */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  3. Select GPS Location & Address
                </Typography>
              </Box>

              {/* 📍 Use My Current Location Button */}
              <Button
                variant="contained"
                startIcon={<Navigation size={18} />}
                onClick={handleUseCurrentLocation}
                sx={{ mb: 2, borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
              >
                📍 Use My Current Location
              </Button>

              <Box sx={{ mb: 3 }}>
                <LocationPickerMap lat={lat} lng={lng} onLocationSelect={handleLocationSelect} />
              </Box>

              {/* Auto-filled & Synchronized Address Fields */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Street / Road" value={street} onChange={(e) => setStreet(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Area / Landmark" value={area} onChange={(e) => setArea(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="City" value={city} onChange={(e) => setCity(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="State" value={state} onChange={(e) => setState(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </Grid>
              </Grid>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{ py: 1.5, borderRadius: 3, fontWeight: 800, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Submit Complaint to Municipality'}
              </Button>
            </form>
          </Paper>
        </Grid>

        {/* Right Column: AI Triage Preview */}
        <Grid item xs={12} md={5}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: '#1E293B', color: '#FFFFFF' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Sparkles size={22} color="#60A5FA" />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                AI Triage Prediction
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
              CivicVision AI automatically routes your report to the correct department and assigns priority.
            </Typography>

            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>ALLOCATED DEPARTMENT</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#60A5FA' }}>{aiPreview.department}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>PRIORITY LEVEL</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: aiPreview.priority === 'HIGH' ? '#EF4444' : '#F59E0B' }}>
                  {aiPreview.priority} (SLA: {aiPreview.estimatedDays} Days)
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>AI CONFIDENCE SCORE</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#34D399' }}>{aiPreview.confidence}% Match</Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
