/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_embroidered_folding_room_screen.js
 * INT-D03 Slice W4: Embroidered Three-Panel Folding Screen (zig-zag 3D accordion folds).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_embroidered_folding_room_screen';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '刺绣三折木框屏风';
export const displayNameEn = 'Embroidered Three-Panel Folding Screen';

const MATERIAL_KEYS = Object.freeze(['timber', 'silk', 'fabric', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['bedroom', 'parlor', 'inn_room']),
  cultures: Object.freeze(['morningstar', 'verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'seating_furniture',
  'kingdom_morningstar',
  'concord_emerald_bough',
  'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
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

function walnutShade(x, y, z) {
  const n = Math.sin(x * 0.9 + y * 1.8 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x28170e, 0x56341f, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.32 + s * 0.6, 0, 1));
}

function panelArt(lx, y, panelIdx) {
  const u = lx / 7;
  const v = (y - 3) / 22;
  // Distant mountain silhouette at bottom
  const mtn = 0.28 + Math.sin(u * Math.PI * 2 + panelIdx) * 0.12;
  if (v < mtn) {
    return { hex: mixHex(0x2b4a3e, 0x537a66, v * 1.8 + 0.2), mat: 'fabric' };
  }
  // Blossom branch motif curving across center panel & neighbors
  const branchY = 0.55 + Math.sin((u + panelIdx * 0.5) * Math.PI) * 0.16;
  if (Math.abs(v - branchY) < 0.05) {
    return { hex: mixHex(0x4f3524, 0x7c5439, 0.5), mat: 'fabric' };
  }
  const isBlossom = ((lx + y + panelIdx * 3) % 5 === 0) && Math.abs(v - branchY) < 0.18;
  if (isBlossom) {
    return { hex: mixHex(0xc96f7b, 0xf2b5bc, 0.6), mat: 'silk' };
  }
  // Crane / golden sun accent on center panel
  if (panelIdx === 1 && Math.hypot(lx - 3.5, y - 20) < 2.1) {
    return { hex: mixHex(0xcca241, 0xf5dc8a, 0.65), mat: 'silk' };
  }
  // Warm parchment-jade silk background
  return { hex: mixHex(0xc8bda0, 0xebe3cd, clamp(0.25 + v * 0.65, 0, 1)), mat: 'silk' };
}

function buildGrid() {
  const W = 24; // 1.50m
  const H = 28; // 1.75m
  const D = 6;  // 0.375m (3D zig-zag accordion depth)
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // 3 panels angled alternately across z = 0..5 (zig-zag accordion folds!)
  let prevZ = null;
  for (let x = 0; x < W; x++) {
    const panelIdx = Math.floor(x / 8); // 0, 1, 2
    const lx = x % 8;
    // Zig-zag Z profile: 0->5, 5->0, 0->5 (smooth integer step)
    const zFloat = panelIdx === 0
      ? (lx / 7) * 5
      : panelIdx === 1
        ? 5 - (lx / 7) * 5
        : (lx / 7) * 5;
    const z0 = Math.round(zFloat);
    const zLo = prevZ === null ? z0 : Math.min(z0, prevZ);
    const zHi = prevZ === null ? z0 : Math.max(z0, prevZ);
    const isStile = lx === 0 || lx === 7;
    const isHinge = (x === 7 || x === 8 || x === 15 || x === 16);

    for (let z = zLo; z <= zHi; z++) {
      // Brass feet grounded at y=0
      if (isStile) {
        g.set(x, 0, z, brassShade(x, 0, z), 'brass');
        g.set(x, 1, z, walnutShade(x, 1, z), 'timber');
      } else {
        g.set(x, 1, z, walnutShade(x, 1, z), 'timber');
      }
      // Solid panel frames & inset embroidered silk/fabric panels (y=2..26)
      for (let y = 2; y <= 26; y++) {
        const isRail = y === 2 || y === 3 || y === 9 || y === 25 || y === 26;
        if (isHinge && (y === 6 || y === 14 || y === 22)) {
          g.set(x, y, z, brassShade(x, y, z), 'brass');
        } else if (isStile || isRail) {
          g.set(x, y, z, walnutShade(x, y, z), 'timber');
        } else if (y < 9) {
          // Lower carved fabric dado panel
          const isMotif = (lx + y) % 3 === 0;
          g.set(x, y, z, isMotif ? mixHex(0x6b4f34, 0x99734c, 0.55) : mixHex(0x3a2a1f, 0x5c4330, 0.55), 'fabric');
        } else {
          const art = panelArt(lx, y, panelIdx);
          g.set(x, y, z, art.hex, art.mat);
        }
      }
      // Arched crest on center of each panel (y=27)
      if (lx >= 2 && lx <= 5) {
        g.set(x, 27, z, walnutShade(x, 27, z), 'timber');
      }
    }
    prevZ = z0;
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
      const sc = (mk === 'brass' ? 9 : mk === 'fabric' ? 7 : mk === 'silk' ? 5 : 1) + oy;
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
