/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_emerald_interlaced_wood_railing.js
 * INT-D04 Slice W4: Emerald Interlaced-Vine Wood Railing.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_emerald_interlaced_wood_railing';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠交织木藤阁楼护栏';
export const displayNameEn = 'Emerald Interlaced-Vine Wood Railing';

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'library', 'parlor']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'balustrade',
  'verdant',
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
  const n = Math.sin(x * 1.1 + y * 1.6 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x46301c, 0x825e3b, clamp(0.24 + n * 0.66, 0, 1));
}

function foliageShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.7 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x286332, 0x67b36b, clamp(0.26 + n * 0.64, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.2 + y * 1.9 + z * 1.4) * 0.5 + 0.5;
  return mixHex(0x9a7526, 0xf0d270, clamp(0.32 + s * 0.58, 0, 1));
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

  // Grounded curved-edge timber shoe rail (y=0..1)
  fillBox(g, 0, W - 1, 0, 0, 1, 4, timberShade, 'timber');
  fillBox(g, 0, W - 1, 1, 1, 1, 4, timberShade, 'timber');

  // Sculpted sylvan timber end posts with stepped root plinths & bud finials
  for (const px of [0, 27]) {
    fillBox(g, px, px + 4, 0, 1, 0, 5, timberShade, 'timber');
    fillBox(g, px + 1, px + 3, 2, 12, 1, 4, timberShade, 'timber');
    // Subtle carved band & brass collar
    fillBox(g, px + 1, px + 3, 12, 12, 1, 4, brassShade, 'brass');
    // Foliage wreath collar at post neck
    fillBox(g, px, px + 4, 13, 13, 0, 5, foliageShade, 'foliage');
    // Tapered carved bud finial (y=14..16)
    fillBox(g, px + 1, px + 3, 14, 14, 1, 4, timberShade, 'timber');
    fillBox(g, px + 1, px + 3, 15, 15, 2, 3, foliageShade, 'foliage');
    g.set(px + 2, 16, 2, brassShade(px + 2, 16, 2), 'brass');
    g.set(px + 2, 16, 3, brassShade(px + 2, 16, 3), 'brass');
  }

  // Gently arched curved handrail (y=12..14)
  let prevY = 12;
  for (let x = 4; x <= 27; x++) {
    const t = (x - 4) / 23;
    const yTop = Math.round(12 + Math.sin(t * Math.PI) * 1.2);
    // Bridge vertical steps for strict 6-connectivity
    const yLo = Math.min(prevY, yTop);
    const yHi = Math.max(prevY, yTop);
    for (let y = yLo; y <= yHi; y++) {
      fillBox(g, x, x, y, y, 1, 4, timberShade, 'timber');
      fillBox(g, x, x, y + 1, y + 1, 2, 3, timberShade, 'timber');
    }
    prevY = yTop;
  }

  // Strictly 6-connected interlaced bentwood Gothic/vine arches (3 overlapping waves)
  const drawArch = (xStart, xEnd, zBase, amp, phase) => {
    let px = xStart;
    let py = 2;
    let pz = zBase;
    const steps = 28;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const x = xStart + (xEnd - xStart) * u;
      const y = 2 + Math.sin(u * Math.PI) * amp;
      const z = zBase + Math.sin(u * Math.PI * 2 + phase) * 0.9;
      draw6Segment(g, px, py, pz, x, y, z, timberShade, 'timber');
      draw6Segment(g, px, py, Math.min(4, pz + 1), x, y, Math.min(4, z + 1), timberShade, 'timber');
      px = x;
      py = y;
      pz = z;
    }
  };

  drawArch(5, 16, 2, 9.8, 0);
  drawArch(10, 21, 2, 9.8, Math.PI);
  drawArch(15, 26, 2, 9.8, 0);
  // Subtle lower opposing vine swoop
  drawArch(5, 11, 3, 6.2, 0.5);
  drawArch(20, 26, 3, 6.2, -0.5);

  // Foliage leaf clusters & brass dewdrop nodes at arch intersections
  const nodes = [
    [10, 9, 2], [11, 9, 3],
    [15, 11, 2], [16, 11, 3],
    [20, 9, 2], [21, 9, 3],
    [13, 6, 3], [18, 6, 3],
  ];
  for (const [nx, ny, nz] of nodes) {
    fillBox(g, nx - 1, nx + 1, ny, ny + 1, Math.max(1, nz - 1), Math.min(4, nz + 1), foliageShade, 'foliage');
    g.set(nx, ny, 4, brassShade(nx, ny, 4), 'brass');
    g.set(nx, ny, 1, brassShade(nx, ny, 1), 'brass');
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
      const sc = (mk === 'brass' ? 8 : mk === 'foliage' ? 6 : 2) + oy;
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
