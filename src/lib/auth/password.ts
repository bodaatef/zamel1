import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;
const MIN_LENGTH = 8;
const MAX_BCRYPT_BYTES = 72;

export function passwordByteLength(password: string): number {
  return Buffer.byteLength(password, 'utf8');
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < MIN_LENGTH) throw new Error(`Password must be at least ${MIN_LENGTH} characters`);
  if (passwordByteLength(password) > MAX_BCRYPT_BYTES) throw new Error('Password must not exceed 72 UTF-8 bytes');
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (passwordByteLength(password) > MAX_BCRYPT_BYTES) return false;
  try { return await bcrypt.compare(password, hash); }
  catch { return false; }
}

export function needsRehash(hash: string): boolean {
  try { return bcrypt.getRounds(hash) < SALT_ROUNDS; }
  catch { return true; }
}
