import React, { useState } from 'react';
import { Box, Typography, Paper, List, TextField, Button, Divider, Chip } from '@mui/material';
import { Add, Search, Folder } from '@mui/icons-material';
import { useFolderManagement } from '../hooks/useFolderManagement';
import { FolderItem } from './FolderItem';
import { FolderForm } from './FolderForm';
import { PasswordFolder } from '../../../types';

interface FolderListProps {
  folders: PasswordFolder[];
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
  onAddFolder: (name: string, color?: string, icon?: string) => PasswordFolder;
  onEditFolder: (id: string, updates: Partial<PasswordFolder>) => void;
  onDeleteFolder: (id: string) => void;
}

export function FolderList({
  folders,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onEditFolder,
  onDeleteFolder,
}: FolderListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const filteredFolders = folders.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ p: 2, backgroundColor: 'primary.main', color: 'white' }}>
        <Typography variant="h6">Folders</Typography>
      </Box>

      <Box sx={{ p: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search folders..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
          sx={{ mb: 2 }}
        />

        <Button
          fullWidth
          variant="outlined"
          startIcon={<Add />}
          onClick={() => setShowForm(true)}
          sx={{ mb: 2 }}
        >
          New Folder
        </Button>
      </Box>

      <Divider />

      {showForm && (
        <Box sx={{ p: 2 }}>
          <FolderForm
            onSubmit={(name, color, icon) => {
              onAddFolder(name, color, icon);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        </Box>
      )}

      <List sx={{ p: 0 }}>
        <FolderItem
          folder={{ id: 'all', name: 'All Passwords', color: '#64748b', icon: 'folder' } as PasswordFolder}
          isSelected={selectedFolderId === null}
          onSelect={() => onSelectFolder(null)}
        />
        {filteredFolders.map(folder => (
          <FolderItem
            key={folder.id}
            folder={folder}
            isSelected={selectedFolderId === folder.id}
            onSelect={() => onSelectFolder(folder.id)}
            onEdit={(updates) => onEditFolder(folder.id, updates)}
            onDelete={() => onDeleteFolder(folder.id)}
          />
        ))}
      </List>

      {filteredFolders.length === 0 && folders.length > 0 && (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No folders match your search
          </Typography>
        </Box>
      )}

      {folders.length === 0 && !showForm && (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Folder sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="body2" color="text.secondary">
            No folders yet
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Create a folder to organize your passwords
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
