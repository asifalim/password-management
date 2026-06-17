import { useCallback, useState } from 'react';
import { exportToJSON, downloadJSON, readFileAsText, parseImportedJSON, generateExportFilename, validateImportData, mergeImportData, logImportExport, type ExportData, type ImportResult } from '../../../shared/lib/import-export';
import { Password, PasswordFolder } from '../../../types';
import { toast } from 'react-toastify';

interface UseImportExportReturn {
  isImporting: boolean;
  isExporting: boolean;
  importResult: ImportResult | null;
  error: string | null;
  importFromFile: (file: File, passwords: Password[], folders: PasswordFolder[], overwrite?: boolean) => Promise<ImportResult>;
  exportToFile: (passwords: Password[], folders: PasswordFolder[]) => Promise<void>;
  clearResult: () => void;
}

export function useImportExport(): UseImportExportReturn {
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const importFromFile = useCallback(async (
    file: File,
    passwords: Password[],
    folders: PasswordFolder[],
    overwrite: boolean = false
  ): Promise<ImportResult> => {
    setIsImporting(true);
    setError(null);

    try {
      const content = await readFileAsText(file);
      const data = parseImportedJSON(content);

      const validationErrors = validateImportData(data);
      if (validationErrors.length > 0) {
        const result: ImportResult = {
          success: false,
          importedPasswords: 0,
          importedFolders: 0,
          skippedPasswords: 0,
          skippedFolders: 0,
          errors: validationErrors,
          warnings: [],
        };
        setImportResult(result);
        toast.error(`Validation failed: ${validationErrors[0]}`);
        return result;
      }

      const merged = mergeImportData(passwords, data, overwrite);

      const result: ImportResult = {
        success: true,
        importedPasswords: merged.importedCount,
        importedFolders: data.folders?.length || 0,
        skippedPasswords: merged.skippedCount,
        skippedFolders: 0,
        errors: [],
        warnings: [],
      };

      setImportResult(result);
      logImportExport('import', result);
      toast.success(`Imported ${result.importedPasswords} passwords`);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed';
      setError(message);
      toast.error(message);
      const result: ImportResult = {
        success: false,
        importedPasswords: 0,
        importedFolders: 0,
        skippedPasswords: 0,
        skippedFolders: 0,
        errors: [message],
        warnings: [],
      };
      setImportResult(result);
      return result;
    } finally {
      setIsImporting(false);
    }
  }, []);

  const exportToFile = useCallback(async (passwords: Password[], folders: PasswordFolder[]) => {
    setIsExporting(true);
    setError(null);

    try {
      const data: ExportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        appName: 'AI Password Manager',
        folders,
        passwords,
      };

      const json = exportToJSON(data);
      const filename = generateExportFilename();
      downloadJSON(json, filename);

      logImportExport('export', { passwordCount: passwords.length, folderCount: folders.length });
      toast.success(`Exported ${passwords.length} passwords`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Export failed';
      setError(message);
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setImportResult(null);
    setError(null);
  }, []);

  return {
    isImporting,
    isExporting,
    importResult,
    error,
    importFromFile,
    exportToFile,
    clearResult,
  };
}
