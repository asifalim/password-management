import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, LinearProgress } from '@mui/material';
import { Lock, AccessTime, Refresh } from '@mui/icons-material';
import { getTimeUntilExpiry, formatSessionDuration, extendSession } from '../../../shared/lib/session';
import { useAuth } from '../contexts/AuthContext';

interface SessionTimeoutProps {
  open: boolean;
  onClose: () => void;
  onExtend: () => void;
  onLogout: () => void;
  timeUntilExpiry: number;
}

export function SessionTimeout({
  open,
  onClose,
  onExtend,
  onLogout,
  timeUntilExpiry,
}: SessionTimeoutProps) {
  const [countdown, setCountdown] = useState(Math.floor(timeUntilExpiry / 1000));

  useEffect(() => {
    setCountdown(Math.floor(timeUntilExpiry / 1000));
  }, [timeUntilExpiry]);

  useEffect(() => {
    if (!open) return;
    const interval = setInterval(() => {
      setCountdown(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [open]);

  const handleExtend = () => {
    extendSession();
    onExtend();
    onClose();
  };

  const progress = (countdown / 30) * 100;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <Lock sx={{ fontSize: 48, color: 'warning.main' }} />
          <Typography variant="h6">Session Expiring</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Your session is about to expire. Extend to stay logged in.
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, my: 2 }}>
            <AccessTime color="warning" />
            <Typography variant="h4" color="warning.main">
              {countdown}s
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.max(0, progress)}
            color={countdown <= 10 ? 'error' : 'warning'}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button variant="contained" startIcon={<Refresh />} onClick={handleExtend}>
          Extend Session
        </Button>
        <Button variant="outlined" color="error" onClick={onLogout}>
          Logout
        </Button>
      </DialogActions>
    </Dialog>
  );
}
