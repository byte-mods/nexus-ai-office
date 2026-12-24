/**
 * Festival scenes for the office. Each major Indian festival (plus Christmas and New Year)
 * gets its own combination of lights, floral torans, floor art, hanging ornaments, centrepiece
 * and ambient particles. FestivalDecor is rendered above the office room and never touches
 * the agents or the furniture.
 */
import { memo, type ComponentType } from 'react';
import * as THREE from 'three';
import type { FestivalDef } from '../types';
import type { BannerPalette } from './textures';
import {
  Bunting,
  Diyas,
  FallingPetals,
  FairyCurtain,
  FestivalBanner,
  FestivalLights,
  GlowDots,
  HangingLantern,
  MARIGOLD,
  MangoToran,
  MarigoldToran,
  ParticlePoints,
  Rangoli,
  RectFlags,
  StringLights,
  Wires,
  diyaRing,
  type Swag,
  type V3,
} from './FestivalKit';
import {
  AshokaChakra,
  BaisakhiSet,
  BalloonCluster,
  BananaPlant,
  Charkha,
  ChristmasTree,
  CrescentStar,
  EidStarMat,
  FloatingKite,
  GaneshMandap,
  Garbo,
  GudiPole,
  HangingMatki,
  HangingRakhi,
  Jhula,
  Kalash,
  LotusPedestal,
  Nilavilakku,
  NishanSahib,
  Palki,
  PineGarland,
  PongalPot,
  RakhiThali,
  RamDhanush,
  ShivAltar,
  StandingLantern,
  TricolourFlag,
  Wreath,
} from './FestivalProps';

type SceneProps = { lightsOff: boolean };

/* ==========================================================================
   Shared layout: banner in the middle of the top wall, toran and lights either side
   ========================================================================== */

const TORAN_SEGMENTS: Array<[number, number]> = [
  [-14.25, -4.22],
  [4.22, 14.25],
];

const WALL_LIGHTS_SPLIT: Swag[] = [
  { a: [-14.6, 5.95, -9.26], b: [-4.28, 5.95, -9.26], sag: 0.12, bulbs: 15 },
  { a: [4.28, 5.95, -9.26], b: [14.6, 5.95, -9.26], sag: 0.12, bulbs: 15 },
];

const OVERHEAD_BACK: Swag[] = [
  { a: [-15.2, 5.92, 0.8], b: [-5.05, 5.92, 0.8], sag: 0.5, bulbs: 11 },
  { a: [-5.05, 5.92, 0.8], b: [5.05, 5.92, 0.8], sag: 0.5, bulbs: 12 },
  { a: [5.05, 5.92, 0.8], b: [15.2, 5.92, 0.8], sag: 0.5, bulbs: 11 },
];

const OVERHEAD_FRONT: Swag[] = [
  { a: [-14.8, 5.9, 5.2], b: [0, 5.9, 5.2], sag: 0.58, bulbs: 13 },
  { a: [0, 5.9, 5.2], b: [14.8, 5.9, 5.2], sag: 0.58, bulbs: 13 },
];

const ALL_LIGHT_SWAGS: Swag[] = [...WALL_LIGHTS_SPLIT, ...OVERHEAD_BACK, ...OVERHEAD_FRONT];

const MID_BUNTING: Swag[] = [
  { a: [-14.2, 5.86, 2.5], b: [-4.75, 5.86, 2.5], sag: 0.48 },
  { a: [-4.75, 5.86, 2.5], b: [4.75, 5.86, 2.5], sag: 0.48 },
  { a: [4.75, 5.86, 2.5], b: [14.2, 5.86, 2.5], sag: 0.48 },
];

const WALL_FLAG_SWAGS: Swag[] = [
  { a: [-14.2, 5.94, -9.24], b: [-4.28, 5.94, -9.24], sag: 0.14 },
  { a: [4.28, 5.94, -9.24], b: [14.2, 5.94, -9.24], sag: 0.14 },
];

const SILL_DIYAS: V3[] = [-13.55, -12.55, -11.55, -10.55, -9.55, 9.55, 10.55, 11.55, 12.55, 13.55].map(
  (x) => [x, 1.265, -9.22] as V3
);
const TABLE_DIYAS: V3[] = [
  [-0.62, 0.49, -0.08],
  [0.62, 0.49, -0.14],
];
const FLOOR_DIYAS: V3[] = [
  [-4.35, 0.02, 1.15],
  [4.35, 0.02, 1.15],
  [-2.88, 0.02, 8.72],
  [2.9, 0.02, 8.68],
];
const STANDARD_DIYAS: V3[] = [...SILL_DIYAS, ...TABLE_DIYAS, ...FLOOR_DIYAS];
const RING_DIYAS_12: V3[] = [...STANDARD_DIYAS, ...diyaRing(0.85, 7.35, 1.3, 12)];
const RING_DIYAS_9: V3[] = [...STANDARD_DIYAS, ...diyaRing(0.85, 7.35, 1.25, 9)];
const RING_DIYAS_8: V3[] = [...STANDARD_DIYAS, ...diyaRing(0.85, 7.35, 1.22, 8)];
const POOKKALAM_DIYAS: V3[] = [...STANDARD_DIYAS, ...diyaRing(0.85, 7.35, 1.5, 12)];

/** Fairy-light curtains in both back windows. */
function WindowFairy({ palette, seed = 3, size = 0.46 }: { palette: string[]; seed?: number; size?: number }) {
  return (
    <>
      <FairyCurtain x0={-13.85} x1={-9.25} seed={seed} palette={palette} size={size} />
      <FairyCurtain x0={9.25} x1={13.85} seed={seed + 3} palette={palette} size={size} />
    </>
  );
}

function StandardToran({
  palette = MARIGOLD,
  leafColor,
  flowerSize,
}: {
  palette?: string[];
  leafColor?: string | string[];
  flowerSize?: number;
}) {
  return <MarigoldToran segments={TORAN_SEGMENTS} palette={palette} leafColor={leafColor} flowerSize={flowerSize} />;
}

