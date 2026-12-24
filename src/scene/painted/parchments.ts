import { glyph } from './screen';
import { make } from './textures';

type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;

const INK = '#2b1a10';
const RED = '#7a2018';
const GOLD = '#96702c';
const BLUE = '#2c4a62';

/** Papel viejo: manchas, fibras y cantos tostados. Se pinta dentro del recorte activo. */
function paper(ctx: Ctx, x: number, y: number, w: number, h: number, rnd: Rnd, tone: [string, string, string] = ['#d6bd8a', '#b8975e', '#6e4c26']) {
  const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.45, Math.min(w, h) * 0.12, x + w / 2, y + h / 2, Math.hypot(w, h) * 0.56);
  g.addColorStop(0, tone[0]);
  g.addColorStop(0.68, tone[1]);
  g.addColorStop(1, tone[2]);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 26; i++) {
    const r = 8 + rnd() * Math.min(w, h) * 0.2;
    const cx = x + rnd() * w;
    const cy = y + rnd() * h;
    const s = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    s.addColorStop(0, `rgba(92,58,24,${0.04 + rnd() * 0.12})`);
    s.addColorStop(1, 'rgba(92,58,24,0)');
    ctx.fillStyle = s;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.lineWidth = 1;
  for (let i = 0; i < (w * h) / 500; i++) {
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,240,205,0.13)' : 'rgba(60,34,12,0.13)';
    const fx = x + rnd() * w;
    const fy = y + rnd() * h;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + (rnd() - 0.5) * 16, fy + (rnd() - 0.5) * 5);
    ctx.stroke();
  }
}

/** Renglones de escritura inventada: trazos con ritmo de palabra. */
function script(ctx: Ctx, x: number, y: number, w: number, lines: number, step: number, rnd: Rnd, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let l = 0; l < lines; l++) {
    let px = x;
    const end = x + w * (l === lines - 1 ? 0.35 + rnd() * 0.4 : 0.92 + rnd() * 0.08);
    while (px < end) {
      const word = Math.min(step * (0.8 + rnd() * 2.6), end - px);
      ctx.lineWidth = step * 0.1;
      ctx.beginPath();
      ctx.moveTo(px, y + l * step);
      for (let q = 0; q < word; q += step * 0.17) ctx.lineTo(px + q, y + l * step + (rnd() - 0.5) * step * (rnd() > 0.86 ? 0.8 : 0.36));
      ctx.stroke();
      px += word + step * 0.36;
    }
  }
}

