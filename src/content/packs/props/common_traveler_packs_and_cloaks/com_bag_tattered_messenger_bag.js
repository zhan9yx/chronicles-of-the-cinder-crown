import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_tattered_messenger_bag';
export const DISPLAY_NAME_EN = 'Buckled Canvas Messenger Bag';
export const DISPLAY_NAME_ZH = '搭扣旧帆布斜包';
export const CATEGORY = 'garment';
export const HOST_SLOT = 'waist_ornament';
export const VOXEL_SIZE = 0.0625;

export const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass', 'thatch']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['waist_ornament', 'pelvis']),
    tags: Object.freeze(['common_everyday', 'garment', 'messenger_bag', 'satchel']),
  }),
});

export const garmentMeta = Object.freeze({
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) / 4294967295;
}
function shadeHex(hex, delta) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(delta), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(delta), 0, 255);
  const b = clamp((hex & 255) + Math.round(delta), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 17, H = 15, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Worn canvas messenger bag body on right hip (x=10..15, y=0..6, z=2..9)
  for (let y = 0; y <= 6; y++) {
    for (let z = 2; z <= 9; z++) {
      for (let x = 10; x <= 15; x++) {
        // Stepped frayed bottom hem notches
        if (y === 0 && (z === 2 || z === 9 || (z === 5 && x === 15))) continue;
        // Slightly hollow upper interior inside shell
        const isInterior = (y >= 2 && y <= 5 && x >= 11 && x <= 13 && z >= 3 && z <= 8);
        if (isInterior) continue;
        const j = (hash3(x, y, z) - 0.5) * 18;
        const isPatch = (x >= 14 && y >= 1 && y <= 2 && z >= 7 && z <= 8);
        if (isPatch) {
          g.set(x, y, z, shadeHex(0x6c6556, j), 'thatch');
        } else {
          g.set(x, y, z, shadeHex(y === 0 ? 0x8a7d65 : 0xa59678, j), 'fabric');
        }
      }
    }
  }

  // Overlapping +1-voxel proud top flap folded down outer face (+X)
  for (let z = 2; z <= 9; z++) {
    for (let x = 10; x <= 15; x++) {
      g.set(x, 6, z, shadeHex(0x9a8b6f, (hash3(x, 6, z) - 0.5) * 14), 'fabric');
    }
    for (let y = 4; y <= 5; y++) {
      g.set(16, y, z, shadeHex(0x918266, (hash3(16, y, z) - 0.5) * 14), 'fabric');
    }
  }

  // Twin fur leather closure straps & brass buckles on outer flap face
  for (const sz of [3, 8]) {
    for (let y = 2; y <= 5; y++) {
      g.set(16, y, sz, shadeHex(y === 3 ? 0xd4a442 : 0x5c3b23, (hash3(16, y, sz) - 0.5) * 12), y === 3 ? 'brass' : 'fur');
    }
    g.set(15, 6, sz, shadeHex(0x5c3b23, 0), 'fur');
  }

  // Arched cross-torso shoulder strap curving up over left shoulder (hollow open interior, 6-connected)
  const steps = 40;
  let prevX = null, prevY = null, prevZF = null, prevZB = null;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = Math.round(12.5 - t * 10.5);
    const sy = Math.round(6 + Math.sin(t * Math.PI) * 7.2);
    const szF = Math.round(8.2 - t * 2.2);
    const szB = Math.round(2.8 + t * 2.2);
    const j = (hash3(sx, sy, szF) - 0.5) * 14;
    const mat = i % 5 === 0 ? 'fur' : 'fabric';
    const col = shadeHex(i % 5 === 0 ? 0x5a3a22 : 0x7a6d56, j);
    g.set(sx, sy, szF, col, mat);
    g.set(sx, sy, szB, col, mat);
    if (prevX !== null) {
      if (sx !== prevX) {
        g.set(prevX, sy, szF, col, mat);
        g.set(prevX, sy, szB, col, mat);
      }
      if (szF !== prevZF) g.set(sx, prevY, prevZF, col, mat);
      if (szB !== prevZB) g.set(sx, prevY, prevZB, col, mat);
    }
    prevX = sx; prevY = sy; prevZF = szF; prevZB = szB;
  }
  // Anchor strap ends solidly into bag top & close lower cross-body loop into lower-side gussets
  for (let z = 4; z <= 7; z++) {
    g.set(2, 6, z, shadeHex(0x5c3c24, 0), 'fur');
  }
  for (let z = 3; z <= 8; z++) {
    g.set(12, 6, z, shadeHex(0x5c3c24, 0), 'fur');
    g.set(13, 6, z, shadeHex(0x5c3c24, 0), 'fur');
  }
  const bridgeLoop = (x0, y0, z0, x1, y1, z1, mat = 'fur') => {
    let x = x0, y = y0, z = z0;
    const paint = () => g.set(x, y, z, shadeHex(mat === 'fur' ? 0x5c3c24 : 0x7a6d56, (hash3(x, y, z) - 0.5) * 14), mat);
    paint();
    while (x !== x1) { x += x1 > x ? 1 : -1; paint(); }
    while (y !== y1) { y += y1 > y ? 1 : -1; paint(); }
    while (z !== z1) { z += z1 > z ? 1 : -1; paint(); }
  };
  // Close front & rear lower cross-body strap halves continuously into x=10 lower gussets
  let plx = 2, ply = 6, plzf = 7, plzb = 4;
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const lx = Math.round(2 + t * 8);
    const ly = Math.round(6 - Math.sin(t * Math.PI * 0.5) * 4);
    const lzf = Math.round(7 + t * 2);
    const lzb = Math.round(4 - t * 2);
    const mat = i % 4 === 0 ? 'fur' : 'fabric';
    bridgeLoop(plx, ply, plzf, lx, ly, lzf, mat);
    bridgeLoop(plx, ply, plzb, lx, ly, lzb, mat);
    plx = lx; ply = ly; plzf = lzf; plzb = lzb;
  }
  // 3D gusset beveling & stitched seam relief along x=10 back wall
  for (let y = 1; y <= 5; y++) {
    g.set(10, y, 2, shadeHex(0x6b5a42, y % 2 === 0 ? 10 : -8), 'fur');
    g.set(10, y, 9, shadeHex(0x6b5a42, y % 2 === 0 ? 10 : -8), 'fur');
  }
  for (let z = 3; z <= 8; z++) {
    g.set(10, 1, z, shadeHex(0x7d6f58, z % 2 === 0 ? 8 : -8), 'fabric');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) {
          const matId = (best >>> 24) & 0xff;
          dst.set(x, y, z, best & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  hostSlot: HOST_SLOT,
  voxelSizeMeters: VOXEL_SIZE,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  garmentMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
