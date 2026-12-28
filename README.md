# cmux-tiler

![cmux-tiler demo: a lopsided 4x2 grid evened out](docs/demo.gif)

[한국어](README.ko.md)

Create a grid of evenly sized panes in [cmux](https://cmux.com) on macOS. Use one command to set up a workspace for coding agents, shells, log tails, or dev servers.

```bash
cmux-tiler grid 2x2 --name dev
```

That opens a new workspace named `dev` with four panes of roughly the same size.

## Install

You need macOS, cmux, Node.js 23.6 or later, and Xcode Command Line Tools (`swiftc`). Run `xcode-select --install` if the tools are missing.

```bash
git clone https://github.com/ganggyunggyu1/cmux-tiler.git
cd cmux-tiler
./install.sh
```

The installer builds the native measurement helper and links the CLI into `~/.local/bin`. If your shell cannot find `cmux-tiler`, add `$HOME/.local/bin` to your `PATH` in your shell configuration and start a new shell. Keep the cloned directory in place because the link points into it.

In macOS **System Settings → Privacy & Security → Screen & System Audio Recording**, allow screen recording for the terminal app running the command. Use a dark cmux theme and run the commands from a terminal inside cmux so the CLI can reach the cmux socket.

## Use

```bash
# Create three columns and two rows, starting panes in your home directory.
cmux-tiler grid 3x2 --name agents --cwd "$HOME"

# Optional: if Claude Code is installed, start it in every pane.
cmux-tiler grid 3x2 --name claude --cmd 'claude'

# Send the same command to every pane in a new workspace.
cmux-tiler grid 2x2 --name shells --cmd 'pwd'

# Find an existing workspace reference.
cmux list-workspaces

# Replace workspace:34 with the reference you want to resize.
cmux-tiler even workspace:34
```

| Command | Behavior |
| --- | --- |
| `grid <cols>x<rows> [--name N] [--cwd DIR] [--cmd CMD]` | Creates and balances a workspace. The current directory is the default. The optional command runs in every pane. |
| `even <workspace-ref> [--panes a,b,c] [--left PX] [--tol PX]` | Balances the panes in an existing workspace. |
| `close <workspace-ref>` | Closes the specified workspace and its panes. |

For `even`, the default pane order comes from `cmux list-panes`. If the order differs from the layout, give `--panes` a comma-separated list of pane references, top to bottom in each column, starting at the left. Use `cmux list-panes --workspace workspace:34` to find them.

## How it works

The Swift helper takes a local screenshot of the target cmux window, measures pane edges from header icons, and removes the temporary capture after processing. The TypeScript CLI moves one boundary at a time with `cmux resize-pane`, measuring again after each move. It temporarily selects the target workspace when needed and restores the previous selection afterward.

## Troubleshooting

- **Capture failed.** Check macOS screen-recording permission for the terminal app.
- **Wrong pane count.** Use a dark theme with visible pane headers. Custom themes may need a different `CMUX_TILER_THRESHOLD` (default `140`). Prefix the command with `CMUX_TILER_THRESHOLD=<value>` to try another threshold.
- **Panes are still uneven.** The tool expects full-height columns with rows inside each column. Irregular layouts may fail to converge. For `even`, `--left` sets the pane area's left edge in screenshot pixels (default `360` for the original 2× Retina layout), and `--tol` sets the accepted error in pixels (default `14`).

## Feedback and development

If you try it, share what you used the grid for and what got in the way in [GitHub Issues](https://github.com/ganggyunggyu1/cmux-tiler/issues/new). For a layout problem, include your macOS and cmux versions, theme, display scaling, grid size, and the error or observed behavior. If it saves you time, a GitHub star is welcome.

```bash
npm test                       # Test the layout planner.
./test/smoke.sh 2x2             # In cmux, create, balance, and close a test grid.
```

[MIT License](LICENSE)
