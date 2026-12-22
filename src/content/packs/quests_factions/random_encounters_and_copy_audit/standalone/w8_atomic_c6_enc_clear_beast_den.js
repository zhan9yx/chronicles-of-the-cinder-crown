/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_clear_beast_den.js
 * Wave 13 (S2W8D-AN08) standalone micro-voxel prop:
 * `c6_enc_clear_beast_den` (rocky hillside beast burrow den)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_enc_clear_beast_den';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.03;
const DIM_X = 72;
const DIM_Y = 52;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'timber',
  'endgrain',
  'fur',
  'foliage',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'beast_den_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'beast_den_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.24, z: 0.26 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.72 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'beast_den_clue',
      kind: 'clue',
      socket: 'beast_den_clue',
      at: Object.freeze([0, 0.34, 0.36]),
    }),
    Object.freeze({
      id: 'beast_den_resource',
      kind: 'resource',
      socket: 'beast_den_resource',
      at: Object.freeze([0.42, 0.24, 0.26]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '野兽巢穴',
  nameEn: 'Rocky Hillside Beast Den',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'beast', 'den', 'burrow', 'fur', 'clue', 'resource']),
});

const PAL = Object.freeze({
  SOIL_DARK: 0x3b2c1e,
  SOIL_LOAM: 0x523d28,
  SOIL_CLAY: 0x6b4e34,
  SOIL_SHADOW: 0x201812,
  STONE_GREY: 0x6e6d68,
  STONE_DARK: 0x4b4a46,
  STONE_WARM: 0x807462,
  WOOD_BARK: 0x543c26,
  WOOD_GNAWED: 0xb69566,
  FUR_TAWNY: 0x8c6239,
  FUR_DARK: 0x503824,
  FUR_LIGHT: 0xb79060,
  MOSS_DARK: 0x355428,
  MOSS_LIGHT: 0x4f7836,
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

function fillBoulder(g, cx, cy, cz, rx, ry, rz, baseCol) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(Math.max(0, cy - ry));
  const y1 = Math.ceil(cy + ry + 1);
  const z0 = Math.floor(cz - rz - 1);
  const z1 = Math.ceil(cz + rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        const j = (hash3(x >> 1, y >> 1, z >> 1) - 0.5) * 0.16;
        if (dx * dx + dy * dy + dz * dz + j > 1.0) continue;
        const isTop = dy > 0.55 && hash3(x, y, z) > 0.65;
        const col = isTop ? PAL.MOSS_DARK : (y < 2 ? PAL.STONE_DARK : baseCol);
        setV(g, x, y, z, col, isTop ? 'foliage' : 'stone');
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 36;
  const moundZ = 24;

  // 1. Low rocky hillside earthen mound grounded at y = 0, rising toward -Z
  for (let z = 4; z <= 58; z += 1) {
    for (let x = 4; x <= 68; x += 1) {
      const dx = (x - cx) / 31;
      const dz = (z - moundZ) / 28;
      const d = Math.hypot(dx, dz);

      // Clawed front apron extending toward +Z
      const apronZ = (z - 36) / 20;
      const apronX = (x - cx) / 22;
      const inApron = z >= 34 && z <= 56 && Math.hypot(apronX, apronZ) <= 1.0;

      if (d > 1.02 && !inApron) continue;

      let h = 0;
      if (d <= 1.02) {
        h = Math.max(h, Math.round(30 * Math.pow(Math.max(0, 1 - d * d), 0.72)));
      }
      if (inApron) {
        const ad = Math.hypot(apronX, apronZ);
        const clawGroove = Math.abs(Math.sin((x - cx) * 0.9)) < 0.25 && z > 36 && z < 50 ? 1 : 0;
        const ah = Math.max(1, Math.round(6 * (1 - ad) - clawGroove));
        h = Math.max(h, ah);
      }

      for (let y = 0; y <= h; y += 1) {
        // Carve hollow beast burrow entrance tunnel facing +Z
        const inArchX = (x - cx) / 10.5;
        const inArchY = (y - 3) / 12.5;
        const isBurrow = z >= 18 && z <= 42 && inArchX * inArchX + inArchY * inArchY <= 1.0 && y >= 2;
        if (isBurrow) {
          // Dark shadowed back wall inside burrow
          if (z === 18) {
            setV(g, x, y, z, PAL.SOIL_SHADOW, 'soil');
          }
          continue;
        }

        const n = hash3(x, y, z);
        let col = PAL.SOIL_LOAM;
        let mat = 'soil';
        if (y === h && d < 0.78 && z < 32 && n > 0.42) {
          col = n > 0.74 ? PAL.MOSS_LIGHT : PAL.MOSS_DARK;
          mat = 'foliage';
        } else if (y === h && z > 38) {
          col = n > 0.55 ? PAL.SOIL_CLAY : PAL.SOIL_DARK;
        } else if (y < h - 2 && n > 0.8) {
          col = PAL.STONE_DARK;
          mat = 'stone';
        } else if (n > 0.65) {
          col = PAL.SOIL_CLAY;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Heavy boulders framing the burrow mouth and arched lintel
  fillBoulder(g, 21, 9, 34, 7.5, 9.5, 7.0, PAL.STONE_GREY);
  fillBoulder(g, 51, 8, 35, 7.2, 8.5, 6.8, PAL.STONE_WARM);
  fillBoulder(g, 36, 20, 32, 10.5, 5.2, 6.2, PAL.STONE_GREY);
  fillBoulder(g, 26, 17, 33, 6.2, 5.8, 5.5, PAL.STONE_DARK);
  fillBoulder(g, 46, 16, 33, 6.0, 5.5, 5.4, PAL.STONE_GREY);
  fillBoulder(g, 16, 5, 42, 4.8, 4.2, 4.4, PAL.STONE_WARM);
  fillBoulder(g, 56, 4, 43, 4.4, 3.8, 4.2, PAL.STONE_DARK);

  // 3. Gnawed timber branches scattered outside the den entrance
  const branches = [
    { x0: 25, z0: 44, x1: 16, z1: 50, y0: 4, y1: 2 },
    { x0: 45, z0: 42, x1: 56, z1: 49, y0: 4, y1: 2 },
    { x0: 31, z0: 47, x1: 39, z1: 52, y0: 3, y1: 2 },
  ];
  for (const br of branches) {
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const bx = br.x0 + (br.x1 - br.x0) * t;
      const by = br.y0 + (br.y1 - br.y0) * t;
      const bz = br.z0 + (br.z1 - br.z0) * t;
      const isEnd = s === 0 || s === steps;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > 1.1) continue;
          setV(g, bx + dx, by, bz + dz, isEnd ? PAL.WOOD_GNAWED : PAL.WOOD_BARK, isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // 4. Scattered wild beast fur tufts snagged on boulders & ground apron
  const furTufts = [
    [25, 11, 38],
    [47, 10, 38],
    [33, 4, 44],
    [41, 4, 45],
    [29, 3, 49],
    [44, 3, 48],
    [37, 15, 36],
  ];
  for (let i = 0; i < furTufts.length; i += 1) {
    const [fx, fy, fz] = furTufts[i];
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const n = hash3(fx + dx, fy, fz + dz);
        if (n < 0.35) continue;
        const col = n > 0.72 ? PAL.FUR_LIGHT : n > 0.48 ? PAL.FUR_TAWNY : PAL.FUR_DARK;
        setV(g, fx + dx, fy, fz + dz, col, 'fur');
        if (n > 0.68) setV(g, fx + dx, fy + 1, fz + dz, PAL.FUR_LIGHT, 'fur');
      }
    }
  }

  // 5. Sparse dry grass/moss tufts along the hillside rim
  const mossSpots = [
    [18, 12, 22], [30, 26, 18], [44, 24, 19], [52, 13, 25], [36, 29, 14],
  ];
  for (const [mx, my, mz] of mossSpots) {
    for (let dy = 0; dy < 3; dy += 1) {
      setV(g, mx, my + dy, mz, dy === 2 ? PAL.MOSS_LIGHT : PAL.MOSS_DARK, 'foliage');
      setV(g, mx + 1, my, mz + 1, PAL.MOSS_DARK, 'foliage');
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
