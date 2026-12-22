/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/standalone/w8_atomic_c7_apex_part_ashplume_firebird.js
 * Wave S2W8D-AN03 standalone mastercraft relic:
 * `c7_apex_part_ashplume_firebird` (火鸟余烬羽)
 * Tag: A-LIGHT-PORT
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c7_apex_part_ashplume_firebird';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.02;
const DIM_X = 64;
const DIM_Y = 76;
const DIM_Z = 48;

const MATERIAL_KEYS = Object.freeze([
  'feather',
  'stone',
  'emissive_rune',
  'timber',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'ashplume_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.72, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.62 }) }),
  }),
  Object.freeze({
    id: 'ashplume_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 1.24, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.62 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ashplume_resource',
      kind: 'resource',
      socket: 'ashplume_resource',
      at: Object.freeze([0.14, 0.72, 0.08]),
    }),
    Object.freeze({
      id: 'ashplume_light',
      kind: 'light',
      socket: 'ashplume_light',
      at: Object.freeze([-0.05, 1.24, 0.06]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '火鸟余烬羽',
  nameEn: 'Ashplume Firebird Tail-Plume Trophy',
  category: 'relic',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['monster', 'apex', 'firebird', 'plume', 'trophy', 'A-LIGHT-PORT']),
});

const PAL = Object.freeze({
  BASALT_DARK: 0x2b2827,
  BASALT_MID: 0x423e3c,
  BASALT_LIGHT: 0x5d5753,
  RACHIS_CHAR: 0x241c18,
  RACHIS_BRONZE: 0x593a24,
  BRASS_CLASP: 0xc99f3c,
  FEATHER_CRIMSON: 0x9b221a,
  FEATHER_SCARLET: 0xd13f1f,
  FEATHER_ORANGE: 0xf07a1e,
  FEATHER_GOLD: 0xfac13e,
  CINDER_CORE: 0xfff09e,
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

  const cx = 32;
  const cz = 24;

  // 1. Rugged basalt rock cradle plinth grounded at y = 0..16
  for (let y = 0; y <= 16; y += 1) {
    const r = 17.5 - y * 0.58;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ridge = Math.sin(Math.atan2(dz, dx) * 4) * 1.8;
        if (d > r + ridge) continue;
        // Saddle cradle depression at top center to hold the quill shaft
        if (y >= 12 && Math.hypot(dx, dz) <= 4.2) continue;
        const n = hash3(cx + dx, y, cz + dz);
        setV(g, cx + dx, y, cz + dz, n > 0.7 ? PAL.BASALT_LIGHT : n > 0.3 ? PAL.BASALT_MID : PAL.BASALT_DARK, 'stone');
      }
    }
  }

  // Brass mounting clasp anchoring the quill base
  for (let y = 11; y <= 16; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 2.1 && d <= 3.3) setV(g, cx + dx, y, cz + dz, PAL.BRASS_CLASP, 'brass');
      }
    }
  }

  // 2. Three curved phoenix tail-plume feathers (tall central hero + 2 flanking swept plumes)
  const plumes = [
    { scale: 1.0, yaw: 0, archX: 11, archZ: 4, baseH: 56, width: 10.5 },
    { scale: 0.78, yaw: -0.45, archX: -12, archZ: -3, baseH: 43, width: 7.5 },
    { scale: 0.72, yaw: 0.42, archX: 16, archZ: -5, baseH: 39, width: 7.0 },
  ];

  for (const pl of plumes) {
    const steps = 64;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const sx = cx + Math.sin(t * Math.PI * 0.92) * pl.archX;
      const sy = 12 + t * pl.baseH;
      const sz = cz + Math.sin(t * Math.PI * 1.1) * pl.archZ;

      // Charred central rachis quill shaft
      const qCol = t < 0.3 ? PAL.RACHIS_CHAR : PAL.RACHIS_BRONZE;
      setV(g, sx, sy, sz, qCol, 'timber');
      setV(g, sx + 0.6, sy, sz, qCol, 'timber');
      if (t < 0.45) setV(g, sx, sy + 0.6, sz, PAL.RACHIS_CHAR, 'timber');

      // Layered crimson-gold feather barbs radiating from rachis
      if (t >= 0.14) {
        const ft = (t - 0.14) / 0.86;
        const barbSpan = Math.sin(ft * Math.PI) * pl.width + (ft > 0.82 ? 1.8 : 0.6);
        const dirX = Math.cos(pl.yaw);
        const dirZ = Math.sin(pl.yaw);
        for (let b = 1; b <= Math.ceil(barbSpan); b += 1) {
          const bf = b / Math.max(1, barbSpan);
          const droop = b * 0.42;
          const bx1 = sx + dirX * b;
          const bz1 = sz + dirZ * b;
          const bx2 = sx - dirX * b;
          const bz2 = sz - dirZ * b;
          const by = sy - droop;

          const isTipGlow = (ft > 0.85 && bf > 0.35) || (bf > 0.82 && ft > 0.55);
          let col = PAL.FEATHER_CRIMSON;
          let mat = 'feather';
          if (isTipGlow) {
            col = ft > 0.92 ? PAL.CINDER_CORE : PAL.FEATHER_GOLD;
            mat = 'emissive_rune';
          } else if (bf > 0.68) {
            col = PAL.FEATHER_ORANGE;
          } else if (bf > 0.38) {
            col = PAL.FEATHER_SCARLET;
          }
          setV(g, bx1, by, bz1, col, mat);
          setV(g, bx2, by, bz2, col, mat);
          if (b <= 3) {
            setV(g, bx1, by + 0.6, bz1, col, mat);
            setV(g, bx2, by + 0.6, bz2, col, mat);
          }
        }
      }

      // Luminous phoenix eye-spot near upper hero plume crown
      if (pl.scale === 1.0 && t > 0.72 && t < 0.88) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dx / 2.2, dz / 1.2) <= 1.0) {
              const isCenter = dx === 0 && dz === 0;
              setV(g, sx + dx, sy, sz + dz + 1, isCenter ? PAL.CINDER_CORE : PAL.FEATHER_GOLD, 'emissive_rune');
            }
          }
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
