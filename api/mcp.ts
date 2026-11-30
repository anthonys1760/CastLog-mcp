import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleDemoHttp } from '../src/http/handler.js';

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export async function toWebRequest(req: IncomingMessage): Promise<Request> {
  const host = req.headers.host ?? '127.0.0.1';
  const url = new URL(req.url ?? '/', `http://${host}`);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(', '));
  }
  const method = req.method ?? 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const body = hasBody ? await readBody(req) : undefined;
  return new Request(url, { method, headers, body });
}

async function writeResponse(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  res.end(bytes);
}

/** Vercel Node.js function. Stateless demo mode only. */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const request = await toWebRequest(req);
  const response = await handleDemoHttp(request);
  await writeResponse(res, response);
}

export function GET(request: Request): Promise<Response> {
  return handleDemoHttp(request);
}

export function POST(request: Request): Promise<Response> {
  return handleDemoHttp(request);
}

export function DELETE(request: Request): Promise<Response> {
  return handleDemoHttp(request);
}

export function OPTIONS(request: Request): Promise<Response> {
  return handleDemoHttp(request);
}
