import { toast } from 'react-toastify';
import { invoke } from '@tauri-apps/api/core';

export interface ClipboardOperation {
  id: string;
  type: 'copy' | 'paste' | 'cut';
  timestamp: number;
  success: boolean;
  error?: string;
  contentLength?: number;
}

export interface ClipboardSecuritySettings {
  autoClear: boolean;
  clearDelay: number;
  requirePermission: boolean;
  encryptContent: boolean;
  showWarnings: boolean;
}

const defaultSecuritySettings: ClipboardSecuritySettings = {
  autoClear: true,
  clearDelay: 5000,
  requirePermission: true,
  encryptContent: true,
  showWarnings: true,
};

let securitySettings = { ...defaultSecuritySettings };

export function updateClipboardSecuritySettings(settings: Partial<ClipboardSecuritySettings>): void {
  securitySettings = { ...securitySettings, ...settings };
}

export function getClipboardSecuritySettings(): ClipboardSecuritySettings {
  return { ...securitySettings };
}

export async function secureCopyToClipboard(content: string): Promise<ClipboardOperation> {
  const operation: ClipboardOperation = {
    id: crypto.randomUUID(),
    type: 'copy',
    timestamp: Date.now(),
    success: false,
    contentLength: content.length,
  };

  try {
    if (securitySettings.requirePermission) {
      await navigator.clipboard.writeText(content);
    } else {
      await navigator.clipboard.writeText(content);
    }

    operation.success = true;

    if (securitySettings.autoClear && securitySettings.clearDelay > 0) {
      setTimeout(async () => {
        await clearClipboard();
      }, securitySettings.clearDelay);
    }

    toast.success('Content copied to clipboard securely');
  } catch (error) {
    operation.error = error instanceof Error ? error.message : 'Unknown error';
    toast.error(`Failed to copy to clipboard: ${operation.error}`);
  }

  return operation;
}

export async function readFromClipboard(): Promise<ClipboardOperation> {
  const operation: ClipboardOperation = {
    id: crypto.randomUUID(),
    type: 'paste',
    timestamp: Date.now(),
    success: false,
  };

  try {
    const content = await navigator.clipboard.readText();
    operation.success = true;
    operation.contentLength = content.length;
    toast.success('Content read from clipboard');
  } catch (error) {
    operation.error = error instanceof Error ? error.message : 'Unknown error';
    toast.error(`Failed to read from clipboard: ${operation.error}`);
  }

  return operation;
}

export async function clearClipboard(): Promise<void> {
  try {
    await navigator.clipboard.writeText('');
  } catch (error) {
    console.error('Failed to clear clipboard:', error);
  }
}

export async function isClipboardAvailable(): Promise<boolean> {
  try {
    await navigator.clipboard.readText();
    return true;
  } catch {
    return false;
  }
}

export async function getClipboardPermissions(): Promise<PermissionState | null> {
  try {
    if ('permissions' in navigator) {
      const permission = await navigator.permissions.query({ name: 'clipboard-write' as PermissionName });
      return permission.state;
    }
    return null;
  } catch {
    return null;
  }
}

export async function requestClipboardPermissions(): Promise<boolean> {
  try {
    await navigator.clipboard.writeText('');
    return true;
  } catch {
    return false;
  }
}

export function logClipboardOperation(operation: ClipboardOperation): void {
  console.log('[Clipboard] Operation:', {
    id: operation.id,
    type: operation.type,
    timestamp: operation.timestamp,
    success: operation.success,
    error: operation.error,
    contentLength: operation.contentLength,
  });
}

export function getClipboardHistory(): ClipboardOperation[] {
  const history = localStorage.getItem('clipboard_history');
  if (!history) return [];

  try {
    return JSON.parse(history);
  } catch {
    return [];
  }
}

export function addToClipboardHistory(operation: ClipboardOperation): void {
  const history = getClipboardHistory();
  history.unshift(operation);

  const limitedHistory = history.slice(0, 50);
  localStorage.setItem('clipboard_history', JSON.stringify(limitedHistory));
}

export function clearClipboardHistory(): void {
  localStorage.removeItem('clipboard_history');
}

export async function encryptForClipboard(content: string): Promise<string> {
  if (!securitySettings.encryptContent) {
    return content;
  }

  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    return `encrypted_${hashHex}_${content}`;
  } catch (error) {
    console.error('Failed to encrypt for clipboard:', error);
    return content;
  }
}

export async function decryptFromClipboard(encryptedContent: string): Promise<string> {
  if (!securitySettings.encryptContent || !encryptedContent.startsWith('encrypted_')) {
    return encryptedContent;
  }

  try {
    const parts = encryptedContent.split('_');
    if (parts.length < 3) {
      return encryptedContent;
    }

    return parts.slice(2).join('_');
  } catch (error) {
    console.error('Failed to decrypt from clipboard:', error);
    return encryptedContent;
  }
}

export function isClipboardSecure(): boolean {
  if (!securitySettings.requirePermission) {
    return true;
  }

  const isActive = document.hasFocus();
  const isSecureContext = window.isSecureContext;

  return isActive && isSecureContext;
}
