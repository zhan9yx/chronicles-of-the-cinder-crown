/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_child_ribbon_halfbun.js
 * V7-PRESET-01 Slice 1: Child Ribbon Half-Bun (幼童绸带小半丸).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_child_ribbon_halfbun';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'silk']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const LATERAL_PAD_RANGE = Object.freeze([1.9, 2.65]);

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_wardrobe_v7_hair_presets',
  name: '幼童绸带小半丸', nameEn: 'Child Ribbon Half-Bun', label: 'Child Ribbon Half-Bun', labelZh: '幼童绸带小半丸',
  category: 'hair', subKind: SUB_KIND, standardId: 'component.hair',
  targetStandard: 'teardown_v7_option3', headCanvasGrid: HEAD_CANVAS_GRID, headPitchMeters: VOXEL_SIZE, voxelSizeMeters: VOXEL_SIZE,
  shadingStyle: 'option_a_macro_ribbon_halo', option3LocalMaterialHint: 'hair_strand',
  anchorId: 'head.scalp', requiredBones: Object.freeze(['head']), hostSlot: 'hair', mountSlot: 'hair',
  scalpBoundary: Object.freeze({ skullGrid: Object.freeze([16, 20, 17]), canvasGrid: Object.freeze([34, 38, 34]), lateralWidthPadRange: LATERAL_PAD_RANGE }),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']), neverCulls: Object.freeze(['HEAD']) }),
  materialKeys: MATERIAL_KEYS, allowedAgeCohorts: ALLOWED_AGE_COHORTS, allowedSexes: ALLOWED_SEXES, allowedRaces: ALLOWED_RACES,
});
export const ASSET_ENTRY = presetMeta;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({ tags: Object.freeze(['hair', SUB_KIND, 'v7_preset', 'teardown_v7_option3']), mounts: Object.freeze(['hair']) }),
});

function shadeRibbon(baseHex, x, y, z, isOuter) {
  const ang = Math.atan2(z - 16.5, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(ang * 5.6);
  const ribDelta = ((ribbonId % 4) - 1.5) * 9;
  const crownSheen = Math.round(((y - 12) / 24) * 28 - 10);
  const depth = isOuter ? 6 : -9;
  const d = ribDelta + crownSheen + depth;
  const clamp = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (clamp(((baseHex >>> 16) & 255) + d) << 16)
    | (clamp(((baseHex >>> 8) & 255) + d * 0.9) << 8)
    | clamp((baseHex & 255) + d * 0.78);
}

function buildHairGrid(opts = {}) {
  const underHat = Boolean(opts.underHat);
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5, cy = 22.5, cz = 16.0;
  const baseHair = 0xc0955a;
  const silkTie = 0x4b7ea8;

  // Soft wispy lower neck layers + main scalp halo
  for (let y = 12; y <= (underHat ? 30 : 32); y += 1) {
    for (let z = 5; z <= 27; z += 1) {
      for (let x = 6; x <= 27; x += 1) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        // Wispy neck layers only on back half below y = 16
        if (y <= 15 && z >= 14) continue;
        if (y <= 14 && ((x + z) % 2 === 0 && Math.abs(x - cx) < 4)) continue;
        const dy = (y - cy) / 10.2;
        const dOut = Math.hypot((x - cx) / 9.9, dy * 0.85, (z - cz) / 9.6);
        const dIn = Math.hypot((x - cx) / 7.7, dy * 0.84, (z - cz) / 7.8);
        if (dOut <= 1.0 && (dIn >= 1.0 || y >= 29)) {
          g.set(x, y, z, shadeRibbon(baseHair, x, y, z, dOut >= 0.85), 'fur');
        }
      }
    }
  }

  // Crown top-bun wrapped with visible silk cloth tie & back bow (tucked when underHat)
  if (!underHat) {
    for (let y = 31; y <= 37; y += 1) {
      for (let z = 11; z <= 19; z += 1) {
        for (let x = 13; x <= 20; x += 1) {
          const d = Math.hypot((x - 16.5) / 3.4, (y - 34.0) / 3.1, (z - 15.0) / 3.4);
          if (d <= 1.0) {
            g.set(x, y, z, shadeRibbon(baseHair, x, y, z, d >= 0.72), 'fur');
          }
        }
      }
    }
    // Exposed sky-blue silk ribbon ring at base of bun (y = 32..33)
    for (let y = 32; y <= 33; y += 1) {
      for (let z = 11; z <= 19; z += 1) {
        for (let x = 12; x <= 21; x += 1) {
          const d = Math.hypot((x - 16.5) / 4.0, (z - 15.0) / 4.0);
          if (d <= 1.05 && d >= 0.62) {
            g.set(x, y, z, silkTie, 'silk');
          }
        }
      }
    }
    // Small silk bow loops & trailing ribbon tips at rear of bun
    for (let dx of [-3, -2, 2, 3]) {
      g.set(16 + (dx < 0 ? dx : dx + 1), 32, 11, silkTie, 'silk');
      g.set(16 + (dx < 0 ? dx : dx + 1), 33, 11, silkTie, 'silk');
    }
    g.set(15, 31, 10, silkTie, 'silk');
    g.set(18, 31, 10, silkTie, 'silk');
    g.set(14, 30, 10, silkTie, 'silk');
    g.set(19, 30, 10, silkTie, 'silk');
  } else {
    for (let x = 14; x <= 19; x += 1) for (let z = 13; z <= 17; z += 1) g.set(x, 30, z, silkTie, 'silk');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2)), dh = Math.max(2, Math.ceil(src.dimY / 2)), dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < dh; y += 1) for (let z = 0; z < dd; z += 1) for (let x = 0; x < dw; x += 1) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk !== MATERIAL_KEYS[0] ? 3 : 1) + oy;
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
  const g0 = buildHairGrid(opts);
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'hair', subKind: SUB_KIND, targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters, materialKeys: MATERIAL_KEYS, presetMeta, atomicSpec,
  });
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }
export const entry = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const ENTRIES = Object.freeze([entry]);
export default entry;
