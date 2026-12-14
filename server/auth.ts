import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import type { AccountPublicProfile } from '../shared/types.js';
import type { AccountRecord } from './db/types.js';

// Never sign deployed sessions with a shared, hard-coded development key.
const AUTH_SECRET = process.env.AUTH_SECRET?.trim() || randomBytes(32);

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const actual = scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function signSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username.toLowerCase(), iat: Date.now() }),
  ).toString('base64url');
  const sig = createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { u?: string };
    return typeof parsed.u === 'string' && parsed.u ? parsed.u : null;
  } catch {
    return null;
  }
}

export function toPublicAccount(account: AccountRecord): AccountPublicProfile {
  return {
    username: account.username,
    displayName: account.displayName,
    character: account.character,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}
