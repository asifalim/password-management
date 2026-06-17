import { useCallback, useRef, useState } from 'react';
import { PasswordFolder } from '../../../types';

interface DragState {
  isDragging: boolean;
  draggedFolder: PasswordFolder | null;
  dragOverFolderId: string | null;
}

export function useFolderDragDrop(onMovePassword: (passwordId: string, targetFolderId: string) => void) {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedFolder: null,
    dragOverFolderId: null,
  });
  const dragTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleDragStart = useCallback((e: React.DragEvent, folder: PasswordFolder) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ folderId: folder.id }));
    e.dataTransfer.effectAllowed = 'move';
    setDragState({ isDragging: true, draggedFolder: folder, dragOverFolderId: null });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragTimeoutRef.current) clearTimeout(dragTimeoutRef.current);
    setDragState(prev => ({ ...prev, dragOverFolderId: folderId }));
  }, []);

  const handleDragLeave = useCallback(() => {
    dragTimeoutRef.current = setTimeout(() => {
      setDragState(prev => ({ ...prev, dragOverFolderId: null }));
    }, 150);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetFolderId: string) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.passwordId) {
        onMovePassword(data.passwordId, targetFolderId);
      }
    } catch {}
    setDragState({ isDragging: false, draggedFolder: null, dragOverFolderId: null });
  }, [onMovePassword]);

  const handleDragEnd = useCallback(() => {
    setDragState({ isDragging: false, draggedFolder: null, dragOverFolderId: null });
  }, []);

  return { dragState, handleDragStart, handleDragOver, handleDragLeave, handleDrop, handleDragEnd };
}
