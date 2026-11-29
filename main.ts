// THE WORLD TODAY - Saturday 28 November 2026
// Procedural newspaper front page: software canvas + hand-written 5x7
// bitmap font + minimal PNG encoder. Node standard library only.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---- pixel canvas -------------------------------------------------------
type RGB = [number, number, number];
const px = new Uint8Array(W * H * 3);

const PAPER: RGB = [244, 239, 228];
const INK: RGB = [22, 20, 18];
const RED: RGB = [164, 32, 28];
const BLUE: RGB = [28, 62, 120];
const GREEN: RGB = [30, 96, 62];
const GOLD: RGB = [176, 124, 20];
const GREY: RGB = [84, 80, 74];
const WHITE: RGB = [250, 248, 242];

function fillAll(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2];
  }
}
function setPix(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) setPix(xx, yy, c);
}
function hline(x: number, y: number, w: number, c: RGB, t: number): void {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, c: RGB, t: number): void {
  rect(x, y, t, h, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t: number): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const x = Math.round(x0 + ((x1 - x0) * s) / steps);
    const y = Math.round(y0 + ((y1 - y0) * s) / steps);
    rect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, c);
  }
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) setPix(x, y, c);
}
function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
    const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
    const g = 1 - a - b;
    if (a >= 0 && b >= 0 && g >= 0) setPix(x, y, c);
  }
}

// ---- 5x7 bitmap font (rows are 5-bit masks, bit 4 = leftmost) -----------
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x15, 0x0a],
  X: [0x11, 0x0a, 0x04, 0x04, 0x04, 0x0a, 0x11],
  Y: [0x11, 0x0a, 0x04, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1e, 0x01, 0x01, 0x0e, 0x01, 0x01, 0x1e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "-": [0, 0, 0, 0x1f, 0, 0, 0],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  "+": [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "%": [0x18, 0x19, 0x02, 0x04, 0x08, 0x13, 0x03],
};

function drawChar(ch: string, x: number, y: number, scale: number, c: RGB, bold: boolean): void {
  const glyph = FONT[ch] ?? FONT["?"];
  for (let row = 0; row < 7; row++) {
    const bits = glyph[row];
    for (let col = 0; col < 5; col++) {
      if (bits & (1 << (4 - col))) {
        rect(x + col * scale, y + row * scale, scale, scale, c);
        if (bold) rect(x + col * scale + 1, y + row * scale, scale, scale, c);
      }
    }
  }
}
function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale;
}
function drawText(text: string, x: number, y: number, scale: number, c: RGB, bold: boolean): void {
  let cx = x;
  for (const ch of text.toUpperCase()) {
    drawChar(ch, cx, y, scale, c, bold);
    cx += 6 * scale;
  }
}
function drawCentered(text: string, y: number, scale: number, c: RGB, bold: boolean): void {
  drawText(text, Math.round((W - textWidth(text, scale)) / 2), y, scale, c, bold);
}
function wrap(text: string, scale: number, maxWidth: number): string[] {
  const maxChars = Math.max(1, Math.floor(maxWidth / (6 * scale)));
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if ((cur + " " + w).length <= maxChars) cur = cur + " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}
function drawWrapped(text: string, x: number, y: number, scale: number, maxWidth: number, c: RGB, bold: boolean, lineGap: number): number {
  const lines = wrap(text, scale, maxWidth);
  let yy = y;
  for (const ln of lines) { drawText(ln, x, yy, scale, c, bold); yy += 7 * scale + lineGap; }
  return yy;
}

// ---- scene drawing ------------------------------------------------------
function storyCell(x: number, y: number, w: number, h: number, accent: RGB,
  kicker: string, headline: string, body: string): void {
  rect(x, y, w, h, WHITE);
  rect(x, y, w, 6, accent);
  vline(x, y, h, GREY, 2); vline(x + w - 2, y, h, GREY, 2);
  hline(x, y + h - 2, w, GREY, 2);
  drawText(kicker, x + 16, y + 16, 2, accent, true);
  const afterHead = drawWrapped(headline, x + 16, y + 42, 2, w - 32, INK, true, 6);
  drawWrapped(body, x + 16, afterHead + 4, 1, w - 32, GREY, true, 4);
}

function drawLeadArt(x: number, y: number): void {
  // mountains
  triangle(x, y + 150, x + 90, y + 60, x + 180, y + 150, GREY);
  triangle(x + 120, y + 150, x + 220, y + 40, x + 320, y + 150, INK);
  // school building
  rect(x + 60, y + 110, 150, 90, GOLD);
  triangle(x + 45, y + 110, x + 135, y + 70, x + 225, y + 110, RED);
  rect(x + 120, y + 155, 30, 45, INK);
  rect(x + 78, y + 128, 24, 24, WHITE);
  rect(x + 168, y + 128, 24, 24, WHITE);
  // flag pole
  vline(x + 135, y + 30, 42, INK, 3);
  rect(x + 138, y + 30, 30, 18, GREEN);
  // explosion burst beside the school
  const cx = x + 268, cy = y + 96;
  circle(cx, cy, 16, RED);
  circle(cx, cy, 9, GOLD);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    line(cx, cy, cx + Math.round(Math.cos(a) * 34), cy + Math.round(Math.sin(a) * 34), RED, 4);
  }
  // depot crates
  rect(x + 238, y + 168, 34, 32, INK);
  rect(x + 276, y + 168, 34, 32, GREY);
  rect(x + 257, y + 140, 34, 28, GREY);
  hline(x, y + 186, 330, INK, 3);
}

