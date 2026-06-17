import { toast } from 'react-toastify';
import { invoke } from '@tauri-apps/api/core';

export interface ClipboardEncryptionOptions {
  algorithm: string;
  keyLength: number;
  ivLength: number;
  saltLength: number;
  iterations: number;
  encodeBase64: boolean;
}

export interface EncryptedContent {
  encrypted: string;
  iv: string;
  salt: string;
  algorithm: string;
  timestamp: number;
  expiresAt?: number;
}

export interface DecryptionResult {
  decrypted: string;
  algorithm: string;
  timestamp: number;
  isExpired: boolean;
}

const defaultOptions: ClipboardEncryptionOptions = {
  algorithm: 'AES-GCM',
  keyLength: 256,
  ivLength: 96,
  saltLength: 16,
  iterations: 100000,
  encodeBase64: true,
};

export async function deriveKeyFromPassword(
  password: string,
  salt: Uint8Array,
  iterations: number = defaultOptions.iterations,
  keyLength: number = defaultOptions.keyLength
): Promise<CryptoKey> {
  try {
    const encoder = new TextEncoder();
    const passwordData = encoder.encode(password);

    const baseKey = await crypto.subtle.importKey(
      'raw',
      passwordData,
      'PBKDF2',
      false,
      ['deriveKey']
    );

    const derivedKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as Uint8Array<ArrayBuffer>,
        iterations,
        hash: 'SHA-256',
      },
      baseKey,
      {
        name: defaultOptions.algorithm,
        length: keyLength,
      },
      false,
      ['encrypt', 'decrypt']
    );

    return derivedKey;
  } catch (error) {
    console.error('Failed to derive key from password:', error);
    throw new Error('Key derivation failed');
  }
}

export async function generateSalt(length: number = defaultOptions.saltLength): Promise<Uint8Array> {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return array;
}

export async function generateIV(length: number = defaultOptions.ivLength): Promise<Uint8Array> {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return array;
}

export async function encryptForClipboard(
  content: string,
  masterPassword: string,
  options: Partial<ClipboardEncryptionOptions> = {}
): Promise<EncryptedContent> {
  try {
    const config = { ...defaultOptions, ...options };
    const salt = await generateSalt(config.saltLength);
    const iv = await generateIV(config.ivLength);

    const key = await deriveKeyFromPassword(masterPassword, salt, config.iterations, config.keyLength);

    const encoder = new TextEncoder();
    const data = encoder.encode(content);

    const encryptedData = await crypto.subtle.encrypt(
      {
        name: config.algorithm,
        iv: iv as Uint8Array<ArrayBuffer>,
      },
      key,
      data
    );

    const encryptedArray = new Uint8Array(encryptedData);
    const encryptedBase64 = config.encodeBase64
      ? btoa(String.fromCharCode(...encryptedArray))
      : String.fromCharCode(...encryptedArray);

    const saltBase64 = config.encodeBase64
      ? btoa(String.fromCharCode(...salt))
      : String.fromCharCode(...salt);

    const ivBase64 = config.encodeBase64
      ? btoa(String.fromCharCode(...iv))
      : String.fromCharCode(...iv);

    const encryptedContent: EncryptedContent = {
      encrypted: encryptedBase64,
      iv: ivBase64,
      salt: saltBase64,
      algorithm: config.algorithm,
      timestamp: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    };

    toast.success('Content encrypted for clipboard');
    return encryptedContent;
  } catch (error) {
    console.error('Failed to encrypt for clipboard:', error);
    toast.error('Failed to encrypt content');
    throw error;
  }
}

export async function decryptFromClipboard(
  encryptedContent: EncryptedContent,
  masterPassword: string
): Promise<DecryptionResult> {
  try {
    const config = defaultOptions;

    const salt = config.encodeBase64
      ? Uint8Array.from(atob(encryptedContent.salt), c => c.charCodeAt(0))
      : Uint8Array.from(encryptedContent.salt, c => c.charCodeAt(0));

    const iv = config.encodeBase64
      ? Uint8Array.from(atob(encryptedContent.iv), c => c.charCodeAt(0))
      : Uint8Array.from(encryptedContent.iv, c => c.charCodeAt(0));

    const encryptedData = config.encodeBase64
      ? Uint8Array.from(atob(encryptedContent.encrypted), c => c.charCodeAt(0))
      : Uint8Array.from(encryptedContent.encrypted, c => c.charCodeAt(0));

    const key = await deriveKeyFromPassword(masterPassword, salt, config.iterations, config.keyLength);

    const decryptedData = await crypto.subtle.decrypt(
      {
        name: config.algorithm,
        iv,
      },
      key,
      encryptedData
    );

    const decoder = new TextDecoder();
    const decrypted = decoder.decode(decryptedData);

    const result: DecryptionResult = {
      decrypted,
      algorithm: encryptedContent.algorithm,
      timestamp: encryptedContent.timestamp,
      isExpired: encryptedContent.expiresAt ? Date.now() > encryptedContent.expiresAt : false,
    };

    toast.success('Content decrypted from clipboard');
    return result;
  } catch (error) {
    console.error('Failed to decrypt from clipboard:', error);
    toast.error('Failed to decrypt content');
    throw error;
  }
}

