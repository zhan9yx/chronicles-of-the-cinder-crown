/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_copperanvil_riveted_iron_pillar.js
 * INT-D04 Slice W4: Copperanvil Riveted Iron Interior Pillar.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_copperanvil_riveted_iron_pillar';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧铆接铁柱与铜箍';
export const displayNameEn = 'Copperanvil Riveted Iron Interior Pillar';

const MATERIAL_KEYS = Object.freeze(['forged_metal', 'iron', 'ashlar', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['smithy', 'workshop', 'guild_hall']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'pillar',
  surfaceSlots: Object.freeze(['wall_column']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'pillar',
  'ironvein',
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
  subFamily: 'pillar',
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

function forgedShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 0.7 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x3a3e45, 0x6f7682, clamp(0.24 + n * 0.64, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.7 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x23262b, 0x4c525b, clamp(0.24 + n * 0.6, 0, 1));
}

function ashlarShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.5 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x7c7871, 0xb9b3a7, clamp(0.26 + n * 0.62, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.9 + z * 1.4) * 0.5 + 0.5;
  return mixHex(0x9a6d22, 0xf2cb63, clamp(0.32 + s * 0.58, 0, 1));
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

function buildGrid() {
  const W = 12; // 0.75m
  const H = 44; // 2.75m
  const D = 12; // 0.75m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Bolted ashlar plinth base at y=0..2
  fillBox(g, 1, 10, 0, 1, 1, 10, ashlarShade, 'ashlar');
  fillBox(g, 2, 9, 2, 2, 2, 9, ashlarShade, 'ashlar');

  // Heavy iron baseplate with 4 brass anchor bolts at y=3..4
  fillBox(g, 2, 9, 3, 4, 2, 9, ironShade, 'iron');
  for (const [bx, bz] of [[2, 2], [9, 2], [2, 9], [9, 9]]) {
    g.set(bx, 4, bz, brassShade(bx, 4, bz), 'brass');
    g.set(bx, 5, bz, brassShade(bx, 5, bz), 'brass');
  }

  // Industrial octagonal/flanged forged_metal & iron hall column shaft (y=5..37)
  for (let y = 5; y <= 37; y++) {
    // Core square 4x4 (x=4..7, z=4..7)
    fillBox(g, 4, 7, y, y, 4, 7, ironShade, 'iron');
    // Projecting cardinal flanges (forged_metal I-beam/cruciform relief)
    fillBox(g, 3, 8, y, y, 5, 6, forgedShade, 'forged_metal');
    fillBox(g, 5, 6, y, y, 3, 8, forgedShade, 'forged_metal');
  }

  // 3D riveted brass collar bands at y=11..12, 21..22, 31..32
  for (const cy of [11, 21, 31]) {
    for (let y = cy; y <= cy + 1; y++) {
      for (let z = 3; z <= 8; z++) {
        for (let x = 3; x <= 8; x++) {
          if ((x === 3 || x === 8) && (z === 3 || z === 8)) continue;
          g.set(x, y, z, brassShade(x, y, z), 'brass');
        }
      }
    }
    // Cardinal rivet studs
    for (const [rx, rz] of [[5, 2], [6, 2], [5, 9], [6, 9], [2, 5], [2, 6], [9, 5], [9, 6]]) {
      g.set(rx, cy, rz, forgedShade(rx, cy, rz), 'forged_metal');
    }
  }

  // Flared top gusset brackets & bolted capital (y=36..43)
  fillBox(g, 3, 8, 36, 37, 3, 8, ironShade, 'iron');
  fillBox(g, 2, 9, 38, 39, 4, 7, forgedShade, 'forged_metal');
  fillBox(g, 4, 7, 38, 39, 2, 9, forgedShade, 'forged_metal');
  // Brass upper collar ring (y=40)
  fillBox(g, 2, 9, 40, 40, 2, 9, brassShade, 'brass');
  // Wide top iron capital plate (y=41..42)
  fillBox(g, 1, 10, 41, 41, 1, 10, ironShade, 'iron');
  fillBox(g, 2, 9, 42, 42, 2, 9, forgedShade, 'forged_metal');
  // Tapered ashlar cap crest (y=43)
  fillBox(g, 4, 7, 43, 43, 4, 7, ashlarShade, 'ashlar');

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
      const sc = (mk === 'brass' ? 9 : mk === 'ashlar' ? 7 : mk === 'forged_metal' ? 5 : 2) + oy;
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
