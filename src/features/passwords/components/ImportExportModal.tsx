import React, { useState, useRef } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, Alert, LinearProgress } from '@mui/material';
import { CloudUpload, FileUpload, FileDownload, CheckCircle, Error } from '@mui/icons-material';
import { useImportExport } from '../hooks/useImportExport';
import { ImportFile } from './ImportFile';
import { ExportFile } from './ExportFile';
import { validateFileType, getFileSizeDisplay, type ImportExportValidationResult } from '../utils/importExportValidation';
import { Password, PasswordFolder } from '../../../types';

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
  passwords: Password[];
  folders: PasswordFolder[];
  onImportComplete: (passwords: Password[], folders: PasswordFolder[]) => void;
}

type TabMode = 'import' | 'export';

export function ImportExportModal({
  open,
  onClose,
  passwords,
  folders,
  onImportComplete,
}: ImportExportModalProps) {
  const [mode, setMode] = useState<TabMode>('import');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<ImportExportValidationResult | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isImporting, isExporting, importResult, error, importFromFile, exportToFile, clearResult } = useImportExport();

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    clearResult();
    if (file && validateFileType(file)) {
      setValidationResult({
        isValid: true,
        errors: [],
        warnings: [],
        estimatedPasswords: 0,
        estimatedFolders: 0,
      });
    } else {
      setValidationResult(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    const result = await importFromFile(selectedFile, passwords, folders, overwrite);
    if (result.success) {
      setTimeout(() => onClose(), 2000);
    }
  };

  const handleExport = async () => {
    await exportToFile(passwords, folders);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
        <CloudUpload sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
        <Typography variant="h6">
          {mode === 'import' ? 'Import Passwords' : 'Export Passwords'}
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: 'flex', gap: 1, mb: 3, justifyContent: 'center' }}>
          <Button
            variant={mode === 'import' ? 'contained' : 'outlined'}
            startIcon={<FileUpload />}
            onClick={() => setMode('import')}
          >
            Import
          </Button>
          <Button
            variant={mode === 'export' ? 'contained' : 'outlined'}
            startIcon={<FileDownload />}
            onClick={() => setMode('export')}
          >
            Export
          </Button>
        </Box>

        {mode === 'import' ? (
          <ImportFile
            selectedFile={selectedFile}
            onFileSelect={handleFileSelect}
            isImporting={isImporting}
            overwrite={overwrite}
            onOverwriteChange={setOverwrite}
          />
        ) : (
          <ExportFile
            passwordCount={passwords.length}
            folderCount={folders.length}
            isExporting={isExporting}
          />
        )}

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

        {importResult && (
          <Alert severity={importResult.success ? 'success' : 'error'} sx={{ mt: 2 }}>
            {importResult.success ? (
              <Box>
                <Typography variant="body2">Import completed successfully</Typography>
                <Typography variant="caption">Imported {importResult.importedPasswords} passwords, {importResult.importedFolders} folders</Typography>
              </Box>
            ) : (
              <Typography variant="body2">{importResult.errors[0]}</Typography>
            )}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        {mode === 'import' ? (
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleImport}
            disabled={!selectedFile || isImporting}
          >
            {isImporting ? 'Importing...' : 'Import'}
          </Button>
        ) : (
          <Button
            variant="contained"
            startIcon={<FileDownload />}
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
