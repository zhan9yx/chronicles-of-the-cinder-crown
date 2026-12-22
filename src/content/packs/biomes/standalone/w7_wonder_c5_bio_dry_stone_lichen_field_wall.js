/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c5_bio_dry_stone_lichen_field_wall.js
 * Wave S2W7B-W01 Seat 2 standalone micro-voxel biome wonder:
 * `c5_bio_dry_stone_lichen_field_wall` (Dry-Stone Lichen Field Wall).
 *
 * Tags: W-DRY (rural transition dry-laid limestone pasture wall with wooden stile & mossy breach).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped courses.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_dry_stone_lichen_field_wall';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 64;
const D = 76;
const CX = 80;
const CZ = 38;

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
    valueNoise2(x * 2.09 + 7.1, z * 2.09 - 5.4, seed + 29) * 0.29 +
    valueNoise2(x * 4.17 - 4.3, z * 4.17 + 9.8, seed + 61) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '青苔地衣干砌田界石墙',
  nameEn: 'Dry-Stone Lichen Field Wall',
  category: 'biome_wonder',
  subCategory: 'rural_transition_wall',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'biome', 'rural', 'dry_stone_wall', 'lichen']),
  semanticMaterials: Object.freeze(['stone', 'ashlar', 'moss', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_field_wall_stile',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.2, z: 1.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.7, z: 0.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.2, z: 1.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'field_wall_stile_clue',
      kind: 'clue',
      socket: 'sock_field_wall_stile',
      at: Object.freeze([0.4, 0.7, 0.35]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.006,
  mistLayerHeightM: 0.35,
  sprayIntensity: 0,
  windDriftMps: 2.0,
});

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(W, H, D, VOXEL_SIZE);

  // Legal paint() presets only: ashlar, plaster, thatch, timber
  const soilDark = paint('ashlar', 0x524536);
  const meadowTurf = paint('thatch', 0x4f7539);
  const turfDry = paint('thatch', 0x7b8744);
  const fieldStoneDark = paint('ashlar', 0x61635e);
  const fieldStoneMid = paint('ashlar', 0x7f827a);
  const fieldStoneLight = paint('ashlar', 0x9b9e94);
  const lichenSage = paint('plaster', 0x93a172);
  const lichenGold = paint('plaster', 0xc9be63);
  const oakStile = paint('timber', 0x6d4e34);

  // 1. Grounded gently undulating pasture earth berm (y = 0..10)
  for (let z = 6; z <= 70; z += 1) {
    for (let x = 6; x <= 154; x += 1) {
      const nx = (x - CX) / 72;
      const nz = (z - CZ) / 30;
      const n = fbm2(x * 0.07, z * 0.07, 41);
      if (Math.hypot(nx, nz) > 0.96 + 0.1 * n) continue;

      const ridge = Math.exp(-Math.pow((z - (CZ + 4 * Math.sin(x * 0.045))) / 16, 2));
      const topH = Math.max(2, Math.round(3 + 6 * ridge + 2.4 * fbm2(x * 0.09, z * 0.09, 67)));
      for (let y = 0; y <= topH; y += 1) {
        const h3 = hash3i(x, y, z, 83);
        const col = y === topH ? (h3 > 0.65 ? turfDry : meadowTurf) : soilDark;
        g.set(x, y, z, col, y === topH ? 'moss' : 'stone');
      }
    }
  }

  // 2. Curved dry-laid limestone pasture wall with battered taper & authentic gap breach
  for (let x = 14; x <= 146; x += 1) {
    const curveZ = CZ + 4 * Math.sin(x * 0.045);
    const breachDist = Math.abs(x - 88);
    const endTaper = Math.min(1, Math.min((x - 14) / 10, (146 - x) / 10));
    let wallH = Math.round(28 * endTaper + 3.2 * fbm2(x * 0.11, curveZ * 0.11, 107));
    if (breachDist < 10) {
      wallH = Math.max(5, Math.round(wallH * (breachDist / 10) * 0.65));
    }

    for (let y = 6; y <= 6 + wallH; y += 1) {
      const t = (y - 6) / Math.max(1, wallH);
      const halfThick = Math.max(3, Math.round(9 * (1 - t * 0.42)));
      for (let dz = -halfThick; dz <= halfThick; dz += 1) {
        const gz = Math.round(curveZ + dz);
        const warpY = y + 2.4 * fbm2(x * 0.09, gz * 0.09, 137);
        const h3 = hash3i(x, y, gz, 193);
        const nLichen = fbm2(x * 0.16, gz * 0.16 + warpY * 0.12, 241);

        let col = fieldStoneMid;
        let mat = 'ashlar';
        if (y >= 5 + wallH && breachDist >= 10) {
          col = nLichen > 0.62 ? lichenGold : (nLichen > 0.44 ? lichenSage : fieldStoneLight);
          mat = nLichen > 0.44 ? 'moss' : 'stone';
        } else if (nLichen > 0.69) {
          col = h3 > 0.5 ? lichenSage : lichenGold;
          mat = 'moss';
        } else if (warpY > 22) {
          col = h3 > 0.45 ? fieldStoneLight : fieldStoneMid;
        } else if (warpY < 13) {
          col = h3 > 0.4 ? fieldStoneDark : fieldStoneMid;
        } else {
          col = h3 > 0.66 ? fieldStoneLight : (h3 > 0.25 ? fieldStoneMid : fieldStoneDark);
        }
        g.set(x, y, gz, col, mat);
      }
    }
  }

  // 3. Tumbled cobbles spilled around the breach gap (x = 78..98)
  for (let i = 0; i < 14; i += 1) {
    const rx = 77 + Math.round(hash2i(i, 1, 307) * 22);
    const rz = 30 + Math.round(hash2i(i, 2, 307) * 18);
    const rad = 2 + Math.round(hash2i(i, 3, 307) * 2);
    g.ellipsoid(rx, 8, rz, rad, Math.max(1, rad - 1), rad, i > 8 ? lichenSage : fieldStoneMid, 'stone');
  }

  // 4. Rural wooden pasture stile bridging the dry-stone breach
  strand(g, [[81, 6, 40], [81, 24, 40]], oakStile, 1.1, 'timber');
  strand(g, [[95, 6, 39], [95, 24, 39]], oakStile, 1.1, 'timber');
  strand(g, [[81, 14, 40], [95, 14, 39]], oakStile, 0.9, 'timber');
  strand(g, [[81, 21, 40], [95, 21, 39]], oakStile, 0.9, 'timber');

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

export default build;
