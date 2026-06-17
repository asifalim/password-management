import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth/contexts/AuthContext';
import { useClipboard } from '../hooks/useClipboard';
import { useClipboardSecurity } from '../hooks/useClipboardSecurity';
import { useSecureClipboard } from '../hooks/useSecureClipboard';
import { ClipboardButton } from './ClipboardButton';
import { ClipboardWarning } from './ClipboardWarning';
import { ClipboardHistory } from './ClipboardHistory';
import { SecureClipboardModal } from './SecureClipboardModal';
import { ClipboardAnalytics } from './ClipboardAnalytics';
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  IconButton, 
  Divider,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { 
  Edit, 
  Delete, 
  ContentCopy, 
  Security, 
  History,
  Analytics,
  Warning,
  Visibility,
  VisibilityOff,
  Add,
  Save
} from '@mui/icons-material';
import { toast } from 'react-toastify';

interface PasswordDetailProps {
  passwordId?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

interface Password {
  id: string;
  website: string;
  username: string;
  encryptedPassword: string;
  notes: string;
  websiteUrl: string;
  websiteIcon: string;
  folderId: string | null;
  isFavorite: boolean;
  lastUsedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function PasswordDetail({ passwordId, onEdit, onDelete }: PasswordDetailProps) {
  const { user } = useAuth();
  const [password, setPassword] = useState<Password | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSecureModal, setShowSecureModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSecuritySettings, setShowSecuritySettings] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [decryptedPassword, setDecryptedPassword] = useState<string>('');

  const { isAvailable, isSecure, copy, history, clear } = useClipboard();
  const { 
    isSecure: securityIsSecure, 
    securityScore, 
    events,
    settings
  } = useClipboardSecurity();
  const { state: secureState, copy: secureCopy, paste: securePaste, clear: secureClear } = useSecureClipboard();

  useEffect(() => {
    if (passwordId) {
      loadPassword();
    }
  }, [passwordId]);

  const loadPassword = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockPassword: Password = {
        id: passwordId || '1',
        website: 'example.com',
        username: 'user@example.com',
        encryptedPassword: 'encrypted_password_here',
        notes: 'This is a test password with notes',
        websiteUrl: 'https://example.com',
        websiteIcon: 'https://example.com/favicon.ico',
        folderId: null,
        isFavorite: false,
        lastUsedAt: '2024-01-15T10:30:00Z',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
      };

      setPassword(mockPassword);
      toast.success('Password loaded successfully');
    } catch (error) {
      toast.error('Failed to load password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPassword = useCallback(async () => {
    if (!password) return;

    try {
      await copy(password.encryptedPassword);
      toast.success('Password copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy password');
    }
  }, [copy, password]);

  const handleSecureCopy = useCallback(async () => {
    if (!password) return;

    try {
      await secureCopy(password.encryptedPassword);
      toast.success('Password copied securely to clipboard');
    } catch (error) {
      toast.error('Failed to copy password securely');
    }
  }, [secureCopy, password]);

  const handleShowPassword = useCallback(async () => {
    if (!password) return;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setDecryptedPassword('decrypted_password_123');
      setShowPassword(true);
      toast.success('Password decrypted for viewing');
    } catch (error) {
      toast.error('Failed to decrypt password');
    }
  }, [password]);

  const handleHidePassword = () => {
    setShowPassword(false);
    setDecryptedPassword('');
  };

  const handleClearClipboard = async () => {
    try {
      await clear();
      toast.success('Clipboard cleared');
    } catch (error) {
      toast.error('Failed to clear clipboard');
    }
  };

  const handleSecureClear = async () => {
    try {
      await secureClear();
      toast.success('Clipboard cleared securely');
    } catch (error) {
      toast.error('Failed to clear clipboard securely');
    }
  };

  const handleDelete = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Password deleted successfully');
      onDelete?.();
    } catch (error) {
      toast.error('Failed to delete password');
    } finally {
      setShowDeleteDialog(false);
    }
  };

  const getSecurityStatusColor = () => {
    if (!isAvailable) return 'error';
    if (!isSecure || !securityIsSecure) return 'warning';
    if (securityScore >= 80) return 'success';
    return 'warning';
  };

  const getSecurityStatusText = () => {
    if (!isAvailable) return 'Clipboard not available';
    if (!isSecure || !securityIsSecure) return 'Security issues detected';
    if (securityScore >= 80) return 'Secure';
    return 'Low security score';
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Typography>Loading password...</Typography>
      </Box>
    );
  }

  if (!password) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6">Password not found</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 3, backgroundColor: 'primary.main', color: 'white' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" component="h1">
              Password Details
            </Typography>
            <Chip
              icon={<Security />}
              label={getSecurityStatusText()}
              color={getSecurityStatusColor()}
              size="small"
              sx={{ color: 'white', borderColor: 'white' }}
            />
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Website Information
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <img
                      src={password.websiteIcon}
                      alt={password.website}
                      style={{ width: 32, height: 32, borderRadius: 4 }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {password.website}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {password.websiteUrl}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Credentials
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Username:
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {password.username}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Password:
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {'•'.repeat(showPassword ? decryptedPassword.length : 10)}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={showPassword ? handleHidePassword : handleShowPassword}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Actions
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<ContentCopy />}
                      onClick={handleCopyPassword}
                      disabled={!isAvailable}
                    >
                      Copy Password
                    </Button>

                    <Button
                      variant="outlined"
                      color="secondary"
                      startIcon={<Security />}
                      onClick={handleSecureCopy}
                      disabled={!isAvailable || !isSecure}
                    >
                      Copy Securely
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<History />}
                      onClick={() => setShowSecureModal(true)}
                    >
                      Open Secure Clipboard
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<Analytics />}
                      onClick={() => setShowAnalytics(!showAnalytics)}
                    >
                      Show Analytics
                    </Button>

                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      Delete Password
                    </Button>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Clipboard Status
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Available:
                    </Typography>
                    <Chip
                      label={isAvailable ? 'Yes' : 'No'}
                      size="small"
                      color={isAvailable ? 'success' : 'error'}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Secure:
                    </Typography>
                    <Chip
                      label={isSecure ? 'Yes' : 'No'}
                      size="small"
                      color={isSecure ? 'success' : 'warning'}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Security Score:
                    </Typography>
                    <Chip
                      label={`${securityScore}%`}
                      size="small"
                      color={securityScore >= 80 ? 'success' : 'warning'}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {showAnalytics && (
            <Box sx={{ mt: 3 }}>
              <ClipboardAnalytics />
            </Box>
          )}

          <ClipboardWarning show={true} />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Notes
          </Typography>
          <Paper variant="outlined" sx={{ p: 2, backgroundColor: 'background.default' }}>
            <Typography variant="body2">
              {password.notes || 'No notes available'}
            </Typography>
          </Paper>
        </Box>
      </Paper>

      <SecureClipboardModal
        open={showSecureModal}
        onClose={() => setShowSecureModal(false)}
        title="Secure Clipboard Operations"
        content={password.encryptedPassword}
        showHistory={true}
        showSecurity={true}
        showWarnings={true}
      />

      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <DialogTitle>Delete Password</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this password? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
