/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_eye_elder_gentle_crinkle.js
 * Wave V7-PRESET-02 Slice 3 — Elder Gentle Crinkle Eye (Option-3 34x38x34 @ 0.0125m)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_eye_elder_gentle_crinkle';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
export const CATEGORY = 'races_classes';
export const SUB_KIND = 'eye_style';

const DISPLAY_NAME_EN = 'Elder Gentle Crinkle Eye';
const DISPLAY_NAME_ZH = '长者慈和笑纹眼';
const MATERIAL_KEYS = Object.freeze(['eye_cornea', 'eyelid_skin', 'skin_living']);

export const allowedAgeCohorts = Object.freeze(['elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const TRAITS = Object.freeze({
  w: 4,
  h: 2,
  styleGroup: 'balanced',
  softCornerCrinkleTone: true,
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
    tags: Object.freeze(['races_classes', 'eye_style', 'teardown_v7_option3', 'human', 'elder', 'crinkle']),
    mounts: Object.freeze(['head', 'eye_socket_l', 'eye_socket_r']),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function skinTone(x, y, z, cx, yMid) {
  const dx = (x - cx) / 6.7;
  const dy = (y - yMid) / 4.8;
  const shadow = Math.max(0, Math.abs(dx) - 0.5) * 26;
  const crinkle = (Math.abs(x - cx) >= 5.5 && y >= 17 && y <= 19) ? 14 : 0;
  const hi = Math.max(0, dy) * 7 + (z - 21) * 3.2 - crinkle;
  return rgb(
    218 + hi - shadow,
    182 + hi * 0.85 - shadow * 0.9,
    154 + hi * 0.72 - shadow * 0.82,
  );
}

function lidTone(x, y, cx, soft = false) {
  const shift = soft ? 28 : 0;
  const grad = Math.abs(x - cx) * 2.0 + (y - 19) * 2.0;
  return rgb(104 + shift + grad, 80 + shift * 0.9 + grad * 0.8, 66 + shift * 0.8 + grad * 0.7);
}

function irisCell(lx, ly, w, h) {
  // Same-side upper_left specular catchlight on BOTH Left & Right eyes
  if (lx === 0 && ly === h - 1) return 0xf2f7ff;
  if (lx === 1 && ly === 1) return rgb(42, 48, 36); // soft sage-hazel pupil
  if (lx === 1 && ly === 0) return rgb(118, 134, 92); // gentle sage-hazel iris
  if (lx === 2) return ly === 0 ? rgb(138, 152, 108) : rgb(96, 112, 76);
  if (lx === 3) return rgb(216, 220, 224);
  return rgb(116, 130, 88);
}

function buildGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;

  // Warm elder orbital plaque with gentle cheek softness (y=14..24)
  for (let y = 14; y <= 24; y += 1) {
    const ny = (y - 19.0) / 5.4;
    const rx = 6.7 - Math.pow(Math.abs(ny), 2.1) * 1.25;
    for (let x = 10; x <= 23; x += 1) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) > 1.0) continue;
      const zFront = Math.round(24.0 - Math.pow(Math.abs(dx), 2.2) * 2.3);
      for (let z = 19; z <= zFront; z += 1) {
        g.set(x, y, z, skinTone(x, y, z, cx, 19.0), 'skin_living');
      }
    }
  }

  // Elder rounded nose bridge
  for (let y = 15; y <= 19; y += 1) {
    g.set(16, y, 25, skinTone(16, y, 25, cx, 19.0), 'skin_living');
    g.set(17, y, 25, skinTone(17, y, 25, cx, 19.0), 'skin_living');
  }

  // Bilateral 1v-recessed elder gentle crinkle eyes (w=4, h=2) at y=17..18
  const w = TRAITS.w, h = TRAITS.h;
  const eyeBotY = 17;
  const eyeStarts = [11, 19];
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
      g.set(x0 + lx, eyeBotY + h, 24, lidTone(x0 + lx, eyeBotY + h, cx, false), 'eyelid_skin');
    }
    // Soft laugh-line corner crinkle tones
    const outerX = x0 < 16 ? x0 - 1 : x0 + w;
    if (outerX >= 10 && outerX <= 23) {
      g.set(outerX, eyeBotY, 24, lidTone(outerX, eyeBotY, cx, true), 'eyelid_skin');
      g.set(outerX, eyeBotY + 1, 24, lidTone(outerX, eyeBotY + 1, cx, true), 'eyelid_skin');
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
