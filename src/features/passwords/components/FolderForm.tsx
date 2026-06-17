import React, { useState } from 'react';
import { Box, TextField, Button, Chip } from '@mui/material';
import { getFolderColors, getFolderIcons, validateFolderName } from '../utils/folderUtils';

interface FolderFormProps {
  initialName?: string;
  initialColor?: string;
  initialIcon?: string;
  onSubmit: (name: string, color: string, icon: string) => void;
  onCancel: () => void;
}

export function FolderForm({ initialName = '', initialColor, initialIcon, onSubmit, onCancel }: FolderFormProps) {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor || getFolderColors()[0]);
  const [icon, setIcon] = useState(initialIcon || getFolderIcons()[0]);
  const [error, setError] = useState<string | null>(null);

  const colors = getFolderColors();
  const icons = getFolderIcons();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFolderName(name)) {
      setError('Folder name must be between 1 and 50 characters');
      return;
    }
    onSubmit(name.trim(), color, icon);
    setName('');
    setColor(getFolderColors()[0]);
    setIcon(getFolderIcons()[0]);
    setError(null);
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <TextField
        fullWidth
        size="small"
        label="Folder name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
        error={!!error}
        helperText={error}
        autoFocus
        sx={{ mb: 2 }}
      />

      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {colors.map(c => (
            <Box
              key={c}
              onClick={() => setColor(c)}
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: c,
                cursor: 'pointer',
                border: color === c ? '2px solid white' : '2px solid transparent',
                boxShadow: color === c ? `0 0 0 2px ${c}` : 'none',
                transition: 'all 0.2s',
                '&:hover': { transform: 'scale(1.15)' },
              }}
            />
          ))}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button type="submit" variant="contained" size="small">
          {initialName ? 'Update' : 'Create'}
        </Button>
        <Button variant="text" size="small" onClick={onCancel}>
          Cancel
        </Button>
      </Box>
    </Box>
  );
}
