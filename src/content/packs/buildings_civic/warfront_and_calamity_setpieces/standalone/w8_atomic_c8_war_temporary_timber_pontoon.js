/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/standalone/w8_atomic_c8_war_temporary_timber_pontoon.js
 * FINAL Wave 14 (S2W8D-AN09) standalone micro-voxel prop:
 * `c8_war_temporary_timber_pontoon` (temporary military timber pontoon deck)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c8_war_temporary_timber_pontoon';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.03;
const DIM_X = 76;
const DIM_Y = 32;
const DIM_Z = 56;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'fabric',
  'iron',
  'forged_metal',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'pontoon_deck_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.48, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0, z: 0 }) }),
  }),
  Object.freeze({
    id: 'pontoon_cargo_bay',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.48, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 0 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pontoon_deck_surface',
      kind: 'surface',
      socket: 'pontoon_deck_surface',
      at: Object.freeze([-0.35, 0.48, 0]),
      accepts: Object.freeze(['crate', 'barrel', 'supply']),
      clearanceM: Object.freeze([0.6, 0.6, 0.6]),
    }),
    Object.freeze({
      id: 'pontoon_cargo_bay',
      kind: 'cargo',
      socket: 'pontoon_cargo_bay',
      at: Object.freeze([0.35, 0.48, 0]),
      accepts: Object.freeze(['crate', 'cargo', 'supply_pack']),
      clearanceM: Object.freeze([0.8, 0.7, 0.6]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '临时木质浮桥',
  nameEn: 'Temporary Timber Pontoon Deck',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['warfront', 'pontoon', 'bridge', 'timber', 'surface', 'cargo']),
});

