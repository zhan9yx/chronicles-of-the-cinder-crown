/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_leather_tufted_club_armchair.js
 * INT-D03 Slice W4: Tufted Club Armchair (cognac hide upholstery via canonical 'fur').
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_leather_tufted_club_armchair';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铆钉旧革扶手安乐椅';
export const displayNameEn = 'Tufted Worn-Leather Club Armchair';

const MATERIAL_KEYS = Object.freeze(['fur', 'timber', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['study', 'guild_hall', 'lodge']),
  cultures: Object.freeze(['ironvein', 'frosthold']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'seat',
  'interior',
  'seating_furniture',
  'commonwealth_copperanvil',
  'marches_ironthorn',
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
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'seat',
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

function cognacShade(x, y, z, dimple) {
  const n = Math.sin(x * 1.4 + y * 1.2 + z * 1.5) * 0.5 + 0.5;
  const dark = 0x422112;
  const mid = 0x7b4022;
  const light = 0xb36438;
  let c = mixHex(dark, mid, clamp(0.24 + n * 0.46 + (dimple ? -0.18 : 0.14), 0, 1));
  c = mixHex(c, light, clamp((y / 14) * 0.34 + n * 0.28 - (dimple ? 0.32 : 0.08), 0, 1));
  return c;
}

function walnutShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.9 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x28170e, 0x52311d, clamp(0.25 + n * 0.65, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.8 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.32 + s * 0.6, 0, 1));
}

function buildGrid() {
  const W = 15; // 0.9375m
  const H = 14; // 0.875m
  const D = 15; // 0.9375m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // 4 turned walnut bun feet (y=0..1)
  for (const fx of [2, 12]) {
    for (const fz of [2, 12]) {
      g.set(fx, 0, fz, walnutShade(fx, 0, fz), 'timber');
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 1) {
            g.set(fx + dx, 1, fz + dz, walnutShade(fx + dx, 1, fz + dz), 'timber');
          }
        }
      }
    }
  }

  // Lower walnut frame apron (y=2)
  for (let x = 1; x <= 13; x++) {
    for (let z = 1; z <= 13; z++) {
      g.set(x, 2, z, walnutShade(x, 2, z), 'timber');
    }
  }

  // Deep cognac base deck & seat cushion (y=3..6)
  for (let x = 1; x <= 13; x++) {
    for (let z = 1; z <= 13; z++) {
      g.set(x, 3, z, cognacShade(x, 3, z, false), 'fur');
      g.set(x, 4, z, cognacShade(x, 4, z, false), 'fur');
    }
  }
  // Removable tufted seat cushion facing +Z (x=3..11, z=4..13, y=5..6)
  for (let x = 3; x <= 11; x++) {
    for (let z = 4; z <= 13; z++) {
      const isEdge = z === 13 || x === 3 || x === 11;
      const isDimple = !isEdge && ((x === 5 || x === 9) && (z === 7 || z === 10));
      g.set(x, 5, z, cognacShade(x, 5, z, false), 'fur');
      if (!isEdge) {
        g.set(x, 6, z, cognacShade(x, 6, z, isDimple), 'fur');
      } else if (z === 13) {
        g.set(x, 5, z, cognacShade(x, 5, z, false), 'fur');
      }
    }
  }

  // Wide rolled Chesterfield arms & equal-height tufted backrest (y=5..12)
  for (let y = 5; y <= 12; y++) {
    const isTopRoll = y >= 11;
    // Left & right arms
    for (const side of [0, 1]) {
      const axStart = side === 0 ? (isTopRoll ? 0 : 1) : (isTopRoll ? 12 : 12);
      const axEnd = side === 0 ? 2 : (isTopRoll ? 14 : 13);
      for (let x = axStart; x <= axEnd; x++) {
        for (let z = 1; z <= 12; z++) {
          if (y === 12 && (x === axStart || x === axEnd) && z === 12) continue;
          const isFrontStud = z === 12 && (y === 6 || y === 8 || y === 10) && x === (side === 0 ? 1 : 13);
          g.set(x, y, z, isFrontStud ? brassShade(x, y, z) : cognacShade(x, y, z, false), isFrontStud ? 'brass' : 'fur');
        }
      }
      // Front arm scroll face studs (+Z)
      if (y === 5 || y === 7 || y === 9) {
        const sx = side === 0 ? 2 : 12;
        g.set(sx, y, 13, brassShade(sx, y, 13), 'brass');
      }
    }

    // Equal-height tufted backrest at -Z (z=0..4)
    const zBackStart = isTopRoll ? 0 : 1;
    const zBackEnd = y <= 9 ? 4 : 3;
    for (let x = 2; x <= 12; x++) {
      for (let z = zBackStart; z <= zBackEnd; z++) {
        const isTuft = z === zBackEnd && ((x === 5 || x === 7 || x === 9) && (y === 8 || y === 10));
        g.set(x, y, z, isTuft ? brassShade(x, y, z) : cognacShade(x, y, z, isTuft), isTuft ? 'brass' : 'fur');
      }
    }
  }

  // Softly crowned upper crest roll across back (y=13)
  for (let x = 2; x <= 12; x++) {
    g.set(x, 13, 1, cognacShade(x, 13, 1, false), 'fur');
    g.set(x, 13, 2, cognacShade(x, 13, 2, false), 'fur');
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
      const sc = (mk === 'brass' ? 7 : mk === 'timber' ? 5 : 1) + oy;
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
    worldRole: 'seat',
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