function circle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function runeWheel(ctx: Ctx, x: number, y: number, r: number, rnd: Rnd, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.018;
  for (const k of [1, 0.82, 0.5, 0.2]) circle(ctx, x, y, r * k);
  for (let i = 0; i < 20; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i / 20) * Math.PI * 2);
    glyph(ctx, 0, -r * 0.91, r * 0.055, rnd);
    ctx.restore();
  }
  for (const o of [0, Math.PI / 4]) {
    ctx.beginPath();
    for (let k = 0; k <= 4; k++) ctx.lineTo(x + Math.cos(o + (k * Math.PI) / 2) * r * 0.82, y + Math.sin(o + (k * Math.PI) / 2) * r * 0.82);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? RED : GOLD;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Dragón serpentino a pluma: cuerpo en S con escamas y crin. */
function wyrm(ctx: Ctx, x: number, y: number, w: number, color: string) {
  const at = (t: number) => [x + t * w, y + Math.sin(t * 8.4) * w * 0.13 * (0.5 + t * 0.6)] as const;
  for (let i = 0; i < 90; i++) {
    const t = i / 90;
    const [px, py] = at(t);
    const r = w * 0.036 * Math.sin(Math.PI * Math.min(t * 0.9 + 0.1, 1)) ** 0.6;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    if (i % 5 === 0) {
      ctx.beginPath();
      ctx.moveTo(px - r * 0.6, py - r * 0.6);
      ctx.lineTo(px - r * 0.8, py - r * 2.1);
      ctx.lineTo(px + r * 0.6, py - r * 0.6);
      ctx.fill();
    }
  }
  const [hx, hy] = at(1);
  const s = w * 0.05;
  ctx.beginPath();
  ctx.moveTo(hx - s, hy - s * 0.8);
  ctx.lineTo(hx + s * 1.9, hy - s * 0.1);
  ctx.lineTo(hx + s * 0.6, hy + s * 0.35);
  ctx.lineTo(hx + s * 1.5, hy + s * 0.75);
  ctx.lineTo(hx - s * 0.6, hy + s);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.24;
  for (const k of [0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(hx - s * k, hy - s * 0.6);
    ctx.quadraticCurveTo(hx - s * (1 + k), hy - s * 1.6, hx - s * (2.6 + k), hy - s * 2);
    ctx.stroke();
  }
}

/* ───────────── Grimorio: las dos páginas ───────────── */

export function grimoirePages() {
  return make(
    'grimoire-pages',
    [1536, 1056],
    (ctx, w, h, rnd) => {
      for (const side of [0, 1]) {
        const x = side * (w / 2);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, 0, w / 2, h);
        ctx.clip();
        paper(ctx, x, 0, w / 2, h, rnd, ['#dcc696', '#c0a26a', '#80592e']);
        ctx.restore();
        // orla doble con florones
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 5;
        ctx.strokeRect(x + 52, 50, w / 2 - 104, h - 100);
        ctx.strokeStyle = RED;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 64, 62, w / 2 - 128, h - 124);
        for (const cx of [x + 52, x + w / 2 - 52])
          for (const cy of [50, h - 50]) {
            ctx.fillStyle = GOLD;
            for (let p = 0; p < 4; p++) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, 20, 7, (p * Math.PI) / 4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
      }
      // página izquierda: sello, dragón y texto
      runeWheel(ctx, 384, 330, 205, rnd);
      wyrm(ctx, 235, 330, 270, RED);
      ctx.fillStyle = RED;
      ctx.fillRect(110, 600, 96, 96);
      ctx.fillStyle = '#dcc696';
      ctx.font = '700 84px Cinzel, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('J', 158, 652);
      script(ctx, 226, 616, 420, 3, 34, rnd);
      script(ctx, 112, 722, 534, 7, 34, rnd);
      // página derecha: la isla flotante dibujada a pluma, con anotaciones
      const ox = w / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = RED;
      ctx.font = '700 44px Cinzel, Georgia, serif';
      ctx.fillText('OPERA', ox + 384, 122);
      script(ctx, ox + 112, 176, 540, 3, 32, rnd);
      const ix = ox + 384;
      const iy = 440;
      ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(44,74,98,0.2)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ix - 205, iy);
      ctx.lineTo(ix - 130, iy + 92);
      ctx.lineTo(ix - 70, iy + 110);
      ctx.lineTo(ix - 8, iy + 196);
      ctx.lineTo(ix + 52, iy + 118);
      ctx.lineTo(ix + 136, iy + 88);
      ctx.lineTo(ix + 205, iy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ix, iy, 205, 46, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9d9558';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b08d56';
      ctx.fillRect(ix - 74, iy - 92, 148, 92);
      ctx.strokeRect(ix - 74, iy - 92, 148, 92);
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.moveTo(ix - 118, iy - 96);
      ctx.quadraticCurveTo(ix - 50, iy - 104, ix, iy - 168);
      ctx.quadraticCurveTo(ix + 50, iy - 104, ix + 118, iy - 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2;
      for (const [ax, ay, bx, by] of [
        [-250, -120, -90, -110],
        [250, -60, 80, -40],
        [230, 130, 60, 110],
      ]) {
        ctx.beginPath();
        ctx.moveTo(ix + ax, iy + ay);
        ctx.lineTo(ix + bx, iy + by);
        ctx.stroke();
        script(ctx, ix + ax - (ax > 0 ? 30 : 40), iy + ay - 14, 70, 1, 18, rnd);
      }
      script(ctx, ox + 112, 710, 540, 4, 34, rnd);
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 13; i++) glyph(ctx, ox + 130 + i * 42, 900, 15, rnd);
      // sombra del lomo
      const g = ctx.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0);
      g.addColorStop(0, 'rgba(30,14,6,0)');
      g.addColorStop(0.5, 'rgba(30,14,6,0.72)');
      g.addColorStop(1, 'rgba(30,14,6,0)');
      ctx.fillStyle = g;
      ctx.fillRect(w / 2 - 90, 0, 180, h);
    },
    17,
  );
}

