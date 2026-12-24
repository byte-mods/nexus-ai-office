/**
 * Reusable festival decoration primitives for the 3D office.
 * Everything here is procedural (no external models/textures) and driven by the same
 * still/frameloop rules as the rest of the office: animations stop when "Disable animations" is on.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { glowTexture, makeFestivalBannerTexture, useOwnTexture, type BannerPalette } from './textures';
import { useStill } from './motion';

export type V3 = [number, number, number];
export type Swag = { a: V3; b: V3; sag?: number; bulbs?: number };

export const MARIGOLD = ['#ff9f1c', '#ffbf3f', '#f97316', '#ffd166'];
export const LEAF_GREENS = ['#1f7a3f', '#2f8f3b', '#3da35d', '#166534'];

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sample a sagging string (quadratic Bezier) between two points. */
export function swagPoints(a: V3, b: V3, sag: number, segments = 24): V3[] {
  const pts: V3[] = [];
  const cx = (a[0] + b[0]) / 2;
  const cy = (a[1] + b[1]) / 2 - sag * 2;
  const cz = (a[2] + b[2]) / 2;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const u = 1 - t;
    pts.push([
      u * u * a[0] + 2 * u * t * cx + t * t * b[0],
      u * u * a[1] + 2 * u * t * cy + t * t * b[1],
      u * u * a[2] + 2 * u * t * cz + t * t * b[2],
    ]);
  }
  return pts;
}

/* ==========================================================================
   Core building blocks
   ========================================================================== */

