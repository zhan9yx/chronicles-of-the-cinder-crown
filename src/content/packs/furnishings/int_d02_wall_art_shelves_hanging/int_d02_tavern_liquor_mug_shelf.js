/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_tavern_liquor_mug_shelf.js
 * INT-D02 Slice W4: Tavern Liquor Bottle and Mug Shelf.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_tavern_liquor_mug_shelf';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆烈酒瓶与陶杯壁架';
export const displayNameEn = 'Tavern Liquor Bottle and Mug Shelf';

const MATERIAL_KEYS = Object.freeze(['timber', 'glass', 'glaze', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['tavern', 'kitchen']),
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

function oakShade(x, y, z) {
  const n = Math.sin(x * 0.75 + y * 1.9 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x4a2f1a, 0x865934, clamp(0.24 + n * 0.66, 0, 1));
}

function corkShade(x, y, z) {
  const n = Math.sin(x * 2.1 + y * 1.7 + z * 1.9) * 0.5 + 0.5;
  return mixHex(0x7c5a37, 0xb68b5a, clamp(0.3 + n * 0.55, 0, 1));
}

function bottleShade(variant, x, y, z) {
  const shine = Math.sin(x * 1.8 + y * 1.2 + z * 1.6) * 0.5 + 0.5;
  if (variant === 'green') return mixHex(0x1f5633, 0x5da972, clamp(0.25 + shine * 0.62, 0, 1));
  if (variant === 'amber') return mixHex(0x7a4216, 0xd88c38, clamp(0.25 + shine * 0.62, 0, 1));
  return mixHex(0x2d4e5a, 0x76adc0, clamp(0.25 + shine * 0.62, 0, 1));
}

function glazeShade(x, y, z, idx) {
  const n = Math.sin(x * 1.6 + y * 1.8 + z * 1.5) * 0.5 + 0.5;
  const bases = [
    [0x6e4b30, 0xc39c72],
    [0x3c4b5c, 0x8ca2b8],
    [0x5c3626, 0xb87654],
    [0x4b5342, 0x9aa689],
  ];
  const [dark, light] = bases[idx % bases.length];
  return mixHex(dark, light, clamp(0.26 + n * 0.64, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 1.9 + y * 2.2 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x8a6720, 0xe7c15b, clamp(0.3 + s * 0.62, 0, 1));
}

function buildGrid() {
  const W = 40; // 1.25m
  const H = 28; // 0.875m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Solid oak backboard rail (-Z wall mount)
  for (let x = 1; x < W - 1; x++) {
    for (let y = 2; y <= 26; y++) {
      g.set(x, y, 0, oakShade(x, y, 0), 'timber');
    }
    // Crown molding across top
    for (let z = 0; z <= 3; z++) {
      g.set(x, 26, z, oakShade(x, 26, z), 'timber');
      if (z <= 2) g.set(x, 27, z, oakShade(x, 27, z), 'timber');
    }
  }

  // Two-tier oak shelves (lower y=6..7, upper y=16..17)
  for (const sy of [6, 16]) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= 9; z++) {
        g.set(x, sy, z, oakShade(x, sy, z), 'timber');
        g.set(x, sy + 1, z, oakShade(x, sy + 1, z), 'timber');
      }
      // Subtle front brass gallery lip on upper tier
      if (sy === 16 && x >= 1 && x < W - 1) {
        g.set(x, sy + 2, 9, brassShade(x, sy + 2, 9), 'brass');
      }
    }
  }

  // Carved oak corbel brackets grounding to y=0
  for (const bx of [3, 4, 19, 20, W - 5, W - 4]) {
    for (let y = 0; y <= 5; y++) {
      const zMax = clamp(2 + y, 2, 8);
      for (let z = 0; z <= zMax; z++) {
        g.set(bx, y, z, oakShade(bx, y, z), 'timber');
      }
    }
    for (let y = 8; y <= 15; y++) {
      const zMax = clamp(2 + (y - 8), 2, 8);
      for (let z = 0; z <= zMax; z++) {
        g.set(bx, y, z, oakShade(bx, y, z), 'timber');
      }
    }
  }

  // Upper tier: 5 corked green/amber/teal glass liquor bottles
  const bottles = [
    { cx: 6, variant: 'green', bodyH: 4, neckH: 3 },
    { cx: 11, variant: 'amber', bodyH: 5, neckH: 2 },
    { cx: 17, variant: 'green', bodyH: 4, neckH: 3 },
    { cx: 23, variant: 'amber', bodyH: 4, neckH: 2 },
    { cx: 28, variant: 'teal', bodyH: 5, neckH: 2 },
  ];
  for (const b of bottles) {
    const cz = 5;
    for (let dy = 0; dy < b.bodyH; dy++) {
      const y = 18 + dy;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) === 2 && dy === b.bodyH - 1) continue;
          g.set(b.cx + dx, y, cz + dz, bottleShade(b.variant, b.cx + dx, y, cz + dz), 'glass');
        }
      }
    }
    for (let dy = 0; dy < b.neckH; dy++) {
      const y = 18 + b.bodyH + dy;
      g.set(b.cx, y, cz, bottleShade(b.variant, b.cx, y, cz), 'glass');
    }
    const corkY = 18 + b.bodyH + b.neckH;
    g.set(b.cx, corkY, cz, corkShade(b.cx, corkY, cz), 'timber');
  }

  // Upper tier right: brass bartender bell
  const bellX = 34;
  const bellZ = 5;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) <= 2.1) g.set(bellX + dx, 18, bellZ + dz, brassShade(bellX + dx, 18, bellZ + dz), 'brass');
      if (Math.hypot(dx, dz) <= 1.5) g.set(bellX + dx, 19, bellZ + dz, brassShade(bellX + dx, 19, bellZ + dz), 'brass');
    }
  }
  g.set(bellX, 20, bellZ, brassShade(bellX, 20, bellZ), 'brass');
  g.set(bellX, 21, bellZ, brassShade(bellX, 21, bellZ), 'brass');

  // Lower tier: 4 sculpted hollow dry stoneware ale mugs with D-handles (open empty interiors!)
  const mugXs = [8, 15, 24, 31];
  for (let i = 0; i < mugXs.length; i++) {
    const mx = mugXs[i];
    const mz = 5;
    for (let y = 8; y <= 13; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > 2.3) continue;
          // Open dry hollow interior above base y=8
          if (y >= 9 && d < 1.35) continue;
          g.set(mx + dx, y, mz + dz, glazeShade(mx + dx, y, mz + dz, i), 'glaze');
        }
      }
    }
    // D-handle projecting on +X side
    g.set(mx + 3, 12, mz, glazeShade(mx + 3, 12, mz, i), 'glaze');
    g.set(mx + 3, 11, mz, glazeShade(mx + 3, 11, mz, i), 'glaze');
    g.set(mx + 3, 10, mz, glazeShade(mx + 3, 10, mz, i), 'glaze');
    g.set(mx + 2, 12, mz, glazeShade(mx + 2, 12, mz, i), 'glaze');
    g.set(mx + 2, 10, mz, glazeShade(mx + 2, 10, mz, i), 'glaze');
  }

  // Brass under-shelf hooks on bottom edge
  for (const hx of [9, 16, 23, 30]) {
    g.set(hx, 5, 6, brassShade(hx, 5, 6), 'brass');
    g.set(hx, 4, 6, brassShade(hx, 4, 6), 'brass');
    g.set(hx, 4, 7, brassShade(hx, 4, 7), 'brass');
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
      const sc = (mk === 'glass' ? 9 : mk === 'brass' ? 7 : mk === 'glaze' ? 5 : 1) + oz;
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
