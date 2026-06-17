import React from 'react';
import { Box, Chip, Typography } from '@mui/material';
import { Folder, AllInbox } from '@mui/icons-material';
import { PasswordFolder } from '../../../types';

interface FolderFilterProps {
  folders: PasswordFolder[];
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
  totalPasswords: number;
  folderPasswordCounts: Record<string, number>;
}

export function FolderFilter({
  folders,
  selectedFolderId,
  onSelectFolder,
  totalPasswords,
  folderPasswordCounts,
}: FolderFilterProps) {
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', p: 1 }}>
      <Chip
        icon={<AllInbox />}
        label={`All (${totalPasswords})`}
        onClick={() => onSelectFolder(null)}
        color={selectedFolderId === null ? 'primary' : 'default'}
        variant={selectedFolderId === null ? 'filled' : 'outlined'}
        size="small"
      />
      {folders.map(folder => (
        <Chip
          key={folder.id}
          icon={<Folder sx={{ color: folder.color }} />}
          label={`${folder.name} (${folderPasswordCounts[folder.id] || 0})`}
          onClick={() => onSelectFolder(folder.id)}
          color={selectedFolderId === folder.id ? 'primary' : 'default'}
          variant={selectedFolderId === folder.id ? 'filled' : 'outlined'}
          size="small"
        />
      ))}
    </Box>
  );
}
