/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_kitchen_spice_jar_shelf.js
 * INT-D02 Slice W4: Kitchen Spice Jar Double Wall Shelf.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_kitchen_spice_jar_shelf';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '厨房香料罐双层壁架';
export const displayNameEn = 'Kitchen Spice Jar Double Wall Shelf';

const MATERIAL_KEYS = Object.freeze(['timber', 'glaze', 'fabric', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.16,
  roomTypes: Object.freeze(['kitchen', 'cottage', 'bakery']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_shelf',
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
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'storage',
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

function pineShade(x, y, z) {
  const n = Math.sin(x * 0.9 + y * 1.8 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x6e4b2a, 0xb28352, clamp(0.24 + n * 0.66, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 2.0 + y * 1.6 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x262a2f, 0x565d66, clamp(0.28 + n * 0.55, 0, 1));
}

function labelShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 2.1 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0xd4c7ad, 0xf2e9d6, clamp(0.28 + n * 0.58, 0, 1));
}

function jarGlazeShade(idx, x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.5 + z * 1.7) * 0.5 + 0.5;
  const palettes = [
    [0x24467c, 0x5584c9], // cobalt blue
    [0x517865, 0x9ac7b1], // celadon
    [0x9a482c, 0xd87c54], // terracotta
    [0xb8ac96, 0xe8dfd0], // cream
  ];
  const [dark, light] = palettes[idx % palettes.length];
  return mixHex(dark, light, clamp(0.25 + n * 0.65, 0, 1));
}

function buildGrid() {
  const W = 36; // 1.125m
  const H = 26; // 0.8125m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Timber backboard & scalloped top crest
  for (let x = 1; x < W - 1; x++) {
    const crestH = 23 + Math.round(Math.abs(Math.sin(((x - 1) / (W - 3)) * Math.PI * 3)) * 2);
    for (let y = 1; y <= crestH; y++) {
      g.set(x, y, 0, pineShade(x, y, 0), 'timber');
    }
  }

  // Two-deck timber shelves (lower y=3..4, upper y=13..14) with front retaining dowels
  for (const sy of [3, 13]) {
    for (let x = 1; x < W - 1; x++) {
      for (let z = 0; z <= 8; z++) {
        g.set(x, sy, z, pineShade(x, sy, z), 'timber');
        g.set(x, sy + 1, z, pineShade(x, sy + 1, z), 'timber');
      }
      // Front retaining dowel rail
      g.set(x, sy + 3, 8, pineShade(x, sy + 3, 8), 'timber');
    }
  }

  // Iron side scroll brackets & vertical supports grounded at y=0
  for (const sx of [0, 1, W - 2, W - 1]) {
    for (let y = 0; y <= 23; y++) {
      g.set(sx, y, 0, ironShade(sx, y, 0), 'iron');
      if (y <= 17) g.set(sx, y, 1, ironShade(sx, y, 1), 'iron');
    }
    // Brackets under lower and upper shelves
    for (let z = 1; z <= 8; z++) {
      g.set(sx, 3, z, ironShade(sx, 3, z), 'iron');
      g.set(sx, 13, z, ironShade(sx, 13, z), 'iron');
      g.set(sx, 6, z, ironShade(sx, 6, z), 'iron');
      g.set(sx, 16, z, ironShade(sx, 16, z), 'iron');
    }
  }

  // 10 plump lidded glaze ceramic spice jars (5 on upper tier, 5 on lower tier) with fabric belly labels
  const jarXs = [5, 11, 17, 23, 29];
  for (let tier = 0; tier < 2; tier++) {
    const baseY = tier === 0 ? 5 : 15;
    for (let i = 0; i < jarXs.length; i++) {
      const cx = jarXs[i];
      const cz = 4;
      const colorIdx = i + tier * 2;
      const bodyH = 5 + ((i + tier) % 2);
      for (let dy = 0; dy < bodyH; dy++) {
        const y = baseY + dy;
        const isBulge = dy >= 1 && dy <= bodyH - 2;
        const isLabel = dy === 2 || dy === 3;
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            const d = Math.hypot(dx, dz);
            const r = isBulge ? 2.15 : 1.7;
            if (d > r) continue;
            const onFrontLabel = isLabel && dz >= 1 && Math.abs(dx) <= 1;
            if (onFrontLabel) {
              g.set(cx + dx, y, cz + dz, labelShade(cx + dx, y, cz + dz), 'fabric');
            } else {
              g.set(cx + dx, y, cz + dz, jarGlazeShade(colorIdx, cx + dx, y, cz + dz), 'glaze');
            }
          }
        }
      }
      // Knobbed glazed lid
      const lidY = baseY + bodyH;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 1) {
            g.set(cx + dx, lidY, cz + dz, jarGlazeShade(colorIdx + 1, cx + dx, lidY, cz + dz), 'glaze');
          }
        }
      }
      g.set(cx, lidY + 1, cz, pineShade(cx, lidY + 1, cz), 'timber');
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
      const sc = (mk === 'iron' ? 9 : mk === 'fabric' ? 7 : mk === 'glaze' ? 5 : 1) + oz;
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
    worldRole: 'storage',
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
