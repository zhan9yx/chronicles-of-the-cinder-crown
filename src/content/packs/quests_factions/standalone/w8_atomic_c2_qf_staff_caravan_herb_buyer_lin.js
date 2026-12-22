/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_staff_caravan_herb_buyer_lin.js
 * Wave 12 (S2W8D-AN07) standalone micro-voxel prop:
 * `c2_qf_staff_caravan_herb_buyer_lin` (Caravan Herb Buyer Lin apothecary sorting stall)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_qf_staff_caravan_herb_buyer_lin';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 76;
const DIM_Y = 76;
const DIM_Z = 52;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'foliage',
  'stone',
  'glaze',
  'brass',
  'fabric',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lin_herb_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.82, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'lin_herb_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.3, y: 0.34, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lin_herb_counter',
      kind: 'counter',
      socket: 'lin_herb_counter',
      at: Object.freeze([0, 0.82, 0.28]),
    }),
    Object.freeze({
      id: 'lin_herb_storage',
      kind: 'storage',
      socket: 'lin_herb_storage',
      at: Object.freeze([0.3, 0.34, 0.22]),
      accepts: Object.freeze(['herb', 'spice']),
      slots: 6,
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  name: '林掌柜药材分拣案',
  nameEn: 'Caravan Herb Buyer Lin Apothecary Sorting Stall',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['herb', 'apothecary', 'counter', 'storage', 'bamboo', 'lin']),
});

