import { User } from '../../types';

export interface SessionConfig {
  timeoutMinutes: number;
  warningMinutes: number;
  maxIdleMinutes: number;
  requireAuth: boolean;
  rememberSession: boolean;
  maxConcurrentSessions: number;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  startedAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isActive: boolean;
  metadata: Record<string, unknown>;
}

const DEFAULT_CONFIG: SessionConfig = {
  timeoutMinutes: 15,
  warningMinutes: 2,
  maxIdleMinutes: 30,
  requireAuth: true,
  rememberSession: false,
  maxConcurrentSessions: 1,
};

let currentConfig: SessionConfig = { ...DEFAULT_CONFIG };

export const SESSION_STORAGE_KEY = 'session_data';
export const SESSION_CONFIG_KEY = 'session_config';

export function getDefaultConfig(): SessionConfig {
  return { ...DEFAULT_CONFIG };
}

export function getSessionConfig(): SessionConfig {
  return { ...currentConfig };
}

export function updateSessionConfig(updates: Partial<SessionConfig>): SessionConfig {
  currentConfig = { ...currentConfig, ...updates };
  localStorage.setItem(SESSION_CONFIG_KEY, JSON.stringify(currentConfig));
  return getSessionConfig();
}

export function resetSessionConfig(): void {
  currentConfig = { ...DEFAULT_CONFIG };
  localStorage.removeItem(SESSION_CONFIG_KEY);
}

export function saveSession(token: string, user: User): Session {
  const now = new Date();
  const session: Session = {
    id: crypto.randomUUID(),
    userId: user.id,
    token,
    startedAt: now.toISOString(),
    lastActivityAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + currentConfig.timeoutMinutes * 60 * 1000).toISOString(),
    isActive: true,
    metadata: { userAgent: navigator.userAgent },
  };

  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  localStorage.setItem('authToken', token);

  return session;
}

export function getSession(): Session | null {
  try {
    const data = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data) as Session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem('authToken');
}

export function updateActivity(): void {
  const session = getSession();
  if (session) {
    session.lastActivityAt = new Date().toISOString();
    session.expiresAt = new Date(Date.now() + currentConfig.timeoutMinutes * 60 * 1000).toISOString();
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function isSessionExpired(): boolean {
  const session = getSession();
  if (!session || !session.isActive) return true;
  return new Date(session.expiresAt) <= new Date();
}

export function getTimeUntilExpiry(): number {
  const session = getSession();
  if (!session) return 0;
  const now = new Date().getTime();
  const expiry = new Date(session.expiresAt).getTime();
  return Math.max(0, expiry - now);
}

export function getTimeUntilWarning(): number {
  const timeUntilExpiry = getTimeUntilExpiry();
  return Math.max(0, timeUntilExpiry - currentConfig.warningMinutes * 60 * 1000);
}

export function isWarningTime(): boolean {
  const timeUntilWarning = getTimeUntilWarning();
  return timeUntilWarning > 0 && timeUntilWarning <= currentConfig.warningMinutes * 60 * 1000;
}

export function extendSession(minutes: number = 15): void {
  const session = getSession();
  if (session) {
    session.expiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    session.lastActivityAt = new Date().toISOString();
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function setSessionInactive(): void {
  const session = getSession();
  if (session) {
    session.isActive = false;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function getSessionDuration(): number {
  const session = getSession();
  if (!session) return 0;
  const start = new Date(session.startedAt).getTime();
  const now = new Date().getTime();
  return now - start;
}

export function formatSessionDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}

export function logSessionEvent(event: string, details?: Record<string, unknown>): void {
  console.log(`[Session] ${event}:`, { ...details, timestamp: new Date().toISOString() });
}
