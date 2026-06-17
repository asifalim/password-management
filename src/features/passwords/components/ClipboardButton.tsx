import React, { useState, useEffect, useCallback } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import { secureCopyToClipboard, isClipboardSecure, type ClipboardOperation } from '../../../shared/lib/clipboard';
import { Button, ButtonProps } from '@mui/material';
import { ContentCopy, CheckCircle, Warning, ErrorOutline } from '@mui/icons-material';
import { toast } from 'react-toastify';

interface ClipboardButtonProps {
  content: string;
  size?: 'small' | 'medium' | 'large';
  showToast?: boolean;
  encrypt?: boolean;
  onCopy?: (operation: ClipboardOperation) => void;
  onCopyError?: (error: string) => void;
  disabled?: boolean;
  sx?: any;
}

export function ClipboardButton({
  content,
  size = 'medium',
  showToast = true,
  encrypt = true,
  onCopy,
  onCopyError,
  ...props
}: ClipboardButtonProps) {
  const { copy, isAvailable, isSecure } = useClipboard();
  const [isCopying, setIsCopying] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const getButtonColor = (): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary' | 'inherit' => {
    if (!isAvailable) return 'warning';
    if (!isSecure) return 'warning';
    if (copySuccess) return 'success';
    return 'primary';
  };

  const getIcon = () => {
    if (!isAvailable) return <ErrorOutline />;
    if (!isSecure) return <Warning />;
    if (copySuccess) return <CheckCircle />;
    return <ContentCopy />;
  };

  const handleCopy = useCallback(async () => {
    if (!isAvailable || !isSecure) {
      if (onCopyError) {
        onCopyError('Clipboard not available or not secure');
      }
      toast.error('Clipboard not available or not secure');
      return;
    }

    setIsCopying(true);
    setCopySuccess(false);

    try {
      await copy(content);
      setCopySuccess(true);

      if (onCopy) {
        onCopy({
          id: crypto.randomUUID(),
          type: 'copy',
          timestamp: Date.now(),
          success: true,
          contentLength: content.length,
        });
      }

      if (showToast) {
        toast.success('Content copied to clipboard securely');
      }

      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (onCopyError) {
        onCopyError(errorMessage);
      }
      toast.error(`Failed to copy: ${errorMessage}`);
    } finally {
      setIsCopying(false);
    }
  }, [copy, content, isAvailable, isSecure, onCopy, onCopyError, showToast]);

  useEffect(() => {
    if (!isClipboardSecure()) {
      setShowWarning(true);
      toast.warning('Clipboard operations may not be secure in this context');
    } else {
      setShowWarning(false);
    }
  }, [isAvailable]);

  const sizeMap = {
    small: { height: 32, fontSize: '0.875rem' },
    medium: { height: 40, fontSize: '1rem' },
    large: { height: 48, fontSize: '1.125rem' },
  };

  return (
    <Button
      variant={copySuccess ? 'contained' : 'outlined'}
      color={getButtonColor()}
      size={size}
      onClick={handleCopy}
      disabled={isCopying || !isAvailable || !isSecure}
      startIcon={getIcon()}
      sx={{
        ...sizeMap[size],
        transition: 'all 0.2s ease',
        ...(copySuccess && {
          animation: 'pulse 0.5s ease-in-out',
        }),
      }}
      {...props}
    >
      {isCopying ? 'Copying...' : copySuccess ? 'Copied!' : 'Copy'}
      {showWarning && (
        <Warning
          sx={{ ml: 1, fontSize: '0.875rem', color: 'warning.main' }}
        />
      )}
    </Button>
  );
}
