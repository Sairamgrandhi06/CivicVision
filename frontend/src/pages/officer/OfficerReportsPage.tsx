import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Alert,
} from '@mui/material';
import { FileText, Download, Printer, CheckCircle2, Calendar } from 'lucide-react';

export const OfficerReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('DAILY');
  const [format, setFormat] = useState('PDF');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleExport = () => {
    setSuccessMsg(`Generated and downloaded ${reportType.toLowerCase()} officer report in ${format} format!`);
    setTimeout(() => setSuccessMsg(null), 3500);
    window.print();
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Officer Dispatch & Performance Reports
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Generate official daily, weekly, and monthly municipal dispatch logs for supervisor sign-off.
          </Typography>
        </Box>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {/* Report Generator Controls */}
      <Paper elevation={0} sx={{ p: 4, mb: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
          Configure & Export Report
        </Typography>

        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Report Range</InputLabel>
              <Select value={reportType} onChange={(e) => setReportType(e.target.value)} label="Report Range" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="DAILY">Daily Summary Report</MenuItem>
                <MenuItem value="WEEKLY">Weekly Performance Audit</MenuItem>
                <MenuItem value="MONTHLY">Monthly SLA & Category Report</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Export Format</InputLabel>
              <Select value={format} onChange={(e) => setFormat(e.target.value)} label="Export Format" sx={{ borderRadius: 2.5 }}>
                <MenuItem value="PDF">PDF Summary Document</MenuItem>
                <MenuItem value="EXCEL">Excel Spreadsheet (.xlsx)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Stack direction="row" spacing={1.5}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<Download size={18} />}
                onClick={handleExport}
                sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', textTransform: 'none', py: 1 }}
              >
                Export Report
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Recent Generated Reports Table */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
          Recent Municipal Reports Log
        </Typography>

        <Stack spacing={2}>
          {[
            { name: 'Officer_Daily_Dispatch_Log_2026-08-04.pdf', date: 'Today, 08:00 AM', size: '1.4 MB' },
            { name: 'Ward_12_Weekly_SLA_Compliance_Week31.xlsx', date: 'Aug 01, 2026', size: '2.8 MB' },
            { name: 'Monthly_Pothole_Repair_Audit_July2026.pdf', date: 'Jul 31, 2026', size: '4.1 MB' },
          ].map((rep, idx) => (
            <Paper key={idx} variant="outlined" sx={{ p: 2, borderRadius: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <FileText size={20} color="#2563EB" />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{rep.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Generated: {rep.date} • {rep.size}</Typography>
                </Box>
              </Box>
              <Button size="small" variant="outlined" onClick={handleExport} startIcon={<Download size={14} />} sx={{ borderRadius: 2, fontWeight: 700 }}>
                Download
              </Button>
            </Paper>
          ))}
        </Stack>
      </Paper>
    </Container>
  );
};