/** Pillar candles with flickering flames. */
function Candles({ items }: { items: Array<{ p: V3; h: number; r?: number }> }) {
  const flames = items.map((c) => [c.p[0], c.p[1] + c.h + 0.105, c.p[2]] as V3);
  return (
    <group>
      {items.map((c, i) => (
        <group key={i} position={c.p}>
          <mesh position={[0, c.h / 2, 0]} castShadow>
            <cylinderGeometry args={[c.r ?? 0.048, (c.r ?? 0.048) * 1.05, c.h, 12]} />
            <meshStandardMaterial color="#f8ecd4" roughness={0.72} />
          </mesh>
          <mesh position={[0.02, c.h * 0.62, 0.03]} scale={[0.03, c.h * 0.36, 0.03]}>
            <sphereGeometry args={[1, 6, 5]} />
            <meshStandardMaterial color="#fff7e6" roughness={0.6} />
          </mesh>
          <mesh position={[0, c.h + 0.06, 0]}>
            <coneGeometry args={[0.032, 0.11, 6]} />
            <meshBasicMaterial color="#ffd166" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <GlowDots points={flames} colors={['#ffd27a', '#ffb347', '#fff1b8']} size={0.68} twinkle speed={6.2} minBrightness={0.6} />
    </group>
  );
}

/** Diwali centrepiece: a low chowki with a brass thali of diyas and pillar candles. */
function DiwaliDiyaTray({ position = [-1.9, 0, 7.6] as V3 }) {
  const [px, py, pz] = position;
  const trayDiyas: V3[] = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    return [px + Math.cos(a) * 0.3, py + 0.405, pz + Math.sin(a) * 0.3];
  });
  const rim = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return [px + Math.cos(a) * 0.54, py + 0.43, pz + Math.sin(a) * 0.54] as V3;
  });
  return (
    <group>
      <group position={position}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.16, 0.32, 0.86]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.335, 0]}>
          <boxGeometry args={[1.24, 0.035, 0.94]} />
          <meshStandardMaterial color="#9f1239" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.358, 0]}>
          <boxGeometry args={[1.12, 0.012, 0.82]} />
          <meshStandardMaterial color="#f6c453" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.382, 0]}>
          <cylinderGeometry args={[0.48, 0.44, 0.045, 28]} />
          <meshStandardMaterial color="#e0b04c" roughness={0.26} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.396, 0]}>
          <cylinderGeometry args={[0.43, 0.43, 0.012, 28]} />
          <meshStandardMaterial color="#f6c453" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>
      <Diyas points={trayDiyas} scale={0.8} />
      <Candles
        items={[
          { p: [px - 0.51, py + 0.35, pz + 0.32], h: 0.22, r: 0.048 },
          { p: [px + 0.51, py + 0.35, pz + 0.32], h: 0.16, r: 0.044 },
          { p: [px - 0.5, py + 0.35, pz - 0.32], h: 0.27, r: 0.05 },
          { p: [px + 0.5, py + 0.35, pz - 0.32], h: 0.19, r: 0.046 },
        ]}
      />
      <BeadsRim points={rim} />
    </group>
  );
}

function BeadsRim({ points }: { points: V3[] }) {
  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={MARIGOLD[i % MARIGOLD.length]} roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
}

/** Holi pichkari + two buckets of coloured water on the floor. */
function HoliSet({ position = [-1.9, 0, 7.6] as V3 }) {
  return (
    <group position={position} scale={1.1}>
      {/* Pichkari lying at an angle */}
      <group position={[-0.02, 0.4, 0.08]} rotation={[0, 0.26, 0.12]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.17, 1.36, 16]} />
          <meshStandardMaterial color="#facc15" roughness={0.42} />
        </mesh>
        {[-0.48, -0.18, 0.2, 0.48].map((x, i) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.17, 0.028, 6, 18]} />
            <meshStandardMaterial color={['#ec4899', '#22d3ee', '#22c55e', '#f97316'][i]} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0.84, 0.01, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.065, 0.09, 0.38, 12]} />
          <meshStandardMaterial color="#22d3ee" roughness={0.4} />
        </mesh>
        <mesh position={[1.05, 0.01, 0]}>
          <sphereGeometry args={[0.085, 10, 8]} />
          <meshStandardMaterial color="#f472b6" roughness={0.4} />
        </mesh>
        <mesh position={[-0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[-0.96, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.05, 12]} />
          <meshStandardMaterial color="#ec4899" roughness={0.45} />
        </mesh>
        {/* Water tank on top */}
        <mesh position={[-0.12, 0.3, 0]} scale={[1, 0.9, 0.9]} castShadow>
          <sphereGeometry args={[0.27, 16, 12]} />
          <meshStandardMaterial color="#ec4899" roughness={0.38} />
        </mesh>
        <mesh position={[-0.12, 0.57, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.1, 10]} />
          <meshStandardMaterial color="#f6c453" roughness={0.35} metalness={0.4} />
        </mesh>
        {/* Handle under the body */}
        <mesh position={[-0.38, -0.22, 0]} rotation={[0, 0, 0.25]} castShadow>
          <boxGeometry args={[0.46, 0.07, 0.1]} />
          <meshStandardMaterial color="#16a34a" roughness={0.5} />
        </mesh>
        <mesh position={[-0.14, -0.16, 0]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.08, 0.24, 0.1]} />
          <meshStandardMaterial color="#16a34a" roughness={0.5} />
        </mesh>
      </group>
      {/* Two buckets of coloured water */}
      {[
        { p: [0.82, 0, 0.62] as V3, c: '#f472b6' },
        { p: [-0.9, 0, -0.38] as V3, c: '#22d3ee' },
      ].map((b, i) => (
        <group key={i} position={b.p}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.27, 0.2, 0.4, 18]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.385, 0]}>
            <cylinderGeometry args={[0.235, 0.235, 0.025, 18]} />
            <meshStandardMaterial color={b.c} roughness={0.3} emissive={b.c} emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27, 0.025, 6, 20]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.25, 0.02, 6, 18, Math.PI]} />
            <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Small bowls of gulal powder. */
