import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Stack,
  Alert,
  Chip,
} from '@mui/material';
import { HelpCircle, ChevronDown, Phone, Mail, MessageSquare, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const HelpSupportPage: React.FC = () => {
  const [bugSubject, setBugSubject] = useState('');
  const [bugMessage, setBugMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const faqs = [
    {
      q: 'How quickly will my reported civic issue be inspected?',
      a: 'Once submitted, our AI triages the complaint and notifies the Ward Supervisor within 2 hours. Inspection and work allocation typically begin within 24 hours depending on severity.',
    },
    {
      q: 'What should I do if my complaint is marked as resolved but not repaired properly?',
      a: 'You can open the Complaint Details page and click "Reopen / Submit Feedback" within 7 days of resolution to trigger an audit inspection.',
    },
    {
      q: 'How does the AI Duplicate Detection feature work?',
      a: 'When you select your GPS location and issue category, our AI scans nearby reports within 50 meters. If a matching report exists, it suggests upvoting instead of creating a duplicate ticket.',
    },
    {
      q: 'Are my personal contact details visible to the public on the map?',
      a: 'No! Your full name and phone number remain completely confidential and are only visible to assigned municipal field officers.',
    },
  ];

  const emergencyNumbers = [
    { title: 'Municipal Control Room', number: '1800-425-1999', icon: '🏛️' },
    { title: 'Water Supply Emergency', number: '155313', icon: '💧' },
    { title: 'Electricity Board Helpline', number: '1912', icon: '⚡' },
    { title: 'Disaster Management Helpline', number: '1070', icon: '🚨' },
  ];

  const handleReportBug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugSubject || !bugMessage) return;
    setSubmitted(true);
    setBugSubject('');
    setBugMessage('');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B' }}>
          Municipal Help & Citizen Support
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B' }}>
          Find answers to common civic queries, emergency municipal helplines, or submit feedback.
        </Typography>
      </Box>

      {/* Emergency Helplines Cards */}
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mb: 2 }}>
        Emergency Municipal Contacts
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {emergencyNumbers.map((item, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: '1px solid #E2E8F0',
                bgcolor: '#FFFFFF',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              }}
            >
              <Typography variant="h4" sx={{ mb: 1 }}>{item.icon}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B', mb: 0.5 }}>
                {item.title}
              </Typography>
              <Chip label={item.number} color="primary" sx={{ fontWeight: 800, fontSize: '0.9rem' }} />
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        {/* Left Column: FAQ Accordion */}
        <Grid item xs={12} md={7}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mb: 2 }}>
            Frequently Asked Questions (FAQ)
          </Typography>

          <Stack spacing={1.5}>
            {faqs.map((faq, idx) => (
              <Accordion key={idx} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '12px !important', overflow: 'hidden' }}>
                <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                    {faq.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ bgcolor: '#F8FAFC' }}>
                  <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                    {faq.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Grid>

        {/* Right Column: Contact & Bug Report */}
        <Grid item xs={12} md={5}>
          <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mb: 1 }}>
              Report Portal Issue / Contact Admin
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 2.5 }}>
              Experiencing a bug or need technical support? Drop a message to our tech panel.
            </Typography>

            {submitted ? (
              <Alert severity="success" icon={<CheckCircle2 size={18} />}>
                Thank you! Your ticket has been logged with Municipal Tech Support.
              </Alert>
            ) : (
              <form onSubmit={handleReportBug}>
                <Stack spacing={2}>
                  <TextField fullWidth label="Subject / Issue Title" value={bugSubject} onChange={(e) => setBugSubject(e.target.value)} required />
                  <TextField fullWidth label="Detailed Message" value={bugMessage} onChange={(e) => setBugMessage(e.target.value)} multiline rows={3} required />
                  <Button type="submit" variant="contained" sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, bgcolor: '#2563EB' }}>
                    Submit Message
                  </Button>
                </Stack>
              </form>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