function drawPage(): void {
  fillAll(PAPER);
  // masthead
  rect(0, 0, W, 148, INK);
  drawCentered("THE WORLD TODAY", 26, 8, WHITE, true);
  drawCentered("ONE IMAGE - THE WHOLE DAY IN SIX STORIES", 102, 2, GOLD, true);
  // date strip
  rect(0, 148, W, 44, RED);
  // masthead globes: wireframe circles in both top corners
  for (const gxC of [74, 950]) {
    const gyC = 74, gr = 46;
    for (let a = 0; a < 360; a += 3) {
      const rad = (a * Math.PI) / 180;
      setPix(gxC + Math.round(Math.cos(rad) * gr), gyC + Math.round(Math.sin(rad) * gr), GOLD);
      setPix(gxC + Math.round(Math.cos(rad) * gr * 0.45), gyC + Math.round(Math.sin(rad) * gr), GOLD);
      setPix(gxC + Math.round(Math.cos(rad) * gr), gyC + Math.round(Math.sin(rad) * gr * 0.45), GOLD);
    }
    hline(gxC - gr, gyC, gr * 2, GOLD, 1);
    vline(gxC, gyC - gr, gr * 2, GOLD, 1);
  }
  drawCentered("SATURDAY 28 NOVEMBER 2026", 160, 3, WHITE, true);
  drawText("VOL. 1 - NO. 28", 36, 162, 2, WHITE, false);
  drawText("PRICE: ONE IMAGE", 776, 162, 2, WHITE, false);

  // lead story: Afghanistan
  const ly = 208;
  rect(36, ly, 952, 196, WHITE);
  rect(36, ly, 952, 6, RED);
  vline(36, ly, 196, GREY, 2); vline(986, ly, 196, GREY, 2);
  hline(36, ly + 194, 952, GREY, 2);
  drawText("AFGHANISTAN - LEAD STORY", 56, ly + 16, 2, RED, true);
  const leadHeadEnd = drawWrapped(
    "BLAST AT MINING DEPOT BESIDE SCHOOL KILLS 10 PUPILS",
    56, ly + 44, 3, 560, INK, true, 8);
  drawWrapped(
    "ASADABAD, KUNAR: EXPLOSIVES STORED FOR MINING COMPANIES DETONATED AT 10 AM " +
    "BESIDE A PRIMARY AND MIDDLE SCHOOL. OFFICIALS BLAME NEGLIGENCE AT THE DEPOT. " +
    "10 DEAD AND 110 WOUNDED, MOST OF THEM CHILDREN.",
    56, leadHeadEnd + 6, 1, 560, GREY, true, 4);
  drawLeadArt(636, ly + 8);

  // grid of five stories + sources cell
  const gx = 36, gw = 468, gap = 16;
  const rows = [420, 604, 788];
  const rh = 168;
  storyCell(gx, rows[0], gw, rh, BLUE, "TAIWAN - ELECTIONS",
    "KMT HOLDS TAIPEI, DPP TAKES TAICHUNG IN 9-IN-1 VOTE",
    "KMT WINS 11 OF 22 CITY AND COUNTY POSTS, DPP 10, INDEPENDENT 1. VOTERS ALSO " +
    "PASS THE NUCLEAR REFERENDUM 7.43M YES TO 4.56M NO, ENDING THE NUCLEAR-FREE POLICY.");
  storyCell(gx + gw + gap, rows[0], gw, rh, GREEN, "AUSTRALIA - VICTORIA",
    "LABOR SWEPT OUT AFTER 12 YEARS, WILSON PREMIER",
    "COALITION LANDSLIDE ENDS 12 YEARS OF LABOR RULE. JESS WILSON, 36, IS THE " +
    "STATE'S 51ST PREMIER AND FIRST POPULARLY ELECTED WOMAN TO THE JOB. PREMIER " +
    "BEN CARROLL LOSES HIS OWN SEAT OF NIDDRIE.");
  storyCell(gx, rows[1], gw, rh, GOLD, "UKRAINE - RUSSIA WAR",
    "RECORD DRONE DUEL AS KYIV OFFERS BLACK SEA TRUCE",
    "RUSSIA SAYS IT DOWNED 1,246 UKRAINIAN DRONES OVERNIGHT AS BOTH SIDES TRADE " +
    "MASS AIR ATTACKS. KYIV PROPOSES A BLACK SEA CEASEFIRE TO RESTORE FOOD " +
    "EXPORTS AND AWAITS MOSCOW'S REPLY.");
  storyCell(gx + gw + gap, rows[1], gw, rh, RED, "SAUDI ARABIA - YEMEN",
    "HOUTHI CRUISE MISSILE AIMED AT RIYADH INTERCEPTED",
    "SAUDI AIR DEFENCES DESTROY A CRUISE MISSILE OVER THE CAPITAL AND A BALLISTIC " +
    "MISSILE FIRED TOWARD AL-SHUQAIQ IN THE SOUTH. HOUTHIS CLAIM STRIKES ON " +
    "RIYADH AIRPORT AND ENERGY SITES.");
  storyCell(gx, rows[2], gw, rh, BLUE, "SPAIN - SNAP ELECTION",
    "DAY OF REFLECTION BEFORE SUNDAY'S SNAP VOTE",
    "CAMPAIGNING FALLS SILENT FOR THE LEGAL REFLECTION DAY. POLLS PUT THE PP " +
    "AHEAD, PP AND VOX TOGETHER ABOVE 190 SEATS - PAST THE 176 NEEDED - WITH " +
    "VOX HOLDING THE BALANCE AGAINST SANCHEZ.");
  // sources cell
  const sx = gx + gw + gap, sy = rows[2];
  rect(sx, sy, gw, rh, INK);
  drawText("REPORTED BY", sx + 16, sy + 16, 2, GOLD, true);
  drawWrapped(
    "REUTERS - AP - CNA - RFE/RL - AFP - ABC AND AAP - SAUDI PRESS AGENCY - " +
    "EL PAIS AND CADENA SER. EVERY STORY FIRST REPORTED ON SATURDAY " +
    "28 NOVEMBER 2026, CHECKED AGAINST AT LEAST TWO SOURCES.",
    sx + 16, sy + 44, 1, gw - 32, WHITE, true, 4);
  drawText("SIX STORIES - FIVE CONTINENTS - ONE DAY", sx + 16, sy + 138, 1, GOLD, true);

  // footer
  hline(36, 972, 952, INK, 3);
  drawCentered("DRAWN BY PROGRAM - NO PHOTOGRAPHS - THE WORLD TODAY, SATURDAY 28 NOVEMBER 2026", 984, 1, GREY, true);
}

// ---- PNG encoder --------------------------------------------------------
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}
function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  crcData.set(out.subarray(4, 8), 0);
  crcData.set(data, 4);
  dv.setUint32(8 + data.length, crc32(crcData));
  return out;
}
function encodePNG(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W); dv.setUint32(4, H);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const png = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { png.set(p, off); off += p.length; }
  return png;
}

// ---- main ---------------------------------------------------------------
drawPage();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), encodePNG());
