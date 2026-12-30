/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_emerald_sheer_vine_curtain.js
 * INT-D01 Slice W4: Emerald Sheer Vine Embroidered Curtain (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_emerald_sheer_vine_curtain';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠薄纱藤绣窗帘';
export const displayNameEn = 'Emerald Sheer Vine Embroidered Curtain';

const MATERIAL_KEYS = Object.freeze(['silk', 'timber', 'foliage']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['sanctuary', 'parlor', 'bedroom']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'concord_emerald_bough',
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

function silkShade(x, y, z, pleat) {
  const sheen = Math.sin(x * 1.4 + y * 1.0 + z * 1.3) * 0.5 + 0.5;
  const dark = 0x7ca695;
  const mid = 0xb8d9ca;
  const light = 0xe8efe6;
  let c = mixHex(dark, mid, clamp(0.24 + pleat * 0.48 + sheen * 0.28, 0, 1));
  c = mixHex(c, light, clamp((y / 62) * 0.34 + pleat * 0.32 - 0.14, 0, 1));
  return c;
}

function barkShade(x, y, z) {
  const grain = Math.sin(x * 1.0 + y * 2.0 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x3f2d1e, 0x78593c, clamp(0.25 + grain * 0.65, 0, 1));
}

function leafShade(x, y, z) {
  const n = Math.sin(x * 2.1 + y * 1.8 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0x285e36, 0x62ab67, clamp(0.25 + n * 0.65, 0, 1));
}

function buildGrid() {
  const W = 46; // 1.4375m
  const H = 62; // 1.9375m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const baseRodY = 57;
  const rodZ = 4;

  // Curved living-bough timber branch rod with wall brackets & foliage clusters
  for (let x = 0; x < W; x++) {
    const u = x / (W - 1);
    const boughY = Math.round(baseRodY + Math.sin(u * Math.PI) * 2.2 + Math.sin(u * Math.PI * 3.0) * 0.6);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dy) + Math.abs(dz) > 1) continue;
        g.set(x, boughY + dy, rodZ + dz, barkShade(x, boughY + dy, rodZ + dz), 'timber');
      }
    }
    if (x % 5 === 2 || x === 1 || x === W - 2) {
      for (let lx = -1; lx <= 1; lx++) {
        for (let ly = 0; ly <= 2; ly++) {
          const xx = clamp(x + lx, 0, W - 1);
          const yy = clamp(boughY + ly + 1, 0, H - 1);
          const zz = clamp(rodZ + (lx === 0 ? 1 : 0), 0, D - 1);
          if (Math.abs(lx) + ly <= 2) {
            g.set(xx, yy, zz, leafShade(xx, yy, zz), 'foliage');
          }
        }
      }
    }
    if (x === 6 || x === 23 || x === 39) {
      for (let z = 0; z <= rodZ; z++) {
        g.set(x, boughY, z, barkShade(x, boughY, z), 'timber');
      }
    }
  }

  // Smooth continuous draped silk valance bridging both panels cleanly (zero slits)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const u = x / (W - 1);
    const boughY = Math.round(baseRodY + Math.sin(u * Math.PI) * 2.2 + Math.sin(u * Math.PI * 3.0) * 0.6);
    const hemY = 51 + Math.round(Math.sin(u * Math.PI) * 2.5);
    const wave = Math.sin(x * 0.58);
    const zFold = clamp(5 + Math.round(wave * 1.1), 2, D - 2);
    const pleat = wave * 0.5 + 0.5;
    for (let y = hemY; y <= boughY - 1; y++) {
      fillPleatColumn(g, x, y, zFold, prevValZ, 2, D - 1, silkShade(x, y, zFold, pleat), 'silk');
    }
    g.set(x, boughY - 1, rodZ, silkShade(x, boughY - 1, rodZ, pleat), 'silk');
    prevValZ = zFold;
  }

  // Twin asymmetrical airy celadon/ivory silk curtains with bridged opaque pleats & +1v climbing vine
  for (const side of [-1, 1]) {
    const tieY = side < 0 ? 22 : 27;
    for (let y = 0; y <= 52; y++) {
      const tieDist = Math.abs(y - tieY);
      const isTie = tieDist <= 1;
      const cinch = Math.exp(-(tieDist * tieDist) / 70);
      const innerX = side < 0
        ? Math.round(16 - cinch * 5.8)
        : Math.round(W - 1 - 16 + cinch * 5.8);
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 5.0);
        const z0 = clamp(Math.round(4.5 + wave * 1.65 + cinch * 0.5), 1, D - 2);
        const pleat = wave * 0.5 + 0.5;
        fillPleatColumn(
          g,
          x,
          y,
          z0,
          prevZ,
          1,
          D - 1,
          isTie ? leafShade(x, y, z0) : silkShade(x, y, z0, pleat),
          isTie ? 'foliage' : 'silk'
        );
        const vineX = (xStart + xEnd) / 2 + Math.sin(y * 0.24) * 3.0;
        if (Math.abs(x - vineX) < 0.75 || isTie) {
          g.set(x, y, clamp(z0 + 2, 1, D - 1), leafShade(x, y, z0 + 2), 'foliage');
        }
        prevZ = z0;
      }
      if (isTie) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, tieY, z, barkShade(hx, tieY, z), 'timber');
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
      const sc = (mk === 'timber' ? 7 : mk === 'foliage' ? 5 : 1) + oz;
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