/* ───────────── Tablón: atlas con todos los papeles ───────────── */

export const BOARD_ATLAS = { w: 2048, h: 1536 } as const;

export interface Sheet {
  /** recorte en el atlas (px) */
  px: [number, number, number, number];
  /** centro en el tablón, giro y profundidad (m); el tamaño sale del recorte */
  at: [number, number];
  rot: number;
  z: number;
  /** enrollado de los extremos superior/inferior (m) */
  curl: number;
  draw: (ctx: Ctx, w: number, h: number, rnd: Rnd) => void;
}

/** Metros por píxel del atlas. */
export const BOARD_SCALE = 0.00072;

function title(ctx: Ctx, text: string, x: number, y: number, size: number, color = RED) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px Cinzel, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Aviso de gremio: un emblema, el nombre de la técnica, unos renglones y la recompensa. */
function notice(name: string, emblem: (ctx: Ctx, x: number, y: number, r: number) => void) {
  return (ctx: Ctx, w: number, h: number, rnd: Rnd) => {
    title(ctx, name, w / 2, h * 0.14, Math.min(w * 0.15, (w * 1.15) / name.length));
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.215);
    ctx.lineTo(w * 0.82, h * 0.215);
    ctx.stroke();
    emblem(ctx, w / 2, h * 0.43, w * 0.23);
    script(ctx, w * 0.15, h * 0.68, w * 0.7, 3, h * 0.062, rnd);
    ctx.fillStyle = GOLD;
    for (const k of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.arc(w / 2 + k * w * 0.1, h * 0.9, w * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
  };
}

const atom = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = r * 0.09;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.38, (k * Math.PI) / 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
};

const cauldron = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.85, y);
  ctx.quadraticCurveTo(x - r * 0.75, y + r * 0.95, x, y + r * 0.95);
  ctx.quadraticCurveTo(x + r * 0.75, y + r * 0.95, x + r * 0.85, y);
  ctx.fill();
  ctx.fillRect(x - r, y - r * 0.1, r * 2, r * 0.17);
  ctx.strokeStyle = RED;
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.moveTo(x + k * r, y - r * 0.28);
    ctx.bezierCurveTo(x + k * r + r * 0.28, y - r * 0.5, x + k * r - r * 0.28, y - r * 0.75, x + k * r, y - r);
    ctx.stroke();
  }
};

const serpent = (ctx: Ctx, x: number, y: number, r: number) => wyrm(ctx, x - r, y, r * 1.8, '#2f4a30');

