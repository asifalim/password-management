import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';
import { Lock, Security, Info } from '@mui/icons-material';
import { SessionWarning } from './SessionWarning';
import { SessionTimeout } from './SessionTimeout';
import { useSession } from '../hooks/useSession';

interface SessionModalProps {
  open: boolean;
  onClose: () => void;
  type?: 'warning' | 'timeout' | 'info';
}

export function SessionModal({ open, onClose, type = 'info' }: SessionModalProps) {
  const { isExpired, isWarning, timeUntilExpiry, extend, endSession } = useSession();

  if (type === 'warning' && open) {
    return (
      <SessionWarning
        show={open}
        onClose={onClose}
        onExtend={() => { extend(); onClose(); }}
        autoHide={false}
      />
    );
  }

  if (type === 'timeout' && open) {
    return (
      <SessionTimeout
        open={open}
        onClose={onClose}
        onExtend={() => { extend(); onClose(); }}
        onLogout={() => { endSession(); onClose(); }}
        timeUntilExpiry={timeUntilExpiry}
      />
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: 'center' }}>
        <Security sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography variant="h6">Session Details</Typography>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: 'center' }}>
          <Info sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Manage your session security and activity settings.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
