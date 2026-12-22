/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_tidal_starfish_pool.js
 * Wave S2W7B-W05 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_tidal_starfish_pool` (Tidal Starfish Pool).
 *
 * Tags: W-HYD, W-ANOM (100% dry closed-wall hollow rock pool encrusted with bright sea stars +
 * event-gated bioluminescent tide anomaly override + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped coastal basalt.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_tidal_starfish_pool';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 80;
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
  name: '潮间海星岩池',
  nameEn: 'Tidal Starfish Rock Pool',
  category: 'coastal_wonder',
  subCategory: 'tidal_starfish_pool',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'coastal', 'tidal_pool', 'starfish', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'moss', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_starfish_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.32, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.65, z: 1.1 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.32, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'starfish_pool_clue',
      kind: 'clue',
      socket: 'sock_starfish_clue',
      at: Object.freeze([-1.1, 0.65, 1.1]),
    }),
    Object.freeze({
      id: 'starfish_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tidal_starfish_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.55, 0.14, -1.45]),
      max: Object.freeze([1.55, 0.68, 1.45]),
    }),
    maxDepthM: 0.54,
    capacityL: 4680,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "starfish_pool_tide_spillway",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "tidal_starfish_basin",
    position: Object.freeze([0, 0.78, -1.4]),
    normal: Object.freeze([0, -0.3987, 0.9171]),
    thicknessM: 0.66,
    aeratedCore: true,
    flowVelocityMps: 1.18,
    causticDepthAbsorption: 0.5,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.22, -0.88]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.42, 0.2, -0.52]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.42, 0.2, -0.52]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8ba4b0',
  fogTintHex: '#5f7682',
  fogDensity: 0.0055,
  keyLightHex: '#f5efe1',
  keyLightIntensity: 0.82,
  secondaryGlowHex: '#d98f64',
  particleHint: 'light_sea_spray',
  windStrength: 0.25,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'bioluminescent_red_tide_pulse',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'nocturnal_spring_tide',
  effectSummary: 'Event-gated cyan bioluminescent tide sheen along dry rockpool ledges and starfish rims.',
  tintOverrideHex: '#4ee6e6',
  intensityScale: 1.5,
});

function pickBasalt(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (warp < 7) return n < 0.5 ? 0x3f474d : 0x4b5359;
  return n < 0.45 ? 0x5c6369 : n < 0.8 ? 0x6e7578 : 0x4c5e4e;
}

function sculptStarfish(g, cx, cy, cz, armLen, color, rot) {
  for (let a = 0; a < 5; a++) {
    const ang = rot + (a / 5) * Math.PI * 2;
    const ex = cx + Math.round(Math.cos(ang) * armLen);
    const ez = cz + Math.round(Math.sin(ang) * armLen);
    strand(g, [[cx, cy, cz], [ex, cy, ez]], color, 0.9, 'mineral');
  }
  g.set(cx, cy + 1, cz, color, 'mineral');
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow basalt rockpool with moss-rimmed tide ledges
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 11) - 0.5) * 0.22;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const rimR = 0.5;
      let h;
      let inPool = false;
      if (effR < rimR) {
        inPool = true;
        const bowl = Math.pow(effR / rimR, 2.3);
        h = Math.max(3, Math.round(3 + bowl * 4 + fbm2(x * 0.14, z * 0.14, 29) * 1.2));
      } else {
        const ledge = Math.sin(((effR - rimR) / Math.max(0.05, 0.96 - rimR)) * Math.PI);
        h = Math.max(4, Math.round(11 + ledge * 7 + fbm2(x * 0.1, z * 0.1, 43) * 4));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const mossy = !inPool && isTop && fbm2(x * 0.15, z * 0.15, 73) > 0.56;
        g.set(x, y, z, mossy ? 0x456947 : pickBasalt(x, y, z), mossy ? 'moss' : 'stone');
      }
    }
  }

  // Bright orange, coral-red, and violet sea stars clinging to the dry rockpool floor & inner rim
  const stars = [
    { x: CX - 14, y: 5, z: CZ - 8, len: 5, col: 0xe67339, rot: 0.2 },
    { x: CX + 12, y: 5, z: CZ + 6, len: 4, col: 0xd94e5a, rot: 0.8 },
    { x: CX - 4, y: 5, z: CZ + 16, len: 5, col: 0xed9a3e, rot: 1.4 },
    { x: CX + 18, y: 5, z: CZ - 12, len: 4, col: 0x9b64c7, rot: 2.1 },
    { x: CX - 20, y: 6, z: CZ + 10, len: 4, col: 0xe67339, rot: 0.5 },
    { x: CX - 38, y: 15, z: CZ - 16, len: 5, col: 0xd94e5a, rot: 1.1 },
    { x: CX + 36, y: 15, z: CZ + 14, len: 5, col: 0xed9a3e, rot: 2.5 },
  ];
  for (const st of stars) {
    sculptStarfish(g, st.x, st.y, st.z, st.len, st.col, st.rot);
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
