import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  Stack,
  Alert,
  Divider,
} from '@mui/material';
import { ChevronDown, Phone, Mail, Bot, CheckCircle2, HelpCircle, Send, ShieldAlert } from 'lucide-react';

export const OfficerHelpPage: React.FC = () => {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Support ticket dispatched to Municipal IT Control Room!');
    setTicketSubject('');
    setTicketMsg('');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Officer Help & Technical Support
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Field manuals, municipal IT dispatch contacts, and instant CivicBot assistance.
        </Typography>
      </Box>

      {successMsg && (
        <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: FAQs & Support Ticket */}
        <Grid item xs={12} md={7}>
          {/* FAQ Accordion */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Field Dispatch FAQs
            </Typography>

            <Accordion elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px !important', mb: 1.5 }}>
              <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>How do I request repair materials or asphalt machinery?</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Open the complaint details page, select "In Progress", and enter material requisitions in the Officer Remarks field. Supervisors are notified instantly.
                </Typography>
              </AccordionDetails>
            </Accordion>

            <Accordion elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px !important', mb: 1.5 }}>
              <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>What happens when an SLA deadline is breached?</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  SLA breach warnings escalate automatically to the Ward 12 Chief Supervisor. Submit a pause status with delay reasons if weather prevents work.
                </Typography>
              </AccordionDetails>
            </Accordion>

            <Accordion elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px !important' }}>
              <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Are before and after photos mandatory for closing tickets?</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Yes, municipal audit guidelines require at least 1 before and 1 after repair photo attached before ticket state changes to RESOLVED.
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Paper>

          {/* Submit Support Ticket */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
              Submit IT Support Ticket
            </Typography>

            <form onSubmit={handleSubmitTicket}>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="Ticket Subject / Issue Tag"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  required
                />
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Detailed Technical Description"
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  required
                />
                <Button type="submit" variant="contained" startIcon={<Send size={16} />} sx={{ borderRadius: 2.5, fontWeight: 700, bgcolor: '#2563EB', alignSelf: 'flex-start' }}>
                  Submit Support Ticket
                </Button>
              </Stack>
            </form>
          </Paper>
        </Grid>

        {/* Right Column: Emergency Contacts & AI Helper */}
        <Grid item xs={12} md={5}>
          {/* Emergency Dispatch Contacts */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: '#1E293B', color: '#FFFFFF' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ShieldAlert size={20} color="#EF4444" />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Emergency Dispatch Desk
              </Typography>
            </Box>

            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>WARD 12 CHIEF SUPERVISOR</Typography>
                <Typography variant="body1" sx={{ fontWeight: 800, color: '#60A5FA' }}>+91 98765 00099</Typography>
              </Box>
              <Divider sx={{ borderColor: '#334155' }} />
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>MUNICIPAL IT CONTROL ROOM</Typography>
                <Typography variant="body1" sx={{ fontWeight: 800, color: '#60A5FA' }}>+91 98765 00088</Typography>
              </Box>
              <Divider sx={{ borderColor: '#334155' }} />
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>ROADS & MATERIALS WAREHOUSE</Typography>
                <Typography variant="body1" sx={{ fontWeight: 800, color: '#60A5FA' }}>+91 98765 00077</Typography>
              </Box>
            </Stack>
          </Paper>

          {/* CivicBot Officer AI Info */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', textAlign: 'center' }}>
            <Bot size={40} color="#2563EB" style={{ marginBottom: 8 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              CivicBot Officer AI Assistant
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Click the floating bot icon at the bottom right to ask CivicBot for priority suggestions, SLA analysis, or remark generation.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
