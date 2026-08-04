import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Pagination,
  IconButton,
  Tooltip,
  CircularProgress,
  Stack,
  Alert,
  Divider,
} from '@mui/material';
import {
  Search,
  Eye,
  LayoutGrid,
  List as ListIcon,
  MapPin,
  Calendar,
  User,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  XCircle,
  Check,
} from 'lucide-react';
import { officerService } from '../../services/officerService';
import { Complaint } from '../../types';

export const OfficerAssignmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'oldest' | 'priority' | 'sla'>('latest');

  const [page, setPage] = useState(1);
  const itemsPerPage = 6;
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const activeOfficerId = localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
  const [activeDeptCode, setActiveDeptCode] = useState<string>('ROADS');

  React.useEffect(() => {
    officerService.getProfile(activeOfficerId).then((p) => setActiveDeptCode(p.departmentCode));

    const handleProfileChange = (e: any) => {
      const newId = e.detail || localStorage.getItem('civicvision_active_officer_id') || 'off-roads';
      officerService.getProfile(newId).then((p) => setActiveDeptCode(p.departmentCode));
    };

    window.addEventListener('officer_profile_changed', handleProfileChange);
    return () => window.removeEventListener('officer_profile_changed', handleProfileChange);
  }, [activeOfficerId]);

  // Query assigned complaints SCOPED to officer's department
  const { data: assignments, isLoading } = useQuery<Complaint[]>({
    queryKey: ['officerAssignments', activeDeptCode],
    queryFn: () => officerService.getAssignments(activeDeptCode),
  });

  // Action mutations
  const acceptMutation = useMutation({
    mutationFn: officerService.acceptComplaint,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['officerAssignments'] });
      setActionMsg(`Accepted complaint ${updated.ticketNumber || ''}`);
      setTimeout(() => setActionMsg(null), 3000);
    },
  });

  const startMutation = useMutation({
    mutationFn: officerService.startWork,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['officerAssignments'] });
      setActionMsg(`Work started on ticket ${updated.ticketNumber || ''}`);
      setTimeout(() => setActionMsg(null), 3000);
    },
  });

  // Filter & sort logic
  const filteredAssignments = useMemo(() => {
    if (!assignments) return [];

    return assignments
      .filter((c) => {
        const matchesSearch =
          (c.ticketNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.addressText || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.citizenName || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory = categoryFilter === 'ALL' || c.category === categoryFilter;
        const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || c.severity === priorityFilter;

        return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        if (sortBy === 'latest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortBy === 'sla') return new Date(a.slaDueAt || 0).getTime() - new Date(b.slaDueAt || 0).getTime();
        if (sortBy === 'priority') {
          const weights: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
          return (weights[b.severity] || 0) - (weights[a.severity] || 0);
        }
        return 0;
      });
  }, [assignments, searchTerm, categoryFilter, statusFilter, priorityFilter, sortBy]);

  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);
  const paginatedAssignments = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredAssignments.slice(start, start + itemsPerPage);
  }, [filteredAssignments, page]);

  return (
    <Container maxWidth="xl">
      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Assigned Complaints Registry
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Inspect, accept, update, and resolve all municipal tasks dispatched to your officer profile.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Table View">
            <IconButton color={viewMode === 'table' ? 'primary' : 'default'} onClick={() => setViewMode('table')}>
              <ListIcon size={20} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Grid Cards View">
            <IconButton color={viewMode === 'cards' ? 'primary' : 'default'} onClick={() => setViewMode('cards')}>
              <LayoutGrid size={20} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {actionMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setActionMsg(null)}>
          {actionMsg}
        </Alert>
      )}

      {/* Control Bar: Filters & Search */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Ticket #, Citizen, or Location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} color="#64748B" />
                  </InputAdornment>
                ),
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            />
          </Grid>

          <Grid item xs={6} sm={2} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} label="Category" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="ALL">All Categories</MenuItem>
                <MenuItem value="POTHOLE">Pothole / Road</MenuItem>
                <MenuItem value="GARBAGE_ACCUMULATION">Garbage Dump</MenuItem>
                <MenuItem value="BROKEN_STREETLIGHT">Streetlight</MenuItem>
                <MenuItem value="WATER_LEAKAGE">Water Leakage</MenuItem>
                <MenuItem value="OPEN_DRAIN">Drainage</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={2} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Status" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="SUBMITTED">Submitted</MenuItem>
                <MenuItem value="ASSIGNED">Assigned</MenuItem>
                <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                <MenuItem value="RESOLVED">Resolved</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={2} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} label="Priority" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="ALL">All Priorities</MenuItem>
                <MenuItem value="CRITICAL">Critical</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="LOW">Low</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={2} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} label="Sort By" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="latest">Latest Assigned</MenuItem>
                <MenuItem value="oldest">Oldest Assigned</MenuItem>
                <MenuItem value="priority">Highest Priority</MenuItem>
                <MenuItem value="sla">SLA Deadline</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Content Rendering */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : paginatedAssignments.length > 0 ? (
        <>
          {viewMode === 'table' ? (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3.5, border: '1px solid', borderColor: 'divider', mb: 3 }}>
              <Table>
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Ticket #</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Citizen</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Priority</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Location Address</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>SLA Target</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedAssignments.map((c) => (
                    <TableRow key={c.id} hover>
                      <TableCell sx={{ fontWeight: 700, color: '#2563EB' }}>
                        {c.ticketNumber}
                      </TableCell>
                      <TableCell>{(c.category || 'Civic Issue').replace(/_/g, ' ')}</TableCell>
                      <TableCell>{c.citizenName || 'Sairam Grandhi'}</TableCell>
                      <TableCell>
                        <Chip
                          label={c.severity || 'MEDIUM'}
                          size="small"
                          color={c.severity === 'CRITICAL' ? 'error' : c.severity === 'HIGH' ? 'warning' : 'info'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={(c.status || 'SUBMITTED').replace(/_/g, ' ')}
                          size="small"
                          color={c.status === 'RESOLVED' ? 'success' : 'primary'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.addressText}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: new Date(c.slaDueAt).getTime() < Date.now() ? '#EF4444' : '#2563EB' }}>
                        {c.slaDueAt ? new Date(c.slaDueAt).toLocaleDateString() : '24 Hours'}
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          {c.status === 'ASSIGNED' && (
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              onClick={() => acceptMutation.mutate(c.id)}
                              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                            >
                              Accept
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Eye size={14} />}
                            onClick={() => navigate(`/officer/complaints/${c.id}`)}
                            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                          >
                            View Details
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {paginatedAssignments.map((c) => (
                <Grid item xs={12} sm={6} md={4} key={c.id}>
                  <Card variant="outlined" sx={{ borderRadius: 3.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#2563EB' }}>
                          {c.ticketNumber}
                        </Typography>
                        <Chip
                          label={c.severity || 'MEDIUM'}
                          size="small"
                          color={c.severity === 'CRITICAL' ? 'error' : c.severity === 'HIGH' ? 'warning' : 'info'}
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>

                      <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                        {(c.category || 'Civic Issue').replace(/_/g, ' ')}
                      </Typography>

                      <Stack spacing={1} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <User size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                            Citizen: {c.citizenName || 'Registered Resident'}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <MapPin size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.addressText}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Clock size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            SLA Due: {c.slaDueAt ? new Date(c.slaDueAt).toLocaleDateString() : 'Within 48 hours'}
                          </Typography>
                        </Box>
                      </Stack>

                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<Eye size={16} />}
                        onClick={() => navigate(`/officer/complaints/${c.id}`)}
                        sx={{ textTransform: 'none', borderRadius: 2.5, fontWeight: 700 }}
                      >
                        Inspect Ticket Details
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" shape="rounded" />
            </Box>
          )}
        </>
      ) : (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>No Assigned Complaints Found</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Adjust your filters to view other tickets.</Typography>
        </Paper>
      )}
    </Container>
  );
};
