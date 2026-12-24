/**
 * Festival centrepieces: trees, mandaps, lanterns, flags, rakhis, charkha and more.
 * Each prop is built from the same simple primitives as the office furniture, so no
 * external models or downloads are needed. Positions are in world units on the floor (y = 0).
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStill } from './motion';
import { makeNishanTexture, makeTricolourTexture, useOwnTexture } from './textures';
import { Beads, Diyas, GlowDots, LEAF_GREENS, MARIGOLD, Sway, Wires, seeded, type V3 } from './FestivalKit';

/* ==========================================================================
   Christmas
   ========================================================================== */

export function ChristmasTree({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const ornaments = useMemo(() => {
    const rand = seeded(77);
    const pts: V3[] = [];
    const cols: string[] = [];
    const palette = ['#ef4444', '#f6c453', '#f8fafc', '#60a5fa', '#fb7185', '#f97316'];
    const tiers = [
      { y: 1.3, h: 1.45, r: 1.08 },
      { y: 2.2, h: 1.45, r: 0.86 },
      { y: 3.0, h: 1.3, r: 0.63 },
      { y: 3.68, h: 1.1, r: 0.4 },
    ];
    for (let i = 0; i < 46; i++) {
      const tier = tiers[i % tiers.length];
      const t = 0.14 + rand() * 0.68;
      const a = rand() * Math.PI * 2;
      const r = tier.r * (1 - t) + 0.065;
      pts.push([Math.cos(a) * r, tier.y - tier.h / 2 + t * tier.h, Math.sin(a) * r]);
      cols.push(palette[i % palette.length]);
    }
    return { pts, cols };
  }, []);
  const lights = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    const palette = ['#ffe7a8', '#ffd166', '#ff8f6b', '#fff7d6'];
    for (let i = 0; i <= 68; i++) {
      const t = i / 68;
      const r = 1.13 * (1 - t * 0.84) + 0.04;
      const a = t * Math.PI * 9;
      pts.push([Math.cos(a) * r, 0.95 + t * 3.08, Math.sin(a) * r]);
      cols.push(palette[i % palette.length]);
    }
    return { pts, cols };
  }, []);
  const gifts = [
    { p: [-0.58, 0.2, 0.82], s: [0.46, 0.4, 0.4], c: '#ef4444', r: '#f6c453', rot: 0.25 },
    { p: [0.42, 0.17, 0.92], s: [0.38, 0.34, 0.36], c: '#22c55e', r: '#f8fafc', rot: -0.22 },
    { p: [-0.05, 0.26, 1.08], s: [0.58, 0.52, 0.44], c: '#3b82f6', r: '#f6c453', rot: 0.08 },
    { p: [0.84, 0.15, 0.6], s: [0.32, 0.3, 0.3], c: '#f6c453', r: '#ef4444', rot: 0.4 },
    { p: [-0.86, 0.13, 0.52], s: [0.28, 0.26, 0.28], c: '#f472b6', r: '#f8fafc', rot: -0.4 },
  ] as Array<{ p: V3; s: V3; c: string; r: string; rot: number }>;
  return (
    <group position={position} scale={scale}>
      {/* Snow skirt + trunk */}
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[0.98, 1.08, 0.07, 26]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.21, 0.95, 10]} />
        <meshStandardMaterial color="#7c4a21" roughness={0.9} />
      </mesh>
      {/* Layered pine cones */}
      {[
        { y: 1.3, h: 1.5, r: 1.1, c: '#166534' },
        { y: 2.2, h: 1.48, r: 0.88, c: '#15803d' },
        { y: 3.0, h: 1.34, r: 0.65, c: '#16a34a' },
        { y: 3.68, h: 1.14, r: 0.42, c: '#22c55e' },
      ].map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]} castShadow>
          <coneGeometry args={[t.r, t.h, 14]} />
          <meshStandardMaterial color={t.c} roughness={0.82} flatShading />
        </mesh>
      ))}
      {/* Star */}
      <mesh position={[0, 4.32, 0]} scale={[0.62, 1, 0.28]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <octahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={1.9} metalness={0.4} roughness={0.25} toneMapped={false} />
      </mesh>
      <Beads points={ornaments.pts} colors={ornaments.cols} radii={0.078} roughness={0.28} metalness={0.25} />
      <GlowDots points={lights.pts} colors={lights.cols} size={0.5} twinkle speed={2.3} />
      <GlowDots points={[[0, 4.32, 0.05]]} colors={['#ffe58a', '#fbbf24']} size={1.4} twinkle speed={1.2} minBrightness={0.75} opacity={0.92} />
      {gifts.map((g, i) => (
        <group key={i} position={g.p} rotation={[0, g.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={g.s} />
            <meshStandardMaterial color={g.c} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[g.s[0] * 0.18, g.s[1] + 0.02, g.s[2] + 0.02]} />
            <meshStandardMaterial color={g.r} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[g.s[0] + 0.02, g.s[1] + 0.02, g.s[2] * 0.18]} />
            <meshStandardMaterial color={g.r} roughness={0.5} />
          </mesh>
          <mesh position={[0, g.s[1] / 2 + 0.06, 0]} rotation={[0, 0, 0.5]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <meshStandardMaterial color={g.r} roughness={0.6} />
          </mesh>
          <mesh position={[0.08, g.s[1] / 2 + 0.06, 0]} rotation={[0, 0, -0.5]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <meshStandardMaterial color={g.r} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Wreath({ position, radius = 0.62, seed = 1 }: { position: V3; radius?: number; seed?: number }) {
  const data = useMemo(() => {
    const rand = seeded(seed * 31 + 7);
    const greens: V3[] = [];
    const gcol: string[] = [];
    const berries: V3[] = [];
    const lights: V3[] = [];
    const greenPalette = ['#166534', '#15803d', '#16a34a', '#22c55e', '#14532d'];
    for (let ring = 0; ring < 3; ring++) {
      const count = ring === 0 ? 26 : 20;
      const r = radius - ring * 0.055;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.3 + (rand() - 0.5) * 0.1;
        greens.push([Math.cos(a) * r, Math.sin(a) * r, ring * 0.025]);
        gcol.push(greenPalette[(i + ring) % greenPalette.length]);
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      berries.push([Math.cos(a) * (radius - 0.03), Math.sin(a) * (radius - 0.03), 0.09]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      lights.push([Math.cos(a) * radius, Math.sin(a) * radius, 0.1]);
    }
    return { greens, gcol, berries, lights };
  }, [radius, seed]);
  return (
    <group position={position}>
      <Beads points={data.greens} colors={data.gcol} radii={[radius * 0.17, radius * 0.2, radius * 0.14]} rotations={data.greens.map((p, i) => [0, 0, Math.atan2(p[1], p[0]) + (i % 2 ? 0.5 : -0.5)])} roughness={0.8} />
      <Beads points={data.berries} colors="#dc2626" radii={radius * 0.07} roughness={0.35} />
      <GlowDots points={data.lights} colors={['#ffe7a8', '#ffd166', '#fff3c4']} size={0.38} twinkle speed={2.4} />
      {/* Red bow at the bottom */}
      {[-0.55, 0.55].map((r, i) => (
        <mesh key={i} position={[Math.sin(r) * radius * 0.9, -radius * 0.98 - 0.06, 0.12]} rotation={[0, 0, r]} scale={[0.17, 0.1, 0.045]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, -radius * 0.98 - 0.06, 0.14]}>
        <sphereGeometry args={[radius * 0.1, 10, 8]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.5} />
      </mesh>
      <mesh position={[-0.12, -radius - 0.25, 0.1]} rotation={[0, 0, 0.22]} scale={[0.07, 0.2, 0.03]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
      <mesh position={[0.12, -radius - 0.25, 0.1]} rotation={[0, 0, -0.22]} scale={[0.07, 0.2, 0.03]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Pine garland with red/gold baubles along the back wall. */
export function PineGarland({ segments, y = 5.62, z = -9.3 }: { segments: Array<[number, number]>; y?: number; z?: number }) {
  const data = useMemo(() => {
    const greens: V3[] = [];
    const gcol: string[] = [];
    const balls: V3[] = [];
    const bcol: string[] = [];
    const brad: number[] = [];
    const greenPalette = ['#166534', '#15803d', '#16a34a', '#14532d'];
    const ballPalette = ['#ef4444', '#f6c453', '#f8fafc', '#ef4444', '#fb7185'];
    const segs: Array<[V3, V3]> = [];
    segments.forEach(([x0, x1], si) => {
      segs.push([[x0, y + 0.02, z - 0.02], [x1, y + 0.02, z - 0.02]]);
      let i = 0;
      for (let x = x0; x <= x1; x += 0.15, i++) {
        greens.push([x, y + Math.sin(i * 1.4 + si) * 0.025, z + 0.02]);
        gcol.push(greenPalette[i % greenPalette.length]);
        if (i % 7 === 3) {
          balls.push([x, y - 0.17, z + 0.05]);
          bcol.push(ballPalette[(i + si) % ballPalette.length]);
          brad.push(0.11);
        }
        if (i % 20 === 10) {
          balls.push([x, y - 0.34, z + 0.05]);
          bcol.push(ballPalette[(i + 1) % ballPalette.length]);
          brad.push(0.085);
          balls.push([x, y - 0.48, z + 0.05]);
          bcol.push('#f6c453');
          brad.push(0.06);
        }
      }
    });
    return { greens, gcol, balls, bcol, brad, segs };
  }, [segments, y, z]);
  return (
    <group>
      <Wires segments={data.segs} color="#274d2b" />
      <Beads points={data.greens} colors={data.gcol} radii={[0.13, 0.1, 0.09]} roughness={0.82} />
      <Beads points={data.balls} colors={data.bcol} radii={data.brad} roughness={0.28} metalness={0.3} />
    </group>
  );
}

/* ==========================================================================
   Crescent, Eid lanterns, star mat
   ========================================================================== */

/** Golden crescent moon with an optional star. Faces +z. */
export function CrescentStar({
  position,
  scale = 1,
  color = '#f6c453',
  withStar = true,
  lit = true,
}: {
  position: V3;
  scale?: number;
  color?: string;
  withStar?: boolean;
  lit?: boolean;
}) {
  const geometry = useMemo(() => {
    const R = 1;
    const r = 0.82;
    const d = 0.42;
    const tipAngle = Math.acos(0.6);
    const innerStart = Math.atan2(-0.8, 0.18);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R, tipAngle, Math.PI * 2 - tipAngle, false);
    shape.absarc(d, 0, r, innerStart, -Math.PI * 2 - innerStart, true);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.035,
      bevelSegments: 2,
      curveSegments: 28,
    });
    geo.translate(0, 0, -0.07);
    return geo;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={color}
          emissive={lit ? '#f59e0b' : '#000000'}
          emissiveIntensity={lit ? 1.1 : 0}
          metalness={0.6}
          roughness={0.25}
          toneMapped={false}
        />
      </mesh>
      {withStar && (
        <group position={[0.62, 0.3, 0.05]}>
          <mesh>
            <octahedronGeometry args={[0.26, 2]} />
            <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.6} metalness={0.4} roughness={0.2} toneMapped={false} />
          </mesh>
          <GlowDots points={[[0, 0, 0.12]]} colors="#ffe7a8" size={1.1} twinkle speed={1.6} minBrightness={0.7} />
        </group>
      )}
      <GlowDots points={[[-0.25, 0.05, 0.2]]} colors="#ffd27a" size={2.2} opacity={0.32} additive />
    </group>
  );
}

/** Ornate standing lantern (floor lantern for Eid). */
export function StandingLantern({
  position,
  height = 1.6,
  color = '#f6c453',
  glass = '#ffcf70',
  phase = 0,
}: {
  position: V3;
  height?: number;
  color?: string;
  glass?: string;
  phase?: number;
}) {
  const bodyH = height - 0.55;
  const yBody = 0.14 + bodyH / 2;
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <boxGeometry args={[0.5, 0.14, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.4, 0.08, 0.4]} />
        <meshStandardMaterial color="#7c4a12" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Glowing glass core */}
      <mesh position={[0, yBody + 0.06, 0]}>
        <boxGeometry args={[0.3, bodyH, 0.3]} />
        <meshStandardMaterial color={glass} emissive="#ff9d2e" emissiveIntensity={1.7} roughness={0.35} toneMapped={false} />
      </mesh>
      {/* Four posts + caps */}
      {[
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx * 0.18, yBody + 0.06, sz * 0.18]}>
          <boxGeometry args={[0.045, bodyH + 0.08, 0.045]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.22 + bodyH, 0]} castShadow>
        <boxGeometry args={[0.48, 0.07, 0.48]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.22 + bodyH + 0.16, 0]} castShadow>
        <coneGeometry args={[0.32, 0.28, 4]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, height - 0.01, 0]}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.75} />
      </mesh>
      {/* Side crescent ornaments */}
      <mesh position={[0.24, 0.22 + bodyH - 0.05, 0.02]} rotation={[0, 0, -0.6]}>
        <torusGeometry args={[0.09, 0.025, 6, 12, Math.PI * 1.4]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
      </mesh>
      <GlowDots points={[[0, yBody + 0.06, 0.12]]} colors={['#ffd489', '#ffb45e']} size={1.5} twinkle speed={1.6} minBrightness={0.68} opacity={0.72} />
      <Sway phase={phase} amount={0.045} position={[0, 0.24 + bodyH + 0.3, 0]}>
        <mesh position={[0.06, 0.13, 0]} rotation={[0, 0, -0.5]}>
          <torusGeometry args={[0.08, 0.02, 6, 12, Math.PI * 1.4]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.2, 5]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      </Sway>
    </group>
  );
}

/** Deep green and gold star-patterned floor mat for Eid. */
export function EidStarMat({ cx = 0.85, cz = 7.35, radius = 1.25 }: { cx?: number; cz?: number; radius?: number }) {
  const dots = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * radius * 1.01, 0.036, cz + Math.sin(a) * radius * 1.01]);
      cols.push(i % 2 ? '#f6c453' : '#fef3c7');
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      pts.push([cx + Math.cos(a) * radius * 0.58, 0.04, cz + Math.sin(a) * radius * 0.58]);
      cols.push('#f6c453');
    }
    return { pts, cols };
  }, [cx, cz, radius]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.022, cz]}>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color="#042f2e" emissive="#022c22" emissiveIntensity={0.35} roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.027, cz]}>
        <ringGeometry args={[radius * 0.86, radius * 0.94, 64]} />
        <meshStandardMaterial color="#d4a23c" emissive="#b45309" emissiveIntensity={0.25} roughness={0.5} metalness={0.4} />
      </mesh>
      {[0, Math.PI / 4].map((r, i) => (
        <mesh key={i} position={[cx, 0.031 + i * 0.002, cz]} rotation={[-Math.PI / 2, 0, r]}>
          <planeGeometry args={[radius * 0.95, radius * 0.95]} />
          <meshBasicMaterial color={i === 0 ? '#0f766e' : '#115e59'} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[0, Math.PI / 4].map((r, i) => (
        <mesh key={`s${i}`} position={[cx, 0.036 + i * 0.002, cz]} rotation={[-Math.PI / 2, 0, r]}>
          <planeGeometry args={[radius * 0.56, radius * 0.56]} />
          <meshBasicMaterial color={i === 0 ? '#f6c453' : '#fbbf24'} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.042, cz]}>
        <circleGeometry args={[radius * 0.2, 32]} />
        <meshBasicMaterial color="#0d9488" toneMapped={false} />
      </mesh>
      <Beads points={dots.pts} colors={dots.cols} radii={0.055} material="basic" />
      <GlowDots points={[[cx, 0.25, cz + 0.3]]} colors="#f6c453" size={2.2} opacity={0.25} />
    </group>
  );
}

/* ==========================================================================
   Navratri garbo + dandiya
   ========================================================================== */

export function Garbo({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const decorations = useMemo(() => {
    const holes: V3[] = [];
    const hcol: string[] = [];
    for (let ring = 0; ring < 3; ring++) {
      const count = 8;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.4;
        const rr = Math.cos((ring - 1) * 0.55) * 0.47;
        holes.push([Math.cos(a) * (rr + 0.02), 0.56 + (ring - 1) * 0.19, Math.sin(a) * (rr + 0.02)]);
        hcol.push(['#fde047', '#fb923c', '#f472b6', '#4ade80'][i % 4]);
      }
    }
    return { holes, hcol };
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[0.58, 0.64, 0.07, 24]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.035, 8, 28]} />
        <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Clay pot */}
      <mesh position={[0, 0.56, 0]} scale={[1, 0.92, 1]} castShadow>
        <sphereGeometry args={[0.52, 24, 16]} />
        <meshStandardMaterial color="#b4532a" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.36, 0.18, 20]} />
        <meshStandardMaterial color="#a84924" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.27, 0.035, 8, 24]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.65} />
      </mesh>
      {/* Painted bands */}
      {[
        { y: 0.38, r: 0.42, c: '#f97316' },
        { y: 0.74, r: 0.52, c: '#fde047' },
      ].map((b, i) => (
        <mesh key={i} position={[0, b.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[b.r, 0.022, 6, 28]} />
          <meshStandardMaterial color={b.c} roughness={0.5} />
        </mesh>
      ))}
      <Beads points={decorations.holes} colors={decorations.hcol} radii={0.058} material="basic" />
      {/* Marigold garland around the neck */}
      <Beads
        points={Array.from({ length: 18 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 17) * Math.PI;
          return [Math.cos(a) * 0.31, 0.93 - Math.sin(a) * 0.36, Math.sin(a) * 0.31 + 0.02] as V3;
        })}
        colors={[...MARIGOLD, ...MARIGOLD]}
        radii={0.085}
        roughness={0.72}
      />
      {/* Flames inside the pot */}
      <GlowDots
        points={[
          [0, 1.15, 0.02],
          [-0.1, 1.18, 0.1],
          [0.1, 1.16, 0.08],
        ]}
        colors={['#ffd27a', '#ffb347', '#fff1b8']}
        size={0.95}
        twinkle
        speed={5.5}
        minBrightness={0.6}
      />
      {/* Dandiya sticks leaning behind the garbo */}
      {[
        { x: -0.34, rz: 0.32, rx: -0.18, c: '#e11d48', c2: '#fde047' },
        { x: 0.32, rz: -0.3, rx: -0.12, c: '#16a34a', c2: '#f97316' },
      ].map((s, i) => (
        <group key={i} position={[s.x, 0.88, -0.28]} rotation={[s.rx, 0, s.rz]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.036, 0.042, 1.75, 10]} />
            <meshStandardMaterial color={s.c} roughness={0.5} />
          </mesh>
          {[-0.72, -0.44, 0.44, 0.72].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.046, 0.046, 0.11, 10]} />
              <meshStandardMaterial color={s.c2} roughness={0.4} metalness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.28} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.9, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.28} metalness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ==========================================================================
   Ganesh Chaturthi mandap
   ========================================================================== */

