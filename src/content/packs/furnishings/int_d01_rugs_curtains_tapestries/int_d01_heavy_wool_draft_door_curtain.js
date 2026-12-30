/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_heavy_wool_draft_door_curtain.js
 * INT-D01 Slice W4: Heavy Wool Draft Door Curtain (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_heavy_wool_draft_door_curtain';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '防风厚羊毛门帘';
export const displayNameEn = 'Heavy Wool Draft Door Curtain';

const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['tavern', 'lodge', 'cottage']),
  cultures: Object.freeze(['frosthold', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'marches_ironthorn',
  'universal',
  'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function fillPleatColumn(g, x, y, z0, prevZ0, minZ, maxZ, col, mat) {
  const zLo = clamp(prevZ0 === null ? z0 : Math.min(z0, prevZ0), minZ, maxZ);
  const zHi = clamp((prevZ0 === null ? z0 : Math.max(z0, prevZ0)) + 1, minZ, maxZ);
  for (let z = zLo; z <= zHi; z++) {
    g.set(x, y, z, col, mat);
  }
}

function woolShade(x, y, z, pleat) {
  const d1 = Math.sin((x + y) * 0.9) * 0.5 + 0.5;
  const d2 = Math.sin((x - y) * 0.9) * 0.5 + 0.5;
  const quilt = d1 * d2;
  const isStripe = y >= 50 && y <= 52;
  if (isStripe) return mixHex(0x5d281f, 0x9b4534, clamp(0.28 + pleat * 0.58, 0, 1));
  return mixHex(0x2e2a29, 0x6b473a, clamp(0.2 + pleat * 0.45 + quilt * 0.35, 0, 1));
}

function furShade(x, y, z) {
  const tuft = Math.sin(x * 2.1 + y * 1.9 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0x28211b, 0x6e5c4a, clamp(0.25 + tuft * 0.65, 0, 1));
}

function metalShade(x, y, z) {
  const n = Math.sin(x * 2.0 + y * 1.6 + z * 1.4) * 0.5 + 0.5;
  return mixHex(0x23262a, 0x5c626a, clamp(0.28 + n * 0.58, 0, 1));
}

function buildGrid() {
  const W = 38; // 1.1875m
  const H = 64; // 2.0m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const rodY = 60;
  const rodZ = 4;

  // Heavy forged_metal iron ring-bar with wall brackets
  for (let x = 0; x < W; x++) {
    const isEnd = x <= 1 || x >= W - 2;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!isEnd && Math.abs(dy) + Math.abs(dz) > 1) continue;
        g.set(x, rodY + dy, rodZ + dz, metalShade(x, rodY + dy, rodZ + dz), 'forged_metal');
      }
    }
  }
  for (const bx of [3, W - 4]) {
    for (let z = 0; z <= rodZ; z++) {
      g.set(bx, rodY, z, metalShade(bx, rodY, z), 'forged_metal');
      g.set(bx, rodY - 1, z, metalShade(bx, rodY - 1, z), 'forged_metal');
    }
    for (let y = rodY - 4; y <= rodY + 2; y++) {
      g.set(bx, y, 0, metalShade(bx, y, 0), 'forged_metal');
    }
  }

  for (let rx = 4; rx <= W - 5; rx += 4) {
    g.set(rx, rodY + 2, rodZ, metalShade(rx, rodY + 2, rodZ), 'forged_metal');
    g.set(rx, rodY - 2, rodZ, metalShade(rx, rodY - 2, rodZ), 'forged_metal');
    g.set(rx, rodY - 2, rodZ + 1, metalShade(rx, rodY - 2, rodZ + 1), 'forged_metal');
  }

  // Heavy charcoal-russet quilted wool draft curtain, bridged opaque pleats
  for (let y = 0; y <= rodY - 1; y++) {
    const hitchDist = Math.abs(y - 26);
    const cinch = Math.exp(-(hitchDist * hitchDist) / 140);
    const rightLimit = Math.round(W - 4 - cinch * 6.5);
    const isHitchStrap = y >= 25 && y <= 27;

    let prevZ = null;
    for (let x = 3; x <= rightLimit; x++) {
      const u = (x - 3) / Math.max(1, rightLimit - 3);
      const wave = Math.sin(u * Math.PI * 5.0);
      const z0 = clamp(Math.round(4.4 + wave * 1.85 + cinch * 0.5), 1, D - 2);
      const pleat = wave * 0.5 + 0.5;

      if (y <= 4) {
        const bulge = y >= 1 && y <= 3 ? 1 : 0;
        const zLo = clamp((prevZ === null ? z0 : Math.min(z0, prevZ)) - bulge, 0, D - 1);
        const zHi = clamp((prevZ === null ? z0 : Math.max(z0, prevZ)) + 1 + bulge, 0, D - 1);
        for (let z = zLo; z <= zHi; z++) {
          g.set(x, y, z, furShade(x, y, z), 'fur');
        }
      } else {
        fillPleatColumn(g, x, y, z0, prevZ, 1, D - 1, woolShade(x, y, z0, pleat), 'fabric');
      }
      if (isHitchStrap && x >= rightLimit - 5) {
        g.set(x, y, clamp(z0 + 2, 1, D - 1), metalShade(x, y, z0 + 2), 'forged_metal');
      }
      prevZ = z0;
    }
    if (isHitchStrap) {
      for (let x = rightLimit; x <= W - 3; x++) {
        g.set(x, 26, 4, metalShade(x, 26, 4), 'forged_metal');
      }
      for (let z = 0; z <= 4; z++) {
        g.set(W - 3, 26, z, metalShade(W - 3, 26, z), 'forged_metal');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'forged_metal' ? 7 : mk === 'fur' ? 5 : 1) + oz;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    worldRole: 'decoration',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    interiorPlacement,
    worldTags,
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
