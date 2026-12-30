/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_bakery_bread_peel_wall_rack.js
 * INT-D02 Slice W4: Bakery Bread Peel and Pan Wall Rack.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_bakery_bread_peel_wall_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '烘焙坊木铲烤盘壁架';
export const displayNameEn = 'Bakery Bread Peel and Pan Wall Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.12,
  roomTypes: Object.freeze(['bakery', 'kitchen']),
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
  const n = Math.sin(x * 0.8 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x6e4a2a, 0xba8a56, clamp(0.24 + n * 0.66, 0, 1));
}

function peelShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.6 + z * 1.4) * 0.5 + 0.5;
  return mixHex(0x9a7549, 0xd4b07e, clamp(0.26 + n * 0.62, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.6 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x25282c, 0x585f68, clamp(0.26 + n * 0.58, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 1.9 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe7c15b, clamp(0.3 + s * 0.6, 0, 1));
}

function buildGrid() {
  const W = 39; // 1.21875m
  const H = 31; // 0.96875m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rustic timber backboard frame & upper ledge shelf
  for (let x = 0; x < W; x++) {
    for (let z = 0; z <= 6; z++) {
      g.set(x, 23, z, oakShade(x, 23, z), 'timber');
      g.set(x, 24, z, oakShade(x, 24, z), 'timber');
    }
    for (let y = 20; y <= 27; y++) {
      g.set(x, y, 0, oakShade(x, y, 0), 'timber');
    }
    // Lower horizontal peg rail
    g.set(x, 18, 1, oakShade(x, 18, 1), 'timber');
    g.set(x, 19, 1, oakShade(x, 19, 1), 'timber');
  }

  // Timber vertical side brackets grounding to y=0
  for (const bx of [2, 3, W - 4, W - 3]) {
    for (let y = 0; y <= 24; y++) {
      for (let z = 0; z <= 2; z++) {
        g.set(bx, y, z, oakShade(bx, y, z), 'timber');
      }
    }
  }

  // 2 long-handled flat wooden baker's bread peels hanging vertically
  const peels = [
    { cx: 8, bladeW: 3, bladeH: 9 },
    { cx: 17, bladeW: 2, bladeH: 8 },
  ];
  for (const p of peels) {
    // Peg connecting to rail
    for (let z = 1; z <= 5; z++) {
      g.set(p.cx, 19, z, brassShade(p.cx, 19, z), 'brass');
    }
    // Long handle down to blade
    for (let y = p.bladeH; y <= 28; y++) {
      g.set(p.cx, y, 4, peelShade(p.cx, y, 4), 'timber');
      g.set(p.cx, y, 5, peelShade(p.cx, y, 5), 'timber');
    }
    // Flat beveled wooden paddle blade
    for (let y = 0; y <= p.bladeH; y++) {
      for (let dx = -p.bladeW; dx <= p.bladeW; dx++) {
        if (y === 0 && Math.abs(dx) === p.bladeW) continue;
        if (y === p.bladeH && Math.abs(dx) === p.bladeW) continue;
        g.set(p.cx + dx, y, 4, peelShade(p.cx + dx, y, 4), 'timber');
      }
    }
  }

  // Hollow dry forged_metal rectangular loaf tin resting on upper shelf (x=21..30, y=25..28)
  for (let x = 21; x <= 30; x++) {
    for (let z = 2; z <= 6; z++) {
      g.set(x, 25, z, ironShade(x, 25, z), 'forged_metal');
      const isWall = x === 21 || x === 30 || z === 2 || z === 6;
      if (isWall) {
        for (let y = 26; y <= 28; y++) {
          g.set(x, y, z, ironShade(x, y, z), 'forged_metal');
        }
      }
    }
  }

  // Hollow dry forged_metal round pie pan hanging at x=27, y=9
  const pieX = 27;
  const pieY = 10;
  for (let z = 1; z <= 5; z++) {
    g.set(pieX, 19, z, ironShade(pieX, 19, z), 'forged_metal');
  }
  for (let y = pieY + 3; y <= 19; y++) {
    g.set(pieX, y, 4, ironShade(pieX, y, 4), 'forged_metal');
  }
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.2) continue;
      g.set(pieX + dx, pieY + dy, 3, ironShade(pieX + dx, pieY + dy, 3), 'forged_metal');
      if (d >= 3.0) {
        g.set(pieX + dx, pieY + dy, 4, ironShade(pieX + dx, pieY + dy, 4), 'forged_metal');
      }
    }
  }

  // Brass pastry wheel hanging at x=34
  for (let z = 1; z <= 5; z++) {
    g.set(34, 19, z, brassShade(34, 19, z), 'brass');
  }
  for (let y = 12; y <= 19; y++) {
    g.set(34, y, 4, oakShade(34, y, 4), 'timber');
  }
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) {
        g.set(34 + dx, 10 + dy, 4, brassShade(34 + dx, 10 + dy, 4), 'brass');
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
      const sc = (mk === 'brass' ? 7 : mk === 'forged_metal' ? 5 : 1) + oz;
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