export function GaneshMandap({ position = [-1.9, 0, 7.55], scale = 0.93 }: { position?: V3; scale?: number }) {
  const trims = useMemo(() => {
    const front: V3[] = [];
    const fcol: string[] = [];
    const strandsL: V3[] = [];
    const strandsR: V3[] = [];
    const scol: string[] = [];
    for (let i = 0; i <= 14; i++) {
      front.push([-1.08 + (i / 14) * 2.16, 2.8 - Math.sin((i / 14) * Math.PI) * 0.14, 0.7]);
      fcol.push(['#ff9f1c', '#ffbf3f', '#f97316'][i % 3]);
    }
    for (let k = 0; k < 7; k++) {
      strandsL.push([-1.1, 2.66 - k * 0.2, 0.72]);
      strandsR.push([1.1, 2.66 - k * 0.2, 0.72]);
      scol.push(k % 2 ? '#ffbf3f' : '#f97316');
    }
    return { front, fcol, strandsL, strandsR, scol };
  }, []);
  const garland = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = -0.42 + t * 0.84;
      const y = 1.5 - Math.sin(t * Math.PI) * 0.42;
      pts.push([x, y, 0.32 + Math.sin(t * Math.PI) * 0.12]);
      cols.push(MARIGOLD[i % MARIGOLD.length]);
    }
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = -0.3 + t * 0.6;
      const y = 1.42 - Math.sin(t * Math.PI) * 0.3;
      pts.push([x, y, 0.37 + Math.sin(t * Math.PI) * 0.1]);
      cols.push(['#fde047', '#fb923c', '#fef3c7'][i % 3]);
    }
    return { pts, cols };
  }, []);
  const modaks: V3[] = [
    [0.64, 0.4, 0.44],
    [0.56, 0.4, 0.55],
    [0.72, 0.4, 0.56],
    [0.64, 0.49, 0.5],
  ];
  const trunk: Array<{ p: V3; r: number }> = [
    { p: [0, 1.6, 0.36], r: 0.115 },
    { p: [0.0, 1.46, 0.43], r: 0.105 },
    { p: [0.05, 1.33, 0.47], r: 0.095 },
    { p: [0.15, 1.25, 0.48], r: 0.088 },
    { p: [0.25, 1.25, 0.46], r: 0.078 },
    { p: [0.33, 1.33, 0.43], r: 0.066 },
  ];
  return (
    <group position={position} scale={scale}>
      {/* Stepped pedestal */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.16, 1.46]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.17, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[1.86, 0.12, 1.2]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.238, 0.03]}>
        <boxGeometry args={[1.96, 0.035, 1.3]} />
        <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.45} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <group key={x} position={[x, 0, 0.55]}>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.2, 0.08, 0.2]} />
            <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Pillars and canopy */}
      {[
        [-0.95, -0.52],
        [-0.95, 0.52],
        [0.95, -0.52],
        [0.95, 0.52],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.52, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 2.58, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.34} metalness={0.55} />
          </mesh>
          {[0.5, 2.5].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
              <meshStandardMaterial color="#fb923c" roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.91, 0]} castShadow>
        <boxGeometry args={[2.24, 0.14, 1.36]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.65} />
      </mesh>
      <mesh position={[0, 3.0, 0]}>
        <boxGeometry args={[2.3, 0.06, 1.42]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.6} />
      </mesh>
      <mesh position={[0, 3.24, 0]} scale={[1, 0.68, 0.76]} castShadow>
        <sphereGeometry args={[0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.62} />
      </mesh>
      <mesh position={[0, 3.82, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.26, 8]} />
        <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
      </mesh>
      <mesh position={[0, 4.02, 0]}>
        <sphereGeometry args={[0.08, 10, 8]} />
        <meshStandardMaterial color="#fde047" roughness={0.25} metalness={0.55} />
      </mesh>
      {/* Saffron side drapes */}
      {[-1.08, 1.08].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.1, 0.68]}>
            <boxGeometry args={[0.22, 1.15, 0.03]} />
            <meshStandardMaterial color="#ea580c" roughness={0.72} />
          </mesh>
          <mesh position={[x, 1.54, 0.69]}>
            <boxGeometry args={[0.22, 0.055, 0.035]} />
            <meshStandardMaterial color="#fde047" roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* Banana leaves behind the idol */}
      {[-0.76, 0.76].map((x, i) => (
        <group key={x} position={[x, 1.55, -0.34]} rotation={[0, 0, i ? -0.4 : 0.4]}>
          <mesh scale={[0.2, 0.95, 0.045]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color={i ? '#15803d' : '#16a34a'} roughness={0.7} />
          </mesh>
        </group>
      ))}
      {/* Marigold toran across the canopy */}
      <Beads points={trims.front} colors={trims.fcol} radii={0.095} roughness={0.72} />
      <Beads points={[...trims.strandsL, ...trims.strandsR]} colors={trims.scol} radii={0.078} roughness={0.72} />

      {/* Ganesha idol (stylised, respectful) */}
      <group>
        <mesh position={[0, 0.31, 0.08]} castShadow>
          <cylinderGeometry args={[0.52, 0.58, 0.14, 22]} />
          <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.39, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.06, 8, 24]} />
          <meshStandardMaterial color="#dc2626" roughness={0.65} />
        </mesh>
        {/* Golden halo */}
        <mesh position={[0, 1.6, -0.2]}>
          <torusGeometry args={[0.58, 0.055, 8, 32]} />
          <meshStandardMaterial color="#f6c453" emissive="#f59e0b" emissiveIntensity={0.55} roughness={0.35} metalness={0.5} />
        </mesh>
        {/* Crossed legs + body */}
        {[-0.23, 0.23].map((x) => (
          <mesh key={x} position={[x, 0.67, 0.2]} scale={[0.33, 0.13, 0.3]} castShadow>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#fb923c" roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 1.0, 0.06]} scale={[0.43, 0.41, 0.34]} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color="#fb923c" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.98, 0.27]} scale={[0.28, 0.25, 0.12]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#fdba74" roughness={0.62} />
        </mesh>
        {/* Arms */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.45, 1.1, 0.08]} rotation={[0, 0, s * 0.55]} scale={[0.14, 0.3, 0.14]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#fb923c" roughness={0.65} />
            </mesh>
            <mesh position={[s * 0.58, 0.9, 0.22]}>
              <sphereGeometry args={[0.115, 10, 8]} />
              <meshStandardMaterial color="#fdba74" roughness={0.62} />
            </mesh>
          </group>
        ))}
        {/* Modak in the right hand */}
        <mesh position={[0.6, 1.03, 0.26]} scale={[0.09, 0.12, 0.09]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.55} />
        </mesh>
        {/* Head, ears */}
        <mesh position={[0, 1.64, 0.1]} scale={[1, 1.02, 0.95]} castShadow>
          <sphereGeometry args={[0.34, 20, 14]} />
          <meshStandardMaterial color="#fdba74" roughness={0.62} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.37, 1.66, 0.04]} scale={[0.26, 0.31, 0.1]} castShadow>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#fb923c" roughness={0.65} />
            </mesh>
            <mesh position={[s * 0.37, 1.65, 0.12]} scale={[0.15, 0.19, 0.045]}>
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color="#fda4af" roughness={0.7} />
            </mesh>
          </group>
        ))}
        {/* Curving trunk */}
        {trunk.map((t, i) => (
          <mesh key={i} position={t.p} castShadow>
            <sphereGeometry args={[t.r, 12, 10]} />
            <meshStandardMaterial color="#fdba74" roughness={0.62} />
          </mesh>
        ))}
        {/* Eyes, tusks, crown */}
        {[-0.12, 0.12].map((x) => (
          <mesh key={x} position={[x, 1.71, 0.39]}>
            <sphereGeometry args={[0.034, 8, 6]} />
            <meshStandardMaterial color="#1f2937" roughness={0.35} />
          </mesh>
        ))}
        {[-0.16, 0.16].map((x) => (
          <mesh key={x} position={[x, 1.5, 0.38]} rotation={[0.2, 0, x > 0 ? -0.25 : 0.25]}>
            <coneGeometry args={[0.045, 0.18, 8]} />
            <meshStandardMaterial color="#fefce8" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 2.0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.045, 8, 20]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[0, 2.16, 0.08]} castShadow>
          <coneGeometry args={[0.23, 0.36, 8]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[0, 2.38, 0.08]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.6} roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 2.02, 0.32]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <Beads points={garland.pts} colors={garland.cols} radii={0.072} roughness={0.72} />
      </group>
      {/* Modak prasad plate + offering diya */}
      <mesh position={[0.64, 0.34, 0.5]}>
        <cylinderGeometry args={[0.24, 0.2, 0.045, 20]} />
        <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.7} />
      </mesh>
      {modaks.map((p, i) => (
        <mesh key={i} position={p} scale={[0.09, 0.12, 0.09]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

/* ==========================================================================
   Janmashtami jhula, hanging matki, peacock feathers
   ========================================================================== */

export function PeacockFeather({ position, rotation = 0, scale = 1 }: { position: V3; rotation?: number; scale?: number }) {
  return (
    <group position={position} rotation={[0, 0, rotation]} scale={scale}>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.016, 0.022, 0.52, 6]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.66, 0]} scale={[0.17, 0.26, 0.035]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#0f766e" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.67, 0.025]} scale={[0.12, 0.19, 0.025]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#22d3ee" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.68, 0.045]} scale={[0.075, 0.12, 0.02]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#fde047" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.69, 0.06]} scale={[0.04, 0.065, 0.015]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Jhula({ position = [-1.9, 0, 7.55], scale = 0.95 }: { position?: V3; scale?: number }) {
  const garlands = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      pts.push([-0.95 + t * 1.9, 2.84 - Math.sin(t * Math.PI) * 0.16, 0.08]);
      cols.push(MARIGOLD[i % MARIGOLD.length]);
    }
    for (let k = 0; k < 8; k++) {
      pts.push([-0.92, 2.72 - k * 0.2, 0.1]);
      pts.push([0.92, 2.72 - k * 0.2, 0.1]);
      cols.push(k % 2 ? '#fde047' : '#ff9f1c');
      cols.push(k % 2 ? '#ff9f1c' : '#fde047');
    }
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([-0.48 + t * 0.96, 1.56 - Math.sin(t * Math.PI) * 0.24, 0.34]);
      cols.push(['#fde047', '#fb923c', '#fef3c7'][i % 3]);
    }
    return { pts, cols };
  }, []);
  return (
    <group position={position} scale={scale}>
      {/* Low decorated stage */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.06, 0.16, 1.34]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.17, 0.02]}>
        <boxGeometry args={[2.14, 0.04, 1.42]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.55} />
      </mesh>
      {/* Posts and top beam */}
      {[-0.86, 0.86].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.58, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.068, 2.78, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.13, 0.16, 0.12, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.65} />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.86, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.86, 12]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.65} />
      </mesh>
      {/* Hanging cradle */}
      {[-0.48, 0.48].map((x) => (
        <mesh key={x} position={[x, 2.14, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.28, 6]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
        </mesh>
      ))}
      <Sway phase={0.6} amount={0.032}>
        <group>
          <mesh position={[0, 1.45, 0]} castShadow>
            <boxGeometry args={[1.12, 0.12, 0.6]} />
            <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.52, 0]}>
            <boxGeometry args={[1.02, 0.06, 0.52]} />
            <meshStandardMaterial color="#dc2626" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.86, -0.28]}>
            <boxGeometry args={[1.04, 0.62, 0.07]} />
            <meshStandardMaterial color="#f6c453" roughness={0.38} metalness={0.45} />
          </mesh>
          {[-0.42, 0.42].map((x) => (
            <mesh key={x} position={[x, 1.86, -0.24]}>
              <cylinderGeometry args={[0.045, 0.045, 0.66, 8]} />
              <meshStandardMaterial color="#dc2626" roughness={0.6} />
            </mesh>
          ))}
          {/* Little Krishna */}
          <mesh position={[0, 1.64, 0.02]} scale={[0.2, 0.22, 0.18]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.6, 0.06]} scale={[0.22, 0.12, 0.2]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#facc15" roughness={0.55} />
          </mesh>
          <mesh position={[-0.1, 1.62, 0.14]} rotation={[0, 0, 1.2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#fde047" roughness={0.3} metalness={0.55} />
          </mesh>
          <mesh position={[0, 1.94, 0.02]}>
            <sphereGeometry args={[0.15, 14, 10]} />
            <meshStandardMaterial color="#2563eb" roughness={0.52} />
          </mesh>
          {/* Crown + peacock feather */}
          <mesh position={[0, 2.13, 0.02]}>
            <coneGeometry args={[0.13, 0.24, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.28} metalness={0.7} />
          </mesh>
          <mesh position={[0, 2.23, 0.04]}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshStandardMaterial color="#fde047" roughness={0.25} metalness={0.6} />
          </mesh>
          <PeacockFeather position={[0.02, 2.25, 0]} rotation={0.25} scale={0.6} />
          {/* Butter pot */}
          <mesh position={[0.32, 1.66, 0.06]} scale={[0.12, 0.11, 0.12]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#b4532a" roughness={0.8} />
          </mesh>
          <mesh position={[0.32, 1.76, 0.06]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.5} />
          </mesh>
          <mesh position={[-0.33, 1.63, 0.06]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color="#f472b6" roughness={0.5} />
          </mesh>
        </group>
      </Sway>
      {/* Peacock feathers crowning the swing */}
      <PeacockFeather position={[-0.2, 2.84, -0.04]} rotation={0.35} scale={0.95} />
      <PeacockFeather position={[0, 2.88, -0.04]} rotation={0} scale={1.15} />
      <PeacockFeather position={[0.2, 2.84, -0.04]} rotation={-0.35} scale={0.95} />
      <PeacockFeather position={[-0.86, 2.92, -0.02]} rotation={0.5} scale={0.7} />
      <PeacockFeather position={[0.86, 2.92, -0.02]} rotation={-0.5} scale={0.7} />
      <Beads points={garlands.pts} colors={garlands.cols} radii={0.068} roughness={0.72} />
      <GlowDots points={[[0, 1.8, 0.25]]} colors={['#bfdbfe', '#93c5fd', '#fde68a']} size={1.5} opacity={0.35} />
    </group>
  );
}

/** Decorated clay matki hanging from above (Dahi Handi). */
export function HangingMatki({ position = [1.6, 4.65, 2.6], top = 6.1, phase = 1.2 }: { position?: V3; top?: number; phase?: number }) {
  const [x, y, z] = position;
  const drop = top - y;
  return (
    <group position={[x, top, z]}>
      <Wires segments={[[[0, 0, 0], [0, -drop, 0]]]} color="#8a7657" opacity={0.5} />
      <Sway phase={phase} amount={0.075} speed={0.75}>
        <group position={[0, -drop, 0]}>
          <mesh position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.1, 0]} scale={[1, 0.92, 1]} castShadow>
            <sphereGeometry args={[0.42, 20, 14]} />
            <meshStandardMaterial color="#a8552e" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.2, 0.28, 0.16, 16]} />
            <meshStandardMaterial color="#9a4a26" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.035, 8, 20]} />
            <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.65} />
          </mesh>
          {[-0.12, 0.04, 0.2].map((yy, i) => (
            <mesh key={yy} position={[0, yy, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.sqrt(Math.max(0.02, 0.42 * 0.42 - (yy / 0.92) * (yy / 0.92))) + 0.012, 0.028, 6, 22]} />
              <meshStandardMaterial color={['#fde047', '#f97316', '#fde047'][i]} roughness={0.5} />
            </mesh>
          ))}
          {/* Rope net */}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, 0.1, 0]} rotation={[0, (i / 4) * Math.PI, 0]}>
              <torusGeometry args={[0.43, 0.018, 5, 22]} />
              <meshStandardMaterial color="#d6b47a" roughness={0.85} />
            </mesh>
          ))}
          <PeacockFeather position={[0.12, 0.45, 0.16]} rotation={-0.5} scale={0.6} />
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0.1, -0.42 - i * 0.13, 0]}>
              <sphereGeometry args={[0.055 - i * 0.011, 8, 6]} />
              <meshStandardMaterial color={i === 1 ? '#f6c453' : '#f97316'} roughness={0.7} />
            </mesh>
          ))}
          <GlowDots points={[[0, 0.2, 0.35]]} colors="#fde68a" size={1.2} opacity={0.3} />
        </group>
      </Sway>
    </group>
  );
}

