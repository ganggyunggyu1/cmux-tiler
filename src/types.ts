export type Header = { xr: number; yc: number };

export type Bounds = { left: number; right: number; bottom: number };

export type PlanOptions = { tol: number; topOffset: number };

export type Move = { axis: 'x' | 'y'; col: number; index: number; err: number };
