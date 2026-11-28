#!/usr/bin/env node
import { runCli } from '../src/cli.ts';

runCli(process.argv.slice(2)).catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
