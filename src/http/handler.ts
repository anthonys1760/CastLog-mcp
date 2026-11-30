import {
  createMcpHandler,
  hostHeaderValidationResponse,
  localhostAllowedHostnames,
  originValidationResponse,
} from '@modelcontextprotocol/server';
import { createDemoServer } from '../server.js';
import { takeDemoLimit } from './rate-limit.js';

const MAX_BODY = 64 * 1024;
const HEALTH = { ok: true, name: 'castlog-mcp', mode: 'demo', version: '0.1.0' };

const mcp = createMcpHandler(() => createDemoServer());

function listFromEnv(envName: string): string[] {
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

/** Exact hostnames plus wildcard rules such as `*.vercel.app`. */
export function hostRules(): string[] {
  return [
    ...new Set([
      ...localhostAllowedHostnames(),
      '*.vercel.app',
      ...listFromEnv('ALLOWED_HOSTS'),
      ...listFromEnv('DEMO_ALLOWED_HOSTS'),
      ...listFromEnv('DEMO_ALLOWED_ORIGINS'),
    ]),
  ];
}

function ruleMatches(hostname: string, rule: string): boolean {
  const host = hostname.toLowerCase();
  const normalized = rule.toLowerCase();
  if (normalized.startsWith('*.')) {
    const suffix = normalized.slice(1);
    const label = host.slice(0, host.length - suffix.length);
    return host.endsWith(suffix) && label.length > 0 && !label.includes('.');
  }
  return host === normalized;
}

function hostnameFromHeader(value: string | null): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(`http://${value}`).hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

/**
 * SDK checks are exact. A matching wildcard is added as that request's concrete hostname.
 */
export function allowedHostnames(request?: Request): string[] {
  const rules = hostRules();
  const exact = rules.filter((rule) => !rule.startsWith('*.'));
  if (!request) return exact;
  const matched: string[] = [];
  const host = hostnameFromHeader(request.headers.get('host'));
  if (host && rules.some((rule) => ruleMatches(host, rule))) matched.push(host);
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const name = new URL(origin).hostname.toLowerCase();
      if (rules.some((rule) => ruleMatches(name, rule))) matched.push(name);
    } catch {
      // The origin check rejects an unparseable Origin.
    }
  }
  return [...new Set([...exact, ...matched])];
}

function isHealth(request: Request): boolean {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false;
  const url = new URL(request.url);
  return (
    url.pathname === '/' ||
    url.pathname === '/health' ||
    url.pathname === '/api/health' ||
    url.searchParams.get('castlog') === 'health'
  );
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
  const hosts = allowedHostnames(request);
  const hostRejected = hostHeaderValidationResponse(request, hosts);
  if (hostRejected) return hostRejected;
  const originRejected = originValidationResponse(request, hosts);
  if (originRejected) return originRejected;

  if (isHealth(request)) {
    return cors(
      new Response(request.method === 'HEAD' ? null : JSON.stringify(HEALTH), {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        },
      }),
      request,
    );
  }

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
