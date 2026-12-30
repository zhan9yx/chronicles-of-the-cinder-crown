/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_cottage_linen_half_curtain.js
 * INT-D01 Slice W4: Cottage Linen Cafe Half-Curtain (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_cottage_linen_half_curtain';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '村舍亚麻半高窗帘';
export const displayNameEn = 'Cottage Linen Cafe Half-Curtain';

const MATERIAL_KEYS = Object.freeze(['fabric', 'timber', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['cottage', 'kitchen', 'bakery']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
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

function pineShade(x, y, z) {
  const grain = Math.sin(x * 0.9 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x8a653f, 0xc39a68, clamp(0.25 + grain * 0.65, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.7 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x585e64, clamp(0.28 + n * 0.55, 0, 1));
}

function linenShade(x, y, z, pleat) {
  const weave = Math.sin(x * 1.7 + y * 1.3 + z * 1.5) * 0.5 + 0.5;
  const isBlueStripe = ((x % 6) + 6) % 6 < 2;
  const isHemStripe = y === 3 || y === 4;
  if (isBlueStripe || isHemStripe) {
    return mixHex(0x3a5b82, 0x6f96c4, clamp(0.25 + pleat * 0.55 + weave * 0.2, 0, 1));
  }
  return mixHex(0xc8bda8, 0xf2eadb, clamp(0.24 + pleat * 0.52 + weave * 0.24, 0, 1));
}

function buildGrid() {
  const W = 39; // 1.21875m
  const H = 37; // 1.15625m
  const D = 8;  // 0.25m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Slim rustic pine side stiles + top header connecting upper valance to cafe rod (comps = 1)
  for (let y = 0; y <= H - 1; y++) {
    for (const sx of [0, 1, W - 2, W - 1]) {
      for (let z = 0; z <= 2; z++) {
        g.set(sx, y, z, pineShade(sx, y, z), 'timber');
      }
    }
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z <= 3; z++) {
      g.set(x, H - 1, z, pineShade(x, H - 1, z), 'timber');
      g.set(x, H - 2, z, pineShade(x, H - 2, z), 'timber');
      g.set(x, 0, z <= 1 ? z : 1, pineShade(x, 0, z), 'timber');
    }
  }

  // Smooth continuous scalloped linen valance (y = 28..34, bridged opaque pleats)
  let prevValZ = null;
  for (let x = 2; x <= W - 3; x++) {
    const wave = Math.sin(x * 0.58);
    const hemY = 29 + Math.round(Math.abs(Math.sin(((x - 2) / (W - 5)) * Math.PI * 3.0)) * 1.6);
    const zFold = clamp(4 + Math.round(wave * 1.25), 2, D - 2);
    const pleat = wave * 0.5 + 0.5;
    for (let y = hemY; y <= 34; y++) {
      fillPleatColumn(g, x, y, zFold, prevValZ, 2, D - 1, linenShade(x, y, zFold, pleat), 'fabric');
    }
    g.set(x, 35, 3, pineShade(x, 35, 3), 'timber');
    g.set(x, 34, 3, linenShade(x, 34, 3, pleat), 'fabric');
    prevValZ = zFold;
  }

  // Mid-height wrought iron cafe rod (y = 19) anchored to side stiles
  const cafeY = 19;
  const cafeZ = 4;
  for (let x = 1; x <= W - 2; x++) {
    g.set(x, cafeY, cafeZ, ironShade(x, cafeY, cafeZ), 'iron');
    if (x === 1 || x === W - 2 || x === Math.floor(W / 2)) {
      for (let z = 0; z <= cafeZ; z++) {
        g.set(x, cafeY, z, ironShade(x, cafeY, z), 'iron');
      }
    }
  }

  // Twin gathered cream/blue-stripe linen half-curtains with bridged opaque pleats grounded at y = 0..19
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? 2 : 21;
    const xEnd = side < 0 ? 17 : W - 3;
    let prevZ = null;
    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - xStart) / Math.max(1, xEnd - xStart);
      const wave = Math.sin(u * Math.PI * 4.5);
      const z0 = clamp(Math.round(4.1 + wave * 1.45), 1, D - 2);
      const pleat = wave * 0.5 + 0.5;
      if (x % 3 === 0) {
        g.set(x, cafeY + 1, cafeZ, ironShade(x, cafeY + 1, cafeZ), 'iron');
        g.set(x, cafeY, cafeZ + 1, ironShade(x, cafeY, cafeZ + 1), 'iron');
      }
      for (let y = 0; y <= cafeY - 1; y++) {
        fillPleatColumn(g, x, y, z0, prevZ, 1, D - 1, linenShade(x, y, z0, pleat), 'fabric');
      }
      g.set(x, cafeY - 1, cafeZ, linenShade(x, cafeY - 1, cafeZ, pleat), 'fabric');
      prevZ = z0;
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
      const sc = (mk === 'iron' ? 7 : mk === 'timber' ? 5 : 1) + oz;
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
