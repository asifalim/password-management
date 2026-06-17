import { useState, useCallback, useEffect } from 'react';

export interface GeneratorHistoryEntry {
  id: string;
  password: string;
  strength: number;
  entropy: number;
  length: number;
  createdAt: string;
}

const HISTORY_KEY = 'generator_history';
const MAX_HISTORY = 50;

export function useGeneratorState() {
  const [history, setHistory] = useState<GeneratorHistoryEntry[]>([]);
  const [settings, setSettings] = useState({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecialChars: false,
    excludeAmbiguous: true,
  });

  const addToHistory = useCallback((entry: GeneratorHistoryEntry) => {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  return { history, settings, setSettings, addToHistory, clearHistory };
}
