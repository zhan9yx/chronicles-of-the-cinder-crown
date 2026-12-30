/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_eye_adult_pixel_calm.js
 * Wave V7-PRESET-02 Slice 3 — Adult Pixel Calm Eye (Option-3 34x38x34 @ 0.0125m)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_eye_adult_pixel_calm';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
export const CATEGORY = 'races_classes';
export const SUB_KIND = 'eye_style';

const DISPLAY_NAME_EN = 'Adult Pixel Calm Eye';
const DISPLAY_NAME_ZH = '成人像素沉静眼';
const MATERIAL_KEYS = Object.freeze(['eye_cornea', 'eyelid_skin', 'skin_living']);

export const allowedAgeCohorts = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const TRAITS = Object.freeze({
  w: 3,
  h: 1,
  styleGroup: 'pixel',
  lashMode: 'subtle',
  recessDepthV: 1,
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  subKind: SUB_KIND,
  packId: PACK_ID,
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  traits: TRAITS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  zeroMatteVoxel: true,
  forbidSphereGeometry: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['races_classes', 'eye_style', 'teardown_v7_option3', 'human', 'adult', 'pixel']),
    mounts: Object.freeze(['head', 'eye_socket_l', 'eye_socket_r']),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function skinTone(x, y, z, cx, yMid) {
  const dx = (x - cx) / 6.5;
  const dy = (y - yMid) / 4.8;
  const shadow = Math.max(0, Math.abs(dx) - 0.48) * 24;
  const hi = Math.max(0, dy) * 8 + (z - 21) * 3.5;
  return rgb(
    224 + hi - shadow,
    182 + hi * 0.85 - shadow * 0.9,
    150 + hi * 0.72 - shadow * 0.82,
  );
}

function lidTone(x, y, cx) {
  const grad = Math.abs(x - cx) * 2.0 + (y - 19) * 2.5;
  return rgb(84 + grad, 64 + grad * 0.85, 56 + grad * 0.75);
}

function irisCell(lx) {
  // Same-side upper_left specular catchlight on BOTH Left & Right eyes (h=1 -> ly=0)
  if (lx === 0) return 0xf2f7ff;
  if (lx === 1) return rgb(42, 62, 88); // calm slate-blue pupil/iris core
  return rgb(92, 126, 158); // slate-blue iris edge
}

function buildGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;

  // Balanced universal adult orbital plaque (y=16..24)
  for (let y = 16; y <= 24; y += 1) {
    const ny = (y - 20.0) / 4.6;
    const rx = 6.5 - Math.pow(Math.abs(ny), 2.5) * 1.2;
    for (let x = 10; x <= 23; x += 1) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) > 1.0) continue;
      const zFront = Math.round(24.0 - Math.pow(Math.abs(dx), 2.5) * 2.1);
      for (let z = 19; z <= zFront; z += 1) {
        g.set(x, y, z, skinTone(x, y, z, cx, 20.0), 'skin_living');
      }
    }
  }

  // Calm straight nose bridge
  for (let y = 16; y <= 19; y += 1) {
    g.set(16, y, 25, skinTone(16, y, 25, cx, 20.0), 'skin_living');
    g.set(17, y, 25, skinTone(17, y, 25, cx, 20.0), 'skin_living');
  }

  // Bilateral 1v-recessed pixel calm eyes (w=3, h=1) at y=19
  const w = TRAITS.w;
  const eyeY = 19;
  const eyeStarts = [12, 19];
  for (const x0 of eyeStarts) {
    for (let lx = 0; lx < w; lx += 1) {
      const x = x0 + lx;
      for (let zz = 24; zz <= 26; zz += 1) g.cells[(x) + (eyeY) * g._strideY + zz * g._strideZ] = 0;
      g.set(x, eyeY, 23, irisCell(lx), 'eye_cornea');
      // Subtle flush upper lash line
      g.set(x, eyeY + 1, 24, lidTone(x, eyeY + 1, cx), 'eyelid_skin');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let picked = 0, matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  matKey = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                }
              }
            }
          }
        }
        if (picked && matKey) g1.set(x, y, z, picked, matKey);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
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
    presetMeta,
  });
  return { ...handle, grid: g, presetMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...presetMeta,
  atomicSpec,
  presetMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
