/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_tin_screw_flask.js
 * COMMON-11 Slice 4: Dented Tin Screw-Cap Hip Flask (`凹痕锡皮扁酒壶`).
 * Dry hollow vessel shell (`Rule #9`): zero liquid voxels, closedShell: true, initialMass: 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_tin_screw_flask';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'spiced_rum';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Dented Tin Screw-Cap Hip Flask';
const DISPLAY_NAME_ZH = '凹痕锡皮扁酒壶';
const MATERIAL_KEYS = Object.freeze(['metal', 'fur', 'brass']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'flat_flask',
    capacity_ml: 280,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 16 * VOXEL_SIZE,
    min: Object.freeze([-5 * VOXEL_SIZE, 2 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
    max: Object.freeze([5 * VOXEL_SIZE, 13 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'flask', 'hip_flask', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['belt', 'pocket', 'tabletop', 'hand']),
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
              if (!pick || mk === 'brass') {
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

function tinShade(x, y, z, isDent) {
  const dark = 0x5c646d;
  const mid = 0x9aa4ae;
  const sheen = 0xd2dce6;
  const brushed = Math.sin(x * 0.9 + y * 0.4) * 0.5 + 0.5;
  let c = mixHex(dark, mid, clamp(0.28 + (y / 16) * 0.45 + brushed * 0.28, 0, 1));
  if (isDent) c = mixHex(c, dark, 0.35);
  else c = mixHex(c, sheen, clamp(brushed * 0.32 + (z > 6 ? 0.2 : 0) - 0.14, 0, 1));
  return c;
}

function buildGrid() {
  const W = 18;
  const H = 20;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5;
  const czBase = 5.5;

  // Curved kidney-profile hip flask body (y = 0..13), hollow dry interior (y = 2..12)!
  for (let y = 0; y <= 13; y++) {
    const halfW = y === 0 ? 5.6 : (y === 12 ? 5.8 : (y === 13 ? 4.4 : 6.4));
    const halfD = y === 0 ? 2.6 : (y >= 12 ? 2.4 : 3.2);

    for (let x = 1; x <= 16; x++) {
      const nx = (x - cx) / halfW;
      if (Math.abs(nx) > 1.0) continue;
      // Gentle ergonomic kidney curve along Z
      const curveZ = czBase + (nx * nx - 0.35) * 1.65;
      for (let z = 0; z < D; z++) {
        const dz = Math.abs(z - curveZ);
        if (dz > halfD) continue;
        // Hollow interior air chamber
        const innerWall = y >= 2 && y <= 11 && Math.abs(nx) < 0.72 && dz < halfD - 1.3;
        if (innerWall) continue;
        // Hammered dent relief recess on front & back flanks (keep recessed inner metal backing watertight!)
        const isFrontDent = x >= 11 && x <= 12 && y >= 9 && y <= 10 && z >= curveZ + halfD - 0.9;
        const isBackDent = x >= 4 && x <= 5 && y >= 3 && y <= 4 && z <= curveZ - halfD + 0.9;
        if (isFrontDent || isBackDent) {
          const backZ = isFrontDent ? z - 1 : z + 1;
          if (g.inBounds(x, y, backZ)) {
            g.set(x, y, backZ, tinShade(x, y, backZ, true), 'metal');
          }
          continue;
        }

        const isBand = y >= 5 && y <= 8;
        if (isBand) {
          const seam = x === 3 || x === 14;
          const col = seam ? 0x3b2416 : mixHex(0x52311d, 0x865434, clamp(0.3 + Math.sin(x * 0.7) * 0.4 + (y - 5) * 0.12, 0, 1));
          g.set(x, y, z, col, 'fur');
        } else {
          g.set(x, y, z, tinShade(x, y, z, false), 'metal');
        }
      }
    }
  }

  // Ensure every dent recess is backed by a watertight inner metal wall & flush y=0..1 bottom front seam
  for (let y = 0; y <= 1; y++) {
    const halfW = y === 0 ? 5.6 : 6.4;
    const halfD = y === 0 ? 2.6 : 3.2;
    for (let x = 2; x <= 15; x++) {
      const nx = (x - cx) / halfW;
      if (Math.abs(nx) > 1.0) continue;
      const curveZ = czBase + (nx * nx - 0.35) * 1.65;
      for (let z = 0; z < D; z++) {
        if (Math.abs(z - curveZ) <= halfD && !g.get(x, y, z)) {
          g.set(x, y, z, tinShade(x, y, z, false), 'metal');
        }
      }
    }
  }
  for (const [dx, dy, dzDir] of [
    [11, 9, -1], [12, 9, -1], [11, 10, -1], [12, 10, -1],
    [4, 3, 1], [5, 3, 1], [4, 4, 1], [5, 4, 1],
  ]) {
    const nx = (dx - cx) / 6.4;
    const curveZ = czBase + (nx * nx - 0.35) * 1.65;
    const edgeZ = dzDir === -1 ? Math.floor(curveZ + 3.2) : Math.ceil(curveZ - 3.2);
    const backZ = edgeZ + dzDir;
    if (g.inBounds(dx, dy, backZ)) {
      g.set(dx, dy, backZ, tinShade(dx, dy, backZ, true), 'metal');
    }
  }

  // +1-voxel raised stitched FUR leather belly band wrapping y = 5..8
  for (let y = 5; y <= 8; y++) {
    for (let x = 2; x <= 15; x++) {
      const nx = (x - cx) / 6.4;
      if (Math.abs(nx) > 1.0) continue;
      const curveZ = czBase + (nx * nx - 0.35) * 1.65;
      const fz = Math.round(curveZ + 3.6);
      const bz = Math.round(curveZ - 3.6);
      const stitch = (y === 5 || y === 8) && (x % 2 === 0);
      const col = stitch ? 0xc2a274 : mixHex(0x4b2c1a, 0x7a4a2b, clamp(0.3 + (x / 16) * 0.45, 0, 1));
      if (g.inBounds(x, y, fz)) g.set(x, y, fz, col, 'fur');
      if (g.inBounds(x, y, bz)) g.set(x, y, bz, col, 'fur');
    }
  }

  // Brass corner buckle studs on front leather belly band
  for (const [bx, by] of [[8, 6], [9, 6], [8, 7], [9, 7]]) {
    g.set(bx, by, 9, mixHex(0xa87c2a, 0xe8c264, (bx - 8) * 0.4 + (by - 6) * 0.4), 'brass');
  }

  // Hollow neck collar (y = 14..15)
  for (let y = 14; y <= 15; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const r = Math.hypot(x - cx, z - (czBase - 0.55));
        if (r <= 2.3 && (y === 14 ? r >= 1.1 : r >= 1.0)) {
          g.set(x, y, z, tinShade(x, y, z, false), 'metal');
        }
      }
    }
  }

  // Knurled captive BRASS screw cap (y = 16..18) + side hinge arm locking to flask shoulder
  for (let y = 16; y <= 18; y++) {
    const rMax = y === 18 ? 2.2 : 2.65;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const r = Math.hypot(x - cx, z - (czBase - 0.55));
        if (r <= rMax) {
          const ang = Math.atan2(z - (czBase - 0.55), x - cx);
          const knurl = y <= 17 && Math.sin(ang * 8) > 0.35 ? 0.4 : 0;
          const col = mixHex(0x8c6420, 0xf2cd6d, clamp(0.32 + knurl + Math.sin(ang + 0.7) * 0.32, 0, 1));
          g.set(x, y, z, col, 'brass');
        }
      }
    }
  }
  // Brass hinge arm anchoring cap to +X shoulder
  for (let y = 13; y <= 17; y++) {
    const col = mixHex(0x9a7026, 0xdfb454, (y - 13) / 4);
    g.set(11, y, 5, col, 'brass');
    if (y >= 16) g.set(10, y, 5, col, 'brass');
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