function GulalBowls() {
  return (
    <group>
      {[
        { p: [-0.6, 0.49, -0.1] as V3, c: '#f472b6' },
        { p: [0.62, 0.49, -0.16] as V3, c: '#facc15' },
        { p: [0.02, 0.49, 0.12] as V3, c: '#22d3ee' },
      ].map((b, i) => (
        <group key={i} position={b.p}>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.11, 0.075, 0.07, 14]} />
            <meshStandardMaterial color="#f8f3e8" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.08, 0]} scale={[1, 0.5, 1]}>
            <sphereGeometry args={[0.09, 12, 8]} />
            <meshStandardMaterial color={b.c} roughness={0.9} emissive={b.c} emissiveIntensity={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Flat rangoli-like colour splashes for Holi. */
function ColorSplashes() {
  const splats = [
    { x: 0.72, z: 7.2, r: 0.62, c: '#f472b6' },
    { x: 1.18, z: 7.72, r: 0.5, c: '#22d3ee' },
    { x: 0.38, z: 7.82, r: 0.44, c: '#facc15' },
    { x: 1.56, z: 6.62, r: 0.3, c: '#fb923c' },
    { x: 1.78, z: 8.2, r: 0.28, c: '#a78bfa' },
    { x: -0.15, z: 6.72, r: 0.25, c: '#4ade80' },
    { x: -4.4, z: 1.2, r: 0.34, c: '#facc15' },
    { x: 4.4, z: 1.35, r: 0.3, c: '#22d3ee' },
  ];
  const circles: Array<{ x: number; z: number; r: number; c: string; y: number }> = [];
  splats.forEach((s, idx) => {
    circles.push({ x: s.x, z: s.z, r: s.r, c: s.c, y: 0.023 + idx * 0.002 });
    const lobes = 6;
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + idx * 0.7;
      const rr = s.r * (1.05 + ((i * 7) % 4) * 0.12);
      circles.push({ x: s.x + Math.cos(a) * s.r * 0.78, z: s.z + Math.sin(a) * s.r * 0.7, r: s.r * (0.28 + ((i + idx) % 3) * 0.08), c: s.c, y: 0.024 + idx * 0.002 });
    }
  });
  return (
    <group>
      {circles.map((c, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[c.x, c.y, c.z]}>
          <circleGeometry args={[c.r, 22]} />
          <meshBasicMaterial color={c.c} toneMapped={false} transparent opacity={0.92} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Cream Kerala kasavu drapes with a gold border, framing the two windows. */
function KasavuDrapes() {
  const xs = [-13.95, -9.15, 9.15, 13.95];
  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 3.28, -9.2]}>
          <mesh>
            <boxGeometry args={[0.56, 3.85, 0.035]} />
            <meshStandardMaterial color="#fdf6e3" roughness={0.9} />
          </mesh>
          <mesh position={[x < 0 && x > -11.55 ? 0.23 : x > 0 && x < 11.55 ? -0.23 : x < 0 ? -0.23 : 0.23, 0, 0.025]}>
            <boxGeometry args={[0.1, 3.85, 0.045]} />
            <meshStandardMaterial color="#d4a23c" roughness={0.55} metalness={0.25} />
          </mesh>
          <mesh position={[0, -1.88, 0.025]}>
            <boxGeometry args={[0.56, 0.1, 0.045]} />
            <meshStandardMaterial color="#d4a23c" roughness={0.55} metalness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Small brass tray of dates and sweets for Eid. */
function EidTreats({ position }: { position: V3 }) {
  const [px, py, pz] = position;
  return (
    <group>
      <mesh position={[px, py + 0.035, pz]}>
        <cylinderGeometry args={[0.32, 0.27, 0.045, 22]} />
        <meshStandardMaterial color="#e0b04c" roughness={0.26} metalness={0.82} />
      </mesh>
      {[
        [-0.12, 0.09, 0.04, '#7c4a21'],
        [0.02, 0.09, -0.08, '#92400e'],
        [0.12, 0.09, 0.06, '#7c4a21'],
        [-0.02, 0.09, 0.12, '#92400e'],
        [0.14, 0.09, -0.1, '#4d7c0f'],
        [-0.15, 0.09, -0.1, '#65a30d'],
      ].map(([x, y, z, c], i) => (
        <mesh key={i} position={[px + Number(x), py + Number(y), pz + Number(z)]} scale={[1, 0.8, 1]}>
          <sphereGeometry args={[0.06, 9, 7]} />
          <meshStandardMaterial color={String(c)} roughness={0.72} />
        </mesh>
      ))}
      <mesh position={[px, py + 0.07, pz]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.022, 6, 24]} />
        <meshStandardMaterial color="#f6c453" roughness={0.28} metalness={0.8} />
      </mesh>
    </group>
  );
}

/* ==========================================================================
   Scenes
   ========================================================================== */

function ChristmasScene({ lightsOff }: SceneProps) {
  return (
    <group>
      <FestivalBanner
        text="Merry Christmas"
        lightsOff={lightsOff}
        palette={{ bg: '#7f1d1d', bg2: '#064e3b', fg: '#fff7ed', accent: '#ef4444', trim: '#f6c453' }}
      />
      <PineGarland segments={TORAN_SEGMENTS} />
      <StringLights
        swags={ALL_LIGHT_SWAGS}
        palette={['#ef4444', '#f6c453', '#22c55e', '#f8fafc', '#60a5fa']}
        size={0.62}
      />
      <Bunting swags={MID_BUNTING} palette={['#ef4444', '#f8fafc', '#22c55e', '#f6c453']} size={0.32} flags={11} />
      <Wreath position={[-11.55, 4.1, -9.2]} radius={0.64} seed={1} />
      <Wreath position={[11.55, 4.1, -9.2]} radius={0.64} seed={2} />
      <ChristmasTree position={[-1.9, 0, 7.62]} />
      <ParticlePoints mode="snow" count={300} size={0.58} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.5, 7.15], color: '#ffd27a', day: 7, night: 16, distance: 10 },
          { position: [0, 3.2, -6.2], color: '#ffb703', day: 4, night: 10, distance: 13 },
          { position: [11.55, 3.9, -8.0], color: '#fca5a5', day: 3, night: 7, distance: 9 },
        ]}
      />
    </group>
  );
}

function DiwaliScene({ lightsOff }: SceneProps) {
  const warmLights = ['#ffd27a', '#ffb347', '#f97316', '#fb7185', '#fde68a', '#f472b6'];
  const candles = [
    ...SILL_DIYAS.map((p, i) =>
      i % 2 === 0 ? { p: [p[0], 1.26, -9.05] as V3, h: 0.18 + (i % 4) * 0.03, r: 0.042 } : null
    ).filter((c): c is { p: V3; h: number; r: number } => Boolean(c)),
    { p: [-0.55, 0.5, 0.12] as V3, h: 0.16, r: 0.04 },
  ];
  return (
    <group>
      <FestivalBanner
        text="Happy Diwali"
        lightsOff={lightsOff}
        palette={{ bg: '#5b0a12', bg2: '#1f0407', fg: '#ffe6a3', accent: '#f97316', trim: '#f6c453' }}
      />
      <StandardToran />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={warmLights} size={0.68} />
      <WindowFairy palette={warmLights} seed={5} size={0.44} />
      <Candles items={candles} />
      {/* Hanging akash kandil lanterns */}
      <HangingLantern position={[-11.55, 4.3, -9.05]} top={5.26} kind="kandil" color="#be185d" accent="#f6c453" size={1.15} phase={0.2} />
      <HangingLantern position={[-8.4, 4.55, 0.7]} kind="kandil" color="#c2410c" accent="#f6c453" size={0.92} phase={0.8} />
      <HangingLantern position={[-2.4, 4.28, 0.15]} kind="kandil" color="#0f766e" accent="#f6c453" size={0.86} phase={1.5} />
      <HangingLantern position={[3.6, 4.62, 0.7]} kind="kandil" color="#be185d" accent="#f6c453" size={0.95} phase={2.2} />
      <HangingLantern position={[8.3, 4.38, 5.0]} top={6.06} kind="kandil" color="#b45309" accent="#fde047" size={0.88} phase={2.9} />
      <HangingLantern position={[-6.6, 4.48, 5.05]} top={6.06} kind="kandil" color="#9d174d" accent="#f6c453" size={0.9} phase={3.6} />
      <Rangoli
        cx={0.85}
        cz={7.35}
        radius={1.1}
        palette={['#f97316', '#f6c453', '#e11d48', '#f8fafc', '#16a34a', '#f472b6']}
        petals={14}
      />
      <Diyas points={RING_DIYAS_12} />
      <DiwaliDiyaTray />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [0.85, 1.3, 7.1], color: '#ffb45e', day: 6, night: 15, distance: 9 },
          { position: [0, 2.4, -8.6], color: '#ffd08a', day: 4, night: 10, distance: 14 },
          { position: [0, 1.4, -0.3], color: '#ffb45e', day: 3, night: 8, distance: 6 },
        ]}
      />
    </group>
  );
}

