---
name: breadboard-circuit-with-pico-generator
description: Draws a Raspberry Pi Pico (or Pico W, Pico 2, Pico 2 W) mounted on a breadboard as a true top-down wiring diagram - a p5.js MicroSim with the board drawn as flat vector shapes (USB connector, BOOTSEL button, main chip, wireless module) spanning the center gutter, USB connector always on the left, every pin addressable by name (GP0-GP22, GP26-GP28, 3V3, VSYS, VBUS, RUN, GND), and small colored markers that flag the board's GND pins (dark grey) and power pins (red) directly on the breadboard - GP0/pin 1 is always column 1 on the GPIO row, and the power pins are always on the row above it. Use this whenever the user wants a wiring diagram, breadboard diagram, or circuit diagram that includes a Pico/Pico W/Pico 2/Pico 2 W, wants to show "which pin is GND" or "which pin is power" on a Pico, is writing a lab or chapter in this repo that needs students to see how a sensor or part connects to the board, or says things like "draw the wiring", "show it on a breadboard", "Pico pinout diagram", "mount the Pico" - even if they never say "MicroSim" or name this skill. Builds on the Beginning Electronics repo's breadboard-sim-generator skill (its breadboard-lib.js) rather than duplicating it.
compatibility: p5.js 2.x; the Beginning Electronics repo checked out locally (for breadboard-lib.js). Python 3 with Pillow is only needed for the optional static reference images in assets/top-views/ - the live MicroSim never loads them.
---

# Breadboard Circuit with Pico Generator

A plain breadboard diagram is generic - it does not show *this* lab's wiring. This
skill draws the one thing every Pico-based lab in this book eventually needs: the
Pico itself, sitting on the board, with its real pins labeled and ready to wire to.

It extends `breadboard-sim-generator` (in the `beginning-electronics` repo) rather
than re-implementing board geometry, the circuit solver, or the component catalog.
Read that skill's `SKILL.md` first if you have not built a breadboard MicroSim
before - this document only covers what is specific to placing a Pico on one.

## What this skill adds, concretely

1. **A true top-down drawing of the Pico**, not the angled product photography
   in `docs/img/` - those photos cannot be scaled to line up with breadboard
   holes, and loading an image file at all means a CORS error the moment
   someone opens the sim without a local server. `assets/pico-component.js`
   draws the board as flat vector shapes instead - USB connector, BOOTSEL
   button, main chip, wireless module (W variants), crystal, debug header,
   mounting holes - the same way every other breadboard-lib part draws itself,
   sized in multiples of `BB.pitch` so it is pixel-exact at any zoom with no
   image to keep in sync.
2. **Fixed, predictable placement.** A Pico always goes at column 1: GP0
   (pin 1) is always the leftmost pin on the bottom row, and the power pins
   (VBUS, VSYS, 3V3) are always on the row above it - there is no `at`, `row`,
   or `flip` to get wrong, because there is no electrically sensible
   alternative once the board is drawn USB-left (see
   `references/pico-pinout.md`).
3. **Every pin addressable by name.** `pico.pin('GP15')` returns the hole address
   it occupies on the current board - you never hand-count columns.
4. **GND pins marked dark grey, power pins marked red**, automatically, in the
   breadboard row just outside the Pico's own body (the real board is wider
   than its two pin rows, so it covers three extra rows of holes on each side
   before any free hole appears) - see `references/pico-pinout.md` for
   exactly which eight pins and which three, and why those and not others.
5. **One variant switch** (`pico`, `picow`, `pico2`, `pico2w`) for every sim that
   might reasonably be built for more than one board.

## When to reach for this instead of plain `breadboard-sim-generator`

Use this skill whenever a Pico (any variant) is physically on the board being
drawn. Use plain `breadboard-sim-generator` on its own for a circuit that has no
microcontroller in it (an LED/resistor/button demo, a voltage divider, a transistor
switch). The two compose: a Pico sim still uses `bbWire`, `bbLED`, `bbResistor`,
`bbButton`, and the rest of that skill's component catalog for everything *around*
the Pico - this skill only adds the Pico itself as one more part.

---

## Step 0: Set Paths and Check Prerequisites

```bash
PROJECT=$(python3 -c "
import os, sys
d = os.path.abspath('.')
while d != os.path.dirname(d):
    if os.path.isfile(os.path.join(d, 'mkdocs.yml')): print(d); sys.exit()
    d = os.path.dirname(d)
print('ERROR: mkdocs.yml not found', file=sys.stderr); sys.exit(1)
")

SKILL="$PROJECT/skills/breadboard-circuit-with-pico-generator"
BB_SKILL="$HOME/Documents/ws/beginning-electronics/skills/breadboard-sim-generator"
```

This skill lives **inside the learning-micropython repository**, because the Pico
is specific to this book - the breadboard itself is not, which is why its runtime
library is pulled from the Beginning Electronics repo rather than forked here.

Warn the user if `$PROJECT/docs/sims` does not exist. If `$BB_SKILL` does not
exist on this machine, say so and stop - `breadboard-lib.js` has nowhere to come
from (do not attempt to recreate it; it is 1700+ lines and actively maintained
there).

