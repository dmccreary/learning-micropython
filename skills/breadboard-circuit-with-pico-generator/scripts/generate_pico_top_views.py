#!/usr/bin/env python3
"""Generate true top-down (orthographic) illustrations of the Pico family.

Official product photography (docs/img/raspberry-pi-pico.png, pico-w.png) is
shot at an angle, which makes it useless for lining pins up with breadboard
holes. These images are drawn from directly above instead, at a fixed pitch
(PX_PER_PIN), so a sim can scale the whole image by whatever the current
board's hole pitch is and every pin lands exactly on a breadboard column.

Orientation: landscape, USB connector on the left edge, 20 castellated pads
along the top edge and 20 along the bottom edge - the same orientation used
throughout this skill and in breadboard-circuit-with-pico-generator/SKILL.md.
Run directly: `python3 generate_pico_top_views.py` (needs Pillow).
"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "top-views")

PX_PER_PIN = 90          # one breadboard column, at the resolution we render
PIN_COUNT = 20
MARGIN_PINS = 1.1        # empty board edge before pin 1 / after pin 20, in pin-pitches

BOARD_W = int((PIN_COUNT - 1 + 2 * MARGIN_PINS) * PX_PER_PIN)   # ~2016px
BOARD_H = int(BOARD_W * (21.0 / 51.0))                          # real Pico aspect ratio
PAD_W, PAD_H = 56, 34
CANVAS_PAD = 140   # room for the USB connector overhang + antialiasing
W = BOARD_W + CANVAS_PAD * 2
H = BOARD_H + CANVAS_PAD * 2

GREEN = (0, 110, 70, 255)
GREEN_DARK = (0, 88, 56, 255)
GOLD = (214, 176, 118, 255)
GOLD_DARK = (175, 138, 84, 255)
SILVER = (196, 199, 202, 255)
SILVER_DARK = (140, 143, 146, 255)
WHITE = (255, 255, 255, 255)
BLACK_CHIP = (30, 30, 32, 255)
CRYSTAL = (150, 150, 155, 255)


def pin_x(local_pos):
    """local_pos: 1..20 from the USB (left) end, returns the pad's center x."""
    return CANVAS_PAD + int((MARGIN_PINS + (local_pos - 1)) * PX_PER_PIN)


def rounded(draw, box, radius, fill):
    draw.rounded_rectangle(box, radius=radius, fill=fill)


