import React from 'react';
import { Box, Typography, Paper, Button, Divider, Chip, Alert } from '@mui/material';
import { FileUpload, FileDownload, CloudUpload } from '@mui/icons-material';

interface ImportExportProps {
  onImport: () => void;
  onExport: () => void;
  isImporting?: boolean;
  isExporting?: boolean;
  lastImportDate?: string;
  lastExportDate?: string;
}

export function ImportExport({
  onImport,
  onExport,
  isImporting = false,
  isExporting = false,
  lastImportDate,
  lastExportDate,
}: ImportExportProps) {
  return (
    <Paper elevation={2} sx={{ borderRadius: 2, p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Import / Export
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Backup your passwords or migrate them to another service
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button
          variant="contained"
          startIcon={<CloudUpload />}
          onClick={onImport}
          disabled={isImporting}
          sx={{ flex: 1 }}
        >
          {isImporting ? 'Importing...' : 'Import Passwords'}
        </Button>
        <Button
          variant="outlined"
          startIcon={<FileDownload />}
          onClick={onExport}
          disabled={isExporting}
          sx={{ flex: 1 }}
        >
          {isExporting ? 'Exporting...' : 'Export Passwords'}
        </Button>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', gap: 2 }}>
        {lastImportDate && (
          <Chip
            icon={<FileUpload />}
            label={`Last import: ${lastImportDate}`}
            variant="outlined"
            size="small"
          />
        )}
        {lastExportDate && (
          <Chip
            icon={<FileDownload />}
            label={`Last export: ${lastExportDate}`}
            variant="outlined"
            size="small"
          />
        )}
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
        Data is exported in JSON format. Passwords are encrypted before export.
      </Typography>
    </Paper>
  );
}
