import { createWorkspace, firstSurface, sendText, splitSurface } from './cmux.ts';

export type GridOptions = { cols: number; rows: number; name: string; cwd: string; command?: string };

const SETTLE_MS = 150;
const pause = () => new Promise((r) => setTimeout(r, SETTLE_MS));

const splitColumns = async (workspace: string, first: string, cols: number) => {
  const heads = [first];
  for (let c = 1; c < cols; c += 1) {
    heads.push(splitSurface(workspace, heads[c - 1], 'right'));
    await pause();
  }
  return heads;
};

const splitRows = async (workspace: string, head: string, rows: number) => {
  const cells = [head];
  for (let r = 1; r < rows; r += 1) {
    cells.push(splitSurface(workspace, cells[r - 1], 'down'));
    await pause();
  }
  return cells;
};

export const buildGrid = async (options: GridOptions) => {
  const { cols, rows, name, cwd, command } = options;
  const workspace = createWorkspace(cwd, name);
  const heads = await splitColumns(workspace, firstSurface(workspace), cols);
  const cells = (await Promise.all(heads.map((head) => splitRows(workspace, head, rows)))).flat();
  if (command) cells.forEach((surface) => sendText(workspace, surface, command));
  return { workspace, cells };
};
