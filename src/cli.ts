#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createDemoServer } from './server.js';

if (!process.argv.includes('--demo')) {
  process.stderr.write(
    'Account mode is Planned and is not built in this version.\n' +
      'Demo mode is the only mode available. Start it with: node dist/cli.js --demo\n',
  );
  process.exit(1);
}

serveStdio(() => createDemoServer());
