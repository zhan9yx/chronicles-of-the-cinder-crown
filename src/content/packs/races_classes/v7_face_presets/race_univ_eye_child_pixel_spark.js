/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_eye_child_pixel_spark.js
 * Wave V7-PRESET-02 Slice 3 — Child Pixel Spark Eye (Option-3 34x38x34 @ 0.0125m)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_eye_child_pixel_spark';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
export const CATEGORY = 'races_classes';
export const SUB_KIND = 'eye_style';

const DISPLAY_NAME_EN = 'Child Pixel Spark Eye';
const DISPLAY_NAME_ZH = '幼童像素闪亮眼';
const MATERIAL_KEYS = Object.freeze(['eye_cornea', 'eyelid_skin', 'skin_living']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const TRAITS = Object.freeze({
  w: 3,
  h: 2,
  styleGroup: 'pixel',
  catchlightCorner: 'upper_left',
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
    tags: Object.freeze(['races_classes', 'eye_style', 'teardown_v7_option3', 'human', 'child', 'pixel']),
    mounts: Object.freeze(['head', 'eye_socket_l', 'eye_socket_r']),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function skinTone(x, y, z, cx, yMid) {
  const dx = (x - cx) / 6.0;
  const dy = (y - yMid) / 4.6;
  const blush = Math.max(0, 1 - Math.hypot(Math.abs(x - cx) - 3.4, y - (yMid - 1.9)) / 2.6);
  const temple = Math.max(0, Math.abs(dx) - 0.5) * 28;
  const hi = Math.max(0, dy) * 9 + (z - 21) * 3.8;
  return rgb(
    232 + hi + blush * 12 - temple,
    188 + hi * 0.84 - blush * 3 - temple * 0.9,
    154 + hi * 0.7 - blush * 5 - temple * 0.8,
  );
}

function lidTone(x, y, cx) {
  const grad = Math.abs(x - cx) * 2.2 + (y - 19) * 2.8;
  return rgb(64 + grad, 48 + grad * 0.8, 40 + grad * 0.7);
}

function irisCell(lx, ly, w, h) {
  // Same-side upper_left specular catchlight on BOTH Left & Right eyes
  if (lx === 0 && ly === h - 1) return 0xf2f7ff;
  if (lx === 1 && ly === 0) return rgb(198, 128, 36); // warm golden amber
  if (lx === 1 && ly === 1) return rgb(52, 34, 22); // dark pupil core
  if (lx === 2) return ly === 0 ? rgb(214, 152, 54) : rgb(228, 232, 238);
  return rgb(172, 108, 30);
}

function buildGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;

  // Compact child pixel-spark face plaque (y=15..23)
  for (let y = 15; y <= 23; y += 1) {
    const ny = (y - 19.0) / 4.4;
    const rx = 6.0 - Math.pow(Math.abs(ny), 2.2) * 1.1;
    for (let x = 10; x <= 23; x += 1) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) > 1.0) continue;
      const zFront = Math.round(24.0 - Math.pow(Math.abs(dx), 2.4) * 2.2);
      for (let z = 19; z <= zFront; z += 1) {
        g.set(x, y, z, skinTone(x, y, z, cx, 19.0), 'skin_living');
      }
    }
  }

  // Petite button nose bridge relief
  g.set(16, 16, 25, skinTone(16, 16, 25, cx, 19.0), 'skin_living');
  g.set(17, 16, 25, skinTone(17, 16, 25, cx, 19.0), 'skin_living');

  // Bilateral 1v-recessed pixel spark eyes (w=3, h=2) at y=18..19
  const w = TRAITS.w, h = TRAITS.h;
  const eyeBotY = 18;
  const eyeStarts = [12, 19]; // Left (12..14), Right (19..21)
  for (const x0 of eyeStarts) {
    for (let ly = 0; ly < h; ly += 1) {
      for (let lx = 0; lx < w; lx += 1) {
        const x = x0 + lx;
        const y = eyeBotY + ly;
        for (let zz = 24; zz <= 26; zz += 1) g.cells[(x) + (y) * g._strideY + zz * g._strideZ] = 0;
        g.set(x, y, 23, irisCell(lx, ly, w, h), 'eye_cornea');
      }
    }
    for (let lx = 0; lx < w; lx += 1) {
      g.set(x0 + lx, eyeBotY + h, 24, lidTone(x0 + lx, eyeBotY + h, cx), 'eyelid_skin');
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
