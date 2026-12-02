// The ugly sweater: a chunky-knit cardigan, freshly "knitted" on a canvas,
// themed on the Lord of the Rings. The chest scene is the Balrog facing
// Gandalf in the Mines of Moria. Every generate() rolls new colors, trims and
// motifs, so no two sweaters are alike.

// ---- deterministic randomness -------------------------------------------

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]!;
const between = (rng: Rng, lo: number, hi: number): number => lo + rng() * (hi - lo);
const chance = (rng: Rng, p: number): boolean => rng() < p;

// ---- palettes ------------------------------------------------------------

interface Palette {
  body: string;
  bodyDark: string;
  trim: string;
  trimAlt: string;
  text: string;
}

const PALETTES: readonly Palette[] = [
  { body: '#2b2622', bodyDark: '#211d1a', trim: '#c9a227', trimAlt: '#8e1b1b', text: '#e8dcc0' },
  { body: '#3a2420', bodyDark: '#2c1b18', trim: '#d4b03c', trimAlt: '#5a3a6e', text: '#f0e6d2' },
  { body: '#25283a', bodyDark: '#1b1e2c', trim: '#c9a227', trimAlt: '#8e1b1b', text: '#e9e2cf' },
  { body: '#20301f', bodyDark: '#182417', trim: '#d4b03c', trimAlt: '#8e1b1b', text: '#ece4cd' },
  { body: '#33222e', bodyDark: '#271a23', trim: '#c9a227', trimAlt: '#4a6e5a', text: '#efe7d4' },
];

// ---- knit texture ---------------------------------------------------------

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 0xff) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}

// One "V" of chunky knit: two overlapping strokes.
function stitch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = w * 0.62;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  // a sliver of highlight so the knit reads as yarn
  ctx.strokeStyle = shade(color, 26);
  ctx.lineWidth = w * 0.18;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y + h * 0.15);
  ctx.lineTo(x + w * 0.42, y + h * 0.85);
  ctx.stroke();
}

function knitField(
  ctx: CanvasRenderingContext2D,
  rng: Rng,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
): void {
  const sw = Math.max(14, Math.round(w / 26));
  const sh = Math.round(sw * 1.35);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  for (let row = 0; y + row * sh < y + h; row++) {
    const offset = row % 2 === 0 ? 0 : sw / 2;
    for (let col = -1; x + col * sw + offset < x + w; col++) {
      const jitter = between(rng, -9, 9);
      stitch(ctx, x + col * sw + offset, y + row * sh, sw, sh, shade(base, jitter));
    }
  }
  ctx.restore();
}

// ---- sweater silhouette ---------------------------------------------------

const W = 1000;
const H = 1000;

function sweaterPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(330, 130); // left shoulder
  ctx.lineTo(150, 190); // left sleeve top
  ctx.lineTo(110, 560); // left cuff
  ctx.lineTo(250, 600); // left underarm
  ctx.lineTo(250, 880); // left hem
  ctx.lineTo(750, 880); // right hem
  ctx.lineTo(750, 600); // right underarm
  ctx.lineTo(890, 560); // right cuff
  ctx.lineTo(850, 190); // right sleeve top
  ctx.lineTo(670, 130); // right shoulder
  // neck: a shallow curve
  ctx.quadraticCurveTo(560, 205, 440, 205);
  ctx.quadraticCurveTo(390, 175, 330, 130);
  ctx.closePath();
}

// ---- the chest scene: Balrog vs Gandalf in Moria --------------------------

