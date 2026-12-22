/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_lantern_glow_cluster.js
 * Wave S2W7B-W07 Seat 2 standalone micro-voxel underdark wonder:
 * `c10_udk_fungi_lantern_glow_cluster` (Lantern Glow Cluster).
 *
 * Tags: W-DRY, W-ANOM (Cluster of bulbous bioluminescent lantern fungi with event-gated pulse override).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped humus strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_lantern_glow_cluster';
export const VOXEL_SIZE = 0.05;

const W = 144;
const H = 136;
const D = 144;
const CX = 72;
const CZ = 72;

function hash2i(ix, iz, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(ix, iy, iz, seed = 0) {
  let h = (
    Math.imul(ix | 0, 374761393) ^
    Math.imul(iy | 0, 668265263) ^
    Math.imul(iz | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2(x, z, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2(x, z, seed = 0) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.03 + 11.7, z * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2(x * 4.11 - 5.1, z * 4.11 + 13.9, seed + 47) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '灯笼荧光菌丛',
  nameEn: 'Lantern Bioluminescent Fungal Cluster',
  category: 'underdark_wonder',
  subCategory: 'lantern_glow_cluster',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'underdark', 'fungi', 'lantern', 'bioluminescent']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'timber', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lantern_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 1.15 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lantern_cluster_clue',
      kind: 'clue',
      socket: 'sock_lantern_clue',
      at: Object.freeze([0.0, 0.85, 1.15]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#35484f',
  fogTintHex: '#1b262b',
  fogDensity: 0.008,
  keyLightHex: '#63e3c8',
  keyLightIntensity: 0.72,
  secondaryGlowHex: '#d6a469',
  particleHint: 'drifting_faint_spores',
  windStrength: 0.06,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'lantern_spore_harmonic_pulse',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'mana_resonance_surge',
  effectSummary: 'Event-gated warm amber to cyan pulse across the bulbous lantern fungal caps.',
  tintOverrideHex: '#ffd166',
  intensityScale: 1.5,
});

function sculptLanternFungus(g, cx, cz, baseY, height, stemR, bulbR, bulbH, glowColor, capColor) {
  const leanX = Math.round((hash2i(cx, cz, 71) - 0.5) * 10);
  const leanZ = Math.round((hash2i(cx, cz, 97) - 0.5) * 10);

  for (let y = baseY; y <= baseY + height; y++) {
    const t = (y - baseY) / Math.max(1, height);
    const sx = cx + Math.round(leanX * Math.sin(t * Math.PI * 0.6));
    const sz = cz + Math.round(leanZ * Math.sin(t * Math.PI * 0.6));
    const r = Math.max(1.8, stemR * (1 - t * 0.4));
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(sx + dx, y, sz + dz, hash3i(sx + dx, y, sz + dz, 103) < 0.5 ? 0xb5aa96 : 0x9e9380, 'timber');
        }
      }
    }
  }

  // Bulbous glowing lantern cap
  const topX = cx + Math.round(leanX * Math.sin(Math.PI * 0.6));
  const topZ = cz + Math.round(leanZ * Math.sin(Math.PI * 0.6));
  const capCY = baseY + height + Math.round(bulbH * 0.42);
  const ir = Math.ceil(bulbR + 1);
  for (let dx = -ir; dx <= ir; dx++) {
    for (let dy = -Math.ceil(bulbH); dy <= Math.ceil(bulbH); dy++) {
      for (let dz = -ir; dz <= ir; dz++) {
        const d = Math.hypot(dx / bulbR, dy / bulbH, dz / bulbR);
        if (d > 1.0) continue;
        const isLower = dy < 0;
        const isUpperRim = dy >= 0 && d > 0.72;
        g.set(
          topX + dx,
          capCY + dy,
          topZ + dz,
          isLower ? glowColor : (isUpperRim ? capColor : glowColor),
          isLower || !isUpperRim ? 'emissive_rune' : 'moss'
        );
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Damp moss-carpeted stone mound
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 60;
      const dz = (z - CZ) / 60;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.22;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(12 * (1 - Math.pow(Math.min(1, r / 0.96), 2.1)) + fbm2(x * 0.09, z * 0.09, 29) * 4.5));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 43);
        g.set(x, y, z, isTop ? (n < 0.5 ? 0x3b614d : 0x2f4f3f) : (n < 0.5 ? 0x45413e : 0x544e4a), isTop ? 'moss' : 'stone');
      }
    }
  }

  const cluster = [
    { x: CX, z: CZ - 4, h: 78, sr: 4.5, br: 14, bh: 15, glow: 0x62f2d5, cap: 0x297568 },
    { x: CX - 22, z: CZ + 6, h: 56, sr: 3.5, br: 11, bh: 12, glow: 0xf0c265, cap: 0x8f6229 },
    { x: CX + 22, z: CZ + 8, h: 62, sr: 3.8, br: 12, bh: 13, glow: 0xb694ff, cap: 0x543885 },
    { x: CX - 14, z: CZ - 24, h: 46, sr: 3.0, br: 9, bh: 10, glow: 0xf0c265, cap: 0x8f6229 },
    { x: CX + 18, z: CZ - 20, h: 42, sr: 2.8, br: 9, bh: 9, glow: 0x62f2d5, cap: 0x297568 },
    { x: CX - 6, z: CZ + 24, h: 32, sr: 2.5, br: 7.5, bh: 8, glow: 0xb694ff, cap: 0x543885 },
  ];
  for (const c of cluster) {
    sculptLanternFungus(g, c.x, c.z, 9, c.h, c.sr, c.br, c.bh, c.glow, c.cap);
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    anomalyOverrideSpec,
    groundOffsetY: 0,
  });
  handle.id = targetId;
  handle.entryId = entryId;
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.atmosphereProfile = atmosphereProfile;
  handle.anomalyOverrideSpec = anomalyOverrideSpec;
  handle.groundOffsetY = 0;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  return buildGeometry(id, ctx);
}

export default build;
