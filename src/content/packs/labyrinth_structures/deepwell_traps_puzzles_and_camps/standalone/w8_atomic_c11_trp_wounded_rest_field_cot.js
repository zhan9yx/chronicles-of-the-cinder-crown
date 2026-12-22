/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/standalone/w8_atomic_c11_trp_wounded_rest_field_cot.js
 * Wave 11 (S2W8D-AN06) standalone micro-voxel prop:
 * `c11_trp_wounded_rest_field_cot` (pack: `pack_c11_deepwell_traps_puzzles_and_camps`)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_trp_wounded_rest_field_cot';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';

const VOXEL_SIZE_M = 0.024;
const DIM_X = 88;
const DIM_Y = 36;
const DIM_Z = 48;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'fabric',
  'leather',
  'brass',
  'iron',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'field_cot_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.44, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'field_cot_rest',
      kind: 'rest',
      socket: 'field_cot_rest',
      at: Object.freeze([0, 0.44, 0]),
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  packId: PACK_ID,
  name: '伤员行军折榻',
  nameEn: 'Folding Canvas and Ashwood Field Cot',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['camp', 'cot', 'rest', 'medicine_satchel', 'ashwood']),
});

const PAL = Object.freeze({
  ASH_DARK: 0x6f583e,
  ASH_MID: 0x917553,
  ASH_LIGHT: 0xb1956e,
  CANVAS_DARK: 0x9e9278,
  CANVAS_MID: 0xc2b69a,
  CANVAS_LIGHT: 0xd9cfB6,
  BLANKET_DARK: 0x4b5c49,
  BLANKET_MID: 0x667c62,
  BLANKET_STRIPE: 0xb8523f,
  LEATHER_DARK: 0x3b2416,
  LEATHER_MID: 0x5c3923,
  BRASS_BUCKLE: 0xd4ad4c,
  IRON_RIVET: 0x383c42,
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

  // 1. Three pairs of crossed ashwood folding trestle legs grounded at y = 0..17
  for (const lx of [14, 44, 74]) {
    for (let y = 0; y <= 17; y += 1) {
      const f = y / 17;
      const za = 8 + f * 24;
      const zb = 32 - f * 24;
      for (let dx = -1; dx <= 1; dx += 1) {
        const col = y === 0 ? PAL.ASH_DARK : dx === 0 ? PAL.ASH_LIGHT : PAL.ASH_MID;
        setV(g, lx + dx, y, za, col, 'timber');
        setV(g, lx + dx, y, zb, col, 'timber');
        setV(g, lx + dx, y, za + 1, PAL.ASH_DARK, 'timber');
        setV(g, lx + dx, y, zb - 1, PAL.ASH_DARK, 'timber');
      }
    }
    // Iron pivot bolt at leg X-crossing
    setV(g, lx - 2, 8, 20, PAL.IRON_RIVET, 'iron');
    setV(g, lx + 2, 8, 20, PAL.IRON_RIVET, 'iron');
    // End spreader crossbars at y = 17
    if (lx === 14 || lx === 74) {
      for (let z = 6; z <= 34; z += 1) {
        setV(g, lx, 16, z, PAL.ASH_DARK, 'timber');
        setV(g, lx, 17, z, PAL.ASH_MID, 'timber');
      }
    }
  }

  // 2. Twin longitudinal ashwood side rails (x = 8..80, z = 6..8 and 32..34, y = 16..18)
  for (let x = 8; x <= 80; x += 1) {
    for (const rz of [6, 33]) {
      for (let dy = 0; dy <= 2; dy += 1) {
        setV(g, x, 16 + dy, rz, dy === 2 ? PAL.ASH_LIGHT : PAL.ASH_MID, 'timber');
        setV(g, x, 16 + dy, rz + 1, PAL.ASH_DARK, 'timber');
      }
    }
  }

  // 3. Slightly sagging stitched canvas sleeping deck (x = 10..78, z = 8..32)
  for (let x = 10; x <= 78; x += 1) {
    const ux = (x - 44) / 34;
    for (let z = 8; z <= 32; z += 1) {
      const uz = (z - 20) / 12;
      const sag = Math.round((1 - uz * uz) * 1.8 * (1 - ux * ux * 0.35));
      const y = 18 - sag;
      const seam = x % 14 === 0 || z <= 9 || z >= 31;
      const col = seam ? PAL.CANVAS_DARK : (x + z) % 2 === 0 ? PAL.CANVAS_MID : PAL.CANVAS_LIGHT;
      setV(g, x, y, z, col, 'fabric');
      setV(g, x, y - 1, z, PAL.CANVAS_DARK, 'fabric');
    }
  }

  // Brass corner grommets along rail hem
  for (const gx of [12, 24, 36, 48, 60, 72]) {
    setV(g, gx, 19, 7, PAL.BRASS_BUCKLE, 'brass');
    setV(g, gx, 19, 33, PAL.BRASS_BUCKLE, 'brass');
  }

  // 4. Rolled olive wool blanket with crimson camp stripe & leather strap ties (x = 13..25, z = 10..30)
  for (let z = 10; z <= 30; z += 1) {
    const isStrap = z === 14 || z === 26;
    const isStripe = z === 19 || z === 20 || z === 21;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        if (isStrap && d >= 3.4) {
          const isBuckle = dy >= 2 && Math.abs(dx) <= 1;
          setV(g, 19 + dx, 21 + dy, z, isBuckle ? PAL.BRASS_BUCKLE : PAL.LEATHER_DARK, isBuckle ? 'brass' : 'leather');
        } else {
          const col = isStripe ? PAL.BLANKET_STRIPE : d > 3.1 ? PAL.BLANKET_LIGHT ?? PAL.BLANKET_MID : PAL.BLANKET_DARK;
          setV(g, 19 + dx, 21 + dy, z, col, 'fabric');
        }
      }
    }
  }

  // Folded wool foot throw across east end (x = 58..75, z = 9..31)
  for (let x = 58; x <= 75; x += 1) {
    const isStripe = x === 64 || x === 65;
    for (let z = 9; z <= 31; z += 1) {
      setV(g, x, 19, z, isStripe ? PAL.BLANKET_STRIPE : PAL.BLANKET_MID, 'fabric');
      if (x >= 60 && x <= 73 && z >= 10 && z <= 30) {
        setV(g, x, 20, z, isStripe ? PAL.BLANKET_STRIPE : PAL.BLANKET_DARK, 'fabric');
      }
    }
  }

  // 5. Bedside leather medicine satchel grounded at y = 0..10 (x = 26..40, z = 36..44)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = 36; z <= 44; z += 1) {
      for (let x = 26; x <= 40; x += 1) {
        const isFlap = y >= 7 && z >= 42;
        const isStrap = (x === 30 || x === 36) && z >= 43;
        const isBuckle = isStrap && y === 6;
        let col = (y === 0 || y === 10) ? PAL.LEATHER_DARK : PAL.LEATHER_MID;
        let mat = 'leather';
        if (isBuckle) {
          col = PAL.BRASS_BUCKLE;
          mat = 'brass';
        } else if (isStrap || isFlap) {
          col = PAL.LEATHER_DARK;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }
  // White linen bandage cross badge on satchel front
  for (let dx = -2; dx <= 2; dx += 1) setV(g, 33 + dx, 5, 45, PAL.CANVAS_LIGHT, 'fabric');
  for (let dy = -2; dy <= 2; dy += 1) setV(g, 33, 5 + dy, 45, PAL.CANVAS_LIGHT, 'fabric');
  // Satchel carry handle
  for (let x = 31; x <= 35; x += 1) {
    setV(g, x, 12, 40, PAL.LEATHER_DARK, 'leather');
  }
  setV(g, 31, 11, 40, PAL.LEATHER_DARK, 'leather');
  setV(g, 35, 11, 40, PAL.LEATHER_DARK, 'leather');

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
    packId: PACK_ID,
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
  PACK_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