export async function encryptTextForClipboard(
  text: string,
  masterPassword: string,
  options?: Partial<ClipboardEncryptionOptions>
): Promise<string> {
  const encrypted = await encryptForClipboard(text, masterPassword, options);
  return JSON.stringify(encrypted);
}

export async function decryptTextFromClipboard(
  encryptedText: string,
  masterPassword: string
): Promise<DecryptionResult> {
  try {
    const encrypted = JSON.parse(encryptedText) as EncryptedContent;
    return await decryptFromClipboard(encrypted, masterPassword);
  } catch (error) {
    console.error('Failed to parse encrypted text:', error);
    throw new Error('Invalid encrypted text format');
  }
}

export function isEncryptedContent(content: string): boolean {
  try {
    const parsed = JSON.parse(content);
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      'encrypted' in parsed &&
      'iv' in parsed &&
      'salt' in parsed &&
      'algorithm' in parsed
    );
  } catch {
    return false;
  }
}

export function exportEncryptionSettings(): ClipboardEncryptionOptions {
  return { ...defaultOptions };
}

export function importEncryptionSettings(settings: Partial<ClipboardEncryptionOptions>): void {
  Object.assign(defaultOptions, settings);
  toast.success('Encryption settings imported successfully');
}

export function resetEncryptionSettings(): void {
  Object.assign(defaultOptions, {
    algorithm: 'AES-GCM',
    keyLength: 256,
    ivLength: 96,
    saltLength: 16,
    iterations: 100000,
    encodeBase64: true,
  });
  toast.success('Encryption settings reset to defaults');
}

export function generateEncryptionKey(masterPassword: string): Promise<string> {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(masterPassword))
    .then(buffer => {
      const hashArray = Array.from(new Uint8Array(buffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    });
}

export async function encryptContent(
  content: string,
  key: string,
  iv: string
): Promise<string> {
  try {
    const keyData = Uint8Array.from(key, c => c.charCodeAt(0));
    const ivData = Uint8Array.from(iv, c => c.charCodeAt(0));

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      'AES-GCM',
      false,
      ['encrypt']
    );

    const encoder = new TextEncoder();
    const data = encoder.encode(content);

    const encryptedData = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: ivData,
      },
      cryptoKey,
      data
    );

    return btoa(String.fromCharCode(...new Uint8Array(encryptedData)));
  } catch (error) {
    console.error('Failed to encrypt content:', error);
    throw error;
  }
}

export async function decryptContent(
  encryptedContent: string,
  key: string,
  iv: string
): Promise<string> {
  try {
    const keyData = Uint8Array.from(key, c => c.charCodeAt(0));
    const ivData = Uint8Array.from(iv, c => c.charCodeAt(0));
    const encryptedData = Uint8Array.from(atob(encryptedContent), c => c.charCodeAt(0));

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      'AES-GCM',
      false,
      ['decrypt']
    );

    const decryptedData = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: ivData,
      },
      cryptoKey,
      encryptedData
    );

    return new TextDecoder().decode(decryptedData);
  } catch (error) {
    console.error('Failed to decrypt content:', error);
    throw error;
  }
}

export function logEncryptionOperation(operation: 'encrypt' | 'decrypt', success: boolean, error?: string): void {
  console.log(`[Clipboard Encryption] ${operation}:`, {
    success,
    error,
    timestamp: Date.now(),
  });
}

export function getEncryptionReport() {
  return {
    algorithm: defaultOptions.algorithm,
    keyLength: defaultOptions.keyLength,
    ivLength: defaultOptions.ivLength,
    saltLength: defaultOptions.saltLength,
    iterations: defaultOptions.iterations,
    encodeBase64: defaultOptions.encodeBase64,
  };
}
