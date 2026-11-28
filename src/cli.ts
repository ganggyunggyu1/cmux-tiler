import { buildGrid } from './grid.ts';
import { evenWorkspace } from './even.ts';
import { closeWorkspace } from './cmux.ts';

const USAGE = `cmux-tiler grid <cols>x<rows> [--name N] [--cwd DIR] [--cmd CMD] [--no-even]
cmux-tiler even <workspace-ref> [--panes pane:1,pane:2,...] [--left PX] [--tol PX]
cmux-tiler close <workspace-ref>`;

const DEFAULT_LEFT = 360;
const DEFAULT_TOL = 14;
const MAX_ITER = 40;

const readFlag = (args: string[], name: string) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const parseShape = (text = '') => {
  const match = text.match(/^(\d+)x(\d+)$/);
  if (!match) throw new Error(`모양은 <cols>x<rows> 형식이어야 한다 (예: 4x2)\n${USAGE}`);
  return { cols: Number(match[1]), rows: Number(match[2]) };
};

const evenOptions = (workspace: string, args: string[]) => ({
  workspace,
  panes: readFlag(args, 'panes')?.split(','),
  left: Number(readFlag(args, 'left') ?? DEFAULT_LEFT),
  tol: Number(readFlag(args, 'tol') ?? DEFAULT_TOL),
  maxIter: MAX_ITER,
});

const handleGrid = async (args: string[]) => {
  const { cols, rows } = parseShape(args[0]);
  const name = readFlag(args, 'name') ?? `grid ${cols}x${rows}`;
  const { workspace } = await buildGrid({ cols, rows, name, cwd: readFlag(args, 'cwd') ?? process.cwd(), command: readFlag(args, 'cmd') });
  if (args.includes("--no-even")) return console.log(`${workspace} ${name}: ${cols * rows}칸 생성 (균등화 생략)`);
  await evenWorkspace(evenOptions(workspace, args));
  console.log(`${workspace} ${name}: ${cols * rows}칸 균등 완료`);
};

const handleEven = async (args: string[]) => {
  const workspace = args[0];
  if (!workspace) throw new Error(USAGE);
  const { iter, headers } = await evenWorkspace(evenOptions(workspace, args));
  console.log(`균등 완료 (${iter}회, pane ${headers.length}개)`);
};

export const runCli = async (argv: string[]) => {
  const [command, ...args] = argv;
  if (command === 'grid') return handleGrid(args);
  if (command === 'even') return handleEven(args);
  if (command === 'close') return void closeWorkspace(args[0]);
  console.log(USAGE);
};