/* ==========================================================================
   Onam nilavilakku, banana plant, Gudi, kalash
   ========================================================================== */

export function Nilavilakku({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const tiers = useMemo(() => {
    const flames: V3[] = [];
    const bowls: V3[] = [];
    const addTier = (y: number, r: number, count: number, offset: number) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + offset;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        bowls.push([x, y, z] as V3);
        flames.push([x, y + 0.11, z] as V3);
      }
    };
    addTier(1.02, 0.34, 4, 0.4);
    addTier(1.38, 0.25, 4, 1.2);
    bowls.push([0, 1.72, 0]);
    flames.push([0, 1.84, 0]);
    return { flames, bowls };
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.44, 0.52, 0.08, 24]} />
        <meshStandardMaterial color="#b47b24" roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.26, 0.36, 0.12, 20]} />
        <meshStandardMaterial color="#c28a2c" roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 1.62, 12]} />
        <meshStandardMaterial color="#d4a23c" roughness={0.28} metalness={0.78} />
      </mesh>
      {[0.42, 0.78, 1.2, 1.56].map((y) => (
        <mesh key={y} position={[0, y, 0]} scale={[1, 0.75, 1]}>
          <sphereGeometry args={[y === 0.42 ? 0.13 : 0.09, 12, 8]} />
          <meshStandardMaterial color="#d4a23c" roughness={0.26} metalness={0.8} />
        </mesh>
      ))}
      {/* Tier discs */}
      {[1.02, 1.38].map((y, i) => (
        <mesh key={y} position={[0, y - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[i === 0 ? 0.34 : 0.25, 0.032, 8, 24]} />
          <meshStandardMaterial color="#d4a23c" roughness={0.28} metalness={0.78} />
        </mesh>
      ))}
      {/* Oil bowls */}
      <Beads
        points={tiers.bowls}
        colors="#c28a2c"
        radii={[0.075, 0.04, 0.075]}
        metalness={0.78}
        roughness={0.28}
      />
      {/* Flames */}
      <GlowDots points={tiers.flames} colors={['#ffd27a', '#ffb347', '#fff1b8']} size={0.85} twinkle speed={6} minBrightness={0.6} />
      {tiers.flames.map((p, i) => (
        <mesh key={i} position={[p[0], p[1] - 0.01, p[2]]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.03, 0.1, 6]} />
          <meshBasicMaterial color="#ffe08a" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 1.9, 0]}>
        <coneGeometry args={[0.06, 0.22, 8]} />
        <meshStandardMaterial color="#d4a23c" roughness={0.26} metalness={0.8} />
      </mesh>
    </group>
  );
}

