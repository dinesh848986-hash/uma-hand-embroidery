/**
 * Zero-Knowledge End-to-End Encryption (E2EE) using the browser's Web Crypto API.
 *
 * Algorithm:
 *   - Key derivation: PBKDF2-HMAC-SHA256, 250,000 iterations, random 16-byte salt per note
 *   - Cipher:         AES-GCM 256-bit authenticated encryption, random 12-byte IV per note
 *
 * Only base64-encoded { ciphertext, iv, salt } ever leaves the browser.
 * The passphrase exists exclusively in memory while the vault is unlocked.
 */

const PBKDF2_ITERATIONS = 250_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

export interface EncryptedBlob {
  ciphertext: string;
  iv: string;
  salt: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function ensureCryptoAvailable(): SubtleCrypto {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error(
      'Web Crypto API is unavailable. Please use a modern browser over HTTPS or localhost.',
    );
  }
  return window.crypto.subtle;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  const subtle = ensureCryptoAvailable();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptJsonPayload<T>(
  data: T,
  passphrase: string,
): Promise<EncryptedBlob> {
  if (!passphrase || passphrase.length < 4) {
    throw new Error('Passphrase must be at least 4 characters long.');
  }
  const subtle = ensureCryptoAvailable();
  const salt = window.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(SALT_BYTES)));
  const iv = window.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(IV_BYTES)));
  const key = await deriveAesKey(passphrase, salt);

  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const encryptedBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext,
  );

  return {
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    iv: bytesToBase64(iv),
    salt: bytesToBase64(salt),
  };
}

export async function decryptJsonPayload<T>(
  blob: EncryptedBlob,
  passphrase: string,
): Promise<T> {
  const subtle = ensureCryptoAvailable();
  const salt = base64ToBytes(blob.salt);
  const iv = base64ToBytes(blob.iv);
  const ciphertext = base64ToBytes(blob.ciphertext);

  const key = await deriveAesKey(passphrase, salt);

  try {
    const decryptedBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    );
    const jsonString = new TextDecoder().decode(decryptedBuffer);
    return JSON.parse(jsonString) as T;
  } catch {
    throw new Error('Unable to decrypt note — passphrase does not match.');
  }
}

export function getCryptoSpecSummary(): string {
  return 'AES-GCM 256-bit • PBKDF2-SHA256 (250,000 rounds) • Per-note 16B salt & 12B IV';
}

export interface PasswordHashRecord {
  hash: string;
  salt: string;
}

/**
 * Derives a PBKDF2-HMAC-SHA256 password hash (250,000 rounds) with a random 16-byte salt.
 * Used so the owner's local admin password is never stored in plaintext or source code.
 */
export async function hashPassword(password: string): Promise<PasswordHashRecord> {
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }
  const subtle = ensureCryptoAvailable();
  const salt = window.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(SALT_BYTES)));
  const keyMaterial = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return {
    hash: bytesToBase64(new Uint8Array(bits)),
    salt: bytesToBase64(salt),
  };
}

/**
 * Verifies a password against a stored PBKDF2-SHA256 hash using constant-time comparison.
 */
export async function verifyPassword(
  password: string,
  stored: PasswordHashRecord,
): Promise<boolean> {
  const subtle = ensureCryptoAvailable();
  const salt = base64ToBytes(stored.salt);
  const expected = base64ToBytes(stored.hash);
  const keyMaterial = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const actual = new Uint8Array(bits);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) {
    diff |= actual[i] ^ expected[i];
  }
  return diff === 0;
}

