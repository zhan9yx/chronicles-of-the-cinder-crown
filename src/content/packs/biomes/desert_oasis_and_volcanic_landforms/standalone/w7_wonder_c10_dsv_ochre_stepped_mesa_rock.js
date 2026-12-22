/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_ochre_stepped_mesa_rock.js
 * Wave S2W7B-W06 Seat 2 standalone micro-voxel desert landform wonder:
 * `c10_dsv_ochre_stepped_mesa_rock` (Ochre Stepped Mesa Rock).
 *
 * Tags: W-DRY (Stratified flat-topped desert mesa with eroded ochre/terracotta talus ledges).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped sedimentary bands.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_ochre_stepped_mesa_rock';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 140;
const D = 148;
const CX = 78;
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
  name: '赭石阶梯方山岩',
  nameEn: 'Ochre Stepped Mesa Rock',
  category: 'desert_landform_wonder',
  subCategory: 'stepped_mesa',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'desert', 'mesa', 'ochre', 'stratified']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mesa_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 1.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ochre_mesa_clue',
      kind: 'clue',
      socket: 'sock_mesa_clue',
      at: Object.freeze([0.0, 0.85, 1.75]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#b8a48c',
  fogTintHex: '#948068',
  fogDensity: 0.005,
  keyLightHex: '#fae8c8',
  keyLightIntensity: 0.86,
  secondaryGlowHex: '#e3c396',
  particleHint: 'subtle_desert_dust',
  windStrength: 0.22,
});

function pickMesaStrata(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 18) return n < 0.5 ? 0x9c6e46 : 0x875d39;
  if (warp < 38) return n < 0.5 ? 0xb5804f : 0xa16f43;
  if (warp < 62) return n < 0.5 ? 0xc4955e : 0xb0824e;
  if (warp < 86) return n < 0.5 ? 0xa36442 : 0x8f5637;
  return n < 0.5 ? 0xc79e69 : 0xb38a56;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Domain-warped stepped desert mesa with flat caprock plateau and talus skirt
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 60;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.24;
      const effR = r + edge;
      if (effR > 0.97) continue;

      let h;
      if (effR < 0.42) {
        h = 98 + Math.round(fbm2(x * 0.08, z * 0.08, 29) * 3.5);
      } else if (effR < 0.56) {
        const t = (effR - 0.42) / 0.14;
        h = Math.round(98 - t * 28 + fbm2(x * 0.11, z * 0.11, 41) * 5);
      } else if (effR < 0.72) {
        h = 56 + Math.round(fbm2(x * 0.09, z * 0.09, 53) * 6);
      } else {
        const t = (effR - 0.72) / 0.25;
        h = Math.max(3, Math.round(48 * Math.pow(Math.max(0, 1 - t), 1.45) + fbm2(x * 0.1, z * 0.1, 67) * 5));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const sand = isTop && effR > 0.74 && fbm2(x * 0.13, z * 0.13, 83) > 0.52;
        g.set(x, y, z, sand ? 0xd4ba8a : pickMesaStrata(x, y, z), sand ? 'mineral' : 'stone');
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
