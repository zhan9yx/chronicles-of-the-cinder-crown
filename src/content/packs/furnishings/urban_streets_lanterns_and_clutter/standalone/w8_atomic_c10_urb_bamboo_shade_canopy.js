/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_bamboo_shade_canopy.js
 * Wave S2W8D-AN01 standalone mastercraft furnishing:
 * `c10_urb_bamboo_shade_canopy` (竹篾凉棚架)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_urb_bamboo_shade_canopy';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.032;
const DIM_X = 96;
const DIM_Y = 76;
const DIM_Z = 80;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'stone',
  'fabric',
  'foliage',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'canopy_shade_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.42, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.15 }) }),
  }),
  Object.freeze({
    id: 'canopy_crate_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.18 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0.22, z: 0.35 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.18 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'canopy_shade_rest',
      kind: 'rest',
      socket: 'canopy_shade_rest',
      at: Object.freeze([-0.35, 0.42, 0]),
    }),
    Object.freeze({
      id: 'canopy_crate_surface',
      kind: 'surface',
      socket: 'canopy_crate_surface',
      at: Object.freeze([0.65, 0.22, 0.35]),
      accepts: Object.freeze(['crate', 'basket']),
      clearanceM: Object.freeze([0.6, 0.5, 0.6]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '竹篾凉棚架',
  nameEn: 'Bamboo Shade Canopy Pergola',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['urban', 'bamboo', 'canopy', 'pergola', 'shade', 'rest']),
});

