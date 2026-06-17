import React, { useState } from 'react';
import { Box, ListItem, ListItemText, ListItemIcon, IconButton, Chip, Typography } from '@mui/material';
import { Folder, Edit, Delete, MoreVert } from '@mui/icons-material';
import { PasswordFolder } from '../../../types';

interface FolderItemProps {
  folder: Partial<PasswordFolder> & { name: string; color: string };
  isSelected: boolean;
  onSelect: () => void;
  onEdit?: (updates: Partial<PasswordFolder>) => void;
  onDelete?: () => void;
  passwordCount?: number;
}

export function FolderItem({
  folder,
  isSelected,
  onSelect,
  passwordCount,
}: FolderItemProps) {
  const [showActions, setShowActions] = useState(false);

  return (
    <ListItem
      onClick={onSelect}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      sx={{
        cursor: 'pointer',
        backgroundColor: isSelected ? 'action.selected' : 'transparent',
        '&:hover': { backgroundColor: 'action.hover' },
        transition: 'background-color 0.2s',
        borderLeft: isSelected ? `3px solid ${folder.color}` : '3px solid transparent',
      }}
    >
      <ListItemIcon sx={{ minWidth: 40 }}>
        <Folder sx={{ color: folder.color }} />
      </ListItemIcon>

      <ListItemText
        primary={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" fontWeight={isSelected ? 'bold' : 'normal'}>
              {folder.name}
            </Typography>
            {passwordCount !== undefined && (
              <Chip label={passwordCount} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
            )}
          </Box>
        }
      />
    </ListItem>
  );
}
