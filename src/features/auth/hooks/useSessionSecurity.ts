import { useState, useEffect, useCallback } from 'react';
import { getSessionConfig, updateSessionConfig, resetSessionConfig, type SessionConfig } from '../../../shared/lib/session';
import { checkSessionSecurity, getSecurityEvents, getSecurityReport, type SessionSecurityEvent } from '../utils/sessionSecurity';
import { toast } from 'react-toastify';

interface UseSessionSecurityReturn {
  isSecure: boolean;
  securityScore: number;
  events: SessionSecurityEvent[];
  config: SessionConfig;
  checkSecurity: () => SessionSecurityEvent[];
  updateConfig: (updates: Partial<SessionConfig>) => void;
  resetConfig: () => void;
  getReport: () => { totalEvents: number; critical: number; high: number; isSecure: boolean };
}

export function useSessionSecurity(): UseSessionSecurityReturn {
  const [isSecure, setIsSecure] = useState(true);
  const [securityScore, setSecurityScore] = useState(100);
  const [events, setEvents] = useState<SessionSecurityEvent[]>([]);
  const [config, setConfig] = useState<SessionConfig>(getSessionConfig());

  const checkSecurity = useCallback(() => {
    const newEvents = checkSessionSecurity();
    setEvents(prev => [...prev, ...newEvents]);
    setIsSecure(newEvents.filter(e => e.severity === 'critical').length === 0);
    return newEvents;
  }, []);

  const updateConfig = useCallback((updates: Partial<SessionConfig>) => {
    const newConfig = updateSessionConfig(updates);
    setConfig(newConfig);
    toast.success('Security settings updated');
  }, []);

  const resetConfig = useCallback(() => {
    resetSessionConfig();
    setConfig(getSessionConfig());
    toast.success('Security settings reset');
  }, []);

  const getReport = useCallback(() => {
    const report = getSecurityReport();
    setIsSecure(report.isSecure);
    return report;
  }, []);

  useEffect(() => {
    checkSecurity();
    const interval = setInterval(() => {
      const report = getSecurityReport();
      setSecurityScore(report.isSecure ? 100 : 50);
    }, 10000);
    return () => clearInterval(interval);
  }, [checkSecurity, getReport]);

  return { isSecure, securityScore, events, config, checkSecurity, updateConfig, resetConfig, getReport };
}
