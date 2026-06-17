import { db } from '../lib/db';
import type { Password, CreatePasswordData, UpdatePasswordData, PasswordFolder } from '../types';

export const passwordsAPI = {
  async getAll(): Promise<Password[]> {
    return db.passwords.toArray();
  },

  async getById(id: string): Promise<Password | undefined> {
    return db.passwords.get(id);
  },

  async create(data: CreatePasswordData): Promise<Password> {
    const now = new Date().toISOString();
    const password: Password = {
      id: crypto.randomUUID(),
      userId: '',
      website: data.website,
      username: data.username,
      encryptedPassword: data.password,
      notes: data.notes || '',
      websiteUrl: data.websiteUrl || '',
      websiteIcon: '',
      folderId: data.folderId || null,
      isFavorite: false,
      lastUsedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await db.passwords.add(password);
    return password;
  },

  async update(data: UpdatePasswordData): Promise<Password> {
    const existing = await db.passwords.get(data.id);
    if (!existing) throw new Error('Password not found');

    const updated: Password = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await db.passwords.update(data.id, updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    await db.passwords.delete(id);
  },

  async search(query: string): Promise<Password[]> {
    return db.passwords
      .filter(
        (p) =>
          p.website.toLowerCase().includes(query.toLowerCase()) ||
          p.username.toLowerCase().includes(query.toLowerCase())
      )
      .toArray();
  },

  async getByFolder(folderId: string): Promise<Password[]> {
    return db.passwords.where('folderId').equals(folderId).toArray();
  },
};

export const foldersAPI = {
  async getAll(): Promise<PasswordFolder[]> {
    return db.folders.toArray();
  },

  async create(data: { name: string; color?: string; icon?: string }): Promise<PasswordFolder> {
    const now = new Date().toISOString();
    const folder: PasswordFolder = {
      id: crypto.randomUUID(),
      userId: '',
      name: data.name,
      color: data.color || '#6366f1',
      icon: data.icon || 'Folder',
      createdAt: now,
      updatedAt: now,
    };
    await db.folders.add(folder);
    return folder;
  },

  async update(id: string, data: Partial<PasswordFolder>): Promise<void> {
    await db.folders.update(id, { ...data, updatedAt: new Date().toISOString() });
  },

  async delete(id: string): Promise<void> {
    await db.folders.delete(id);
  },
};
