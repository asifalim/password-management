export interface SecurityWarning {
  id: string;
  type: 'weak_password' | 'reused_password' | 'short_password' | 'no_special_chars' | 'common_password' | 'sequential_chars';
  severity: 'low' | 'medium' | 'high';
  message: string;
  suggestion: string;
}

export function checkPasswordSecurity(password: string): SecurityWarning[] {
  const warnings: SecurityWarning[] = [];

  if (password.length < 8) {
    warnings.push({
      id: 'short_password',
      type: 'short_password',
      severity: 'high',
      message: 'Password is too short',
      suggestion: 'Use at least 12 characters for better security',
    });
  }

  if (!/[A-Z]/.test(password)) {
    warnings.push({
      id: 'no_uppercase',
      type: 'weak_password',
      severity: 'medium',
      message: 'Missing uppercase letters',
      suggestion: 'Include uppercase letters (A-Z)',
    });
  }

  if (!/[a-z]/.test(password)) {
    warnings.push({
      id: 'no_lowercase',
      type: 'weak_password',
      severity: 'medium',
      message: 'Missing lowercase letters',
      suggestion: 'Include lowercase letters (a-z)',
    });
  }

  if (!/[0-9]/.test(password)) {
    warnings.push({
      id: 'no_numbers',
      type: 'weak_password',
      severity: 'medium',
      message: 'Missing numbers',
      suggestion: 'Include numbers (0-9)',
    });
  }

  if (!/[^a-zA-Z0-9]/.test(password)) {
    warnings.push({
      id: 'no_special',
      type: 'no_special_chars',
      severity: 'medium',
      message: 'Missing special characters',
      suggestion: 'Include special characters (!@#$%^&*)',
    });
  }

  const commonPasswords = ['password', '123456', 'qwerty', 'admin', 'letmein', 'welcome'];
  if (commonPasswords.includes(password.toLowerCase())) {
    warnings.push({
      id: 'common_password',
      type: 'common_password',
      severity: 'high',
      message: 'This is a commonly used password',
      suggestion: 'Choose a unique, random password',
    });
  }

  if (/(.)\1{2,}/.test(password)) {
    warnings.push({
      id: 'repeated_chars',
      type: 'reused_password',
      severity: 'low',
      message: 'Contains repeated characters',
      suggestion: 'Avoid repeating the same character',
    });
  }

  return warnings;
}