/** Mapa: archipiélago con ruta punteada, rosa de los vientos y monstruo marino. */
function map(ctx: Ctx, w: number, h: number, rnd: Rnd) {
  ctx.strokeStyle = 'rgba(44,74,98,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.05, (h * i) / 7);
    ctx.lineTo(w * 0.95, (h * i) / 7);
    ctx.stroke();
  }
  const isles: [number, number, number, number][] = [
    [0.13, 0.62, 0.05, 1.4],
    [0.2, 0.8, 0.035, 0.9],
    [0.3, 0.6, 0.045, 1],
    [0.43, 0.5, 0.085, 0.72],
    [0.58, 0.63, 0.07, 1],
    [0.78, 0.52, 0.06, 1.9],
    [0.86, 0.28, 0.05, 1.3],
  ];
  isles.forEach(([ix, iy, ir, k]) => {
    ctx.beginPath();
    for (let a = 0; a <= 16; a++) {
      const t = (a / 16) * Math.PI * 2;
      const r = ir * w * (0.78 + rnd() * 0.36);
      ctx.lineTo(ix * w + Math.cos(t) * r, iy * h + Math.sin(t) * r * k);
    }
    ctx.closePath();
    ctx.fillStyle = '#8c7a42';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath(); // montaña
    ctx.moveTo(ix * w - 14, iy * h + 8);
    ctx.lineTo(ix * w, iy * h - 16);
    ctx.lineTo(ix * w + 14, iy * h + 8);
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  ctx.setLineDash([12, 11]);
  ctx.strokeStyle = RED;
  ctx.lineWidth = 5;
  ctx.beginPath();
  isles.forEach(([ix, iy], i) => (i ? ctx.lineTo(ix * w, iy * h + 22) : ctx.moveTo(ix * w, iy * h + 22)));
  ctx.stroke();
  ctx.setLineDash([]);
  const [cx, cy, r] = [w * 0.14, h * 0.26, h * 0.13];
  for (let k = 0; k < 8; k++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((k * Math.PI) / 4);
    ctx.fillStyle = k % 2 ? GOLD : INK;
    ctx.beginPath();
    ctx.moveTo(0, -r * (k % 2 ? 0.6 : 1.05));
    ctx.lineTo(r * 0.13, 0);
    ctx.lineTo(-r * 0.13, 0);
    ctx.fill();
    ctx.restore();
  }
  wyrm(ctx, w * 0.5, h * 0.24, w * 0.2, BLUE);
  title(ctx, 'WEB · RUTAS', w * 0.66, h * 0.88, h * 0.088, INK);
}

/** Plano de arquitectura: cliente, API, servicios y datos. */
function blueprint(ctx: Ctx, w: number, h: number, rnd: Rnd) {
  title(ctx, 'FULL STACK', w / 2, h * 0.12, w * 0.082);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  const box = (x: number, y: number, bw: number, bh: number, label: string, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * w, y * h, bw * w, bh * h);
    ctx.strokeRect(x * w, y * h, bw * w, bh * h);
    title(ctx, label, (x + bw / 2) * w, (y + bh / 2) * h, w * 0.05, INK);
  };
  const line = (...p: number[]) => {
    ctx.beginPath();
    for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i] * w, p[i + 1] * h);
    ctx.stroke();
  };
  line(0.5, 0.36, 0.5, 0.47);
  line(0.5, 0.6, 0.5, 0.665, 0.25, 0.665, 0.25, 0.73);
  line(0.5, 0.665, 0.75, 0.665, 0.75, 0.73);
  box(0.28, 0.23, 0.44, 0.13, 'REACT', 'rgba(44,74,98,0.28)');
  box(0.28, 0.47, 0.44, 0.13, 'API REST', 'rgba(122,32,24,0.26)');
  box(0.08, 0.73, 0.34, 0.13, 'SQL', 'rgba(150,112,44,0.36)');
  box(0.58, 0.73, 0.34, 0.13, 'DOCKER', 'rgba(47,74,48,0.3)');
  script(ctx, w * 0.1, h * 0.93, w * 0.5, 1, h * 0.045, rnd, RED);
}

function seal(ctx: Ctx, w: number, h: number, rnd: Rnd) {
  runeWheel(ctx, w / 2, h * 0.42, w * 0.36, rnd);
  script(ctx, w * 0.16, h * 0.83, w * 0.68, 2, h * 0.06, rnd);
}

