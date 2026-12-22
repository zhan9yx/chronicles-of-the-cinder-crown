/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_blight_fissure.js
 * Wave 13 (S2W8D-AN08) standalone micro-voxel prop:
 * `c6_enc_blight_fissure` (blighted fractured basalt ground rift)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_enc_blight_fissure';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 72;
const DIM_Y = 44;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'emissive_rune',
  'timber',
  'glass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'blight_fissure_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.24, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
  }),
  Object.freeze({
    id: 'blight_fissure_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 0.28 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: 0.42, z: 0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 0.28 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'blight_fissure_clue',
      kind: 'clue',
      socket: 'blight_fissure_clue',
      at: Object.freeze([0, 0.24, 0.14]),
    }),
    Object.freeze({
      id: 'blight_fissure_control',
      kind: 'control',
      socket: 'blight_fissure_control',
      at: Object.freeze([-0.34, 0.42, 0.04]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '腐化裂隙',
  nameEn: 'Blighted Basalt Ground Fissure',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'blight', 'fissure', 'basalt', 'obsidian', 'clue', 'control']),
});

const PAL = Object.freeze({
  BASALT_DARK: 0x26262c,
  BASALT_MID: 0x383842,
  BASALT_EDGE: 0x4c4a56,
  SOIL_BLIGHT: 0x2a2229,
  SOIL_ASH: 0x3d373d,
  BLIGHT_DEEP: 0x4d1761,
  BLIGHT_VIOLET: 0x8d28ad,
  BLIGHT_MAGENTA: 0xd942d2,
  BLIGHT_CORE: 0xff8ef0,
  OBS_DARK: 0x16141c,
  OBS_SHEEN: 0x2d243b,
  ROOT_BLACK: 0x1f1b1d,
  ROOT_CHAR: 0x33292d,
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

function fissureCenterZ(x) {
  return 32 + Math.sin((x - 10) * 0.14) * 7.5 + Math.cos((x - 20) * 0.27) * 2.5;
}

function fissureHalfWidth(x) {
  const t = (x - 36) / 28;
  const envelope = Math.max(0, 1 - t * t);
  return envelope * (5.8 + Math.sin(x * 0.35) * 1.6);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 36;
  const cz = 32;

  // 1. Fractured basalt crust surrounding the diagonal rift, grounded at y = 0
  for (let z = 4; z <= 60; z += 1) {
    for (let x = 4; x <= 68; x += 1) {
      const dx = (x - cx) / 31;
      const dz = (z - cz) / 26;
      const radial = Math.hypot(dx, dz);
      const jitter = (hash3(x >> 1, 0, z >> 1) - 0.5) * 0.18;
      if (radial + jitter > 1.0) continue;

      const fz = fissureCenterZ(x);
      const distFromRift = Math.abs(z - fz);
      const hw = fissureHalfWidth(x);

      // Inside the deep rift floor: glowing violet-magenta blight veins
      if (distFromRift <= hw && x >= 10 && x <= 62) {
        const n = hash3(x, 1, z);
        const col = distFromRift < hw * 0.42
          ? (n > 0.62 ? PAL.BLIGHT_CORE : PAL.BLIGHT_MAGENTA)
          : distFromRift < hw * 0.78
            ? (n > 0.4 ? PAL.BLIGHT_VIOLET : PAL.BLIGHT_DEEP)
            : PAL.BASALT_DARK;
        const mat = (col === PAL.BASALT_DARK) ? 'stone' : 'emissive_rune';
        setV(g, x, 0, z, PAL.BASALT_DARK, 'stone');
        setV(g, x, 1, z, col, mat);
        if (distFromRift < hw * 0.35 && n > 0.55) {
          setV(g, x, 2, z, PAL.BLIGHT_MAGENTA, 'emissive_rune');
        }
        continue;
      }

      // Raised fractured basalt rim plates tapering down to y = 0 perimeter
      const rimBoost = Math.max(0, 1 - Math.abs(distFromRift - (hw + 3.5)) / 10.5);
      const edgeTaper = Math.max(0, 1 - Math.max(0, radial - 0.45) / 0.55);
      const plateStep = Math.floor(hash3(x >> 2, 3, z >> 2) * 3);
      const h = Math.max(1, Math.round((2 + rimBoost * 6.5 + plateStep * 1.1) * edgeTaper));

      for (let y = 0; y <= h; y += 1) {
        const isOuter = radial > 0.78;
        const isRiftWall = distFromRift < hw + 2.2 && y <= h - 1;
        let col = PAL.BASALT_MID;
        let mat = 'stone';

        if (isOuter && y === h) {
          col = hash3(x, y, z) > 0.5 ? PAL.SOIL_ASH : PAL.SOIL_BLIGHT;
          mat = 'soil';
        } else if (isRiftWall && hash3(x, y, z) > 0.76) {
          col = y < 4 ? PAL.BLIGHT_MAGENTA : PAL.BLIGHT_VIOLET;
          mat = 'emissive_rune';
        } else if (y === h) {
          col = hash3(x, y, z) > 0.65 ? PAL.BASALT_EDGE : PAL.BASALT_MID;
        } else if (y <= 1) {
          col = PAL.BASALT_DARK;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Jagged leaning obsidian shards erupting along the fissure lips
  const shards = [
    { x: 22, side: -1, h: 24, r: 3.1, leanX: -4, leanZ: -5 },
    { x: 30, side: 1, h: 29, r: 3.6, leanX: 2, leanZ: 6 },
    { x: 42, side: -1, h: 21, r: 2.9, leanX: 3, leanZ: -4 },
    { x: 49, side: 1, h: 18, r: 2.5, leanX: 5, leanZ: 4 },
    { x: 16, side: 1, h: 15, r: 2.2, leanX: -3, leanZ: 3 },
  ];
  for (const sh of shards) {
    const fz = fissureCenterZ(sh.x);
    const sz = fz + sh.side * (fissureHalfWidth(sh.x) + 2.2);
    for (let s = 0; s <= sh.h; s += 1) {
      const t = s / sh.h;
      const sx = sh.x + sh.leanX * t;
      const sy = 5 + s;
      const curZ = sz + sh.leanZ * t;
      const rad = Math.max(0.7, sh.r * (1 - t * 0.86));
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          // Diamond/faceted obsidian cross-section
          if (Math.abs(dx) + Math.abs(dz) > rad * 1.35) continue;
          const isVein = t < 0.35 && dx === 0 && dz === -Math.sign(sh.side);
          const col = isVein
            ? PAL.BLIGHT_MAGENTA
            : (dx + dz > 0 ? PAL.OBS_SHEEN : PAL.OBS_DARK);
          setV(g, sx + dx, sy, curZ + dz, col, isVein ? 'emissive_rune' : 'glass');
        }
      }
    }
  }

  // 3. Withered blackened root tendrils grasping across the rift rim
  const roots = [
    { sx: 26, side: -1, dirX: 1, len: 18 },
    { sx: 38, side: 1, dirX: -1, len: 16 },
    { sx: 53, side: -1, dirX: -1, len: 14 },
    { sx: 20, side: 1, dirX: 1, len: 15 },
  ];
  for (const rt of roots) {
    const baseZ = fissureCenterZ(rt.sx) + rt.side * (fissureHalfWidth(rt.sx) + 4.5);
    for (let s = 0; s <= rt.len; s += 1) {
      const t = s / rt.len;
      const rx = rt.sx + rt.dirX * t * 6.5 + Math.sin(t * Math.PI * 2) * 1.8;
      const rz = baseZ - rt.side * t * 9.5;
      const ry = 7 + Math.sin(t * Math.PI) * 7.5 - t * 3.0;
      const rad = Math.max(0.8, 1.8 * (1 - t * 0.55));
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (Math.hypot(dx, dy, dz) <= rad) {
              setV(g, rx + dx, ry + dy, rz + dz, (s % 3 === 0 ? PAL.ROOT_CHAR : PAL.ROOT_BLACK), 'timber');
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
