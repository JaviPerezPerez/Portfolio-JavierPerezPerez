import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, LatheGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useBaked } from '../models/useBaked';
import { BOARD_ATLAS, BOARD_SCALE, SHEETS, questAtlas, type Sheet } from '../painted/parchments';
import { useFontsReady } from '../useFontsReady';
import { C } from '../palette';

/** Hoja con los extremos enrollados y una ligera ondulación, con UV a su recorte del atlas. */
function sheetGeometry(s: Sheet, index: number) {
  const NX = 6;
  const NY = 18;
  const [px, py, pw, ph] = s.px;
  const w = pw * BOARD_SCALE;
  const h = ph * BOARD_SCALE;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const [c, sn] = [Math.cos(s.rot), Math.sin(s.rot)];
  for (let j = 0; j <= NY; j++) {
    for (let i = 0; i <= NX; i++) {
      const u = i / NX;
      const v = j / NY;
      const x = (u - 0.5) * w;
      const y = (0.5 - v) * h;
      // abajo se enrolla más que arriba; las esquinas se despegan
      const roll = Math.max(0, (v - 0.8) / 0.2) ** 2 * s.curl + Math.max(0, (0.1 - v) / 0.1) ** 2 * s.curl * 0.35;
      const corner = Math.abs(u - 0.5) * 2 * Math.abs(v - 0.5) * 2;
      const z = s.z + roll + corner ** 3 * 0.018 + Math.sin(u * 5 + index) * Math.sin(v * 4 + index * 2) * 0.004;
      pos.push(s.at[0] + x * c - y * sn, s.at[1] + x * sn + y * c - roll * 0.3 * (v > 0.5 ? -1 : 1), z);
      uv.push((px + u * pw) / BOARD_ATLAS.w, 1 - (py + v * ph) / BOARD_ATLAS.h);
      if (i < NX && j < NY) {
        const a = j * (NX + 1) + i;
        idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Punto donde se clava cada hoja (centro del borde superior). */
const pinOf = (s: Sheet) => {
  const d = s.px[3] * BOARD_SCALE * 0.47;
  return new Vector3(s.at[0] - Math.sin(s.rot) * d, s.at[1] + Math.cos(s.rot) * d, s.z + 0.006);
};

/**
 * Tablón de misiones (habilidades): marco tallado y tejadillo de Blender
 * (blender/assets/questboard.py); aquí, los pergaminos ilustrados (un atlas, una malla), las
 * chinchetas, los lacres y el hilo rojo que une las pistas.
 */
export function QuestBoard() {
  const fonts = useFontsReady();
  const atlas = useMemo(() => questAtlas(fonts), [fonts]);

  const { papers, pins, wax, thread } = useMemo(() => {
    const papers = mergeGeometries(SHEETS.map(sheetGeometry));
    const pinShape = new LatheGeometry([new Vector2(0.005, 0), new Vector2(0.013, 0.004), new Vector2(0.013, 0.01), new Vector2(0.008, 0.018), new Vector2(0, 0.02)], 10).rotateX(Math.PI / 2);
    const pins = mergeGeometries(SHEETS.map((s) => pinShape.clone().translate(...pinOf(s).toArray())));
    // lacre: disco de borde irregular con el sello hundido
    const waxShape = new LatheGeometry([new Vector2(0.034, 0), new Vector2(0.029, 0.01), new Vector2(0.019, 0.012), new Vector2(0.015, 0.006), new Vector2(0, 0.006)], 18);
    const p = waxShape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 1 + 0.1 * Math.sin(a * 3) + 0.06 * Math.sin(a * 5 + 1);
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    waxShape.rotateX(Math.PI / 2).computeVertexNormals();
    const spots: [number, number, number][] = [
      [0.02, 0.9, 0.046],
      [0.58, 0.83, 0.05],
      [-0.33, 0.37, 0.052],
      [0.32, 0.37, 0.056],
    ];
    const wax = mergeGeometries(spots.map((s) => waxShape.clone().translate(...s)));
    // hilo: cuelga un poco entre chincheta y chincheta
    const strand = (order: number[]) => {
      const pts: Vector3[] = [];
      order.forEach((k, i) => {
        const a = pinOf(SHEETS[k]).add(new Vector3(0, 0, 0.012));
        pts.push(a);
        if (i === order.length - 1) return;
        const b = pinOf(SHEETS[order[i + 1]]).add(new Vector3(0, 0, 0.012));
        pts.push(a.clone().lerp(b, 0.5).add(new Vector3(0, -0.022, 0.022)));
      });
      return new TubeGeometry(new CatmullRomCurve3(pts, false, 'centripetal'), 50, 0.0028, 5);
    };
    const thread = mergeGeometries([strand([0, 6, 1]), strand([2, 3, 4, 5])]);
    pinShape.dispose();
    waxShape.dispose();
    return { papers, pins, wax, thread };
  }, []);
  useEffect(
    () => () => {
      for (const g of [papers, pins, wax, thread]) g.dispose();
    },
    [papers, pins, wax, thread],
  );

  return (
    <group>
      <primitive object={useBaked('questboard')} />
      {/* sombra de contacto: la misma malla, desplazada y en negro */}
      <mesh geometry={papers} position={[0.012, -0.016, -0.007]} renderOrder={1}>
        <meshBasicMaterial map={atlas} color="#000000" alphaTest={0.5} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh geometry={papers} receiveShadow renderOrder={2}>
        <meshStandardMaterial map={atlas} alphaTest={0.5} side={DoubleSide} roughness={0.92} envMapIntensity={0.5} />
      </mesh>
      <mesh geometry={pins}>
        <meshStandardMaterial color="#b08a4a" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh geometry={wax}>
        <meshStandardMaterial color="#7a1a20" roughness={0.3} />
      </mesh>
      <mesh geometry={thread}>
        <meshStandardMaterial color={C.cord} roughness={0.9} />
      </mesh>
    </group>
  );
}
