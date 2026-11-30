/**
 * Print structured output from the built demo server.
 * Run after `npm run build`: `npm run record:demo`.
 */
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const transport = new StdioClientTransport({
  command: 'node',
  args: ['dist/cli.js', '--demo'],
});
const client = new Client(
  { name: 'castlog-record', version: '0.0.0' },
  { versionNegotiation: { mode: { pin: '2026-07-28' } } },
);

await client.connect(transport);
const bite = await client.callTool({
  name: 'bite_score',
  arguments: { where: { spot_alias: 'spot-7f3a' } },
});
const conditions = await client.callTool({
  name: 'conditions',
  arguments: { where: { spot_alias: 'spot-7f3a' } },
});
const search = await client.callTool({
  name: 'search_catches',
  arguments: {
    species: 'largemouth bass',
    lure_category: 'soft_plastic',
    conditions: { pressure_trend: 'falling' },
    limit: 3,
  },
});
const patterns = await client.callTool({
  name: 'similar_weather_patterns',
  arguments: { where: { spot_alias: 'spot-7f3a' }, species: 'largemouth bass' },
});

const transcript = {
  bite: bite.structuredContent,
  conditions: conditions.structuredContent,
  search: search.structuredContent,
  patterns: patterns.structuredContent,
};
process.stdout.write(`${JSON.stringify(transcript, null, 2)}\n`);
await client.close();
