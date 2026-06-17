import React from 'react';
import { Box, Typography, Paper, IconButton, Chip, List, ListItem, ListItemText, Button } from '@mui/material';
import { ContentCopy, Delete, History as HistoryIcon } from '@mui/icons-material';
import { GeneratorHistoryEntry } from '../hooks/useGeneratorState';
import { secureCopyToClipboard } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

interface GeneratorHistoryProps {
  entries: GeneratorHistoryEntry[];
  onClear: () => void;
}

export function GeneratorHistory({ entries, onClear }: GeneratorHistoryProps) {
  const handleCopy = async (password: string) => {
    try {
      await secureCopyToClipboard(password);
      toast.success('Password copied');
    } catch {
      toast.error('Failed to copy');
    }
  };

  if (entries.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
        <HistoryIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
        <Typography variant="body2" color="text.secondary">No generated passwords yet</Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2">History ({entries.length})</Typography>
        <Button size="small" startIcon={<Delete />} onClick={onClear}>Clear</Button>
      </Box>
      <List dense>
        {entries.map(entry => (
          <ListItem key={entry.id} sx={{ borderRadius: 1, '&:hover': { backgroundColor: 'action.hover' } }}>
            <ListItemText
              primary={
                <Typography variant="body2" fontFamily="monospace">
                  {'•'.repeat(Math.min(entry.password.length, 20))}
                </Typography>
              }
              secondary={
                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                  <Chip label={`${entry.length} chars`} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />
                  <Chip label={`${entry.strength}%`} size="small" color={entry.strength >= 80 ? 'success' : entry.strength >= 60 ? 'info' : 'warning'} sx={{ height: 18, fontSize: '0.65rem' }} />
                </Box>
              }
            />
            <IconButton size="small" onClick={() => handleCopy(entry.password)}><ContentCopy fontSize="small" /></IconButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
