// Pico Button and LED Wiring - Breadboard MicroSim
// CANVAS_HEIGHT: 560
//
// Shows a Raspberry Pi Pico mounted on a full-size breadboard: a power LED
// wired straight to 3V3/GND (always on, whenever the board has power), and a
// push button wired from GP14 to GND for a student's own MicroPython program
// to read. This is a WIRING diagram, not a simulation of the running
// program - the button's logic lives in the student's code, not here, so
// bbSolve() only needs to light the power LED.

let containerWidth;
let canvasWidth = 900;
let drawHeight = 480;
let controlHeight = 80;
let canvasHeight = drawHeight + controlHeight;
let containerHeight = canvasHeight;
let margin = 20;
let boardTop = 48;
let readoutHeight = 40;

let boardSelect;
let pico;

const VARIANT_BY_LABEL = {
  'Pico':      'pico',
  'Pico W':    'picow',
  'Pico 2':    'pico2',
  'Pico 2 W':  'pico2w'
};

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(containerWidth, containerHeight);
  canvas.parent(document.querySelector('main'));

  boardSelect = createSelect();
  Object.keys(VARIANT_BY_LABEL).forEach(label => boardSelect.option(label));
  boardSelect.selected('Pico');
  boardSelect.changed(buildCircuit);

  bbLayout(margin, boardTop, 400, 300, 30);
  buildCircuit();

  describe('A Raspberry Pi Pico mounted on a full-size breadboard, USB on the ' +
    'left. A power LED is wired to 3V3 and GND so it lights whenever the board ' +
    'has power. A push button runs from GP14 to GND for a MicroPython program ' +
    'to read. Dark grey dots mark the board\'s eight GND pins; red dots mark ' +
    'its three power pins.', LABEL);
}

function buildCircuit() {
  bbReset();
  bbResetPicos();

  pico = bbPico({variant: VARIANT_BY_LABEL[boardSelect.value()]});
  // Placement is fixed: GP0 is always column 1, bottom row; the power pins
  // (3V3, VSYS, VBUS) are always the top row. Nothing to pass for position.

  // Power rails, fed from the Pico's own 3V3 and GND pins - no separate
  // battery part needed, since these two holes already carry 3.3V and 0V
  // whenever the board is powered over USB.
  bbWire({a: pico.pin('3V3'), b: 'T+5'});
  bbWire({a: pico.pin('GND')[0], b: 'B-3'});
  bbBattery({pos: 'T+5', neg: 'B-3', volts: 3.3, label: 'PICO 3V3'});

  // Power-indicator LED, straight off the rail it announces. Row `a` sits
  // above the Pico's own body (which now covers rows c-h - see
  // references/pico-pinout.md) so the LED and resistor draw on plain board,
  // not underneath the Pico's green silkscreen.
  bbWire({a: 'T+8', b: 'a8'});
  bbResistor({a: 'a8', b: 'a10', ohms: 1000, label: 'R1'});
  bbLED({anode: 'a10', cathode: 'a12', color: 'green', label: 'D1'});   // power indicator
  bbWire({a: 'a12', b: 'B-12'});

  // Push button from GP14 to GND - the student's MicroPython program reads
  // this pin as an input with a pull-up; nothing here simulates that logic.
  // A button straddles the gutter over 3 columns, so it has to sit past the
  // Pico's own footprint (columns 1-20) rather than under it. GP14 sits at
  // physical pin 19 (not column 14 - the GPIO number and the pin number only
  // match by coincidence for some pins), so the column comes from
  // pico.pin('GP14') rather than being hand-counted. The tap itself is row
  // `i`, not row `f`: row f is the Pico's own pin row (already occupied, and
  // now covered further by the board body out through row h - see
  // references/pico-pinout.md), and rows f-j at one column are a single net,
  // so row i - the first free row past the board on that side - reaches the
  // same net GP14 sits on. Never wire directly to a button's own leg hole
  // (e22, f24) either - tap one row further out instead (d22, g24), exactly
  // as the netlist pattern in this skill's SKILL.md does (wire to 'd1',
  // continue from 'j3', never 'e1'/'f3').
  bbButton({at: 'e22', label: 'SW1', key: '1'});   // covers columns 22-24; diagonal pair e22<->f24
  const gp14Col = pico.pin('GP14').slice(1);
  bbWire({a: 'i' + gp14Col, b: 'd22'});
  bbWire({a: 'g24', b: pico.pin('GND')[3]});

  describe('', LABEL);
}

function draw() {
  updateCanvasSize();
  fill('aliceblue'); stroke('silver'); strokeWeight(1);
  rect(0, 0, canvasWidth, drawHeight);
  fill('white'); noStroke();
  rect(0, drawHeight, canvasWidth, controlHeight);

  push();
  noStroke(); fill('black');
  textAlign(CENTER, TOP);
  textSize(canvasWidth < 560 ? 18 : 22);
  text('Pico Button and LED Wiring', canvasWidth / 2, 10);
  pop();

  bbLayout(margin, boardTop, canvasWidth - margin * 2, drawHeight - boardTop - readoutHeight, 30);
  bbSolve(true);
  bbDrawBoard();
  bbDrawParts();
  bbDrawPicos();

  push();
  noStroke(); fill('dimgray');
  textAlign(LEFT, CENTER);
  textSize(13);
  text('D1 current: ' + bbCurrent('D1').toFixed(1) + ' mA    (SW1 is read by your own MicroPython code, not by this diagram)',
       margin, drawHeight - readoutHeight / 2);
  pop();

  boardSelect.position(margin + 50, drawHeight + 20);
  push();
  noStroke(); fill('black');
  textAlign(LEFT, CENTER);
  text('Board:', margin, drawHeight + 30);
  pop();

  cursor(bbHovering() ? HAND : ARROW);
}

function mousePressed()  { bbMousePressed(); }
function mouseReleased() { bbReleaseAll(); }
function keyPressed()    { bbKeyPressed(); }
function keyReleased()   { bbKeyReleased(); }

function windowResized() {
  updateCanvasSize();
  resizeCanvas(containerWidth, containerHeight);
}

function updateCanvasSize() {
  const container = document.querySelector('main').getBoundingClientRect();
  containerWidth = Math.floor(container.width);
  canvasWidth = containerWidth;
}
