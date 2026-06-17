import React, { useRef } from 'react';
import { Box, Typography, Button, Paper, Switch, FormControlLabel, Chip } from '@mui/material';
import { CloudUpload, CheckCircle, Description } from '@mui/icons-material';
import { validateFileType, getFileSizeDisplay } from '../utils/importExportValidation';

interface ImportFileProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  isImporting: boolean;
  overwrite: boolean;
  onOverwriteChange: (value: boolean) => void;
}

export function ImportFile({
  selectedFile,
  onFileSelect,
  isImporting,
  overwrite,
  onOverwriteChange,
}: ImportFileProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && validateFileType(file)) {
      onFileSelect(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileSelect(file);
  };

  return (
    <Box>
      <Paper
        variant="outlined"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        sx={{
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          borderStyle: 'dashed',
          backgroundColor: 'background.default',
          '&:hover': { backgroundColor: 'action.hover' },
          transition: 'all 0.2s',
          mb: 2,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.txt"
          onChange={handleFileChange}
          hidden
          disabled={isImporting}
        />

        {selectedFile ? (
          <Box>
            <CheckCircle color="success" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="body1">{selectedFile.name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {getFileSizeDisplay(selectedFile.size)}
            </Typography>
          </Box>
        ) : (
          <Box>
            <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant="body1" gutterBottom>
              Drop your JSON file here or click to browse
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Supports .json files up to 10MB
            </Typography>
          </Box>
        )}
      </Paper>

      {selectedFile && (
        <FormControlLabel
          control={<Switch checked={overwrite} onChange={(e) => onOverwriteChange(e.target.checked)} />}
          label="Overwrite existing passwords with same website/username"
        />
      )}

      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} hidden />
    </Box>
  );
}
