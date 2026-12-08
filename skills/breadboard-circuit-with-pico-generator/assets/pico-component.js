// pico-component.js — a Raspberry Pi Pico "part" for breadboard-lib.js sims.
//
// Load this AFTER breadboard-lib.js and BEFORE your sim's own script:
//   <script src="breadboard-lib.js"></script>
//   <script src="pico-component.js"></script>
//   <script src="my-sim.js"></script>
//
// The board is drawn entirely in p5 vector primitives - the same way every
// other breadboard-lib part (LED, resistor, button...) draws itself - so it
// needs no image file, no asset to copy next to the sim, and it is pixel-
// exact at any pitch by construction.
//
// Placement is fixed, on purpose: a Pico always goes at column 1, USB
// connector hanging off the left edge of the board. GP0 (pin 1) is always the
// leftmost pin on the bottom row; VBUS/VSYS/3V3 (its power pins) are always on
// the top row, because that is how the real board is silkscreened once you
// orient it USB-left - there is no "flip" that makes electrical sense, so this
// component does not offer one.
//
// Usage (in setup(), after bbReset()):
//   const pico = bbPico({variant: 'picow'});   // pico | picow | pico2 | pico2w
//   bbWire({a: pico.pin('3V3'), b: 'T+5'});
//   bbWire({a: pico.pin('GND')[0], b: 'B-5'});
//   bbLED({anode: pico.pin('GP15'), cathode: 'j21'});
//
// In draw(), after bbLayout() and bbDrawBoard()/bbDrawParts():
//   bbDrawPicos();

// ---- The real 40-pin footprint, identical on every Pico variant ------------
// Side A = pins 1-20 (GP0..GP15) - always the BOTTOM row (row 'f').
// Side B = pins 21-40 (GP16..VBUS) - always the TOP row (row 'e'), which is
// what puts the power pins (VBUS, VSYS, 3V3) on top. Both sides are read
// left-to-right starting at the USB end, so local position 1 on side B is
// pin 40, not pin 21 - pin 21 is the far end, read back toward the USB plug.
const PICO_PIN_TABLE = [
  null, // index 0 unused, so PICO_PIN_TABLE[1] is pin 1
  {name: 'GP0'}, {name: 'GP1'}, {name: 'GND', gnd: true}, {name: 'GP2'},
  {name: 'GP3'}, {name: 'GP4'}, {name: 'GP5'}, {name: 'GND', gnd: true},
  {name: 'GP6'}, {name: 'GP7'}, {name: 'GP8'}, {name: 'GP9'},
  {name: 'GND', gnd: true}, {name: 'GP10'}, {name: 'GP11'}, {name: 'GP12'},
  {name: 'GP13'}, {name: 'GND', gnd: true}, {name: 'GP14'}, {name: 'GP15'},
  // pin 21 starts here
  {name: 'GP16'}, {name: 'GP17'}, {name: 'GND', gnd: true}, {name: 'GP18'},
  {name: 'GP19'}, {name: 'GP20'}, {name: 'GP21'}, {name: 'GND', gnd: true},
  {name: 'GP22'}, {name: 'RUN'}, {name: 'GP26'}, {name: 'GP27'},
  {name: 'GND', gnd: true}, {name: 'GP28'}, {name: 'ADC_VREF'}, {name: '3V3', power: true},
  {name: '3V3_EN'}, {name: 'GND', gnd: true}, {name: 'VSYS', power: true}, {name: 'VBUS', power: true}
];

const PICO_ROW_A = 'f';   // pins 1-20 (GP0 side) - always the bottom row
const PICO_ROW_B = 'e';   // pins 21-40 (power side) - always the top row
const PICO_BODY_EDGE_ROW_A = 'h';   // the drawn body fully covers out to this row (bottom)
const PICO_BODY_EDGE_ROW_B = 'c';   // ...and out to this row (top) - matches the real board's
                                     // width in the reference photos, six rows total (c-h)
const PICO_MARK_ROW_A = 'i';   // GND markers for side A - the first row still free past the body
const PICO_MARK_ROW_B = 'b';   // GND + power markers for side B - same, first free row past the body
const PICO_COL0 = 1;           // pin 1 / pin 40 are always at column 1

const PICO_VARIANTS = {
  pico:   {label: 'Raspberry Pi Pico',    wireless: false},
  picow:  {label: 'Raspberry Pi Pico W',  wireless: true},
  pico2:  {label: 'Raspberry Pi Pico 2',  wireless: false},
  pico2w: {label: 'Raspberry Pi Pico 2 W', wireless: true}
};

const PICO_PARTS = [];

/**
 * bbPico({variant})
 *
 * variant one of 'pico', 'picow', 'pico2', 'pico2w' (default 'pico')
 *
 * There is deliberately nothing else to configure - see the header comment
 * for why placement is fixed.
 */