export function BananaPlant({ position, scale = 1 }: { position: V3; scale?: number }) {
  const leaves = [
    { rot: -0.75, y: 1.55, c: '#15803d', x: -0.45 },
    { rot: -0.35, y: 1.85, c: '#16a34a', x: -0.2 },
    { rot: 0.1, y: 1.95, c: '#22c55e', x: 0.02 },
    { rot: 0.45, y: 1.78, c: '#15803d', x: 0.25 },
    { rot: 0.82, y: 1.48, c: '#16a34a', x: 0.48 },
  ];
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.25, 0.55, 16]} />
        <meshStandardMaterial color="#b4532a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.045, 8, 20]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 1.2, 10]} />
        <meshStandardMaterial color="#65a30d" roughness={0.7} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 1.4, 0]} rotation={[0, 0, l.rot]}>
          <mesh position={[l.x, l.y - 1.4, 0]} scale={[0.22, 0.95, 0.045]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={l.c} roughness={0.65} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Gudi Padwa / Ugadi flag pole with silk cloth and inverted brass pot. */
export function GudiPole({ position = [-1.9, 0, 7.6], height = 4.55 }: { position?: V3; height?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.46, 0.56, 0.16, 20]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.4, 0.04, 8, 24]} />
        <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh position={[0, height / 2 + 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, height, 10]} />
        <meshStandardMaterial color="#d9a441" roughness={0.65} />
      </mesh>
      {[0.75, 1.35, 1.95, 2.55, 3.15, 3.75].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.058, 0.016, 6, 12]} />
          <meshStandardMaterial color="#a16207" roughness={0.7} />
        </mesh>
      ))}
      {/* Inverted brass pot (kalash) on top */}
      <group position={[0, height + 0.4, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.15, 0.26, 16]} />
          <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.18, 14, 10]} />
          <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <coneGeometry args={[0.1, 0.2, 12]} />
          <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color="#fde047" roughness={0.25} metalness={0.5} />
        </mesh>
      </group>
      {/* Green silk cloth with gold border, hanging from below the pot */}
      <Sway phase={0.4} amount={0.025} speed={0.8}>
        <group position={[0.58, height - 0.58, 0.02]} rotation={[0, 0, -0.035]}>
          <mesh castShadow>
            <boxGeometry args={[1.12, 1.46, 0.035]} />
            <meshStandardMaterial color="#15803d" roughness={0.72} />
          </mesh>
          <mesh position={[0.48, 0, 0.025]}>
            <boxGeometry args={[0.11, 1.46, 0.045]} />
            <meshStandardMaterial color="#fde047" roughness={0.55} />
          </mesh>
          <mesh position={[-0.48, 0, 0.025]}>
            <boxGeometry args={[0.08, 1.46, 0.045]} />
            <meshStandardMaterial color="#f97316" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.67, 0.025]}>
            <boxGeometry args={[1.12, 0.11, 0.045]} />
            <meshStandardMaterial color="#fde047" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.67, 0.025]}>
            <boxGeometry args={[1.12, 0.09, 0.045]} />
            <meshStandardMaterial color="#f97316" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.45} />
          </mesh>
        </group>
      </Sway>
      {/* Mango leaves + marigold garland hanging at the top */}
      <Beads
        points={Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return [Math.cos(a) * 0.26 + 0.12, height - 0.1 - (i % 3) * 0.14, Math.sin(a) * 0.1 + 0.08] as V3;
        })}
        colors={[...MARIGOLD]}
        radii={0.085}
        roughness={0.72}
      />
      <Beads
        points={Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return [Math.cos(a) * 0.3 + 0.12, height + 0.02, Math.sin(a) * 0.12 + 0.06] as V3;
        })}
        colors={LEAF_GREENS}
        radii={[0.075, 0.2, 0.03]}
        rotations={Array.from({ length: 10 }, (_, i) => [0, 0, -0.6 + (i % 3) * 0.3])}
        roughness={0.7}
      />
    </group>
  );
}

