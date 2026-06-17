import { useState, useCallback } from 'react';
import { generatePassword, getDefaultOptions, validateOptions, type PasswordGenerationOptions, type PasswordGenerationResult } from '../utils/generator';
import { getDefaultCharacterSets, type CharacterSet } from '../utils/characterSets';
import { toast } from 'react-toastify';

interface UsePasswordGeneratorReturn {
  password: PasswordGenerationResult | null;
  options: PasswordGenerationOptions;
  characterSets: CharacterSet[];
  isGenerating: boolean;
  error: string | null;
  generate: (overrideOptions?: Partial<PasswordGenerationOptions>) => void;
  updateOptions: (updates: Partial<PasswordGenerationOptions>) => void;
  updateCharacterSets: (sets: CharacterSet[]) => void;
  toggleCharSet: (name: string) => void;
  resetOptions: () => void;
  setLength: (length: number) => void;
}

const defaultOptions = getDefaultOptions();
const defaultSets = getDefaultCharacterSets();

export function usePasswordGenerator(): UsePasswordGeneratorReturn {
  const [password, setPassword] = useState<PasswordGenerationResult | null>(null);
  const [options, setOptions] = useState<PasswordGenerationOptions>(defaultOptions);
  const [characterSets, setCharacterSets] = useState<CharacterSet[]>(defaultSets);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback((overrideOptions?: Partial<PasswordGenerationOptions>) => {
    setIsGenerating(true);
    setError(null);

    try {
      const mergedOptions = { ...options, ...overrideOptions };
      const validationErrors = validateOptions(mergedOptions);

      if (validationErrors.length > 0) {
        setError(validationErrors[0]);
        toast.error(validationErrors[0]);
        setIsGenerating(false);
        return;
      }

      const result = generatePassword(mergedOptions);
      setPassword(result);
      toast.success(`Generated password (strength: ${result.strength}%)`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate password';
      setError(message);
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  }, [options]);

  const updateOptions = useCallback((updates: Partial<PasswordGenerationOptions>) => {
    setOptions(prev => ({ ...prev, ...updates }));
  }, []);

  const updateCharacterSets = useCallback((sets: CharacterSet[]) => {
    setCharacterSets(sets);
    const newOptions = { ...options };
    sets.forEach(s => {
      if (s.name === 'lowercase') newOptions.includeLowercase = s.enabled;
      if (s.name === 'uppercase') newOptions.includeUppercase = s.enabled;
      if (s.name === 'numbers') newOptions.includeNumbers = s.enabled;
      if (s.name === 'special') newOptions.includeSpecialChars = s.enabled;
    });
    setOptions(newOptions);
  }, [options]);

  const toggleCharSet = useCallback((name: string) => {
    setCharacterSets(prev => prev.map(s => {
      if (s.name === name) {
        const enabled = !s.enabled;
        if (name === 'lowercase') updateOptions({ includeLowercase: enabled });
        if (name === 'uppercase') updateOptions({ includeUppercase: enabled });
        if (name === 'numbers') updateOptions({ includeNumbers: enabled });
        if (name === 'special') updateOptions({ includeSpecialChars: enabled });
        return { ...s, enabled };
      }
      return s;
    }));
  }, [updateOptions]);

  const resetOptions = useCallback(() => {
    setOptions(defaultOptions);
    setCharacterSets(defaultSets);
    setPassword(null);
    setError(null);
  }, []);

  const setLength = useCallback((length: number) => {
    setOptions(prev => ({ ...prev, length }));
  }, []);

  return {
    password,
    options,
    characterSets,
    isGenerating,
    error,
    generate,
    updateOptions,
    updateCharacterSets,
    toggleCharSet,
    resetOptions,
    setLength,
  };
}
