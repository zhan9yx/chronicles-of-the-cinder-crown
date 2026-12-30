/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_carved_oak_door_pelmet.js
 * INT-D01 Slice W4: Carved Oak Door Pelmet Valance (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_carved_oak_door_pelmet';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '雕花橡木门楣帷幔';
export const displayNameEn = 'Carved Oak Door Pelmet Valance';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['parlor', 'tavern', 'manor_hall']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'kingdom_morningstar',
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

function oakShade(x, y, z) {
  const grain = Math.sin(x * 0.75 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x472d18, 0x805633, clamp(0.25 + grain * 0.65, 0, 1));
}

function burgundyShade(x, y, z, pleat) {
  const nap = Math.sin(x * 1.2 + y * 0.8 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x3a0f18, 0x862436, clamp(0.22 + pleat * 0.58 + nap * 0.2, 0, 1));
}

function goldSilkShade(x, y, z) {
  const sheen = Math.sin(x * 1.9 + y * 2.1 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0xa37c26, 0xebc65f, clamp(0.32 + sheen * 0.58, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.8 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe4be5c, clamp(0.3 + shine * 0.6, 0, 1));
}

function buildGrid() {
  const W = 45; // 1.40625m
  const H = 66; // 2.0625m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Architectural carved oak over-door cornice pelmet (+4v stepped crown molding)
  for (let x = 0; x < W; x++) {
    for (let y = 58; y <= 65; y++) {
      const zMax = y === 65 ? 9 : y === 64 ? 8 : y >= 60 ? 7 : 6;
      for (let z = 0; z <= zMax; z++) {
        if (y >= 59 && y <= 63 && z >= 1 && z <= 4 && x >= 3 && x <= W - 4) continue;
        g.set(x, y, z, oakShade(x, y, z), 'timber');
      }
    }
    if (x % 11 === 5 && x >= 5 && x <= W - 6) {
      g.set(x, 62, 8, brassShade(x, 62, 8), 'brass');
      g.set(x, 61, 8, brassShade(x, 61, 8), 'brass');
      g.set(x + 1, 62, 8, brassShade(x + 1, 62, 8), 'brass');
    }
  }

  // Carved acanthus corbel brackets under ends of cornice
  for (const cx of [1, 2, W - 3, W - 2]) {
    for (let y = 52; y <= 57; y++) {
      const step = Math.floor((y - 52) / 2);
      for (let z = 0; z <= 3 + step; z++) {
        g.set(cx, y, z, oakShade(cx, y, z), 'timber');
      }
    }
  }

  // Full-height pleated side cascade tails draping down both sides of doorway to y = 0 (strictly behind valance in z = 1..5)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 57; y++) {
      const tieDist = Math.abs(y - 24);
      const isTie = y >= 23 && y <= 25;
      const cinch = Math.exp(-(tieDist * tieDist) / 80);
      const innerX = side < 0
        ? Math.round(12 - cinch * 3.8)
        : Math.round(W - 1 - 12 + cinch * 3.8);
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 4.5);
        const z0 = clamp(Math.round(2.5 + wave * 1.35), 1, 4);
        const pleat = wave * 0.5 + 0.5;
        const isEdge = side < 0 ? x === xEnd : x === xStart;
        const useSilk = isTie || isEdge || y <= 1;
        fillPleatColumn(
          g,
          x,
          y,
          z0,
          prevZ,
          1,
          5,
          useSilk ? goldSilkShade(x, y, z0) : burgundyShade(x, y, z0, pleat),
          useSilk ? 'silk' : 'fabric'
        );
        prevZ = z0;
      }
      if (isTie) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 24, z, brassShade(hx, 24, z), 'brass');
        }
      }
    }
  }

  // Arched swagged burgundy/gold silk+fabric lambrequin valance proud in +Z (z = 6..8, zero bleed-through)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const u = (x - 3) / (W - 7);
    const arch = Math.sin(u * Math.PI);
    const hemY = Math.round(49 + arch * 4.5);
    const zWave = clamp(6 + Math.round((Math.sin(u * Math.PI * 8.0) * 0.5 + 0.5) * 1.2), 6, 7);
    for (let y = hemY; y <= 58; y++) {
      const isTrim = y <= hemY + 1;
      const pleat = Math.sin(u * Math.PI * 8.0) * 0.5 + 0.5;
      fillPleatColumn(
        g,
        x,
        y,
        zWave,
        prevValZ,
        6,
        8,
        isTrim ? goldSilkShade(x, y, zWave) : burgundyShade(x, y, zWave, pleat),
        isTrim ? 'silk' : 'fabric'
      );
      if (y === 58) {
        g.set(x, y, 5, burgundyShade(x, y, 5, pleat), 'fabric');
      }
    }
    prevValZ = zWave;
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
      const sc = (mk === 'brass' ? 9 : mk === 'silk' ? 7 : mk === 'timber' ? 5 : 1) + oz;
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
