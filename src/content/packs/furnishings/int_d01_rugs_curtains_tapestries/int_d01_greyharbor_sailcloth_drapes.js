/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_greyharbor_sailcloth_drapes.js
 * INT-D01 Slice W4: Greyharbor Sailcloth Window Drapes (opaque-pleat + smooth scalloped valance).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_greyharbor_sailcloth_drapes';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港帆布蓝白窗帘';
export const displayNameEn = 'Greyharbor Sailcloth Window Drapes';

const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['harbor_inn', 'shop', 'cottage']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'kingdom_greyharbor_south',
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

function sailShade(x, y, z, pleat) {
  const weave = Math.sin(x * 1.5 + y * 1.2 + z * 1.4) * 0.5 + 0.5;
  const isNavyBand = ((y >= 4 && y <= 6) || (y >= 11 && y <= 12) || y >= 43);
  if (isNavyBand) {
    return mixHex(0x1b2f4c, 0x3b5f8f, clamp(0.25 + pleat * 0.55 + weave * 0.2, 0, 1));
  }
  return mixHex(0xc8c0ae, 0xf2ece0, clamp(0.24 + pleat * 0.52 + weave * 0.24, 0, 1));
}

function ropeShade(x, y, z) {
  const twist = Math.sin(x * 2.2 + y * 2.4 + z * 1.9) * 0.5 + 0.5;
  return mixHex(0x7c5f38, 0xc7a368, clamp(0.28 + twist * 0.62, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.8 + y * 2.1 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe2bc5c, clamp(0.3 + shine * 0.6, 0, 1));
}

function buildGrid() {
  const W = 44; // 1.375m
  const H = 50; // 1.5625m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const rodY = 46;
  const rodZ = 4;

  // Brass maritime rod with oar-blade flared finials
  for (let x = 0; x < W; x++) {
    const isBlade = x <= 3 || x >= W - 4;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!isBlade && Math.abs(dy) + Math.abs(dz) > 1) continue;
        if (isBlade && Math.abs(dz) > 0 && Math.abs(dy) > 1) continue;
        g.set(x, rodY + dy, rodZ + dz, brassShade(x, rodY + dy, rodZ + dz), 'brass');
      }
    }
  }
  for (const bx of [5, 22, 38]) {
    for (let z = 0; z <= rodZ; z++) {
      g.set(bx, rodY, z, brassShade(bx, rodY, z), 'brass');
    }
    for (let y = rodY - 2; y <= rodY + 2; y++) {
      g.set(bx, y, 0, brassShade(bx, y, 0), 'brass');
    }
  }

  // Smooth, continuous scalloped navy sailcloth valance bridging left & right (zero hanging icicles, zero slits)
  let prevValZ = null;
  for (let x = 4; x <= W - 5; x++) {
    const u = (x - 4) / (W - 9);
    const wave = Math.sin(u * Math.PI * 6.0);
    const scallopHemY = Math.round(39.2 + Math.abs(Math.sin(u * Math.PI * 3.0)) * 2.2);
    const zFold = clamp(5 + Math.round(wave * 1.15), 2, D - 2);
    const pleat = wave * 0.5 + 0.5;
    for (let y = scallopHemY; y <= rodY - 1; y++) {
      const col = y === scallopHemY
        ? mixHex(0xc8c0ae, 0xf2ece0, pleat * 0.55)
        : sailShade(x, y, zFold, pleat);
      fillPleatColumn(g, x, y, zFold, prevValZ, 2, D - 1, col, 'fabric');
      if (y === 44 && x % 4 === 0) {
        g.set(x, y, clamp(zFold + 2, 2, D - 1), brassShade(x, y, zFold + 2), 'brass');
      }
    }
    g.set(x, rodY - 1, rodZ, sailShade(x, rodY - 1, rodZ, pleat), 'fabric');
    prevValZ = zFold;
  }

  // Parted bleached-canvas & navy-stripe sailcloth panels cinched by knotted hemp-rope tiebacks (bridged opaque pleats)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 40; y++) {
      const tieDist = Math.abs(y - 19);
      const isRope = y >= 18 && y <= 20;
      const cinch = Math.exp(-(tieDist * tieDist) / 56);
      const innerX = side < 0
        ? Math.round(15 - cinch * 5.6)
        : Math.round(W - 1 - 15 + cinch * 5.6);
      const outerX = side < 0 ? 4 : W - 5;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 4.5);
        const z0 = clamp(Math.round(4.4 + wave * 1.65 + cinch * 0.5), 1, D - 2);
        const pleat = wave * 0.5 + 0.5;
        fillPleatColumn(
          g,
          x,
          y,
          z0,
          prevZ,
          1,
          D - 1,
          isRope ? ropeShade(x, y, z0) : sailShade(x, y, z0, pleat),
          isRope ? 'thatch' : 'fabric'
        );
        if (isRope) {
          g.set(x, y, clamp(z0 + 2, 1, D - 1), ropeShade(x, y, z0 + 2), 'thatch');
        }
        prevZ = z0;
      }
      if (y === 18) {
        const tx = innerX;
        const tz = clamp(6, 1, D - 1);
        for (let ty = 13; ty <= 17; ty++) {
          g.set(tx, ty, tz, ropeShade(tx, ty, tz), 'thatch');
        }
      }
      if (isRope) {
        const hx = side < 0 ? 4 : W - 5;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 19, z, brassShade(hx, 19, z), 'brass');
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
      const sc = (mk === 'brass' ? 7 : mk === 'thatch' ? 5 : 1) + oz;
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
