import React, { useState, useEffect } from 'react';
import { Alert, AlertTitle, Box, Typography, IconButton, Button, Slide } from '@mui/material';
import { Warning, AccessTime, Close, Refresh } from '@mui/icons-material';
import { getTimeUntilExpiry, formatSessionDuration, extendSession } from '../../../shared/lib/session';

interface SessionWarningProps {
  show: boolean;
  onClose?: () => void;
  onExtend?: () => void;
  autoHide?: boolean;
  autoHideDelay?: number;
}

export function SessionWarning({
  show,
  onClose,
  onExtend,
  autoHide = false,
  autoHideDelay = 10000,
}: SessionWarningProps) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const interval = setInterval(() => {
        setTimeLeft(getTimeUntilExpiry());
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setIsVisible(false);
    }
  }, [show]);

  useEffect(() => {
    if (autoHide && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, autoHideDelay);
      return () => clearTimeout(timer);
    }
  }, [isVisible, autoHide, autoHideDelay, onClose]);

  if (!show || !isVisible) return null;

  return (
    <Slide direction="down" in={isVisible} timeout={300}>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 2000,
          px: 2,
          pt: 1,
        }}
      >
        <Alert
          severity="warning"
          icon={<Warning />}
          action={
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccessTime sx={{ fontSize: 16 }} />
                {formatSessionDuration(timeLeft)}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  extendSession();
                  onExtend?.();
                }}
              >
                Extend
              </Button>
              <IconButton size="small" onClick={() => { setIsVisible(false); onClose?.(); }} aria-label="close">
                <Close fontSize="small" />
              </IconButton>
            </Box>
          }
          sx={{ maxWidth: 600, mx: 'auto' }}
        >
          <AlertTitle>Session Expiring Soon</AlertTitle>
          <Typography variant="body2">
            Your session will expire in {formatSessionDuration(timeLeft)}. Extend your session to stay logged in.
          </Typography>
        </Alert>
      </Box>
    </Slide>
  );
}