function HoliScene({ lightsOff }: SceneProps) {
  const holiPalette = ['#f472b6', '#facc15', '#22d3ee', '#4ade80', '#fb923c', '#a78bfa'];
  return (
    <group>
      <FestivalBanner
        text="Happy Holi"
        lightsOff={lightsOff}
        palette={{ bg: '#db2777', bg2: '#6d28d9', fg: '#fff7ed', accent: '#facc15', trim: '#fde68a' }}
      />
      <StandardToran palette={['#f472b6', '#facc15', '#22d3ee', '#4ade80', '#fb923c']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={holiPalette} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={holiPalette} size={0.34} flags={11} />
      <WindowFairy palette={holiPalette} seed={8} size={0.42} />
      <ColorSplashes />
      <HoliSet />
      <GulalBowls />
      <ParticlePoints mode="gulal" count={72} size={2.5} opacity={0.62} additive={false} seed={31} />
      <ParticlePoints mode="gulal" count={64} size={1.2} opacity={0.36} additive={false} seed={39} />
      <ParticlePoints mode="gulal" count={95} colors={holiPalette} size={0.45} opacity={0.95} additive={false} seed={47} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.0, 7.1], color: '#f472b6', day: 5, night: 13, distance: 9 },
          { position: [1.0, 1.6, 7.1], color: '#facc15', day: 5, night: 12, distance: 9 },
          { position: [0, 2.8, -5.5], color: '#22d3ee', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function EidScene({ lightsOff }: SceneProps) {
  const goldGreen = ['#f6c453', '#fbbf24', '#a7f3d0', '#fef3c7', '#34d399'];
  return (
    <group>
      <FestivalBanner
        text="Eid Mubarak"
        lightsOff={lightsOff}
        palette={{ bg: '#064e3b', bg2: '#022c22', fg: '#fef3c7', accent: '#f6c453', trim: '#f6c453' }}
      />
      <MarigoldToran
        segments={TORAN_SEGMENTS}
        palette={['#f6c453', '#fbbf24', '#fef3c7', '#34d399']}
        leafColor={['#166534', '#15803d', '#0f766e']}
        flowerSize={0.105}
      />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={goldGreen} size={0.64} />
      <FairyCurtain x0={9.25} x1={13.85} seed={12} palette={goldGreen} size={0.45} />
      {/* Big crescent and star hanging in the left window */}
      <Wires segments={[[[-11.55, 5.24, -9.12], [-11.55, 4.68, -9.12]]]} color="#f6c453" opacity={0.8} />
      <CrescentStar position={[-11.55, 4.12, -9.14]} scale={0.66} />
      <HangingLantern position={[-12.95, 3.82, -9.02]} top={5.26} kind="fanous" size={0.72} phase={0.4} />
      <HangingLantern position={[-10.15, 4.02, -9.02]} top={5.26} kind="fanous" size={0.68} phase={1.3} />
      {/* Overhead fanous lanterns */}
      <HangingLantern position={[-8.2, 4.5, 0.65]} kind="fanous" size={0.9} phase={0.9} />
      <HangingLantern position={[-2.6, 4.2, 0.25]} kind="fanous" size={0.82} phase={1.8} color="#f59e0b" glass="#ffe7a8" />
      <HangingLantern position={[3.4, 4.6, 0.7]} kind="fanous" size={0.92} phase={2.6} />
      <HangingLantern position={[8.4, 4.35, 5.0]} top={6.08} kind="fanous" size={0.86} phase={3.3} />
      <HangingLantern position={[-6.5, 4.48, 5.05]} top={6.08} kind="fanous" size={0.88} phase={4.0} />
      <EidStarMat cx={0.85} cz={7.35} radius={1.3} />
      <StandingLantern position={[-2.36, 0, 7.68]} height={2.15} phase={0.3} />
      <StandingLantern position={[-1.5, 0, 7.76]} height={1.58} phase={1.1} />
      <StandingLantern position={[-1.98, 0, 7.26]} height={1.2} phase={1.9} />
      <EidTreats position={[-1.9, 0.02, 8.22]} />
      <ParticlePoints mode="motes" count={55} seed={17} size={0.3} opacity={0.85} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.55, 7.15], color: '#ffd27a', day: 6, night: 15, distance: 9.5 },
          { position: [0.85, 1.2, 7.1], color: '#f6c453', day: 4, night: 9, distance: 8 },
          { position: [-11.4, 3.7, -8.1], color: '#ffe7a8', day: 3, night: 8, distance: 9 },
        ]}
      />
    </group>
  );
}

