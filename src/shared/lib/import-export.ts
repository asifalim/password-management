import { PasswordFolder, Password } from '../../types';

export interface ExportData {
  version: string;
  exportedAt: string;
  appName: string;
  folders: PasswordFolder[];
  passwords: Password[];
}

export interface ImportResult {
  success: boolean;
  importedPasswords: number;
  importedFolders: number;
  skippedPasswords: number;
  skippedFolders: number;
  errors: string[];
  warnings: string[];
}

const EXPORT_VERSION = '1.0';
const APP_NAME = 'AI Password Manager';

export function exportToJSON(data: ExportData): string {
  const exportData: ExportData = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    appName: APP_NAME,
    folders: data.folders || [],
    passwords: data.passwords || [],
  };

  return JSON.stringify(exportData, null, 2);
}

export function downloadJSON(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateExportFilename(): string {
  const date = new Date().toISOString().split('T')[0];
  return `password-manager-export-${date}.json`;
}

export function parseImportedJSON(jsonString: string): ExportData {
  try {
    const data = JSON.parse(jsonString) as ExportData;

    if (!data.version || !data.passwords) {
      throw new Error('Invalid import file format');
    }

    if (!Array.isArray(data.passwords)) {
      throw new Error('Passwords must be an array');
    }

    return data;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Invalid JSON format');
    }
    throw error;
  }
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export function validateImportData(data: ExportData): string[] {
  const errors: string[] = [];

  if (!data.version) errors.push('Missing version field');
  if (!data.passwords || !Array.isArray(data.passwords)) errors.push('Invalid passwords array');

  if (data.folders && !Array.isArray(data.folders)) {
    errors.push('Invalid folders format');
  }

  data.passwords?.forEach((pwd, i) => {
    if (!pwd.website) errors.push(`Password ${i + 1}: Missing website`);
    if (!pwd.username) errors.push(`Password ${i + 1}: Missing username`);
  });

  return errors;
}

export function mergeImportData(
  existingPasswords: Password[],
  importedData: ExportData,
  overwrite: boolean = false
): {
  passwords: Password[];
  importedCount: number;
  skippedCount: number;
} {
  const mergedPasswords = [...existingPasswords];
  let importedCount = 0;
  let skippedCount = 0;

  importedData.passwords.forEach(importedPwd => {
    const existingIndex = mergedPasswords.findIndex(
      p => p.website === importedPwd.website && p.username === importedPwd.username
    );

    if (existingIndex >= 0 && !overwrite) {
      skippedCount++;
    } else if (existingIndex >= 0 && overwrite) {
      mergedPasswords[existingIndex] = { ...mergedPasswords[existingIndex], ...importedPwd };
      importedCount++;
    } else {
      const newPassword: Password = {
        ...importedPwd,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      mergedPasswords.push(newPassword);
      importedCount++;
    }
  });

  return { passwords: mergedPasswords, importedCount, skippedCount };
}

export function logImportExport(operation: 'import' | 'export', details: any): void {
  console.log(`[Import/Export] ${operation}:`, {
    ...details,
    timestamp: new Date().toISOString(),
  });
}
