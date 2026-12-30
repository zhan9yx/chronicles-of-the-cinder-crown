/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_stout_clay_pitcher_small.js
 * COMMON-11 Slice 4: Stout Everyday Clay Drinking Jug (`矮肚日常陶水壶`).
 * Dry hollow vessel shell (`Rule #9`): zero liquid voxels, closedShell: true, initialMass: 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_stout_clay_pitcher_small';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Stout Everyday Clay Drinking Jug';
const DISPLAY_NAME_ZH = '矮肚日常陶水壶';
const MATERIAL_KEYS = Object.freeze(['tile', 'glaze', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pitcher',
    capacity_ml: 650,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 17 * VOXEL_SIZE,
    min: Object.freeze([-4 * VOXEL_SIZE, 2 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([4 * VOXEL_SIZE, 16 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'pitcher', 'clay', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['tabletop', 'shelf', 'hand']),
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
        for (let dy = 0; dy < 2 && !pick; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2 && !pick; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2 && !pick; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (v) pick = v;
            }
          }
        }
        if (pick) {
          const mk = src.materialKeys[(pick >>> 24) - 1] || MATERIAL_KEYS[0];
          dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

function clayShade(y, angle, rDiff) {
  const base = 0x8f5236;
  const dark = 0x5c3322;
  const warm = 0xb9744d;
  const wheelBand = Math.sin(y * 1.15) * 0.5 + 0.5;
  const sun = Math.sin(angle + 0.7) * 0.5 + 0.5;
  let c = mixHex(dark, base, clamp(0.28 + (y / 17) * 0.48 + sun * 0.24, 0, 1));
  c = mixHex(c, warm, clamp(wheelBand * 0.34 + sun * 0.22 + rDiff * 0.14 - 0.1, 0, 1));
  return c;
}

function glazeShade(y, angle) {
  const darkAmber = 0x5b4228;
  const midCream = 0xc5a87a;
  const highlight = 0xe5d2ad;
  const sun = Math.sin(angle + 0.8) * 0.5 + 0.5;
  const sheen = clamp((y - 9) / 8, 0, 1);
  let c = mixHex(darkAmber, midCream, clamp(0.3 + sheen * 0.45 + sun * 0.25, 0, 1));
  c = mixHex(c, highlight, clamp(sun * 0.42 + sheen * 0.32 - 0.2, 0, 1));
  return c;
}

function buildGrid() {
  const W = 18;
  const H = 20;
  const D = 22;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5;
  const cz = 11.5;

  // Profile [outerR, innerR] by Y: stout foot ring -> wide belly -> narrow neck -> flared rim
  const profile = [
    [4.4, 0.0], // y=0 foot pad
    [4.6, 0.0], // y=1 solid base floor
    [5.2, 3.0], // y=2 hollow chamber starts
    [5.9, 3.9],
    [6.4, 4.4],
    [6.7, 4.7],
    [6.8, 4.8], // y=6 widest stout belly
    [6.7, 4.7],
    [6.4, 4.4],
    [5.9, 3.9],
    [5.3, 3.3],
    [4.6, 2.7], // y=11 shoulder taper
    [4.0, 2.3],
    [3.7, 2.1], // y=13 neck waist
    [3.8, 2.2],
    [4.2, 2.6],
    [4.6, 3.0], // y=16 flared lip
    [4.8, 3.3], // y=17 rolled rim
  ];

  for (let y = 0; y < profile.length; y++) {
    const [rOut, rIn] = profile[y];
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || (rIn > 0 && r < rIn)) continue;
        const ang = Math.atan2(dz, dx);
        // Subtle scalloped drip border for upper glaze dip
        const dripY = 10.6 + Math.sin(ang * 5.0) * 1.15 + Math.cos(ang * 3.0) * 0.55;
        if (y === 0) {
          g.set(x, y, z, mixHex(0x4f3a2a, 0x6b503b, (Math.sin(ang) * 0.5 + 0.5) * 0.7), 'endgrain');
        } else if (y >= dripY && r >= rOut - 1.35) {
          g.set(x, y, z, glazeShade(y, ang), 'glaze');
        } else if (y === 16 || y === 17) {
          g.set(x, y, z, glazeShade(y, ang), 'glaze');
        } else {
          g.set(x, y, z, clayShade(y, ang, r - rIn), 'tile');
        }
      }
    }
  }

  // +1-voxel raised glaze drip beads at scalloped transition
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    const dripY = Math.round(10.6 + Math.sin(ang * 5.0) * 1.15 + Math.cos(ang * 3.0) * 0.55);
    const r = (profile[dripY]?.[0] ?? 5.0) + 0.45;
    const x = Math.round(cx + Math.cos(ang) * r);
    const z = Math.round(cz + Math.sin(ang) * r);
    if (g.inBounds(x, dripY, z) && Math.sin(ang * 5.0) < -0.5) {
      g.set(x, dripY, z, glazeShade(dripY, ang), 'glaze');
    }
  }

  // Pinched pouring spout extending forward on +Z (hollow U-channel!)
  for (let k = 0; k < 4; k++) {
    const z = Math.round(cz + 3.5 + k);
    const yBase = 14 + Math.floor(k * 0.8);
    const halfW = Math.max(1, 2 - Math.floor(k / 2));
    for (let y = yBase; y <= 17 + (k >= 2 ? 1 : 0); y++) {
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        if (!g.inBounds(x, y, z)) continue;
        // Keep interior spout channel open on top
        if (y >= yBase + 1 && Math.abs(x - cx) < halfW) {
          g.clear(x, y, z);
          continue;
        }
        g.set(x, y, z, glazeShade(y, Math.PI * 0.5), 'glaze');
      }
    }
  }

  // Sturdy curved strap C-handle anchored into neck and belly on -Z
  const hSteps = 36;
  for (let i = 0; i <= hSteps; i++) {
    const t = i / hSteps; // 0 = upper neck anchor, 1 = belly anchor
    const hy = 15.2 - t * 9.8;
    const hz = cz - 3.6 - Math.sin(t * Math.PI) * 5.8;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(hy);
        const z = Math.round(hz + dz);
        if (!g.inBounds(x, y, z)) continue;
        g.set(x, y, z, clayShade(y, -Math.PI * 0.5 + dx * 0.25, 0.7), 'tile');
      }
    }
  }
  // +1-voxel raised thumb rest atop handle shoulder
  g.set(8, 16, 4, glazeShade(16, -Math.PI * 0.5), 'glaze');
  g.set(9, 16, 4, glazeShade(16, -Math.PI * 0.5), 'glaze');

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