function NavratriScene({ lightsOff }: SceneProps) {
  const garba = ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#f97316', '#f472b6'];
  return (
    <group>
      <FestivalBanner
        text="Happy Navratri"
        lightsOff={lightsOff}
        palette={{ bg: '#9f1239', bg2: '#7c2d12', fg: '#fef3c7', accent: '#f59e0b', trim: '#fbbf24' }}
      />
      <StandardToran />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={garba} size={0.66} />
      <Bunting swags={MID_BUNTING} palette={garba} size={0.34} flags={11} />
      <WindowFairy palette={garba} seed={21} size={0.44} />
      <Rangoli
        cx={0.85}
        cz={7.35}
        radius={1.1}
        palette={['#f97316', '#fde047', '#16a34a', '#e11d48', '#f8fafc', '#7c3aed']}
        petals={14}
      />
      <Garbo position={[-1.9, 0, 7.6]} scale={1.05} />
      <Diyas points={RING_DIYAS_12} />
      <FallingPetals count={45} colors={['#fbbf24', '#fb923c', '#f472b6', '#fde68a', '#f97316']} seed={19} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.4, 7.15], color: '#ffb45e', day: 6, night: 15, distance: 9 },
          { position: [0.85, 1.3, 7.1], color: '#ffd27a', day: 5, night: 12, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffcf86', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function GaneshScene({ lightsOff }: SceneProps) {
  const warm = ['#fb923c', '#fde047', '#ef4444', '#f97316', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Ganpati Bappa Morya"
        lightsOff={lightsOff}
        palette={{ bg: '#b91c1c', bg2: '#7f1d1d', fg: '#fef08a', accent: '#fb923c', trim: '#fbbf24' }}
      />
      <StandardToran />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={warm} size={0.66} />
      <WindowFairy palette={warm} seed={26} size={0.44} />
      <GaneshMandap position={[-1.9, 0, 7.55]} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#fb923c', '#fde047', '#dc2626', '#fef3c7', '#16a34a']} petals={12} />
      <Diyas points={RING_DIYAS_9} />
      <FallingPetals count={42} colors={['#fbbf24', '#fb923c', '#fde047', '#f97316']} seed={23} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.0, 7.05], color: '#ffcf7a', day: 7, night: 16, distance: 10 },
          { position: [0.85, 1.3, 7.1], color: '#ffd27a', day: 4, night: 10, distance: 8.5 },
          { position: [0, 2.5, -8.5], color: '#ffc26b', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function JanmashtamiScene({ lightsOff }: SceneProps) {
  const blueGold = ['#60a5fa', '#38bdf8', '#f6c453', '#a7f3d0', '#f8fafc', '#c084fc'];
  return (
    <group>
      <FestivalBanner
        text="Happy Janmashtami"
        lightsOff={lightsOff}
        palette={{ bg: '#1e3a8a', bg2: '#0f172a', fg: '#fef3c7', accent: '#38bdf8', trim: '#f6c453' }}
      />
      <StandardToran />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={blueGold} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#1d4ed8', '#38bdf8', '#f6c453', '#0d9488', '#f8fafc']} size={0.34} flags={11} />
      <WindowFairy palette={['#bfdbfe', '#60a5fa', '#fde68a', '#f8fafc']} seed={33} size={0.43} />
      <Jhula position={[-1.9, 0, 7.55]} />
      <HangingMatki position={[1.75, 4.62, 2.75]} top={6.08} phase={1.3} />
      <Rangoli cx={0.85} cz={7.35} radius={1.06} palette={['#1d4ed8', '#0d9488', '#f6c453', '#f8fafc', '#38bdf8', '#7c3aed']} petals={12} />
      <Diyas points={RING_DIYAS_9} />
      <FallingPetals count={42} colors={['#bfdbfe', '#f8fafc', '#fde68a', '#93c5fd']} seed={29} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.8, 7.05], color: '#fde68a', day: 6, night: 15, distance: 9.5 },
          { position: [0.85, 1.4, 7.1], color: '#60a5fa', day: 4, night: 11, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#93c5fd', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function OnamScene({ lightsOff }: SceneProps) {
  const goldGreen = ['#fbbf24', '#fde68a', '#4ade80', '#fef3c7', '#f97316'];
  return (
    <group>
      <FestivalBanner
        text="Happy Onam"
        lightsOff={lightsOff}
        palette={{ bg: '#14532d', bg2: '#052e16', fg: '#fef9c3', accent: '#fbbf24', trim: '#fde68a' }}
      />
      <MangoToran segments={TORAN_SEGMENTS} flowerColors={['#fde68a', '#fbbf24', '#fef3c7', '#fb923c']} scale={1.05} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={goldGreen} size={0.62} />
      <Bunting swags={MID_BUNTING} palette={['#fdf6e3', '#fbbf24', '#16a34a', '#f97316', '#fde68a']} size={0.32} flags={11} />
      <WindowFairy palette={goldGreen} seed={41} size={0.43} />
      <KasavuDrapes />
      <Nilavilakku position={[-1.9, 0, 7.62]} scale={1.05} />
      <BananaPlant position={[-2.9, 0, 8.12]} scale={0.72} />
      <Rangoli
        cx={0.85}
        cz={7.35}
        radius={1.28}
        palette={['#ffffff', '#fef3c7', '#fb7185', '#f97316', '#facc15', '#a855f7', '#22c55e']}
        petals={14}
        pookkalam
      />
      <Diyas points={POOKKALAM_DIYAS} />
      <FallingPetals count={68} colors={['#ffffff', '#fef3c7', '#fbcfe8', '#fdba74', '#fde047']} seed={37} size={1.05} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.7, 7.1], color: '#ffc76b', day: 6, night: 15, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#ffe7a8', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#fde68a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function RakshaScene({ lightsOff }: SceneProps) {
  const pinkGold = ['#fb7185', '#f6c453', '#f9a8d4', '#fef3c7', '#f472b6', '#c084fc'];
  return (
    <group>
      <FestivalBanner
        text="Happy Raksha Bandhan"
        lightsOff={lightsOff}
        palette={{ bg: '#9d174d', bg2: '#4a044e', fg: '#fff1f2', accent: '#f6c453', trim: '#fbcfe8' }}
      />
      <StandardToran palette={['#fb7185', '#f6c453', '#fbcfe8', '#fde68a', '#f472b6']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={pinkGold} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#fb7185', '#fbcfe8', '#f6c453', '#f472b6', '#fef3c7']} size={0.32} flags={11} />
      <WindowFairy palette={pinkGold} seed={45} size={0.43} />
      <RakhiThali position={[-1.9, 0, 7.6]} scale={1.06} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#fb7185', '#f472b6', '#f6c453', '#fef3c7', '#be185d', '#fda4af']} petals={12} />
      <Diyas points={RING_DIYAS_8} />
      <HangingRakhi position={[-8.6, 4.5, 0.6]} radius={0.34} colors={['#e11d48', '#f6c453', '#fb7185', '#fff7ed']} phase={0.4} />
      <HangingRakhi position={[-2.2, 4.68, 0.1]} radius={0.28} colors={['#7c3aed', '#f6c453', '#c4b5fd', '#fde68a']} phase={1.2} />
      <HangingRakhi position={[3.9, 4.42, 0.7]} radius={0.31} colors={['#0d9488', '#f6c453', '#5eead4', '#fef3c7']} phase={2.0} />
      <HangingRakhi position={[8.6, 4.55, 5.0]} radius={0.36} colors={['#e11d48', '#f6c453', '#fb7185', '#fff7ed']} phase={2.8} top={6.08} />
      <HangingRakhi position={[-6.2, 4.48, 5.0]} radius={0.3} colors={['#be185d', '#f6c453', '#f9a8d4', '#fef3c7']} phase={3.5} top={6.08} />
      <FallingPetals count={58} colors={['#fbcfe8', '#ffffff', '#fbbf24', '#fb7185', '#fde68a']} seed={43} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.4, 7.1], color: '#ffb06b', day: 5, night: 14, distance: 9 },
          { position: [0.85, 1.3, 7.1], color: '#fb7185', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#f9a8d4', day: 3, night: 8, distance: 13 },
        ]}
      />
    </group>
  );
}

