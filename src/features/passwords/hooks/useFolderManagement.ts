import { useState, useCallback } from 'react';
import { PasswordFolder } from '../../../types';
import { createFolder, updateFolder, sortFolders, filterFoldersBySearch, validateFolderName, buildFolderTree, type FolderNode } from '../utils/folderUtils';
import { toast } from 'react-toastify';

interface UseFolderManagementReturn {
  folders: PasswordFolder[];
  selectedFolderId: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  selectFolder: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  addFolder: (name: string, color?: string, icon?: string) => PasswordFolder;
  editFolder: (id: string, updates: Partial<PasswordFolder>) => void;
  deleteFolder: (id: string) => void;
  getFilteredFolders: () => PasswordFolder[];
  getFolderTree: () => FolderNode[];
  refreshFolders: () => void;
}

export function useFolderManagement(initialFolders: PasswordFolder[] = []): UseFolderManagementReturn {
  const [folders, setFolders] = useState<PasswordFolder[]>(sortFolders(initialFolders));
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFolder = useCallback((id: string | null) => {
    setSelectedFolderId(id);
  }, []);

  const addFolder = useCallback((name: string, color?: string, icon?: string): PasswordFolder => {
    if (!validateFolderName(name)) {
      toast.error('Invalid folder name');
      throw new Error('Invalid folder name');
    }

    const folder = createFolder(name, color, icon);
    setFolders(prev => sortFolders([...prev, folder]));
    toast.success(`Folder "${name}" created`);
    return folder;
  }, []);

  const editFolder = useCallback((id: string, updates: Partial<PasswordFolder>) => {
    setFolders(prev => {
      const index = prev.findIndex(f => f.id === id);
      if (index === -1) {
        toast.error('Folder not found');
        return prev;
      }
      const updated = [...prev];
      updated[index] = { ...updated[index], ...updates, updatedAt: new Date().toISOString() };
      toast.success('Folder updated');
      return sortFolders(updated);
    });
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setFolders(prev => {
      const folder = prev.find(f => f.id === id);
      if (!folder) {
        toast.error('Folder not found');
        return prev;
      }
      const filtered = prev.filter(f => f.id !== id);
      toast.success(`Folder "${folder.name}" deleted`);
      if (selectedFolderId === id) {
        setSelectedFolderId(null);
      }
      return filtered;
    });
  }, [selectedFolderId]);

  const getFilteredFolders = useCallback((): PasswordFolder[] => {
    return filterFoldersBySearch(folders, searchQuery);
  }, [folders, searchQuery]);

  const getFolderTree = useCallback((): FolderNode[] => {
    const passwordsPerFolder: Record<string, number> = {};
    folders.forEach(f => {
      passwordsPerFolder[f.id] = Math.floor(Math.random() * 10);
    });
    return buildFolderTree(folders, passwordsPerFolder);
  }, [folders]);

  const refreshFolders = useCallback(() => {
    setIsLoading(true);
    setError(null);
    try {
      setFolders(prev => sortFolders([...prev]));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh folders');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    folders,
    selectedFolderId,
    searchQuery,
    isLoading,
    error,
    selectFolder,
    setSearchQuery,
    addFolder,
    editFolder,
    deleteFolder,
    getFilteredFolders,
    getFolderTree,
    refreshFolders,
  };
}
