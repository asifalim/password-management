import { useState, useEffect, useCallback, useRef } from 'react';
import { User } from '../../../types';
import {
  getSessionConfig, updateSessionConfig, resetSessionConfig,
  saveSession, getSession, clearSession, updateActivity,
  isSessionExpired, getTimeUntilExpiry, getTimeUntilWarning,
  isWarningTime, extendSession, setSessionInactive,
  getSessionDuration, formatSessionDuration,
  type Session, type SessionConfig,
} from '../../../shared/lib/session';
import { toast } from 'react-toastify';

interface UseSessionReturn {
  session: Session | null;
  config: SessionConfig;
  isExpired: boolean;
  isWarning: boolean;
  timeUntilExpiry: number;
  timeUntilWarning: number;
  duration: string;
  isActive: boolean;
  isLoading: boolean;
  startSession: (token: string, user: User) => void;
  endSession: () => void;
  refreshActivity: () => void;
  extend: (minutes?: number) => void;
  updateConfig: (updates: Partial<SessionConfig>) => void;
  resetConfig: () => void;
}

export function useSession(): UseSessionReturn {
  const [session, setSession] = useState<Session | null>(getSession());
  const [config, setConfig] = useState<SessionConfig>(getSessionConfig());
  const [isExpired, setIsExpired] = useState(isSessionExpired());
  const [isWarning, setIsWarning] = useState(false);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState(getTimeUntilExpiry());
  const [timeUntilWarning, setTimeUntilWarning] = useState(getTimeUntilWarning());
  const [duration, setDuration] = useState(formatSessionDuration(getSessionDuration()));
  const [isActive, setIsActive] = useState(session?.isActive || false);
  const [isLoading, setIsLoading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const refreshSessionState = useCallback(() => {
    const currentSession = getSession();
    const expired = isSessionExpired();

    setSession(currentSession);
    setIsExpired(expired);
    setIsWarning(isWarningTime());
    setTimeUntilExpiry(getTimeUntilExpiry());
    setTimeUntilWarning(getTimeUntilWarning());
    setDuration(formatSessionDuration(getSessionDuration()));
    setIsActive(currentSession?.isActive || false);
  }, []);

  const startSession = useCallback((token: string, user: User) => {
    setIsLoading(true);
    try {
      const newSession = saveSession(token, user);
      setSession(newSession);
      setIsActive(true);
      setIsExpired(false);
      toast.success('Session started');
    } catch (err) {
      toast.error('Failed to start session');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const endSession = useCallback(() => {
    setSessionInactive();
    clearSession();
    setSession(null);
    setIsActive(false);
    setIsExpired(true);
    toast.info('Session ended');
  }, []);

  const refreshActivity = useCallback(() => {
    updateActivity();
    refreshSessionState();
  }, [refreshSessionState]);

  const extend = useCallback((minutes?: number) => {
    extendSession(minutes);
    refreshSessionState();
    toast.success('Session extended');
  }, [refreshSessionState]);

  const updateConfig = useCallback((updates: Partial<SessionConfig>) => {
    const newConfig = updateSessionConfig(updates);
    setConfig(newConfig);
    refreshSessionState();
    toast.success('Session settings updated');
  }, [refreshSessionState]);

  const resetConfig = useCallback(() => {
    resetSessionConfig();
    setConfig(getSessionConfig());
    refreshSessionState();
    toast.success('Session settings reset');
  }, [refreshSessionState]);

  useEffect(() => {
    const handleActivity = () => {
      if (session?.isActive) {
        updateActivity();
        refreshSessionState();
      }
    };

    const events = ['mousedown', 'keydown', 'mousemove', 'touchstart', 'scroll', 'click'];
    events.forEach(event => window.addEventListener(event, handleActivity));

    intervalRef.current = setInterval(refreshSessionState, 1000);

    return () => {
      events.forEach(event => window.removeEventListener(event, handleActivity));
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session?.isActive, refreshSessionState]);

  return {
    session,
    config,
    isExpired,
    isWarning,
    timeUntilExpiry,
    timeUntilWarning,
    duration,
    isActive,
    isLoading,
    startSession,
    endSession,
    refreshActivity,
    extend,
    updateConfig,
    resetConfig,
  };
}
