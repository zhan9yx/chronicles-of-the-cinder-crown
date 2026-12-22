/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s4_mycelium_spore_bridge_fen.js
 * Wave S2W7B-W02 Seat 2 standalone micro-voxel subterranean wonder:
 * `c1_sub_s4_mycelium_spore_bridge_fen` (Mycelium Spore Bridge Fen).
 *
 * Tags: W-HYD (100% dry hollow fen channel under arched mycelium root bridge + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped peat strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s4_mycelium_spore_bridge_fen';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 104;
const D = 148;
const CX = 80;
const CZ = 74;

const r4 = (n) => Number(n.toFixed(4));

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
  name: '菌丝孢桥地底沼泽',
  nameEn: 'Mycelium Spore Bridge Fen',
  category: 'subterranean_wonder',
  subCategory: 'stratum_4_hydro_fen',
  stratumIndex: 4,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'subterranean', 'stratum_4', 'mycelium', 'bridge', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'timber', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bridge_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.9, z: 0.0 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 1.75, z: 0.0 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.9, z: 0.0 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.3, z: 1.45 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.35, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mycelium_bridge_clue',
      kind: 'clue',
      socket: 'sock_bridge_clue',
      at: Object.freeze([-0.95, 1.75, 0.0]),
    }),
    Object.freeze({
      id: 'fen_channel_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.15, 0.3, 1.45]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'mycelium_fen_channel',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.15, 0.15, -2.65]),
      max: Object.freeze([1.15, 0.72, 2.65]),
    }),
    maxDepthM: 0.57,
    capacityL: 6900,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "mycelium_fen_seep_spillway",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "mycelium_fen_channel",
    position: Object.freeze([0, 0.92, -2.55]),
    normal: Object.freeze([0, -0.3522, 0.9359]),
    thicknessM: 0.84,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.25, -1.95]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.32, 0.24, -1.6]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.34, 0.24, -1.55]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#334d44',
  fogTintHex: '#1b2b27',
  fogDensity: 0.009,
  keyLightHex: '#7be0c3',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#a389e0',
  particleHint: 'subtle_fen_mist',
  windStrength: 0.1,
});

