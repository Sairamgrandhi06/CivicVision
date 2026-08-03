import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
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
} from '@mui/material';
import {
  Search,
  Filter,
  PlusCircle,
  Eye,
  ArrowUpDown,
  LayoutGrid,
  List as ListIcon,
  MapPin,
  Calendar,
  UserCheck,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';

export const MyComplaintsPage: React.FC = () => {
  const navigate = useNavigate();

  // View Mode: 'cards' | 'table'
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  // Query my complaints
  const { data: complaints, isLoading } = useQuery({
    queryKey: ['myComplaints'],
    queryFn: complaintService.getMyComplaints,
  });

  // Filter & sort calculation
  const filteredComplaints = useMemo(() => {
    if (!complaints) return [];

    return complaints
      .filter((c) => {
        const matchesSearch =
          (c.ticketNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.addressText || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory = categoryFilter === 'ALL' || c.category === categoryFilter;
        const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
      });
  }, [complaints, searchTerm, categoryFilter, statusFilter, sortBy]);

  // Paginated list
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage);
  const paginatedComplaints = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredComplaints.slice(start, start + itemsPerPage);
  }, [filteredComplaints, page]);

  const statusChipColor = (status: string) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return 'success';
      case 'IN_PROGRESS':
      case 'ASSIGNED':
      case 'WORK_PAUSED':
        return 'info';
      case 'SUBMITTED':
      case 'TRIAGED':
        return 'warning';
      case 'REJECTED':
        return 'error';
      default:
        return 'default';
    }
  };

  const priorityChipColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'error';
      case 'HIGH':
        return 'warning';
      case 'MEDIUM':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg">
      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B' }}>
            My Complaints Registry
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Search, filter, and track all your reported municipal civic issues in real-time.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PlusCircle size={20} />}
          onClick={() => navigate('/citizen/report-issue')}
          sx={{ py: 1.2, px: 2.5, borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
        >
          Raise New Complaint
        </Button>
      </Box>

      {/* Filter & Control Bar */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 4, borderRadius: 3, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search Box */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Ticket #, Category, or Address..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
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

          {/* Category Filter */}
          <Grid item xs={6} sm={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ borderRadius: 2.5 }}
              >
                <MenuItem value="ALL">All Categories</MenuItem>
                <MenuItem value="POTHOLE">Pothole</MenuItem>
                <MenuItem value="GARBAGE_ACCUMULATION">Garbage</MenuItem>
                <MenuItem value="BROKEN_STREETLIGHT">Streetlight</MenuItem>
                <MenuItem value="WATER_LEAKAGE">Water Leakage</MenuItem>
                <MenuItem value="OPEN_DRAIN">Open Drain</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Status Filter */}
          <Grid item xs={6} sm={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ borderRadius: 2.5 }}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="SUBMITTED">Submitted</MenuItem>
                <MenuItem value="ASSIGNED">Assigned</MenuItem>
                <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                <MenuItem value="RESOLVED">Resolved</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Sort By */}
          <Grid item xs={6} sm={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort Date</InputLabel>
              <Select
                value={sortBy}
                label="Sort Date"
                onChange={(e) => setSortBy(e.target.value as any)}
                sx={{ borderRadius: 2.5 }}
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="oldest">Oldest First</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* View Mode Toggle */}
          <Grid item xs={6} sm={1} sx={{ textAlign: 'right' }}>
            <Stack direction="row" spacing={0.5} justifyContent="flex-end">
              <Tooltip title="Table View">
                <IconButton
                  color={viewMode === 'table' ? 'primary' : 'default'}
                  onClick={() => setViewMode('table')}
                >
                  <ListIcon size={20} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Cards View">
                <IconButton
                  color={viewMode === 'cards' ? 'primary' : 'default'}
                  onClick={() => setViewMode('cards')}
                >
                  <LayoutGrid size={20} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Content Rendering */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
          <CircularProgress />
        </Box>
      ) : paginatedComplaints.length > 0 ? (
        <>
          {viewMode === 'table' ? (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: '1px solid #E2E8F0', mb: 3 }}>
              <Table>
                <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Complaint ID</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Priority</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Location Address</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Created Date</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Assigned Officer</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedComplaints.map((c) => (
                    <TableRow key={c.id} hover>
                      <TableCell sx={{ fontWeight: 700, color: '#2563EB' }}>
                        {c.ticketNumber}
                      </TableCell>
                      <TableCell>{c.category ? c.category.replace(/_/g, ' ') : 'Civic Issue'}</TableCell>
                      <TableCell>
                        <Chip label={c.severity || 'MEDIUM'} color={priorityChipColor(c.severity) as any} size="small" sx={{ fontWeight: 700 }} />
                      </TableCell>
                      <TableCell>
                        <Chip label={c.status ? c.status.replace(/_/g, ' ') : 'SUBMITTED'} color={statusChipColor(c.status) as any} size="small" sx={{ fontWeight: 700 }} />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.addressText || 'Coordinates Recorded'}
                      </TableCell>
                      <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>{c.assignedOfficerName || 'Ward Officer'}</TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Eye size={14} />}
                          onClick={() => navigate(`/citizen/complaints/${c.id}`)}
                          sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 700 }}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {paginatedComplaints.map((c) => (
                <Grid item xs={12} sm={6} md={4} key={c.id}>
                  <Card variant="outlined" sx={{ borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: 2 } }}>
                    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#2563EB' }}>
                          {c.ticketNumber}
                        </Typography>
                        <Chip label={c.status ? c.status.replace(/_/g, ' ') : 'SUBMITTED'} color={statusChipColor(c.status) as any} size="small" sx={{ fontWeight: 700 }} />
                      </Box>

                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B', mb: 1 }}>
                        {c.category ? c.category.replace(/_/g, ' ') : 'Civic Issue'}
                      </Typography>

                      <Stack spacing={1} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <MapPin size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.addressText || 'Location Coordinates Saved'}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Calendar size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: '#475569' }}>
                            Reported: {new Date(c.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <UserCheck size={16} color="#64748B" />
                          <Typography variant="caption" sx={{ color: '#475569' }}>
                            Officer: {c.assignedOfficerName || 'Ward Field Officer'}
                          </Typography>
                        </Box>
                      </Stack>

                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<Eye size={16} />}
                        onClick={() => navigate(`/citizen/complaints/${c.id}`)}
                        sx={{ textTransform: 'none', borderRadius: 2.5, fontWeight: 700 }}
                      >
                        View Full Timeline & Details
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, p) => setPage(p)}
                color="primary"
                shape="rounded"
              />
            </Box>
          )}
        </>
      ) : (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 4, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
          <AlertCircle size={48} color="#94A3B8" />
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 800, color: '#1E293B' }}>
            No Complaints Found
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
            No complaint matches your search criteria. Try adjusting your filters or submit a new report.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/citizen/report-issue')} sx={{ textTransform: 'none', borderRadius: 2.5, bgcolor: '#2563EB' }}>
            Report New Issue
          </Button>
        </Paper>
      )}
    </Container>
  );
};
