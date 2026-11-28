import { execFileSync } from 'node:child_process';

const run = (args: string[]) => execFileSync('cmux', args, { encoding: 'utf8' });

const firstRef = (text: string, kind: string) => text.match(new RegExp(`${kind}:\\d+`))?.[0] ?? null;

export const createWorkspace = (cwd: string, name: string) => {
  const ref = firstRef(run(['new-workspace', '--cwd', cwd]), 'workspace');
  if (!ref) throw new Error('workspace 생성 실패: cmux 터미널 안에서 실행해야 한다');
  run(['rename-workspace', '--workspace', ref, name]);
  return ref;
};

export const firstSurface = (workspace: string) =>
  firstRef(run(['tree', '--workspace', workspace]), 'surface') as string;

export const splitSurface = (workspace: string, surface: string, direction: 'right' | 'down') => {
  const out = run(['new-split', direction, '--workspace', workspace, '--surface', surface]);
  return firstRef(out, 'surface') as string;
};

export const sendText = (workspace: string, surface: string, text: string) =>
  run(['send', '--workspace', workspace, '--surface', surface, `${text}\\n`]);

export const listPanes = (workspace: string) =>
  [...run(['list-panes', '--workspace', workspace]).matchAll(/pane:\d+/g)].map((m) => m[0]);

export const workspaceTitle = (workspace: string) => {
  const line = run(['list-workspaces']).split('\n').find((l) => l.includes(`${workspace} `));
  if (!line) throw new Error(`workspace ${workspace} 를 찾지 못함`);
  return line.replace(/^[\s*]*workspace:\d+\s+/, '').replace(/\s+\[selected\]\s*$/, '').trim();
};

export const resizePane = (workspace: string, pane: string, flag: '-L' | '-R' | '-U' | '-D', amount: number) =>
  run(['resize-pane', '--workspace', workspace, '--pane', pane, flag, '--amount', String(amount)]);

export const closeWorkspace = (workspace: string) => run(['close-workspace', '--workspace', workspace]);

export const selectedWorkspace = () =>
  run(['list-workspaces']).split('\n').find((l) => l.includes('[selected]'))?.match(/workspace:\d+/)?.[0] ?? null;

export const selectWorkspace = (workspace: string) => run(['select-workspace', '--workspace', workspace]);