const PAL = Object.freeze({
  HULL_DARK: 0x453120,
  HULL_MID: 0x5c422c,
  HULL_TRIM: 0x6f5136,
  PLANK_A: 0x7e5e3f,
  PLANK_B: 0x6b4f35,
  PLANK_C: 0x8a6948,
  CURB_WOOD: 0x523b26,
  ENDGRAIN: 0xa27e54,
  ROPE_LIGHT: 0xb99d6e,
  ROPE_DARK: 0x8d744c,
  IRON_RING: 0x3b3d40,
  FORGED_BOLT: 0x2a2c30,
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

function buildFloatHull(g, cx) {
  // Pointed wooden pontoon float hull running along Z (z = 4..51), grounded at y = 0..10
  for (let z = 4; z <= 51; z += 1) {
    const endDist = Math.min(z - 4, 51 - z);
    const taper = endDist < 9 ? endDist / 9 : 1.0;
    const halfW = Math.max(1.2, 6.2 * Math.pow(taper, 0.7));
    const bowLift = endDist < 7 ? Math.round((7 - endDist) * 0.45) : 0;

    for (let y = bowLift; y <= 10; y += 1) {
      const chine = y < 3 ? (3 - y) * 0.8 : 0;
      const w = Math.max(1, halfW - chine);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
        if (Math.abs(dx) > w) continue;
        const isWall = Math.abs(dx) >= w - 1.2 || y === bowLift || endDist < 2;
        const isCap = y === 10;
        if (!isWall && !isCap) continue;
        const col = isCap
          ? PAL.HULL_TRIM
          : (y <= 2 ? PAL.HULL_DARK : PAL.HULL_MID);
        setV(g, cx + dx, y, z, col, 'timber');
      }
    }
    // Iron bow/stern cap strip
    if (endDist === 0) {
      for (let y = bowLift; y <= 10; y += 1) {
        setV(g, cx, y, z, PAL.IRON_RING, 'iron');
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const leftPontoonX = 18;
  const rightPontoonX = 58;

  // 1. Twin lashed wooden float-hulled pontoons grounded at y = 0
  buildFloatHull(g, leftPontoonX);
  buildFloatHull(g, rightPontoonX);

  // 2. Longitudinal stringer beams spanning across both pontoons (y = 11..13)
  const stringerZs = [13, 22, 33, 42];
  for (const sz of stringerZs) {
    for (let x = 6; x <= 70; x += 1) {
      const isEnd = x === 6 || x === 70;
      for (let dy = 0; dy <= 2; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          setV(g, x, 11 + dy, sz + dz, isEnd ? PAL.ENDGRAIN : PAL.HULL_DARK, isEnd ? 'endgrain' : 'timber');
        }
      }
    }
    // Hemp rope lashings binding stringer beams to both pontoon hulls
    for (const px of [leftPontoonX, rightPontoonX]) {
      for (let lx = px - 7; lx <= px + 7; lx += 1) {
        if (Math.abs(lx - px) >= 6 || Math.abs(lx - px) <= 1) {
          for (let y = 7; y <= 14; y += 1) {
            if (y === 7 || y === 14 || Math.abs(lx - px) >= 6) {
              setV(g, lx, y, sz - 2, (y % 2 === 0 ? PAL.ROPE_LIGHT : PAL.ROPE_DARK), 'fabric');
              setV(g, lx, y, sz + 2, (y % 2 === 0 ? PAL.ROPE_DARK : PAL.ROPE_LIGHT), 'fabric');
            }
          }
        }
      }
    }
  }

  // 3. Cross-laid rough plank decking (x = 8..68, z = 10..45, y = 14..15)
  for (let x = 8; x <= 68; x += 1) {
    const plankIdx = Math.floor(x / 3);
    const isGap = x % 3 === 2 && hash3(x, 14, 0) > 0.35;
    const baseCol = plankIdx % 3 === 0 ? PAL.PLANK_A : plankIdx % 3 === 1 ? PAL.PLANK_B : PAL.PLANK_C;
    for (let z = 10; z <= 45; z += 1) {
      if (isGap && z > 12 && z < 43) continue;
      const isEnd = z === 10 || z === 45;
      const n = hash3(x, 14, z);
      setV(g, x, 14, z, PAL.HULL_DARK, 'timber');
      setV(g, x, 15, z, isEnd ? PAL.ENDGRAIN : (n > 0.78 ? PAL.PLANK_C : baseCol), isEnd ? 'endgrain' : 'timber');
    }
  }

  // 4. Side wheel-guard curb timbers with forged iron bolts (z = 11..13 & z = 42..44, y = 16..18)
  for (const cz of [12, 43]) {
    for (let x = 8; x <= 68; x += 1) {
      const isEnd = x === 8 || x === 68;
      for (let y = 16; y <= 18; y += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const isBolt = y === 18 && dz === 0 && x % 10 === 8;
          const col = isBolt ? PAL.FORGED_BOLT : isEnd ? PAL.ENDGRAIN : PAL.CURB_WOOD;
          const mat = isBolt ? 'forged_metal' : isEnd ? 'endgrain' : 'timber';
          setV(g, x, y, cz + dz, col, mat);
        }
      }
    }
  }

  // 5. Iron tie-down rings bolted along outer pontoon deck corners
  const ringSpots = [
    [12, 10], [12, 45], [64, 10], [64, 45],
    [38, 10], [38, 45],
  ];
  for (const [rx, rz] of ringSpots) {
    const outZ = rz < 28 ? rz - 1 : rz + 1;
    setV(g, rx, 16, rz, PAL.FORGED_BOLT, 'forged_metal');
    setV(g, rx, 17, rz, PAL.IRON_RING, 'iron');
    setV(g, rx - 1, 17, outZ, PAL.IRON_RING, 'iron');
    setV(g, rx + 1, 17, outZ, PAL.IRON_RING, 'iron');
    setV(g, rx, 18, outZ, PAL.IRON_RING, 'iron');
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
    assetId: ENTRY_ID,
    entryId: ENTRY_ID,
    ENTRY_ID,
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
    atomicSpec: ATOMIC_SPEC,
    ATOMIC_SPEC,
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

export default {
  ENTRY_ID,
  entryId,
  ASSET_ID,
  spec,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
};