/** Thin dark string/wire segments. */
export function Wires({ segments, color = '#6b5a45', opacity = 0.5 }: { segments: Array<[V3, V3]>; color?: string; opacity?: number }) {
  const geometry = useMemo(() => {
    const arr = new Float32Array(segments.length * 6);
    segments.forEach(([a, b], i) => {
      arr.set(a, i * 6);
      arr.set(b, i * 6 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, [segments]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  if (!segments.length) return null;
  return (
    <lineSegments geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

/**
 * Soft glowing points (fairy bulbs, flames, sparkles).
 * Twinkle is per point via its vertex colour, so all bulbs share one draw call.
 */
export function GlowDots({
  points,
  colors,
  size = 0.6,
  opacity = 1,
  twinkle = false,
  speed = 2.6,
  additive = true,
  minBrightness = 0.55,
}: {
  points: V3[];
  colors: string | string[];
  size?: number;
  opacity?: number;
  twinkle?: boolean;
  speed?: number;
  additive?: boolean;
  minBrightness?: number;
}) {
  const still = useStill();
  const data = useMemo(() => {
    const n = points.length;
    const pos = new Float32Array(n * 3);
    const base = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const phases = new Float32Array(n);
    const colObj = new THREE.Color();
    const list = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < n; i++) {
      const p = points[i];
      pos[i * 3] = p[0];
      pos[i * 3 + 1] = p[1];
      pos[i * 3 + 2] = p[2];
      colObj.set(list.length ? list[i % list.length] : '#ffffff');
      base[i * 3] = colObj.r;
      base[i * 3 + 1] = colObj.g;
      base[i * 3 + 2] = colObj.b;
      col[i * 3] = colObj.r;
      col[i * 3 + 1] = colObj.g;
      col[i * 3 + 2] = colObj.b;
      phases[i] = (i * 2.399963) % (Math.PI * 2);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const colorAttr = new THREE.BufferAttribute(col, 3);
    geom.setAttribute('color', colorAttr);
    return { geom, base, phases, colAttr: colorAttr, n };
  }, [points, colors]);
  useEffect(() => () => data.geom.dispose(), [data]);

  useFrame(({ clock }) => {
    if (!twinkle) return;
    const t = still ? 0 : clock.elapsedTime;
    const { base, phases, colAttr, n } = data;
    const span = 1 - minBrightness;
    for (let i = 0; i < n; i++) {
      const wave = 0.5 + 0.5 * Math.sin(t * (speed + (i % 5) * 0.27) + phases[i]);
      const k = minBrightness + span * wave;
      colAttr.setXYZ(i, base[i * 3] * k, base[i * 3 + 1] * k, base[i * 3 + 2] * k);
    }
    colAttr.needsUpdate = true;
  });

  if (!points.length) return null;
  return (
    <points frustumCulled={false}>
      <primitive object={data.geom} attach="geometry" />
      <pointsMaterial
        map={glowTexture()}
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity}
        vertexColors
        depthWrite={false}
        blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
      />
    </points>
  );
}

export type BeadRadii = number | number[] | Array<[number, number, number]>;

/** A single instanced mesh of coloured beads/spheres — flowers, leaves, ornaments, petals. */
export function Beads({
  points,
  colors,
  radii = 0.1,
  rotations,
  material = 'standard',
  roughness = 0.62,
  metalness = 0.05,
  opacity = 1,
}: {
  points: V3[];
  colors: string | string[];
  radii?: BeadRadii;
  rotations?: V3[];
  material?: 'standard' | 'basic';
  roughness?: number;
  metalness?: number;
  opacity?: number;
}) {
  const mesh = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 10, 7);
    const mat =
      material === 'basic'
        ? new THREE.MeshBasicMaterial({ toneMapped: false, transparent: opacity < 1, opacity })
        : new THREE.MeshStandardMaterial({ roughness, metalness, transparent: opacity < 1, opacity });
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, points.length));
    m.frustumCulled = false;
    return m;
    // Material options are fixed for the lifetime of one bead set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [material, roughness, metalness, opacity]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh]
  );

  useLayoutEffect(() => {
    mesh.count = points.length;
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    const list = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      dummy.position.set(p[0], p[1], p[2]);
      if (rotations && rotations[i]) dummy.rotation.set(rotations[i][0], rotations[i][1], rotations[i][2]);
      else dummy.rotation.set(0, 0, 0);
      let sx: number;
      let sy: number;
      let sz: number;
      if (typeof radii === 'number') {
        sx = sy = sz = radii;
      } else if (radii.length && Array.isArray(radii[0])) {
        const r = (radii as Array<[number, number, number]>) [i] || [0.1, 0.1, 0.1];
        sx = r[0];
        sy = r[1];
        sz = r[2];
      } else if (radii.length === 3 && points.length !== 3) {
        // A single [x, y, z] scale shared by every bead.
        sx = radii[0] as number;
        sy = radii[1] as number;
        sz = radii[2] as number;
      } else {
        const r = (radii as number[])[i] ?? 0.1;
        sx = sy = sz = r;
      }
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      c.set(list.length ? list[i % list.length] : '#ffffff');
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, points, colors, radii, rotations]);

  if (!points.length) return null;
  return <primitive object={mesh} />;
}

/** Gentle pendulum sway around the parent origin. */
export function Sway({
  children,
  phase = 0,
  amount = 0.055,
  speed = 0.9,
  position,
  scale,
}: {
  children: ReactNode;
  phase?: number;
  amount?: number;
  speed?: number;
  position?: V3;
  scale?: number | V3;
}) {
  const ref = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = still ? 0 : clock.elapsedTime;
    g.rotation.z = Math.sin(t * speed + phase) * amount;
    g.rotation.x = Math.cos(t * speed * 0.73 + phase) * amount * 0.55;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      {children}
    </group>
  );
}

/* ==========================================================================
   Wall & ceiling decorations
   ========================================================================== */

/** The festival name banner hung at the top of the back wall. */
export function FestivalBanner({ text, palette, lightsOff = false }: { text: string; palette: BannerPalette; lightsOff?: boolean }) {
  const key = `${text}|${palette.bg}|${palette.bg2}|${palette.fg}|${palette.accent}|${palette.trim || ''}|${palette.bands?.join(',') || ''}`;
  const tex = useOwnTexture(() => makeFestivalBannerTexture(text, palette), [key]);
  return (
    <group position={[0, 5.7, -9.33]}>
      <mesh>
        <planeGeometry args={[7.9, 0.64]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} color={lightsOff ? '#c3cde6' : '#ffffff'} />
      </mesh>
      <Beads
        points={[
          [-3.98, 0.02, 0.02],
          [3.98, 0.02, 0.02],
        ]}
        colors="#f6c453"
        radii={0.06}
        material="basic"
      />
    </group>
  );
}

/** Fairy-light swags: bulbs along sagging wires. */
export function StringLights({
  swags,
  palette,
  size = 0.62,
  twinkle = true,
  opacity = 1,
  wire = true,
  bulbOffset = -0.08,
  speed = 2.6,
}: {
  swags: Swag[];
  palette: string[];
  size?: number;
  twinkle?: boolean;
  opacity?: number;
  wire?: boolean;
  bulbOffset?: number;
  speed?: number;
}) {
  const data = useMemo(() => {
    const points: V3[] = [];
    const colors: string[] = [];
    const segs: Array<[V3, V3]> = [];
    swags.forEach((s, si) => {
      const n = s.bulbs ?? 12;
      const pts = swagPoints(s.a, s.b, s.sag ?? 0.55, Math.max(16, n * 2));
      if (wire) {
        for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
      }
      for (let j = 1; j <= n; j++) {
        const p = pts[Math.round((j / (n + 1)) * (pts.length - 1))];
        points.push([p[0], p[1] + bulbOffset, p[2]]);
        colors.push(palette[(j + si) % palette.length]);
      }
    });
    return { points, colors, segs };
  }, [swags, palette, wire, bulbOffset]);
  return (
    <group>
      {wire && <Wires segments={data.segs} color="#7b6850" opacity={0.42} />}
      <GlowDots points={data.points} colors={data.colors} size={size * 1.35} twinkle={twinkle} opacity={opacity} speed={speed} />
    </group>
  );
}

/** Vertical strands of fairy lights across a window. */
export function FairyCurtain({
  x0,
  x1,
  yTop = 5.24,
  yBottom = 2.35,
  z = -9.18,
  strands = 15,
  palette,
  size = 0.48,
  seed = 3,
  wire = true,
}: {
  x0: number;
  x1: number;
  yTop?: number;
  yBottom?: number;
  z?: number;
  strands?: number;
  palette: string[];
  size?: number;
  seed?: number;
  wire?: boolean;
}) {
  const data = useMemo(() => {
    const rand = seeded(seed);
    const pts: V3[] = [];
    const cols: string[] = [];
    const segs: Array<[V3, V3]> = [];
    for (let s = 0; s < strands; s++) {
      const x = x0 + ((x1 - x0) * (s + 0.5)) / strands + (rand() - 0.5) * 0.08;
      const bottom = yBottom + rand() * 0.9;
      if (wire) segs.push([[x, yTop, z + 0.015], [x, bottom, z + 0.015]]);
      let k = 0;
      for (let y = yTop - 0.12; y > bottom; y -= 0.32) {
        pts.push([x, y, z]);
        cols.push(palette[k % palette.length]);
        k++;
      }
    }
    return { pts, cols, segs };
  }, [x0, x1, yTop, yBottom, z, strands, palette, seed, wire]);
  return (
    <group>
      {wire && <Wires segments={data.segs} opacity={0.34} />}
      <GlowDots points={data.pts} colors={data.cols} size={size * 1.15} twinkle speed={3.1} />
    </group>
  );
}

/** Marigold toran: a row of marigold flowers and leaves with hanging tassels. */
export function MarigoldToran({
  segments,
  y = 5.62,
  z = -9.3,
  palette = MARIGOLD,
  leafColor = LEAF_GREENS,
  flowerSize = 0.115,
  spacing = 0.245,
  tassels = true,
  scale = 1,
}: {
  segments: Array<[number, number]>;
  y?: number;
  z?: number;
  palette?: string[];
  leafColor?: string | string[];
  flowerSize?: number;
  spacing?: number;
  tassels?: boolean;
  scale?: number;
}) {
  const data = useMemo(() => {
    const flowers: V3[] = [];
    const fcol: string[] = [];
    const frad: number[] = [];
    const leaves: V3[] = [];
    const lcol: string[] = [];
    const lrot: V3[] = [];
    const wireSegs: Array<[V3, V3]> = [];
    for (const [x0, x1] of segments) {
      if (x1 - x0 < 0.2) continue;
      wireSegs.push([[x0, y + 0.02, z - 0.02], [x1, y + 0.02, z - 0.02]]);
      let i = 0;
      for (let x = x0; x <= x1 + 0.001; x += spacing, i++) {
        flowers.push([x, y + Math.sin(i * 1.7) * 0.018 - (i % 2) * 0.025, z + 0.03]);
        fcol.push(palette[i % palette.length]);
        frad.push(flowerSize * scale * (0.88 + (i % 3) * 0.07));
        if (i % 3 === 1) {
          leaves.push([x - spacing / 2, y - 0.055 * scale, z]);
          lcol.push(Array.isArray(leafColor) ? leafColor[i % leafColor.length] : leafColor);
          lrot.push([0, 0, i % 2 ? 0.55 : -0.55]);
        }
      }
      if (tassels) {
        const count = Math.max(2, Math.round((x1 - x0) / 2.8));
        for (let t = 0; t <= count; t++) {
          const tx = x0 + ((x1 - x0) * t) / count;
          for (let k = 0; k < 4; k++) {
            flowers.push([tx, y - 0.13 - k * 0.17 * scale, z + 0.035]);
            fcol.push(palette[(k + t) % palette.length]);
            frad.push(flowerSize * scale * (0.78 - k * 0.11));
          }
          leaves.push([tx, y - 0.13 - 4 * 0.17 * scale, z + 0.035]);
          lcol.push(Array.isArray(leafColor) ? leafColor[0] : leafColor);
          lrot.push([0, 0, Math.PI]);
        }
      }
    }
    return { flowers, fcol, frad, leaves, lcol, lrot, wireSegs };
  }, [segments, y, z, palette, leafColor, flowerSize, spacing, tassels, scale]);
  return (
    <group>
      <Wires segments={data.wireSegs} />
      <Beads points={data.flowers} colors={data.fcol} radii={data.frad} roughness={0.72} />
      <Beads points={data.leaves} colors={data.lcol} radii={[0.06 * scale, 0.2 * scale, 0.028 * scale]} rotations={data.lrot} material="standard" roughness={0.7} />
    </group>
  );
}

/** Mango-leaf toran with small marigold flowers along the top. */
export function MangoToran({
  segments,
  y = 5.64,
  z = -9.3,
  leafColors = LEAF_GREENS,
  flowerColors = MARIGOLD,
  scale = 1,
  spacing = 0.19,
  flowersEvery = 3,
}: {
  segments: Array<[number, number]>;
  y?: number;
  z?: number;
  leafColors?: string[];
  flowerColors?: string[];
  scale?: number;
  spacing?: number;
  flowersEvery?: number;
}) {
  const data = useMemo(() => {
    const leaves: V3[] = [];
    const lcol: string[] = [];
    const lrad: Array<[number, number, number]> = [];
    const lrot: V3[] = [];
    const flowers: V3[] = [];
    const fcol: string[] = [];
    const wireSegs: Array<[V3, V3]> = [];
    for (const [x0, x1] of segments) {
      wireSegs.push([[x0, y + 0.03, z - 0.02], [x1, y + 0.03, z - 0.02]]);
      let i = 0;
      for (let x = x0; x <= x1 + 0.001; x += spacing, i++) {
        const len = scale * (0.18 + ((i * 7) % 5) * 0.022);
        leaves.push([x, y - len * 0.65, z + 0.025 + (i % 2) * 0.01]);
        lcol.push(leafColors[i % leafColors.length]);
        lrad.push([0.075 * scale, len, 0.026 * scale]);
        lrot.push([0, 0, (i % 2 ? 1 : -1) * 0.32 + Math.sin(i * 1.3) * 0.14]);
        if (i % flowersEvery === 0) {
          flowers.push([x, y + 0.015, z + 0.04]);
          fcol.push(flowerColors[i % flowerColors.length]);
        }
      }
    }
    return { leaves, lcol, lrad, lrot, flowers, fcol, wireSegs };
  }, [segments, y, z, leafColors, flowerColors, scale, spacing, flowersEvery]);
  return (
    <group>
      <Wires segments={data.wireSegs} />
      <Beads points={data.leaves} colors={data.lcol} radii={data.lrad} rotations={data.lrot} roughness={0.7} />
      <Beads points={data.flowers} colors={data.fcol} radii={0.095 * scale} roughness={0.72} />
    </group>
  );
}

/** Triangular cloth bunting (flags) hung on sagging strings. */
export function Bunting({
  swags,
  palette,
  size = 0.34,
  flags = 10,
  wire = true,
  wireColor = '#7b6850',
}: {
  swags: Swag[];
  palette: string[];
  size?: number;
  flags?: number;
  wire?: boolean;
  wireColor?: string;
}) {
  const { mesh, segs } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const h = size * 1.25;
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-size / 2, 0, 0, size / 2, 0, 0, 0, -h, 0], 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: true });
    const total = swags.length * flags;
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, total));
    m.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    const segsOut: Array<[V3, V3]> = [];
    let idx = 0;
    swags.forEach((s, si) => {
      const pts = swagPoints(s.a, s.b, s.sag ?? 0.55, Math.max(18, flags * 2 + 2));
      if (wire) for (let i = 0; i < pts.length - 1; i++) segsOut.push([pts[i], pts[i + 1]]);
      for (let j = 0; j < flags; j++) {
        const k = Math.round(((j + 0.5) / flags) * (pts.length - 1));
        const p = pts[k];
        const pn = pts[Math.min(pts.length - 1, k + 1)];
        const pp = pts[Math.max(0, k - 1)];
        const dx = pn[0] - pp[0];
        const dz = pn[2] - pp[2];
        dummy.position.set(p[0], p[1] - 0.015, p[2] + 0.02);
        dummy.rotation.set(0, -Math.atan2(dz, dx), Math.sin(j * 1.9 + si) * 0.075);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        m.setMatrixAt(idx, dummy.matrix);
        c.set(palette[(j + si * 2) % palette.length]);
        m.setColorAt(idx, c);
        idx++;
      }
    });
    m.count = idx;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return { mesh: m, segs: segsOut };
  }, [swags, palette, size, flags, wire]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh]
  );
  return (
    <group>
      {wire && <Wires segments={segs} color={wireColor} opacity={0.42} />}
      <primitive object={mesh} />
    </group>
  );
}

