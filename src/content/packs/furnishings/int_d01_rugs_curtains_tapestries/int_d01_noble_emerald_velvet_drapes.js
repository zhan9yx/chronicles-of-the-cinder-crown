/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_noble_emerald_velvet_drapes.js
 * INT-D01 Slice W4: Noble Emerald Velvet Drapes (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_noble_emerald_velvet_drapes';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '贵族祖母绿丝绒窗帘';
export const displayNameEn = 'Noble Emerald Velvet Drapes';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['parlor', 'study', 'library']),
  cultures: Object.freeze(['morningstar', 'verdant']),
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

function emeraldShade(x, y, z, pleat) {
  const nap = Math.sin(x * 1.15 + y * 0.8 + z * 1.25) * 0.5 + 0.5;
  const dark = 0x0b2a1e;
  const mid = 0x16593d;
  const light = 0x2a8860;
  let c = mixHex(dark, mid, clamp(0.22 + pleat * 0.58 + nap * 0.2, 0, 1));
  c = mixHex(c, light, clamp(pleat * 0.42 + (y / 67) * 0.14 - 0.16, 0, 1));
  return c;
}

function goldSilkShade(x, y, z) {
  const sheen = Math.sin(x * 2.0 + y * 1.9 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x9a7828, 0xe8c766, clamp(0.32 + sheen * 0.58, 0, 1));
}

function walnutShade(x, y, z) {
  const grain = Math.sin(x * 0.7 + y * 1.9 + z * 1.1) * 0.5 + 0.5;
  return mixHex(0x28180e, 0x52321d, clamp(0.25 + grain * 0.65, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.8 + y * 2.1 + z * 1.4) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe4bd5a, clamp(0.3 + shine * 0.6, 0, 1));
}

function buildGrid() {
  const W = 50;
  const H = 67;
  const D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Carved dark walnut cornice box header with brass trim molding (y = 60..66)
  for (let x = 1; x < W - 1; x++) {
    for (let y = 60; y <= 66; y++) {
      const zMax = y === 66 ? 9 : y === 65 ? 8 : y >= 61 ? 7 : 6;
      const isCrownBrass = y === 65 || y === 61;
      for (let z = 0; z <= zMax; z++) {
        if (y >= 61 && y <= 64 && z >= 1 && z <= 4 && x > 3 && x < W - 4) continue;
        const isFront = z === zMax;
        if (isFront && isCrownBrass) {
          g.set(x, y, z, brassShade(x, y, z), 'brass');
        } else {
          g.set(x, y, z, walnutShade(x, y, z), 'timber');
        }
      }
    }
    if (x % 12 === 6) {
      g.set(x, 63, 8, brassShade(x, 63, 8), 'brass');
      g.set(x, 62, 8, brassShade(x, 62, 8), 'brass');
      if (x + 1 < W - 1) g.set(x + 1, 63, 8, brassShade(x + 1, 63, 8), 'brass');
    }
  }

  // Parted floor-length emerald velvet drapes with gold silk brocade inner borders (strictly behind valance in z = 1..5)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 59; y++) {
      const tieDist = Math.abs(y - 26);
      const isTie = y >= 25 && y <= 27;
      const cinch = Math.exp(-(tieDist * tieDist) / 96);
      const innerX = side < 0
        ? Math.round(16 - cinch * 6.2)
        : Math.round(W - 1 - 16 + cinch * 6.2);
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 5.5);
        const z0 = clamp(Math.round(2.5 + wave * 1.4 + cinch * 0.3), 1, 4);
        const pleat = wave * 0.5 + 0.5;
        const isInnerBorder = side < 0 ? x >= xEnd - 1 : x <= xStart + 1;
        const isHem = y <= 1;
        const useSilk = isTie || isInnerBorder || isHem;
        fillPleatColumn(
          g,
          x,
          y,
          z0,
          prevZ,
          1,
          5,
          useSilk ? goldSilkShade(x, y, z0) : emeraldShade(x, y, z0, pleat),
          useSilk ? 'silk' : 'fabric'
        );
        if (isTie) {
          g.set(x, y, clamp(z0 + 1, 1, 5), goldSilkShade(x, y, z0 + 1), 'silk');
        }
        prevZ = z0;
      }
      if (isTie) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 26, z, brassShade(hx, 26, z), 'brass');
        }
      }
    }
  }

  // Triple festoon swag valance proud in +Z (z = 6..8) in front of side drapes (zero bleed-through)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const u = (x - 3) / (W - 7);
    const swag = Math.abs(Math.sin(u * Math.PI * 3.0));
    const hemY = Math.round(52 + (1 - swag) * 3.5 - swag * 1.8);
    const zWave = clamp(6 + Math.round((Math.sin(u * Math.PI * 10.0) * 0.5 + 0.5) * 1.2), 6, 7);
    for (let y = hemY; y <= 60; y++) {
      const isTrim = y <= hemY + 1;
      const pleat = Math.sin(u * Math.PI * 10.0) * 0.5 + 0.5;
      fillPleatColumn(
        g,
        x,
        y,
        zWave,
        prevValZ,
        6,
        8,
        isTrim ? goldSilkShade(x, y, zWave) : emeraldShade(x, y, zWave, pleat),
        isTrim ? 'silk' : 'fabric'
      );
      if (y === 60) {
        g.set(x, y, 5, emeraldShade(x, y, 5, pleat), 'fabric');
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
      const sc = (mk === 'brass' ? 9 : mk === 'timber' ? 7 : mk === 'silk' ? 5 : 1) + oz;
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