function drawScene(ctx: CanvasRenderingContext2D, rng: Rng, pal: Palette): void {
  // The scene sits on the chest, framed by a knitted border.
  const sx = 300, sy = 300, sw = 400, sh = 380;

  // cave backdrop
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();
  ctx.fillStyle = '#151210';
  ctx.fillRect(sx, sy, sw, sh);

  // stone arches of the Mines of Moria, receding
  for (let i = 4; i >= 1; i--) {
    const t = i / 4;
    const aw = sw * (0.35 + 0.6 * t);
    const ah = sh * (0.4 + 0.55 * t);
    ctx.strokeStyle = shade('#4a4038', Math.round(between(rng, -12, 12)));
    ctx.lineWidth = 10 + 8 * t;
    ctx.beginPath();
    ctx.moveTo(sx + sw / 2 - aw / 2, sy + sh);
    ctx.lineTo(sx + sw / 2 - aw / 2, sy + sh - ah * 0.55);
    ctx.arc(sx + sw / 2, sy + sh - ah * 0.55, aw / 2, Math.PI, 0);
    ctx.lineTo(sx + sw / 2 + aw / 2, sy + sh);
    ctx.stroke();
  }

  // floor line
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh - 40);
  ctx.lineTo(sx + sw, sy + sh - 40);
  ctx.stroke();

  // --- the Balrog (left): a column of smoke with a burning eye and a fire tail
  const bx = sx + 105, by = sy + 90;
  const fire = pick(rng, ['#ff5a1f', '#ff7a2e', '#ff4d24']);
  // smoky body
  ctx.fillStyle = '#1d1a18';
  ctx.beginPath();
  ctx.moveTo(bx - 42, sy + sh - 40);
  ctx.bezierCurveTo(bx - 70, by + 120, bx - 30, by + 20, bx, by);
  ctx.bezierCurveTo(bx + 34, by + 24, bx + 40, by + 130, bx + 44, sy + sh - 40);
  ctx.closePath();
  ctx.fill();
  // flames licking the top
  for (let i = 0; i < 7; i++) {
    const fx = bx - 30 + i * 10;
    const fh = between(rng, 26, 52);
    ctx.fillStyle = i % 2 === 0 ? fire : '#ffb347';
    ctx.beginPath();
    ctx.moveTo(fx, by + 14);
    ctx.quadraticCurveTo(fx + 5, by - fh, fx + 10, by + 14);
    ctx.closePath();
    ctx.fill();
  }
  // the eye
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.ellipse(bx + 4, by + 52, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a1005';
  ctx.beginPath();
  ctx.ellipse(bx + 4, by + 52, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // the flaming tail, arcing toward the ground
  ctx.strokeStyle = fire;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 30, by + 70);
  ctx.quadraticCurveTo(bx - 95, by + 160, bx - 60, sy + sh - 48);
  ctx.stroke();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(bx - 30, by + 70);
  ctx.quadraticCurveTo(bx - 95, by + 160, bx - 60, sy + sh - 48);
  ctx.stroke();

  // --- Gandalf (right): white robe, staff, glowing blade
  const gx = sx + 300, gy = sy + 150;
  // robe
  ctx.fillStyle = pick(rng, ['#e8e4da', '#ded9cc', '#f0ece2']);
  ctx.beginPath();
  ctx.moveTo(gx - 26, sy + sh - 40);
  ctx.quadraticCurveTo(gx - 34, gy + 60, gx - 12, gy);
  ctx.quadraticCurveTo(gx + 2, gy - 16, gx + 14, gy);
  ctx.quadraticCurveTo(gx + 34, gy + 60, gx + 28, sy + sh - 40);
  ctx.closePath();
  ctx.fill();
  // hat
  ctx.fillStyle = '#cfc9bb';
  ctx.beginPath();
  ctx.moveTo(gx - 22, gy - 4);
  ctx.quadraticCurveTo(gx + 2, gy - 46, gx + 26, gy - 10);
  ctx.closePath();
  ctx.fill();
  // staff
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gx + 34, sy + sh - 42);
  ctx.lineTo(gx + 44, gy - 30);
  ctx.stroke();
  // the glowing blade, thrust toward the Balrog
  const glow = pick(rng, ['#bfe3ff', '#d8f0ff', '#a9d8ff']);
  ctx.strokeStyle = glow;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 2, gy + 34);
  ctx.lineTo(gx - 78, gy + 66);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx + 2, gy + 34);
  ctx.lineTo(gx - 78, gy + 66);
  ctx.stroke();

  // sparks where the blade meets the dark
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = chance(rng, 0.5) ? glow : fire;
    const px = gx - 80 + between(rng, -18, 18);
    const py = gy + 66 + between(rng, -22, 22);
    ctx.beginPath();
    ctx.arc(px, py, between(rng, 1.5, 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // knitted frame around the scene
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 10;
  ctx.strokeRect(sx + 5, sy + 5, sw - 10, sh - 10);
  ctx.strokeStyle = pal.trimAlt;
  ctx.lineWidth = 4;
  ctx.strokeRect(sx + 16, sy + 16, sw - 32, sh - 32);
}

// ---- knitted lettering ----------------------------------------------------

function knitText(
  ctx: CanvasRenderingContext2D,
  rng: Rng,
  text: string,
  cx: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // a chunky drop shadow, then the lettering itself
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(text, cx + 4, y + 5);
  ctx.fillStyle = color;
  ctx.fillText(text, cx, y);
  // stitch dots over the glyphs so it reads as knitted yarn
  ctx.fillStyle = shade(color, 34);
  for (let i = 0; i < text.length * 6; i++) {
    ctx.beginPath();
    ctx.arc(cx + between(rng, -size * text.length * 0.32, size * text.length * 0.32), y + between(rng, -size * 0.3, size * 0.3), between(rng, 1, 2.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- random motifs --------------------------------------------------------

function drawRing(ctx: CanvasRenderingContext2D, rng: Rng, x: number, y: number, r: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = shade(color, 30);
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.8, between(rng, 0, 2), between(rng, 2, 5));
  ctx.stroke();
}

function drawStar(ctx: CanvasRenderingContext2D, rng: Rng, x: number, y: number, r: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, r * 0.28);
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 4) * i + between(rng, -0.1, 0.1);
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
  }
}

function drawBunting(ctx: CanvasRenderingContext2D, rng: Rng, pal: Palette): void {
  const colors = [pal.trim, pal.trimAlt, pal.text];
  const y0 = 235;
  ctx.strokeStyle = pal.text;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(270, y0);
  ctx.quadraticCurveTo(500, y0 + 46, 730, y0);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = 270 + t * 460;
    const y = y0 + 46 * 4 * t * (1 - t) * 0.5;
    ctx.fillStyle = colors[i % colors.length]!;
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.lineTo(x + 12, y);
    ctx.lineTo(x, y + 26);
    ctx.closePath();
    ctx.fill();
  }
}

