/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_copperanvil_bronze_rod_drape.js
 * INT-D01 Slice W4: Copperanvil Bronze-Rod Heavy Drape (opaque-pleat + smooth scalloped valance).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_copperanvil_bronze_rod_drape';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧青铜杆厚绒帘';
export const displayNameEn = 'Copperanvil Bronze-Rod Heavy Drape';

const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['guild_hall', 'study', 'manor_hall']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'commonwealth_copperanvil',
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

function drapeShade(x, y, z, pleat) {
  const nap = Math.sin(x * 1.2 + y * 0.8 + z * 1.3) * 0.5 + 0.5;
  const isGeometricBand = (y >= 4 && y <= 6) || (y >= 51 && y <= 53);
  if (isGeometricBand) {
    const fret = ((x + y) % 4 === 0 || (x - y) % 4 === 0) ? 1 : 0;
    return fret
      ? mixHex(0xb85826, 0xeb8d44, clamp(0.3 + pleat * 0.55, 0, 1))
      : mixHex(0x28211f, 0x4b3f3a, clamp(0.25 + pleat * 0.55, 0, 1));
  }
  return mixHex(0x262120, 0x5d4c42, clamp(0.22 + pleat * 0.56 + nap * 0.22, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.8 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x886122, 0xd9a84e, clamp(0.3 + shine * 0.62, 0, 1));
}

function forgedShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.6 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x24272b, 0x565d66, clamp(0.28 + n * 0.56, 0, 1));
}

function buildGrid() {
  const W = 46; // 1.4375m
  const H = 62; // 1.9375m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const rodY = 58;
  const rodZ = 4;

  // Heavy hexagonal brass & forged_metal gear-finial rod with riveted brackets
  for (let x = 0; x < W; x++) {
    const isGear = x <= 2 || x >= W - 3;
    if (isGear) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dy, dz) > 2.3) continue;
          const isTooth = Math.abs(dy) === 2 || Math.abs(dz) === 2;
          g.set(x, rodY + dy, clamp(rodZ + dz, 0, D - 1), isTooth ? forgedShade(x, rodY + dy, rodZ + dz) : brassShade(x, rodY + dy, rodZ + dz), isTooth ? 'forged_metal' : 'brass');
        }
      }
    } else {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dy) + Math.abs(dz) > 1) continue;
          const useBrass = (x % 6) < 4;
          g.set(x, rodY + dy, rodZ + dz, useBrass ? brassShade(x, rodY + dy, rodZ + dz) : forgedShade(x, rodY + dy, rodZ + dz), useBrass ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  for (const bx of [5, 23, 40]) {
    for (let z = 0; z <= rodZ; z++) {
      g.set(bx, rodY, z, forgedShade(bx, rodY, z), 'forged_metal');
      g.set(bx, rodY - 1, z, forgedShade(bx, rodY - 1, z), 'forged_metal');
    }
    for (let y = rodY - 4; y <= rodY + 2; y++) {
      g.set(bx, y, 0, forgedShade(bx, y, 0), 'forged_metal');
    }
    g.set(bx, rodY + 1, 1, brassShade(bx, rodY + 1, 1), 'brass');
  }

  // Parted charcoal-bronze & ember-trim pleated guild drapes with metallic clasp tiebacks (tucked cleanly behind valance up to y = 52)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 52; y++) {
      const tieDist = Math.abs(y - 23);
      const isClasp = y >= 22 && y <= 24;
      const cinch = Math.exp(-(tieDist * tieDist) / 80);
      const innerX = side < 0
        ? Math.round(15 - cinch * 5.6)
        : Math.round(W - 1 - 15 + cinch * 5.6);
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const wave = Math.sin(u * Math.PI * 5.0);
        const z0 = clamp(Math.round(3.0 + wave * 1.45 + cinch * 0.35), 1, 4);
        const pleat = wave * 0.5 + 0.5;
        if (isClasp) {
          const isRivet = (x % 3 === 0 && y === 23);
          fillPleatColumn(
            g,
            x,
            y,
            z0,
            prevZ,
            1,
            5,
            isRivet ? forgedShade(x, y, z0) : brassShade(x, y, z0),
            isRivet ? 'forged_metal' : 'brass'
          );
          g.set(x, y, clamp(z0 + 2, 1, 6), brassShade(x, y, z0 + 2), 'brass');
        } else {
          fillPleatColumn(g, x, y, z0, prevZ, 1, 5, drapeShade(x, y, z0, pleat), 'fabric');
        }
        prevZ = z0;
      }
      if (isClasp) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 23, z, forgedShade(hx, 23, z), 'forged_metal');
        }
      }
    }
  }

  // Smooth continuous scalloped guild header valance proud in +Z (z = 6..8, zero daylight slits at y = 50)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const u = (x - 3) / (W - 7);
    const wave = Math.sin(u * Math.PI * 6.0);
    const scallopHemY = Math.round(48.8 + Math.abs(Math.sin(u * Math.PI * 3.0)) * 2.2);
    const zFold = clamp(6 + Math.round((wave * 0.5 + 0.5) * 1.2), 6, 7);
    const pleat = wave * 0.5 + 0.5;
    for (let y = scallopHemY; y <= rodY - 1; y++) {
      const isTrim = y === scallopHemY;
      fillPleatColumn(
        g,
        x,
        y,
        zFold,
        prevValZ,
        6,
        8,
        isTrim ? brassShade(x, y, zFold) : drapeShade(x, y, zFold, pleat),
        isTrim ? 'brass' : 'fabric'
      );
      if (y === rodY - 1) {
        for (let z = rodZ; z <= 6; z++) {
          g.set(x, rodY - 1, z, drapeShade(x, rodY - 1, z, pleat), 'fabric');
        }
      }
    }
    prevValZ = zFold;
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
      const sc = (mk === 'forged_metal' ? 7 : mk === 'brass' ? 5 : 1) + oz;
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
