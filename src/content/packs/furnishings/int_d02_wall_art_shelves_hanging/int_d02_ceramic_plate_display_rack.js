/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_ceramic_plate_display_rack.js
 * INT-D02 Slice W4: Painted Ceramic Plate Display Rack.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_ceramic_plate_display_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '彩绘瓷盘壁挂陈列架';
export const displayNameEn = 'Painted Ceramic Plate Display Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'glaze', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.14,
  roomTypes: Object.freeze(['kitchen', 'dining_room', 'parlor']),
  cultures: Object.freeze(['morningstar', 'freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_shelf',
  'kingdom_morningstar',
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
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'display',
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
  return mixHex(0x4c301a, 0x895c37, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 1.9 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe7c25d, clamp(0.3 + s * 0.6, 0, 1));
}

function plateShade(dx, dy, r) {
  const d = Math.hypot(dx, dy);
  if (d >= r - 0.9) return mixHex(0x1e437a, 0x3b6cb5, 0.55); // cobalt rim
  if (d <= 1.2) return mixHex(0x1c3e73, 0x4b7cc9, 0.65);     // center medallion
  const motif = Math.sin(Math.atan2(dy, dx) * 6.0) > 0.35 && d > 1.8 && d < r - 1.5;
  if (motif) return mixHex(0x285696, 0x5c8fd6, 0.6);
  return mixHex(0xd8d3c8, 0xf2eee6, 0.65);
}

function buildGrid() {
  const W = 37; // 1.15625m
  const H = 31; // 0.96875m
  const D = 9;  // 0.28125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Oak backboard & scalloped crown rail
  for (let x = 1; x < W - 1; x++) {
    const crownY = 27 + Math.round(Math.abs(Math.sin(((x - 1) / (W - 3)) * Math.PI * 3.0)) * 2.5);
    for (let y = 1; y <= crownY; y++) {
      g.set(x, y, 0, oakShade(x, y, 0), 'timber');
    }
    // Back retaining plate rail
    for (let z = 0; z <= 3; z++) {
      g.set(x, 27, z, oakShade(x, 27, z), 'timber');
    }
  }

  // Side oak uprights grounded to y=0
  for (const sx of [0, 1, W - 2, W - 1]) {
    for (let y = 0; y <= 27; y++) {
      for (let z = 0; z <= 7; z++) {
        g.set(sx, y, z, oakShade(sx, y, z), 'timber');
      }
    }
  }

  // Two-tier grooved plate shelves (y=3..4 and y=15..16) with brass plate-stop rails
  for (const sy of [3, 15]) {
    for (let x = 1; x < W - 1; x++) {
      for (let z = 0; z <= 8; z++) {
        g.set(x, sy, z, oakShade(x, sy, z), 'timber');
        g.set(x, sy + 1, z, oakShade(x, sy + 1, z), 'timber');
      }
      g.set(x, sy + 2, 7, brassShade(x, sy + 2, 7), 'brass');
    }
  }

  // Brass hanging pegs along bottom rail
  for (let px = 6; px <= W - 7; px += 6) {
    g.set(px, 2, 3, brassShade(px, 2, 3), 'brass');
    g.set(px, 2, 4, brassShade(px, 2, 4), 'brass');
    g.set(px, 1, 4, brassShade(px, 1, 4), 'brass');
  }

  // 5 upright circular hand-painted cobalt-and-gold glaze porcelain plates (3 upper, 2 lower)
  const plates = [
    { cx: 8, cy: 21, r: 4.3 },
    { cx: 18, cy: 21, r: 4.6 },
    { cx: 28, cy: 21, r: 4.3 },
    { cx: 12, cy: 9, r: 4.6 },
    { cx: 24, cy: 9, r: 4.6 },
  ];
  for (const p of plates) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > p.r) continue;
        const x = p.cx + dx;
        const y = p.cy + dy;
        const isRim = d >= p.r - 1.1;
        // Recessed center at z=3, raised rim at z=4 (+gold trim accents)
        g.set(x, y, 2, plateShade(dx, dy, p.r), 'glaze');
        g.set(x, y, 3, plateShade(dx, dy, p.r), 'glaze');
        if (isRim) {
          const isGold = (Math.abs(dx) + Math.abs(dy)) % 4 === 0;
          g.set(x, y, 4, isGold ? brassShade(x, y, 4) : plateShade(dx, dy, p.r), isGold ? 'brass' : 'glaze');
        }
      }
    }
    // Support plate bottom edge cleanly to shelf surface
    for (let z = 1; z <= 4; z++) {
      g.set(p.cx, p.cy - 4, z, oakShade(p.cx, p.cy - 4, z), 'timber');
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
      const sc = (mk === 'brass' ? 7 : mk === 'glaze' ? 5 : 1) + oz;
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
    worldRole: 'display',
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
