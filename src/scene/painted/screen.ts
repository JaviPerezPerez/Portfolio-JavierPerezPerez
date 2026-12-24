import { make } from './textures';

/** Terminal del monitor: código real y legible, panel de estado y un sello arcano. */
const CODE: [string, string][][] = [
  [['k', 'export async function '], ['f', 'summon'], ['p', '(quest'], ['o', ': '], ['t', 'Quest'], ['p', ') {']],
  [['c', '  // toda gran misión empieza por entenderla']],
  [['k', '  const '], ['p', 'party'], ['o', ' = '], ['k', 'await '], ['f', 'gather'], ['p', "(["], ['s', "'java'"], ['p', ', '], ['s', "'python'"], ['p', ', '], ['s', "'react'"], ['p', ']);']],
  [['k', '  const '], ['p', 'plan'], ['o', '  = '], ['f', 'design'], ['p', '(quest.problem, party);']],
  [],
  [['k', '  for '], ['p', '('], ['k', 'const '], ['p', 'step '], ['k', 'of '], ['p', 'plan) {']],
  [['k', '    await '], ['f', 'build'], ['p', '(step);']],
  [['k', '    await '], ['f', 'test'], ['p', '(step);   '], ['c', '// siempre']],
  [['p', '  }']],
  [['k', '  return '], ['f', 'deploy'], ['p', '(plan);']],
  [['p', '}']],
];
const INK: Record<string, string> = { k: '#d9a45a', f: '#7fe0d4', p: '#c9d6d8', o: '#8fa3ad', t: '#b7a2ec', s: '#a8c98a', c: '#5d7a80' };

export function terminalScreen() {
  return make('terminal', [1024, 576], (ctx, w, h, rnd) => {
    const g = ctx.createRadialGradient(w * 0.45, h * 0.42, 60, w / 2, h / 2, w * 0.68);
    g.addColorStop(0, '#0d2a33');
    g.addColorStop(0.6, '#071820');
    g.addColorStop(1, '#030a10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // barra superior
    ctx.fillStyle = 'rgba(127,224,212,0.09)';
    ctx.fillRect(0, 0, w, 44);
    ctx.font = '600 20px ui-monospace, Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9a45a';
    ctx.fillText('◆ grimorio/quest.ts', 26, 23);
    ctx.fillStyle = '#5d8a90';
    ctx.textAlign = 'right';
    ctx.fillText('main ✓', w - 26, 23);
    ctx.textAlign = 'left';
    // código
    ctx.font = '500 25px ui-monospace, Consolas, monospace';
    CODE.forEach((line, i) => {
      const y = 84 + i * 36;
      ctx.fillStyle = '#35545a';
      ctx.fillText(String(i + 1).padStart(2, ' '), 24, y);
      let x = 76;
      for (const [kind, text] of line) {
        ctx.fillStyle = INK[kind];
        ctx.fillText(text, x, y);
        x += ctx.measureText(text).width;
      }
    });
    // consola
    ctx.strokeStyle = 'rgba(127,224,212,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 494);
    ctx.lineTo(w, 494);
    ctx.stroke();
    ctx.fillStyle = '#a8c98a';
    ctx.fillText('✓ build  ✓ tests', 26, 536);
    ctx.fillStyle = '#d9a45a';
    ctx.fillText('javier@estancia:~$', 330, 536);
    // sello rúnico de fondo, abajo a la derecha
    ctx.save();
    ctx.translate(w - 150, 330);
    ctx.strokeStyle = 'rgba(127,224,212,0.22)';
    for (const r of [112, 98, 58]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      ctx.save();
      ctx.rotate((i / 24) * Math.PI * 2);
      glyph(ctx, 0, -105, 5, rnd);
      ctx.restore();
    }
    for (const o of [0, Math.PI]) {
      ctx.beginPath();
      for (let k = 0; k < 4; k++) ctx.lineTo(Math.sin(o + (k * Math.PI * 2) / 3) * 98, -Math.cos(o + (k * Math.PI * 2) / 3) * 98);
      ctx.stroke();
    }
    ctx.restore();
  });
}

/** Runa inventada: un asta y dos o tres trazos angulosos (no reproduce ningún alfabeto real). */
export function glyph(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rnd: () => number) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y + s);
  const strokes = 2 + Math.floor(rnd() * 2);
  for (let k = 0; k < strokes; k++) {
    const y0 = y + (rnd() * 2 - 1) * s * 0.8;
    const side = rnd() > 0.5 ? 1 : -1;
    ctx.moveTo(x, y0);
    ctx.lineTo(x + side * s * 0.72, y0 + (rnd() > 0.5 ? 1 : -1) * s * 0.55);
    if (rnd() > 0.6) ctx.lineTo(x, y0 + s * (rnd() > 0.5 ? 0.9 : -0.9) * 0.9);
  }
  ctx.stroke();
}

/** Tira de 32 runas blancas sobre negro: la leen los círculos del grimorio. */
export function runeStrip() {
  return make(
    'runes',
    [2048, 64],
    (ctx, w, h, rnd) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < 32; i++) glyph(ctx, i * 64 + 32, 32, 21, rnd);
    },
    6,
  );
}