function bbPico(o) {
  o = o || {};
  const variant = o.variant || 'pico';
  const info = PICO_VARIANTS[variant];
  if (!info) console.error('bbPico: unknown variant "' + variant + '" - use pico, picow, pico2, or pico2w');

  const holeFor = (pinNumber) => {
    const side = pinNumber <= 20 ? 'A' : 'B';
    const localPos = side === 'A' ? pinNumber : (41 - pinNumber);
    const row = side === 'A' ? PICO_ROW_A : PICO_ROW_B;
    return row + (PICO_COL0 + localPos - 1);
  };

  const part = {
    label: o.label || variant,
    variant,
    info: info || PICO_VARIANTS.pico,

    /** pico.pin('GP15') -> 'f17'; pico.pin('GND') -> array of all 8 GND holes */
    pin(name) {
      if (name === 'GND') {
        return PICO_PIN_TABLE
          .map((e, i) => (e && e.gnd) ? holeFor(i) : null)
          .filter(Boolean);
      }
      for (let n = 1; n <= 40; n++) {
        if (PICO_PIN_TABLE[n].name === name) return holeFor(n);
      }
      console.error('bbPico.pin: no pin named "' + name + '" (try GP0-GP22, GP26-GP28, 3V3, VSYS, VBUS, RUN, GND)');
      return null;
    },

    draw(showMarkers) {
      drawPicoBoard(this);
      if (showMarkers !== false) drawPicoMarkers();
    }
  };

  PICO_PARTS.push(part);
  return part;
}

// ---- Drawing -----------------------------------------------------------
// Every measurement is a multiple of BB.pitch, so the board is pixel-exact
// at any zoom level and never needs to be kept in sync with a separate image.

function drawPicoBoard(part) {
  const p = BB.pitch;
  const leftX = bbColX(PICO_COL0) - p * 1.1;          // board's left edge
  const rightX = bbColX(PICO_COL0 + 19) + p * 1.1;    // board's right edge
  const cy = (bbRowY(PICO_ROW_A) + bbRowY(PICO_ROW_B)) / 2;
  // Edges sit exactly halfway between the last row the body covers and the
  // first free row past it (0.5 pitch unit beyond the edge row's own
  // center), so the real board's width-to-height ratio shows up as a taller
  // body, not just a few covered holes - see references/pico-pinout.md.
  const topY = bbRowY(PICO_BODY_EDGE_ROW_B) - p * 0.5;
  const botY = bbRowY(PICO_BODY_EDGE_ROW_A) + p * 0.5;
  const wireless = part.info.wireless;

  push();
  rectMode(CORNER);
  ellipseMode(CENTER);

  // Body
  stroke(0, 88, 56);
  strokeWeight(max(1, p * 0.05));
  fill(0, 110, 70);
  rect(leftX, topY, rightX - leftX, botY - topY, p * 0.3);

  // Mounting holes, inset from the corners
  const holeR = p * 0.22;
  noStroke();
  [leftX + p * 0.78, rightX - p * 0.78].forEach(hx => {
    [topY + p * 0.6, botY - p * 0.6].forEach(hy => {
      fill(175, 138, 84);
      circle(hx, hy, holeR * 2);
      fill(0, 110, 70);
      circle(hx, hy, holeR * 1.1);
    });
  });

  // Pin pads, both rows, columns 1-20 - castellated half-holes, half on the
  // board and half off it, exactly like the real part.
  const padW = p * 0.62, padH = p * 0.4;
  noStroke();
  for (let col = PICO_COL0; col < PICO_COL0 + 20; col++) {
    [PICO_ROW_A, PICO_ROW_B].forEach(row => {
      const y = bbRowY(row);
      const edgeIn = row === PICO_ROW_A ? -1 : 1; // which way is "into the board"
      fill(214, 176, 118);
      rect(bbColX(col) - padW / 2, y - padH / 2 + edgeIn * padH * 0.1, padW, padH, p * 0.08);
      fill(175, 138, 84);
      rect(bbColX(col) - padW / 2, y - p * 0.02, padW, p * 0.04);
    });
  }

  // USB connector, protruding off the left edge, centered vertically
  const usbW = p * 1.3, usbH = p * 2.3;
  const usbRight = leftX + p * 0.2;
  stroke(140, 143, 146); strokeWeight(max(1, p * 0.05));
  fill(196, 199, 202);
  rect(usbRight - usbW, cy - usbH / 2, usbW, usbH, p * 0.15);
  noStroke(); fill(70, 72, 74);
  rect(usbRight - usbW + p * 0.22, cy - usbH / 2 + p * 0.38, usbW - p * 0.42, usbH - p * 0.76, p * 0.08);
  bbDrawLabel('USB', leftX - usbW * 0.4, topY - p * 0.35);

  // BOOTSEL button + LED, near the USB end
  const bx = leftX + p * 1.7, bootselY = cy - p * 0.5;
  stroke(120); strokeWeight(max(1, p * 0.04));
  fill(235);
  const bootselS = p * 1.0;
  rect(bx - bootselS / 2, bootselY - bootselS / 2, bootselS, bootselS, p * 0.1);
  noStroke(); fill(255);
  bbDrawLabel('BOOTSEL', bx, bootselY + bootselS * 0.75);
  const ledY = cy + p * 0.6;
  noStroke(); fill(230, 60, 40);
  circle(bx, ledY, p * 0.26);
  bbDrawLabel('LED', bx, ledY + p * 0.35);

  // Main chip (RP2040 / RP2350) - placed left-of-center so a wireless module
  // and the debug header both fit to its right, the same left-to-right order
  // as the real board: USB/BOOTSEL, chip, debug header, module, logo.
  const chipW = p * 2.1;
  const chipCx = wireless ? leftX + p * 4.7 : (leftX + rightX) / 2;
  noStroke(); fill(30, 30, 32);
  rect(chipCx - chipW / 2, cy - chipW / 2, chipW, chipW);
  fill(90, 90, 92);
  circle(chipCx - chipW / 2 + p * 0.18, cy - chipW / 2 + p * 0.18, p * 0.16);

  // Crystal, just below the chip
  fill(150, 150, 155);
  stroke(90); strokeWeight(max(1, p * 0.03));
  rect(chipCx - p * 0.5, cy + chipW / 2 + p * 0.2, p * 1.0, p * 0.55, p * 0.08);

  // Debug header (3 pins), immediately right of the chip, biased toward the
  // top row - matches where it sits on the real board.
  const dbgX = chipCx + chipW / 2 + p * 0.7;
  noStroke();
  [-0.9, -0.5, -0.1].forEach(dy => {
    fill(214, 176, 118);
    circle(dbgX, cy + dy * p, p * 0.3);
    fill(175, 138, 84);
    circle(dbgX, cy + dy * p, p * 0.16);
  });
  bbDrawLabel('DEBUG', dbgX, cy - p * 1.3);

  // Wireless module (Pico W / Pico 2 W): metal shield can, a prominent block
  // further right, with room left for the logo and mounting holes past it.
  if (wireless) {
    const modW = p * 3.8;
    const modCx = leftX + p * 11.5;
    stroke(140, 143, 146); strokeWeight(max(1, p * 0.05));
    fill(196, 199, 202);
    rect(modCx - modW / 2, cy - modW / 2, modW, modW, p * 0.1);
  }

  // Raspberry logo (stylised) + silkscreen title
  noStroke(); fill(255);
  raspberryLogo(rightX - p * 3.8, cy, p * 0.64);
  bbDrawLabel(part.info.label, (leftX + rightX) / 2, botY - p * 0.5);

  pop();
}