/** Brass kalash with coconut and mango leaves, placed on a rangoli. */
export function Kalash({ position, scale = 1 }: { position: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.26, 0]} scale={[1, 0.95, 1]} castShadow>
        <sphereGeometry args={[0.27, 18, 14]} />
        <meshStandardMaterial color="#d4a23c" roughness={0.26} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.16, 0.23, 0.1, 18]} />
        <meshStandardMaterial color="#e0b04c" roughness={0.26} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.57, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.03, 8, 20]} />
        <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.272, 0.025, 6, 24]} />
        <meshStandardMaterial color="#dc2626" roughness={0.65} />
      </mesh>
      {/* Mango leaves around the coconut */}
      {[-0.85, -0.42, 0, 0.42, 0.85].map((r, i) => (
        <mesh key={i} position={[Math.sin(r) * 0.28, 0.8, 0]} rotation={[0, 0, -r * 0.75]} scale={[0.075, 0.24, 0.026]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={i % 2 ? '#15803d' : '#22c55e'} roughness={0.68} />
        </mesh>
      ))}
      <mesh position={[0, 0.76, 0.02]} scale={[0.15, 0.18, 0.15]} castShadow>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#7c4a21" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.62, 0.26]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#fde047" roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.05, 0.12, 0.32 - i * 0.02]}>
          <cylinderGeometry args={[0.03, 0.045, 0.1, 8]} />
          <meshStandardMaterial color={['#dc2626', '#fde047', '#f97316'][i]} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/** Pongal pot overflowing with milk-rice, sugarcane stalks and banana leaves. */
export function PongalPot({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const stalks = [
    { p: [0.3, 1.65, -0.26] as V3, rot: [0.03, 0, -0.14] as V3, h: 3.15, c: '#65a30d' },
    { p: [-0.26, 1.55, -0.3] as V3, rot: [-0.04, 0, 0.2] as V3, h: 2.95, c: '#84cc16' },
    { p: [0.02, 1.48, -0.4] as V3, rot: [0.1, 0, 0.02] as V3, h: 2.8, c: '#4d7c0f' },
  ];
  return (
    <group position={position} scale={scale}>
      {/* Firewood */}
      {[
        { rot: 0.35, z: 0.05 },
        { rot: -0.4, z: -0.08 },
        { rot: 1.25, z: 0.14 },
      ].map((l, i) => (
        <mesh key={i} position={[0, 0.075 + (i === 2 ? 0.05 : 0), l.z]} rotation={[Math.PI / 2, 0, l.rot]} castShadow>
          <cylinderGeometry args={[0.07, 0.075, 1.05, 8]} />
          <meshStandardMaterial color={i === 2 ? '#7c4a21' : '#6b3e1c'} roughness={0.92} />
        </mesh>
      ))}
      {/* Three stones */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, 0.13, Math.sin(a) * 0.5]} scale={[0.14, 0.1, 0.12]}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#78716c" roughness={0.9} flatShading />
          </mesh>
        );
      })}
      {/* Clay pot */}
      <mesh position={[0, 0.57, 0]} scale={[1, 0.92, 1]} castShadow>
        <sphereGeometry args={[0.52, 22, 16]} />
        <meshStandardMaterial color="#a8552e" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.97, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.44, 0.14, 22]} />
        <meshStandardMaterial color="#9a4a26" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.045, 8, 24]} />
        <meshStandardMaterial color="#f6c453" roughness={0.42} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.03, 6, 26]} />
        <meshStandardMaterial color="#f97316" roughness={0.6} />
      </mesh>
      {/* Overflowing pongal */}
      <mesh position={[0, 1.04, 0.02]} scale={[0.34, 0.16, 0.32]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#fff7e6" roughness={0.52} />
      </mesh>
      {[
        { p: [0.24, 1.08, 0.16] as V3, s: [0.17, 0.13, 0.15] as V3 },
        { p: [-0.18, 1.1, 0.2] as V3, s: [0.15, 0.12, 0.14] as V3 },
        { p: [0.36, 0.92, 0.27] as V3, s: [0.12, 0.19, 0.1] as V3 },
        { p: [0.4, 0.72, 0.29] as V3, s: [0.09, 0.14, 0.08] as V3 },
        { p: [-0.31, 0.94, 0.26] as V3, s: [0.1, 0.15, 0.09] as V3 },
      ].map((d, i) => (
        <mesh key={i} position={d.p} scale={d.s}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#fffbeb' : '#fef3c7'} roughness={0.52} />
        </mesh>
      ))}
      {/* Cashews / raisins */}
      <Beads
        points={[
          [0.1, 1.14, 0.2],
          [-0.08, 1.15, 0.24],
          [0.22, 1.1, 0.03],
          [-0.2, 1.12, 0.08],
        ]}
        colors={['#d97706', '#7c2d12', '#fbbf24', '#92400e']}
        radii={0.04}
        roughness={0.6}
      />
      {/* Sugarcane stalks */}
      {stalks.map((s, i) => (
        <group key={i} position={s.p} rotation={s.rot}>
          <mesh castShadow>
            <cylinderGeometry args={[0.045, 0.055, s.h, 9]} />
            <meshStandardMaterial color={s.c} roughness={0.62} />
          </mesh>
          {[-0.38, -0.12, 0.14, 0.38].map((f) => (
            <mesh key={f} position={[0, f * s.h, 0]}>
              <cylinderGeometry args={[0.062, 0.062, 0.055, 9]} />
              <meshStandardMaterial color="#3f6212" roughness={0.72} />
            </mesh>
          ))}
          {[-0.3, 0.1, 0.36].map((f, k) => (
            <mesh key={k} position={[k % 2 ? -0.2 : 0.2, f * s.h + s.h * 0.06, k % 2 ? 0.05 : -0.05]} rotation={[0.2, 0, k % 2 ? 0.95 : -0.95]} scale={[0.14, 0.62, 0.035]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color={k % 2 ? '#22c55e' : '#16a34a'} roughness={0.68} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Banana leaves at the base */}
      {[0.2, 2.3, 4.1].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.6, 0.06 + i * 0.012, Math.sin(a) * 0.55]} rotation={[-Math.PI / 2, 0, a]} scale={[0.34, 0.72, 0.03]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#16a34a' : '#15803d'} roughness={0.68} />
        </mesh>
      ))}
      {/* Small turmeric plant */}
      <group position={[-0.48, 0, 0.32]}>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.52, 7]} />
          <meshStandardMaterial color="#65a30d" roughness={0.7} />
        </mesh>
        {[-0.55, 0.1, 0.65].map((r, i) => (
          <mesh key={i} position={[Math.sin(r) * 0.18, 0.56 + (i === 1 ? 0.1 : 0), 0]} rotation={[0, 0, -r]} scale={[0.12, 0.27, 0.035]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={i === 1 ? '#facc15' : '#4d7c0f'} roughness={0.68} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ==========================================================================
   Maha Shivratri altar
   ========================================================================== */

export function ShivAltar({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const flora = useMemo(() => {
    const leaves: V3[] = [];
    const lcol: string[] = [];
    const lrot: V3[] = [];
    const flowers: V3[] = [];
    const fcol: string[] = [];
    const rand = seeded(91);
    for (let i = 0; i < 18; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.2 + rand() * 0.5;
      leaves.push([Math.cos(a) * r, 0.34 + rand() * 0.08, Math.sin(a) * r * 0.72 + 0.05]);
      lcol.push(LEAF_GREENS[i % LEAF_GREENS.length]);
      lrot.push([0.2, a, 1.1 + rand() * 0.5]);
    }
    for (let i = 0; i < 7; i++) {
      const x = -0.12 + (i / 6) * 0.24;
      const z = 0.24 + Math.sin((i / 6) * Math.PI) * 0.1;
      leaves.push([x, 1.24 + Math.abs(i - 3) * 0.015, z]);
      lcol.push(LEAF_GREENS[(i + 1) % LEAF_GREENS.length]);
      lrot.push([0.5, 0, i % 2 ? 0.7 : -0.7]);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 0.38 + (i % 3) * 0.09;
      flowers.push([Math.cos(a) * r, 0.4 + (i % 2) * 0.05, Math.sin(a) * r * 0.76 + 0.06]);
      fcol.push(i % 3 === 0 ? '#93c5fd' : i % 3 === 1 ? '#f8fafc' : '#e0f2fe');
    }
    return { leaves, lcol, lrot, flowers, fcol };
  }, []);
  return (
    <group position={position} scale={scale}>
      {/* Dark stone platform */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.06, 0.18, 1.36]} />
        <meshStandardMaterial color="#273449" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.23, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[1.74, 0.11, 1.08]} />
        <meshStandardMaterial color="#3b4a61" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.295, 0.02]}>
        <boxGeometry args={[1.86, 0.035, 1.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.28} metalness={0.75} />
      </mesh>
      {/* Yoni base + lingam */}
      <mesh position={[0, 0.38, 0.1]} scale={[0.62, 0.13, 0.42]}>
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.84, 0.1]} scale={[0.33, 0.64, 0.33]} castShadow>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial color="#172033" roughness={0.32} metalness={0.12} />
      </mesh>
      {/* Tripundra (three white lines) + kumkum */}
      {[-0.18, 0, 0.18].map((dy, i) => {
        const r = 0.33 * Math.sqrt(Math.max(0.15, 1 - (dy / 0.64) ** 2)) + 0.013;
        return (
          <mesh key={i} position={[0, 0.84 + dy, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.023, 8, 30]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.72} />
          </mesh>
        );
      })}
      <mesh position={[0.19, 0.96, 0.335]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#ef4444" roughness={0.6} />
      </mesh>
      <Beads points={flora.leaves} colors={flora.lcol} radii={[0.07, 0.2, 0.03]} rotations={flora.lrot} roughness={0.68} />
      <Beads points={flora.flowers} colors={flora.fcol} radii={0.075} roughness={0.55} />
      {/* Trishul */}
      <group position={[0.72, 0, -0.42]}>
        <mesh position={[0, 1.75, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 3.2, 10]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, 3.42, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.12, 10]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, 3.92, 0]}>
          <coneGeometry args={[0.1, 0.9, 10]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.88} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.24, 3.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.23, 0.055, 8, 18, Math.PI * 0.9]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.88} />
            </mesh>
            <mesh position={[s * 0.44, 3.88, 0]}>
              <coneGeometry args={[0.075, 0.5, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.88} />
            </mesh>
          </group>
        ))}
        {/* Damru tied below the trident head */}
        <group position={[0.2, 2.92, 0.02]} rotation={[0, 0, -0.25]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.02, 0.16, 0.22, 12]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.16, 0.22, 12]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 10]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.6} />
          </mesh>
        </group>
        <Beads
          points={[
            [-0.12, 2.98, 0],
            [0.12, 2.84, 0],
          ]}
          colors="#ef4444"
          radii={0.06}
          roughness={0.6}
        />
      </group>
      {/* White flowers + bel leaves at the base */}
      <Beads
        points={[
          [-0.62, 0.38, 0.44],
          [0.52, 0.38, 0.46],
          [0.1, 0.36, 0.56],
        ]}
        colors={['#f8fafc', '#bfdbfe', '#e0f2fe']}
        radii={0.085}
        roughness={0.55}
      />
      <GlowDots points={[[0, 1.38, 0.14], [0.72, 3.55, -0.42]]} colors={['#bfdbfe', '#e0f2fe', '#93c5fd']} size={1.8} opacity={0.32} twinkle speed={1.3} minBrightness={0.7} />
    </group>
  );
}

/* ==========================================================================
   Ram Navami dhanush + saffron pennants
   ========================================================================== */

function Pennant({ position, color = '#f97316', width = 0.78, height = 0.52, rotation = 0 }: { position: V3; color?: string; width?: number; height?: number; rotation?: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, height / 2, 0, 0, -height / 2, 0, width, 0, 0], 3));
    g.computeVertexNormals();
    return g;
  }, [width, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <Sway position={position} phase={rotation} amount={0.07} speed={1.2}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} emissive={color} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, height + 0.04, 6]} />
        <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
      </mesh>
    </Sway>
  );
}

export function RamDhanush({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const bowArc = Math.PI * 1.36;
  const bowRot = Math.PI - bowArc / 2 + 0.1;
  const tip = { x: Math.cos(Math.PI - 0.4) * 0.98, y: Math.sin(Math.PI - 0.4) * 0.98 };
  const laddoo: V3[] = [
    [-0.52, 0.42, 0.38],
    [-0.4, 0.42, 0.45],
    [-0.58, 0.42, 0.48],
    [-0.48, 0.5, 0.43],
  ];
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.22, 1.16]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.245, 0]}>
        <boxGeometry args={[1.98, 0.05, 1.24]} />
        <meshStandardMaterial color="#f97316" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.28, 0.03]} castShadow>
        <boxGeometry args={[1.24, 0.14, 0.82]} />
        <meshStandardMaterial color="#fde68a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.355, 0.03]}>
        <boxGeometry args={[1.32, 0.035, 0.9]} />
        <meshStandardMaterial color="#f6c453" roughness={0.4} metalness={0.35} />
      </mesh>
      {/* Saffron flags */}
      {[-0.88, 0.88].map((x, i) => (
        <group key={x} position={[x, 0, -0.34]}>
          <mesh position={[0, 1.42, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 2.76, 8]} />
            <meshStandardMaterial color="#b45309" roughness={0.55} />
          </mesh>
          <mesh position={[0, 2.86, 0]}>
            <sphereGeometry args={[0.065, 8, 6]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
          </mesh>
          <Pennant position={[0.02, 2.6, 0]} width={0.74} height={0.5} color={i === 0 ? '#f97316' : '#f59e0b'} rotation={i ? 1.4 : 0.5} />
        </group>
      ))}
      {/* Golden bow */}
      <group position={[-0.12, 1.78, 0.08]}>
        <mesh rotation={[0, 0, bowRot]} castShadow>
          <torusGeometry args={[0.98, 0.065, 10, 42, bowArc]} />
          <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.72} emissive="#b45309" emissiveIntensity={0.25} />
        </mesh>
        {/* Grip */}
        <mesh position={[0.92, 0, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.34, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.65} />
        </mesh>
        {[-0.26, 0.26].map((y) => (
          <mesh key={y} position={[0.92, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.085, 0.02, 6, 16]} />
            <meshStandardMaterial color="#fde047" roughness={0.4} metalness={0.4} />
          </mesh>
        ))}
        {/* Arrow */}
        <mesh position={[0.05, 0, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 2.4, 8]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[1.34, 0, 0.05]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.1, 0.32, 10]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.85} />
        </mesh>
        {[
          [-0.92, 0.11, 0.16, 0.6],
          [-0.92, -0.11, 0.16, -0.6],
          [-1.04, 0.11, 0.16, 0.6],
          [-1.04, -0.11, 0.16, -0.6],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, r]} scale={[0.17, 0.055, 0.025]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={i % 2 ? '#f8fafc' : '#f97316'} roughness={0.6} />
          </mesh>
        ))}
        {/* Marigold garland on the bow */}
        <Beads
          points={Array.from({ length: 14 }, (_, i) => {
            const a = Math.PI * 0.55 + (i / 13) * Math.PI * 0.9;
            return [Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.06] as V3;
          })}
          colors={[...MARIGOLD, ...MARIGOLD]}
          radii={0.07}
          roughness={0.72}
        />
      </group>
      {/* Bow string */}
      <Beads
        points={Array.from({ length: 12 }, (_, i) => {
          const y = -0.84 + (i / 11) * 1.68;
          return [-0.12 + 0.6, 1.78 + y, 0.06] as V3;
        })}
        colors="#fef3c7"
        radii={0.02}
        material="basic"
      />
      <GlowDots points={[[0, 1.95, 0.2]]} colors={['#fde68a', '#fb923c']} size={2.2} opacity={0.25} />
      {/* Laddoo prasad */}
      <mesh position={[-0.48, 0.39, 0.42]}>
        <cylinderGeometry args={[0.25, 0.21, 0.045, 20]} />
        <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.7} />
      </mesh>
      {laddoo.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.085, 10, 8]} />
          <meshStandardMaterial color={i % 2 ? '#fb923c' : '#f59e0b'} roughness={0.72} />
        </mesh>
      ))}
      <mesh position={[tip.x, 0.3, 0.3]} visible={false}>
        <sphereGeometry args={[0.01, 4, 4]} />
      </mesh>
    </group>
  );
}

