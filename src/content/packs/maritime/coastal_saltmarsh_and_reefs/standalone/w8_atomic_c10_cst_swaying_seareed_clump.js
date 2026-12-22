/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w8_atomic_c10_cst_swaying_seareed_clump.js
 * Wave S2W8D-AN05 standalone mastercraft prop:
 * `c10_cst_swaying_seareed_clump` (海芦苇草丛)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_cst_swaying_seareed_clump';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 60;
const DIM_Y = 82;
const DIM_Z = 56;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'sand',
  'stone',
  'foliage',
  'thatch',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'seareed_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.68, z: 0.12 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'seareed_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.28, z: 0.26 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seareed_resource',
      kind: 'resource',
      socket: 'seareed_resource',
      at: Object.freeze([0.14, 0.68, 0.12]),
    }),
    Object.freeze({
      id: 'seareed_clue',
      kind: 'clue',
      socket: 'seareed_clue',
      at: Object.freeze([-0.1, 0.28, 0.26]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海芦苇草丛',
  nameEn: 'Swaying Coastal Sea-Reed Clump',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['coastal', 'saltmarsh', 'seareed', 'cattail', 'resource', 'clue']),
});

const PAL = Object.freeze({
  SILT_DARK: 0x302922,
  SILT_MID: 0x453b31,
  SAND_DAMP: 0x8a7d65,
  PEBBLE_MID: 0x625f58,
  REED_BASE: 0x4c5d32,
  REED_MID: 0x6a7e40,
  REED_LIGHT: 0x8ea155,
  PLUME_TAN: 0xcab585,
  PLUME_LIGHT: 0xe2d2aa,
  CATTAIL_BROWN: 0x5c3820,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 28;
  const cz = 28;

  // 1. Dark estuarine silt & damp sand mound grounded at y = 0..8
  for (let y = 0; y <= 8; y += 1) {
    const rx = 20 - y * 1.5;
    const rz = 18 - y * 1.4;
    for (let z = 6; z <= 50; z += 1) {
      for (let x = 6; x <= 52; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const wobble = Math.sin(Math.atan2(z - cz, x - cx) * 5) * 0.1;
        if (d > 1.0 + wobble) continue;
        const n = hash3(x, y, z);
        let col = n > 0.5 ? PAL.SILT_MID : PAL.SILT_DARK;
        let mat = 'soil';
        if (d > 0.78 && y <= 3) {
          col = PAL.SAND_DAMP;
          mat = 'sand';
        } else if (n > 0.9 && y >= 4) {
          col = PAL.PEBBLE_MID;
          mat = 'stone';
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Tall wind-bent coastal sea-reed stalks with feathery plumes and cattail heads
  const stalkCount = 19;
  for (let i = 0; i < stalkCount; i += 1) {
    const a = (i / stalkCount) * Math.PI * 2 + hash3(i, 3, 7) * 0.4;
    const r0 = 2 + hash3(i, 11, 2) * 10.5;
    const x0 = cx + Math.cos(a) * r0;
    const z0 = cz + Math.sin(a) * r0;
    const h = 38 + Math.round(hash3(i, 5, 19) * 34);
    const windLeanX = 6 + hash3(i, 17, 1) * 9;
    const windLeanZ = (hash3(i, 23, 4) - 0.5) * 8;
    const hasCattail = i % 3 === 0;
    const hasPlume = !hasCattail && i % 2 === 0;

    for (let s = 0; s <= h; s += 1) {
      const t = s / h;
      const sx = x0 + t * t * windLeanX;
      const sy = 5 + s;
      const sz = z0 + t * t * windLeanZ;
      const col = t < 0.25 ? PAL.REED_BASE : t < 0.65 ? PAL.REED_MID : PAL.REED_LIGHT;
      setV(g, sx, sy, sz, col, 'foliage');
      if (t < 0.4) {
        setV(g, sx + 0.6, sy, sz, PAL.REED_BASE, 'foliage');
      }

      // Narrow arching leaf blades springing mid-stalk
      if (s === Math.round(h * 0.35) || s === Math.round(h * 0.58)) {
        const la = a + (s % 2 === 0 ? 1.1 : -1.1);
        for (let b = 1; b <= 9; b += 1) {
          const bx = sx + Math.cos(la) * b + b * 0.35;
          const bz = sz + Math.sin(la) * b;
          const by = sy + Math.sin((b / 9) * Math.PI) * 3.5 - b * 0.25;
          setV(g, bx, by, bz, b > 6 ? PAL.REED_LIGHT : PAL.REED_MID, 'foliage');
        }
      }

      // Cattail head near top
      if (hasCattail && s >= h - 10 && s <= h - 3) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (Math.hypot(dx, dz) <= 1.1) setV(g, sx + dx, sy, sz + dz, PAL.CATTAIL_BROWN, 'thatch');
          }
        }
      }

      // Feathery tan reed plume
      if (hasPlume && s >= h - 11) {
        const pt = (s - (h - 11)) / 11;
        const spread = Math.sin(pt * Math.PI) * 2.2 + 0.5;
        for (let b = -Math.ceil(spread); b <= Math.ceil(spread); b += 1) {
          const pCol = pt > 0.5 ? PAL.PLUME_LIGHT : PAL.PLUME_TAN;
          setV(g, sx + b * 0.8 + 0.5, sy, sz + (b % 2) * 0.7, pCol, 'thatch');
        }
      }
    }
  }

  return g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid();
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  return {
    assetId: entryId,
    entryId,
    spec,
    buffers: mesh.buffers,
    bounds: mesh.bounds,
    stats: {
      vertexCount: s.vertexCount ?? 0,
      triangleCount: s.triangleCount ?? 0,
      quadCount: s.quadCount ?? 0,
      drawCalls: s.drawCalls ?? mesh.buffers.length,
      solidVoxels: s.solidVoxels ?? 0,
      distinctColorCount: s.distinctColorCount ?? 0,
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      hasBakedAO: Boolean(s.hasBakedAO ?? true),
    },
    interactionSockets,
    atomicSpec,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
    },
  };
}

export function build(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export default Object.freeze({
  entryId,
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
