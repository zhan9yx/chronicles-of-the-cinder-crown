/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_gourd_travel_canteen.js
 * COMMON-11 Slice 4: Hollowed Dried-Gourd Travel Canteen (`干葫芦旅行水囊`).
 * Dry hollow vessel shell (`Rule #9`): zero liquid voxels, closedShell: true, initialMass: 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_gourd_travel_canteen';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Hollowed Dried-Gourd Travel Canteen';
const DISPLAY_NAME_ZH = '干葫芦旅行水囊';
const MATERIAL_KEYS = Object.freeze(['timber', 'glaze', 'fabric', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'gourd',
    capacity_ml: 550,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 19 * VOXEL_SIZE,
    min: Object.freeze([-4 * VOXEL_SIZE, 2 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([4 * VOXEL_SIZE, 17 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'gourd', 'canteen', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['belt', 'tabletop', 'hand']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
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

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'fabric') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
      }
    }
  }
  return dst;
}

function gourdColor(y, ang, isGlossy) {
  const dark = 0x7e4d1e;
  const ochre = 0xb97d32;
  const golden = 0xdba64c;
  const sun = Math.sin(ang + 0.8) * 0.5 + 0.5;
  const speckle = Math.sin(y * 1.4 + ang * 3.0) * 0.5 + 0.5;
  let c = mixHex(dark, ochre, clamp(0.28 + (y / 19) * 0.44 + sun * 0.28, 0, 1));
  c = mixHex(c, golden, clamp((isGlossy ? 0.36 : 0.16) + sun * 0.28 + speckle * 0.16, 0, 1));
  return c;
}

function buildGrid() {
  const W = 18;
  const H = 24;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5;
  const cz = 8.5;

  // Double-bulb calabash profile [rOut, rIn]
  const profile = [
    [3.8, 0.0], // y=0 flat base seat
    [5.0, 0.0], // y=1 solid base
    [5.9, 3.6], // y=2 lower bulb cavity
    [6.4, 4.2],
    [6.7, 4.5],
    [6.7, 4.5], // y=5 widest lower bulb
    [6.4, 4.2],
    [5.9, 3.7],
    [5.1, 3.0],
    [4.1, 2.3],
    [3.4, 1.9], // y=10 narrow waist
    [3.6, 2.0],
    [4.3, 2.5],
    [4.8, 2.9], // y=13 upper bulb
    [5.0, 3.1],
    [4.8, 2.9],
    [4.1, 2.3],
    [3.2, 1.8],
    [2.5, 1.3], // y=18 neck
    [2.7, 1.3], // y=19 rim flare
  ];

  for (let y = 0; y < profile.length; y++) {
    const [rOut, rIn] = profile[y];
    const isUpper = y >= 11;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > rOut || (rIn > 0 && r < rIn)) continue;
        const ang = Math.atan2(z - cz, x - cx);
        const glossy = isUpper || (r > rOut - 1.1 && Math.sin(ang + 0.7) > 0.35);
        g.set(x, y, z, gourdColor(y, ang, glossy), glossy ? 'glaze' : 'timber');
      }
    }
  }

  // +1-voxel braided crimson/tan FABRIC waist cord wrapping y = 10..11
  for (let y = 10; y <= 11; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r >= 3.6 && r <= 4.7) {
          const ang = Math.atan2(z - cz, x - cx);
          const braid = Math.sin(ang * 10 + y * 2.2) > 0;
          const col = braid ? mixHex(0x8c2424, 0xb83732, (y - 10) * 0.5 + 0.25) : mixHex(0xa88a5e, 0xd4b686, 0.4);
          g.set(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Braided side carry loops protruding from waist cord at -X/+X
  for (const sgn of [-1, 1]) {
    const lx = Math.round(cx + sgn * 5.2);
    for (let y = 9; y <= 13; y++) {
      const col = (y % 2 === 0) ? 0xa32c28 : 0xc49f6c;
      g.set(lx, y, 8, col, 'fabric');
      g.set(lx, y, 9, col, 'fabric');
      if (y === 13 || y === 9) {
        g.set(lx - sgn, y, 8, col, 'fabric');
        g.set(lx - sgn, y, 9, col, 'fabric');
      }
    }
  }

  // Tapered endgrain wooden peg stopper (y = 18..22) seated face-adjacently in neck, leaving bulbs hollow
  for (let y = 18; y <= 22; y++) {
    const r = y === 18 ? 1.25 : (y === 19 ? 1.55 : (y === 20 ? 2.05 : (y === 21 ? 2.1 : 2.15)));
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          const ang = Math.atan2(z - cz, x - cx);
          g.set(x, y, z, mixHex(0x6e4f34, 0x9c7450, clamp(0.35 + Math.sin(ang) * 0.4, 0, 1)), 'endgrain');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
    fluidContainers,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts) { return build(ITEM_ID, opts); }
export function createInstance(opts) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