/* ==========================================================================
   Waving tricolour / Nishan Sahib flags
   ========================================================================== */

function WavingFlag({
  position,
  height = 4.35,
  width = 2.05,
  flagH = 1.36,
  flagY = 3.55,
  kind = 'tricolour',
  scale = 1,
}: {
  position: V3;
  height?: number;
  width?: number;
  flagH?: number;
  flagY?: number;
  kind?: 'tricolour' | 'nishan';
  scale?: number;
}) {
  const still = useStill();
  const triTex = useOwnTexture(() => makeTricolourTexture(), []);
  const nishanTex = useOwnTexture(() => makeNishanTexture(), []);
  const flagGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, flagH, 18, 8);
    g.translate(width / 2, 0, 0);
    g.userData.base = Float32Array.from(g.attributes.position.array);
    return g;
  }, [width, flagH]);
  useEffect(() => () => flagGeo.dispose(), [flagGeo]);
  useFrame(({ clock }) => {
    const pos = flagGeo.attributes.position as THREE.BufferAttribute;
    const base = flagGeo.userData.base as Float32Array;
    const t = still ? 0 : clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const f = Math.max(0, x / width);
      pos.setZ(i, Math.sin(x * 3.1 - t * 3.5) * 0.15 * f + Math.sin(x * 6.2 - t * 2.1 + y * 1.6) * 0.045 * f);
    }
    pos.needsUpdate = true;
  });
  const poleColor = kind === 'tricolour' ? '#cbd5e1' : '#f59e0b';
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.09, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.48, 0.58, 0.18, 20]} />
        <meshStandardMaterial color="#f1ede6" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.34, 0.4, 0.1, 20]} />
        <meshStandardMaterial color="#f6c453" roughness={0.38} metalness={0.45} />
      </mesh>
      <mesh position={[0, height / 2 + 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, height, 10]} />
        <meshStandardMaterial color={poleColor} roughness={0.3} metalness={kind === 'tricolour' ? 0.7 : 0.55} />
      </mesh>
      <mesh position={[0, height + 0.29, 0]}>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.72} />
      </mesh>
      <mesh geometry={flagGeo} position={[0.04, flagY + 0.22, 0.04]}>
        <meshBasicMaterial
          map={kind === 'tricolour' ? triTex : nishanTex}
          transparent={kind === 'nishan'}
          alphaTest={kind === 'nishan' ? 0.08 : 0}
          side={THREE.DoubleSide}
          toneMapped={kind === 'tricolour'}
          depthWrite={kind === 'tricolour'}
        />
      </mesh>
      {kind === 'tricolour' && (
        <Beads
          points={Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return [Math.cos(a) * 0.56, 0.26, Math.sin(a) * 0.56] as V3;
          })}
          colors={['#ff9933', '#f8fafc', '#138808']}
          radii={0.095}
          roughness={0.7}
        />
      )}
      <GlowDots points={[[0.8, flagY + 0.24, 0.25], [1.5, flagY + 0.25, 0.2]]} colors={kind === 'tricolour' ? ['#ffd08a', '#bfe3ff', '#b7f5c4'] : ['#ffe7a8', '#93c5fd']} size={1.5} opacity={0.25} />
    </group>
  );
}

export function TricolourFlag({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  return <WavingFlag position={position} scale={scale} kind="tricolour" />;
}

export function NishanSahib({ position, scale = 1 }: { position: V3; scale?: number }) {
  return <WavingFlag position={position} scale={scale} kind="nishan" width={1.95} flagH={1.16} flagY={3.45} height={4.25} />;
}

/** Slow-spinning Ashoka Chakra medallion for Republic Day. */
export function AshokaChakra({ position, radius = 0.62, top = 5.26 }: { position: V3; radius?: number; top?: number }) {
  const ref = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = still ? 0 : clock.elapsedTime * 0.22;
  });
  const [x, y, z] = position;
  const drop = top - (y + radius);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, radius + drop / 2 + 0.02, 0]}>
        <cylinderGeometry args={[0.014, 0.014, drop, 5]} />
        <meshStandardMaterial color="#b45309" roughness={0.7} />
      </mesh>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, 0.055, 10, 48]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh>
          <torusGeometry args={[radius * 0.9, 0.035, 8, 44]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.4} />
        </mesh>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48, 0.01]} rotation={[0, 0, a - Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, radius * 0.86, 5]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.4} />
            </mesh>
          );
        })}
        <mesh position={[0, 0, 0.02]}>
          <cylinderGeometry args={[radius * 0.13, radius * 0.13, 0.06, 18]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.4} />
        </mesh>
      </group>
      <GlowDots points={[[0, 0, 0.16]]} colors={['#f6c453', '#93c5fd']} size={radius * 3} opacity={0.22} />
    </group>
  );
}

/** Kite bobbing in the air with a little bow-studded tail. */
export function FloatingKite({
  position,
  color = '#f97316',
  color2 = '#f8fafc',
  scale = 1,
  phase = 0,
}: {
  position: V3;
  color?: string;
  color2?: string;
  scale?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const still = useStill();
  const tail = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    for (let i = 0; i < 7; i++) {
      pts.push([Math.sin(i * 0.9 + 0.3) * 0.2 * (i / 6 + 0.2), -0.56 - i * 0.2, 0.02]);
      cols.push(i % 2 ? color2 : color);
    }
    return { pts, cols };
  }, [color, color2]);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = still ? 0 : clock.elapsedTime;
    g.position.y = position[1] + Math.sin(t * 1.1 + phase) * 0.16;
    g.rotation.z = Math.sin(t * 0.8 + phase) * 0.09 + 0.12;
    g.rotation.y = 0.22 + Math.sin(t * 0.6 + phase) * 0.12;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.58, 0.58, 0.025]} />
        <meshStandardMaterial color={color} roughness={0.7} emissive={color} emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.3, 0.3, 0.022]} />
        <meshStandardMaterial color={color2} roughness={0.65} emissive={color2} emissiveIntensity={0.18} />
      </mesh>
      {/* Cross sticks */}
      <mesh position={[0, 0, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.78, 5]} />
        <meshStandardMaterial color="#7c4a21" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <cylinderGeometry args={[0.012, 0.012, 0.78, 5]} />
        <meshStandardMaterial color="#7c4a21" roughness={0.7} />
      </mesh>
      <Beads points={tail.pts} colors={tail.cols} radii={[0.085, 0.045, 0.02]} material="basic" />
      <Wires segments={[[[0, -0.4, 0], [tail.pts[0][0], tail.pts[0][1], 0.02]]]} color="#f8fafc" opacity={0.7} />
    </group>
  );
}

/* ==========================================================================
   Gandhi Jayanti charkha
   ========================================================================== */

export function Charkha({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const wheelRef = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => {
    if (wheelRef.current) wheelRef.current.rotation.z = still ? 0 : -clock.elapsedTime * 1.35;
  });
  return (
    <group position={position} scale={scale}>
      {/* Khadi mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0.08]}>
        <planeGeometry args={[2.3, 1.5]} />
        <meshStandardMaterial color="#f4ecd9" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.08]}>
        <ringGeometry args={[0.66, 0.74, 4]} />
        <meshStandardMaterial color="#4d7c0f" roughness={0.9} />
      </mesh>
      {/* Low wooden table */}
      <mesh position={[0, 0.68, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[1.92, 0.15, 0.74]} />
        <meshStandardMaterial color="#9a6a34" roughness={0.62} />
      </mesh>
      {[
        [-0.82, 0.3],
        [0.82, 0.3],
        [-0.82, -0.2],
        [0.82, -0.2],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.34, z + 0.06]} castShadow>
          <boxGeometry args={[0.11, 0.68, 0.11]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.68} />
        </mesh>
      ))}
      {/* Wheel + spokes */}
      <group position={[-0.3, 1.42, 0.12]}>
        <group ref={wheelRef}>
          <mesh castShadow>
            <torusGeometry args={[0.73, 0.058, 12, 44]} />
            <meshStandardMaterial color="#92400e" roughness={0.5} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.62, 0.022, 8, 40]} />
            <meshStandardMaterial color="#b45309" roughness={0.55} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0]} rotation={[0, 0, -a]}>
                <cylinderGeometry args={[0.023, 0.023, 0.68, 6]} />
                <meshStandardMaterial color="#a16207" roughness={0.58} />
              </mesh>
            );
          })}
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.16, 14]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.86, 0.1]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.5} />
          </mesh>
          <mesh position={[0, -1.0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.26, 10]} />
            <meshStandardMaterial color="#d6ad77" roughness={0.55} />
          </mesh>
        </group>
        {/* Axle support */}
        <mesh position={[0, -0.52, 0.12]}>
          <boxGeometry args={[0.14, 0.82, 0.16]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, -0.04]}>
          <cylinderGeometry args={[0.05, 0.05, 0.34, 8]} />
          <meshStandardMaterial color="#a16207" roughness={0.45} metalness={0.25} />
        </mesh>
      </group>
      {/* Spindle post + thread */}
      <group position={[0.58, 0.76, 0.06]}>
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.15, 0.78, 0.16]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.66} />
        </mesh>
        <mesh position={[0, 0.56, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]}>
          <cylinderGeometry args={[0.03, 0.04, 1.15, 8]} />
          <meshStandardMaterial color="#a16207" roughness={0.42} metalness={0.3} />
        </mesh>
        <mesh position={[-0.28, 0.58, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.085, 0.085, 0.3, 14]} />
          <meshStandardMaterial color="#faf7ef" roughness={0.96} />
        </mesh>
        {/* Cotton bundle */}
        <mesh position={[0.24, 0.07, 0.14]}>
          <sphereGeometry args={[0.15, 12, 8]} />
          <meshStandardMaterial color="#fefcf5" roughness={1} />
        </mesh>
        <mesh position={[0.1, 0.06, 0.2]} scale={[0.13, 0.08, 0.12]}>
          <sphereGeometry args={[1, 10, 6]} />
          <meshStandardMaterial color="#f5f0e4" roughness={1} />
        </mesh>
      </group>
      <Wires
        segments={[
          [[-0.3, 1.42, 0.18], [0.3, 1.32, 0.1]],
          [[-0.3, 1.42, 0.18], [0.46, 0.82, 0.2]],
        ]}
        color="#faf7ee"
        opacity={0.9}
      />
      {/* Folded khadi cloth */}
      <mesh position={[0.36, 0.8, 0.22]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.46, 0.08, 0.32]} />
        <meshStandardMaterial color="#f8f5ec" roughness={0.96} />
      </mesh>
    </group>
  );
}