const PAL = Object.freeze({
  BAMBOO_DARK: 0x6c6530,
  BAMBOO_MID: 0x998b44,
  BAMBOO_LIGHT: 0xbcae5e,
  OAK_DARK: 0x4f3520,
  OAK_MID: 0x704d2f,
  HERB_DEEP: 0x2c5729,
  HERB_MID: 0x497d36,
  HERB_DRIED: 0x7e8a48,
  HERB_FLOWER: 0xa65f82,
  JAR_CELADON: 0x7aa396,
  JAR_AMBER: 0xb57b3c,
  JAR_LID: 0x4c4842,
  BRASS_SCOOP: 0xd9b350,
  WICKER_DARK: 0x7e5f34,
  WICKER_LIGHT: 0xb38f54,
  CLOTH_CORD: 0xc2b086,
});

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

  // 1. Timber & bamboo four-post sorting table frame grounded at y = 0..70
  const postCoords = [
    { x: 10, z: 12, h: 70 },
    { x: 65, z: 12, h: 70 },
    { x: 10, z: 38, h: 32 },
    { x: 65, z: 38, h: 32 },
  ];
  for (const p of postCoords) {
    for (let y = 0; y <= p.h; y += 1) {
      const isNode = y % 10 === 0;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const col = isNode ? PAL.BAMBOO_DARK : dx + dz > 0 ? PAL.BAMBOO_LIGHT : PAL.BAMBOO_MID;
          setV(g, p.x + dx, y, p.z + dz, col, 'timber');
        }
      }
    }
  }

  // Overhead drying rack crossbars (rear posts, y = 62 and y = 68)
  for (const ry of [62, 68]) {
    for (let x = 8; x <= 67; x += 1) {
      setV(g, x, ry, 12, PAL.BAMBOO_MID, 'timber');
      setV(g, x, ry + 1, 12, PAL.BAMBOO_LIGHT, 'timber');
      if (ry === 68) {
        setV(g, x, ry, 15, PAL.BAMBOO_DARK, 'timber');
      }
    }
  }
  // Forward diagonal support rails for drying bar
  for (let i = 0; i <= 14; i += 1) {
    setV(g, 10, 48 + i, 12 + Math.round(i * 0.2), PAL.BAMBOO_DARK, 'timber');
    setV(g, 65, 48 + i, 12 + Math.round(i * 0.2), PAL.BAMBOO_DARK, 'timber');
  }

  // 2. Slatted woven bamboo sorting tabletop (x = 7..68, z = 10..40, y = 31..33)
  for (let z = 10; z <= 40; z += 1) {
    for (let x = 7; x <= 68; x += 1) {
      const isEdge = x <= 9 || x >= 66 || z <= 12 || z >= 38;
      if (isEdge) {
        setV(g, x, 31, z, PAL.OAK_DARK, 'timber');
        setV(g, x, 32, z, PAL.OAK_MID, 'timber');
      } else {
        const weave = ((x >> 1) + (z >> 1)) % 2 === 0;
        setV(g, x, 32, z, weave ? PAL.BAMBOO_LIGHT : PAL.BAMBOO_MID, 'timber');
        if (x % 6 === 0) setV(g, x, 31, z, PAL.OAK_DARK, 'timber');
      }
    }
  }

  // Lower shelf supporting wicker specimen baskets (y = 8..9)
  for (let z = 13; z <= 37; z += 1) {
    for (let x = 11; x <= 64; x += 1) {
      if (z % 2 === 0 || x <= 14 || x >= 61) {
        setV(g, x, 8, z, PAL.BAMBOO_DARK, 'timber');
      }
    }
  }

  // 3. Hanging dried herb bundles tied to overhead bamboo rack
  const bundles = [18, 28, 38, 48, 57];
  for (let i = 0; i < bundles.length; i += 1) {
    const bx = bundles[i];
    const len = 10 + (i % 3) * 3;
    const herbCol = i % 3 === 0 ? PAL.HERB_DEEP : i % 3 === 1 ? PAL.HERB_DRIED : PAL.HERB_MID;
    for (let y = 61; y >= 61 - len; y -= 1) {
      if (y >= 59) {
        setV(g, bx, y, 13, PAL.CLOTH_CORD, 'fabric');
      } else {
        const spread = y < 55 ? 2 : 1;
        for (let dx = -spread; dx <= spread; dx += 1) {
          const isBlossom = i % 2 === 0 && y === 61 - len && Math.abs(dx) === 1;
          setV(g, bx + dx, y, 13 + (dx % 2), isBlossom ? PAL.HERB_FLOWER : herbCol, 'foliage');
        }
      }
    }
  }

  // 4. Lidded stoneware spice jars lined along rear tabletop (y = 33..42)
  const jars = [
    { x: 16, col: PAL.JAR_CELADON, h: 9 },
    { x: 25, col: PAL.JAR_AMBER, h: 7 },
    { x: 34, col: PAL.JAR_CELADON, h: 8 },
    { x: 43, col: PAL.JAR_AMBER, h: 10 },
  ];
  for (const j of jars) {
    for (let y = 33; y <= 33 + j.h; y += 1) {
      const r = y === 33 + j.h ? 2.1 : y === 33 + j.h - 1 ? 1.8 : 3.0;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            const isLid = y >= 33 + j.h - 1;
            setV(g, j.x + dx, y, 18 + dz, isLid ? PAL.JAR_LID : j.col, isLid ? 'stone' : 'glaze');
          }
        }
      }
    }
  }

  // 5. Brass apothecary scoop resting on front tabletop
  for (let x = 22; x <= 34; x += 1) {
    setV(g, x, 33, 30, PAL.BRASS_SCOOP, 'brass');
    if (x >= 28) {
      setV(g, x, 33, 29, PAL.BRASS_SCOOP, 'brass');
      setV(g, x, 33, 31, PAL.BRASS_SCOOP, 'brass');
      setV(g, x, 34, 29, PAL.BRASS_SCOOP, 'brass');
      setV(g, x, 34, 31, PAL.BRASS_SCOOP, 'brass');
    }
  }

  // Fresh green herb pile on sorting tabletop right side
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.hypot(dx / 5, dz / 4) <= 1.0) {
        setV(g, 54 + dx, 33, 27 + dz, (dx + dz) % 2 === 0 ? PAL.HERB_MID : PAL.HERB_DEEP, 'foliage');
        if (Math.hypot(dx / 3, dz / 2.5) <= 1.0) {
          setV(g, 54 + dx, 34, 27 + dz, PAL.HERB_DRIED, 'foliage');
        }
      }
    }
  }

  // 6. Wicker specimen baskets on lower shelf (y = 9..17)
  for (const bx of [22, 42, 56]) {
    for (let y = 9; y <= 17; y += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > 6.2) continue;
          if (y >= 11 && d < 4.7) {
            if (y <= 14) setV(g, bx + dx, y, 26 + dz, (dx + y) % 2 === 0 ? PAL.HERB_MID : PAL.HERB_DRIED, 'foliage');
            continue;
          }
          setV(g, bx + dx, y, 26 + dz, (y + Math.round(dx)) % 2 === 0 ? PAL.WICKER_LIGHT : PAL.WICKER_DARK, 'timber');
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
  ENTRY_ID,
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
