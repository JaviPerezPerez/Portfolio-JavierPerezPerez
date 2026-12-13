import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { seeded } from '../palette';

/**
 * Texturas "pintadas a mano" generadas con Canvas 2D.
 *
 * El look de WoW viene de texturas con la luz PINTADA (bordes claros arriba,
 * oclusión oscura abajo, trazos de pincel) sobre geometría robusta y una
 * iluminación suave. Aquí reproducimos esa idea en código; cuando haya
 * modelos de Blender con texturas horneadas, se sustituyen sin tocar la escena.
 *
 * Todas las texturas se cachean: generar un canvas es caro, compartirlo no.
 */

type Ctx = CanvasRenderingContext2D;
type Draw = (ctx: Ctx, w: number, h: number, rnd: () => number) => void;

const cache = new Map<string, CanvasTexture>();
const repeatCache = new Map<string, Texture>();

function make(key: string, size: [number, number], draw: Draw, seed = 1): CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const [w, h] = size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h, seeded(seed * 7919 + 13));
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** Copia ligera (comparte la imagen) con otro `repeat`. */
function repeat(tex: CanvasTexture, key: string, r?: [number, number]): Texture {
  if (!r || (r[0] === 1 && r[1] === 1)) return tex;
  const k = `${key}|${r[0]}x${r[1]}`;
  const hit = repeatCache.get(k);
  if (hit) return hit;
  const t = tex.clone();
  t.repeat.set(r[0], r[1]);
  t.needsUpdate = true;
  repeatCache.set(k, t);
  return t;
}

/* ───────────── utilidades de color ───────────── */

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** f > 0 aclara hacia blanco cálido, f < 0 oscurece hacia sombra fría-violeta (como el pintado de WoW). */
export function shade(hex: string, f: number, a = 1): string {
  const [r, g, b] = hexToRgb(hex);
  const mix = (c: number, t: number) => Math.round(c + (t - c) * Math.abs(f));
  const [tr, tg, tb] = f >= 0 ? [255, 236, 200] : [18, 10, 28];
  return `rgba(${mix(r, tr)},${mix(g, tg)},${mix(b, tb)},${a})`;
}