const PAL = Object.freeze({
  BAMBOO_DARK: 0x6f6832,
  BAMBOO_MID: 0x9b8c42,
  BAMBOO_LIGHT: 0xbcae5e,
  BAMBOO_NODE: 0x5d5628,
  MAT_DARK: 0x876c3d,
  MAT_MID: 0xaa8c51,
  MAT_LIGHT: 0xc8ab6b,
  CORD_DARK: 0x4f3a24,
  CORD_LIGHT: 0x8f7248,
  STONE_DARK: 0x52575c,
  STONE_MID: 0x6b7177,
  STONE_LIGHT: 0x858c92,
  LEAF_ACCENT: 0x4c7c34,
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

  const corners = [
    { x: 12, z: 12 },
    { x: 83, z: 12 },
    { x: 12, z: 67 },
    { x: 83, z: 67 },
  ];

  // 1. Four river-stone footing pads + lashed bamboo corner posts
  for (const c of corners) {
    for (let y = 0; y <= 3; y += 1) {
      const r = 5.4 - y * 0.6;
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            const n = hash3(c.x + dx, y, c.z + dz);
            setV(g, c.x + dx, y, c.z + dz, n > 0.62 ? PAL.STONE_LIGHT : n > 0.25 ? PAL.STONE_MID : PAL.STONE_DARK, 'stone');
          }
        }
      }
    }

    const topY = c.z < 40 ? 64 : 58;
    for (let y = 3; y <= topY + 3; y += 1) {
      const isNode = y % 9 === 0;
      const r = isNode ? 2.4 : 1.9;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            const col = isNode ? PAL.BAMBOO_NODE : dx + dz > 0 ? PAL.BAMBOO_LIGHT : PAL.BAMBOO_MID;
            setV(g, c.x + dx, y, c.z + dz, col, 'timber');
          }
        }
      }
    }

    // Hemp lashing collar at beam joint
    for (let y = topY - 2; y <= topY + 1; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d >= 1.8 && d <= 2.9) {
            setV(g, c.x + dx, y, c.z + dz, y % 2 === 0 ? PAL.CORD_DARK : PAL.CORD_LIGHT, 'fabric');
          }
        }
      }
    }
  }

  // 2. Diagonal bamboo corner wind braces
  for (const c of corners) {
    const sx = c.x < 48 ? 1 : -1;
    const sz = c.z < 40 ? 1 : -1;
    const topY = c.z < 40 ? 63 : 57;
    for (let i = 0; i <= 10; i += 1) {
      setV(g, c.x + sx * i, topY - 12 + i, c.z, i % 3 === 0 ? PAL.BAMBOO_DARK : PAL.BAMBOO_MID, 'timber');
      setV(g, c.x + sx * i, topY - 11 + i, c.z, PAL.BAMBOO_LIGHT, 'timber');
      setV(g, c.x, topY - 12 + i, c.z + sz * i, i % 3 === 0 ? PAL.BAMBOO_DARK : PAL.BAMBOO_MID, 'timber');
      setV(g, c.x, topY - 11 + i, c.z + sz * i, PAL.BAMBOO_LIGHT, 'timber');
    }
  }

  // 3. Perimeter roof beams & pitched rafters
  for (let x = 7; x <= 88; x += 1) {
    const isNode = x % 10 === 0;
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setV(g, x, 63 + dy, 12 + dz, isNode ? PAL.BAMBOO_NODE : PAL.BAMBOO_MID, 'timber');
        setV(g, x, 57 + dy, 67 + dz, isNode ? PAL.BAMBOO_NODE : PAL.BAMBOO_MID, 'timber');
      }
    }
  }
  for (let z = 6; z <= 73; z += 1) {
    const f = (z - 6) / 67;
    const ry = Math.round(66 - f * 7);
    for (let x = 8; x <= 87; x += 1) {
      if ((x - 8) % 13 === 0 || x === 12 || x === 83) {
        setV(g, x, ry, z, x % 13 === 0 ? PAL.BAMBOO_DARK : PAL.BAMBOO_MID, 'timber');
        setV(g, x, ry + 1, z, PAL.BAMBOO_LIGHT, 'timber');
      }
    }
  }

  // 4. Slatted woven reed/bamboo shade mat roof
  for (let z = 5; z <= 74; z += 1) {
    const f = (z - 5) / 69;
    const ry = Math.round(68 - f * 7);
    for (let x = 6; x <= 89; x += 1) {
      const slatGap = z % 5 === 0 && x > 8 && x < 87;
      if (slatGap) continue;
      const weave = ((x >> 1) + (z >> 1)) % 3;
      const col = weave === 0 ? PAL.MAT_DARK : weave === 1 ? PAL.MAT_MID : PAL.MAT_LIGHT;
      setV(g, x, ry, z, col, 'timber');
      if (z <= 8 || z >= 71 || x <= 9 || x >= 86) {
        setV(g, x, ry - 1, z, PAL.MAT_DARK, 'timber');
      }
    }
  }

  // Side shade valence flaps & hanging hemp tie-cords
  for (const x of [12, 83]) {
    for (let z = 14; z <= 65; z += 1) {
      const f = (z - 5) / 69;
      const ry = Math.round(67 - f * 7);
      const drop = 4 + ((z % 6) < 3 ? 2 : 0);
      for (let dy = 1; dy <= drop; dy += 1) {
        setV(g, x, ry - dy, z, dy % 2 === 0 ? PAL.MAT_MID : PAL.MAT_DARK, 'fabric');
      }
    }
    // Descending corner tie-cords
    for (let y = 34; y <= 55; y += 1) {
      setV(g, x, y, 67 + (y % 2 === 0 ? 2 : 3), PAL.CORD_LIGHT, 'fabric');
    }
  }

  // Sparse climbing foliage sprig on rear-left corner
  for (let y = 26; y <= 52; y += 2) {
    const sx = 12 + Math.round(Math.sin(y * 0.4) * 2.5);
    const sz = 12 + Math.round(Math.cos(y * 0.35) * 2.5);
    setV(g, sx, y, sz, PAL.LEAF_ACCENT, 'foliage');
    setV(g, sx + 1, y + 1, sz, PAL.LEAF_ACCENT, 'foliage');
  }

  // 5. Low woven bamboo rest bench (left-center inside canopy, x=18..50, z=28..48, y=0..12)
  for (const lx of [20, 48]) {
    for (const lz of [30, 46]) {
      for (let y = 0; y <= 11; y += 1) {
        setV(g, lx, y, lz, PAL.BAMBOO_DARK, 'timber');
        setV(g, lx + 1, y, lz, PAL.BAMBOO_MID, 'timber');
      }
    }
  }
  for (let z = 29; z <= 47; z += 1) {
    for (let x = 18; x <= 50; x += 1) {
      setV(g, x, 11, z, PAL.BAMBOO_DARK, 'timber');
      setV(g, x, 12, z, (x + z) % 2 === 0 ? PAL.MAT_LIGHT : PAL.MAT_MID, 'fabric');
    }
  }

  // 6. Slatted low crate/basket stowage platform (right-front under canopy, x=56..80, z=42..62, y=0..6)
  for (let z = 42; z <= 62; z += 1) {
    for (let x = 56; x <= 80; x += 1) {
      const isEdge = x <= 58 || x >= 78 || z <= 44 || z >= 60;
      if (isEdge) {
        for (let y = 0; y <= 5; y += 1) setV(g, x, y, z, PAL.BAMBOO_DARK, 'timber');
      }
      if (x % 3 !== 0) {
        setV(g, x, 6, z, (z >> 1) % 2 === 0 ? PAL.BAMBOO_LIGHT : PAL.BAMBOO_MID, 'timber');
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
