/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_stepped_brine_saltpan.js
 * Wave S2W7B-W05 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_stepped_brine_saltpan` (Stepped Brine Saltpan).
 *
 * Tags: W-HYD (100% dry closed-wall stepped evaporation saltpans + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped salt crust/clay.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_stepped_brine_saltpan';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 68;
const D = 148;
const CX = 80;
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
  name: '阶梯晒盐卤池',
  nameEn: 'Stepped Coastal Brine Saltpan',
  category: 'coastal_wonder',
  subCategory: 'stepped_saltpan',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'coastal', 'saltpan', 'terraced', 'dry_basin']),
  semanticMaterials: Object.freeze(['mineral', 'ashlar', 'stone', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_saltpan_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.35, z: 1.95 }), yaw: 0.7 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.65, z: 1.15 }), yaw: 0.7 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.45, y: 0.35, z: 2.15 }), yaw: 0.7 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.85 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'saltpan_clue',
      kind: 'clue',
      socket: 'sock_saltpan_clue',
      at: Object.freeze([-1.45, 0.65, 1.15]),
    }),
    Object.freeze({
      id: 'saltpan_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.75]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upper_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.2, 0.55, -2.35]),
      max: Object.freeze([2.2, 0.9, -0.7]),
    }),
    maxDepthM: 0.35,
    capacityL: 2540,
  }),
  Object.freeze({
    id: 'mid_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.3, 0.35, -0.6]),
      max: Object.freeze([2.3, 0.7, 1.0]),
    }),
    maxDepthM: 0.35,
    capacityL: 2570,
  }),
  Object.freeze({
    id: 'lower_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.4, 0.15, 1.1]),
      max: Object.freeze([2.4, 0.5, 2.55]),
    }),
    maxDepthM: 0.35,
    capacityL: 2430,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "upper_to_mid_brine_sluice",
    kind: "flow",
    fluidKind: "brine",
    targetContainerId: "mid_brine_pan",
    position: Object.freeze([0, 0.88, -0.68]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 0.92,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.4, -0.35]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.24, 0.38, -0.22]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.24, 0.38, -0.2]), radiusM: 0.48 }),
    ]),
  }),
  Object.freeze({
    id: "mid_to_lower_brine_sluice",
    kind: "flow",
    fluidKind: "brine",
    targetContainerId: "lower_brine_pan",
    position: Object.freeze([0, 0.68, 1.02]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 0.98,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.2, 1.32]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.26, 0.18, 1.48]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.26, 0.18, 1.48]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#b3b9ba',
  fogTintHex: '#8a9194',
  fogDensity: 0.0045,
  keyLightHex: '#faf4e6',
  keyLightIntensity: 0.86,
  secondaryGlowHex: '#f0ece1',
  particleHint: 'subtle_heat_haze',
  windStrength: 0.26,
});

function pickSaltColor(x, y, z, kind) {
  const n = hash3i(x, y, z, 37);
  if (kind === 'crust') {
    return n < 0.42 ? 0xeae7de : n < 0.78 ? 0xdbd6c9 : 0xf4f2ec;
  }
  if (kind === 'sand') {
    return n < 0.4 ? 0xb5a488 : n < 0.75 ? 0xa39175 : 0xc4b59b;
  }
  if (kind === 'stone') {
    return n < 0.5 ? 0x8f8778 : 0x7c7466;
  }
  // clay / pan floor
  return n < 0.5 ? 0x998c76 : 0x877a66;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Three stepped closed-wall dry evaporation saltpan terraces descending toward +Z
  // surrounded by organic sculpted earthen/salt-crust dikes and tapered sandy berm skirts.
  const tiers = [
    { z0: 22, z1: 58, floorY: 11, rimY: 18, hw: 50 },
    { z0: 56, z1: 92, floorY: 7, rimY: 14, hw: 53 },
    { z0: 90, z1: 124, floorY: 3, rimY: 10, hw: 56 },
  ];

  // 1. Wide organic coastal berm base & outer tapered earthen skirts (zero flat vertical slab walls)
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const warpA = (fbm2(x * 0.06, z * 0.06, 211) - 0.5) * 9.5;
      const warpB = (fbm2(x * 0.13 + 7.1, z * 0.13 - 3.4, 257) - 0.5) * 4.5;
      const micro = fbm2(x * 0.22, z * 0.22, 311);

      let bestH = -1;
      let bestKind = 'sand';
      let bestMat = 'stone';

      for (let ti = 0; ti < tiers.length; ti++) {
        const t = tiers[ti];
        const adx = Math.abs(x - CX);
        const czTier = (t.z0 + t.z1) * 0.5;
        const hzTier = (t.z1 - t.z0) * 0.5;
        const adz = Math.abs(z - czTier);

        // Rounded corner signed distance to pan interior
        const cornerR = 8;
        const qx = Math.max(0, adx - (t.hw - cornerR));
        const qz = Math.max(0, adz - (hzTier - cornerR));
        const dIn = Math.hypot(qx, qz) + Math.min(0, Math.max(adx - (t.hw - cornerR), adz - (hzTier - cornerR))) - cornerR;

        // Inner dry evaporation basin
        if (dIn <= -2.2) {
          const basinRipple = (micro - 0.5) * 1.1;
          const bh = t.floorY + (basinRipple > 0.35 ? 1 : 0);
          if (bh > bestH) {
            bestH = bh;
            bestKind = fbm2(x * 0.14, z * 0.14, 71 + ti * 13) > 0.58 ? 'crust' : 'clay';
            bestMat = bestKind === 'crust' ? 'mineral' : 'stone';
          }
          continue;
        }

        // Sculpted raised organic dike rim
        const rimOuter = 4.5 + warpA * 0.22 + warpB * 0.25;
        if (dIn <= rimOuter) {
          const rimProfile = 1 - Math.abs((dIn - 1.2) / Math.max(2.5, rimOuter + 1.5)) * 0.32;
          const undulate = (fbm2(x * 0.11, z * 0.11, 149 + ti * 17) - 0.5) * 2.6;
          const rh = Math.max(t.floorY + 2, Math.round(t.rimY * Math.min(1, rimProfile) + undulate));
          if (rh > bestH) {
            bestH = rh;
            bestKind = rh >= t.rimY - 2 ? 'crust' : 'sand';
            bestMat = bestKind === 'crust' ? 'mineral' : 'stone';
          }
          continue;
        }

        // Tapered outer earthen/sandy berm skirt sloping smoothly to y=0
        const skirtSpan = 13.5 + warpA * 0.65 + warpB * 0.55;
        const dSkirt = dIn - rimOuter;
        if (dSkirt < skirtSpan) {
          const u = Math.max(0, 1 - dSkirt / skirtSpan);
          const terraceStep = Math.pow(u, 1.35);
          const sh = Math.round((t.rimY - 1) * terraceStep + (micro - 0.5) * 1.8 * u);
          if (sh >= 0 && sh > bestH) {
            bestH = sh;
            bestKind = u > 0.72 && micro > 0.52 ? 'crust' : u > 0.35 ? 'sand' : 'stone';
            bestMat = bestKind === 'crust' ? 'mineral' : 'stone';
          }
        }
      }

      if (bestH < 0) continue;
      for (let y = 0; y <= bestH; y++) {
        const isTop = y === bestH;
        const nearTop = y >= bestH - 1;
        const kind = isTop ? bestKind : nearTop && bestKind === 'crust' ? 'crust' : y <= 2 ? 'stone' : 'sand';
        const mat = kind === 'crust' ? 'mineral' : 'stone';
        g.set(x, y, z, pickSaltColor(x, y, z, kind), mat);
      }
    }
  }

  // 2. Grounded coastal limestone/salt-crust shoulder boulders breaking up the outer berm silhouette
  const boulders = [
    { x: CX - 57, z: 32, rx: 5, ry: 5, rz: 4 },
    { x: CX + 58, z: 44, rx: 4, ry: 4, rz: 5 },
    { x: CX - 61, z: 74, rx: 5, ry: 4, rz: 4 },
    { x: CX + 62, z: 86, rx: 5, ry: 5, rz: 5 },
    { x: CX - 52, z: 131, rx: 6, ry: 3, rz: 4 },
    { x: CX + 48, z: 132, rx: 5, ry: 3, rz: 4 },
    { x: CX - 30, z: 14, rx: 6, ry: 5, rz: 4 },
    { x: CX + 28, z: 13, rx: 5, ry: 6, rz: 4 },
  ];
  for (const b of boulders) {
    for (let dx = -b.rx; dx <= b.rx; dx++) {
      for (let dz = -b.rz; dz <= b.rz; dz++) {
        for (let dy = 0; dy <= b.ry + 2; dy++) {
          const dist = Math.hypot(dx / b.rx, (dy - 1.5) / b.ry, dz / b.rz);
          const n = fbm2((b.x + dx) * 0.25, (b.z + dz) * 0.25, 419);
          if (dist <= 0.92 + (n - 0.5) * 0.25) {
            const bx = b.x + dx;
            const bz = b.z + dz;
            if (bx < 0 || bx >= W || bz < 0 || bz >= D) continue;
            const crust = dy >= b.ry * 0.6 && n > 0.48;
            g.set(bx, dy, bz, pickSaltColor(bx, dy, bz, crust ? 'crust' : 'stone'), crust ? 'mineral' : 'stone');
          }
        }
      }
    }
  }

  // 3. Timber walkway sluice dividers crossing each evaporation bund
  for (const zSluice of [57, 91]) {
    const py = zSluice === 57 ? 18 : 14;
    for (let x = CX - 8; x <= CX + 8; x++) {
      for (let dz = -2; dz <= 2; dz++) {
        const col = hash2i(x, zSluice + dz, 113) < 0.5 ? 0x826648 : 0x6b5138;
        g.set(x, py, zSluice + dz, col, 'timber');
        // Side plank curbing
        if (Math.abs(dz) === 2) {
          g.set(x, py + 1, zSluice + dz, 0x5d4630, 'timber');
        }
      }
    }
    // Small timber support posts grounded into bund
    for (const px of [CX - 8, CX + 8]) {
      for (let y = py - 5; y <= py + 2; y++) {
        g.set(px, y, zSluice - 2, 0x5a432d, 'timber');
        g.set(px, y, zSluice + 2, 0x5a432d, 'timber');
      }
    }
  }

  // 4. Raked salt crystal pyramids stacked on upper, middle, and lower dry bund corners
  const mounds = [
    { x: CX - 40, z: 32, baseY: 17, r: 9, h: 12 },
    { x: CX + 43, z: 68, baseY: 13, r: 8, h: 11 },
    { x: CX - 44, z: 108, baseY: 9, r: 8, h: 10 },
  ];
  for (const m of mounds) {
    for (let dy = 0; dy <= m.h; dy++) {
      const r = Math.max(1, m.r * (1 - dy / m.h));
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dz = -ir; dz <= ir; dz++) {
          const dist = Math.hypot(dx, dz);
          if (dist <= r + (hash2i(m.x + dx, m.z + dz, 509) - 0.5) * 0.5) {
            const col = dy > m.h * 0.62 ? 0xf6f4ef : dy > m.h * 0.3 ? 0xe8e4da : 0xd9d3c5;
            g.set(m.x + dx, m.baseY + dy, m.z + dz, col, 'mineral');
          }
        }
      }
    }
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
