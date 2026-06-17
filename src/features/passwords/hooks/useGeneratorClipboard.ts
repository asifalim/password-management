import { useCallback, useState } from 'react';
import { secureCopyToClipboard, isClipboardSecure } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

export function useGeneratorClipboard() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = useCallback(async (password: string, id?: string) => {
    if (!isClipboardSecure()) {
      toast.warning('Clipboard operations may not be secure');
    }
    try {
      await secureCopyToClipboard(password);
      if (id) setCopiedId(id);
      toast.success('Password copied to clipboard');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy password');
    }
  }, []);

  return { copiedId, copyToClipboard };
}
