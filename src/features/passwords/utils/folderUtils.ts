import { PasswordFolder } from '../../../types';

export interface FolderNode {
  id: string;
  name: string;
  color: string;
  icon: string;
  parentId: string | null;
  children: FolderNode[];
  passwordCount: number;
}

const FOLDER_COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#be185d', '#65a30d'];
const FOLDER_ICONS = ['folder', 'work', 'personal', 'shopping', 'social', 'finance', 'health', 'education'];

export function createFolder(name: string, color?: string, icon?: string): PasswordFolder {
  return {
    id: crypto.randomUUID(),
    userId: '',
    name: name.trim(),
    color: color || FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)],
    icon: icon || FOLDER_ICONS[Math.floor(Math.random() * FOLDER_ICONS.length)],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function updateFolder(folder: PasswordFolder, updates: Partial<PasswordFolder>): PasswordFolder {
  return {
    ...folder,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}

export function sortFolders(folders: PasswordFolder[]): PasswordFolder[] {
  return [...folders].sort((a, b) => a.name.localeCompare(b.name));
}

export function filterFoldersBySearch(folders: PasswordFolder[], search: string): PasswordFolder[] {
  if (!search.trim()) return folders;
  const query = search.toLowerCase();
  return folders.filter(f => f.name.toLowerCase().includes(query));
}

export function buildFolderTree(folders: PasswordFolder[], passwordsPerFolder: Record<string, number> = {}): FolderNode[] {
  const nodes: FolderNode[] = folders.map(f => ({
    id: f.id,
    name: f.name,
    color: f.color,
    icon: f.icon,
    parentId: null,
    children: [],
    passwordCount: passwordsPerFolder[f.id] || 0,
  }));

  return sortFolderNodes(nodes);
}

export function sortFolderNodes(nodes: FolderNode[]): FolderNode[] {
  return nodes.sort((a, b) => {
    if (a.passwordCount !== b.passwordCount) return b.passwordCount - a.passwordCount;
    return a.name.localeCompare(b.name);
  });
}

export function findFolderById(folders: PasswordFolder[], id: string): PasswordFolder | undefined {
  return folders.find(f => f.id === id);
}

export function getDefaultFolderColor(): string {
  return FOLDER_COLORS[0];
}

export function getFolderColors(): string[] {
  return [...FOLDER_COLORS];
}

export function getFolderIcons(): string[] {
  return [...FOLDER_ICONS];
}

export function validateFolderName(name: string): boolean {
  return name.trim().length > 0 && name.trim().length <= 50;
}

export function validateFolderColor(color: string): boolean {
  return FOLDER_COLORS.includes(color) || /^#[0-9a-fA-F]{6}$/.test(color);
}

export function getTotalPasswordCount(folders: FolderNode[]): number {
  return folders.reduce((sum, f) => sum + f.passwordCount, 0);
}

export function logFolderOperation(operation: string, folder: PasswordFolder): void {
  console.log(`[Folder Utils] ${operation}:`, { id: folder.id, name: folder.name, color: folder.color, timestamp: new Date().toISOString() });
}
