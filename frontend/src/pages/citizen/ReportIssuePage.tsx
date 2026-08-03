import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  MenuItem,
  Card,
  CardContent,
  Grid,
  Alert,
  IconButton,
  CircularProgress,
  Chip,
  Paper,
  Divider,
  Stack
} from '@mui/material';
import {
  ArrowLeft,
  Upload,
  Trash2,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ThumbsUp,
  Building2,
  Clock
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';

export const ReportIssuePage: React.FC = () => {
  const navigate = useNavigate();

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ROAD_DAMAGE');
  const [description, setDescription] = useState('');

  // Address Components
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('560001');
  const [addressText, setAddressText] = useState('');

  // Location Coordinates (Default: Central Bengaluru)
  const [lat, setLat] = useState(12.9716);
  const [lng, setLng] = useState(77.5946);

  // Multi-Image Upload (Max 5 images, max 10MB each)
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  // UI State
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  // Handle Location Selection & Address Auto-Fill
  const handleLocationSelect = async (latitude: number, longitude: number) => {
    setLat(latitude);
    setLng(longitude);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address;
        const newStreet = addr.road || addr.pedestrian || 'MG Road';
        const newArea = addr.suburb || addr.neighbourhood || addr.residential || 'Ward 12';
        const newCity = addr.city || addr.town || addr.county || 'Bengaluru';
        const newState = addr.state || 'Karnataka';
        const newPincode = addr.postcode || '560001';

        setStreet(newStreet);
        setArea(newArea);
        setCity(newCity);
        setState(newState);
        setPincode(newPincode);
        setAddressText(`${newStreet}, ${newArea}, ${newCity}, ${newState} - ${newPincode}`);
      } else {
        setAddressText(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, MG Road, Ward 12, Bengaluru - 560001`);
      }
    } catch {
      setAddressText(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}, MG Road, Ward 12, Bengaluru - 560001`);
    }

    // Trigger AI Duplicate Check
    checkDuplicates(latitude, longitude);
  };

  // Run AI Analysis Preview when Category or Description Changes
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

  // Check Duplicates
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
        location: addressText || 'MG Road, Bengaluru',
      });
    } else {
      setDuplicateMatch(null);
    }
  };

  // Multi-Image Handler (Max 5 images, max 10MB each)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    if (!e.target.files) return;

    const selectedFiles = Array.from(e.target.files);

    if (images.length + selectedFiles.length > 5) {
      setImageError('Maximum 5 images allowed');
      return;
    }

    for (const file of selectedFiles) {
      if (file.size > 10 * 1024 * 1024) {
        setImageError(`File "${file.name}" exceeds 10MB limit`);
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        setImageError(`File "${file.name}" must be JPG, JPEG, or PNG format`);
        return;
      }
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

  // Support Existing Duplicate Complaint
  const handleSupportExisting = async () => {
    if (!duplicateMatch?.complaintId) return;
    try {
      setLoading(true);
      await complaintService.upvoteComplaint(duplicateMatch.complaintId);
      setSubmitSuccess(true);
      setTimeout(() => navigate('/citizen/dashboard'), 1500);
    } catch {
      setError('Failed to upvote existing complaint.');
    } finally {
      setLoading(false);
    }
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
      const firstImage = imagePreviews[0] || 'http://localhost:8080/uploads/sample_issue.jpg';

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
      setTimeout(() => {
        navigate('/citizen/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      {/* Header Bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowLeft size={18} />}
          onClick={() => navigate('/citizen/dashboard')}
          sx={{ mr: 2 }}
          color="inherit"
        >
          Back to Dashboard
        </Button>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(45deg, #1976d2, #9c27b0)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Report New Civic Issue
        </Typography>
      </Box>

      {submitSuccess && (
        <Alert severity="success" icon={<CheckCircle2 size={20} />} sx={{ mb: 3 }}>
          Issue reported successfully! AI Triage engine has processed your ticket. Redirecting to Dashboard...
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Form Controls */}
        <Grid item xs={12} md={7}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              1. Issue Overview
            </Typography>

            <form onSubmit={handleSubmit}>
              {/* Problem Title */}
              <TextField
                fullWidth
                label="Problem Title *"
                placeholder="e.g., Severe pothole on MG Road causing traffic slowdown"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                sx={{ mb: 3 }}
              />

              {/* Problem Category Dropdown */}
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

              {/* Detailed Description with Character Counter */}
              <Box sx={{ mb: 3 }}>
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
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                  <Typography
                    variant="caption"
                    color={description.length >= 950 ? 'error' : 'textSecondary'}
                  >
                    {description.length} / 1000 characters
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Multi-Image Upload */}
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                2. Upload Photos (Max 5, 10MB each)
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Supported formats: JPG, JPEG, PNG
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload size={18} />}
                  disabled={images.length >= 5}
                  sx={{ borderRadius: 2 }}
                >
                  Choose Files ({images.length}/5)
                  <input
                    type="file"
                    hidden
                    multiple
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleImageChange}
                  />
                </Button>

                {imageError && (
                  <Typography color="error" variant="caption" sx={{ display: 'block', mt: 1 }}>
                    {imageError}
                  </Typography>
                )}

                {/* Preview Cards */}
                {imagePreviews.length > 0 && (
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {imagePreviews.map((src, index) => (
                      <Grid item key={index} xs={4} sm={3}>
                        <Card sx={{ position: 'relative', borderRadius: 2 }}>
                          <img
                            src={src}
                            alt={`Preview ${index}`}
                            style={{ width: '100%', height: 80, objectFit: 'cover' }}
                          />
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveImage(index)}
                            sx={{
                              position: 'absolute',
                              top: 2,
                              right: 2,
                              backgroundColor: 'rgba(255, 255, 255, 0.9)',
                              '&:hover': { backgroundColor: '#fff' },
                            }}
                          >
                            <Trash2 size={14} />
                          </IconButton>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Location Picker Map */}
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                3. Select GPS Location & Address
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Click anywhere on the map to place the location pin.
              </Typography>

              <Box sx={{ mb: 3 }}>
                <LocationPickerMap
                  initialLat={lat}
                  initialLng={lng}
                  onLocationSelect={handleLocationSelect}
                />
              </Box>

              {/* Auto-filled Address Fields */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Street / Road"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Area / Landmark"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                </Grid>
              </Grid>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                }}
              >
                {loading ? <CircularProgress size={26} color="inherit" /> : 'Submit Complaint'}
              </Button>
            </form>
          </Paper>
        </Grid>

        {/* Right Column: AI Live Preview & Duplicate Banner */}
        <Grid item xs={12} md={5}>
          <Stack spacing={3}>
            {/* AI Analysis Preview Card */}
            <Card
              elevation={3}
              sx={{
                borderRadius: 3,
                border: '1px solid #e0e0e0',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Sparkles size={24} color="#1976d2" style={{ marginRight: 8 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    AI Analysis Preview
                  </Typography>
                  {aiLoading && <CircularProgress size={20} sx={{ ml: 'auto' }} />}
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="textSecondary">
                      Category Match
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {category.replace('_', ' ')}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="caption" color="textSecondary">
                      Confidence
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Chip
                        label={`${aiPreview.confidence}%`}
                        color="success"
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="caption" color="textSecondary">
                      Recommended Department
                    </Typography>
                    <Paper
                      elevation={0}
                      sx={{ p: 1.5, bgcolor: '#fff', borderRadius: 2, mt: 0.5, border: '1px solid #bbdefb' }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Building2 size={18} color="#1565c0" />
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1565c0' }}>
                          {aiPreview.department}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="caption" color="textSecondary">
                      Estimated Resolution & Priority
                    </Typography>
                    <Paper
                      elevation={0}
                      sx={{ p: 1.5, bgcolor: '#fff', borderRadius: 2, mt: 0.5, border: '1px solid #c8e6c9' }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip
                          label={`${aiPreview.priority} PRIORITY`}
                          color={aiPreview.priority === 'HIGH' ? 'error' : 'warning'}
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Clock size={16} color="#2e7d32" />
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                            ~{aiPreview.estimatedDays} Days Resolution
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Duplicate Match Card */}
            {duplicateMatch?.found && (
              <Card
                elevation={4}
                sx={{ borderRadius: 3, border: '2px solid #ff9800', bgcolor: '#fff3e0' }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <AlertTriangle size={22} color="#e65100" style={{ marginRight: 8 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#e65100' }}>
                      Possible Duplicate Complaint Found!
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    An existing complaint at this location has a <strong>{duplicateMatch.similarity}% match</strong>.
                  </Typography>

                  <Paper elevation={0} sx={{ p: 1.5, bgcolor: '#fff', borderRadius: 2, mb: 2 }}>
                    <Typography variant="body2">
                      <strong>Ticket:</strong> {duplicateMatch.ticketNumber}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Status:</strong> {duplicateMatch.status}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Location:</strong> {duplicateMatch.location}
                    </Typography>
                  </Paper>

                  <Stack spacing={1.5}>
                    <Button
                      variant="contained"
                      color="warning"
                      startIcon={<ThumbsUp size={18} />}
                      onClick={handleSupportExisting}
                      disabled={loading}
                      fullWidth
                    >
                      Support Existing Complaint
                    </Button>
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={() => setDuplicateMatch(null)}
                      fullWidth
                    >
                      Continue New Complaint
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};
