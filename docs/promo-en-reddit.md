Title: I made a tiny CLI that builds NxM pane grids in cmux and evens out the sizes

cmux has no "equalize panes" command and every split halves a pane, so a few splits leave one huge pane and a pile of slivers.
cmux-tiler splits a tab into a cols x rows grid (4x4 = 16 panes) and resizes until they are all equal. It can also fix an
existing lopsided tab. resize-pane never reports geometry, so it captures the window (without raising it), finds each pane's
header icons in the pixels, nudges one boundary at a time and re-measures.

  cmux-tiler grid 3x2 --name agents --cmd "claude"
  cmux-tiler even workspace:12

macOS, Node >= 23.6, swiftc. MIT. https://github.com/ganggyunggyu1/cmux-tiler
I would like to hear whether it converges on your theme/display scale. Issues welcome.