/** Rectangular flags (prayer flags, festive bunting) hung on strings. */
export function RectFlags({
  swags,
  palette,
  width = 0.56,
  height = 0.42,
  flags = 9,
  wire = true,
  wireColor = '#7b6850',
}: {
  swags: Swag[];
  palette: string[];
  width?: number;
  height?: number;
  flags?: number;
  wire?: boolean;
  wireColor?: string;
}) {
  const { mesh, segs } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height);
    geo.translate(0, -height / 2, 0);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: true });
    const total = swags.length * flags;
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, total));
    m.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    const segsOut: Array<[V3, V3]> = [];
    let idx = 0;
    swags.forEach((s, si) => {
      const pts = swagPoints(s.a, s.b, s.sag ?? 0.5, Math.max(18, flags * 2 + 2));
      if (wire) for (let i = 0; i < pts.length - 1; i++) segsOut.push([pts[i], pts[i + 1]]);
      for (let j = 0; j < flags; j++) {
        const k = Math.round(((j + 0.5) / flags) * (pts.length - 1));
        const p = pts[k];
        const pn = pts[Math.min(pts.length - 1, k + 1)];
        const pp = pts[Math.max(0, k - 1)];
        dummy.position.set(p[0], p[1] - 0.01, p[2] + 0.025);
        dummy.rotation.set(0, -Math.atan2(pn[2] - pp[2], pn[0] - pp[0]), Math.sin(j * 2.1 + si) * 0.07);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        m.setMatrixAt(idx, dummy.matrix);
        c.set(palette[(j + si) % palette.length]);
        m.setColorAt(idx, c);
        idx++;
      }
    });
    m.count = idx;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return { mesh: m, segs: segsOut };
  }, [swags, palette, width, height, flags, wire]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh]
  );
  return (
    <group>
      {wire && <Wires segments={segs} color={wireColor} opacity={0.42} />}
      <primitive object={mesh} />
    </group>
  );
}

