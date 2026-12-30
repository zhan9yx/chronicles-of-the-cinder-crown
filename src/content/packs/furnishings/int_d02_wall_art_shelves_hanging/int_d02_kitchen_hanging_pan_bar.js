/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_kitchen_hanging_pan_bar.js
 * INT-D02 Slice W4: Kitchen Hanging Pan and Ladle Bar.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_kitchen_hanging_pan_bar';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '厨房铸铁锅勺壁挂横杆';
export const displayNameEn = 'Kitchen Hanging Pan and Ladle Bar';

const MATERIAL_KEYS = Object.freeze(['forged_metal', 'brass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.12,
  roomTypes: Object.freeze(['kitchen', 'tavern', 'cottage']),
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

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.6 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x23262a, 0x565d65, clamp(0.26 + n * 0.58, 0, 1));
}

function copperShade(x, y, z) {
  const s = Math.sin(x * 1.9 + y * 2.1 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e5624, 0xe0a156, clamp(0.28 + s * 0.62, 0, 1));
}

function oakShade(x, y, z) {
  const n = Math.sin(x * 0.8 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x52341c, 0x91633a, clamp(0.24 + n * 0.66, 0, 1));
}

function buildGrid() {
  const W = 40; // 1.25m
  const H = 28; // 0.875m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Upper timber lid shelf + wall backing rail (y = 21..25)
  for (let x = 1; x < W - 1; x++) {
    for (let z = 0; z <= 7; z++) {
      g.set(x, 22, z, oakShade(x, 22, z), 'timber');
      g.set(x, 23, z, oakShade(x, 23, z), 'timber');
    }
    g.set(x, 24, 0, oakShade(x, 24, 0), 'timber');
    g.set(x, 25, 0, oakShade(x, 25, 0), 'timber');
  }

  // Heavy wrought forged_metal hanging bar on scrolled wall brackets (y = 19)
  for (let x = 1; x < W - 1; x++) {
    g.set(x, 19, 6, ironShade(x, 19, 6), 'forged_metal');
    g.set(x, 19, 7, ironShade(x, 19, 7), 'forged_metal');
  }
  for (const bx of [2, 3, 19, W - 4, W - 3]) {
    for (let z = 0; z <= 7; z++) {
      g.set(bx, 19, z, ironShade(bx, 19, z), 'forged_metal');
      g.set(bx, 20, z, ironShade(bx, 20, z), 'forged_metal');
      g.set(bx, 21, z, ironShade(bx, 21, z), 'forged_metal');
    }
    for (let y = 14; y <= 25; y++) {
      g.set(bx, y, 0, ironShade(bx, y, 0), 'forged_metal');
    }
  }

  // Helper to draw a hanging hollow dry round skillet/saucepan facing +Z
  function drawHangingPan(cx, bowlCy, r, mat, shadeFn) {
    // S-hook from bar down to handle
    g.set(cx, 18, 6, ironShade(cx, 18, 6), 'forged_metal');
    g.set(cx, 17, 6, ironShade(cx, 17, 6), 'forged_metal');
    // Handle descending vertically to pan rim
    for (let y = bowlCy + r; y <= 17; y++) {
      g.set(cx, y, 5, shadeFn(cx, y, 5), mat);
      g.set(cx, y, 6, shadeFn(cx, y, 6), mat);
    }
    // Hollow dry circular pan body facing +Z (flat bottom at z=4, raised rim at z=5..6)
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        const x = cx + dx;
        const y = bowlCy + dy;
        g.set(x, y, 4, shadeFn(x, y, 4), mat);
        if (d >= r - 1.0) {
          g.set(x, y, 5, shadeFn(x, y, 5), mat);
          g.set(x, y, 6, shadeFn(x, y, 6), mat);
        }
      }
    }
  }

  // 2 round hollow dry cast-iron skillets (forged_metal)
  drawHangingPan(7, 4, 4, 'forged_metal', ironShade);
  drawHangingPan(16, 7, 3, 'forged_metal', ironShade);

  // 1 hollow dry copper saucepan (brass)
  drawHangingPan(24, 6, 3, 'brass', copperShade);

  // 2 long-handled brass soup ladles / skimmers
  for (const [lx, cy] of [[31, 4], [35, 6]]) {
    g.set(lx, 18, 6, ironShade(lx, 18, 6), 'forged_metal');
    for (let y = cy + 2; y <= 18; y++) {
      g.set(lx, y, 5, copperShade(lx, y, 5), 'brass');
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.1) continue;
        g.set(lx + dx, cy + dy, 4, copperShade(lx + dx, cy + dy, 4), 'brass');
        if (d >= 1.1) {
          g.set(lx + dx, cy + dy, 5, copperShade(lx + dx, cy + dy, 5), 'brass');
        }
      }
    }
  }

  // Resting pot lid leaning upright on upper timber shelf
  for (let dy = 0; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx, dy) <= 3.1) {
        g.set(12 + dx, 24 + dy, 2, copperShade(12 + dx, 24 + dy, 2), 'brass');
      }
    }
  }
  g.set(12, 25, 3, oakShade(12, 25, 3), 'timber');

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
      const sc = (mk === 'brass' ? 7 : mk === 'timber' ? 5 : 1) + oz;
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
