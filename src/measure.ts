import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { Header } from './types.ts';

const BINARY = fileURLToPath(new URL('../native/measure', import.meta.url));

export type Measured = { headers: Header[]; width: number; height: number };

export const measureWindow = (titleKey: string): Measured => {
  const out = execFileSync(BINARY, [titleKey], { encoding: 'utf8' });
  const lines = out.trim().split('\n');
  if (lines[0]?.startsWith('ERR')) throw new Error(lines[0]);
  const size = lines.find((l) => l.startsWith('SIZE'))?.split(' ') ?? [];
  const headers = lines
    .filter((l) => /^\d+ \d+$/.test(l))
    .map((l) => ({ xr: Number(l.split(' ')[0]), yc: Number(l.split(' ')[1]) }));
  return { headers, width: Number(size[1]), height: Number(size[2]) };
};