/* ==========================================================================
   Baisakhi wheat sheaf + dhol
   ========================================================================== */

export function WheatSheaf({ position, scale = 1 }: { position: V3; scale?: number }) {
  const data = useMemo(() => {
    const rand = seeded(44);
    const stalks: Array<{ rx: number; rz: number; h: number; c: string; top: V3 }> = [];
    for (let i = 0; i < 15; i++) {
      const rz = (rand() * 2 - 1) * 0.34;
      const rx = (rand() * 2 - 1) * 0.2;
      const h = 1.85 + rand() * 0.55;
      const v = new THREE.Vector3(0, h, 0).applyEuler(new THREE.Euler(rx, 0, rz));
      stalks.push({ rx, rz, h, c: ['#eab308', '#facc15', '#ca8a04', '#f59e0b'][i % 4], top: [v.x, v.y, v.z] });
    }
    const heads: V3[] = [];
    const hcol: string[] = [];
    stalks.forEach((s, i) => {
      for (let k = 0; k < 4; k++) {
        heads.push([s.top[0] + Math.sin(i + k) * 0.03, s.top[1] - k * 0.1, s.top[2] + Math.cos(i + k) * 0.03]);
        hcol.push(k % 2 ? '#fde047' : '#eab308');
      }
    });
    return { stalks, heads, hcol };
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.26, 0.32, 0.16, 16]} />
        <meshStandardMaterial color="#b45309" roughness={0.72} />
      </mesh>
      {data.stalks.map((s, i) => (
        <group key={i} position={[0, 0.1, 0]} rotation={[s.rx, 0, s.rz]}>
          <mesh position={[0, s.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.028, s.h, 6]} />
            <meshStandardMaterial color={s.c} roughness={0.72} />
          </mesh>
        </group>
      ))}
      <Beads points={data.heads} colors={data.hcol} radii={[0.052, 0.15, 0.052]} roughness={0.75} />
      {/* Orange ribbon tie */}
      <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.045, 8, 20]} />
        <meshStandardMaterial color="#ea580c" roughness={0.6} />
      </mesh>
      <mesh position={[0.18, 0.76, 0.14]} rotation={[0, 0, -0.5]} scale={[0.09, 0.22, 0.03]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f97316" roughness={0.65} />
      </mesh>
    </group>
  );
}

export function Dhol({ position, scale = 1, rotation = 0.16 }: { position: V3; scale?: number; rotation?: number }) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      {/* Stand */}
      {[-0.26, 0.26].map((x) => (
        <group key={x} position={[x, 0.25, 0]}>
          <mesh rotation={[0, 0, 0.55]} castShadow>
            <boxGeometry args={[0.07, 0.72, 0.07]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.72} />
          </mesh>
          <mesh rotation={[0, 0, -0.55]} castShadow>
            <boxGeometry args={[0.07, 0.72, 0.07]} />
            <meshStandardMaterial color="#7c4a21" roughness={0.72} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0.78, 0]}>
        {/* Barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 0.78, 1]} castShadow>
          <sphereGeometry args={[0.62, 22, 16]} />
          <meshStandardMaterial color="#b4532a" roughness={0.55} />
        </mesh>
        {[-0.56, 0.56].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.36, 0.36, 0.07, 22]} />
              <meshStandardMaterial color="#f8f1df" roughness={0.72} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.36, 0.04, 8, 24]} />
              <meshStandardMaterial color="#7c4a21" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Decorative bands */}
        {[-0.25, 0, 0.25].map((x, i) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[i === 1 ? 0.515 : 0.45, 0.032, 8, 26]} />
            <meshStandardMaterial color={i === 1 ? '#facc15' : '#f97316'} roughness={0.45} />
          </mesh>
        ))}
        {/* Strap */}
        <mesh position={[0.08, 0.14, 0.42]} rotation={[0.1, 0, 0.45]} scale={[0.05, 0.72, 0.035]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
        {/* Beater sticks */}
        <group position={[0.78, 0.18, 0.32]} rotation={[0, 0, -0.9]}>
          <mesh>
            <cylinderGeometry args={[0.026, 0.032, 0.86, 8]} />
            <meshStandardMaterial color="#d6ad77" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.55} />
          </mesh>
        </group>
        <group position={[0.66, 0.06, 0.52]} rotation={[0.2, 0, -0.55]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.028, 0.74, 8]} />
            <meshStandardMaterial color="#c28a4a" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshStandardMaterial color="#f6c453" roughness={0.55} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function BaisakhiSet({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Dhol position={[-0.38, 0, 0.06]} scale={0.95} rotation={0.18} />
      <WheatSheaf position={[0.52, 0, 0.06]} scale={0.98} />
    </group>
  );
}

/* ==========================================================================
   Buddha Purnima lotus pedestal
   ========================================================================== */

export function LotusPedestal({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.04, 0.18, 1.34]} />
        <meshStandardMaterial color="#f3e6cf" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.23, 0]} castShadow>
        <boxGeometry args={[1.62, 0.11, 1.02]} />
        <meshStandardMaterial color="#e7d2ac" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[1.74, 0.04, 1.14]} />
        <meshStandardMaterial color="#d4a23c" roughness={0.36} metalness={0.45} />
      </mesh>
      {/* Water bowl */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.48, 0.17, 26]} />
        <meshStandardMaterial color="#c28a2c" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.49, 0]}>
        <cylinderGeometry args={[0.53, 0.53, 0.02, 26]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.1} transparent opacity={0.82} />
      </mesh>
      {/* Lotus leaves */}
      {[0.4, 2.2, 4.3].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.46, 0.51, Math.sin(a) * 0.42]} rotation={[-Math.PI / 2, 0, a]} scale={[0.25, 0.17, 0.02]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#15803d' : '#16a34a'} roughness={0.65} />
        </mesh>
      ))}
      {/* Halo */}
      <mesh position={[0, 1.3, -0.36]}>
        <torusGeometry args={[0.92, 0.04, 8, 40]} />
        <meshStandardMaterial color="#f6c453" emissive="#f59e0b" emissiveIntensity={0.65} roughness={0.3} metalness={0.55} />
      </mesh>
      {/* Lotus petals in three rings */}
      {[
        { n: 12, r: 0.33, y: 0.64, tilt: 0.95, s: [0.19, 0.44, 0.085] as V3, c: '#fb7185', off: 0 },
        { n: 10, r: 0.22, y: 0.77, tilt: 0.62, s: [0.17, 0.4, 0.08] as V3, c: '#f9a8d4', off: 0.3 },
        { n: 8, r: 0.11, y: 0.88, tilt: 0.32, s: [0.14, 0.34, 0.07] as V3, c: '#fce7f3', off: 0.65 },
      ].map((layer, li) =>
        Array.from({ length: layer.n }, (_, i) => {
          const a = (i / layer.n) * Math.PI * 2 + layer.off;
          return (
            <group key={`${li}-${i}`} rotation={[0, -a, 0]}>
              <mesh position={[layer.r, layer.y, 0]} rotation={[0, 0, -layer.tilt]} scale={layer.s} castShadow>
                <sphereGeometry args={[1, 12, 10]} />
                <meshStandardMaterial color={i % 3 === 0 ? '#fda4af' : layer.c} roughness={0.55} side={THREE.DoubleSide} />
              </mesh>
            </group>
          );
        })
      )}
      {/* Golden centre + stamens */}
      <mesh position={[0, 0.86, 0]}>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshStandardMaterial color="#f6c453" emissive="#f59e0b" emissiveIntensity={0.5} roughness={0.3} metalness={0.55} />
      </mesh>
      <Beads
        points={Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return [Math.cos(a) * 0.16, 0.98, Math.sin(a) * 0.16] as V3;
        })}
        colors="#fde047"
        radii={0.036}
        material="basic"
      />
      <GlowDots points={[[0, 1.05, 0.08], [0, 1.32, -0.3]]} colors={['#fde68a', '#fbcfe8', '#fef3c7']} size={2.2} opacity={0.3} twinkle speed={1.2} minBrightness={0.75} />
    </group>
  );
}

/* ==========================================================================
   Raksha Bandhan rakhis + thali
   ========================================================================== */

export function Rakhi({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.2,
  colors = ['#e11d48', '#f6c453', '#fb7185', '#f8fafc'],
  thread = '#e11d48',
}: {
  position?: V3;
  rotation?: V3;
  radius?: number;
  colors?: string[];
  thread?: string;
}) {
  const petals = useMemo(() => {
    const pts: V3[] = [];
    const cols: string[] = [];
    const rot: V3[] = [];
    const rad: Array<[number, number, number]> = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pts.push([Math.cos(a) * radius * 0.4, Math.sin(a) * radius * 0.4, 0.02]);
      cols.push(colors[(i + 1) % colors.length]);
      rot.push([0, 0, a]);
      rad.push([radius * 0.32, radius * 0.17, radius * 0.07]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.26;
      pts.push([Math.cos(a) * radius * 0.95, Math.sin(a) * radius * 0.95, 0.03]);
      cols.push(i % 2 ? '#fde68a' : '#fef3c7');
      rot.push([0, 0, 0]);
      rad.push([radius * 0.085, radius * 0.085, radius * 0.055]);
    }
    return { pts, cols, rot, rad };
  }, [radius, colors]);
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <torusGeometry args={[radius, radius * 0.15, 10, 30]} />
        <meshStandardMaterial color={thread} roughness={0.62} />
      </mesh>
      <Beads points={petals.pts} colors={petals.cols} radii={petals.rad} rotations={petals.rot} material="basic" />
      <mesh position={[0, 0, 0.05]}>
        <sphereGeometry args={[radius * 0.27, 12, 10]} />
        <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.6} emissive="#b45309" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.12]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[radius * 0.3, radius * 0.05, 6, 4]} />
        <meshStandardMaterial color="#fff7d6" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <sphereGeometry args={[radius * 0.1, 8, 6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} />
      </mesh>
    </group>
  );
}