def draw_pico(variant, title, has_wireless):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    board_top = CANVAS_PAD
    board_bottom = CANVAS_PAD + BOARD_H
    board_left = CANVAS_PAD
    board_right = CANVAS_PAD + BOARD_W
    mid_y = (board_top + board_bottom) // 2

    # ---- Board body -------------------------------------------------------
    rounded(d, [board_left, board_top, board_right, board_bottom], 28, GREEN)
    d.rounded_rectangle([board_left, board_top, board_right, board_bottom],
                         radius=28, outline=GREEN_DARK, width=4)

    # Four mounting holes, inset from the corners (cosmetic, matches real board)
    hole_r = 22
    for hx in (board_left + 70, board_right - 70):
        for hy in (board_top + 55, board_bottom - 55):
            d.ellipse([hx - hole_r, hy - hole_r, hx + hole_r, hy + hole_r],
                      fill=GOLD_DARK, outline=(40, 40, 40, 255), width=3)
            d.ellipse([hx - hole_r + 10, hy - hole_r + 10, hx + hole_r - 10, hy + hole_r - 10],
                      fill=(0, 0, 0, 0), outline=(40, 40, 40, 255), width=2)

    # ---- USB connector, protruding from the left edge ----------------------
    usb_w, usb_h = 120, 210
    usb_box = [board_left - usb_w + 18, mid_y - usb_h // 2,
               board_left + 18, mid_y + usb_h // 2]
    rounded(d, usb_box, 14, SILVER)
    d.rounded_rectangle(usb_box, radius=14, outline=SILVER_DARK, width=4)
    inner = [usb_box[0] + 22, usb_box[1] + 34, usb_box[2] - 10, usb_box[3] - 34]
    rounded(d, inner, 8, (70, 72, 74, 255))
    d.text((board_left - usb_w / 2, board_top - 34), "USB", fill=(70, 70, 70, 255),
           anchor="mm", font=_font(26))

    # ---- Pin pads, top (side B: pins 40..21, left-to-right) and bottom
    # (side A: pins 1..20, left-to-right) -----------------------------------
    for local_pos in range(1, PIN_COUNT + 1):
        x = pin_x(local_pos)
        _pad(d, x, board_top, PAD_W, PAD_H, down=False)
        _pad(d, x, board_bottom, PAD_W, PAD_H, down=True)

    # ---- BOOTSEL + LED, near the USB end ------------------------------
    bootsel_cx, bootsel_cy = board_left + 150, mid_y - 40
    d.rounded_rectangle([bootsel_cx - 46, bootsel_cy - 46, bootsel_cx + 46, bootsel_cy + 46],
                         radius=10, fill=(235, 235, 235, 255), outline=(120, 120, 120, 255), width=3)
    d.text((bootsel_cx, bootsel_cy + 68), "BOOTSEL", fill=WHITE, anchor="mm", font=_font(20))
    led_cx, led_cy = board_left + 150, mid_y + 55
    d.ellipse([led_cx - 12, led_cy - 12, led_cx + 12, led_cy + 12], fill=(230, 60, 40, 255))
    d.text((led_cx, led_cy + 28), "LED", fill=WHITE, anchor="mm", font=_font(18))

    # ---- Debug header (3 pins), near the far (right) end -------------------
    dbg_cx = board_right - 160
    for i, dy in enumerate((-40, 0, 40)):
        d.ellipse([dbg_cx - 14, mid_y + dy - 14, dbg_cx + 14, mid_y + dy + 14],
                  fill=GOLD, outline=GOLD_DARK, width=3)
    d.text((dbg_cx, mid_y - 80), "DEBUG", fill=WHITE, anchor="mm", font=_font(20))

    # ---- Main chip (RP2040 / RP2350) ---------------------------------------
    chip_w = 190
    chip_cx = board_left + 420 if has_wireless else (board_left + board_right) // 2
    d.rectangle([chip_cx - chip_w / 2, mid_y - chip_w / 2,
                 chip_cx + chip_w / 2, mid_y + chip_w / 2], fill=BLACK_CHIP)
    d.ellipse([chip_cx - chip_w / 2 + 14, mid_y - chip_w / 2 + 14,
               chip_cx - chip_w / 2 + 30, mid_y - chip_w / 2 + 30], fill=(90, 90, 92, 255))

    # Crystal oscillator, just below the chip
    d.rounded_rectangle([chip_cx - 46, mid_y + chip_w / 2 + 18, chip_cx + 46, mid_y + chip_w / 2 + 70],
                         radius=6, fill=CRYSTAL, outline=(90, 90, 92, 255), width=3)

    # ---- Wireless module (Pico W / Pico 2 W): metal shield can -------------
    if has_wireless:
        mod_w, mod_h = 230, 230
        mod_cx = chip_cx + chip_w / 2 + 70 + mod_w / 2
        mod_box = [mod_cx - mod_w / 2, mid_y - mod_h / 2, mod_cx + mod_w / 2, mid_y + mod_h / 2]
        rounded(d, mod_box, 10, SILVER)
        d.rounded_rectangle(mod_box, radius=10, outline=SILVER_DARK, width=4)

    # ---- Raspberry logo (stylised) + silkscreen title ----------------------
    logo_cx = board_right - 340
    _raspberry(d, logo_cx, mid_y, 58)
    d.text(((board_left + board_right) // 2, board_bottom - 46), title,
           fill=WHITE, anchor="mm", font=_font(34))

    out_path = os.path.join(OUT_DIR, f"{variant}.png")
    os.makedirs(OUT_DIR, exist_ok=True)
    img.save(out_path)
    print(f"wrote {out_path}  ({img.width}x{img.height}, pin pitch {PX_PER_PIN}px)")


def _pad(d, x, edge_y, w, h, down):
    """One castellated half-hole pad, half on the board and half off it."""
    if down:
        box = [x - w / 2, edge_y - h / 2, x + w / 2, edge_y + h / 2 - 2]
    else:
        box = [x - w / 2, edge_y - h / 2 + 2, x + w / 2, edge_y + h / 2]
    d.rounded_rectangle(box, radius=8, fill=GOLD, outline=GOLD_DARK, width=3)


def _raspberry(d, cx, cy, r):
    """A loose cluster of circles standing in for the Raspberry Pi logo."""
    offsets = [(0, -r), (-r * 0.55, -r * 0.55), (r * 0.55, -r * 0.55),
               (-r * 0.85, 0), (r * 0.85, 0), (-r * 0.5, r * 0.55),
               (r * 0.5, r * 0.55), (0, r * 0.9)]
    rad = r * 0.4
    for ox, oy in offsets:
        d.ellipse([cx + ox - rad, cy + oy - rad, cx + ox + rad, cy + oy + rad],
                  fill=WHITE)


_FONT_CACHE = {}


def _font(size):
    if size not in _FONT_CACHE:
        for candidate in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                           "/System/Library/Fonts/Helvetica.ttc"):
            if os.path.exists(candidate):
                try:
                    _FONT_CACHE[size] = ImageFont.truetype(candidate, size)
                    break
                except Exception:
                    continue
        else:
            _FONT_CACHE[size] = ImageFont.load_default()
    return _FONT_CACHE[size]


if __name__ == "__main__":
    draw_pico("pico", "Raspberry Pi Pico", has_wireless=False)
    draw_pico("pico-w", "Raspberry Pi Pico W", has_wireless=True)
    draw_pico("pico-2", "Raspberry Pi Pico 2", has_wireless=False)
    draw_pico("pico-2-w", "Raspberry Pi Pico 2 W", has_wireless=True)
