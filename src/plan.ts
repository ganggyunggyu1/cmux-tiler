import type { Bounds, Header, Move, PlanOptions } from './types.ts';

const COLUMN_TOLERANCE = 40;

const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export const groupColumns = (headers: Header[]): Header[][] => {
  const sorted = [...headers].sort((a, b) => a.xr - b.xr);
  const columns: Header[][] = [];
  sorted.forEach((header) => {
    const last = columns[columns.length - 1];
    const isSameColumn = last && header.xr - average(last.map((h) => h.xr)) <= COLUMN_TOLERANCE;
    if (isSameColumn) last.push(header);
    else columns.push([header]);
  });
  return columns.map((column) => column.sort((a, b) => a.yc - b.yc));
};

const planColumnMove = (cols: Header[][], bounds: Bounds, tol: number): Move | null => {
  const count = cols.length;
  const width = (bounds.right - bounds.left) / count;
  const edges = cols.map((column) => average(column.map((h) => h.xr)));
  for (let index = 0; index < count - 1; index += 1) {
    const err = Math.round(bounds.left + width * (index + 1) - edges[index]);
    if (Math.abs(err) > tol) return { axis: 'x', col: index, index, err };
  }
  return null;
};

const planRowMove = (cols: Header[][], bounds: Bounds, options: PlanOptions): Move | null => {
  const { tol, topOffset } = options;
  const top = Math.min(...cols.map((column) => column[0].yc)) - topOffset;
  for (let col = 0; col < cols.length; col += 1) {
    const rows = cols[col];
    const step = (bounds.bottom - top) / rows.length;
    for (let index = 1; index < rows.length; index += 1) {
      const err = Math.round(top + topOffset + step * index - rows[index].yc);
      if (Math.abs(err) > tol) return { axis: 'y', col, index, err };
    }
  }
  return null;
};

export const planMove = (cols: Header[][], bounds: Bounds, options: PlanOptions): Move | null =>
  planColumnMove(cols, bounds, options.tol) ?? planRowMove(cols, bounds, options);