/* ==========================================================================
   Floor decorations
   ========================================================================== */

/** Flickering clay diyas: terracotta bowls, animated flames and a warm glow halo. */
export function Diyas({ points, scale = 1 }: { points: V3[]; scale?: number }) {
  const still = useStill();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { bowls, flames } = useMemo(() => {
    const bowlGeo = new THREE.CylinderGeometry(0.15, 0.095, 0.085, 12);
    const bowlMat = new THREE.MeshStandardMaterial({ color: '#a8552e', roughness: 0.86 });
    const bowlMesh = new THREE.InstancedMesh(bowlGeo, bowlMat, Math.max(1, points.length));
    bowlMesh.frustumCulled = false;
    const flameGeo = new THREE.ConeGeometry(0.05, 0.15, 7);
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ffd166', toneMapped: false });
    const flameMesh = new THREE.InstancedMesh(flameGeo, flameMat, Math.max(1, points.length));
    flameMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    points.forEach((p, i) => {
      dummy.position.set(p[0], p[1] + 0.043 * scale, p[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      bowlMesh.setMatrixAt(i, dummy.matrix);
    });
    bowlMesh.count = points.length;
    bowlMesh.instanceMatrix.needsUpdate = true;
    flameMesh.count = points.length;
    return { bowls: bowlMesh, flames: flameMesh };
  }, [points, scale]);
  useEffect(
    () => () => {
      bowls.geometry.dispose();
      (bowls.material as THREE.Material).dispose();
      flames.geometry.dispose();
      (flames.material as THREE.Material).dispose();
    },
    [bowls, flames]
  );

  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime;
    points.forEach((p, i) => {
      const ph = i * 1.73;
      const flick = still ? 1 : 0.82 + 0.18 * Math.sin(t * 8.5 + ph) + 0.09 * Math.sin(t * 15.7 + ph * 1.7);
      dummy.position.set(p[0], p[1] + (0.09 + 0.075 * flick) * scale, p[2]);
      dummy.rotation.set(0, 0, still ? 0 : Math.sin(t * 5.3 + ph) * 0.12);
      dummy.scale.set(scale * (0.85 + 0.15 * flick), scale * flick, scale * (0.85 + 0.15 * flick));
      dummy.updateMatrix();
      flames.setMatrixAt(i, dummy.matrix);
    });
    flames.instanceMatrix.needsUpdate = true;
  });

  const glowPts = useMemo(() => points.map((p) => [p[0], p[1] + 0.17 * scale, p[2]] as V3), [points, scale]);
  return (
    <group>
      <primitive object={bowls} />
      <primitive object={flames} />
      <GlowDots points={glowPts} colors={['#ffb347', '#ffd27a', '#ff9a3d']} size={0.8 * scale} twinkle speed={6.5} minBrightness={0.58} />
    </group>
  );
}

