import { useCallback } from 'react';
import { PasswordFolder } from '../../../types';
import { createFolder, updateFolder, validateFolderName } from '../utils/folderUtils';
import { toast } from 'react-toastify';

export function useFolderActions(
  folders: PasswordFolder[],
  onFoldersChange: (folders: PasswordFolder[]) => void
) {
  const handleCreate = useCallback((name: string, color?: string, icon?: string) => {
    if (!validateFolderName(name)) {
      toast.error('Invalid folder name');
      return;
    }
    const folder = createFolder(name, color, icon);
    onFoldersChange([...folders, folder]);
    toast.success(`Folder "${name}" created`);
  }, [folders, onFoldersChange]);

  const handleRename = useCallback((id: string, name: string) => {
    if (!validateFolderName(name)) {
      toast.error('Invalid folder name');
      return;
    }
    onFoldersChange(folders.map(f => f.id === id ? updateFolder(f, { name }) : f));
    toast.success('Folder renamed');
  }, [folders, onFoldersChange]);

  const handleChangeColor = useCallback((id: string, color: string) => {
    onFoldersChange(folders.map(f => f.id === id ? updateFolder(f, { color }) : f));
  }, [folders, onFoldersChange]);

  const handleDelete = useCallback((id: string) => {
    const folder = folders.find(f => f.id === id);
    onFoldersChange(folders.filter(f => f.id !== id));
    if (folder) toast.success(`Folder "${folder.name}" deleted`);
  }, [folders, onFoldersChange]);

  return { handleCreate, handleRename, handleChangeColor, handleDelete };
}
