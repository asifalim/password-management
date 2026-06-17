import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Typography, 
  Box, 
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton
} from '@mui/material';
import { 
  Security, 
  CheckCircle, 
  Error,
  Close,
  Info
} from '@mui/icons-material';
import { getClipboardPermissions, requestClipboardPermissions, isClipboardAvailable, isClipboardSecure } from '../../../shared/lib/clipboard';

interface ClipboardPermissionPromptProps {
  open: boolean;
  onClose: () => void;
  onGrant: () => void;
  title?: string;
}

export function ClipboardPermissionPrompt({
  open,
  onClose,
  onGrant,
  title = 'Clipboard Permissions Required'
}: ClipboardPermissionPromptProps) {
  const [isChecking, setIsChecking] = useState(true);
  const [isAvailable, setIsAvailable] = useState(false);
  const [isSecure, setIsSecure] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkPermissions = async () => {
    setIsChecking(true);
    setError(null);

    try {
      const available = await isClipboardAvailable();
      setIsAvailable(available);

      if (available) {
        const secure = isClipboardSecure();
        setIsSecure(secure);

        const perm = await getClipboardPermissions();
        setPermissions(perm);
      } else {
        setError('Clipboard API is not available in this browser');
      }
    } catch (err) {
      setError((err as Error)?.message || 'Failed to check permissions');
    } finally {
      setIsChecking(false);
    }
  };

  const handleGrant = async () => {
    setIsChecking(true);
    try {
      const success = await requestClipboardPermissions();
      if (success) {
        const perm = await getClipboardPermissions();
        setPermissions(perm);
        setIsAvailable(true);
        setIsSecure(true);
        onGrant();
      } else {
        setError('Failed to grant clipboard permissions');
      }
    } catch (err) {
      setError((err as Error)?.message || 'Failed to grant permissions');
    } finally {
      setIsChecking(false);
    }
  };

  const getStatusIcon = (available: boolean, secure: boolean) => {
    if (!available) return <Error color="error" />;
    if (!secure) return <Error color="warning" />;
    return <CheckCircle color="success" />;
  };

  const getStatusText = (available: boolean, secure: boolean) => {
    if (!available) return 'Clipboard not available';
    if (!secure) return 'Clipboard not secure';
    return 'Clipboard available and secure';
  };

  const getStatusColor = (available: boolean, secure: boolean) => {
    if (!available) return 'error';
    if (!secure) return 'warning';
    return 'success';
  };

  useEffect(() => {
    if (open) {
      checkPermissions();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Security />
          {title}
        </Box>
      </DialogTitle>

      <DialogContent>
        {isChecking ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <Typography>Checking clipboard permissions...</Typography>
          </Box>
        ) : (
          <Box>
            <Alert
              severity={getStatusColor(isAvailable, isSecure)}
              sx={{ mb: 3 }}
              action={
                <IconButton
                  aria-label="close"
                  color="inherit"
                  size="small"
                  onClick={() => setError(null)}
                >
                  <Close fontSize="small" />
                </IconButton>
              }
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(isAvailable, isSecure)}
                <Typography variant="body2">
                  {getStatusText(isAvailable, isSecure)}
                </Typography>
              </Box>
            </Alert>

            <List>
              <ListItem>
                <ListItemIcon>
                  <Info color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="What are clipboard permissions?"
                  secondary="Clipboard permissions allow the application to securely access and modify the clipboard content. This is required for copying passwords and other sensitive information."
                />
              </ListItem>

              <ListItem>
                <ListItemIcon>
                  <Security color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Why are permissions needed?"
                  secondary="Clipboard operations require proper permissions to ensure security and prevent unauthorized access to sensitive data."
                />
              </ListItem>

              {permissions && (
                <ListItem>
                  <ListItemIcon>
                    <CheckCircle color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Current Permission Status"
                    secondary={`Permission state: ${permissions}`}
                  />
                </ListItem>
              )}
            </List>

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isChecking}>
          Cancel
        </Button>
        <Button
          onClick={handleGrant}
          variant="contained"
          disabled={isChecking || !isAvailable || !isSecure}
          startIcon={<Security />}
        >
          Grant Permissions
        </Button>
      </DialogActions>
    </Dialog>
  );
}