---

## Step 1: Design Checkpoint

Answer these before writing code - the same discipline `breadboard-sim-generator`
asks for, with one Pico-specific addition:

1. **What is a student supposed to find or wire?** "Where GND is" and "how to
   wire a button to GP14" call for different emphasis - the first wants the
   markers prominent, the second wants the wiring itself walked through step by
   step.
2. **Which variant(s)?** If the lab works identically on every Pico (most GPIO
   wiring does), add the board-select dropdown from the worked example rather
   than hard-coding one variant - it costs one control and answers "does this
   work on my Pico 2" before a student has to ask.
3. **Is this a wiring diagram or a working circuit?** A Pico's own GPIO logic is
   never simulated - `bbPico()` is a drawing and pin-naming helper, not a model of
   the RP2040. If the lesson needs something to visibly light up or animate,
   build that part the normal `breadboard-sim-generator` way (a real `bbBattery`
   across 3V3/GND, a real `bbLED`/`bbResistor`) - see the worked example.

---

## Step 2: Scaffold the Sim Directory

```bash
SIM=<sim-id-in-kebab-case>
mkdir -p $PROJECT/docs/sims/$SIM
cp $BB_SKILL/assets/breadboard-lib.js $PROJECT/docs/sims/$SIM/
cp $SKILL/assets/pico-component.js $PROJECT/docs/sims/$SIM/
```

Nothing else to copy - `pico-component.js` draws the board itself, so there is
no image asset to bring along or keep in sync.

Then create these three files from `$SKILL/assets/`, substituting the sim name
and title - they are the same shape as `breadboard-sim-generator`'s, with one
line added to `main-template.html`'s script order:

| File | Template |
|------|----------|
| `main.html` | `assets/main-template.html` |
| `index.md` | `assets/index-template.md` |
| `metadata.json` | `assets/metadata-template.json` |

`main.html` must load the three scripts **in this order**:

```html
<script src="breadboard-lib.js"></script>
<script src="pico-component.js"></script>
<script src="$MICROSIM_NAME.js"></script>
```

---

## Step 3: Place the Pico

**Start from `assets/examples/pico-button-led-breadboard.js`.** It is a working
reference: a Pico with a power-indicator LED off 3V3/GND and a push button wired
from GP14 to GND, with the board-select dropdown.

```javascript
bbReset();
bbResetPicos();                        // clears placed Picos too - always pair with bbReset()

const pico = bbPico({variant: 'pico'}); // variant: pico | picow | pico2 | pico2w
```

### 3.1 Placement is fixed - there is nothing else to pass

The Pico always spans the gutter, the same way a wide 40-pin DIP chip would,
at **column 1**: GP0 (pin 1) is always `f1`, the leftmost pin on the bottom
row (rows `f`-`j`, the GPIO side), and pin 40/VBUS is always `e1`, the leftmost
pin on the top row (rows `a`-`e`, the power side). This is not a drawing
choice - it is the one orientation that keeps the silkscreen correct once the
board is drawn USB-left, so `bbPico()` does not offer a `row`, `at`, or `flip`
option to change it. One Pico per sim (its columns 1-20 are spoken for; see
§3.3 for everything else).

### 3.2 Never hand-count a pin's column - call `pico.pin(name)`

```javascript
bbLED({anode: pico.pin('GP15'), cathode: 'j21'});
bbWire({a: pico.pin('3V3'), b: 'T+5'});
bbWire({a: pico.pin('GND')[0], b: 'B-5'});   // GND returns an array - there are 8; any one is fine
```

Valid names: `GP0`-`GP22`, `GP26`-`GP28` (the four pins with no GPIO number -
GP23, GP24, GP25, GP29 - are internal to the module and not broken out), `RUN`,
`ADC_VREF`, `3V3`, `3V3_EN`, `VSYS`, `VBUS`, `GND`. The full table, and exactly
which positions get a GND or power marker, is in `references/pico-pinout.md` -
read it before changing anything about the markers.

### 3.3 Placing anything else near the Pico

A part that straddles the gutter (a button, another chip) needs its own 3+
free columns **outside columns 1-20** - see the button in
`assets/examples/pico-button-led-breadboard.js`, placed at column 22. A part
that does **not** straddle the gutter (an LED, a resistor, a single-row part)
is unaffected by the Pico at all, but two things to mind for columns 1-20:

- **The board physically covers rows `c` through `h`**, not just `e`/`f` -
  the real Pico is wider than its two pin rows (see
  `references/pico-pinout.md`), so those holes are blocked and unusable under
  the whole Pico. Only rows `a`-`b` (top) and `i`-`j` (bottom) are actually
  free to wire to.
- **Which net group** a free column belongs to: rows `a`-`b` are the *same
  net* as the Pico's own row `e` at that column (the power side); rows
  `i`-`j` are the same net as row `f` (the GPIO side). Tapping the wrong
  group - say, wiring to `b14` meaning to reach GP14 - silently joins your
  part to whatever power/GND net sits at column 14 instead. Reach for
  `pico.pin(name)` rather than a hand-picked row for exactly this reason.

