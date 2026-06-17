import React from 'react';
import { Box, Typography, Paper, Chip, Divider, Alert } from '@mui/material';
import { FileDownload, Security, Folder } from '@mui/icons-material';

interface ExportFileProps {
  passwordCount: number;
  folderCount: number;
  isExporting: boolean;
}

export function ExportFile({ passwordCount, folderCount, isExporting }: ExportFileProps) {
  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 3, backgroundColor: 'background.default', mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          Export Summary
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <Chip icon={<FileDownload />} label={`${passwordCount} passwords`} size="small" variant="outlined" />
          <Chip icon={<Folder />} label={`${folderCount} folders`} size="small" variant="outlined" />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Security color="success" fontSize="small" />
          <Typography variant="caption" color="text.secondary">
            Passwords are exported in encrypted JSON format
          </Typography>
        </Box>
      </Paper>

      <Alert severity="info">
        Your passwords will be exported as a JSON file. Keep this file secure as it contains your encrypted password data.
      </Alert>
    </Box>
  );
}
