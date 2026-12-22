/**
 * @file src/content/packs/cultures/pelagic_eight_isles/standalone/w8_atomic_c3_pi_furn_woven_rattan_hammock_daybed.js
 * Wave S2W8D-AN02 standalone mastercraft furnishing:
 * `c3_pi_furn_woven_rattan_hammock_daybed` (海风藤编椰木凉席歇脚榻)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c3_pi_furn_woven_rattan_hammock_daybed';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 88;
const DIM_Y = 48;
const DIM_Z = 46;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'fabric',
  'endgrain',
  'leather',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hammock_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.45, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'hammock_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.42, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hammock_rest',
      kind: 'rest',
      socket: 'hammock_rest',
      at: Object.freeze([-0.1, 0.45, 0]),
    }),
    Object.freeze({
      id: 'hammock_seat',
      kind: 'seat',
      socket: 'hammock_seat',
      at: Object.freeze([0.35, 0.42, 0.22]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海风藤编椰木凉席歇脚榻',
  nameEn: 'Woven Rattan Palm-Wood Hammock Daybed',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['pelagic', 'hammock', 'rattan', 'palm_wood', 'daybed', 'rest', 'seat']),
});

const PAL = Object.freeze({
  PALM_DARK: 0x563922,
  PALM_MID: 0x765031,
  PALM_LIGHT: 0x936945,
  ENDGRAIN: 0xab8054,
  RATTAN_DARK: 0x9c7b43,
  RATTAN_MID: 0xbe9b5a,
  RATTAN_LIGHT: 0xd6b978,
  LASH_LEATHER: 0x4b2f1d,
  CORD_HEMP: 0xc2ab7e,
  BOLSTER_TEAL: 0x2c7a86,
  BOLSTER_CREAM: 0xe8dfc8,
  BOLSTER_CORAL: 0xc75e46,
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

  const cx = 44;
  const cz = 23;

  // 1. Outrigger sled feet grounded at y = 0..2
  for (const fx of [18, 69]) {
    for (let z = 5; z <= 41; z += 1) {
      const taper = Math.abs(z - cz) > 15 ? 1 : 0;
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) === 2 && taper) continue;
        setV(g, fx + dx, 0, z, PAL.PALM_DARK, 'timber');
        setV(g, fx + dx, 1, z, PAL.PALM_MID, 'timber');
        if (Math.abs(dx) <= 1 && Math.abs(z - cz) <= 13) {
          setV(g, fx + dx, 2, z, PAL.PALM_LIGHT, 'timber');
        }
      }
    }
    setV(g, fx, 1, 5, PAL.ENDGRAIN, 'endgrain');
    setV(g, fx, 1, 41, PAL.ENDGRAIN, 'endgrain');
  }

  // 2. Twin sweeping crescent arched palm-wood side rails (y rises from 2 at center to 35 at ends)
  for (let x = 5; x <= 82; x += 1) {
    const u = (x - cx) / 38;
    const baseY = 3 + u * u * 31;
    for (let dx = 0; dx <= 0; dx += 1) {
      for (let dy = 0; dy <= 3; dy += 1) {
        const y = baseY + dy;
        const col = dy === 0 ? PAL.PALM_DARK : dy === 3 ? PAL.PALM_LIGHT : PAL.PALM_MID;
        setV(g, x, y, cz, col, 'timber');
        setV(g, x, y, cz - 1, col, 'timber');
        setV(g, x, y, cz + 1, col, 'timber');
      }
    }
    // Forked curved hammock cradle arms rising outward at ends
    if (Math.abs(x - cx) >= 16) {
      const s = x < cx ? -1 : 1;
      const spread = ((Math.abs(x - cx) - 16) / 22) * 14;
      for (const sideZ of [-1, 1]) {
        const z = cz + sideZ * (2 + spread);
        const y = 6 + u * u * 28;
        for (let dy = 0; dy <= 2; dy += 1) {
          setV(g, x, y + dy, z, dy === 2 ? PAL.PALM_LIGHT : PAL.PALM_MID, 'timber');
        }
      }
    }
  }

  // 3. Raised carved spreader bars at both hammock ends (x = 12 and x = 75, y = 26..29)
  for (const sx of [12, 75]) {
    for (let z = 9; z <= 37; z += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const isLash = z === 10 || z === 23 || z === 36;
        setV(g, sx, 27 + dy, z, isLash ? PAL.LASH_LEATHER : PAL.PALM_MID, isLash ? 'leather' : 'timber');
        setV(g, sx + (sx < cx ? 1 : -1), 27 + dy, z, isLash ? PAL.LASH_LEATHER : PAL.PALM_DARK, isLash ? 'leather' : 'timber');
      }
    }
    setV(g, sx, 27, 9, PAL.ENDGRAIN, 'endgrain');
    setV(g, sx, 27, 37, PAL.ENDGRAIN, 'endgrain');
  }

  // 4. Lashed side fan cordage connecting end posts (x=6,81) to spreader bars (x=12,75)
  for (const side of [-1, 1]) {
    const anchorX = side < 0 ? 6 : 81;
    const barX = side < 0 ? 12 : 75;
    for (const tz of [10, 15, 20, 26, 31, 36]) {
      for (let s = 0; s <= 12; s += 1) {
        const t = s / 12;
        const rx = anchorX + (barX - anchorX) * t;
        const ry = 35 + (27 - 35) * t;
        const rz = cz + (tz - cz) * t;
        setV(g, rx, ry, rz, PAL.CORD_HEMP, 'fabric');
      }
    }
  }

  // 5. Slung catenary woven rattan hammock mat (x = 13..74, z = 10..36)
  for (let x = 13; x <= 74; x += 1) {
    const u = (x - cx) / 30.5;
    const sagX = (1 - u * u) * 12;
    for (let z = 10; z <= 36; z += 1) {
      const v = (z - cz) / 13.0;
      const cupZ = (1 - v * v) * 2.5;
      const my = Math.round(26 - sagX - cupZ);
      const weave = ((x >> 1) + (z >> 1)) % 3;
      const isEdge = z <= 11 || z >= 35 || x <= 14 || x >= 73;
      const col = isEdge ? PAL.LASH_LEATHER : weave === 0 ? PAL.RATTAN_DARK : weave === 1 ? PAL.RATTAN_MID : PAL.RATTAN_LIGHT;
      const mat = isEdge ? 'leather' : 'timber';
      setV(g, x, my, z, col, mat);
      setV(g, x, my - 1, z, isEdge ? PAL.LASH_LEATHER : PAL.RATTAN_DARK, mat);
    }
  }

  // 6. Striped woven bolster pillow resting near the west end (x = 20..26, z = 14..32)
  for (let z = 14; z <= 32; z += 1) {
    const stripe = ((z - 14) >> 1) % 3;
    const pCol = stripe === 0 ? PAL.BOLSTER_TEAL : stripe === 1 ? PAL.BOLSTER_CREAM : PAL.BOLSTER_CORAL;
    const v = (z - cz) / 13.0;
    const u = (23 - cx) / 30.5;
    const baseY = Math.round(26 - (1 - u * u) * 12 - (1 - v * v) * 2.5) + 1;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dy) <= 3.1) {
          const isCap = z === 14 || z === 32;
          setV(g, 23 + dx, baseY + 2 + dy, z, isCap ? PAL.BOLSTER_TEAL : pCol, 'fabric');
        }
      }
    }
  }

  // 7. Side lashed tie-off loops along mat mid-edges
  for (const x of [30, 44, 58]) {
    const u = (x - cx) / 30.5;
    const my = Math.round(26 - (1 - u * u) * 12);
    setV(g, x, my - 1, 9, PAL.CORD_HEMP, 'fabric');
    setV(g, x, my - 2, 9, PAL.LASH_LEATHER, 'leather');
    setV(g, x, my - 1, 37, PAL.CORD_HEMP, 'fabric');
    setV(g, x, my - 2, 37, PAL.LASH_LEATHER, 'leather');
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
