import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupColumns, planMove } from '../src/plan.ts';

const BOUNDS = { left: 360, right: 3600, bottom: 2190 };

test('groupColumns: xr 가까운 헤더를 열로 묶고 열 안은 위→아래 정렬', () => {
  const cols = groupColumns([
    { xr: 3600, yc: 85 },
    { xr: 1978, yc: 853 },
    { xr: 1980, yc: 85 },
    { xr: 3600, yc: 1000 },
  ]);
  assert.equal(cols.length, 2);
  assert.deepEqual(cols[0].map((h) => h.yc), [85, 853]);
  assert.deepEqual(cols[1].map((h) => h.yc), [85, 1000]);
});

test('planMove: 세로 4칸이 쏠려 있으면 첫 어긋난 경계를 내려야 한다', () => {
  const cols = groupColumns([85, 853, 1357, 1706].map((yc) => ({ xr: 3600, yc })));
  const move = planMove(cols, BOUNDS, { tol: 14, topOffset: 27 });
  assert.deepEqual(move, { axis: 'y', col: 0, index: 1, err: 618 - 853 });
});

test('planMove: 오차가 허용 범위면 null', () => {
  const cols = groupColumns([85, 621, 1148, 1688].map((yc) => ({ xr: 3600, yc })));
  assert.equal(planMove(cols, BOUNDS, { tol: 14, topOffset: 27 }), null);
});

test('planMove: 가로가 먼저 맞아야 한다', () => {
  const cols = groupColumns([
    { xr: 1000, yc: 85 },
    { xr: 3600, yc: 85 },
  ]);
  const move = planMove(cols, BOUNDS, { tol: 14, topOffset: 27 });
  assert.equal(move?.axis, 'x');
  assert.equal(move?.index, 0);
  assert.equal(move?.err, 360 + 1620 - 1000);
});
