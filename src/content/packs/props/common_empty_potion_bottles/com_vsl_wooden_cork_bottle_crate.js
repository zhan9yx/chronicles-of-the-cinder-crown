/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_wooden_cork_bottle_crate.js
 * COMMON-11 Slice 4: Slatted Crate of Six Empty Bottles (`六格空玻璃瓶木箱`).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop', world span <= 1.15m (`18 x 12 x 14`).
 * - Dry hollow vessel shell (`Rule #9`): 6 distinct hollow empty glass bottles with endgrain corks.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_wooden_cork_bottle_crate';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Slatted Crate of Six Empty Bottles';
const DISPLAY_NAME_ZH = '六格空玻璃瓶木箱';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'glass']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle_crate',
    capacity_ml: 1800,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 10 * VOXEL_SIZE,
    min: Object.freeze([-7 * VOXEL_SIZE, 1 * VOXEL_SIZE, -5 * VOXEL_SIZE]),
    max: Object.freeze([7 * VOXEL_SIZE, 9 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'crate', 'bottle_crate', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['floor', 'tabletop']),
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
              if (!pick || mk === 'iron') {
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

function woodShade(x, y, z, isEnd) {
  const dark = isEnd ? 0x5c3e26 : 0x6b472b;
  const mid = isEnd ? 0x865d3b : 0x93653e;
  const light = isEnd ? 0xa67952 : 0xb27e51;
  const grain = (Math.sin(x * 1.15 + z * 0.7) * 0.5 + 0.5) * 0.5 + (y / 8) * 0.35;
  let c = mixHex(dark, mid, clamp(grain, 0, 1));
  c = mixHex(c, light, clamp(grain - 0.35, 0, 1));
  return c;
}

function buildGrid() {
  const W = 18;
  const H = 12;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Bottom plank deck flush at y = 0
  for (let z = 1; z <= 12; z++) {
    for (let x = 1; x <= 16; x++) {
      g.set(x, 0, z, woodShade(x, 0, z, x === 1 || x === 16), (x === 1 || x === 16) ? 'endgrain' : 'timber');
    }
  }

  // Four corner posts (endgrain top caps)
  for (const [px, pz] of [[1, 1], [16, 1], [1, 12], [16, 12]]) {
    for (let y = 1; y <= 7; y++) {
      g.set(px, y, pz, woodShade(px, y, pz, true), 'endgrain');
    }
  }

  // Slatted front/back & side rails with open gaps between planks (y=1..2, y=4..5, y=7)
  for (const y of [1, 2, 4, 5, 7]) {
    for (let x = 2; x <= 15; x++) {
      g.set(x, y, 1, woodShade(x, y, 1, false), 'timber');
      g.set(x, y, 12, woodShade(x, y, 12, false), 'timber');
    }
    for (let z = 2; z <= 11; z++) {
      // Hand-hold cutout on upper side rail
      if (y === 5 && z >= 5 && z <= 8) continue;
      g.set(1, y, z, woodShade(1, y, z, true), 'timber');
      g.set(16, y, z, woodShade(16, y, z, true), 'timber');
    }
  }

  // +1-voxel raised IRON corner L-brackets at bottom & top corners
  for (const sx of [0, 17]) {
    for (const sz of [0, 13]) {
      for (const y of [0, 1, 6, 7]) {
        const col = mixHex(0x2a2f35, 0x57606a, y / 7);
        g.set(sx === 0 ? 1 : 16, y, sz, col, 'iron');
        g.set(sx, y, sz === 0 ? 1 : 12, col, 'iron');
      }
    }
  }

  // Internal 2x3 wooden compartment dividers
  for (let y = 1; y <= 6; y++) {
    for (let z = 2; z <= 11; z++) {
      g.set(6, y, z, woodShade(6, y, z, false), 'timber');
      g.set(11, y, z, woodShade(11, y, z, false), 'timber');
    }
    for (let x = 2; x <= 15; x++) {
      g.set(x, y, 6, woodShade(x, y, 6, false), 'timber');
      g.set(x, y, 7, woodShade(x, y, 7, false), 'timber');
    }
  }

  // 6 distinct HOLLOW empty glass bottles seated in the 2x3 slots with endgrain cork stoppers
  const slots = [
    { cx: 3.5, cz: 3.5, tint: 0x6ea88f, hi: 0xb5e6cf },
    { cx: 8.5, cz: 3.5, tint: 0xa87c3e, hi: 0xe6c382 },
    { cx: 13.5, cz: 3.5, tint: 0x739db0, hi: 0xc2e2f0 },
    { cx: 3.5, cz: 9.5, tint: 0x99733d, hi: 0xdec086 },
    { cx: 8.5, cz: 9.5, tint: 0x6c9c87, hi: 0xb4ded0 },
    { cx: 13.5, cz: 9.5, tint: 0x7899b5, hi: 0xc8e0f5 },
  ];

  for (let idx = 0; idx < slots.length; idx++) {
    const s = slots[idx];
    const hMax = 9 + (idx % 2);
    // Bottle belly (y=1..4) — strictly hollow center!
    for (let y = 1; y <= 4; y++) {
      for (let dz = -1.5; dz <= 1.5; dz += 1) {
        for (let dx = -1.5; dx <= 1.5; dx += 1) {
          const x = Math.round(s.cx + dx);
          const z = Math.round(s.cz + dz);
          const r = Math.hypot(dx, dz);
          // Hollow 2x2 center for y=2..4
          if (y >= 2 && r < 0.9) continue;
          if (r <= 2.15) {
            const c = mixHex(s.tint, s.hi, clamp((y / 6) * 0.45 + (dx > 0 ? 0.35 : 0), 0, 1));
            g.set(x, y, z, c, 'glass');
          }
        }
      }
    }
    // Sloped face-connected shoulder ring at y=5 bridging outer belly walls to 2x2 neck
    for (let dz = -1.5; dz <= 1.5; dz += 1) {
      for (let dx = -1.5; dx <= 1.5; dx += 1) {
        const x = Math.round(s.cx + dx);
        const z = Math.round(s.cz + dz);
        const r = Math.hypot(dx, dz);
        if (r >= 0.65 && r <= 2.15) {
          const c = mixHex(s.tint, s.hi, clamp((5 / 6) * 0.45 + (dx > 0 ? 0.35 : 0), 0, 1));
          g.set(x, 5, z, c, 'glass');
        }
      }
    }
    // Tapered bottle neck (y=6..hMax-1)
    for (let y = 6; y <= hMax - 1; y++) {
      const x0 = Math.floor(s.cx);
      const z0 = Math.floor(s.cz);
      for (let dz = 0; dz <= 1; dz++) {
        for (let dx = 0; dx <= 1; dx++) {
          const c = mixHex(s.tint, s.hi, 0.35 + (dx + dz) * 0.2);
          g.set(x0 + dx, y, z0 + dz, c, 'glass');
        }
      }
    }
    // Endgrain cork stopper protruding atop neck
    g.set(Math.floor(s.cx), hMax, Math.floor(s.cz), 0xa8825a, 'endgrain');
    g.set(Math.ceil(s.cx), hMax, Math.floor(s.cz), 0x8d6944, 'endgrain');
    g.set(Math.floor(s.cx), hMax, Math.ceil(s.cz), 0x9b754f, 'endgrain');
    g.set(Math.ceil(s.cx), hMax, Math.ceil(s.cz), 0x7d5c3b, 'endgrain');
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
