/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_lightning_charred_tree.js
 * Wave S2W8D-AN03 standalone mastercraft relic:
 * `c6_enc_lightning_charred_tree` (落雷焦树)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c6_enc_lightning_charred_tree';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.032;
const DIM_X = 64;
const DIM_Y = 88;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'soil',
  'stone',
  'emissive_rune',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'charred_tree_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
  Object.freeze({
    id: 'charred_tree_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.82, z: 0.12 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.35 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'charred_tree_clue',
      kind: 'clue',
      socket: 'charred_tree_clue',
      at: Object.freeze([0, 1.05, 0.34]),
    }),
    Object.freeze({
      id: 'charred_tree_resource',
      kind: 'resource',
      socket: 'charred_tree_resource',
      at: Object.freeze([0.32, 0.82, 0.12]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '落雷焦树',
  nameEn: 'Lightning-Struck Charred Oak',
  category: 'relic',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'lightning', 'charred_tree', 'ember', 'clue', 'resource']),
});

const PAL = Object.freeze({
  CHAR_BLACK: 0x1b1918,
  CHAR_DARK: 0x2b2623,
  BARK_SCORCH: 0x3f3630,
  WOOD_SPLIT: 0x5d442e,
  SOIL_DARK: 0x2e251e,
  SOIL_ASH: 0x4c4743,
  STONE_DARK: 0x464442,
  EMBER_DEEP: 0xb83814,
  EMBER_MID: 0xe8641c,
  EMBER_CORE: 0xffb338,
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
  const cz = 32;

  // 1. Scorched ash-and-soil root mound grounded at y = 0..8
  for (let y = 0; y <= 8; y += 1) {
    const r = 24 - y * 1.4;
    for (let dz = -25; dz <= 25; dz += 1) {
      for (let dx = -25; dx <= 25; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + Math.sin(Math.atan2(dz, dx) * 5) * 2.2) continue;
        const n = hash3(cx + dx, y, cz + dz);
        const col = n > 0.72 ? PAL.SOIL_ASH : n > 0.3 ? PAL.SOIL_DARK : PAL.STONE_DARK;
        setV(g, cx + dx, y, cz + dz, col, n > 0.3 ? 'soil' : 'stone');
      }
    }
  }

  // 2. Heavy gnarled charred buttress roots radiating outward
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const dist = 6 + t * 18;
      const rx = cx + Math.cos(a) * dist;
      const rz = cz + Math.sin(a) * dist;
      const ry = Math.max(0, Math.round((1 - t) * 14));
      const rad = Math.max(1.4, 3.6 * (1 - t * 0.6));
      for (let dy = -1; dy <= rad; dy += 1) {
        for (let dz = -rad; dz <= rad; dz += 1) {
          for (let dx = -rad; dx <= rad; dx += 1) {
            if (Math.hypot(dx, dy, dz) <= rad) {
              setV(g, rx + dx, ry + dy, rz + dz, (s + Math.round(dy)) % 3 === 0 ? PAL.CHAR_BLACK : PAL.CHAR_DARK, 'timber');
            }
          }
        }
      }
    }
  }

  // 3. Split lightning-struck hollow oak trunk (y = 5..76) with glowing ember fissure
  for (let y = 5; y <= 76; y += 1) {
    const f = (y - 5) / 71;
    const baseR = 11.2 - f * 4.5;
    const twistX = Math.sin(f * Math.PI * 1.4) * 2.4;
    const twistZ = Math.cos(f * Math.PI) * 1.4;
    const splitHalfWidth = y < 14 ? 0 : y < 56 ? 2.4 + Math.sin(f * Math.PI) * 2.8 : 0;

    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > baseR + (hash3(cx + dx, y >> 1, cz + dz) - 0.5) * 1.5) continue;

        // Carve jagged vertical lightning split facing +Z
        if (y >= 14 && y <= 62 && Math.abs(dx) <= splitHalfWidth && dz >= -2) {
          // Glowing orange ember veins inside the charred hollow cavity
          if (Math.abs(dz + 1.5) <= 1.2 && Math.abs(dx) <= 2.2) {
            const en = hash3(cx + dx, y, cz + dz);
            const eCol = en > 0.65 ? PAL.EMBER_CORE : en > 0.3 ? PAL.EMBER_MID : PAL.EMBER_DEEP;
            setV(g, cx + twistX + dx, y, cz + twistZ + dz, eCol, 'emissive_rune');
          }
          continue;
        }

        // Hollow splintered interior after split starts
        if (y >= 18 && y <= 64 && d < baseR - 3.6 && dz > -5) continue;

        const isEdge = d > baseR - 1.5;
        const n = hash3(cx + dx, y, cz + dz);
        const col = isEdge
          ? (n > 0.4 ? PAL.CHAR_BLACK : PAL.BARK_SCORCH)
          : (Math.abs(dx) <= splitHalfWidth + 1.6 && dz > 0 ? PAL.WOOD_SPLIT : PAL.CHAR_DARK);
        const mat = (!isEdge && col === PAL.WOOD_SPLIT) ? 'endgrain' : 'timber';
        setV(g, cx + twistX + dx, y, cz + twistZ + dz, col, mat);
      }
    }
  }

  // 4. Jagged splintered twin crown forks at top of trunk (y = 58..85)
  const forkSpecs = [
    { sx: -1, h: 24, leanX: -7, leanZ: -2 },
    { sx: 1, h: 19, leanX: 8, leanZ: 3 },
  ];
  for (const fk of forkSpecs) {
    for (let s = 0; s <= fk.h; s += 1) {
      const t = s / fk.h;
      const fx = cx + fk.sx * 4 + fk.leanX * t;
      const fz = cz + fk.leanZ * t;
      const fy = 58 + s;
      const r = Math.max(1.0, 3.8 * (1 - t * 0.72));
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            const isEmberTip = t > 0.72 && dx === 0 && dz === 0;
            setV(g, fx + dx, fy, fz + dz, isEmberTip ? PAL.EMBER_MID : t > 0.5 ? PAL.CHAR_BLACK : PAL.CHAR_DARK, isEmberTip ? 'emissive_rune' : 'timber');
          }
        }
      }
    }
  }

  // 5. Fallen glowing cinder chunks around base of split
  for (let i = 0; i < 8; i += 1) {
    const a = -0.8 + i * 0.25;
    const dist = 12 + (i % 3) * 3;
    const ex = cx + Math.sin(a) * dist;
    const ez = cz + Math.cos(a) * dist;
    setV(g, ex, 6, ez, i % 2 === 0 ? PAL.EMBER_MID : PAL.EMBER_DEEP, 'emissive_rune');
    setV(g, ex, 7, ez, PAL.EMBER_CORE, 'emissive_rune');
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
