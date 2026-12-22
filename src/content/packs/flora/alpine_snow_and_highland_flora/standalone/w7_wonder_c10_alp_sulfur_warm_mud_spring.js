/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_sulfur_warm_mud_spring.js
 * Wave S2W7B-W03 Seat 2 standalone micro-voxel alpine wonder:
 * `c10_alp_sulfur_warm_mud_spring` (Sulfur Warm Mud Spring).
 *
 * Tags: W-HYD, W-ANOM (100% dry closed-wall hollow sulfur-rimmed thermal mud spring basin +
 * event-gated steam/vent anomaly override + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped sinter strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_sulfur_warm_mud_spring';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 92;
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
  name: '硫磺暖泥温泉坑',
  nameEn: 'Alpine Sulfur Warm Mud Spring',
  category: 'alpine_wonder',
  subCategory: 'thermal_mud_spring',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'alpine', 'sulfur', 'thermal', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'snow', 'ashlar', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sulfur_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.15, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.85, z: 1.15 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.35, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.45 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 1.55 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.65 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sulfur_spring_clue',
      kind: 'clue',
      socket: 'sock_sulfur_clue',
      at: Object.freeze([-1.45, 0.85, 1.15]),
    }),
    Object.freeze({
      id: 'sulfur_spring_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.55, 1.55]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sulfur_warm_mud_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.65, 0.18, -1.55]),
      max: Object.freeze([1.65, 0.85, 1.55]),
    }),
    maxDepthM: 0.67,
    capacityL: 6150,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sulfur_fumarole_upwelling",
    kind: "spring",
    fluidKind: "slurry",
    targetContainerId: "sulfur_warm_mud_basin",
    position: Object.freeze([-0.35, 0.32, -0.4]),
    normal: Object.freeze([0, 0.96, 0.28]),
    thicknessM: 0.76,
    aeratedCore: true,
    flowVelocityMps: 0.95,
    causticDepthAbsorption: 0.62,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.35, 0.25, -0.4]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.28, 0.24, 0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.15, 0.24, 0.45]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8d999e',
  fogTintHex: '#596369',
  fogDensity: 0.0085,
  keyLightHex: '#e6dec5',
  keyLightIntensity: 0.76,
  secondaryGlowHex: '#d4be6a',
  particleHint: 'wispy_thermal_steam',
  windStrength: 0.18,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'sulfur_vent_geyser_surge',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'geothermal_pressure_spike',
  effectSummary: 'Event-gated pressurized sulfur steam plume and warm mineral crust incandescence.',
  tintOverrideHex: '#f0cf5e',
  intensityScale: 1.5,
});

function pickSinterColor(x, y, z, rimDist) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (rimDist < 0.18 && warp > 8) {
    return n < 0.45 ? 0xd4be55 : n < 0.8 ? 0xbda746 : 0xe3d17b;
  }
  if (warp < 7) return n < 0.5 ? 0x57524c : 0x635d55;
  if (warp < 14) return n < 0.45 ? 0x7a7368 : n < 0.8 ? 0x8a8274 : 0x696259;
  return n < 0.5 ? 0xa39884 : 0xb5aa93;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Closed-wall dry volcanic-sinter alpine thermal basin (ZERO baked water voxels)
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.22;
      const effR = r + edgeNoise;
      if (effR > 0.96) continue;

      const rimR = 0.56;
      const rimDist = Math.abs(effR - rimR);
      let h;
      let isBasinFloor = false;

      if (effR < rimR - 0.08) {
        // Hollow dry bowl floor
        isBasinFloor = true;
        const inner = effR / (rimR - 0.08);
        h = Math.max(3, Math.round(3 + inner * inner * 5 + fbm2(x * 0.14, z * 0.14, 29) * 1.5));
      } else if (effR < rimR + 0.14) {
        // Raised sulfur-crusted sinter collar wall
        const mound = Math.cos(((effR - rimR) / 0.14) * Math.PI * 0.5);
        h = Math.round(13 + Math.max(0, mound) * 7 + fbm2(x * 0.1, z * 0.1, 47) * 4);
      } else {
        // Sloping basalt apron with alpine snow pockets
        const outT = (effR - (rimR + 0.14)) / Math.max(0.05, 0.96 - (rimR + 0.14));
        const slope = Math.pow(Math.max(0, 1 - outT), 1.4) * 13;
        h = Math.max(3, Math.round(3 + slope + fbm2(x * 0.08, z * 0.08, 67) * 4));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        let col;
        let mat = 'stone';
        if (isBasinFloor && isTop) {
          const n = hash2i(x, z, 83);
          col = n < 0.5 ? 0x61594e : n < 0.85 ? 0x706658 : 0x4f483e;
          mat = 'mineral';
        } else if (isTop && effR > 0.72 && fbm2(x * 0.12, z * 0.12, 97) > 0.56) {
          col = 0xdce6ed;
          mat = 'snow';
        } else {
          col = pickSinterColor(x, y, z, rimDist);
          if (rimDist < 0.18 && y > 8) mat = 'mineral';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Weathered basalt boulder outcrop & mineral fumarole vent chimney at NW rim
  const boulders = [
    { x: CX - 34, z: CZ - 26, rx: 14, ry: 22, rz: 13 },
    { x: CX - 22, z: CZ - 34, rx: 10, ry: 16, rz: 10 },
    { x: CX + 34, z: CZ - 24, rx: 11, ry: 14, rz: 11 },
  ];
  for (const b of boulders) {
    for (let dx = -b.rx; dx <= b.rx; dx++) {
      for (let dz = -b.rz; dz <= b.rz; dz++) {
        for (let dy = 0; dy <= b.ry; dy++) {
          const d = Math.hypot(dx / b.rx, dy / b.ry, dz / b.rz);
          if (d + (fbm2((b.x + dx) * 0.14, (b.z + dz) * 0.14, 131) - 0.5) * 0.25 > 1.0) continue;
          const n = hash3i(b.x + dx, 12 + dy, b.z + dz, 149);
          const isSnow = dy > b.ry * 0.76 && n > 0.42;
          const isSulfur = dy < b.ry * 0.42 && n > 0.68;
          const col = isSnow ? 0xdde7ee : isSulfur ? 0xcab452 : (n < 0.5 ? 0x5c5750 : 0x706960);
          g.set(b.x + dx, 11 + dy, b.z + dz, col, isSnow ? 'snow' : (isSulfur ? 'mineral' : 'stone'));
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
