/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s5_frozen_crystal_aquifer_vault.js
 * Wave S2W7B-W02 Seat 2 standalone micro-voxel subterranean wonder:
 * `c1_sub_s5_frozen_crystal_aquifer_vault` (Frozen Crystal Aquifer Vault).
 *
 * Tags: W-DRY, W-ANOM (Stratum 5 prismatic ice-crystal vault with event-gated anomaly override).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped dark basalt strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s5_frozen_crystal_aquifer_vault';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 156;
const D = 148;
const CX = 76;
const CZ = 74;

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
  name: '冰封棱晶地下蓄水穹窿',
  nameEn: 'Frozen Prismatic Crystal Aquifer Vault',
  category: 'subterranean_wonder',
  subCategory: 'stratum_5_crystal_vault',
  stratumIndex: 5,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'subterranean', 'stratum_5', 'crystal', 'ice', 'vault']),
  semanticMaterials: Object.freeze(['stone', 'ice', 'snow', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crystal_vault_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.78, z: 1.55 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.95 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'frozen_crystal_clue',
      kind: 'clue',
      socket: 'sock_crystal_vault_clue',
      at: Object.freeze([0.0, 0.78, 1.55]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#354e66',
  fogTintHex: '#1b2836',
  fogDensity: 0.008,
  keyLightHex: '#94d6f7',
  keyLightIntensity: 0.74,
  secondaryGlowHex: '#d4f0ff',
  particleHint: 'slow_diamond_dust',
  windStrength: 0.05,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'aquifer_harmonic_refraction',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'mana_harmonic_surge',
  effectSummary: 'Event-gated prismatic ice caustic resonance and sub-zero halo pulses around primary crystal spires.',
  tintOverrideHex: '#63e2ff',
  intensityScale: 1.45,
});

function pickVaultRock(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 19);
  const n = hash3i(x, y, z, 37);
  if (warp < 10) return n < 0.5 ? 0x35404d : 0x414e5e;
  if (warp < 24) return n < 0.45 ? 0x49586b : n < 0.8 ? 0x56687d : 0x3e4b59;
  return n < 0.5 ? 0x677c94 : n < 0.85 ? 0x7b92ab : 0x56687d;
}

function sculptHexCrystal(g, bx, by, bz, len, rad, tiltX, tiltZ, isPrimary) {
  const steps = Math.max(8, Math.round(len));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = bx + tiltX * s;
    const cz = bz + tiltZ * s;
    const cy = by + s;
    const taper = t > 0.78 ? Math.max(0.15, (1 - t) / 0.22) : 1.0 - t * 0.14;
    const r = Math.max(1.0, rad * taper);
    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        // Hexagonal distance approximation (no periodic modulo)
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexD = Math.max(ax * 0.866025 + az * 0.5, az);
        if (hexD <= r) {
          const isFacetEdge = hexD > r - 0.95;
          const isCore = t > 0.25 && t < 0.85 && hexD < r * 0.42;
          let col;
          let mat = 'ice';
          if (isPrimary && isCore) {
            col = 0xbef2ff;
            mat = 'emissive_rune';
          } else if (isFacetEdge) {
            col = isPrimary ? 0xd8f4ff : 0xc2e6f7;
            mat = 'mineral';
          } else {
            const n = hash3i(Math.round(cx + dx), cy, Math.round(cz + dz), 163);
            col = isPrimary
              ? (n < 0.5 ? 0x5ea9db : 0x7bc3ed)
              : (n < 0.5 ? 0x6c9fc2 : 0x89b9d6);
          }
          g.set(Math.round(cx + dx), cy, Math.round(cz + dz), col, mat);
        }
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);
  const groundH = new Int16Array(W * D);

  // Terraced dark basalt & frozen crystalline floor
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 70;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 7) - 0.5) * 0.22;
      if (r + edgeNoise > 0.97) continue;

      const step = Math.floor((fbm2(x * 0.045, z * 0.045, 29) * 3.6)) * 3;
      const rimRise = r > 0.58 ? Math.pow((r - 0.58) / 0.39, 1.8) * 18 : 0;
      const h = Math.max(4, Math.round(6 + step + rimRise));
      groundH[x * D + z] = h;

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        if (isTop && r < 0.62) {
          const iceN = hash2i(x, z, 71);
          g.set(x, y, z, iceN < 0.55 ? 0x8ebbd6 : 0xa6cde3, 'ice');
        } else {
          g.set(x, y, z, pickVaultRock(x, y, z), isTop ? 'snow' : 'stone');
        }
      }
    }
  }

  // Curved back vault arch framing the crystal heart
  for (let x = 18; x < W - 18; x++) {
    const t = (x - CX) / 56;
    if (Math.abs(t) > 1) continue;
    const archY = Math.round(12 + Math.sqrt(Math.max(0, 1 - t * t)) * 96);
    const zBack = CZ - 44 + Math.round(t * t * 14);
    for (let y = groundH[x * D + zBack] || 6; y <= archY; y++) {
      const n = fbm2(x * 0.08, y * 0.08, 107);
      const thick = Math.round(9 + n * 7);
      for (let dz = 0; dz < thick; dz++) {
        const iz = zBack + dz;
        if (iz >= D) continue;
        if (y > archY - 16 || Math.abs(t) > 0.58) {
          const isFrost = dz === thick - 1 && n > 0.52;
          g.set(x, y, iz, isFrost ? 0xdbeeff : pickVaultRock(x, y, iz), isFrost ? 'snow' : 'stone');
        }
      }
    }
  }

  // Massive hexagonal prismatic crystal cluster emerging from frozen floor
  const spires = [
    { x: CX, z: CZ - 6, len: 92, rad: 8.5, tx: 0.12, tz: 0.08, primary: true },
    { x: CX - 18, z: CZ + 2, len: 68, rad: 6.5, tx: -0.24, tz: 0.14, primary: true },
    { x: CX + 20, z: CZ - 2, len: 74, rad: 7.0, tx: 0.22, tz: 0.11, primary: true },
    { x: CX - 30, z: CZ - 16, len: 52, rad: 5.2, tx: -0.18, tz: -0.14, primary: false },
    { x: CX + 31, z: CZ - 14, len: 56, rad: 5.4, tx: 0.2, tz: -0.12, primary: false },
    { x: CX - 10, z: CZ + 18, len: 34, rad: 4.0, tx: -0.12, tz: 0.26, primary: false },
    { x: CX + 14, z: CZ + 16, len: 38, rad: 4.2, tx: 0.16, tz: 0.24, primary: false },
  ];
  for (const s of spires) {
    const by = Math.max(4, groundH[s.x * D + s.z] - 2);
    sculptHexCrystal(g, s.x, by, s.z, s.len, s.rad, s.tx, s.tz, s.primary);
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
