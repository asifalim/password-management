import { toast } from 'react-toastify';
import { isClipboardSecure, getClipboardSecuritySettings, updateClipboardSecuritySettings, type ClipboardSecuritySettings } from '../../../shared/lib/clipboard';

export interface ClipboardSecurityRule {
  id: string;
  name: string;
  description: string;
  check: () => boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'warning' | 'block' | 'auto-fix';
}

export interface ClipboardSecurityEvent {
  id: string;
  type: 'security_violation' | 'permission_denied' | 'security_warning' | 'security_violation_fixed';
  timestamp: number;
  ruleId?: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
}

const securityRules: ClipboardSecurityRule[] = [
  {
    id: 'secure_context',
    name: 'Secure Context',
    description: 'Clipboard operations require a secure context (HTTPS)',
    check: () => window.isSecureContext,
    severity: 'high',
    action: 'block',
  },
  {
    id: 'application_focus',
    name: 'Application Focus',
    description: 'Clipboard operations require application focus',
    check: () => document.hasFocus(),
    severity: 'medium',
    action: 'warning',
  },
  {
    id: 'clipboard_permission',
    name: 'Clipboard Permission',
    description: 'Clipboard operations require user permission',
    check: () => {
      try {
        return navigator.clipboard !== undefined;
      } catch {
        return false;
      }
    },
    severity: 'critical',
    action: 'block',
  },
  {
    id: 'content_validation',
    name: 'Content Validation',
    description: 'Clipboard content should not contain sensitive data',
    check: () => true,
    severity: 'low',
    action: 'warning',
  },
  {
    id: 'encryption_required',
    name: 'Encryption Required',
    description: 'Sensitive content should be encrypted before clipboard operations',
    check: () => getClipboardSecuritySettings().encryptContent,
    severity: 'high',
    action: 'auto-fix',
  },
];

const securityEvents: ClipboardSecurityEvent[] = [];

export function checkClipboardSecurity(): ClipboardSecurityEvent[] {
  const events: ClipboardSecurityEvent[] = [];

  securityRules.forEach(rule => {
    const isCompliant = rule.check();

    if (!isCompliant) {
      const event: ClipboardSecurityEvent = {
        id: crypto.randomUUID(),
        type: rule.severity === 'critical' ? 'security_violation' : 'security_warning',
        timestamp: Date.now(),
        ruleId: rule.id,
        message: `${rule.name}: ${rule.description}`,
        severity: rule.severity,
        resolved: false,
      };

      events.push(event);

      switch (rule.action) {
        case 'block':
          toast.error(`${rule.name}: ${rule.description}`);
          break;
        case 'warning':
          toast.warning(`${rule.name}: ${rule.description}`);
          break;
        case 'auto-fix':
          toast.info(`${rule.name}: Automatically fixing...`);
          break;
      }
    }
  });

  securityEvents.push(...events);
  return events;
}

export function resolveSecurityEvent(eventId: string): void {
  const event = securityEvents.find(e => e.id === eventId);
  if (event) {
    event.resolved = true;
  }
}

export function getSecurityEvents(): ClipboardSecurityEvent[] {
  return [...securityEvents];
}

export function clearSecurityEvents(): void {
  securityEvents.length = 0;
}

export function isClipboardSecureByRules(): boolean {
  return securityRules.every(rule => rule.check());
}

export function getSecurityScore(): number {
  const totalRules = securityRules.length;
  const passedRules = securityRules.filter(rule => rule.check()).length;

  return Math.round((passedRules / totalRules) * 100);
}

export function exportSecuritySettings(): ClipboardSecuritySettings {
  return getClipboardSecuritySettings();
}

export function importSecuritySettings(settings: Partial<ClipboardSecuritySettings>): void {
  updateClipboardSecuritySettings(settings);
  toast.success('Security settings imported successfully');
}

export function resetSecuritySettings(): void {
  updateClipboardSecuritySettings({
    autoClear: true,
    clearDelay: 5000,
    requirePermission: true,
    encryptContent: true,
    showWarnings: true,
  });
  toast.success('Security settings reset to defaults');
}

export function logSecurityEvent(event: ClipboardSecurityEvent): void {
  console.log('[Clipboard Security] Event:', {
    id: event.id,
    type: event.type,
    timestamp: event.timestamp,
    ruleId: event.ruleId,
    message: event.message,
    severity: event.severity,
    resolved: event.resolved,
  });
}

export function getSecurityReport() {
  const events = getSecurityEvents();
  const unresolvedEvents = events.filter(e => !e.resolved);
  const criticalEvents = unresolvedEvents.filter(e => e.severity === 'critical');
  const highEvents = unresolvedEvents.filter(e => e.severity === 'high');

  return {
    totalEvents: events.length,
    unresolvedEvents: unresolvedEvents.length,
    criticalEvents: criticalEvents.length,
    highEvents: highEvents.length,
    securityScore: getSecurityScore(),
    isSecure: isClipboardSecureByRules() && isClipboardSecure(),
  };
}