// ---- public entry point ---------------------------------------------------

export function drawSweater(canvas: HTMLCanvasElement, seed?: number): void {
  const rng = mulberry32(seed ?? Math.floor(Math.random() * 0xffffffff));
  const ctx = canvas.getContext('2d');
  if (ctx === null) throw new Error('No 2d context on the sweater canvas');
  const pal = pick(rng, PALETTES);

  ctx.clearRect(0, 0, W, H);

  // body and sleeves, knitted
  sweaterPath(ctx);
  ctx.save();
  ctx.clip();
  knitField(ctx, rng, 0, 0, W, H, pal.body);
  ctx.restore();

  // ribbed cuffs, hem and neck
  const rib = (x: number, y: number, w: number, h: number, vertical: boolean) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = pal.trimAlt;
    ctx.fillRect(x, y, w, h);
    const step = 14;
    ctx.strokeStyle = shade(pal.trimAlt, 22);
    ctx.lineWidth = 6;
    for (let i = 0; vertical ? y + i * step < y + h : x + i * step < x + w; i++) {
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(x + i * step, y);
        ctx.lineTo(x + i * step, y + h);
      } else {
        ctx.moveTo(x + i * step, y);
        ctx.lineTo(x + i * step, y + h);
      }
      ctx.stroke();
    }
    ctx.restore();
  };
  rib(110, 520, 140, 70, true); // left cuff
  rib(750, 520, 140, 70, true); // right cuff
  rib(250, 840, 500, 44, false); // hem
  rib(330, 150, 340, 60, false); // neck band

  // the chest scene
  drawScene(ctx, rng, pal);

  // lettering
  knitText(ctx, rng, 'MORIA', 500, 262, 58, pal.text);
  const motto = pick(rng, ['YOU SHALL NOT PASS', 'FRODO BAGGINS', 'THE ONE RING', 'MAY IT BE EVER MORE']);
  knitText(ctx, rng, motto, 500, 762, 34, pal.trim);

  // scattered motifs in the corners and sleeves
  const motifSpots: Array<[number, number]> = [
    [180, 320], [820, 320], [190, 440], [810, 440], [300, 800], [700, 800],
  ];
  for (const [mx, my] of motifSpots) {
    if (!chance(rng, 0.8)) continue;
    const kind = pick(rng, ['ring', 'star', 'ring', 'star']);
    const r = between(rng, 12, 22);
    const color = pick(rng, [pal.trim, pal.trimAlt, pal.text]);
    if (kind === 'ring') drawRing(ctx, rng, mx, my, r, color);
    else drawStar(ctx, rng, mx, my, r, color);
  }

  if (chance(rng, 0.7)) drawBunting(ctx, rng, pal);

  // a soft vignette so the knit edges settle into the dark
  const vg = ctx.createRadialGradient(500, 500, 300, 500, 500, 720);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
