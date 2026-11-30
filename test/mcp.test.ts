import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { handleDemoHttp } from '../src/http/handler.js';
import { MemoryRateLimiter } from '../src/http/rate-limit.js';
import { findLeak } from '../src/leak/denylist.js';
import { createDemoServer } from '../src/server.js';
import { toWebRequest } from '../api/mcp.js';

const root = new URL('..', import.meta.url).pathname;

async function withClient(run: (client: Client) => Promise<void>) {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createDemoServer();
  await server.connect(serverTransport);
  const client = new Client({ name: 'castlog-test', version: '0.0.0' });
  await client.connect(clientTransport);
  try {
    await run(client);
  } finally {
    await client.close();
    await server.close();
  }
}

function structured(result: unknown): Record<string, unknown> {
  assert.equal(typeof result, 'object');
  const record = result as {
    isError?: boolean;
    structuredContent?: Record<string, unknown>;
    content?: { text?: string }[];
  };
  assert.notEqual(record.isError, true);
  assert.ok(record.structuredContent);
  const text = record.content?.map((block) => block.text ?? '').join('\n') ?? '';
  assert.equal(findLeak(text), null);
  assert.equal(findLeak(record.structuredContent), null);
  return record.structuredContent;
}

test('tools/list is the four read-only tools in order', async () => {
  await withClient(async (client) => {
    const listed = await client.listTools();
    assert.deepEqual(
      listed.tools.map((tool) => tool.name),
      ['search_catches', 'bite_score', 'conditions', 'similar_weather_patterns'],
    );
    for (const tool of listed.tools) {
      assert.equal(tool.annotations?.readOnlyHint, true);
      assert.equal(tool.annotations?.openWorldHint, false);
      assert.equal(tool.annotations?.destructiveHint, false);
    }
    assert.equal(listed.tools[1]?.annotations?.idempotentHint, true);
    assert.equal(listed.tools[2]?.annotations?.idempotentHint, true);
  });
});

