# Pico Pinout Reference

Every board in the Pico family (Pico, Pico W, Pico 2, Pico 2 W) uses the
**same physical 40-pin footprint and the same pin assignments** - Raspberry Pi
kept them pin-compatible on purpose. One pinout table, and one marker rule,
covers all four variants.

This is the ground truth `pico-component.js` is built from. Read it before
changing `PICO_PIN_TABLE` or the marker logic in `drawPicoMarkers()`.

## Orientation convention

This skill always draws the Pico **landscape, USB connector on the left, at
column 1**, spanning the breadboard's center gutter the way a wide DIP chip
would - pins in row `f` on one side of the gutter, row `e` on the other, same
20 columns on both. That is also how it is mounted in practice (a Pico is too
long to put its short edge across the gutter on anything but a very wide
board) - confirmed against a real Pico W on a breadboard: USB left, 20 pads a
side, pin 1 at the near corner.

Placement is **fixed, not a parameter** - `bbPico()` takes only `variant`:

- **Side A = pins 1-20** (GP0's side) is always **row `f`** - the bottom row
  of the two the Pico spans.
- **Side B = pins 21-40** (the power side - VBUS, VSYS, 3V3) is always
  **row `e`** - the top row.

There is no `at`, `row`, or `flip` option, because there is no electrically
different way to orient a USB-left Pico - rotating it 180° would put the USB
plug on the right instead, which this skill does not draw.

Both sides are numbered **left to right starting at the USB end** - so pin 1
(GP0) is the leftmost hole on side A (row `f`, column 1), but pin 40 (VBUS) is
the leftmost hole on side B (row `e`, column 1 too), because pin 21 is the far
end of that side and the numbering runs back toward the USB connector.
`pico-component.js` calls this per-side, left-to-right index the pin's
**local position** (1-20); it is what both marker rules below are written in
terms of, precisely because it reads the same way regardless of which
physical pin number ends up under it.

The real Pico board is physically wider than its two pin rows (`e`/`f`) -
confirmed against both reference photos, where the green PCB visibly covers
rows `c` through `h` completely (three rows of plain board - no pins - on
each side of the two pin rows), leaving only rows `b` and `i` as the first
free holes. This skill draws the body to the same scale, both in row count
and in width-to-height ratio: it spans **six rows total**, `c` through `h`.
Rows `b` and `i` are the first free holes outside the body on each side,
which is where the marker dots in the next section go.

## The 40-pin table

| Local pos (from USB) | Side A (pin #) | Function | Side B (pin #) | Function |
|---|---|---|---|---|
| 1  | 1  | GP0  | 40 | VBUS (power) |
| 2  | 2  | GP1  | 39 | VSYS (power) |
| 3  | 3  | **GND** | 38 | **GND** |
| 4  | 4  | GP2  | 37 | 3V3_EN |
| 5  | 5  | GP3  | 36 | 3V3(OUT) (power) |
| 6  | 6  | GP4  | 35 | ADC_VREF |
| 7  | 7  | GP5  | 34 | GP28 / ADC2 |
| 8  | 8  | **GND** | 33 | **GND** |
| 9  | 9  | GP6  | 32 | GP27 / ADC1 |
| 10 | 10 | GP7  | 31 | GP26 / ADC0 |
| 11 | 11 | GP8  | 30 | RUN |
| 12 | 12 | GP9  | 29 | GP22 |
| 13 | 13 | **GND** | 28 | **GND** |
| 14 | 14 | GP10 | 27 | GP21 |
| 15 | 15 | GP11 | 26 | GP20 |
| 16 | 16 | GP12 | 25 | GP19 |
| 17 | 17 | GP13 | 24 | GP18 |
| 18 | 18 | **GND** | 23 | **GND** |
| 19 | 19 | GP14 | 22 | GP17 |
| 20 | 20 | GP15 | 21 | GP16 |

Source: the official Raspberry Pi Pico datasheet pinout, which is identical
for Pico W, and which Pico 2 / Pico 2 W preserve for backward compatibility.

## The two marker rules

These are the enhancements this skill adds on top of a plain breadboard
drawing - small colored dots placed in the breadboard row **just outside the
Pico's own body** (row `b` above, row `i` below - see "Orientation
convention" above for why it's three rows out from the pin row, not one), in
the same column as the pin they flag. That is also how a real lab bench
flags these rows - a dab of tape or a short jumper in the first free row past
the part, at the column that matters.

1. **GND marker (dark grey), both sides.** Local position **3, 8, 13 or 18**
   - i.e. every 5th position starting at 3 - is always GND, on side A *and*
   side B. Eight pins total, the same eight on every variant.

2. **Power marker (red), side B / row `e` / the top row only.** Local
   position **1, 2, or 5** on side B is VBUS, VSYS, or 3V3(OUT) - the board's
   actual power rails. Side A's positions 1, 2 and 5 are ordinary GPIO (GP0,
   GP1, GP3) and get no marker - so the red dots never appear on the bottom
   row. Side B's position 4 (3V3_EN, a control/enable pin, not a supply rail)
   and position 3 (GND, already covered by rule 1) are likewise not marked red.

`drawPicoMarkers()` in `pico-component.js` applies both rules from the single
`PICO_PIN_TABLE`, so a sim author never has to hand-list these columns - they
fall out of `bbPico()` automatically.

## Variant differences this skill draws

| Variant | `variant` value | Visual difference from plain Pico |
|---|---|---|
| Pico | `pico` | none - the baseline |
| Pico W | `picow` | adds the wireless module (metal shield) silkscreen |
| Pico 2 | `pico2` | label only - same footprint and pinout |
| Pico 2 W | `pico2w` | wireless module, label only |

Pico 2 / Pico 2 W swap the RP2040 for the RP2350, but no pin moves, so the
pinout table and both marker rules are unchanged.
