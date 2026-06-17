import React, { useState, useEffect, useCallback } from 'react';
import { secureCopyToClipboard, isClipboardSecure, readFromClipboard, clearClipboard, type ClipboardOperation } from '../../../shared/lib/clipboard';
import { checkClipboardSecurity } from '../utils/clipboardSecurity';
import { toast } from 'react-toastify';

interface SecureClipboardState {
  isSecure: boolean;
  isAvailable: boolean;
  isLoading: boolean;
  lastOperation: ClipboardOperation | null;
  operations: ClipboardOperation[];
  securityEvents: any[];
}

interface UseSecureClipboardReturn {
  state: SecureClipboardState;
  copy: (content: string) => Promise<ClipboardOperation>;
  paste: () => Promise<ClipboardOperation>;
  clear: () => Promise<void>;
  checkSecurity: () => any[];
  refreshSecurity: () => void;
  addOperation: (operation: ClipboardOperation) => void;
  removeOperation: (operationId: string) => void;
  clearOperations: () => void;
}

export function useSecureClipboard(): UseSecureClipboardReturn {
  const [state, setState] = useState<SecureClipboardState>({
    isSecure: false,
    isAvailable: false,
    isLoading: false,
    lastOperation: null,
    operations: [],
    securityEvents: [],
  });

  const refreshSecurity = useCallback(() => {
    const events = checkClipboardSecurity();
    setState(prev => ({ ...prev, securityEvents: events }));
  }, []);

  const checkSecurity = useCallback(() => {
    refreshSecurity();
    return state.securityEvents;
  }, [refreshSecurity, state.securityEvents]);

  const copy = useCallback(async (content: string): Promise<ClipboardOperation> => {
    if (!content) {
      throw new Error('No content to copy');
    }

    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const operation = await secureCopyToClipboard(content);
      setState(prev => ({
        ...prev,
        lastOperation: operation,
        operations: [operation, ...prev.operations].slice(0, 100),
        isLoading: false,
      }));

      toast.success('Content copied securely');
      return operation;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const operation: ClipboardOperation = {
        id: crypto.randomUUID(),
        type: 'copy',
        timestamp: Date.now(),
        success: false,
        error: errorMessage,
      };

      setState(prev => ({
        ...prev,
        lastOperation: operation,
        operations: [operation, ...prev.operations].slice(0, 100),
        isLoading: false,
      }));

      toast.error(`Failed to copy: ${errorMessage}`);
      throw error;
    }
  }, []);

  const paste = useCallback(async (): Promise<ClipboardOperation> => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const operation = await readFromClipboard();
      setState(prev => ({
        ...prev,
        lastOperation: operation,
        operations: [operation, ...prev.operations].slice(0, 100),
        isLoading: false,
      }));

      toast.success('Content read from clipboard');
      return operation;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const operation: ClipboardOperation = {
        id: crypto.randomUUID(),
        type: 'paste',
        timestamp: Date.now(),
        success: false,
        error: errorMessage,
      };

      setState(prev => ({
        ...prev,
        lastOperation: operation,
        operations: [operation, ...prev.operations].slice(0, 100),
        isLoading: false,
      }));

      toast.error(`Failed to read from clipboard: ${errorMessage}`);
      throw error;
    }
  }, []);

  const clear = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      await clearClipboard();
      setState(prev => ({ ...prev, isLoading: false }));
      toast.success('Clipboard cleared');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState(prev => ({ ...prev, isLoading: false }));
      toast.error(`Failed to clear clipboard: ${errorMessage}`);
      throw error;
    }
  }, []);

  const addOperation = useCallback((operation: ClipboardOperation) => {
    setState(prev => ({
      ...prev,
      operations: [operation, ...prev.operations].slice(0, 100),
    }));
  }, []);

  const removeOperation = useCallback((operationId: string) => {
    setState(prev => ({
      ...prev,
      operations: prev.operations.filter(op => op.id !== operationId),
    }));
  }, []);

  const clearOperations = useCallback(() => {
    setState(prev => ({ ...prev, operations: [] }));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        isSecure: isClipboardSecure(),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    refreshSecurity();
  }, [refreshSecurity]);

  return {
    state,
    copy,
    paste,
    clear,
    checkSecurity,
    refreshSecurity,
    addOperation,
    removeOperation,
    clearOperations,
  };
}