/** Flat concentric-flower floor design (rangoli / pookkalam). */
export function Rangoli({
  cx = 0.1,
  cz = 7.35,
  radius = 1.1,
  palette,
  petals = 12,
  pookkalam = false,
  dotColors,
}: {
  cx?: number;
  cz?: number;
  radius?: number;
  palette: string[];
  petals?: number;
  pookkalam?: boolean;
  dotColors?: string[];
}) {
  const rings = pookkalam
    ? [
        [0.88, 1.0, 0],
        [0.72, 0.84, 1],
        [0.54, 0.68, 2],
        [0.34, 0.5, 3],
        [0.16, 0.3, 4],
      ]
    : [
        [0.86, 1.0, 0],
        [0.68, 0.82, 1],
        [0.42, 0.62, 2],
        [0.2, 0.38, 3],
      ];
  const petalsData = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    const rad: Array<[number, number, number]> = [];
    const rot: V3[] = [];
    const layers = pookkalam
      ? [
          { rf: 0.78, count: petals, w: 0.115, d: 0.085 },
          { rf: 0.6, count: petals, w: 0.105, d: 0.075 },
          { rf: 0.42, count: Math.max(8, petals - 2), w: 0.095, d: 0.07 },
          { rf: 0.23, count: Math.max(6, petals - 4), w: 0.08, d: 0.06 },
        ]
      : [
          { rf: 0.75, count: petals, w: 0.105, d: 0.062 },
          { rf: 0.52, count: Math.max(8, petals - 2), w: 0.095, d: 0.06 },
          { rf: 0.29, count: Math.max(6, petals - 4), w: 0.08, d: 0.055 },
        ];
    layers.forEach((layer, li) => {
      const offset = li * 0.26;
      for (let i = 0; i < layer.count; i++) {
        const a = (i / layer.count) * Math.PI * 2 + offset;
        const rr = radius * layer.rf;
        pts.push([cx + Math.cos(a) * rr, 0.042 + li * 0.003, cz + Math.sin(a) * rr]);
        cols.push(palette[(i + li * 2 + 1) % palette.length]);
        rad.push([radius * layer.w, 0.03, radius * layer.d]);
        rot.push([0, -a, 0]);
      }
    });
    const dotCount = pookkalam ? 32 : 26;
    for (let i = 0; i < dotCount; i++) {
      const a = (i / dotCount) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * radius * 1.035, 0.038, cz + Math.sin(a) * radius * 1.035]);
      cols.push((dotColors || palette)[i % (dotColors || palette).length]);
      rad.push([0.072, 0.032, 0.072]);
      rot.push([0, 0, 0]);
    }
    return { pts, cols, rad, rot };
  }, [cx, cz, radius, palette, petals, pookkalam, dotColors]);

  return (
    <group>
      {rings.map(([r0, r1, ci], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.021 + i * 0.0012, cz]}>
          <ringGeometry args={[r0 * radius, r1 * radius, 72]} />
          <meshStandardMaterial
            color={palette[ci % palette.length]}
            emissive={palette[ci % palette.length]}
            emissiveIntensity={0.13}
            roughness={0.94}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.023, cz]}>
        <circleGeometry args={[(pookkalam ? 0.16 : 0.2) * radius, 48]} />
        <meshStandardMaterial color={palette[4 % palette.length]} emissive={palette[4 % palette.length]} emissiveIntensity={0.15} roughness={0.94} />
      </mesh>
      <Beads points={petalsData.pts} colors={petalsData.cols} radii={petalsData.rad} rotations={petalsData.rot} material="basic" />
      <Beads
        points={[
          [cx, 0.055, cz],
          ...[0, 1, 2, 3, 4, 5].map(
            (i) =>
              [cx + Math.cos((i / 6) * Math.PI * 2) * radius * 0.075, 0.055, cz + Math.sin((i / 6) * Math.PI * 2) * radius * 0.075] as V3
          ),
        ]}
        colors={[palette[2 % palette.length], palette[0], ...Array(6).fill(palette[1 % palette.length])]}
        radii={[0.085, ...Array(6).fill(0.055)]}
        material="basic"
      />
    </group>
  );
}

