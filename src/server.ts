import { McpServer } from '@modelcontextprotocol/server';
import { assertClean } from './leak/guard.js';
import {
  biteScore,
  conditions,
  searchCatches,
  similarPatterns,
  type ToolResult,
} from './demo/service.js';
import { TOOL_DEFS } from './tools/schemas.js';

const INSTRUCTIONS =
  'CastLog MCP demo mode. Four read-only tools over synthetic catches and recorded weather. ' +
  'Spots are aliases. Do not ask for coordinates, lake names, or notes. Account mode is planned and is not available.';

type ToolContent = {
  content: { type: 'text'; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

function finish<T extends Record<string, unknown>>(result: ToolResult<T>): ToolContent {
  assertClean(result.summary);
  if (!result.ok) {
    return { isError: true, content: [{ type: 'text', text: result.summary }] };
  }
  assertClean(result.data);
  return {
    content: [{ type: 'text', text: result.summary }],
    structuredContent: result.data,
  };
}

export function createDemoServer(): McpServer {
  const server = new McpServer(
    { name: 'castlog-mcp', version: '0.1.0', title: 'CastLog MCP' },
    {
      instructions: INSTRUCTIONS,
      cacheHints: { 'tools/list': { cacheScope: 'public', ttlMs: 86_400_000 } },
    },
  );

  const search = TOOL_DEFS[0];
  const bite = TOOL_DEFS[1];
  const cond = TOOL_DEFS[2];
  const patterns = TOOL_DEFS[3];

  server.registerTool(
    search.name,
    {
      title: search.title,
      description: search.description,
      inputSchema: search.inputSchema,
      outputSchema: search.outputSchema,
      annotations: search.annotations,
    },
    async (args) => finish(searchCatches(args)),
  );

  server.registerTool(
    bite.name,
    {
      title: bite.title,
      description: bite.description,
      inputSchema: bite.inputSchema,
      outputSchema: bite.outputSchema,
      annotations: bite.annotations,
    },
    async (args) => finish(biteScore(args)),
  );

  server.registerTool(
    cond.name,
    {
      title: cond.title,
      description: cond.description,
      inputSchema: cond.inputSchema,
      outputSchema: cond.outputSchema,
      annotations: cond.annotations,
    },
    async (args) => finish(conditions(args)),
  );

  server.registerTool(
    patterns.name,
    {
      title: patterns.title,
      description: patterns.description,
      inputSchema: patterns.inputSchema,
      outputSchema: patterns.outputSchema,
      annotations: patterns.annotations,
    },
    async (args) => finish(similarPatterns(args)),
  );

  return server;
}
