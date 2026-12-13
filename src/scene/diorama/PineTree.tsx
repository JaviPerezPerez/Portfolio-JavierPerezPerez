import { useMemo } from 'react';
import { BufferAttribute, ConeGeometry, CylinderGeometry, DoubleSide, type BufferGeometry } from 'three';
import { seeded } from '../palette';
import { bark, needles } from '../painted/textures';

type V3 = [number, number, number];

/**
 * Conífera estilo WoW Classic (pinos de Elwynn/Tirisfal), hecha en código.
 *
 * - Tronco de 7 caras con los vértices desplazados (perfil irregular, nada de cilindro liso).
 * - Copa de "faldas" cónicas escalonadas: el borde inferior de cada falda alterna
 *   puntas largas y cortas y cae hacia abajo (las ramas en sierra de WoW).
 * - Sombra pintada con colores de vértice (oscuro bajo cada falda, luz en las puntas)
 *   + textura de agujas pintada. Material Lambert facetado: mate, sin brillo plástico.
 */

const TIERS = 6;

/**
 * Ruido determinista por POSICIÓN (no por índice): los vértices duplicados de la costura
 * de conos/cilindros reciben el mismo desplazamiento y la malla no se abre.
 */
function hash(x: number, y: number, z: number, k = 0) {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + k * 19.19) * 43758.5453;
  return v - Math.floor(v);
}

function jitter(geo: BufferGeometry, amount: number, k: number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    p.setXYZ(i, x + (hash(x, y, z, k) - 0.5) * amount, y + (hash(x, y, z, k + 1) - 0.5) * amount * 0.6, z + (hash(x, y, z, k + 2) - 0.5) * amount);
  }
}

/** Una falda de agujas: cono de 8 lados con borde dentado y caído + oclusión pintada. */
function skirt(radius: number, height: number, k: number) {
  const g = new ConeGeometry(radius, height, 9, 2, true);
  const p = g.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const yBottom = -height / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const ang = Math.atan2(z, x);
    if (Math.abs(y - yBottom) < 1e-4) {
      // borde: puntas alternas, más largas y caídas
      const tip = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 18) % 2 === 0 ? 1.18 : 0.86;
      const r = Math.hypot(x, z) * (tip + (hash(x, y, z, k) - 0.5) * 0.08);
      p.setXYZ(i, Math.cos(ang) * r, y - (tip > 1 ? 0.28 : 0.05) - hash(x, y, z, k + 1) * 0.1, Math.sin(ang) * r);
    } else if (y > yBottom && y < height / 2 - 1e-4) {
      // anillo intermedio: algo hundido para que la falda tenga "comba"
      p.setXYZ(i, x * 0.92 + (hash(x, y, z, k) - 0.5) * 0.08, y, z * 0.92 + (hash(x, y, z, k + 2) - 0.5) * 0.08);
    }
    // luz pintada: más clara arriba, sombra en el borde inferior
    const t = (y - yBottom) / height; // 0 abajo → 1 arriba
    const light = 0.5 + t * 0.6;
    colors[i * 3] = light * 0.95;
    colors[i * 3 + 1] = light;
    colors[i * 3 + 2] = light * 0.9;
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

export function PineTree({ position, scale = 1, seed = 5 }: { position: V3; scale?: number; seed?: number }) {
  const { trunk, tiers, barkTex, needleTex } = useMemo(() => {
    const rnd = seeded(seed);
    const trunk = new CylinderGeometry(0.16, 0.42, 5.2, 7, 5);
    jitter(trunk, 0.07, seed);
    trunk.computeVertexNormals();
    trunk.translate(0, 2.6, 0);

    const tiers = Array.from({ length: TIERS }, (_, i) => {
      const f = i / (TIERS - 1);
      const r = 2.05 - f * 1.45;
      const h = 1.85 - f * 0.55;
      const y = 1.9 + i * 0.86 + h / 2;
      return { geo: skirt(r, h, seed + i * 3), y, rot: rnd() * Math.PI, tilt: (rnd() - 0.5) * 0.08 };
    });
    // punta
    tiers.push({ geo: skirt(0.4, 1.1, seed + 99), y: 1.9 + TIERS * 0.86 + 0.35, rot: 0, tilt: 0 });

    const barkTex = bark({ base: '#94623e' }).clone();
    barkTex.repeat.set(2, 3);
    barkTex.needsUpdate = true;
    const needleTex = needles({ base: '#5c9e4c' }).clone();
    needleTex.repeat.set(3, 1);
    needleTex.needsUpdate = true;
    return { trunk, tiers, barkTex, needleTex };
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={trunk} castShadow receiveShadow>
        <meshLambertMaterial map={barkTex} emissiveMap={barkTex} emissive="#ffffff" emissiveIntensity={0.22} flatShading />
      </mesh>
      {/* raíces que asoman del suelo */}
      {[0, 1.6, 3.1, 4.6].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.38, 0.12, Math.sin(a) * 0.38]} rotation={[0, -a, -1.15]} castShadow>
          <coneGeometry args={[0.13, 0.7, 5]} />
          <meshLambertMaterial map={barkTex} emissiveMap={barkTex} emissive="#ffffff" emissiveIntensity={0.22} flatShading />
        </mesh>
      ))}
      {tiers.map((t, i) => (
        <mesh key={i} geometry={t.geo} position={[0, t.y, 0]} rotation={[t.tilt, t.rot, -t.tilt]} castShadow receiveShadow>
          <meshLambertMaterial map={needleTex} emissiveMap={needleTex} emissive="#ffffff" emissiveIntensity={0.28} vertexColors flatShading side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