/** Independence Day and Republic Day share the tricolour base, each with its own centrepiece accents. */
function TricolourScene({ lightsOff, republic }: SceneProps & { republic: boolean }) {
  const tri = ['#ff9933', '#f8fafc', '#138808', '#f6c453'];
  return (
    <group>
      <FestivalBanner
        text={republic ? 'Happy Republic Day' : 'Happy Independence Day'}
        lightsOff={lightsOff}
        palette={{ bg: '#ffffff', bg2: '#ffffff', fg: '#0b1f66', accent: '#0b1f66', trim: '#0b1f66', bands: ['#ff9933', '#ffffff', '#138808'] }}
      />
      <StandardToran palette={['#ff9933', '#fbbf24', '#f8fafc', '#22c55e', '#f6c453']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={tri} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#ff9933', '#f8fafc', '#138808']} size={0.34} flags={11} />
      <WindowFairy palette={['#ff9933', '#f8fafc', '#22c55e', '#fde68a']} seed={51} size={0.42} />
      <TricolourFlag position={[-1.9, 0, 7.6]} scale={republic ? 1.05 : 1} />
      <Rangoli
        cx={0.85}
        cz={7.35}
        radius={1.05}
        palette={['#ff9933', '#f8fafc', '#138808', '#f6c453', '#0b1f66']}
        petals={12}
        dotColors={['#ff9933', '#f8fafc', '#138808']}
      />
      <Diyas points={RING_DIYAS_9} />
      {republic ? (
        <AshokaChakra position={[-11.55, 4.08, -9.18]} radius={0.64} top={5.24} />
      ) : (
        <>
          <FloatingKite position={[-8.6, 4.8, 0.7]} color="#ff9933" color2="#f8fafc" scale={1.05} phase={0.4} />
          <FloatingKite position={[1.8, 4.95, 2.2]} color="#138808" color2="#f8fafc" scale={0.96} phase={1.7} />
          <FloatingKite position={[8.4, 4.68, 5.1]} color="#f97316" color2="#138808" scale={1.1} phase={2.9} />
        </>
      )}
      <FallingPetals count={38} colors={['#ff9933', '#ffffff', '#22c55e', '#fbbf24']} seed={57} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.2, 7.1], color: '#ffd08a', day: 6, night: 14, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#ffe7a8', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffcf86', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}
function IndependenceScene({ lightsOff }: SceneProps) {
  return <TricolourScene lightsOff={lightsOff} republic={false} />;
}
function RepublicScene({ lightsOff }: SceneProps) {
  return <TricolourScene lightsOff={lightsOff} republic />;
}

function GandhiScene({ lightsOff }: SceneProps) {
  const soft = ['#fefce8', '#fef3c7', '#d9f99d', '#f8fafc', '#fde68a'];
  return (
    <group>
      <FestivalBanner
        text="Happy Gandhi Jayanti"
        lightsOff={lightsOff}
        palette={{ bg: '#f5efe0', bg2: '#e7dcc4', fg: '#1f2937', accent: '#4d7c0f', trim: '#64748b' }}
      />
      <StandardToran palette={['#f8fafc', '#fef3c7', '#f1f5f9', '#fde68a', '#d9f99d']} leafColor={['#4d7c0f', '#3f6212', '#65a30d']} flowerSize={0.105} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={soft} size={0.58} />
      <Bunting swags={MID_BUNTING} palette={['#f8fafc', '#fef3c7', '#d9f99d', '#e2e8f0']} size={0.31} flags={11} />
      <WindowFairy palette={soft} seed={63} size={0.4} />
      <Charkha position={[-1.9, 0, 7.6]} scale={1.04} />
      <Rangoli cx={0.85} cz={7.35} radius={1.0} palette={['#f8fafc', '#d9f99d', '#4d7c0f', '#fde68a', '#e2e8f0']} petals={10} />
      <Diyas points={RING_DIYAS_8} />
      <FallingPetals count={42} colors={['#ffffff', '#fef9c3', '#f8fafc', '#d9f99d']} seed={61} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.8, 7.1], color: '#fff3d6', day: 5, night: 13, distance: 9 },
          { position: [0.85, 1.3, 7.1], color: '#fef9c3', day: 4, night: 9, distance: 8.5 },
          { position: [0, 2.5, -8.5], color: '#fff7e0', day: 3, night: 8, distance: 13 },
        ]}
      />
    </group>
  );
}