function pickPeatColor(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 23);
  const n = hash3i(x, y, z, 41);
  if (warp < 5) return n < 0.5 ? 0x2f2a27 : 0x3b332e;
  if (warp < 11) return n < 0.45 ? 0x453b34 : n < 0.8 ? 0x52453b : 0x3f4739;
  return n < 0.5 ? 0x3f5b41 : n < 0.82 ? 0x334d36 : 0x506e4d;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);
  const groundH = new Int16Array(W * D);

  // 100% dry closed-wall hollow fen channel running along Z between west/east peat banks
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 73;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 13) - 0.5) * 0.2;
      if (r + edgeNoise > 0.97) continue;

      const meander = Math.sin((z - CZ) * 0.045) * 5 + (fbm2(x * 0.06, z * 0.06, 37) - 0.5) * 6;
      const chanDist = Math.abs(x - (CX + meander));
      const chanHalfW = 20 + (fbm2(z * 0.08, x * 0.03, 59) - 0.5) * 6;

      // Closed end-lip berms at north/south ends so channel shell is strictly closed
      const endLip = Math.abs(z - CZ) > 51;
      const insideChannel = !endLip && chanDist < chanHalfW;

      let h;
      if (insideChannel) {
        const bowl = Math.pow(chanDist / chanHalfW, 2.2);
        h = Math.round(3 + bowl * 9);
      } else {
        const bankRise = endLip ? 11 : Math.min(18, Math.max(0, (chanDist - chanHalfW) * 0.65) + 12);
        const micro = fbm2(x * 0.09, z * 0.09, 73) * 5;
        const rimFalloff = Math.max(0.32, 1 - Math.pow(Math.min(1, r / 0.97), 3.0));
        h = Math.max(4, Math.round((bankRise + micro) * rimFalloff));
      }

      groundH[x * D + z] = h;
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const col = insideChannel && isTop
          ? (hash2i(x, z, 83) < 0.55 ? 0x3b3630 : 0x4b443b)
          : pickPeatColor(x, y, z);
        g.set(x, y, z, col, isTop && !insideChannel ? 'moss' : 'stone');
      }
    }
  }

  // Arched mycelium root bridge spanning east-west across the dry fen channel
  const spanX0 = CX - 42;
  const spanX1 = CX + 42;
  for (let x = spanX0; x <= spanX1; x++) {
    const t = (x - spanX0) / (spanX1 - spanX0);
    const arch = Math.sin(t * Math.PI);
    const deckY = Math.round(16 + arch * 18);
    const halfWidth = Math.round(10 - arch * 2.5);

    for (let dz = -halfWidth; dz <= halfWidth; dz++) {
      const z = CZ + dz;
      const sideFactor = Math.abs(dz) / Math.max(1, halfWidth);
      const thick = Math.max(2, Math.round(5 - sideFactor * 2.2));
      for (let dy = 0; dy < thick; dy++) {
        const n = hash3i(x, deckY - dy, z, 113);
        const col = dy === 0
          ? (n < 0.5 ? 0xa39782 : 0x8f8470)
          : (n < 0.5 ? 0x73695b : 0x5c5347);
        g.set(x, deckY - dy, z, col, dy === 0 ? 'timber' : 'mineral');
      }
      // Bioluminescent mycelium edge runners along bridge flanks
      if (Math.abs(dz) === halfWidth) {
        const edgeY = deckY + (hash2i(x, z, 131) > 0.65 ? 2 : 1);
        const glow = hash2i(x, z, 139) > 0.55;
        g.set(x, edgeY, z, glow ? 0x62e6c8 : 0x457d69, glow ? 'emissive_rune' : 'moss');
      }
    }

    // Thick tangled root ribs dropping under the arch into dry peat banks
    if (t < 0.25 || t > 0.75) {
      const anchorZ0 = CZ - halfWidth - 2;
      const anchorZ1 = CZ + halfWidth + 2;
      strand(g, [[x, deckY - 3, anchorZ0], [x, Math.max(4, groundH[x * D + anchorZ0] - 1), anchorZ0]], 0x6e6253, 1, 'timber');
      strand(g, [[x, deckY - 3, anchorZ1], [x, Math.max(4, groundH[x * D + anchorZ1] - 1), anchorZ1]], 0x6e6253, 1, 'timber');
    }
  }

  // Twin anchor bracket-mushroom clusters at bridge abutments
  const clusters = [
    { x: CX - 42, z: CZ - 12, h: 38, sr: 4, cr: 15, violet: false },
    { x: CX + 40, z: CZ + 14, h: 34, sr: 3.5, cr: 13, violet: true },
    { x: CX + 38, z: CZ - 18, h: 28, sr: 3, cr: 11, violet: false },
    { x: CX - 36, z: CZ + 20, h: 26, sr: 2.8, cr: 10, violet: true },
  ];
  for (const c of clusters) {
    const by = Math.max(5, groundH[c.x * D + c.z] - 2);
    for (let y = by; y <= by + c.h; y++) {
      const ir = Math.ceil(c.sr);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dz = -ir; dz <= ir; dz++) {
          if (dx * dx + dz * dz <= c.sr * c.sr) {
            g.set(c.x + dx, y, c.z + dz, 0xb2a792, 'timber');
          }
        }
      }
    }
    const capY = by + c.h;
    const ir = Math.ceil(c.cr + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > c.cr) continue;
        const dome = Math.max(1, Math.round(5 * (1 - (d / c.cr) * (d / c.cr))));
        g.set(c.x + dx, capY, c.z + dz, c.violet ? 0x9b72f2 : 0x4ee6c8, 'emissive_rune');
        for (let dy = 1; dy <= dome; dy++) {
          g.set(c.x + dx, capY + dy, c.z + dz, c.violet ? 0x52377d : 0x2a7066, 'moss');
        }
      }
    }
  }

  // Hanging spore tendrils beneath bridge span
  for (let i = 0; i < 12; i++) {
    const sx = CX - 24 + Math.round(i * 4.2 + (hash2i(i, 3, 199) - 0.5) * 2);
    const sz = CZ + Math.round((hash2i(i, 5, 211) - 0.5) * 14);
    const t = (sx - spanX0) / (spanX1 - spanX0);
    const topY = Math.round(16 + Math.sin(t * Math.PI) * 18) - 4;
    const drop = 6 + Math.round(hash2i(i, 7, 223) * 11);
    strand(g, [[sx, topY, sz], [sx, Math.max(7, topY - drop), sz]], 0x3b7a6d, 0, 'moss');
    g.set(sx, Math.max(7, topY - drop), sz, 0x8ef5e2, 'emissive_rune');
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
  handle.groundOffsetY = r4(0);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  return buildGeometry(id, ctx);
}

export default build;
