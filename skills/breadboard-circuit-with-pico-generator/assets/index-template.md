---
title: $MICROSIM_TITLE
description: $ONE_SENTENCE_DESCRIPTION
image: /sims/$MICROSIM_NAME/$MICROSIM_NAME.png
og:image: /sims/$MICROSIM_NAME/$MICROSIM_NAME.png
twitter:image: /sims/$MICROSIM_NAME/$MICROSIM_NAME.png
social:
   cards: false
---
# $MICROSIM_TITLE

<iframe src="main.html" height="$IFRAME_HEIGHTpx" scrolling="no"></iframe>

[Run the $MICROSIM_TITLE MicroSim Fullscreen](./main.html){ .md-button .md-button--primary }

You can include this MicroSim on your own website with this `iframe`:

```html
<iframe src="https://dmccreary.github.io/learning-micropython/sims/$MICROSIM_NAME/main.html" height="$IFRAME_HEIGHTpx" scrolling="no"></iframe>
```

## About this MicroSim

$DESCRIPTION_PARAGRAPH

## The Board

$BOARD_VARIANT mounted on a full-size breadboard, USB connector on the left,
spanning the center gutter. Pin 1 (GP0) is at column $PIN1_COLUMN.

| Pico pin | Breadboard hole | Wired to |
|----------|-----------------|----------|
| $PIN_NAME | $PIN_HOLE | $WIRED_TO |

$WHY_THESE_PINS

## How to Use It

1. $STEP_ONE
2. $STEP_TWO
3. $STEP_THREE

## What the Markers Mean

The dark grey dots mark the board's eight GND pins; the red dots mark its
three power pins (VBUS, VSYS, 3V3 OUT) - see
[the pinout reference](https://github.com/dmccreary/learning-micropython/blob/main/skills/breadboard-circuit-with-pico-generator/references/pico-pinout.md)
for the full 40-pin table.

## Lesson Plan

### Grade Level, Subject and Topic

$GRADE_LEVEL. $SUBJECT. $TOPIC.

### Learning Objective

Students will be able to $BLOOM_VERB $CONCEPT by $INTERACTION.

### Activities

#### Find the pin

$FIND_PIN_ACTIVITY

#### Predict, then test

$PREDICT_ACTIVITY

### Assessment

$ASSESSMENT_QUESTIONS

## Model Limitations

This diagram shows wiring, not circuit behavior - it does not simulate what
the Pico's firmware does on any pin. Pair it with
`breadboard-sim-generator` (in the Beginning Electronics repo) for a sim
whose LEDs, buttons, and meters actually solve the circuit.

## References

$REFERENCES