export function HangingRakhi({
  position,
  top = 6.08,
  radius = 0.3,
  colors = ['#e11d48', '#f6c453', '#fb7185', '#f8fafc'],
  phase = 0,
}: {
  position: V3;
  top?: number;
  radius?: number;
  colors?: string[];
  phase?: number;
}) {
  const [x, y, z] = position;
  const drop = top - y;
  return (
    <group position={[x, top, z]}>
      <Wires segments={[[[0, 0, 0], [0, -drop, 0]]]} color="#8a7657" opacity={0.5} />
      <Sway phase={phase} amount={0.075} speed={0.85}>
        <group position={[0, -drop, 0]}>
          <Rakhi position={[0, 0, 0]} radius={radius} colors={colors} thread={colors[0]} />
          {/* Threads + tassels */}
          {[-0.12, 0.12].map((tx, i) => (
            <mesh key={i} position={[tx, -radius - 0.14, 0.02]}>
              <cylinderGeometry args={[0.012, 0.012, 0.26, 5]} />
              <meshStandardMaterial color={colors[0]} roughness={0.65} />
            </mesh>
          ))}
          <Beads
            points={[
              [-0.12, -radius - 0.29, 0.02],
              [0.12, -radius - 0.29, 0.02],
              [-0.12, -radius - 0.4, 0.02],
              [0.12, -radius - 0.4, 0.02],
            ]}
            colors={[colors[1], colors[1], colors[0], colors[0]]}
            radii={0.05}
            roughness={0.55}
          />
        </group>
      </Sway>
    </group>
  );
}

export function RakhiThali({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const [px, py, pz] = position;
  const laddoo: V3[] = [
    [0.34, 0.47, -0.24],
    [0.45, 0.47, -0.2],
    [0.39, 0.47, -0.14],
    [0.38, 0.54, -0.19],
  ];
  return (
    <group position={position} scale={scale}>
      {/* Low wooden chowki with red cloth */}
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.34, 0.94]} />
        <meshStandardMaterial color="#7c4a21" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.355, 0]}>
        <boxGeometry args={[1.38, 0.04, 1.02]} />
        <meshStandardMaterial color="#be123c" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.378, 0]}>
        <boxGeometry args={[1.26, 0.012, 0.9]} />
        <meshStandardMaterial color="#f6c453" roughness={0.55} />
      </mesh>
      {/* Brass thali */}
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.57, 0.53, 0.055, 30]} />
        <meshStandardMaterial color="#e0b04c" roughness={0.26} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.51, 0.51, 0.012, 30]} />
        <meshStandardMaterial color="#f6c453" roughness={0.24} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.025, 6, 30]} />
        <meshStandardMaterial color="#c28a2c" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Flat rakhis */}
      <Rakhi position={[-0.2, 0.458, 0.06]} rotation={[-Math.PI / 2, 0, 0.2]} radius={0.165} colors={['#e11d48', '#f6c453', '#fb7185', '#fff7ed']} thread="#be123c" />
      <Rakhi position={[0.17, 0.46, -0.13]} rotation={[-Math.PI / 2, 0, 1.1]} radius={0.145} colors={['#7c3aed', '#f6c453', '#c4b5fd', '#fde68a']} thread="#6d28d9" />
      <Rakhi position={[0.04, 0.462, 0.24]} rotation={[-Math.PI / 2, 0, 2.1]} radius={0.135} colors={['#0d9488', '#f6c453', '#5eead4', '#fef3c7']} thread="#0f766e" />
      {/* Sweets bowl */}
      <mesh position={[0.36, 0.455, -0.26]}>
        <cylinderGeometry args={[0.16, 0.12, 0.045, 18]} />
        <meshStandardMaterial color="#e0b04c" roughness={0.28} metalness={0.78} />
      </mesh>
      {laddoo.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.068, 10, 8]} />
          <meshStandardMaterial color={i % 2 ? '#fb923c' : '#f59e0b'} roughness={0.74} />
        </mesh>
      ))}
      {/* Diya on the thali */}
      <Diyas points={[[px - 0.36, py + 0.43, pz - 0.2]]} scale={0.85} />
    </group>
  );
}

/* ==========================================================================
   Guru Nanak Jayanti palki
   ========================================================================== */

export function Palki({ position = [-1.9, 0, 7.55], scale = 0.94 }: { position?: V3; scale?: number }) {
  const trims = useMemo(() => {
    const front: V3[] = [];
    const cols: string[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      front.push([-1.08 + t * 2.16, 2.8 - Math.sin(t * Math.PI) * 0.12, 0.72]);
      cols.push(MARIGOLD[i % MARIGOLD.length]);
    }
    for (let k = 0; k < 7; k++) {
      front.push([-1.04, 2.66 - k * 0.2, 0.74]);
      front.push([1.04, 2.66 - k * 0.2, 0.74]);
      cols.push(k % 2 ? '#fde047' : '#fb923c');
      cols.push(k % 2 ? '#fb923c' : '#fde047');
    }
    return { front, cols };
  }, []);
  return (
    <group position={position} scale={scale}>
      {/* White marble platform */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.18, 0.2, 1.48]} />
        <meshStandardMaterial color="#f8f5ec" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.22, 0.02]} castShadow>
        <boxGeometry args={[1.88, 0.12, 1.22]} />
        <meshStandardMaterial color="#f1eadb" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.285, 0.02]}>
        <boxGeometry args={[2.0, 0.035, 1.34]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.6} />
      </mesh>
      {/* Pillars */}
      {[
        [-0.9, -0.55],
        [-0.9, 0.55],
        [0.9, -0.55],
        [0.9, 0.55],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.62, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.07, 2.68, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.68} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.13, 0.16, 0.14, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.68} />
          </mesh>
          <mesh position={[0, 2.48, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.09, 12]} />
            <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.68} />
          </mesh>
        </group>
      ))}
      {/* Canopy + golden dome */}
      <mesh position={[0, 3.0, 0]} castShadow>
        <boxGeometry args={[2.24, 0.14, 1.38]} />
        <meshStandardMaterial color="#f6c453" roughness={0.32} metalness={0.62} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <boxGeometry args={[2.32, 0.055, 1.46]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.62} />
      </mesh>
      <mesh position={[0, 3.32, 0]} scale={[1, 0.72, 0.75]} castShadow>
        <sphereGeometry args={[0.76, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f6c453" roughness={0.28} metalness={0.72} />
      </mesh>
      <mesh position={[0, 3.92, 0]}>
        <cylinderGeometry args={[0.045, 0.07, 0.26, 10]} />
        <meshStandardMaterial color="#f6c453" roughness={0.26} metalness={0.75} />
      </mesh>
      <mesh position={[0, 4.12, 0]}>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#fde047" roughness={0.25} metalness={0.6} />
      </mesh>
      {/* Saffron & blue valance + side drapes */}
      {[-0.86, 0, 0.86].map((x, i) => (
        <mesh key={x} position={[x, 2.82, 0.69]}>
          <boxGeometry args={[0.78, 0.26, 0.04]} />
          <meshStandardMaterial color={i === 1 ? '#f97316' : '#1d4ed8'} roughness={0.68} />
        </mesh>
      ))}
      {[-1.07, 1.07].map((x, i) => (
        <group key={x}>
          <mesh position={[x, 2.05, 0.66]}>
            <boxGeometry args={[0.24, 1.42, 0.035]} />
            <meshStandardMaterial color={i ? '#1d4ed8' : '#f97316'} roughness={0.7} />
          </mesh>
          <mesh position={[x, 1.32, 0.67]}>
            <boxGeometry args={[0.24, 0.06, 0.04]} />
            <meshStandardMaterial color="#f6c453" roughness={0.45} />
          </mesh>
        </group>
      ))}
      <Beads points={trims.front} colors={trims.cols} radii={0.085} roughness={0.72} />
      {/* Cushion + draped Guru Granth Sahib (respectful aniconic book on a stand) */}
      <mesh position={[0, 0.38, 0.04]} castShadow>
        <boxGeometry args={[1.24, 0.14, 0.76]} />
        <meshStandardMaterial color="#fde68a" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.47, 0.04]}>
        <boxGeometry args={[1.08, 0.05, 0.62]} />
        <meshStandardMaterial color="#f97316" roughness={0.62} />
      </mesh>
      <group position={[0, 0.66, 0.06]} rotation={[0.28, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.34, 0.58]} />
          <meshStandardMaterial color="#fbf5e6" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.94, 0.035, 0.62]} />
          <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[-0.34, 0, 0.3]}>
          <boxGeometry args={[0.1, 0.36, 0.02]} />
          <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[0.34, 0, 0.3]}>
          <boxGeometry args={[0.1, 0.36, 0.02]} />
          <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.05, 0.3]}>
          <boxGeometry args={[0.78, 0.045, 0.025]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.07, 0.3]}>
          <boxGeometry args={[0.78, 0.035, 0.025]} />
          <meshStandardMaterial color="#f97316" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.32]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#f6c453" roughness={0.3} metalness={0.6} />
        </mesh>
      </group>
      <GlowDots points={[[0, 1.45, 0.2], [0, 2.6, 0.4]]} colors={['#ffe7a8', '#fde68a', '#bfdbfe']} size={2.1} opacity={0.3} twinkle speed={1.4} minBrightness={0.75} />
    </group>
  );
}

/* ==========================================================================
   New Year balloons
   ========================================================================== */

export function BalloonCluster({ position = [-1.9, 0, 7.6], scale = 1 }: { position?: V3; scale?: number }) {
  const balloons = [
    { p: [-0.45, 2.55, 0.1], c: '#f6c453', s: 0.95 },
    { p: [0.15, 2.95, -0.05], c: '#f472b6', s: 1.05 },
    { p: [0.6, 2.4, 0.12], c: '#60a5fa', s: 0.92 },
    { p: [-0.1, 2.15, 0.3], c: '#a78bfa', s: 0.88 },
    { p: [-0.7, 1.95, -0.2], c: '#34d399', s: 0.82 },
    { p: [0.48, 1.85, -0.25], c: '#fb7185', s: 0.8 },
    { p: [0.04, 1.62, -0.32], c: '#fde68a', s: 0.76 },
  ] as Array<{ p: V3; c: string; s: number }>;
  const strings = balloons.map((b) => [[0, 0.38, 0] as V3, [b.p[0], b.p[1] - 0.46 * b.s, b.p[2]] as V3] as [V3, V3]);
  return (
    <group position={position} scale={scale}>
      {/* Weight gift */}
      <mesh position={[0, 0.21, 0]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.08, 0.44, 0.44]} />
        <meshStandardMaterial color="#f6c453" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.44, 0.44, 0.08]} />
        <meshStandardMaterial color="#f6c453" roughness={0.4} metalness={0.4} />
      </mesh>
      <Wires segments={strings} color="#e2d4bd" opacity={0.8} />
      <Sway phase={0.3} amount={0.04} speed={0.8}>
        {balloons.map((b, i) => (
          <group key={i} position={b.p}>
            <mesh scale={[0.36 * b.s, 0.47 * b.s, 0.36 * b.s]} castShadow>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color={b.c} roughness={0.24} metalness={0.08} emissive={b.c} emissiveIntensity={0.15} />
            </mesh>
            <mesh position={[0, -0.46 * b.s, 0]}>
              <coneGeometry args={[0.07 * b.s, 0.11 * b.s, 8]} />
              <meshStandardMaterial color={b.c} roughness={0.35} />
            </mesh>
            <mesh position={[-0.13 * b.s, 0.18 * b.s, 0.26 * b.s]} scale={[0.07 * b.s, 0.11 * b.s, 0.035 * b.s]} rotation={[0, 0, 0.4]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
            </mesh>
          </group>
        ))}
      </Sway>
    </group>
  );
}
