import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import { PasswordGenerator } from './PasswordGenerator';

interface GeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPassword?: (password: string) => void;
}

export function GeneratorModal({ open, onClose, onSelectPassword }: GeneratorModalProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ pb: 0 }}>Password Generator</DialogTitle>
      <DialogContent>
        <PasswordGenerator />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
