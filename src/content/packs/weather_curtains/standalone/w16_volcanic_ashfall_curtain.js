/**
 * @file src/content/packs/weather_curtains/standalone/w16_volcanic_ashfall_curtain.js
 * Standalone pure-JS zero-`three` volcanic ashfall + drifting ember cinder weather curtain module.
 * Matches the exact export contract of `src/content/packs/weather_curtains/standalone/w7_weather_*.js`.
 * Zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'w16_volcanic_ashfall_curtain';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 84;
const D = 76;
const CX = 38;
const CZ = 38;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'sand',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
]);

const PAL = Object.freeze({
  basaltDark: 0x1b1818,
  basaltMid: 0x302927,
  scoriaChar: 0x453b37,
  ashDrift: 0x736964,
  ashPale: 0x918882,
  ironDark: 0x2a272a,
  ironEdge: 0x524c52,
  brassAged: 0xb5863e,
  emberDeep: 0x9e2b16,
  emberMid: 0xd95621,
  emberBright: 0xff9b2e,
  emberCore: 0xffe478,
});

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - CX) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - CZ) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash3i(x, y, z, seed = 16001) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'volcanic_ashfall_cinder_squall',
  label: 'Event-gated high-density volcanic tephra ashfall and drifting ember cinder curtain',
  triggerHint: 'cinder_crown_caldera_vent_surge',
  paletteShiftTint: 0xff8a2b,
  emitterLocal: localVec(CX, 44, CZ),
  radiusM: 8.5,
});

export const atmosphereProfile = Object.freeze({
  mode: 'volcanic_ashfall_cinder_curtain',
  weatherKind: 'volcanic_cinder_ashfall',
  weatherStateKey: 'volcanic_cinder_ashfall',
  seasonAffinity: 'autumn',
  godotTarget: '4.7',
  fogDensity: 0.036,
  ashAccumulationFactor: 0.9,
  emberDriftFactor: 0.78,
  windDriftMps: 5.4,
  ambientWarmth: 0.62,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.036,
    albedo: 0x5c4f49,
    emission: 0x3b180b,
    anisotropy: 0.44,
    heightFalloff: 0.17,
    lengthM: 64.0,
    ambientInject: 0.32,
    skyAffect: 0.76,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    emitterKind: 'box_ash_flake_curtain',
    amount: 2100,
    lifetimeS: 6.8,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([22.0, 12.0, 22.0]),
    emissionOffsetY: 9.0,
    velocityMps: Object.freeze([1.65, -1.35, 0.95]),
    direction: Object.freeze([0.74, -0.58, 0.35]),
    spreadDeg: 38.0,
    initialVelocityMinMps: 0.95,
    initialVelocityMaxMps: 2.85,
    gravityMps2: Object.freeze([0.38, -0.52, 0.22]),
    gravity: Object.freeze([0.38, -0.52, 0.22]),
    colorRamp: Object.freeze([0x918882, 0x736964, 0x453b37, 0x302927]),
    colorTint: 0x736964,
    scaleRangeM: Object.freeze([0.04, 0.12]),
    alpha: 0.88,
    alignToVelocity: false,
  }),
  secondaryGpuParticles3D: Object.freeze({
    enabled: true,
    emitterKind: 'box_drifting_ember_cinders',
    amount: 680,
    lifetimeS: 4.4,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([18.0, 8.0, 18.0]),
    emissionOffsetY: 3.0,
    velocityMps: Object.freeze([2.4, 0.65, 1.35]),
    spreadDeg: 44.0,
    gravityMps2: Object.freeze([0.45, 0.28, 0.25]),
    colorRamp: Object.freeze([0xffe478, 0xff9b2e, 0xd95621, 0x9e2b16]),
    scaleRangeM: Object.freeze([0.03, 0.08]),
    emissiveStrength: 1.65,
    alpha: 0.94,
    alignToVelocity: true,
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ashfall_brazier',
    kind: 'light',
    label: 'Inspect Volcanic Ashfall Cinder Brazier',
    approachLocal: Object.freeze({ position: localVec(CX, 0, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 38, CZ + 14), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 0, CZ + 36), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ashfall_gauge',
    kind: 'clue',
    label: 'Measure Ash Drift on Brass Tephra Collector',
    approachLocal: Object.freeze({ position: localVec(CX + 26, 0, CZ + 18), yaw: -Math.PI * 0.6 }),
    contactLocal: Object.freeze({ position: localVec(CX + 18, 48, CZ + 10), yaw: -Math.PI * 0.6 }),
    exitLocal: Object.freeze({ position: localVec(CX + 30, 0, CZ + 22), yaw: -Math.PI * 0.6 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'brazier_ember_port',
      kind: 'light',
      socket: 'sock_ashfall_brazier',
      at: localNominal(CX, 38, CZ + 14),
    }),
    Object.freeze({
      id: 'tephra_gauge_port',
      kind: 'clue',
      socket: 'sock_ashfall_gauge',
      at: localNominal(CX + 18, 48, CZ + 10),
    }),
  ]),
});

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const basaltP = paint('ashlar', PAL.basaltMid, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.12 });
  const scoriaP = paint('ashlar', PAL.scoriaChar, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.12 });
  const ashDriftP = paint('plaster', PAL.ashDrift, { plane: 'xz', variance: 0.10 });
  const ashPaleP = paint('plaster', PAL.ashPale, { plane: 'xz', variance: 0.08 });
  const ironP = paint('metal', PAL.ironDark, { variance: 0.09 });
  const forgedP = paint('metal', PAL.ironEdge, { variance: 0.08 });
  const brassP = paint('metal', PAL.brassAged, { variance: 0.09 });

  // 1. Terraced volcanic basalt outcrop slab with wind-drifted tephra ash banks & ember fissures
  for (let z = 6; z < D - 6; z += 1) {
    for (let x = 6; x < W - 6; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + 0.09 * Math.sin(ang * 5) + 0.06 * Math.cos(ang * 3 - 0.5);
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 29) continue;

      const hNoise = hash3i(x, 0, z, 16061);
      const driftWave = Math.sin(dx * 0.14 - dz * 0.11) * 0.5 + 0.5;
      const stepTier = Math.round(Math.max(2, (1.0 - r / 31) * 10 + driftWave * 1.4));
      const isFissure = r > 6 && r < 22 && Math.abs(Math.sin(ang * 3.0 + r * 0.16)) < 0.085;
      const isAshDrift = (dx + dz * 0.55) > -3 && driftWave > 0.32;

      for (let y = 0; y <= stepTier; y += 1) {
        if (y === stepTier && isFissure) {
          const eCol = lerpColorHex(PAL.emberDeep, PAL.emberBright, Math.max(0, 1.0 - r / 24));
          g.set(x, y, z, eCol, 'emissive_rune');
        } else if (y === stepTier && isAshDrift) {
          g.set(x, y, z, driftWave > 0.72 ? ashPaleP : ashDriftP, 'sand');
        } else if (y === stepTier && hNoise > 0.62) {
          g.set(x, y, z, scoriaP, 'soil');
        } else {
          g.set(x, y, z, y < 3 ? PAL.basaltDark : basaltP, y < 3 ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // 2. Three heavy forged-iron tripod legs bolted into basalt anchor pads supporting the ash brazier
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.35;
    const fx = Math.round(CX + Math.cos(a) * 18);
    const fz = Math.round(CZ + Math.sin(a) * 18);
    g.box(fx - 2, 4, fz - 2, fx + 2, 9, fz + 2, basaltP, 'ashlar');
    strand(g, [
      [fx, 8, fz],
      [CX + Math.cos(a) * 13, 21, CZ + Math.sin(a) * 13],
      [CX + Math.cos(a) * 9, 34, CZ + Math.sin(a) * 9],
    ], ironP, 1.9, 'forged_metal');
    // Brass cross-brace ring lug
    const rx = Math.round(CX + Math.cos(a) * 13);
    const rz = Math.round(CZ + Math.sin(a) * 13);
    g.box(rx - 1, 20, rz - 1, rx + 1, 22, rz + 1, brassP, 'brass');
  }
  // Forged horizontal stabilizer hoop joining all 3 tripod legs cleanly
  for (let i = 0; i < 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    g.box(
      Math.round(CX + Math.cos(a) * 13),
      21,
      Math.round(CZ + Math.sin(a) * 13),
      Math.round(CX + Math.cos(a) * 13),
      22,
      Math.round(CZ + Math.sin(a) * 13),
      forgedP,
      'iron'
    );
  }

  // 3. Flared basalt & iron-banded volcanic cinder brazier bowl overflowing with glowing ember coals
  for (let y = 30; y <= 46; y += 1) {
    const f = (y - 30) / 16;
    const outerR = 7.5 + f * 9.5;
    const innerR = outerR - 3.2;
    const isBand = y === 35 || y === 42;
    for (let oz = -18; oz <= 18; oz += 1) {
      for (let ox = -18; ox <= 18; ox += 1) {
        const r = Math.hypot(ox, oz);
        if (r > outerR) continue;
        if (y > 35 && r < innerR) {
          const coalH = 38 + Math.round((1.0 - r / Math.max(1, innerR)) * 7 + hash3i(CX + ox, y, CZ + oz, 16097) * 2.2);
          if (y <= coalH) {
            const h = hash3i(CX + ox, y, CZ + oz, 16111);
            const c = y >= coalH - 1 && r < innerR * 0.55
              ? PAL.emberCore
              : h > 0.62
                ? PAL.emberBright
                : h > 0.28
                  ? PAL.emberMid
                  : PAL.emberDeep;
            g.set(CX + ox, y, CZ + oz, c, 'emissive_rune');
          }
          continue;
        }
        if (isBand && r > outerR - 1.2) {
          g.set(CX + ox, y, CZ + oz, brassP, 'brass');
        } else if (y === 46 && r > innerR && hash3i(CX + ox, y, CZ + oz, 16127) > 0.35) {
          g.set(CX + ox, y, CZ + oz, ashPaleP, 'sand');
        } else {
          g.set(CX + ox, y, CZ + oz, y === 46 ? ashDriftP : basaltP, y === 46 ? 'soil' : 'ashlar');
        }
      }
    }
  }

  // 4. Side-mounted brass ashfall gauge mast + tephra collector cup + ember wind-vane arm
  const mx = CX + 17;
  const mz = CZ - 10;
  g.box(mx - 3, 2, mz - 3, mx + 3, 12, mz + 3, basaltP, 'ashlar');
  g.box(mx - 1, 12, mz - 1, mx + 1, 66, mz + 1, forgedP, 'iron');
  // Cross brace tying mast to tripod rim
  strand(g, [[mx, 40, mz], [CX + 12, 42, CZ - 8]], ironP, 1.0, 'forged_metal');
  // Brass ashfall collector funnel perched on mast bracket
  g.box(mx - 1, 46, mz, mx + 6, 47, mz + 2, forgedP, 'iron');
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = 2 + dy * 0.5;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && (dy < 3 || d > r - 1.2)) {
          g.set(mx + 5 + dx, 48 + dy, mz + 1 + dz, brassP, 'brass');
        } else if (dy === 4 && d <= r - 1.2) {
          g.set(mx + 5 + dx, 48 + dy, mz + 1 + dz, ashPaleP, 'sand');
        }
      }
    }
  }
  // Caged glowing ember beacon atop mast crown
  g.box(mx - 2, 65, mz - 2, mx + 2, 66, mz + 2, ironP, 'iron');
  g.box(mx - 1, 67, mz - 1, mx + 1, 71, mz + 1, PAL.emberBright, 'emissive_rune');
  g.box(mx - 2, 72, mz - 2, mx + 2, 73, mz + 2, brassP, 'brass');
  g.box(mx, 74, mz, mx, 76, mz, forgedP, 'forged_metal');
  // Sleek tapered brass swallowtail wind-vane arrow pointing downwind (+X/+Z)
  strand(g, [[mx, 59, mz], [mx - 10, 59, mz - 5]], brassP, 0.7, 'brass');
  strand(g, [[mx, 59, mz], [mx + 10, 59, mz + 5]], brassP, 0.7, 'brass');
  // Tapered brass pointer arrowhead (-X/-Z) & notched iron/brass tail fin (+X/+Z)
  g.box(mx - 11, 58, mz - 5, mx - 8, 60, mz - 4, brassP, 'brass');
  for (let s = 0; s < 5; s += 1) {
    const fx = mx + 7 + s;
    const fz = mz + 3 + Math.round(s * 0.5);
    const tailHalf = s < 4 ? 2 : 3;
    g.box(fx, 59 - tailHalf, fz, fx, 59 + tailHalf, fz, s === 2 ? forgedP : brassP, s === 2 ? 'iron' : 'brass');
    if (s === 4) g.clearBox(fx, 58, fz, fx, 60, fz);
  }
  g.set(mx + 9, 59, mz + 4, PAL.emberBright, 'emissive_rune');

  // 5. Fractured basalt fumarole chimney cone with glowing magma throat seam
  const fx0 = CX - 19;
  const fz0 = CZ + 7;
  for (let y = 4; y <= 24; y += 1) {
    const t = (y - 4) / 20;
    const outerR = 7.2 * (1.0 - t * 0.52);
    const innerR = Math.max(0, outerR - 2.4);
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (y > 14 && d < innerR) {
          if (y <= 18) g.set(fx0 + dx, y, fz0 + dz, lerpColorHex(PAL.emberDeep, PAL.emberBright, 0.65), 'emissive_rune');
          continue;
        }
        const isRimAsh = y >= 22 && d > innerR;
        g.set(fx0 + dx, y, fz0 + dz, isRimAsh ? ashPaleP : (y < 10 ? PAL.basaltDark : basaltP), isRimAsh ? 'sand' : 'stone');
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildVoxelGrid();
  return finish(id, g, ctx, {
    entryId,
    itemId: ITEM_ID,
    voxelSize: VOXEL_SIZE,
    groundOffsetY: 0,
    tags: Object.freeze(['weather_curtain', 'volumetric', 'volcanic_ashfall', 'ember_cinder']),
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