function BaisakhiScene({ lightsOff }: SceneProps) {
  const harvest = ['#facc15', '#fb923c', '#fde047', '#84cc16', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Happy Baisakhi"
        lightsOff={lightsOff}
        palette={{ bg: '#b45309', bg2: '#713f12', fg: '#fffbeb', accent: '#84cc16', trim: '#fde047' }}
      />
      <StandardToran palette={['#facc15', '#fbbf24', '#fde047', '#fb923c', '#84cc16']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={harvest} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#f59e0b', '#facc15', '#22c55e', '#f97316', '#fef3c7']} size={0.34} flags={11} />
      <WindowFairy palette={harvest} seed={67} size={0.43} />
      <BaisakhiSet position={[-1.9, 0, 7.62]} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#f59e0b', '#facc15', '#22c55e', '#fef3c7', '#f97316']} petals={12} />
      <Diyas points={RING_DIYAS_9} />
      <FallingPetals count={44} colors={['#fde047', '#facc15', '#f59e0b', '#fef3c7']} seed={65} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.9, 7.1], color: '#ffd27a', day: 6, night: 14, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#fde68a', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffd08a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function BuddhaScene({ lightsOff }: SceneProps) {
  const warm = ['#fde68a', '#fbbf24', '#fef3c7', '#fb923c', '#f9a8d4', '#93c5fd'];
  const prayer = ['#3b82f6', '#f8fafc', '#ef4444', '#22c55e', '#f59e0b'];
  return (
    <group>
      <FestivalBanner
        text="Happy Buddha Purnima"
        lightsOff={lightsOff}
        palette={{ bg: '#7c2d12', bg2: '#431407', fg: '#fef3c7', accent: '#fbbf24', trim: '#fcd34d' }}
      />
      <MarigoldToran segments={TORAN_SEGMENTS} palette={['#fef3c7', '#fde68a', '#fbbf24', '#f9a8d4']} flowerSize={0.105} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={warm} size={0.62} />
      <RectFlags swags={WALL_FLAG_SWAGS} palette={prayer} width={0.5} height={0.38} flags={15} />
      <RectFlags swags={MID_BUNTING} palette={prayer} width={0.52} height={0.4} flags={11} />
      <PaperLanterns />
      <LotusPedestal position={[-1.9, 0, 7.6]} scale={1.06} />
      <Rangoli cx={0.85} cz={7.35} radius={1.08} palette={['#fef3c7', '#fbcfe8', '#f9a8d4', '#fbbf24', '#fde68a']} petals={12} />
      <Diyas points={RING_DIYAS_8} />
      <FallingPetals count={55} colors={['#fef3c7', '#fbcfe8', '#f9a8d4', '#fde68a', '#ffffff']} seed={71} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.8, 7.1], color: '#ffd89a', day: 6, night: 15, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#fbcfe8', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#fde68a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function PaperLanterns() {
  return (
    <>
      <HangingLantern position={[-8.2, 4.5, 0.65]} kind="paper" color="#fb923c" accent="#b45309" size={1.0} phase={0.5} />
      <HangingLantern position={[-2.6, 4.25, 0.25]} kind="paper" color="#fde68a" accent="#b45309" size={0.9} phase={1.4} />
      <HangingLantern position={[3.4, 4.58, 0.7]} kind="paper" color="#f97316" accent="#7c2d12" size={1.04} phase={2.2} />
      <HangingLantern position={[8.5, 4.4, 5.0]} top={6.08} kind="paper" color="#fca5a5" accent="#92400e" size={0.94} phase={3.0} />
      <HangingLantern position={[-6.4, 4.48, 5.05]} top={6.08} kind="paper" color="#fcd34d" accent="#92400e" size={0.92} phase={3.8} />
    </>
  );
}

function UgadiScene({ lightsOff }: SceneProps) {
  const fresh = ['#fde047', '#f6c453', '#4ade80', '#f97316', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Happy Gudi Padwa & Ugadi"
        lightsOff={lightsOff}
        palette={{ bg: '#14532d', bg2: '#3f6212', fg: '#fef08a', accent: '#fbbf24', trim: '#fde68a' }}
      />
      <MangoToran segments={TORAN_SEGMENTS} flowerColors={['#fbbf24', '#fde047', '#fb923c', '#fef3c7']} scale={1.05} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={fresh} size={0.62} />
      <Bunting swags={MID_BUNTING} palette={['#facc15', '#22c55e', '#f97316', '#fef3c7']} size={0.33} flags={11} />
      <WindowFairy palette={fresh} seed={73} size={0.43} />
      <GudiPole position={[-1.9, 0, 7.6]} />
      <Rangoli cx={0.85} cz={7.35} radius={1.08} palette={['#facc15', '#22c55e', '#f97316', '#fef3c7', '#fde047']} petals={12} />
      <Kalash position={[0.85, 0.045, 7.35]} scale={1.05} />
      <Diyas points={RING_DIYAS_9} />
      <FallingPetals count={46} colors={['#fde047', '#fbbf24', '#86efac', '#fb923c']} seed={79} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.1, 7.1], color: '#ffd27a', day: 6, night: 14, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#fde68a', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffd08a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function PongalScene({ lightsOff }: SceneProps) {
  const harvest = ['#facc15', '#fb923c', '#4ade80', '#fde047', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Happy Pongal & Sankranti"
        lightsOff={lightsOff}
        palette={{ bg: '#b45309', bg2: '#713f12', fg: '#fefce8', accent: '#22c55e', trim: '#fde047' }}
      />
      <StandardToran palette={['#facc15', '#fbbf24', '#f97316', '#84cc16', '#fde047']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={harvest} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#f59e0b', '#facc15', '#22c55e', '#f97316', '#fef3c7']} size={0.34} flags={11} />
      <WindowFairy palette={harvest} seed={83} size={0.43} />
      <PongalPot position={[-1.9, 0, 7.6]} scale={1.05} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#f59e0b', '#facc15', '#22c55e', '#fef3c7', '#f97316']} petals={12} />
      <Diyas points={RING_DIYAS_9} />
      <FloatingKite position={[-8.6, 4.8, 0.6]} color="#f97316" color2="#fef3c7" scale={1.04} phase={0.3} />
      <FloatingKite position={[2.4, 4.95, 2.8]} color="#22c55e" color2="#fde047" scale={0.95} phase={1.6} />
      <FloatingKite position={[8.5, 4.65, 5.1]} color="#f472b6" color2="#facc15" scale={1.06} phase={2.8} />
      <FallingPetals count={36} colors={['#fde047', '#facc15', '#fb923c', '#fef3c7']} seed={85} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.9, 7.1], color: '#ffd27a', day: 6, night: 14, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#fde68a', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffd08a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function ShivratriScene({ lightsOff }: SceneProps) {
  const cool = ['#e0f2fe', '#93c5fd', '#bfdbfe', '#f8fafc', '#60a5fa'];
  return (
    <group>
      <FestivalBanner
        text="Har Har Mahadev"
        lightsOff={lightsOff}
        palette={{ bg: '#1e3a8a', bg2: '#0f172a', fg: '#e0f2fe', accent: '#93c5fd', trim: '#bfdbfe' }}
      />
      <StandardToran palette={['#e0f2fe', '#bfdbfe', '#f8fafc', '#93c5fd', '#60a5fa']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={cool} size={0.62} />
      <WindowFairy palette={cool} seed={89} size={0.42} />
      {/* Crescent moon in the right window */}
      <Wires segments={[[[11.55, 5.24, -9.12], [11.55, 4.7, -9.12]]]} color="#cbd5e1" opacity={0.8} />
      <CrescentStar position={[11.55, 4.14, -9.14]} scale={0.68} color="#e2e8f0" withStar={false} />
      <ShivAltar position={[-1.9, 0, 7.6]} scale={1.04} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#dbeafe', '#93c5fd', '#1d4ed8', '#f8fafc', '#38bdf8']} petals={12} />
      <Diyas points={RING_DIYAS_8} />
      <FallingPetals count={58} colors={['#ffffff', '#e0f2fe', '#bfdbfe', '#f8fafc', '#93c5fd']} seed={97} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 1.9, 7.1], color: '#bfdbfe', day: 6, night: 17, distance: 10 },
          { position: [0.85, 1.3, 7.1], color: '#93c5fd', day: 4, night: 10, distance: 9 },
          { position: [11.4, 3.7, -8.1], color: '#e0f2fe', day: 3, night: 9, distance: 9 },
        ]}
      />
    </group>
  );
}

