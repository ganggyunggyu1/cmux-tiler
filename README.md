# cmux-tiler

English | [한국어](README.ko.md)

Build an N-pane grid in [cmux](https://cmux.com) with one command and keep every pane evenly sized.

cmux has no "equalize panes" command, and every new split halves the pane it splits, so a few splits leave you with
one huge pane and several slivers. `cmux-tiler` splits a workspace into a `cols x rows` grid and then resizes the panes
until they are equal.

```
cmux-tiler grid 4x4 --name agents --cwd ~/work --cmd "claude"
cmux-tiler even workspace:34
```

## Quick start

```
git clone https://github.com/ganggyunggyu/cmux-tiler
cd cmux-tiler && ./install.sh

# inside a cmux terminal
cmux-tiler grid 3x2 --name agents --cmd "claude"   # 6 equal panes, each running claude
cmux-tiler even workspace:12                       # fix an existing, lopsided tab
```

Find a workspace ref with `cmux list-workspaces`.

## How it works

`cmux resize-pane` is the only layout control cmux exposes, and it never reports pane geometry. `cmux-tiler` closes the
loop itself:

1. Capture only the cmux window (`screencapture -l`, the window is not brought to the front).
2. Find each pane's header icon cluster in the pixels to get every pane's right edge and header row.
3. Compare against an even split, move the first boundary that is off, and measure again.

Splits are nested, so moving one boundary shifts others. Boundaries are fixed one at a time, left to right and top to
bottom, with a per-axis gain learned from each move.

## Requirements

- macOS, cmux, Node >= 23.6 (runs TypeScript directly), Xcode command line tools (`swiftc`)
- Screen Recording permission for the terminal running cmux
- Dark theme. Header icons are found by brightness; tune with `CMUX_TILER_THRESHOLD` (default 140)
- Run inside a cmux terminal. cmux only accepts socket commands from processes it started

## Install

```
git clone https://github.com/ganggyunggyu/cmux-tiler
cd cmux-tiler && ./install.sh
```

## Commands

| Command | What it does |
|---|---|
| `grid <cols>x<rows> [--name N] [--cwd DIR] [--cmd CMD]` | New workspace, split into a grid, equalize. `--cmd` is sent to every pane |
| `even <workspace-ref> [--panes a,b,c] [--left PX] [--tol PX]` | Equalize an existing workspace |
| `close <workspace-ref>` | Close a workspace |

- `--panes` lists pane refs in column-major order (left column top to bottom, then the next). The default is the order of
  `cmux list-panes`, which matches for grids built by `grid`.
- `--left` is the x pixel where the pane area starts (the sidebar edge). Default 360 for a 2x Retina window.
- `--tol` is the accepted error in pixels (default 14).

The workspace being equalized is selected while measuring (the window has to show it) and the previous workspace is
selected again when done.

## Limits

- Assumes a grid-like layout: full-height column dividers, rows split inside each column. Irregular layouts may not converge.
- Measures pixels, so a custom cmux theme with different header icons may need a different threshold.

## Tests

```
npm test            # layout planner (pure logic)
./test/smoke.sh 4x4 # needs cmux; builds a grid, equalizes, closes it
```

## Feedback

Tried it? Tell me what worked and what did not in [issues](https://github.com/ganggyunggyu/cmux-tiler/issues). Theme, display scale and grid size help a lot.

## License

MIT
