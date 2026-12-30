/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_noble_crimson_velvet_drapes.js
 * INT-D01 Slice W4: Noble Crimson Velvet Drapes (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_noble_crimson_velvet_drapes';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '贵族绯红天鹅绒落地帘';
export const displayNameEn = 'Noble Crimson Velvet Drapes';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'bedroom']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'kingdom_morningstar',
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

function velvetShade(x, y, z, pleat) {
  const nap = Math.sin(x * 1.1 + y * 0.7 + z * 1.3) * 0.5 + 0.5;
  const dark = 0x3b0912;
  const mid = 0x7a1424;
  const light = 0xb52438;
  let c = mixHex(dark, mid, clamp(0.24 + pleat * 0.56 + nap * 0.2, 0, 1));
  c = mixHex(c, light, clamp(pleat * 0.45 + (y / 67) * 0.16 - 0.18, 0, 1));
  return c;
}

function goldSilkShade(x, y, z) {
  const sheen = Math.sin(x * 1.9 + y * 2.1 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0x9f7a24, 0xe8c45e, clamp(0.32 + sheen * 0.58, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.7 + y * 2.3 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe8c15d, clamp(0.3 + shine * 0.62, 0, 1));
}

function buildGrid() {
  const W = 50; // 1.5625m
  const H = 67; // 2.09375m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const rodY = 63;
  const rodZ = 4;

  // Gilded brass finial rod & wall brackets
  for (let x = 0; x < W; x++) {
    const isBall = x <= 2 || x >= W - 3;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!isBall && Math.abs(dy) + Math.abs(dz) > 1) continue;
        if (isBall && Math.hypot(dy, dz) > 1.5) continue;
        g.set(x, rodY + dy, rodZ + dz, brassShade(x, rodY + dy, rodZ + dz), 'brass');
      }
    }
  }
  for (const bx of [6, 25, 43]) {
    for (let z = 0; z <= rodZ; z++) {
      g.set(bx, rodY, z, brassShade(bx, rodY, z), 'brass');
      g.set(bx, rodY - 1, z, brassShade(bx, rodY - 1, z), 'brass');
    }
    for (let y = rodY - 4; y <= rodY + 2; y++) {
      g.set(bx, y, 0, brassShade(bx, y, 0), 'brass');
    }
  }

  // Sculpted royal swagged valance pelmet across top (continuous, zero slits)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const u = (x - 3) / (W - 7);
    const swagArch = Math.abs(Math.sin(u * Math.PI * 2.0));
    const hemY = Math.round(52 + (1 - swagArch) * 3.5 - swagArch * 1.8);
    const zWave = clamp(6 + Math.round(Math.sin(u * Math.PI * 10.0) * 1.3), 3, D - 2);
    for (let y = hemY; y <= rodY; y++) {
      const distFromHem = y - hemY;
      const isTrim = distFromHem <= 1;
      const pleat = Math.sin(u * Math.PI * 10.0 + distFromHem * 0.15) * 0.5 + 0.5;
      const zShift = clamp(zWave - (distFromHem > 7 ? 1 : 0), 3, D - 2);
      const pShift = prevValZ === null ? null : clamp(prevValZ - (distFromHem > 7 ? 1 : 0), 3, D - 2);
      fillPleatColumn(
        g,
        x,
        y,
        zShift,
        pShift,
        3,
        D - 1,
        isTrim ? goldSilkShade(x, y, zShift) : velvetShade(x, y, zShift, pleat),
        isTrim ? 'silk' : 'fabric'
      );
    }
    g.set(x, rodY, rodZ + 2, brassShade(x, rodY, rodZ + 2), 'brass');
    prevValZ = zWave;
  }

  // Parted floor-length crimson velvet drapes (6..7v Z relief, bridged opaque pleats) grounded at y=0
  for (const side of [-1, 1]) {
    for (let y = 0; y <= rodY - 1; y++) {
      const tieDist = Math.abs(y - 25);
      const isTie = y >= 24 && y <= 26;
      const cinch = Math.exp(-(tieDist * tieDist) / 90);
      const innerX = side < 0
        ? Math.round(16 - cinch * 6.5)
        : Math.round(W - 1 - 16 + cinch * 6.5);
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 5.5);
        const z0 = clamp(Math.round(4.5 + wave * 2.0 + cinch * 0.5), 1, D - 2);
        const pleat = wave * 0.5 + 0.5;
        const isInnerBorder = side < 0 ? x >= xEnd - 1 : x <= xStart + 1;
        const isHemTrim = y <= 1;
        const useSilk = isTie || isInnerBorder || isHemTrim;
        fillPleatColumn(
          g,
          x,
          y,
          z0,
          prevZ,
          1,
          D - 1,
          useSilk ? goldSilkShade(x, y, z0) : velvetShade(x, y, z0, pleat),
          useSilk ? 'silk' : 'fabric'
        );
        if (isTie) {
          g.set(x, y, clamp(z0 + 2, 1, D - 1), goldSilkShade(x, y, z0 + 2), 'silk');
        }
        prevZ = z0;
      }

      if (y === 24) {
        const tx = innerX;
        const tz = clamp(6, 1, D - 1);
        for (let ty = 17; ty <= 23; ty++) {
          g.set(tx, ty, tz, goldSilkShade(tx, ty, tz), 'silk');
          if (ty <= 19) {
            const ox = tx + side;
            if (ox >= 0 && ox < W) g.set(ox, ty, tz, goldSilkShade(ox, ty, tz), 'silk');
          }
        }
      }
      if (isTie) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 25, z, brassShade(hx, 25, z), 'brass');
        }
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
      const sc = (mk === 'brass' ? 7 : mk === 'silk' ? 5 : 1) + oz;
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