/** Ring of diya positions around a circle on the floor. */
export function diyaRing(cx: number, cz: number, radius: number, count: number, y = 0.02): V3[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius];
  });
}

/* ==========================================================================
   Hanging & moving ornaments
   ========================================================================== */

/** Paper, akash kandil or fanous lantern hanging from the ceiling line. */
export function HangingLantern({
  position,
  kind = 'kandil',
  color = '#f97316',
  accent = '#f6c453',
  glass = '#ffe2a0',
  size = 1,
  top = 6.12,
  phase = 0,
  sway = 0.055,
}: {
  position: V3;
  kind?: 'kandil' | 'fanous' | 'paper';
  color?: string;
  accent?: string;
  glass?: string;
  size?: number;
  top?: number;
  phase?: number;
  sway?: number;
}) {
  const [x, y, z] = position;
  const drop = top - y;
  return (
    <group position={[x, top, z]}>
      <Wires segments={[[[0, 0, 0], [0, -drop, 0]]]} color="#8a7657" opacity={0.5} />
      <Sway phase={phase} amount={sway}>
        <group position={[0, -drop, 0]}>
          {kind === 'kandil' && (
            <group scale={size}>
              {/* Top cap */}
              <mesh position={[0, 0.3, 0]}>
                <coneGeometry args={[0.36, 0.26, 6]} />
                <meshStandardMaterial color={color} roughness={0.62} emissive={color} emissiveIntensity={0.22} />
              </mesh>
              <mesh position={[0, 0.45, 0]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshStandardMaterial color={accent} roughness={0.35} metalness={0.55} />
              </mesh>
              {/* Hexagonal paper body */}
              <mesh position={[0, -0.04, 0]}>
                <cylinderGeometry args={[0.34, 0.38, 0.72, 6]} />
                <meshStandardMaterial color={color} roughness={0.68} emissive={color} emissiveIntensity={0.38} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, -0.04, 0]}>
                <cylinderGeometry args={[0.215, 0.235, 0.68, 6]} />
                <meshBasicMaterial color={glass} toneMapped={false} />
              </mesh>
              {[-0.02, 0.17, 0.31].map((yy) => (
                <mesh key={yy} position={[0, yy === -0.02 ? 0.29 : yy === 0.17 ? 0.14 : -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.35, 0.022, 6, 6]} />
                  <meshStandardMaterial color={accent} roughness={0.5} metalness={0.35} />
                </mesh>
              ))}
              {/* Bottom cap + tassel */}
              <mesh position={[0, -0.52, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.17, 0.26, 6]} />
                <meshStandardMaterial color={accent} roughness={0.55} />
              </mesh>
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, -0.72 - i * 0.13, 0]}>
                  <sphereGeometry args={[0.055 - i * 0.012, 8, 6]} />
                  <meshStandardMaterial color={i === 2 ? '#ef4444' : color} roughness={0.7} />
                </mesh>
              ))}
            </group>
          )}
          {kind === 'fanous' && (
            <group scale={size}>
              {/* Metal dome + finial */}
              <mesh position={[0, 0.36, 0]}>
                <coneGeometry args={[0.2, 0.22, 8]} />
                <meshStandardMaterial color={accent} roughness={0.32} metalness={0.65} />
              </mesh>
              <mesh position={[0, 0.5, 0]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshStandardMaterial color={accent} roughness={0.28} metalness={0.7} />
              </mesh>
              {/* Glowing glass body */}
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.25, 0.19, 0.56, 8]} />
                <meshStandardMaterial color={glass} emissive="#ffb53d" emissiveIntensity={1.55} roughness={0.3} toneMapped={false} />
              </mesh>
              {/* Golden frame rings and ribs */}
              {[0.27, 0.04, -0.29].map((yy, i) => (
                <mesh key={i} position={[0, yy, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[i === 0 ? 0.245 : i === 1 ? 0.235 : 0.2, 0.026, 6, 8]} />
                  <meshStandardMaterial color={accent} roughness={0.3} metalness={0.7} />
                </mesh>
              ))}
              {[0, 1, 2, 3].map((i) => {
                const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.225, -0.01, Math.sin(a) * 0.225]}>
                    <cylinderGeometry args={[0.022, 0.022, 0.6, 5]} />
                    <meshStandardMaterial color={accent} roughness={0.3} metalness={0.7} />
                  </mesh>
                );
              })}
              {/* Bottom cap, crescent charm and tassel */}
              <mesh position={[0, -0.4, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.19, 0.2, 8]} />
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.7} />
              </mesh>
              <mesh position={[0.09, -0.54, 0.03]} rotation={[0, 0, -0.55]}>
                <torusGeometry args={[0.09, 0.026, 6, 12, Math.PI * 1.35]} />
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.7} />
              </mesh>
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, -0.62 - i * 0.12, 0]}>
                  <sphereGeometry args={[0.048 - i * 0.01, 8, 6]} />
                  <meshStandardMaterial color={i === 2 ? '#0d9488' : accent} roughness={0.6} />
                </mesh>
              ))}
            </group>
          )}
          {kind === 'paper' && (
            <group scale={size}>
              <mesh position={[0, 0.34, 0]}>
                <cylinderGeometry args={[0.12, 0.16, 0.09, 12]} />
                <meshStandardMaterial color={accent} roughness={0.4} metalness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0]} scale={[1, 1.12, 1]}>
                <sphereGeometry args={[0.36, 16, 12]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} roughness={0.75} />
              </mesh>
              {[-0.22, -0.06, 0.1, 0.24].map((yy, i) => {
                const r = Math.sqrt(Math.max(0.01, 0.36 * 0.36 - yy * yy)) / Math.max(0.3, 1.12);
                return (
                  <mesh key={i} position={[0, yy, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[r, 0.014, 5, 18]} />
                    <meshStandardMaterial color={accent} roughness={0.5} />
                  </mesh>
                );
              })}
              <mesh position={[0, -0.42, 0]}>
                <cylinderGeometry args={[0.1, 0.14, 0.08, 10]} />
                <meshStandardMaterial color={accent} roughness={0.45} metalness={0.4} />
              </mesh>
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, -0.53 - i * 0.12, 0]}>
                  <sphereGeometry args={[0.045 - i * 0.009, 8, 6]} />
                  <meshStandardMaterial color={i === 1 ? accent : color} roughness={0.7} />
                </mesh>
              ))}
            </group>
          )}
          <GlowDots
            points={[[0, kind === 'kandil' ? -0.05 : kind === 'fanous' ? -0.03 : -0.02, 0.16]]}
            colors={['#ffd489', '#ffb45e']}
            size={(kind === 'paper' ? 1.35 : 1.05) * size}
            twinkle
            speed={1.8}
            minBrightness={0.72}
            opacity={0.9}
          />
        </group>
      </Sway>
    </group>
  );
}

