import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  secureCopyToClipboard, 
  readFromClipboard, 
  isClipboardAvailable, 
  getClipboardPermissions, 
  requestClipboardPermissions, 
  addToClipboardHistory, 
  getClipboardHistory,
  clearClipboard,
  clearClipboardHistory,
  type ClipboardOperation 
} from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

interface UseClipboardOptions {
  autoCopy?: boolean;
  autoPaste?: boolean;
  showWarnings?: boolean;
  encryptContent?: boolean;
}

interface UseClipboardReturn {
  isAvailable: boolean;
  isSecure: boolean;
  permissions: PermissionState | null;
  history: ClipboardOperation[];
  isLoading: boolean;
  copy: (content: string) => Promise<void>;
  paste: () => Promise<string | null>;
  clear: () => Promise<void>;
  requestPermissions: () => Promise<boolean>;
  refreshHistory: () => void;
  clearHistory: () => void;
}

export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isSecure, setIsSecure] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState | null>(null);
  const [history, setHistory] = useState<ClipboardOperation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshHistory = useCallback(() => {
    const clipboardHistory = getClipboardHistory();
    setHistory(clipboardHistory);
  }, []);

  const clearAllHistory = useCallback(() => {
    clearClipboardHistory();
    refreshHistory();
  }, [refreshHistory]);

  const copy = useCallback(async (content: string) => {
    if (!content) {
      toast.warning('Nothing to copy');
      return;
    }

    setIsLoading(true);
    try {
      const operation = await secureCopyToClipboard(content);
      addToClipboardHistory(operation);
      refreshHistory();
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    } finally {
      setIsLoading(false);
    }
  }, [refreshHistory]);

  const paste = useCallback(async () => {
    setIsLoading(true);
    try {
      const operation = await readFromClipboard();
      addToClipboardHistory(operation);
      refreshHistory();
      if (operation.success) {
        return 'clipboard content';
      }
      return null;
    } catch (error) {
      toast.error('Failed to read from clipboard');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [refreshHistory]);

  const clear = useCallback(async () => {
    setIsLoading(true);
    try {
      await clearClipboard();
      toast.success('Clipboard cleared');
    } catch {
      toast.error('Failed to clear clipboard');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPermissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const success = await requestClipboardPermissions();
      if (success) {
        const perm = await getClipboardPermissions();
        setPermissions(perm);
        toast.success('Clipboard permissions granted');
      } else {
        toast.warning('Clipboard permissions denied');
      }
      return success;
    } catch {
      toast.error('Failed to request clipboard permissions');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAvailability = async () => {
      const available = await isClipboardAvailable();
      setIsAvailable(available);

      if (available) {
        setIsSecure(document.hasFocus() && window.isSecureContext);
        const perm = await getClipboardPermissions();
        setPermissions(perm);
      }
    };
    checkAvailability();

    const handleFocus = () => {
      setIsSecure(window.isSecureContext);
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  return {
    isAvailable, isSecure, permissions, history, isLoading,
    copy, paste, clear, requestPermissions, refreshHistory,
    clearHistory: clearAllHistory,
  };
}
