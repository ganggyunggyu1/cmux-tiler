import { listPanes, resizePane, selectWorkspace, selectedWorkspace, workspaceTitle } from './cmux.ts';
import { measureWindow } from './measure.ts';
import { groupColumns, planMove } from './plan.ts';
import type { Move } from './types.ts';

export type EvenOptions = { workspace: string; panes?: string[]; left: number; tol: number; maxIter: number };

const TOP_OFFSET = 27;
const MIN_GAIN = 0.3;
const MAX_GAIN = 6;

const clampGain = (value: number) => Math.min(MAX_GAIN, Math.max(MIN_GAIN, value));

const toResize = (move: Move, cols: number, rowsByCol: number[]) => {
  const offset = rowsByCol.slice(0, move.col).reduce((a, b) => a + b, 0);
  if (move.axis === 'y') {
    const above = offset + move.index - 1;
    const below = offset + move.index;
    return move.err > 0 ? { pane: above, flag: '-D' as const } : { pane: below, flag: '-U' as const };
  }
  const left = offset;
  const right = rowsByCol.slice(0, move.col + 1).reduce((a, b) => a + b, 0);
  return move.err > 0 ? { pane: left, flag: '-R' as const } : { pane: right, flag: '-L' as const };
};

export const evenWorkspace = async (options: EvenOptions) => {
  const previous = selectedWorkspace();
  if (previous !== options.workspace) selectWorkspace(options.workspace);
  try {
    return await runEven(options);
  } finally {
    if (previous && previous !== options.workspace) selectWorkspace(previous);
  }
};

const runEven = async (options: EvenOptions) => {
  const { workspace, left, tol, maxIter } = options;
  const title = workspaceTitle(workspace);
  const panes = options.panes ?? listPanes(workspace);
  const gain = { x: 1.3, y: 1.3 };
  let last: { axis: 'x' | 'y'; before: number; amount: number; key: string } | null = null;

  for (let iter = 1; iter <= maxIter; iter += 1) {
    const { headers, width, height } = measureWindow(title);
    if (headers.length !== panes.length) throw new Error(`감지한 pane ${headers.length}개, 기대 ${panes.length}개`);
    const cols = groupColumns(headers);
    const bounds = { left, right: Math.max(...headers.map((h) => h.xr), width), bottom: height };
    const move = planMove(cols, bounds, { tol, topOffset: TOP_OFFSET });
    if (!move) return { iter, headers };

    const pos = move.axis === 'x' ? cols[move.col][0].xr : cols[move.col][move.index].yc;
    if (last && last.axis === move.axis && last.key === `${move.col}:${move.index}`) {
      const moved = Math.abs(pos - last.before);
      if (moved > 3) gain[move.axis] = clampGain(0.5 * gain[move.axis] + 0.5 * (moved / last.amount));
    }
    const amount = Math.max(1, Math.round((Math.abs(move.err) / gain[move.axis]) * 0.8));
    const target = toResize(move, cols.length, cols.map((c) => c.length));
    resizePane(workspace, panes[target.pane], target.flag, amount);
    last = { axis: move.axis, before: pos, amount, key: `${move.col}:${move.index}` };
    console.log(`[${iter}] ${move.axis} 경계 ${move.index}: 오차 ${move.err}px -> ${amount}단위`);
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error(`${maxIter}회 안에 수렴하지 못함`);
};
