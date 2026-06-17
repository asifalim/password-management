import { ExportData, ImportResult } from '../../../shared/lib/import-export';

export interface ImportExportValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  estimatedPasswords: number;
  estimatedFolders: number;
}

export function validateFileType(file: File): boolean {
  const allowedTypes = ['application/json', 'text/plain'];
  const maxSize = 10 * 1024 * 1024;

  if (file.size > maxSize) return false;
  if (!file.name.endsWith('.json') && !file.name.endsWith('.txt')) return false;

  return true;
}

export function getFileSizeDisplay(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function estimateImportImpact(data: ExportData): ImportExportValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (data.passwords && data.passwords.length > 1000) {
    warnings.push('Large import may take some time');
  }

  if (data.folders && data.folders.length > 50) {
    warnings.push('Large number of folders may affect performance');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    estimatedPasswords: data.passwords?.length || 0,
    estimatedFolders: data.folders?.length || 0,
  };
}

export function validateImportResult(result: ImportResult): string[] {
  const messages: string[] = [];
  if (result.importedPasswords > 0) messages.push(`Imported ${result.importedPasswords} passwords`);
  if (result.importedFolders > 0) messages.push(`Imported ${result.importedFolders} folders`);
  if (result.skippedPasswords > 0) messages.push(`Skipped ${result.skippedPasswords} duplicate passwords`);
  if (result.errors.length > 0) messages.push(`Errors: ${result.errors.join(', ')}`);
  return messages;
}

export function logValidation(operation: 'import' | 'export', details: any): void {
  console.log(`[Import/Export Validation] ${operation}:`, { ...details, timestamp: Date.now() });
}
