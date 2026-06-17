import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Paper, 
  Button, 
  Divider,
  Chip,
  Alert,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { 
  Close, 
  Security, 
  Warning, 
  CheckCircle, 
  Info,
  ContentCopy,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { ClipboardButton } from './ClipboardButton';
import { ClipboardWarning } from './ClipboardWarning';
import { ClipboardHistory } from './ClipboardHistory';
import { useClipboard } from '../hooks/useClipboard';
import { useClipboardSecurity } from '../hooks/useClipboardSecurity';
import { secureCopyToClipboard, isClipboardSecure, getClipboardSecuritySettings } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

interface SecureClipboardModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  content?: string;
  showHistory?: boolean;
  showSecurity?: boolean;
  showWarnings?: boolean;
}

export function SecureClipboardModal({
  open,
  onClose,
  title = 'Secure Clipboard',
  content = '',
  showHistory = true,
  showSecurity = true,
  showWarnings = true,
}: SecureClipboardModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [localContent, setLocalContent] = useState(content);
  const [showContent, setShowContent] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { isAvailable, isSecure, copy, history, clear } = useClipboard();
  const { 
    isSecure: securityIsSecure, 
    securityScore, 
    events,
    settings
  } = useClipboardSecurity();

  useEffect(() => {
    if (open) {
      setIsVisible(true);
      setLocalContent(content);
    } else {
      setIsVisible(false);
      setCopySuccess(false);
    }
  }, [open, content]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const handleCopy = async () => {
    if (!localContent || !isAvailable || !isSecure) {
      toast.error('Cannot copy: clipboard not available or not secure');
      return;
    }

    setIsCopying(true);
    setCopySuccess(false);

    try {
      await copy(localContent);
      setCopySuccess(true);
      toast.success('Content copied securely');

      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      toast.error('Failed to copy content');
    } finally {
      setIsCopying(false);
    }
  };

  const handleClear = async () => {
    try {
      await clear();
      toast.success('Clipboard cleared');
    } catch (error) {
      toast.error('Failed to clear clipboard');
    }
  };

  const getSecurityStatusColor = () => {
    if (!isAvailable) return 'error';
    if (!isSecure || !securityIsSecure) return 'warning';
    if (securityScore >= 80) return 'success';
    return 'warning';
  };

  const getSecurityStatusIcon = () => {
    if (!isAvailable) return <Warning />;
    if (!isSecure || !securityIsSecure) return <Warning />;
    if (securityScore >= 80) return <CheckCircle />;
    return <Info />;
  };

  const getSecurityStatusText = () => {
    if (!isAvailable) return 'Clipboard not available';
    if (!isSecure || !securityIsSecure) return 'Security issues detected';
    if (securityScore >= 80) return 'Secure';
    return 'Low security score';
  };

  if (!open) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper
        elevation={24}
        sx={{
          width: '100%',
          maxWidth: 800,
          maxHeight: '90vh',
          borderRadius: 3,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            p: 3,
            backgroundColor: theme.palette.primary.main,
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Security />
            <Typography variant="h6" component="h2">
              {title}
            </Typography>
            <Chip
              icon={getSecurityStatusIcon()}
              label={getSecurityStatusText()}
              color={getSecurityStatusColor()}
              size="small"
              sx={{ color: 'white', borderColor: 'white' }}
            />
          </Box>

          <IconButton
            onClick={handleClose}
            sx={{ color: 'white' }}
            aria-label="close"
          >
            <Close />
          </IconButton>
        </Box>

        <Box sx={{ p: 3, flex: 1, overflow: 'auto' }}>
          <Box sx={{ display: 'grid', gap: 3 }}>
            {showSecurity && (
              <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Security Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  {getSecurityStatusIcon()}
                  <Typography variant="body2">
                    Score: {securityScore}% | Available: {isAvailable ? 'Yes' : 'No'} | Secure: {isSecure ? 'Yes' : 'No'}
                  </Typography>
                </Box>
                {events.length > 0 && (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      {events.length} security events detected
                    </Typography>
                  </Alert>
                )}
              </Paper>
            )}

            <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom>
                Content
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Content to copy:
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    backgroundColor: theme.palette.background.default,
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                    maxHeight: 200,
                    overflow: 'auto',
                  }}
                >
                  {localContent ? (
                    <Typography component="pre">
                      {showContent ? localContent : '•'.repeat(Math.min(localContent.length, 50))}
                    </Typography>
                  ) : (
                    <Typography color="text.secondary">No content available</Typography>
                  )}
                </Paper>
                <IconButton
                  size="small"
                  onClick={() => setShowContent(!showContent)}
                  sx={{ mt: 1 }}
                >
                  {showContent ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <ClipboardButton
                  content={localContent}
                  size="medium"
                  showToast={true}
                  encrypt={settings.encryptContent}
                  onCopy={(operation) => {
                    console.log('Copy operation:', operation);
                  }}
                  onCopyError={(error) => {
                    toast.error(`Copy failed: ${error}`);
                  }}
                  disabled={!localContent || !isAvailable || !isSecure || isCopying}
                />

                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleClear}
                  disabled={isCopying}
                  startIcon={<ContentCopy />}
                >
                  Clear Clipboard
                </Button>
              </Box>
            </Paper>

            {showWarnings && <ClipboardWarning show={true} />}

            {showHistory && <ClipboardHistory maxItems={5} autoRefresh={true} />}
          </Box>
        </Box>

        <Divider />

        <Box sx={{ p: 3, backgroundColor: theme.palette.background.default }}>
          <Typography variant="caption" color="text.secondary">
            Security settings: Auto-clear: {settings.autoClear ? 'Yes' : 'No'} | 
            Encryption: {settings.encryptContent ? 'Yes' : 'No'} | 
            Warnings: {settings.showWarnings ? 'Enabled' : 'Disabled'}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
