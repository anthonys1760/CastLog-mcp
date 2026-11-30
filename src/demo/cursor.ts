import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Demo pagination cursor. The key is not a secret: the dataset is synthetic
 * and public. It still stops a client from forging an offset.
 */
const DEMO_CURSOR_KEY = 'castlog-demo-cursor-v1-not-a-secret';

function sign(payload: string): string {
  return createHmac('sha256', DEMO_CURSOR_KEY).update(payload).digest('base64url');
}

export function signCursor(subject: string, offset: number): string {
  const payload = `${subject}:${offset}`;
  const body = Buffer.from(payload, 'utf8').toString('base64url');
  return `${body}.${sign(payload)}`;
}

export function readCursor(token: string, subject: string): number | null {
  const dot = token.indexOf('.');
  if (dot <= 0 || dot !== token.lastIndexOf('.')) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let payload: string;
  try {
    payload = Buffer.from(body, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const expected = sign(payload);
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  const split = payload.indexOf(':');
  if (split <= 0) return null;
  if (payload.slice(0, split) !== subject) return null;
  const offset = Number(payload.slice(split + 1));
  if (!Number.isInteger(offset) || offset < 0 || offset > 100_000) return null;
  return offset;
}