function raspberryLogo(cx, cy, r) {
  const offsets = [
    [0, -r], [-r * 0.55, -r * 0.55], [r * 0.55, -r * 0.55],
    [-r * 0.85, 0], [r * 0.85, 0], [-r * 0.5, r * 0.55],
    [r * 0.5, r * 0.55], [0, r * 0.9]
  ];
  const rad = r * 0.4;
  offsets.forEach(([ox, oy]) => circle(cx + ox, cy + oy, rad * 2));
}

/**
 * The GND (dark grey) and power (red) marker dots, placed in the row just
 * outside the Pico's own body - the real board is physically wider than its
 * two pin rows, so it covers three extra rows of holes on each side (see
 * PICO_BODY_EDGE_ROW_A/B); the marker row is the next one out from there, the
 * first free hole a dab of tape or a short jumper could actually reach on a
 * real breadboard. Side A's marker row only ever gets GND dots; side B's
 * marker row - the "top row" - is the only place a red power dot ever
 * appears.
 */
function drawPicoMarkers() {
  const p = BB.pitch;
  const r = max(3, p * 0.22);

  push();
  noStroke();
  for (let n = 1; n <= 40; n++) {
    const e = PICO_PIN_TABLE[n];
    if (!e.gnd && !e.power) continue;
    const side = n <= 20 ? 'A' : 'B';
    const localPos = side === 'A' ? n : (41 - n);
    const col = PICO_COL0 + localPos - 1;
    const row = side === 'A' ? PICO_MARK_ROW_A : PICO_MARK_ROW_B;
    fill(e.gnd ? '#3a3a3a' : '#d32f2f');
    circle(bbColX(col), bbRowY(row), r * 2);
  }
  pop();
}

/** Draw every bbPico() placed so far. Call once per frame, after bbDrawParts(). */
function bbDrawPicos(showMarkers) {
  PICO_PARTS.forEach(part => part.draw(showMarkers));
}

/** Clear placed Picos - call from the same place you call bbReset(). */
function bbResetPicos() {
  PICO_PARTS.length = 0;
}
