import React from 'react';
import { Box, Typography, Paper, Chip } from '@mui/material';
import { Folder } from '@mui/icons-material';
import { FolderNode } from '../utils/folderUtils';

interface FolderTreeProps {
  nodes: FolderNode[];
  selectedFolderId: string | null;
  onSelectFolder: (id: string) => void;
  level?: number;
}

export function FolderTree({ nodes, selectedFolderId, onSelectFolder, level = 0 }: FolderTreeProps) {
  if (nodes.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">No folders</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {nodes.map(node => (
        <Box key={node.id}>
          <Box
            onClick={() => onSelectFolder(node.id)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              pl: 2 + level * 2,
              cursor: 'pointer',
              borderRadius: 1,
              backgroundColor: selectedFolderId === node.id ? 'action.selected' : 'transparent',
              '&:hover': { backgroundColor: 'action.hover' },
              transition: 'all 0.2s',
            }}
          >
            <Folder sx={{ color: node.color, fontSize: 20 }} />
            <Typography variant="body2" sx={{ flex: 1 }}>{node.name}</Typography>
            {node.passwordCount > 0 && (
              <Chip label={node.passwordCount} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
            )}
          </Box>
          {node.children.length > 0 && (
            <FolderTree
              nodes={node.children}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              level={level + 1}
            />
          )}
        </Box>
      ))}
    </Box>
  );
}
