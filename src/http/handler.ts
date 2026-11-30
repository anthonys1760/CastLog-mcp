import {
  createMcpHandler,
  hostHeaderValidationResponse,
  localhostAllowedHostnames,
  originValidationResponse,
} from '@modelcontextprotocol/server';
import { createDemoServer } from '../server.js';
import { takeDemoLimit } from './rate-limit.js';

const MAX_BODY = 64 * 1024;

const mcp = createMcpHandler(() => createDemoServer());

function extraHosts(envName: string): string[] {
  return (process.env[envName] ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      if (!item.includes('://')) return item;
      try {
        return new URL(item).hostname;
      } catch {
        return item;
      }
    });
}

export function allowedHostnames(): string[] {
  return [
    ...new Set([
      ...localhostAllowedHostnames(),
      ...extraHosts('DEMO_ALLOWED_HOSTS'),
      ...extraHosts('DEMO_ALLOWED_ORIGINS'),
    ]),
  ];
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const raw = forwarded ? forwarded.split(',')[0]?.trim() : request.headers.get('x-real-ip');
  const ip = (raw || 'local').slice(0, 80);
  return ip || 'local';
}

function cors(response: Response, request: Request): Response {
  const origin = request.headers.get('origin');
  if (!origin) return response;
  const headers = new Headers(response.headers);
  headers.set('access-control-allow-origin', origin);
  headers.set('vary', 'Origin');
  headers.set('access-control-allow-methods', 'POST, GET, DELETE, OPTIONS');
  headers.set(
    'access-control-allow-headers',
    'content-type, accept, mcp-protocol-version, mcp-method, mcp-name',
  );
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Stateless demo Streamable HTTP endpoint.
 * Origin and Host are checked before the MCP handler. Account mode is not served.
 */
export async function handleDemoHttp(request: Request): Promise<Response> {
  const hosts = allowedHostnames();
  const hostRejected = hostHeaderValidationResponse(request, hosts);
  if (hostRejected) return hostRejected;
  const originRejected = originValidationResponse(request, hosts);
  if (originRejected) return originRejected;

  if (request.method === 'OPTIONS') {
    return cors(new Response(null, { status: 204 }), request);
  }

  if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
    const declared = Number(request.headers.get('content-length') ?? 0);
    if (Number.isFinite(declared) && declared > MAX_BODY) {
      return new Response('payload too large', { status: 413 });
    }
    const body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY) {
      return new Response('payload too large', { status: 413 });
    }
    request = new Request(request, { body });
  }

  const limit = await takeDemoLimit(clientIp(request));
  if (!limit.ok) {
    return new Response('rate limited', {
      status: 429,
      headers: { 'retry-after': String(limit.retryAfter) },
    });
  }

  const response = await mcp.fetch(request);
  return cors(response, request);
}
