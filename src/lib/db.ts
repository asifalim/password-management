import Dexie, { type Table } from 'dexie';
import type { Password, PasswordFolder } from '../types';

export class PasswordDB extends Dexie {
  passwords!: Table<Password, string>;
  folders!: Table<PasswordFolder, string>;

  constructor() {
    super('PasswordManagerDB');
    this.version(1).stores({
      passwords: 'id, userId, website, username, folderId, isFavorite, createdAt',
      folders: 'id, userId, name, createdAt',
    });
  }
}

export const db = new PasswordDB();
