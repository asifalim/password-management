import React, { useState, useEffect, useCallback } from 'react';
import { checkClipboardSecurity, resolveSecurityEvent, getSecurityEvents, getSecurityReport, type ClipboardSecurityEvent } from '../utils/clipboardSecurity';
import { isClipboardSecure, getClipboardSecuritySettings, updateClipboardSecuritySettings, type ClipboardSecuritySettings } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

interface UseClipboardSecurityReturn {
  isSecure: boolean;
  securityScore: number;
  events: ClipboardSecurityEvent[];
  settings: ClipboardSecuritySettings;
  checkSecurity: () => ClipboardSecurityEvent[];
  resolveEvent: (eventId: string) => void;
  updateSettings: (settings: Partial<ClipboardSecuritySettings>) => void;
  resetSettings: () => void;
  exportSettings: () => ClipboardSecuritySettings;
  importSettings: (settings: Partial<ClipboardSecuritySettings>) => void;
  getReport: () => {
    totalEvents: number;
    unresolvedEvents: number;
    criticalEvents: number;
    highEvents: number;
    securityScore: number;
    isSecure: boolean;
  };
}

export function useClipboardSecurity(): UseClipboardSecurityReturn {
  const [isSecure, setIsSecure] = useState(false);
  const [securityScore, setSecurityScore] = useState(0);
  const [events, setEvents] = useState<ClipboardSecurityEvent[]>([]);
  const [settings, setSettings] = useState<ClipboardSecuritySettings>(getClipboardSecuritySettings());

  const checkSecurity = useCallback(() => {
    const securityEvents = checkClipboardSecurity();
    setEvents(prev => [...prev, ...securityEvents]);
    return securityEvents;
  }, []);

  const resolveEvent = useCallback((eventId: string) => {
    resolveSecurityEvent(eventId);
    setEvents(prev => prev.map(event => 
      event.id === eventId ? { ...event, resolved: true } : event
    ));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<ClipboardSecuritySettings>) => {
    updateClipboardSecuritySettings(newSettings);
    setSettings(getClipboardSecuritySettings());
    toast.success('Security settings updated');
  }, []);

  const resetSettings = useCallback(() => {
    updateClipboardSecuritySettings({
      autoClear: true,
      clearDelay: 5000,
      requirePermission: true,
      encryptContent: true,
      showWarnings: true,
    });
    setSettings(getClipboardSecuritySettings());
    toast.success('Security settings reset to defaults');
  }, []);

  const exportSettings = useCallback((): ClipboardSecuritySettings => {
    return getClipboardSecuritySettings();
  }, []);

  const importSettings = useCallback((importedSettings: Partial<ClipboardSecuritySettings>) => {
    updateClipboardSecuritySettings(importedSettings);
    setSettings(getClipboardSecuritySettings());
    toast.success('Security settings imported successfully');
  }, []);

  const getReport = useCallback(() => {
    const report = getSecurityReport();
    setIsSecure(report.isSecure);
    setSecurityScore(report.securityScore);
    setEvents(getSecurityEvents());
    return report;
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsSecure(isClipboardSecure());
      const report = getSecurityReport();
      setSecurityScore(report.securityScore);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    checkSecurity();
  }, [checkSecurity]);

  return {
    isSecure,
    securityScore,
    events,
    settings,
    checkSecurity,
    resolveEvent,
    updateSettings,
    resetSettings,
    exportSettings,
    importSettings,
    getReport,
  };
}