function vGrad(ctx: Ctx, y0: number, y1: number, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Dibuja en x y en sus copias desplazadas para que la textura repita sin costuras. */
function wrapX(w: number, x: number, width: number, fn: (x: number) => void) {
  fn(x);
  if (x + width > w) fn(x - w);
  if (x < 0) fn(x + w);
}

/* ───────────── MADERA ───────────── */

export interface WoodOpts {
  base?: string;
  planks?: number;
  seed?: number;
  repeat?: [number, number];
}

/** Tablones horizontales (rotar la UV/geometría para verticales). */
export function wood({ base = '#7a4a2a', planks = 5, seed = 1, repeat: r }: WoodOpts = {}) {
  const key = `wood:${base}:${planks}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        const tint = (rnd() - 0.5) * 0.16;
        ctx.fillStyle = vGrad(ctx, y, y + ph, shade(base, 0.16 + tint), shade(base, -0.3 + tint));
        ctx.fillRect(0, y, w, ph);

        // Veta: trazos ondulados
        for (let k = 0; k < 16; k++) {
          const gy = y + 4 + rnd() * (ph - 8);
          const amp = 1 + rnd() * 3;
          const freq = 0.01 + rnd() * 0.02;
          const phase = rnd() * 10;
          ctx.strokeStyle = rnd() > 0.3 ? shade(base, -0.45, 0.28) : shade(base, 0.35, 0.18);
          ctx.lineWidth = 0.8 + rnd() * 2.2;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 16) {
            const yy = gy + Math.sin(x * freq + phase) * amp;
            if (x === 0) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
        // Nudos
        if (rnd() > 0.45) {
          const kx = rnd() * w;
          const ky = y + ph * (0.3 + rnd() * 0.4);
          for (let ring = 3; ring > 0; ring--) {
            ctx.strokeStyle = shade(base, -0.55, 0.35);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(kx, ky, 4 + ring * 5, 2 + ring * 2, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        // Junta entre tablones: sombra fuerte + filo de luz pintado
        ctx.fillStyle = shade(base, -0.75, 0.9);
        ctx.fillRect(0, y, w, 3);
        ctx.fillStyle = shade(base, 0.5, 0.35);
        ctx.fillRect(0, y + 3, w, 2);
        // Juntas de testa
        const cut = rnd() * w;
        wrapX(w, cut, 4, (x) => {
          ctx.fillStyle = shade(base, -0.7, 0.85);
          ctx.fillRect(x, y, 3, ph);
          ctx.fillStyle = shade(base, 0.45, 0.3);
          ctx.fillRect(x + 3, y, 2, ph);
        });
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

/* ───────────── PIEDRA ───────────── */

export function stone({ base = '#77707e', rows = 6, seed = 2, repeat: r, moss = false }: { base?: string; rows?: number; seed?: number; repeat?: [number, number]; moss?: boolean } = {}) {
  const key = `stone:${base}:${rows}:${seed}:${moss}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = shade(base, -0.6);
      ctx.fillRect(0, 0, w, h);
      const rh = h / rows;
      for (let row = 0; row < rows; row++) {
        const y = row * rh;
        let x = -rnd() * 60;
        while (x < w) {
          const bw = 70 + rnd() * 80;
          const tint = (rnd() - 0.5) * 0.22;
          const warm = rnd() > 0.7;
          const col = warm ? '#857565' : base;
          wrapX(w, x, bw, (xx) => {
            const g = ctx.createLinearGradient(xx, y, xx + bw * 0.4, y + rh);
            g.addColorStop(0, shade(col, 0.3 + tint));
            g.addColorStop(0.55, shade(col, tint));
            g.addColorStop(1, shade(col, -0.32 + tint));
            ctx.fillStyle = g;
            roundRect(ctx, xx + 4, y + 4, bw - 8, rh - 8, 12 + rnd() * 6);
            ctx.fill();
            // filo de luz arriba
            ctx.strokeStyle = shade(col, 0.55, 0.35);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(xx + 14, y + 6);
            ctx.lineTo(xx + bw - 14, y + 6);
            ctx.stroke();
            // contorno oscuro
            ctx.strokeStyle = shade(col, -0.7, 0.55);
            ctx.lineWidth = 3;
            roundRect(ctx, xx + 4, y + 4, bw - 8, rh - 8, 12);
            ctx.stroke();
            // grietas
            if (rnd() > 0.65) {
              ctx.strokeStyle = shade(col, -0.65, 0.6);
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              let cx = xx + bw * (0.3 + rnd() * 0.4);
              let cy = y + 8;
              ctx.moveTo(cx, cy);
              for (let s = 0; s < 4; s++) {
                cx += (rnd() - 0.5) * 18;
                cy += rh / 5;
                ctx.lineTo(cx, cy);
              }
              ctx.stroke();
            }
            // musgo en la parte baja
            if (moss && rnd() > 0.5) {
              for (let m = 0; m < 10; m++) {
                ctx.fillStyle = `rgba(${70 + rnd() * 30},${110 + rnd() * 40},${50 + rnd() * 20},${0.35 + rnd() * 0.3})`;
                ctx.beginPath();
                ctx.arc(xx + 10 + rnd() * (bw - 20), y + rh - 8 - rnd() * 10, 3 + rnd() * 5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
          x += bw;
        }
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

/** Adoquines redondeados (camino y chimenea). */
export function cobble({ base = '#8a8078', seed = 3, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `cobble:${base}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = shade('#4a3a2c', -0.3);
      ctx.fillRect(0, 0, w, h);
      const n = 7;
      const cell = w / n;
      for (let gy = 0; gy < n; gy++) {
        for (let gx = 0; gx < n; gx++) {
          const cx = (gx + 0.5 + (rnd() - 0.5) * 0.35) * cell;
          const cy = (gy + 0.5 + (rnd() - 0.5) * 0.35) * cell;
          const rx = cell * (0.36 + rnd() * 0.1);
          const ry = cell * (0.32 + rnd() * 0.1);
          const rot = rnd() * Math.PI;
          const tint = (rnd() - 0.5) * 0.25;
          for (const ox of [-w, 0, w]) {
            for (const oy of [-h, 0, h]) {
              const x = cx + ox;
              const y = cy + oy;
              if (x < -cell || x > w + cell || y < -cell || y > h + cell) continue;
              const g = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 2, x, y, rx * 1.1);
              g.addColorStop(0, shade(base, 0.38 + tint));
              g.addColorStop(0.6, shade(base, tint));
              g.addColorStop(1, shade(base, -0.45 + tint));
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = shade(base, -0.75, 0.5);
              ctx.lineWidth = 2.5;
              ctx.stroke();
            }
          }
        }
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

/* ───────────── TEJAS (estilo pandaren) ───────────── */

export function roofTiles({ base = '#a8452a', seed = 4, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `tiles:${base}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = shade(base, -0.65);
      ctx.fillRect(0, 0, w, h);
      const rows = 6;
      const tw = 64;
      const rh = h / rows;
      // de arriba a abajo: cada fila solapa a la anterior
      for (let row = 0; row < rows + 1; row++) {
        const y = row * rh - rh * 0.25;
        const off = row % 2 ? tw / 2 : 0;
        for (let x = -tw + off; x < w + tw; x += tw) {
          const tint = (rnd() - 0.5) * 0.2;
          const g = ctx.createLinearGradient(x, 0, x + tw, 0);
          g.addColorStop(0, shade(base, -0.35 + tint));
          g.addColorStop(0.35, shade(base, 0.28 + tint));
          g.addColorStop(0.7, shade(base, tint));
          g.addColorStop(1, shade(base, -0.4 + tint));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x + 3, y);
          ctx.lineTo(x + tw - 3, y);
          ctx.lineTo(x + tw - 3, y + rh * 0.95);
          ctx.quadraticCurveTo(x + tw / 2, y + rh * 1.18, x + 3, y + rh * 0.95);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = shade(base, -0.7, 0.6);
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // sombra proyectada por la fila de arriba
        ctx.fillStyle = vGrad(ctx, y, y + 14, 'rgba(10,4,10,0.55)', 'rgba(10,4,10,0)');
        ctx.fillRect(0, y, w, 14);
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

/* ───────────── ENLUCIDO, HIERBA, ROCA ───────────── */

export function plaster({ base = '#d8c8a6', seed = 5, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `plaster:${base}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = vGrad(ctx, 0, h, shade(base, 0.08), shade(base, -0.28));
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const rad = 10 + rnd() * 50;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        const c = rnd() > 0.5 ? shade(base, -0.25, 0.12) : shade(base, 0.2, 0.1);
        g.addColorStop(0, c);
        g.addColorStop(1, shade(base, 0, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // pinceladas
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = shade(base, rnd() > 0.5 ? 0.25 : -0.2, 0.12);
        ctx.lineWidth = 3 + rnd() * 6;
        ctx.beginPath();
        const x = rnd() * w;
        const y = rnd() * h;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 20, y + (rnd() - 0.5) * 20, x + 40 + rnd() * 40, y + (rnd() - 0.5) * 10);
        ctx.stroke();
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

export function grass({ base = '#4d7a2e', seed = 6, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `grass:${base}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      // manchas grandes de luz/sombra
      for (let i = 0; i < 40; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const rad = 30 + rnd() * 80;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, rnd() > 0.5 ? shade(base, 0.25, 0.35) : shade(base, -0.3, 0.35));
        g.addColorStop(1, shade(base, 0, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // briznas
      for (let i = 0; i < 900; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const len = 5 + rnd() * 9;
        ctx.strokeStyle = rnd() > 0.45 ? shade(base, 0.35 + rnd() * 0.2, 0.55) : shade(base, -0.35, 0.5);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 2, y - len / 2, x + (rnd() - 0.5) * 6, y - len);
        ctx.stroke();
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

export function cliff({ base = '#6a5d52', seed = 7, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `cliff:${base}:${seed}`;
  const tex = make(
    key,
    [512, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      // estratos horizontales
      let y = 0;
      while (y < h) {
        const bh = 18 + rnd() * 40;
        const tint = (rnd() - 0.5) * 0.3;
        ctx.fillStyle = vGrad(ctx, y, y + bh, shade(base, 0.25 + tint), shade(base, -0.35 + tint));
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + (rnd() - 0.5) * 8);
        ctx.lineTo(w, y + bh);
        for (let x = w; x >= 0; x -= 32) ctx.lineTo(x, y + bh + (rnd() - 0.5) * 8);
        ctx.closePath();
        ctx.fill();
        y += bh;
      }
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = shade(base, -0.7, 0.5);
        ctx.lineWidth = 1.5 + rnd() * 2;
        ctx.beginPath();
        let x = rnd() * w;
        let yy = rnd() * h;
        ctx.moveTo(x, yy);
        for (let s = 0; s < 4; s++) {
          x += (rnd() - 0.5) * 30;
          yy += 10 + rnd() * 20;
          ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    },
    seed,
  );
  return repeat(tex, key, r);
}

/* ───────────── LACA PANDAREN ───────────── */

/** Laca roja con volutas de nube doradas (pilares, marcos). */
export function lacquer({ base = '#8e1f1a', seed = 8, repeat: r }: { base?: string; seed?: number; repeat?: [number, number] } = {}) {
  const key = `lacquer:${base}:${seed}`;
  const tex = make(
    key,
    [256, 512],
    (ctx, w, h, rnd) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, shade(base, -0.45));
      g.addColorStop(0.35, shade(base, 0.22));
      g.addColorStop(0.55, shade(base, 0.05));
      g.addColorStop(1, shade(base, -0.5));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // volutas
      ctx.strokeStyle = 'rgba(232,184,90,0.85)';
      ctx.lineWidth = 4;
      for (let y = 40; y < h; y += 128) {
        for (const dir of [-1, 1]) {
          const cx = w / 2 + dir * 40;
          ctx.beginPath();
          for (let t = 0; t < Math.PI * 3.2; t += 0.15) {
            const rr = 4 + t * 5;
            const x = cx + Math.cos(t * dir) * rr;
            const yy = y + Math.sin(t) * rr * 0.8;
            if (t === 0) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
      }
      // bandas doradas
      for (const by of [0, h - 14]) {
        ctx.fillStyle = vGrad(ctx, by, by + 14, '#f0c870', '#8a5a1a');
        ctx.fillRect(0, by, w, 14);
      }
      void rnd;
    },
    seed,
  );
  return repeat(tex, key, r);
}

/* ───────────── VIDRIERAS ───────────── */

export function leadedGlass({ warm = true, round = false }: { warm?: boolean; round?: boolean } = {}) {
  const key = `glass:${warm}:${round}`;
  return make(key, [512, 512], (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.55, 20, w / 2, h / 2, w * 0.7);
    if (warm) {
      g.addColorStop(0, '#fff1b8');
      g.addColorStop(0.5, '#ffb94a');
      g.addColorStop(1, '#b8541a');
    } else {
      g.addColorStop(0, '#dfe8ff');
      g.addColorStop(0.45, '#8aa6ff');
      g.addColorStop(1, '#2a2f7a');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a1008';
    ctx.lineWidth = 9;
    if (round) {
      // celosía radial pandaren
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2);
        ctx.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * h);
        ctx.stroke();
      }
      for (const rr of [70, 150, 230]) {
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const x = w / 2 + Math.cos(a) * rr;
          const y = h / 2 + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else {
      // rombos (vidriera de Ventormenta / taberna)
      for (let i = -w; i < w * 2; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i, h);
        ctx.lineTo(i + h, 0);
        ctx.stroke();
      }
    }
  });
}

/* ───────────── TELAS / ESTANDARTES ───────────── */

/** Contorno rasgado para estandartes (alpha). */
function tornPath(ctx: Ctx, w: number, h: number, rnd: () => number, style: 'torn' | 'swallow') {
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(w - 16, 0);
  ctx.lineTo(w - 16, h * 0.78);
  if (style === 'swallow') {
    ctx.lineTo(w - 16, h - 10);
    ctx.lineTo(w / 2, h * 0.84);
    ctx.lineTo(16, h - 10);
  } else {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const x = w - 16 - ((w - 32) * i) / steps;
      const y = h * 0.8 + rnd() * h * 0.18 * (i % 2 ? 1 : 0.4);
      ctx.lineTo(x, y);
    }
  }
  ctx.lineTo(16, h * 0.78);
  ctx.closePath();
}

/**
 * Estandartes ORIGINALES inspirados en las dos facciones.
 * (No reproducen los emblemas oficiales: son marcas registradas.)
 *  - 'war'  → carmesí y negro, emblema de colmillos y hoja (vibra "Horda")
 *  - 'lion' → azul y oro, escudo con corona y espada (vibra "Alianza")
 */
export function banner(kind: 'war' | 'lion') {
  return make(
    `banner:${kind}`,
    [512, 1024],
    (ctx, w, h, rnd) => {
      ctx.save();
      tornPath(ctx, w, h, rnd, kind === 'war' ? 'torn' : 'swallow');
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0, w, h);
      if (kind === 'war') {
        g.addColorStop(0, '#8c1a14');
        g.addColorStop(1, '#3a0707');
      } else {
        g.addColorStop(0, '#2a4fae');
        g.addColorStop(1, '#0e1d52');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // pliegues pintados
      for (let x = 40; x < w; x += 70) {
        const fg = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
        fg.addColorStop(0, 'rgba(0,0,0,0)');
        fg.addColorStop(0.5, 'rgba(0,0,0,0.28)');
        fg.addColorStop(1, 'rgba(255,255,255,0.06)');
        ctx.fillStyle = fg;
        ctx.fillRect(x - 30, 0, 60, h);
      }
      // ribete
      ctx.strokeStyle = kind === 'war' ? '#1b0d0b' : '#e2b552';
      ctx.lineWidth = 18;
      ctx.strokeRect(16, 0, w - 32, h);
      ctx.restore();

      const cx = w / 2;
      const cy = h * 0.4;
      if (kind === 'war') {
        // Emblema de guerra: hoja central + colmillos curvos + púas
        ctx.fillStyle = '#141012';
        ctx.strokeStyle = '#c9772a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 210);
        ctx.lineTo(cx + 40, cy - 60);
        ctx.lineTo(cx + 22, cy + 200);
        ctx.lineTo(cx, cy + 240);
        ctx.lineTo(cx - 22, cy + 200);
        ctx.lineTo(cx - 40, cy - 60);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * 50, cy + 120);
          ctx.bezierCurveTo(cx + s * 200, cy + 100, cx + s * 210, cy - 60, cx + s * 130, cy - 170);
          ctx.bezierCurveTo(cx + s * 170, cy - 40, cx + s * 150, cy + 50, cx + s * 50, cy + 70);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // púas
          ctx.beginPath();
          ctx.moveTo(cx + s * 60, cy - 120);
          ctx.lineTo(cx + s * 120, cy - 230);
          ctx.lineTo(cx + s * 90, cy - 90);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#c9772a';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 40);
        ctx.lineTo(cx + 16, cy + 10);
        ctx.lineTo(cx, cy + 60);
        ctx.lineTo(cx - 16, cy + 10);
        ctx.closePath();
        ctx.fill();
      } else {
        // Escudo con corona y espada
        const gold = ctx.createLinearGradient(cx - 150, cy - 200, cx + 150, cy + 200);
        gold.addColorStop(0, '#ffe39a');
        gold.addColorStop(0.5, '#d9a441');
        gold.addColorStop(1, '#8a5a1a');
        ctx.fillStyle = gold;
        ctx.strokeStyle = '#3a2508';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - 140, cy - 130);
        ctx.lineTo(cx + 140, cy - 130);
        ctx.lineTo(cx + 140, cy + 20);
        ctx.quadraticCurveTo(cx + 130, cy + 170, cx, cy + 240);
        ctx.quadraticCurveTo(cx - 130, cy + 170, cx - 140, cy + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1a2f72';
        ctx.beginPath();
        ctx.moveTo(cx - 110, cy - 105);
        ctx.lineTo(cx + 110, cy - 105);
        ctx.lineTo(cx + 110, cy + 20);
        ctx.quadraticCurveTo(cx + 100, cy + 140, cx, cy + 205);
        ctx.quadraticCurveTo(cx - 100, cy + 140, cx - 110, cy + 20);
        ctx.closePath();
        ctx.fill();
        // espada
        ctx.fillStyle = gold;
        ctx.fillRect(cx - 9, cy - 80, 18, 230);
        ctx.fillRect(cx - 55, cy - 40, 110, 16);
        ctx.beginPath();
        ctx.arc(cx, cy - 92, 14, 0, Math.PI * 2);
        ctx.fill();
        // corona
        ctx.beginPath();
        ctx.moveTo(cx - 90, cy - 150);
        ctx.lineTo(cx - 90, cy - 220);
        ctx.lineTo(cx - 45, cy - 180);
        ctx.lineTo(cx, cy - 240);
        ctx.lineTo(cx + 45, cy - 180);
        ctx.lineTo(cx + 90, cy - 220);
        ctx.lineTo(cx + 90, cy - 150);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },
    kind === 'war' ? 21 : 22,
  );
}

/** Tela de alfombra pandaren: rojo con greca y nubes doradas. */
export function rugCloth() {
  return make('rug', [512, 512], (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#9c2a22');
    g.addColorStop(0.8, '#6a1614');
    g.addColorStop(1, '#3a0c0c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0b058';
    for (const [rr, lw] of [
      [240, 10],
      [215, 4],
      [120, 6],
    ] as const) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    // greca escalonada
    ctx.lineWidth = 5;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const x = w / 2 + Math.cos(a) * 170;
      const y = h / 2 + Math.sin(a) * 170;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
    }
    // nube central
    ctx.lineWidth = 7;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 3; t += 0.12) {
        const rr = 6 + t * 9;
        const x = w / 2 + s * 30 + Math.cos(t * s) * rr;
        const y = h / 2 + Math.sin(t) * rr * 0.75;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

/* ───────────── PERGAMINO Y CARTELES ───────────── */

export function parchment(seed = 9) {
  return make(
    `parchment:${seed}`,
    [256, 320],
    (ctx, w, h, rnd) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.75);
      g.addColorStop(0, '#f1e2b8');
      g.addColorStop(0.7, '#dcc38c');
      g.addColorStop(1, '#8a6a3a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7a1a1a';
      ctx.fillRect(30, 34, 120 + rnd() * 60, 12);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = 'rgba(58,40,20,0.75)';
        ctx.fillRect(30, 70 + i * 24, 80 + rnd() * 110, 5);
      }
      // "!" de misión
      ctx.fillStyle = '#c98a1a';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText('!', w - 50, 70);
    },
    seed,
  );
}

/** Tablón de cartel con texto pintado (se regenera por idioma). */
export function signBoard(text: string, key: string) {
  return make(`sign:${key}:${text}`, [512, 128], (ctx, w, h, rnd) => {
    const g = vGrad(ctx, 0, h, '#a8743e', '#5a3518');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 10; k++) {
      ctx.strokeStyle = 'rgba(50,25,10,0.3)';
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const y = rnd() * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w / 3, y + 6, (2 * w) / 3, y - 6, w, y + 3);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(30,15,5,0.8)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.font = '700 58px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#2a1508';
    ctx.strokeText(text, w / 2, h / 2 + 4);
    ctx.fillStyle = '#f6e2b0';
    ctx.fillText(text, w / 2, h / 2 + 4);
  });
}

/* ───────────── PINO (corteza y agujas) ───────────── */

/** Corteza de conífera: placas verticales con grietas profundas y filo de luz pintado. */
export function bark({ base = '#5a3a26', seed = 31 }: { base?: string; seed?: number } = {}) {
  return make(
    `bark:${base}:${seed}`,
    [256, 512],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      // placas
      for (let x = 0; x < w; x += 18 + rnd() * 14) {
        let y = -20;
        while (y < h) {
          const ph = 30 + rnd() * 60;
          const pw = 14 + rnd() * 16;
          const tint = (rnd() - 0.5) * 0.3;
          ctx.fillStyle = vGrad(ctx, y, y + ph, shade(base, 0.25 + tint), shade(base, -0.35 + tint));
          wrapX(w, x, pw, (xx) => ctx.fillRect(xx, y, pw, ph));
          y += ph + 2;
        }
      }
      // grietas verticales
      for (let k = 0; k < 22; k++) {
        let x = rnd() * w;
        ctx.strokeStyle = shade(base, -0.8, 0.85);
        ctx.lineWidth = 2 + rnd() * 3;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        for (let y = 0; y <= h; y += 24) {
          x += (rnd() - 0.5) * 8;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // vetas de luz
      for (let k = 0; k < 60; k++) {
        ctx.fillStyle = shade(base, 0.55, 0.25);
        ctx.fillRect(rnd() * w, rnd() * h, 2, 8 + rnd() * 20);
      }
    },
    seed,
  );
}

/** Agujas de pino pintadas: degradado oscuro abajo/claro arriba y trazos en abanico hacia las puntas. */
export function needles({ base = '#2f5e34', seed = 32 }: { base?: string; seed?: number } = {}) {
  return make(
    `needles:${base}:${seed}`,
    [256, 256],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = vGrad(ctx, 0, h, shade(base, 0.35), shade(base, -0.55));
      ctx.fillRect(0, 0, w, h);
      // ramilletes: trazos diagonales que bajan hacia el borde de la falda
      for (let i = 0; i < 520; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const l = 10 + rnd() * 22;
        const a = Math.PI / 2 + (rnd() - 0.5) * 0.9;
        const lightness = 0.5 - y / h; // más luz arriba
        ctx.strokeStyle = rnd() > 0.35 ? shade(base, lightness * 0.9 + (rnd() - 0.5) * 0.2, 0.55) : shade(base, -0.6, 0.5);
        ctx.lineWidth = 1.5 + rnd() * 2;
        wrapX(w, x, l, (xx) => {
          ctx.beginPath();
          ctx.moveTo(xx, y);
          ctx.lineTo(xx + Math.cos(a) * l, y + Math.sin(a) * l);
          ctx.stroke();
        });
      }
      // toques de luz de luna (azulados) arriba
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = 'rgba(170,210,190,0.25)';
        ctx.fillRect(rnd() * w, rnd() * h * 0.4, 3, 6);
      }
    },
    seed,
  );
}
