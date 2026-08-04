import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Alert,
  IconButton,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Plus, Building2, UserCheck, Edit, Trash2, CheckCircle2, Shield, UserPlus } from 'lucide-react';
import { MUNICIPAL_DEPARTMENTS, MunicipalDepartment } from '../../services/departmentService';
import { officerService, SpecializedOfficerProfile } from '../../services/officerService';

export const AdminManagementPage: React.FC = () => {
  const [tab, setTab] = useState(0);

  // Departments State
  const [departments, setDepartments] = useState<MunicipalDepartment[]>(MUNICIPAL_DEPARTMENTS);
  const [deptDialogOpen, setDeptDialogOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptCode, setNewDeptCode] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');

  // Officers State
  const [officers, setOfficers] = useState<SpecializedOfficerProfile[]>([]);
  const [officerDialogOpen, setOfficerDialogOpen] = useState(false);
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [newOfficerPhone, setNewOfficerPhone] = useState('');
  const [newOfficerDept, setNewOfficerDept] = useState('ROADS');
  const [newOfficerWard, setNewOfficerWard] = useState('Ward 12 - Jubilee Hills');
  const [newOfficerSpec, setNewOfficerSpec] = useState('');

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    officerService.getSpecializedOfficers().then((list) => setOfficers(list));
  }, []);

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim() || !newDeptCode.trim()) return;

    const created: MunicipalDepartment = {
      id: 'dept-' + Date.now(),
      code: newDeptCode.toUpperCase(),
      name: newDeptName,
      description: newDeptDesc || 'Municipal infrastructure management wing.',
      iconName: 'Building2',
      headName: 'Director Assigned',
      contactEmail: `${newDeptCode.toLowerCase()}@civicvision.gov.in`,
      contactPhone: '+91 40 2345 9999',
      categories: ['GENERAL'],
    };

    setDepartments((prev) => [...prev, created]);
    setDeptDialogOpen(false);
    setNewDeptName('');
    setNewDeptCode('');
    setNewDeptDesc('');
    setSuccessMsg(`Department "${created.name}" created successfully!`);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleAddOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerName.trim()) return;

    const matchedDept = departments.find((d) => d.code === newOfficerDept);

    const created: SpecializedOfficerProfile = {
      id: 'off-' + Date.now(),
      badgeNumber: 'OFF-' + Math.floor(10000 + Math.random() * 90000),
      fullName: newOfficerName,
      email: newOfficerEmail || 'officer.new@civicvision.ai',
      phoneNumber: newOfficerPhone || '+91 98765 00000',
      departmentCode: newOfficerDept,
      departmentName: matchedDept ? matchedDept.name : 'Municipal Department',
      specialization: newOfficerSpec || 'General Maintenance',
      designation: 'Specialized Field Officer',
      wardName: newOfficerWard,
      yearsExperience: 5,
      skills: ['Maintenance', 'Inspection', 'Field Repair'],
      isAvailable: true,
      performanceScore: 90,
      rating: 4.8,
      completedComplaints: 0,
      activeComplaints: 0,
      avgResolutionTime: '18.0 hrs',
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    };

    setOfficers((prev) => [...prev, created]);
    setOfficerDialogOpen(false);
    setNewOfficerName('');
    setNewOfficerEmail('');
    setNewOfficerPhone('');
    setNewOfficerSpec('');
    setSuccessMsg(`Officer "${created.fullName}" registered & assigned to ${created.departmentName}!`);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleToggleOfficerStatus = (id: string) => {
    setOfficers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, isAvailable: !o.isAvailable } : o))
    );
  };

  const handleDeleteOfficer = (id: string) => {
    setOfficers((prev) => prev.filter((o) => o.id !== id));
    setSuccessMsg('Officer record deleted.');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Municipal Departments & Officer Management
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Administrator portal to manage municipal departments, specialized officer assignments, and ward availability.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Building2 size={18} />} onClick={() => setDeptDialogOpen(true)} sx={{ borderRadius: 2.5, fontWeight: 700 }}>
            Add Department
          </Button>
          <Button variant="contained" startIcon={<UserPlus size={18} />} onClick={() => setOfficerDialogOpen(true)} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB' }}>
            Add Officer
          </Button>
        </Stack>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`Specialized Officers (${officers.length})`} sx={{ fontWeight: 800 }} />
          <Tab label={`Municipal Departments (${departments.length})`} sx={{ fontWeight: 800 }} />
        </Tabs>
      </Box>

      {/* Tab 0: Officers Management */}
      {tab === 0 && (
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3.5, border: '1px solid', borderColor: 'divider' }}>
          <Table>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Officer Name & Badge</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Specialization</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Ward</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Availability</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Score</TableCell>
                <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {officers.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#2563EB' }}>
                        {o.fullName}
                      </Typography>
                      <Chip label={o.badgeNumber} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                    </Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{o.email}</Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{o.departmentName}</TableCell>
                  <TableCell>{o.specialization}</TableCell>
                  <TableCell>{o.wardName}</TableCell>
                  <TableCell>
                    <Switch
                      checked={o.isAvailable}
                      onChange={() => handleToggleOfficerStatus(o.id)}
                      color="success"
                      size="small"
                    />
                    <Typography variant="caption" sx={{ ml: 1, fontWeight: 700, color: o.isAvailable ? '#10B981' : '#F59E0B' }}>
                      {o.isAvailable ? 'Active' : 'On Call'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#2563EB' }}>
                    {o.performanceScore}/100 ⭐ {o.rating}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => handleDeleteOfficer(o.id)} sx={{ color: 'text.secondary', '&:hover': { color: '#DC2626' } }}>
                      <Trash2 size={18} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab 1: Departments Management */}
      {tab === 1 && (
        <Grid container spacing={3}>
          {departments.map((d) => (
            <Grid item xs={12} sm={6} md={4} key={d.id}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3.5, border: '1px solid', borderColor: 'divider', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#2563EB' }}>
                    {d.name}
                  </Typography>
                  <Chip label={d.code} color="primary" size="small" sx={{ fontWeight: 800 }} />
                </Box>

                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, flexGrow: 1 }}>
                  {d.description}
                </Typography>

                <Box sx={{ bgcolor: 'action.hover', p: 1.5, borderRadius: 2, mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary', display: 'block' }}>
                    HEAD: {d.headName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Contact: {d.contactPhone}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ gap: 0.5 }}>
                  {d.categories.map((c, i) => (
                    <Chip key={i} label={c.toString().replace(/_/g, ' ')} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                  ))}
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add Department Dialog */}
      <Dialog open={deptDialogOpen} onClose={() => setDeptDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
        <form onSubmit={handleAddDept}>
          <DialogTitle sx={{ fontWeight: 800 }}>Create New Municipal Department</DialogTitle>
          <DialogContent>
            <Stack spacing= {2} sx={{ my: 1 }}>
              <TextField fullWidth label="Department Name *" placeholder="e.g. Animal Control Department" value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} required />
              <TextField fullWidth label="Department Code *" placeholder="e.g. ANIMAL" value={newDeptCode} onChange={(e) => setNewDeptCode(e.target.value)} required />
              <TextField fullWidth multiline rows={2} label="Description" value={newDeptDesc} onChange={(e) => setNewDeptDesc(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDeptDialogOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2.5, bgcolor: '#2563EB' }}>Create Department</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Add Officer Dialog */}
      <Dialog open={officerDialogOpen} onClose={() => setOfficerDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
        <form onSubmit={handleAddOfficer}>
          <DialogTitle sx={{ fontWeight: 800 }}>Register Specialized Field Officer</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ my: 1 }}>
              <TextField fullWidth label="Officer Full Name *" value={newOfficerName} onChange={(e) => setNewOfficerName(e.target.value)} required />
              <TextField fullWidth label="Email Address" value={newOfficerEmail} onChange={(e) => setNewOfficerEmail(e.target.value)} />
              <TextField fullWidth label="Phone Number" value={newOfficerPhone} onChange={(e) => setNewOfficerPhone(e.target.value)} />

              <FormControl fullWidth>
                <InputLabel>Assigned Department</InputLabel>
                <Select value={newOfficerDept} onChange={(e) => setNewOfficerDept(e.target.value)} label="Assigned Department">
                  {departments.map((d) => (
                    <MenuItem key={d.id} value={d.code}>{d.name} ({d.code})</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField fullWidth label="Specialization / Skills" placeholder="e.g. Asphalt Patching, Transformer Maintenance" value={newOfficerSpec} onChange={(e) => setNewOfficerSpec(e.target.value)} />
              <TextField fullWidth label="Assigned Ward" value={newOfficerWard} onChange={(e) => setNewOfficerWard(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOfficerDialogOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2.5, bgcolor: '#2563EB' }}>Register Officer</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};