/** Warm/cool point lights for festival centrepieces (brighter when the office lights are off). */
export function FestivalLights({
  lights,
  lightsOff,
}: {
  lights: Array<{ position: V3; color: string; day: number; night: number; distance?: number }>;
  lightsOff: boolean;
}) {
  return (
    <>
      {lights.map((l, i) => (
        <pointLight key={i} position={l.position} color={l.color} intensity={lightsOff ? l.night : l.day} distance={l.distance ?? 12} decay={2} />
      ))}
    </>
  );
}

/* ==========================================================================
   Particles & fireworks
   ========================================================================== */

type ParticleMode = 'snow' | 'gulal' | 'confetti' | 'motes';

const PARTICLE_DEFAULTS: Record<
  ParticleMode,
  { count: number; size: number; opacity: number; additive: boolean; colors: string[] }
> = {
  snow: { count: 200, size: 0.5, opacity: 0.95, additive: false, colors: ['#ffffff', '#bfdbfe', '#93c5fd', '#7dd3fc'] },
  gulal: { count: 80, size: 2.1, opacity: 0.55, additive: false, colors: ['#ec4899', '#eab308', '#06b6d4', '#22c55e', '#f97316', '#8b5cf6'] },
  confetti: { count: 140, size: 0.34, opacity: 0.95, additive: false, colors: ['#f472b6', '#facc15', '#22d3ee', '#4ade80', '#fb923c', '#a78bfa', '#ffffff'] },
  motes: { count: 70, size: 0.32, opacity: 0.9, additive: true, colors: ['#fde68a', '#fbbf24', '#fff7cc'] },
};

