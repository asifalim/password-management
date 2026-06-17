import { getSession, getSessionConfig, updateSessionConfig, isSessionExpired, type SessionConfig } from '../../../shared/lib/session';

export interface SessionSecurityRule {
  id: string;
  name: string;
  description: string;
  check: () => boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'warning' | 'block' | 'auto-fix';
}

export interface SessionSecurityEvent {
  id: string;
  type: 'timeout' | 'expired' | 'warning' | 'violation' | 'extend';
  timestamp: number;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
}

const securityRules: SessionSecurityRule[] = [
  {
    id: 'session_timeout',
    name: 'Session Timeout',
    description: 'Session should timeout after inactivity',
    check: () => !isSessionExpired(),
    severity: 'high',
    action: 'block',
  },
  {
    id: 'session_config',
    name: 'Session Configuration',
    description: 'Session config should have secure defaults',
    check: () => {
      const config = getSessionConfig();
      return config.timeoutMinutes <= 30 && config.requireAuth;
    },
    severity: 'medium',
    action: 'warning',
  },
  {
    id: 'session_token',
    name: 'Session Token',
    description: 'Session should have a valid token',
    check: () => {
      const session = getSession();
      return session !== null && session.token.length > 0;
    },
    severity: 'critical',
    action: 'block',
  },
  {
    id: 'session_storage',
    name: 'Session Storage',
    description: 'Session data should be stored securely',
    check: () => window.isSecureContext,
    severity: 'high',
    action: 'warning',
  },
];

const securityEvents: SessionSecurityEvent[] = [];

export function checkSessionSecurity(): SessionSecurityEvent[] {
  const events: SessionSecurityEvent[] = [];
  securityRules.forEach(rule => {
    if (!rule.check()) {
      const event: SessionSecurityEvent = {
        id: crypto.randomUUID(),
        type: 'violation',
        timestamp: Date.now(),
        message: `${rule.name}: ${rule.description}`,
        severity: rule.severity,
        resolved: false,
      };
      events.push(event);
      securityEvents.push(event);
    }
  });
  return events;
}

export function getSecurityEvents(): SessionSecurityEvent[] {
  return [...securityEvents];
}

export function clearSecurityEvents(): void {
  securityEvents.length = 0;
}

export function logSessionSecurityEvent(event: SessionSecurityEvent): void {
  console.log('[Session Security] Event:', { id: event.id, type: event.type, message: event.message, severity: event.severity });
}

export function exportSecurityConfig(): SessionConfig {
  return getSessionConfig();
}

export function importSecurityConfig(config: Partial<SessionConfig>): void {
  updateSessionConfig(config);
}

export function getSecurityReport() {
  const events = getSecurityEvents();
  const critical = events.filter(e => e.severity === 'critical' && !e.resolved);
  const high = events.filter(e => e.severity === 'high' && !e.resolved);
  return {
    totalEvents: events.length,
    critical: critical.length,
    high: high.length,
    isSecure: critical.length === 0 && high.length === 0,
  };
}

export function validateSessionConfig(config: SessionConfig): string[] {
  const errors: string[] = [];
  if (config.timeoutMinutes < 1) errors.push('Timeout must be at least 1 minute');
  if (config.timeoutMinutes > 120) errors.push('Timeout must not exceed 120 minutes');
  if (config.warningMinutes < 1) errors.push('Warning must be at least 1 minute');
  if (config.maxIdleMinutes < config.timeoutMinutes) errors.push('Max idle must be >= timeout');
  return errors;
}
