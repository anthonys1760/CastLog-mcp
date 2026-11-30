import { ProtocolError } from '@modelcontextprotocol/server';
import { findLeak } from './denylist.js';

export const REDACTION_CODE = -32000;

export class RedactionError extends ProtocolError {
  constructor() {
    super(REDACTION_CODE, 'redaction_guard');
    this.name = 'RedactionError';
  }
}

/** Reject the value before it can leave the server. The error carries no payload. */
export function assertClean(value: unknown): void {
  if (findLeak(value)) throw new RedactionError();
}
