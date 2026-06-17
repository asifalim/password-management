import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, Slider, Switch, FormControlLabel, Divider, Chip, Alert } from '@mui/material';
import { AccessTime, Security, Refresh, Lock, Warning } from '@mui/icons-material';
import { useSession } from '../hooks/useSession';
import { useSessionSecurity } from '../hooks/useSessionSecurity';
import { SessionWarning } from './SessionWarning';
import { SessionTimeout } from './SessionTimeout';
import { formatSessionDuration, getTimeUntilExpiry } from '../../../shared/lib/session';
import { useAuth } from '../contexts/AuthContext';

export function SessionManager() {
  const { user, logout } = useAuth();
  const {
    session, config, isExpired, isWarning, timeUntilExpiry,
    duration, isActive, startSession, endSession, refreshActivity,
    extend, updateConfig, resetConfig,
  } = useSession();

  const { isSecure, securityScore, events, checkSecurity, getReport } = useSessionSecurity();

  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    if (isWarning && isActive) {
      setShowWarning(true);
    }
  }, [isWarning, isActive]);

  useEffect(() => {
    if (isExpired && isActive) {
      setShowTimeoutModal(true);
    }
  }, [isExpired, isActive]);

  const handleExtend = () => {
    extend();
    setShowWarning(false);
    setShowTimeoutModal(false);
  };

  const handleLogout = async () => {
    endSession();
    setShowTimeoutModal(false);
    logout?.();
  };

  return (
    <>
      <Paper elevation={2} sx={{ borderRadius: 2, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Session Management
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Chip icon={isActive ? <Security /> : <Lock />} label={isActive ? 'Active' : 'Inactive'} color={isActive ? 'success' : 'error'} size="small" />
          <Chip icon={<AccessTime />} label={`${duration} elapsed`} size="small" variant="outlined" />
          <Chip label={`Score: ${securityScore}%`} size="small" color={securityScore >= 80 ? 'success' : 'warning'} />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" gutterBottom>
            Timeout: {config.timeoutMinutes} minutes
          </Typography>
          <Slider
            value={config.timeoutMinutes}
            onChange={(_, value) => updateConfig({ timeoutMinutes: value as number })}
            min={1}
            max={60}
            step={1}
            marks={[{ value: 5, label: '5m' }, { value: 15, label: '15m' }, { value: 30, label: '30m' }, { value: 60, label: '60m' }]}
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" gutterBottom>
            Warning: {config.warningMinutes} minutes before expiry
          </Typography>
          <Slider
            value={config.warningMinutes}
            onChange={(_, value) => updateConfig({ warningMinutes: value as number })}
            min={1}
            max={10}
            step={1}
            marks={[{ value: 1, label: '1m' }, { value: 5, label: '5m' }, { value: 10, label: '10m' }]}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <FormControlLabel
          control={<Switch checked={config.requireAuth} onChange={(e) => updateConfig({ requireAuth: e.target.checked })} />}
          label="Require authentication for sensitive operations"
        />

        <FormControlLabel
          control={<Switch checked={config.rememberSession} onChange={(e) => updateConfig({ rememberSession: e.target.checked })} />}
          label="Remember session across restarts"
        />

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" startIcon={<Refresh />} onClick={handleExtend} disabled={!isActive}>
            Extend Session
          </Button>
          <Button variant="outlined" color="error" startIcon={<Lock />} onClick={handleLogout} disabled={!isActive}>
            End Session
          </Button>
          <Button variant="text" startIcon={<Security />} onClick={() => checkSecurity()}>
            Check Security
          </Button>
        </Box>

        {events.length > 0 && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {events.length} security events detected
          </Alert>
        )}
      </Paper>

      <SessionWarning
        show={showWarning}
        onClose={() => setShowWarning(false)}
        onExtend={handleExtend}
        autoHide
      />

      <SessionTimeout
        open={showTimeoutModal}
        onClose={() => setShowTimeoutModal(false)}
        onExtend={handleExtend}
        onLogout={handleLogout}
        timeUntilExpiry={timeUntilExpiry}
      />
    </>
  );
}