test('a modern client can call all four tools', async () => {
  await withClient(async (client) => {
    const bite = structured(
      await client.callTool({
        name: 'bite_score',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
    assert.equal(bite.score, 67);
    assert.equal(bite.label, 'Good bite');
    const pressure = bite.pressure as { direction: string; delta_hpa: number };
    assert.equal(pressure.direction, 'falling');
    assert.equal(pressure.delta_hpa, -3);

    const found = structured(
      await client.callTool({
        name: 'search_catches',
        arguments: { species: 'Largemouth bass', limit: 2 },
      }),
    );
    assert.equal((found.catches as unknown[]).length <= 2, true);

    const cond = structured(
      await client.callTool({
        name: 'conditions',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
    assert.equal(cond.pressure_trend, 'falling');
    assert.equal('latitude' in cond, false);
    assert.equal(cond.wind_dir_cardinal, 'SE');

    const patterns = structured(
      await client.callTool({
        name: 'similar_weather_patterns',
        arguments: { where: { spot_alias: 'spot-7f3a' }, min_matches: 5 },
      }),
    );
    assert.equal(typeof patterns.sample_size, 'number');
    assert.ok((patterns.sample_size as number) >= 5);
  });
});

test('stdio --demo serves the bite tool, and account mode exits', async () => {
  const planned = spawnSync(process.execPath, ['--import', 'tsx', 'src/cli.ts'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.notEqual(planned.status, 0);
  assert.match(planned.stderr, /Planned/);
  assert.equal(planned.stdout, '');

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', 'src/cli.ts', '--demo'],
    cwd: root,
    stderr: 'pipe',
  });
  const client = new Client(
    { name: 'castlog-stdio', version: '0.0.0' },
    { versionNegotiation: { mode: { pin: '2026-07-28' } } },
  );
  await client.connect(transport);
  try {
    const bite = structured(
      await client.callTool({
        name: 'bite_score',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
    assert.equal(bite.score, 67);
  } finally {
    await client.close();
  }
});

test('stateless HTTP speaks spec 2026-07-28 and calls all four tools', async () => {
  const server = createServer(async (req, res) => {
    const request = await toWebRequest(req);
    const response = await handleDemoHttp(request);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const client = new Client(
    { name: 'castlog-http', version: '0.0.0' },
    { versionNegotiation: { mode: { pin: '2026-07-28' } } },
  );
  const transport = new StreamableHTTPClientTransport(
    new URL(`http://127.0.0.1:${address.port}/mcp`),
  );
  try {
    await client.connect(transport);
    const listed = await client.listTools();
    assert.deepEqual(
      listed.tools.map((tool) => tool.name),
      ['search_catches', 'bite_score', 'conditions', 'similar_weather_patterns'],
    );
    const bite = structured(
      await client.callTool({
        name: 'bite_score',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
    assert.equal(bite.score, 67);
    structured(await client.callTool({ name: 'search_catches', arguments: { limit: 1 } }));
    structured(
      await client.callTool({
        name: 'conditions',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
    structured(
      await client.callTool({
        name: 'similar_weather_patterns',
        arguments: { where: { spot_alias: 'spot-7f3a' } },
      }),
    );
  } finally {
    await client.close();
    server.close();
  }
});

test('demo HTTP rejects a foreign origin and host, caps the body, and rate limits', async () => {
  const evilOrigin = await handleDemoHttp(
    new Request('http://127.0.0.1/mcp', {
      method: 'POST',
      headers: {
        host: '127.0.0.1',
        origin: 'https://evil.example',
        'content-type': 'application/json',
      },
      body: '{}',
    }),
  );
  assert.equal(evilOrigin.status, 403);

  const evilHost = await handleDemoHttp(
    new Request('http://evil.example/mcp', {
      method: 'POST',
      headers: { host: 'evil.example', 'content-type': 'application/json' },
      body: '{}',
    }),
  );
  assert.equal(evilHost.status, 403);

  const fromVercelPage = await handleDemoHttp(
    new Request('http://127.0.0.1/health', {
      method: 'GET',
      headers: { host: '127.0.0.1', origin: 'https://castlog-mcp.vercel.app' },
    }),
  );
  assert.equal(fromVercelPage.status, 200);

  const vercelHost = await handleDemoHttp(
    new Request('http://castlog-mcp.vercel.app/health', {
      method: 'GET',
      headers: { host: 'castlog-mcp.vercel.app' },
    }),
  );
  assert.equal(vercelHost.status, 200);
  const health = (await vercelHost.json()) as { ok: boolean; mode: string; name: string };
  assert.equal(health.ok, true);
  assert.equal(health.mode, 'demo');
  assert.equal(health.name, 'castlog-mcp');

  const rootHealth = await handleDemoHttp(
    new Request('http://castlog-mcp.vercel.app/', {
      method: 'GET',
      headers: { host: 'castlog-mcp.vercel.app' },
    }),
  );
  assert.equal(rootHealth.status, 200);
  assert.equal(((await rootHealth.json()) as { ok: boolean }).ok, true);

  const rewritten = await handleDemoHttp(
    new Request('http://castlog-mcp.vercel.app/api/mcp?castlog=health', {
      method: 'GET',
      headers: { host: 'castlog-mcp.vercel.app' },
    }),
  );
  assert.equal(rewritten.status, 200);
  assert.equal(((await rewritten.json()) as { mode: string }).mode, 'demo');

  const mcpPath = await handleDemoHttp(
    new Request('http://castlog-mcp.vercel.app/api/mcp', {
      method: 'POST',
      headers: { host: 'castlog-mcp.vercel.app', 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    }),
  );
  assert.notEqual(mcpPath.status, 403);
  const mcpBody = await mcpPath.text();
  assert.equal(mcpBody.includes('"mode"'), false);

  const nested = await handleDemoHttp(
    new Request('http://evil.vercel.app.example/health', {
      method: 'GET',
      headers: { host: 'evil.vercel.app.example' },
    }),
  );
  assert.equal(nested.status, 403);

  const previous = process.env.ALLOWED_HOSTS;
  process.env.ALLOWED_HOSTS = 'demo.example';
  try {
    const extra = await handleDemoHttp(
      new Request('http://demo.example/health', {
        method: 'GET',
        headers: { host: 'demo.example' },
      }),
    );
    assert.equal(extra.status, 200);
  } finally {
    if (previous === undefined) delete process.env.ALLOWED_HOSTS;
    else process.env.ALLOWED_HOSTS = previous;
  }

  const huge = await handleDemoHttp(
    new Request('http://127.0.0.1/mcp', {
      method: 'POST',
      headers: { host: '127.0.0.1', 'content-type': 'application/json' },
      body: 'x'.repeat(70_000),
    }),
  );
  assert.equal(huge.status, 413);

  const limiter = new MemoryRateLimiter(2, 60_000);
  assert.equal(limiter.take('203.0.113.5').ok, true);
  assert.equal(limiter.take('203.0.113.5').ok, true);
  const blocked = limiter.take('203.0.113.5');
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.ok(blocked.retryAfter >= 1);
});

test('the Vercel adapter reaches the demo handler on localhost', async () => {
  const server = createServer(async (req, res) => {
    const request = await toWebRequest(req);
    const response = await handleDemoHttp(request);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: '127.0.0.1' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    });
    assert.notEqual(response.status, 403);
    assert.notEqual(response.status, 413);
    const text = await response.text();
    assert.equal(findLeak(text), null);
  } finally {
    server.close();
  }
});