/** CPU-animated ambient particles (soft glow points): snow, gulal clouds, confetti or golden motes. */
export function ParticlePoints({
  mode,
  count,
  colors,
  size,
  opacity,
  additive,
  seed = 11,
}: {
  mode: ParticleMode;
  count?: number;
  colors?: string[];
  size?: number;
  opacity?: number;
  additive?: boolean;
  seed?: number;
}) {
  const still = useStill();
  const cfg = PARTICLE_DEFAULTS[mode];
  const n = count ?? cfg.count;
  const colorList = colors ?? cfg.colors;
  const data = useMemo(() => {
    const rand = seeded(seed + mode.length * 97);
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const seeds = new Float32Array(n * 8);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      seeds[i * 8] = rand() * 2 - 1; // normalized x in [-1, 1]
      seeds[i * 8 + 1] = rand() * 2 - 1; // normalized z in [-1, 1]
      seeds[i * 8 + 2] = rand(); // progress offset
      seeds[i * 8 + 3] = rand(); // phase
      seeds[i * 8 + 4] = 0.55 + rand() * 0.9; // speed factor
      seeds[i * 8 + 5] = 0.5 + rand() * 1.2; // sway amplitude factor
      seeds[i * 8 + 6] = 0.45 + rand() * 0.9; // sway speed factor
      seeds[i * 8 + 7] = rand(); // base height factor
      c.set(colorList[i % colorList.length]);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geom = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(pos, 3);
    geom.setAttribute('position', posAttr);
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geom, pos, posAttr, seeds };
  }, [n, colorList, seed, mode]);
  useEffect(() => () => data.geom.dispose(), [data]);

  const update = (t: number) => {
    const { seeds, pos, posAttr } = data;
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const nx = seeds[o];
      const nz = seeds[o + 1];
      const offset = seeds[o + 2];
      const phase = seeds[o + 3] * Math.PI * 2;
      const spdF = seeds[o + 4];
      const swayF = seeds[o + 5];
      const swaySpd = seeds[o + 6];
      const baseF = seeds[o + 7];
      let x = 0;
      let y = 0;
      let z = 0;
      if (mode === 'snow') {
        const speed = 0.42 * spdF;
        const prog = (offset + (t * speed) / 8.2) % 1;
        y = 8.0 - prog * 8.0;
        x = nx * 14.6 + Math.sin(t * swaySpd + phase) * 0.6 * swayF;
        z = -9.2 + (nz + 1) * 10.8 + Math.cos(t * swaySpd * 0.7 + phase) * 0.35 * swayF;
      } else if (mode === 'gulal') {
        const speed = 0.55 * spdF;
        const prog = (offset + (t * speed) / 5.8) % 1;
        y = 0.15 + baseF * 1.8 + prog * 5.7;
        x = nx * 11.5 + Math.sin(t * swaySpd * 0.7 + phase) * (0.5 + prog * 1.1) * swayF;
        z = -5.5 + (nz + 1) * 8.2 + Math.cos(t * swaySpd * 0.6 + phase) * 0.8 * swayF;
      } else if (mode === 'confetti') {
        const speed = 1.5 * spdF;
        const prog = (offset + (t * speed) / 7.8) % 1;
        y = 7.8 - prog * 7.8;
        x = nx * 13.5 + Math.sin(t * swaySpd * 1.5 + phase) * 0.85 * swayF;
        z = -4.2 + (nz + 1) * 8.3 + Math.cos(t * swaySpd * 1.1 + phase) * 0.5 * swayF;
      } else {
        const speed = 0.26 * spdF;
        const prog = (offset + (t * speed) / 4.8) % 1;
        y = 0.5 + baseF * 3.2 + prog * 4.6;
        x = nx * 11.8 + Math.sin(t * swaySpd + phase) * 0.9 * swayF;
        z = -6.5 + (nz + 1) * 8.8 + Math.cos(t * swaySpd * 0.8 + phase) * 0.7 * swayF;
      }
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    posAttr.needsUpdate = true;
  };
  useLayoutEffect(() => update(0), [data, mode]);
  useFrame(({ clock }) => {
    update(still ? 0 : clock.elapsedTime);
  });

  return (
    <points frustumCulled={false}>
      <primitive object={data.geom} attach="geometry" />
      <pointsMaterial
        map={glowTexture()}
        size={size ?? cfg.size}
        sizeAttenuation
        transparent
        opacity={opacity ?? cfg.opacity}
        vertexColors
        depthWrite={false}
        blending={(additive ?? cfg.additive) ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
      />
    </points>
  );
}

/** Tumbling flower petals (instanced little ellipsoids) drifting down over the office. */
export function FallingPetals({
  count = 54,
  colors,
  seed = 5,
  size = 1,
}: {
  count?: number;
  colors: string[];
  seed?: number;
  size?: number;
}) {
  const still = useStill();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(() => {
    const rand = seeded(seed);
    const seeds = new Float32Array(count * 9);
    for (let i = 0; i < count; i++) {
      seeds[i * 9] = rand() * 2 - 1;
      seeds[i * 9 + 1] = rand() * 2 - 1;
      seeds[i * 9 + 2] = rand();
      seeds[i * 9 + 3] = rand() * Math.PI * 2;
      seeds[i * 9 + 4] = 0.5 + rand() * 0.9;
      seeds[i * 9 + 5] = 0.45 + rand() * 0.9;
      seeds[i * 9 + 6] = 0.5 + rand() * 1.1;
      seeds[i * 9 + 7] = 0.7 + rand() * 0.7;
      seeds[i * 9 + 8] = rand();
    }
    const geo = new THREE.SphereGeometry(1, 7, 5);
    const mat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.set(colors[i % colors.length]);
      mesh.setColorAt(i, c);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return { mesh, seeds };
  }, [count, colors, seed]);
  useEffect(
    () => () => {
      data.mesh.geometry.dispose();
      (data.mesh.material as THREE.Material).dispose();
    },
    [data]
  );

  const update = (t: number) => {
    const { seeds, mesh } = data;
    for (let i = 0; i < count; i++) {
      const o = i * 9;
      const speed = 0.55 * seeds[o + 4];
      const prog = (seeds[o + 2] + (t * speed) / 7.8) % 1;
      const y = 7.4 - prog * 7.25;
      const x = seeds[o] * 13.8 + Math.sin(t * seeds[o + 5] + seeds[o + 3]) * 1.15 + prog * 0.6;
      const z = -7.2 + (seeds[o + 1] + 1) * 9.6 + Math.cos(t * seeds[o + 5] * 0.75 + seeds[o + 3]) * 0.75;
      dummy.position.set(x, y, z);
      dummy.rotation.set(
        t * 1.5 * seeds[o + 6] + seeds[o + 3],
        t * 1.1 * seeds[o + 7] + seeds[o + 3],
        seeds[o + 3]
      );
      const s = size * (0.075 + 0.07 * seeds[o + 8]);
      dummy.scale.set(s * 1.45, s * 0.32, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => update(0), [data, count, size]);
  useFrame(({ clock }) => update(still ? 0 : clock.elapsedTime));
  return <primitive object={data.mesh} />;
}