function letter(ctx: Ctx, w: number, h: number, rnd: Rnd) {
  title(ctx, 'JAVA', w / 2, h * 0.13, w * 0.14);
  ctx.fillStyle = INK; // taza humeante
  const [x, y, r] = [w * 0.48, h * 0.4, w * 0.17];
  ctx.fillRect(x - r, y - r * 0.4, r * 2, r * 1.2);
  ctx.beginPath();
  ctx.arc(x, y + r * 0.8, r, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.24;
  circle(ctx, x + r * 1.15, y + r * 0.35, r * 0.42);
  ctx.strokeStyle = RED;
  ctx.lineWidth = r * 0.13;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(x + k * r, y - r * 0.65);
    ctx.bezierCurveTo(x + k * r + r * 0.3, y - r * 0.95, x + k * r - r * 0.3, y - r * 1.2, x + k * r, y - r * 1.5);
    ctx.stroke();
  }
  script(ctx, w * 0.14, h * 0.63, w * 0.72, 5, h * 0.052, rnd);
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) glyph(ctx, w * 0.2 + i * w * 0.12, h * 0.94, w * 0.032, rnd);
}

export const SHEETS: Sheet[] = [
  { px: [20, 20, 1010, 640], at: [-0.33, 1.06], rot: 0.025, z: 0.036, curl: 0.05, draw: map },
  { px: [1060, 20, 520, 700], at: [0.44, 1.02], rot: -0.045, z: 0.038, curl: 0.045, draw: letter },
  { px: [20, 700, 560, 720], at: [-0.5, 0.56], rot: 0.05, z: 0.044, curl: 0.04, draw: blueprint },
  { px: [610, 700, 400, 500], at: [-0.06, 0.62], rot: -0.07, z: 0.052, curl: 0.03, draw: notice('PYTHON', serpent) },
  { px: [1060, 760, 400, 520], at: [0.235, 0.5], rot: 0.06, z: 0.046, curl: 0.03, draw: notice('REACT', atom) },
  { px: [1500, 760, 420, 470], at: [0.565, 0.53], rot: -0.03, z: 0.05, curl: 0.03, draw: notice('DEVOPS', cauldron) },
  { px: [1620, 20, 400, 480], at: [0.09, 0.98], rot: 0.1, z: 0.056, curl: 0.025, draw: seal },
];

/** Contorno roto a mano: cantos comidos, alguna muesca y una esquina doblada. */
function tornEdge(ctx: Ctx, w: number, h: number, rnd: Rnd) {
  const pts: [number, number][] = [];
  const side = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 13);
    let bite = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      if (rnd() > 0.965) bite = 14 + rnd() * 14;
      bite *= 0.6;
      const inset = 3 + rnd() * 6 + bite;
      const nx = -(y1 - y0) / Math.hypot(x1 - x0, y1 - y0);
      const ny = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0);
      pts.push([x0 + (x1 - x0) * t + nx * inset, y0 + (y1 - y0) * t + ny * inset]);
    }
  };
  side(0, 0, w, 0);
  side(w, 0, w, h);
  side(w, h, 0, h);
  side(0, h, 0, 0);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** `fonts` solo entra en la clave: al cargar Cinzel se repinta. */
export function questAtlas(fonts: boolean) {
  return make(
    `quest-atlas:${fonts}`,
    [BOARD_ATLAS.w, BOARD_ATLAS.h],
    (ctx, _w, _h, rnd) => {
      SHEETS.forEach((s, i) => {
        const [x, y, w, h] = s.px;
        ctx.save();
        ctx.translate(x, y);
        tornEdge(ctx, w, h, rnd);
        ctx.save();
        ctx.clip();
        const tone: [string, string, string] = i % 3 === 0 ? ['#d2b782', '#b08c54', '#63421f'] : i % 3 === 1 ? ['#dcc698', '#bd9e68', '#755129'] : ['#c9ab74', '#a27e48', '#573a1c'];
        paper(ctx, 0, 0, w, h, rnd, tone);
        // dobleces
        for (const fy of [0.34, 0.67]) {
          ctx.fillStyle = 'rgba(60,34,12,0.16)';
          ctx.fillRect(0, h * fy, w, 3);
          ctx.fillStyle = 'rgba(255,240,205,0.16)';
          ctx.fillRect(0, h * fy + 3, w, 2);
        }
        s.draw(ctx, w, h, rnd);
        ctx.restore();
        ctx.strokeStyle = 'rgba(52,28,10,0.55)';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.restore();
      });
    },
    23,
  );
}
