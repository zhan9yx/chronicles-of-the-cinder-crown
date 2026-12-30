/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_nautical_rope_post_loft_railing.js
 * INT-D04 Slice W4: Greyharbor Rope-and-Post Loft Railing.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_nautical_rope_post_loft_railing';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港粗麻绳铜柱阁楼护栏';
export const displayNameEn = 'Greyharbor Rope-and-Post Loft Railing';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'iron', 'thatch']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['harbor_inn', 'tavern', 'captain_cabin']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'balustrade',
  'freeport',
  'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'balustrade',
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

function timberShade(x, y, z) {
  const n = Math.sin(x * 1.0 + y * 1.7 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x3f2a18, 0x7a5634, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x9a7526, 0xefd06d, clamp(0.32 + s * 0.58, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 2.2 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x2c2f34, 0x5d626a, clamp(0.26 + n * 0.6, 0, 1));
}

function ropeShade(x, y, z) {
  const twist = Math.sin((x + y) * 2.3 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x8e7246, 0xc9ab72, clamp(0.24 + twist * 0.66, 0, 1));
}

function fillBox(g, x0, x1, y0, y1, z0, z1, shadeFn, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
          g.set(x, y, z, shadeFn(x, y, z), mat);
        }
      }
    }
  }
}

function draw6Segment(g, x0, y0, z0, x1, y1, z1, shadeFn, mat) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  let z = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  const setP = (px, py, pz) => {
    if (px >= 0 && px < g.dimX && py >= 0 && py < g.dimY && pz >= 0 && pz < g.dimZ) {
      g.set(px, py, pz, shadeFn(px, py, pz), mat);
    }
  };
  setP(x, y, z);
  while (x !== tx || y !== ty || z !== tz) {
    if (x !== tx) {
      x += Math.sign(tx - x);
      setP(x, y, z);
    }
    if (y !== ty) {
      y += Math.sign(ty - y);
      setP(x, y, z);
    }
    if (z !== tz) {
      z += Math.sign(tz - z);
      setP(x, y, z);
    }
  }
}

function buildGrid() {
  const W = 32; // 2.0m
  const H = 17; // 1.0625m
  const D = 6;  // 0.375m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Subtle grounded deck shoe beam connecting all 3 bollards cleanly at y=0
  fillBox(g, 0, W - 1, 0, 0, 1, 4, timberShade, 'timber');

  // 3 stout maritime turned timber bollards (left x=2, center x=15, right x=29)
  const postCenters = [2, 15, 29];
  for (const cx of postCenters) {
    // Stepped base shoe (y=0..2)
    fillBox(g, cx - 2, cx + 2, 0, 1, 0, 5, timberShade, 'timber');
    fillBox(g, cx - 2, cx + 2, 2, 2, 1, 4, ironShade, 'iron');
    // Stout turned shaft (y=3..12)
    fillBox(g, cx - 1, cx + 1, 3, 12, 1, 4, timberShade, 'timber');
    // Flared collar ring near top (y=11)
    fillBox(g, cx - 2, cx + 2, 11, 11, 1, 4, brassShade, 'brass');
    // Domed brass cap ferrule (y=13..15)
    fillBox(g, cx - 2, cx + 2, 13, 13, 1, 4, brassShade, 'brass');
    fillBox(g, cx - 1, cx + 1, 14, 15, 1, 4, brassShade, 'brass');
    g.set(cx, 16, 2, brassShade(cx, 16, 2), 'brass');
    g.set(cx, 16, 3, brassShade(cx, 16, 3), 'brass');
    // Forged iron side eye-rings at upper (y=12) and lower (y=7) hawser heights
    for (const ry of [7, 12]) {
      if (cx > 2) {
        g.set(cx - 2, ry, 2, ironShade(cx - 2, ry, 2), 'iron');
        g.set(cx - 2, ry, 3, ironShade(cx - 2, ry, 3), 'iron');
      }
      if (cx < 29) {
        g.set(cx + 2, ry, 2, ironShade(cx + 2, ry, 2), 'iron');
        g.set(cx + 2, ry, 3, ironShade(cx + 2, ry, 3), 'iron');
      }
    }
  }

  // Upper & lower catenary-draped 6-connected thatch hawser ropes (2 voxels thick in Z)
  const drawRopeSpan = (x0, x1, yAnchor, sag) => {
    let px = x0;
    let py = yAnchor;
    for (let x = x0 + 1; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const y = Math.round(yAnchor - Math.sin(u * Math.PI) * sag);
      draw6Segment(g, px, py, 2, x, y, 2, ropeShade, 'thatch');
      draw6Segment(g, px, py, 3, x, y, 3, ropeShade, 'thatch');
      px = x;
      py = y;
    }
  };

  // Span 1: left to center bollard
  drawRopeSpan(4, 13, 12, 3.2);
  drawRopeSpan(4, 13, 7, 2.5);
  // Span 2: center to right bollard
  drawRopeSpan(17, 27, 12, 3.2);
  drawRopeSpan(17, 27, 7, 2.5);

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
      const sc = (mk === 'iron' ? 9 : mk === 'thatch' ? 7 : mk === 'brass' ? 6 : 2) + oy;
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