Never wire directly to a hole that is already a button's own leg (its `at`
column or the diagonal column two over) - tap the same net one row further out
instead, exactly as `breadboard-sim-generator`'s own netlist pattern does
(`d1`, never `e1`; `j3`, never `f3`). `bbCheckLayout()` (run automatically by
`bbSolve()`) names the exact hole if this is missed.

---

## Step 4: Draw It

```javascript
function draw() {
  updateCanvasSize();
  // ... standard regions, title ...
  bbLayout(margin, boardTop, boardW, boardH, 30);   // 30 columns - a Pico plus its wiring rarely fits in 20
  bbSolve(isRunning);
  bbDrawBoard();
  bbDrawParts();     // wires and components other than the Pico
  bbDrawPicos();      // every bbPico() placed, image + markers, drawn last so it sits on top
  // ... readout, control labels ...
}
```

`bbDrawPicos()` takes an optional `false` to hide the GND/power markers
(`bbDrawPicos(false)`) - use that only when the lesson is specifically about
something else and the markers would be visual noise; they are on by default
because "find GND" is the single most common thing a student needs a Pico
diagram for.

---

## Step 5: Verify in the Browser

Same as `breadboard-sim-generator` Step 5 - the user runs `mkdocs serve`
themselves; never start or kill it. Open
`http://localhost:8000/learning-micropython/sims/<sim-id>/main.html` and check,
in order:

1. **Console is clean.** A bad `pico.pin()` name logs a clear error and returns
   `null` rather than throwing; a layout problem names its rule and hole.
2. **Pins line up with holes.** Zoom into one corner of the Pico - every gold
   pad is drawn from `bbColX`/`bbRowY`, so it sits exactly over one breadboard
   hole at any pitch; if it looks off, something downstream is caching a pixel
   position instead of recomputing it every frame (see Common Bugs).
3. **Markers land where `references/pico-pinout.md` says.** Dark grey at local
   positions 3, 8, 13, 18 on both rows; red at local positions 1, 2, 5 on the
   top (power) row only.
4. **USB connector is not clipped** at the canvas's narrowest supported width.

---

## Step 6: The Static Reference Images (optional)

`scripts/generate_pico_top_views.py` renders the same four boards as
standalone PNGs into `assets/top-views/`, for anything that wants a flat image
rather than a live sim - a kit README, a printed handout, a box cover. **The
live MicroSim never loads these** - `pico-component.js` draws the board
itself, on purpose, so a sim never depends on an image file being copied
alongside it or breaks under `file://` (p5's `loadImage()` fails there with a
CORS error, which is also why this skill does not use it). Regenerate them
only if you want to hand someone a static picture:

```bash
python3 $SKILL/scripts/generate_pico_top_views.py
```

---

## Common Bugs

**"wire uses e22, which is under push button" (or similar) right after adding a
Pico.** A part placed to the Pico's right is not past column 20 - recheck
where the new part starts. See §3.3.

**A wire meant for GP14 (or any GPIO) also seems to power something, or reads
the wrong net.** It was wired to a row-`a`-`b` hole at that column, which is
the *power-side* net (same as row `e`), not the GPIO side (row `f`). See §3.3 -
use `pico.pin(name)` rather than a hand-picked row.

**`pico.pin('GP23')` (or 24, 25, 29) returns null and logs an error.** Correct -
those four GPIOs are used internally by the module (flash CS, VBUS sense, the
wireless chip on W boards) and are never broken out to the pin header on any
variant.

**The Pico doesn't scale with the rest of the board on resize.** `bbDrawPicos()`
was called before `bbLayout()` in `draw()`, so it drew with last frame's
`BB.pitch`. `bbLayout()` must run first, every frame.

**The wireless module overlaps the main chip, or sits off the right edge, on a
narrow canvas.** Both are positioned as fixed multiples of `BB.pitch` from the
board's left edge in `drawPicoBoard()` (`pico-component.js`) - if a redesign
needs a different layout, adjust those offsets there; do not try to fix it by
changing the sim's column count.

---

## Reference Files

- `references/pico-pinout.md` - the full 40-pin table, the fixed orientation,
  and exactly which positions the two marker rules cover
- `assets/pico-component.js` - `bbPico()`, `pico.pin()`, `bbDrawPicos()`, and
  the vector drawing of the board itself; load after `breadboard-lib.js`
- `assets/examples/pico-button-led-breadboard.js` - working reference sim;
  start here
- `assets/main-template.html`, `assets/index-template.md`,
  `assets/metadata-template.json`
- `assets/top-views/*.png`, `scripts/generate_pico_top_views.py` - optional
  static images of the four boards; not used by the live sim (Step 6)
- `$BB_SKILL/SKILL.md`, `$BB_SKILL/references/breadboard-lib-api.md`,
  `$BB_SKILL/references/component-catalog.md` - everything this skill does not
  duplicate: board layout, the circuit solver, and every non-Pico component
