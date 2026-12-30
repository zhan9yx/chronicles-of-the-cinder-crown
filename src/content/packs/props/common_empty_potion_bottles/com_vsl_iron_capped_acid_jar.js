/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_iron_capped_acid_jar.js
 * COMMON-11 Slice 4: Lead-Corked Heavy Glass Acid Jar (`重玻璃铅塞酸剂罐`).
 * Dry hollow vessel shell (`Rule #9`): zero liquid voxels, closedShell: true, initialMass: 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_iron_capped_acid_jar';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'vinegar_brine';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Lead-Corked Heavy Glass Acid Jar';
const DISPLAY_NAME_ZH = '重玻璃铅塞酸剂罐';
const MATERIAL_KEYS = Object.freeze(['glass', 'iron', 'metal', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'jar',
    capacity_ml: 260,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 16 * VOXEL_SIZE,
    min: Object.freeze([-4 * VOXEL_SIZE, 2 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([4 * VOXEL_SIZE, 14 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'jar', 'glass', 'acid', 'dry_shell', 'common_everyday']),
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
              if (!pick || mk === 'iron' || mk === 'metal') {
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

function glassGreenShade(y, ang, isRib) {
  const deep = 0x4d7362;
  const mid = 0x7da890;
  const sheen = 0xb8dec4;
  const sun = Math.sin(ang + 0.9) * 0.5 + 0.5;
  let c = mixHex(deep, mid, clamp(0.28 + sun * 0.52 + (y / 16) * 0.2, 0, 1));
  if (isRib) c = mixHex(c, sheen, 0.35 + sun * 0.28);
  else c = mixHex(c, sheen, clamp(sun * 0.32 - 0.14, 0, 1));
  return c;
}

function buildGrid() {
  const W = 18;
  const H = 22;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5;
  const cz = 8.5;

  // Thick-walled pale-green cylindrical acid jar with +1-voxel reinforcing ribs
  for (let y = 0; y <= 15; y++) {
    let rOut = 5.4;
    let rIn = 3.5;
    let isRib = false;
    if (y === 0) { rOut = 5.8; rIn = 0; }
    else if (y === 1) { rOut = 5.6; rIn = 0; }
    else if (y === 4 || y === 8 || y === 12) { rOut = 6.1; isRib = true; }
    else if (y === 13) { rOut = 4.9; rIn = 3.0; }
    else if (y === 14) { rOut = 4.1; rIn = 2.6; }
    else if (y === 15) { rOut = 4.7; rIn = 2.7; isRib = true; }

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || (rIn > 0 && r < rIn)) continue;
        const ang = Math.atan2(dz, dx);
        g.set(x, y, z, glassGreenShade(y, ang, isRib), 'glass');
      }
    }
  }

  // Iron neck collar ring wrapping at y = 14
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 4.0 && r <= 5.2) {
        const ang = Math.atan2(z - cz, x - cx);
        const col = mixHex(0x2d3238, 0x58606a, clamp(0.3 + Math.sin(ang + 0.6) * 0.45, 0, 1));
        g.set(x, 14, z, col, 'iron');
      }
    }
  }

  // Inner endgrain cork gasket seated inside upper neck (leaving chamber y=2..13 hollow!)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 2.65) {
        const ang = Math.atan2(z - cz, x - cx);
        const c = mixHex(0x7c5b3e, 0xa8825d, clamp(0.3 + Math.sin(ang) * 0.4, 0, 1));
        g.set(x, 15, z, c, 'endgrain');
      }
    }
  }

  // Heavy dark metal lead stopper cap with stepped top knob (y = 16..18)
  for (let y = 16; y <= 18; y++) {
    const rCap = y === 16 ? 4.2 : (y === 17 ? 3.8 : 2.5);
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= rCap) {
          const ang = Math.atan2(z - cz, x - cx);
          const col = mixHex(0x3a3d45, 0x6c7280, clamp(0.25 + ((y - 16) * 0.25) + Math.sin(ang + 0.7) * 0.3, 0, 1));
          g.set(x, y, z, col, 'metal');
        }
      }
    }
  }

  // Iron clamp bail & side wire struts locking over the lead cap
  for (let y = 14; y <= 19; y++) {
    const col = mixHex(0x282c32, 0x4f5560, (y - 14) / 5);
    g.set(3, y, 8, col, 'iron');
    g.set(3, y, 9, col, 'iron');
    g.set(14, y, 8, col, 'iron');
    g.set(14, y, 9, col, 'iron');
  }
  for (let x = 4; x <= 13; x++) {
    const archY = 19 + (x >= 6 && x <= 11 ? 1 : 0);
    const col = mixHex(0x31363d, 0x636b76, Math.sin((x / 14) * Math.PI));
    g.set(x, archY, 8, col, 'iron');
    g.set(x, archY, 9, col, 'iron');
    if (x === 6 || x === 11) {
      g.set(x, 19, 8, col, 'iron');
      g.set(x, 19, 9, col, 'iron');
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
