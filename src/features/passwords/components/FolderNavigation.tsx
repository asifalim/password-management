import React from 'react';
import { Box, Typography, Breadcrumbs, Link } from '@mui/material';
import { Home, Folder } from '@mui/icons-material';
import { PasswordFolder } from '../../../types';
import { findFolderById } from '../utils/folderUtils';

interface FolderNavigationProps {
  folders: PasswordFolder[];
  currentFolderId: string | null;
  onNavigate: (folderId: string | null) => void;
}

export function FolderNavigation({ folders, currentFolderId, onNavigate }: FolderNavigationProps) {
  const currentFolder = currentFolderId ? findFolderById(folders, currentFolderId) : null;

  return (
    <Breadcrumbs sx={{ mb: 2 }}>
      <Link
        underline="hover"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer' }}
        color={currentFolderId === null ? 'text.primary' : 'inherit'}
        onClick={() => onNavigate(null)}
      >
        <Home fontSize="small" />
        All Passwords
      </Link>
      {currentFolder && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Folder sx={{ fontSize: 16, color: currentFolder.color }} />
          <Typography color="text.primary">{currentFolder.name}</Typography>
        </Box>
      )}
    </Breadcrumbs>
  );
}
