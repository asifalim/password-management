export interface PasswordStrengthResult {
  score: number;
  label: string;
  color: 'error' | 'warning' | 'info' | 'success';
  feedback: string[];
  crackTime: string;
  entropy: number;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumbers: boolean;
  hasSpecialChars: boolean;
  isCommon: boolean;
  isRepeated: boolean;
  isSequential: boolean;
}

const COMMON_PASSWORDS = new Set([
  'password', '123456', '12345678', 'qwerty', 'admin',
  'welcome', 'monkey', 'dragon', 'master', 'letmein',
  'login', 'abc123', 'passw0rd', 'shadow', 'sunshine',
  'trustno1', 'iloveyou', 'princess', 'football', 'baseball',
]);

export function analyzePasswordStrength(password: string): PasswordStrengthResult {
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecialChars = /[^a-zA-Z0-9]/.test(password);
  const isCommon = COMMON_PASSWORDS.has(password.toLowerCase());
  const isRepeated = /(.)\1{2,}/.test(password);
  const isSequential = checkSequential(password);

  let charPoolSize = 0;
  if (hasLowercase) charPoolSize += 26;
  if (hasUppercase) charPoolSize += 26;
  if (hasNumbers) charPoolSize += 10;
  if (hasSpecialChars) charPoolSize += 32;

  const entropy = password.length * Math.log2(Math.max(charPoolSize, 1));
  const score = calculateStrengthScore(password, entropy, isCommon, isRepeated, isSequential);

  const feedback: string[] = [];
  if (password.length < 8) feedback.push('Use at least 8 characters');
  if (!hasLowercase) feedback.push('Add lowercase letters');
  if (!hasUppercase) feedback.push('Add uppercase letters');
  if (!hasNumbers) feedback.push('Add numbers');
  if (!hasSpecialChars) feedback.push('Add special characters');
  if (isCommon) feedback.push('This password is commonly used');
  if (isRepeated) feedback.push('Avoid repeated characters');
  if (isSequential) feedback.push('Avoid sequential characters');
  if (password.length < 12) feedback.push('Consider using a longer password');

  return {
    score,
    label: getLabel(score),
    color: getColor(score),
    feedback,
    crackTime: estimateCrackTime(entropy),
    entropy,
    hasLowercase,
    hasUppercase,
    hasNumbers,
    hasSpecialChars,
    isCommon,
    isRepeated,
    isSequential,
  };
}

function checkSequential(password: string): boolean {
  const sequences = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const lower = password.toLowerCase();
  return sequences.some(seq => {
    for (let i = 0; i < seq.length - 2; i++) {
      if (lower.includes(seq.substring(i, i + 3))) return true;
    }
    return false;
  });
}

function calculateStrengthScore(password: string, entropy: number, isCommon: boolean, isRepeated: boolean, isSequential: boolean): number {
  let score = 0;

  if (entropy >= 128) score += 40;
  else if (entropy >= 80) score += 30;
  else if (entropy >= 60) score += 20;
  else if (entropy >= 40) score += 10;

  if (password.length >= 16) score += 20;
  else if (password.length >= 12) score += 15;
  else if (password.length >= 8) score += 10;

  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 10;
  if (/[a-z]/.test(password) && /[0-9]/.test(password)) score += 10;
  if (/[^a-zA-Z0-9]/.test(password)) score += 15;

  if (password.length >= 20) score += 10;

  if (isCommon) score -= 40;
  if (isRepeated) score -= 15;
  if (isSequential) score -= 10;

  return Math.max(0, Math.min(100, score));
}

function getLabel(score: number): string {
  if (score >= 80) return 'Very Strong';
  if (score >= 60) return 'Strong';
  if (score >= 40) return 'Moderate';
  if (score >= 20) return 'Weak';
  return 'Very Weak';
}

function getColor(score: number): 'error' | 'warning' | 'info' | 'success' {
  if (score >= 80) return 'success';
  if (score >= 60) return 'info';
  if (score >= 40) return 'warning';
  return 'error';
}

function estimateCrackTime(entropy: number): string {
  const guessesPerSecond = 1_000_000_000_000;
  const combinations = Math.pow(2, entropy);
  const seconds = combinations / guessesPerSecond;

  if (!isFinite(seconds)) return 'centuries';
  if (seconds < 1) return 'less than a second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 315360000) return `${Math.round(seconds / 31536000)} years`;
  return 'centuries';
}

export function getStrengthBarColor(score: number): string {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#3b82f6';
  if (score >= 40) return '#eab308';
  return '#ef4444';
}

export function logStrengthAnalysis(result: PasswordStrengthResult): void {
  console.log('[Password Strength] Analysis:', {
    score: result.score,
    label: result.label,
    entropy: result.entropy,
    feedback: result.feedback,
  });
}
