export interface PasswordComplexity {
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSpecialChars: boolean;
  excludeAmbiguous: boolean;
  minLength: number;
  maxLength: number;
  defaultLength: number;
}

export interface PasswordGenerationOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSpecialChars: boolean;
  excludeAmbiguous: boolean;
  excludeSimilar: boolean;
  minNumbers: number;
  minSpecial: number;
}

export interface PasswordGenerationResult {
  password: string;
  options: PasswordGenerationOptions;
  strength: number;
  entropy: number;
  timestamp: number;
}

import { LOWERCASE_CHARS, UPPERCASE_CHARS, NUMBER_CHARS, SPECIAL_CHARS, AMBIGUOUS_CHARS, SIMILAR_CHARS } from './characterSets';

export function getDefaultOptions(): PasswordGenerationOptions {
  return {
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecialChars: false,
    excludeAmbiguous: true,
    excludeSimilar: false,
    minNumbers: 1,
    minSpecial: 0,
  };
}

function getCharset(options: PasswordGenerationOptions): string {
  let chars = '';
  if (options.includeLowercase) chars += LOWERCASE_CHARS;
  if (options.includeUppercase) chars += UPPERCASE_CHARS;
  if (options.includeNumbers) chars += NUMBER_CHARS;
  if (options.includeSpecialChars) chars += SPECIAL_CHARS;

  if (options.excludeAmbiguous) {
    chars = chars.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
  }

  if (options.excludeSimilar) {
    chars = chars.split('').filter(c => !SIMILAR_CHARS.includes(c)).join('');
  }

  if (chars.length === 0) {
    chars = LOWERCASE_CHARS + UPPERCASE_CHARS + NUMBER_CHARS;
  }

  return chars;
}

function getRandomChar(charset: string): string {
  const index = Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / (0xFFFFFFFF + 1) * charset.length);
  return charset[index];
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / (0xFFFFFFFF + 1) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function generatePassword(options: Partial<PasswordGenerationOptions> = {}): PasswordGenerationResult {
  const mergedOptions = { ...getDefaultOptions(), ...options };
  const { length, minNumbers, minSpecial } = mergedOptions;

  const charset = getCharset(mergedOptions);
  const passwordChars: string[] = [];

  for (let i = 0; i < minNumbers; i++) {
    passwordChars.push(getRandomChar(NUMBER_CHARS));
  }

  for (let i = 0; i < minSpecial; i++) {
    passwordChars.push(getRandomChar(SPECIAL_CHARS));
  }

  while (passwordChars.length < length) {
    passwordChars.push(getRandomChar(charset));
  }

  const password = shuffleArray(passwordChars).join('');
  const entropy = calculateEntropy(password, charset);
  const strength = calculateStrength(entropy, length);

  const result: PasswordGenerationResult = {
    password,
    options: mergedOptions,
    strength,
    entropy,
    timestamp: Date.now(),
  };

  return result;
}

export function calculateEntropy(password: string, charset: string): number {
  const poolSize = charset.length;
  const passwordLength = password.length;
  return passwordLength * Math.log2(poolSize);
}

export function calculateStrength(entropy: number, length: number): number {
  let strength = 0;

  if (entropy >= 128) strength = 100;
  else if (entropy >= 80) strength = 80;
  else if (entropy >= 60) strength = 60;
  else if (entropy >= 40) strength = 40;
  else strength = 20;

  if (length >= 16) strength = Math.min(100, strength + 10);
  if (length >= 20) strength = Math.min(100, strength + 10);
  if (length < 8) strength = Math.max(0, strength - 30);

  return Math.max(0, Math.min(100, strength));
}

export function validateOptions(options: PasswordGenerationOptions): string[] {
  const errors: string[] = [];

  if (options.length < 4) errors.push('Password length must be at least 4 characters');
  if (options.length > 128) errors.push('Password length must not exceed 128 characters');
  if (!options.includeLowercase && !options.includeUppercase && !options.includeNumbers && !options.includeSpecialChars) {
    errors.push('At least one character type must be selected');
  }
  if (options.minNumbers + options.minSpecial > options.length) {
    errors.push('Minimum requirements exceed password length');
  }

  return errors;
}

export function generateMultiplePasswords(count: number, options: Partial<PasswordGenerationOptions> = {}): PasswordGenerationResult[] {
  return Array.from({ length: count }, () => generatePassword(options));
}

export function getPasswordStrengthLabel(strength: number): string {
  if (strength >= 80) return 'Very Strong';
  if (strength >= 60) return 'Strong';
  if (strength >= 40) return 'Moderate';
  if (strength >= 20) return 'Weak';
  return 'Very Weak';
}

export function getPasswordStrengthColor(strength: number): 'error' | 'warning' | 'info' | 'success' {
  if (strength >= 80) return 'success';
  if (strength >= 60) return 'info';
  if (strength >= 40) return 'warning';
  return 'error';
}

export function getPasswordStrengthVariant(strength: number): 'danger' | 'warning' | 'primary' | 'success' {
  if (strength >= 80) return 'success';
  if (strength >= 60) return 'primary';
  if (strength >= 40) return 'warning';
  return 'danger';
}

export function estimateCrackTime(entropy: number): string {
  const guessesPerSecond = 1_000_000_000_000;
  const combinations = Math.pow(2, entropy);
  const seconds = combinations / guessesPerSecond;

  if (seconds < 1) return 'less than a second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 315360000) return `${Math.round(seconds / 31536000)} years`;
  return 'centuries';
}

export function logGeneration(result: PasswordGenerationResult): void {
  console.log('[Password Generator] Generated:', {
    length: result.password.length,
    strength: result.strength,
    entropy: result.entropy,
    timestamp: result.timestamp,
  });
}