function RamNavamiScene({ lightsOff }: SceneProps) {
  const saffron = ['#fb923c', '#fde047', '#f6c453', '#f97316', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Jai Shri Ram"
        lightsOff={lightsOff}
        palette={{ bg: '#c2410c', bg2: '#7c2d12', fg: '#fef9c3', accent: '#fde047', trim: '#fde68a' }}
      />
      <StandardToran />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={saffron} size={0.64} />
      <Bunting swags={MID_BUNTING} palette={['#f97316', '#facc15', '#fde68a', '#ef4444']} size={0.33} flags={11} />
      <WindowFairy palette={saffron} seed={101} size={0.43} />
      <RamDhanush position={[-1.9, 0, 7.62]} scale={1.03} />
      <Rangoli cx={0.85} cz={7.35} radius={1.05} palette={['#f97316', '#fde047', '#dc2626', '#fef3c7', '#22c55e']} petals={12} />
      <Diyas points={RING_DIYAS_9} />
      <FallingPetals count={46} colors={['#fbbf24', '#fb923c', '#fde047', '#f97316']} seed={103} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.0, 7.1], color: '#ffd27a', day: 6, night: 15, distance: 9.5 },
          { position: [0.85, 1.3, 7.1], color: '#fde68a', day: 4, night: 10, distance: 9 },
          { position: [0, 2.5, -8.5], color: '#ffd08a', day: 3, night: 9, distance: 13 },
        ]}
      />
    </group>
  );
}

function GurunanakScene({ lightsOff }: SceneProps) {
  const goldBlue = ['#f6c453', '#fbbf24', '#fb923c', '#93c5fd', '#fef3c7'];
  return (
    <group>
      <FestivalBanner
        text="Happy Guru Nanak Jayanti"
        lightsOff={lightsOff}
        palette={{ bg: '#1e3a8a', bg2: '#172554', fg: '#fef08a', accent: '#fb923c', trim: '#fbbf24' }}
      />
      <StandardToran palette={['#fb923c', '#f6c453', '#fbbf24', '#fde68a', '#f97316']} />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={goldBlue} size={0.64} />
      <WindowFairy palette={goldBlue} seed={107} size={0.43} />
      <Palki position={[-1.9, 0, 7.55]} />
      <NishanSahib position={[-0.35, 0, 8.14]} scale={0.92} />
      <Rangoli cx={0.85} cz={7.35} radius={1.0} palette={['#fb923c', '#f6c453', '#1d4ed8', '#fef3c7', '#fde047']} petals={10} />
      <Diyas points={RING_DIYAS_8} />
      <FallingPetals count={48} colors={['#fde047', '#fbbf24', '#fdba74', '#bfdbfe']} seed={109} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.0, 7.05], color: '#ffd27a', day: 7, night: 16, distance: 10 },
          { position: [0.85, 1.3, 7.1], color: '#fde68a', day: 4, night: 10, distance: 9 },
          { position: [0.1, 3.2, 8.1], color: '#93c5fd', day: 3, night: 10, distance: 9 },
        ]}
      />
    </group>
  );
}

function NewYearScene({ lightsOff }: SceneProps) {
  const party = ['#f6c453', '#f8fafc', '#60a5fa', '#f472b6', '#a78bfa', '#fde047'];
  return (
    <group>
      <FestivalBanner
        text="Happy New Year"
        lightsOff={lightsOff}
        palette={{ bg: '#0f172a', bg2: '#020617', fg: '#fde68a', accent: '#f472b6', trim: '#f6c453' }}
      />
      <StringLights swags={ALL_LIGHT_SWAGS} palette={party} size={0.66} />
      <Bunting swags={MID_BUNTING} palette={['#f6c453', '#f8fafc', '#60a5fa', '#f472b6', '#a78bfa']} size={0.34} flags={11} />
      <WindowFairy palette={['#fde68a', '#93c5fd', '#f9a8d4', '#f8fafc']} seed={113} size={0.44} />
      <BalloonCluster position={[-1.9, 0, 7.6]} scale={1.08} />
      <ParticlePoints mode="confetti" count={150} size={0.36} seed={127} />
      <ParticlePoints mode="motes" count={60} seed={131} size={0.34} />
      <GlowDots points={[[0.85, 0.15, 7.35], [1.4, 0.15, 6.9], [0.3, 0.15, 8.0]]} colors={['#fde68a', '#f472b6', '#60a5fa']} size={1.8} opacity={0.32} twinkle speed={1.4} minBrightness={0.7} />
      <FestivalLights
        lightsOff={lightsOff}
        lights={[
          { position: [-1.9, 2.2, 7.05], color: '#ffd27a', day: 6, night: 15, distance: 9.5 },
          { position: [0.6, 1.8, 7.1], color: '#f472b6', day: 4, night: 11, distance: 9 },
          { position: [0, 3.0, -6.2], color: '#60a5fa', day: 3, night: 10, distance: 13 },
        ]}
      />
    </group>
  );
}

const SCENES: Record<string, ComponentType<SceneProps>> = {
  newyear: NewYearScene,
  pongal: PongalScene,
  republic: RepublicScene,
  shivratri: ShivratriScene,
  holi: HoliScene,
  ugadi: UgadiScene,
  eid: EidScene,
  ramnavami: RamNavamiScene,
  baisakhi: BaisakhiScene,
  buddha: BuddhaScene,
  independence: IndependenceScene,
  raksha: RakshaScene,
  janmashtami: JanmashtamiScene,
  onam: OnamScene,
  ganesh: GaneshScene,
  gandhi: GandhiScene,
  navratri: NavratriScene,
  diwali: DiwaliScene,
  gurunanak: GurunanakScene,
  christmas: ChristmasScene,
};

export const FestivalDecor = memo(function FestivalDecor({ festival, lightsOff = false }: { festival: FestivalDef | null; lightsOff?: boolean }) {
  if (!festival) return null;
  const Scene = SCENES[festival.id];
  if (!Scene) return null;
  return <Scene key={festival.id} lightsOff={lightsOff} />;
});
