import { toast } from 'react-toastify';

export interface ClipboardValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  score: number;
}

export interface ValidationRule {
  id: string;
  name: string;
  description: string;
  validate: (content: string, context?: any) => ValidationResult;
  severity: 'error' | 'warning' | 'info';
}

export interface ValidationResult {
  isValid: boolean;
  message: string;
}

const validationRules: ValidationRule[] = [
  {
    id: 'content_not_empty',
    name: 'Content Not Empty',
    description: 'Clipboard content should not be empty',
    validate: (content: string) => {
      if (!content || content.trim().length === 0) {
        return { isValid: false, message: 'Content cannot be empty' };
      }
      return { isValid: true, message: 'Content is not empty' };
    },
    severity: 'error',
  },
  {
    id: 'content_length_limit',
    name: 'Content Length Limit',
    description: 'Clipboard content should not exceed reasonable length limits',
    validate: (content: string) => {
      const maxLength = 10000;
      if (content.length > maxLength) {
        return { isValid: false, message: `Content too long (${content.length} characters). Maximum ${maxLength} characters allowed.` };
      }
      return { isValid: true, message: `Content length: ${content.length} characters` };
    },
    severity: 'warning',
  },
  {
    id: 'sensitive_data_detection',
    name: 'Sensitive Data Detection',
    description: 'Detect potential sensitive data in clipboard content',
    validate: (content: string) => {
      const sensitivePatterns = [
        /password/i,
        /pwd/i,
        /secret/i,
        /token/i,
        /key/i,
        /credit.*card/i,
        /ssn/i,
        /social.*security/i,
      ];

      const isSensitive = sensitivePatterns.some(pattern => pattern.test(content));
      if (isSensitive) {
        return { isValid: false, message: 'Content may contain sensitive information. Use secure clipboard for sensitive data.' };
      }
      return { isValid: true, message: 'No sensitive data detected' };
    },
    severity: 'warning',
  },
  {
    id: 'clipboard_permission',
    name: 'Clipboard Permission',
    description: 'Check if clipboard operations are permitted',
    validate: (content: string, context?: any) => {
      if (!navigator.clipboard) {
        return { isValid: false, message: 'Clipboard API not available in this browser' };
      }
      return { isValid: true, message: 'Clipboard permissions available' };
    },
    severity: 'error',
  },
  {
    id: 'secure_context',
    name: 'Secure Context',
    description: 'Check if operation is in a secure context',
    validate: (content: string, context?: any) => {
      if (!window.isSecureContext) {
        return { isValid: false, message: 'Operation not in secure context. Data may be intercepted.' };
      }
      return { isValid: true, message: 'Secure context confirmed' };
    },
    severity: 'error',
  },
  {
    id: 'application_focus',
    name: 'Application Focus',
    description: 'Check if application has focus',
    validate: (content: string, context?: any) => {
      if (!document.hasFocus()) {
        return { isValid: false, message: 'Application not in focus. Operations may be interrupted.' };
      }
      return { isValid: true, message: 'Application is focused' };
    },
    severity: 'warning',
  },
];

export function validateClipboardContent(
  content: string,
  context?: any
): ClipboardValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  validationRules.forEach(rule => {
    const result = rule.validate(content, context);

    if (!result.isValid) {
      if (rule.severity === 'error') {
        errors.push(`${rule.name}: ${result.message}`);
      } else if (rule.severity === 'warning') {
        warnings.push(`${rule.name}: ${result.message}`);
      } else {
        warnings.push(`${rule.name}: ${result.message}`);
      }
    }
  });

  const totalRules = validationRules.length;
  const passedRules = validationRules.filter(rule => {
    const result = rule.validate(content, context);
    return result.isValid;
  }).length;

  const score = Math.round((passedRules / totalRules) * 100);

  if (errors.length > 0) {
    toast.error(`Validation failed: ${errors.join(', ')}`);
  } else if (warnings.length > 0) {
    toast.warning(`Validation warnings: ${warnings.join(', ')}`);
  } else {
    toast.success('Content validation passed');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    score,
  };
}

export function validateOperation(
  operation: 'copy' | 'paste' | 'cut',
  content?: string
): ValidationResult {
  switch (operation) {
    case 'copy':
      if (!content) {
        return { isValid: false, message: 'No content to copy' };
      }
      if (content.length === 0) {
        return { isValid: false, message: 'Content is empty' };
      }
      return { isValid: true, message: 'Copy operation validated' };

    case 'paste':
      return { isValid: true, message: 'Paste operation validated' };

    case 'cut':
      if (!content) {
        return { isValid: false, message: 'No content to cut' };
      }
      return { isValid: true, message: 'Cut operation validated' };

    default:
      return { isValid: false, message: 'Unknown operation' };
  }
}

export function getValidationReport(
  content: string,
  context?: any
): {
  totalRules: number;
  passedRules: number;
  failedRules: number;
  score: number;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  validationRules.forEach(rule => {
    const result = rule.validate(content, context);

    if (!result.isValid) {
      if (rule.severity === 'error') {
        errors.push(`${rule.name}: ${result.message}`);
      } else if (rule.severity === 'warning') {
        warnings.push(`${rule.name}: ${result.message}`);
      }
    }
  });

  const totalRules = validationRules.length;
  const passedRules = totalRules - errors.length - warnings.length;
  const score = Math.round((passedRules / totalRules) * 100);

  return {
    totalRules,
    passedRules,
    failedRules: errors.length + warnings.length,
    score,
    errors,
    warnings,
  };
}

export function exportValidationRules(): ValidationRule[] {
  return [...validationRules];
}

export function importValidationRules(rules: ValidationRule[]): void {
  validationRules.length = 0;
  validationRules.push(...rules);
  toast.success('Validation rules imported successfully');
}

export function resetValidationRules(): void {
  validationRules.length = 0;
  validationRules.push(...getDefaultValidationRules());
  toast.success('Validation rules reset to defaults');
}

export function getDefaultValidationRules(): ValidationRule[] {
  return [
    {
      id: 'content_not_empty',
      name: 'Content Not Empty',
      description: 'Clipboard content should not be empty',
      validate: (content: string) => {
        if (!content || content.trim().length === 0) {
          return { isValid: false, message: 'Content cannot be empty' };
        }
        return { isValid: true, message: 'Content is not empty' };
      },
      severity: 'error',
    },
    {
      id: 'content_length_limit',
      name: 'Content Length Limit',
      description: 'Clipboard content should not exceed reasonable length limits',
      validate: (content: string) => {
        const maxLength = 10000;
        if (content.length > maxLength) {
          return { isValid: false, message: `Content too long (${content.length} characters). Maximum ${maxLength} characters allowed.` };
        }
        return { isValid: true, message: `Content length: ${content.length} characters` };
      },
      severity: 'warning',
    },
  ];
}

export function logValidationResult(result: ClipboardValidationResult): void {
  console.log('[Clipboard Validation] Result:', {
    isValid: result.isValid,
    errors: result.errors,
    warnings: result.warnings,
    score: result.score,
    timestamp: Date.now(),
  });
}
