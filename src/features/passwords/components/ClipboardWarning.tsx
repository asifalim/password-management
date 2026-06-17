import React, { useState, useEffect } from 'react';
import { Alert, AlertTitle, Box, Typography, IconButton, Collapse, Slide } from '@mui/material';
import { Warning, Error, Info, CheckCircle, Close } from '@mui/icons-material';
import { checkClipboardSecurity, getSecurityEvents, resolveSecurityEvent, type ClipboardSecurityEvent } from '../utils/clipboardSecurity';
import { isClipboardSecure, getClipboardSecuritySettings } from '../../../shared/lib/clipboard';

interface ClipboardWarningProps {
  show: boolean;
  onClose?: () => void;
  autoHide?: boolean;
  autoHideDelay?: number;
}

export function ClipboardWarning({ 
  show, 
  onClose, 
  autoHide = true, 
  autoHideDelay = 5000 
}: ClipboardWarningProps) {
  const [events, setEvents] = useState<ClipboardSecurityEvent[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const refreshSecurityEvents = () => {
    const securityEvents = getSecurityEvents();
    setEvents(securityEvents);
  };

  useEffect(() => {
    if (show) {
      refreshSecurityEvents();
      setIsVisible(true);

      const securityEvents = checkClipboardEvents();
      if (securityEvents.length > 0) {
        setEvents(prev => [...prev, ...securityEvents]);
      }
    }
  }, [show]);

  useEffect(() => {
    if (autoHide && events.length > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [events.length, autoHide, autoHideDelay, onClose]);

  const getEventIcon = (event: ClipboardSecurityEvent) => {
    switch (event.type) {
      case 'security_violation':
        return <Error color="error" />;
      case 'permission_denied':
        return <Warning color="warning" />;
      case 'security_warning':
        return <Warning color="warning" />;
      case 'security_violation_fixed':
        return <CheckCircle color="success" />;
      default:
        return <Info color="info" />;
    }
  };

  const getEventColor = (event: ClipboardSecurityEvent) => {
    switch (event.severity) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'info';
    }
  };

  const getEventTitle = (event: ClipboardSecurityEvent) => {
    switch (event.type) {
      case 'security_violation':
        return 'Security Violation';
      case 'permission_denied':
        return 'Permission Denied';
      case 'security_warning':
        return 'Security Warning';
      case 'security_violation_fixed':
        return 'Security Fixed';
      default:
        return 'Information';
    }
  };

  const handleResolve = (eventId: string) => {
    resolveSecurityEvent(eventId);
    refreshSecurityEvents();
  };

  const checkClipboardEvents = () => {
    const newEvents = [];

    if (!isClipboardSecure()) {
      newEvents.push({
        id: crypto.randomUUID(),
        type: 'security_warning' as const,
        timestamp: Date.now(),
        message: 'Clipboard operations may not be secure in this context',
        severity: 'medium' as const,
        resolved: false,
      });
    }

    const settings = getClipboardSecuritySettings();
    if (settings.showWarnings && events.some(e => e.type === 'security_warning')) {
      newEvents.push({
        id: crypto.randomUUID(),
        type: 'security_warning' as const,
        timestamp: Date.now(),
        message: 'Security warnings are enabled',
        severity: 'low' as const,
        resolved: false,
      });
    }

    return newEvents;
  };

  if (!isVisible || events.length === 0) {
    return null;
  }

  return (
    <Slide direction="down" in={isVisible} timeout={300}>
      <Box
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1300,
          maxWidth: 400,
          maxHeight: 400,
          overflow: 'auto',
        }}
      >
        <Collapse in={isVisible} timeout={300}>
          {events.map((event) => (
            <Alert
              key={event.id}
              severity={getEventColor(event)}
              action={
                event.severity !== 'critical' && (
                  <IconButton
                    aria-label="resolve"
                    color="inherit"
                    size="small"
                    onClick={() => handleResolve(event.id)}
                  >
                    <CheckCircle fontSize="small" />
                  </IconButton>
                )
              }
              sx={{ mb: 1 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <AlertTitle>{getEventTitle(event)}</AlertTitle>
                  <Typography variant="body2">{event.message}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </Typography>
                </Box>
                {onClose && (
                  <IconButton
                    aria-label="close"
                    color="inherit"
                    size="small"
                    onClick={() => {
                      setIsVisible(false);
                      onClose();
                    }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                )}
              </Box>
            </Alert>
          ))}
        </Collapse>
      </Box>
    </Slide>
  );
}
