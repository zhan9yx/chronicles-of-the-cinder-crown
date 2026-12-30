/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_child_sprout_pigtails.js
 * V7-PRESET-01 Slice 1: Child Sprout Twin Braids (幼童翘芽小双辫).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_child_sprout_pigtails';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'silk']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['female']);
const ALLOWED_RACES = Object.freeze(['human']);
const LATERAL_PAD_RANGE = Object.freeze([1.9, 2.65]);

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_wardrobe_v7_hair_presets',
  name: '幼童翘芽小双辫', nameEn: 'Child Sprout Twin Braids', label: 'Child Sprout Twin Braids', labelZh: '幼童翘芽小双辫',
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
  const ribbonId = Math.floor(ang * 5.8);
  const ribDelta = ((ribbonId % 4) - 1.5) * 9;
  const crownSheen = Math.round(((y - 10) / 24) * 26 - 10);
  const depth = isOuter ? 6 : -10;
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
  const baseHair = 0x94482e;
  const silkBow = 0xd46a88;

  // Main rounded scalp halo
  for (let y = 16; y <= (underHat ? 30 : 32); y += 1) {
    for (let z = 6; z <= 27; z += 1) {
      for (let x = 6; x <= 27; x += 1) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        const dy = (y - cy) / 9.8;
        const dOut = Math.hypot((x - cx) / 9.8, dy * 0.88, (z - cz) / 9.4);
        const dIn = Math.hypot((x - cx) / 7.7, dy * 0.85, (z - cz) / 7.8);
        if (dOut <= 1.0 && (dIn >= 1.0 || y >= 29)) {
          g.set(x, y, z, shadeRibbon(baseHair, x, y, z, dOut >= 0.85), 'fur');
        }
      }
    }
  }

  // Twin low sprout braids tied with silk bows framing cheeks
  for (const s of [-1, 1]) {
    const bx = s < 0 ? 6 : 27;
    // Solid bridge into main halo at y = 17..21
    for (let y = 17; y <= 21; y += 1) {
      for (let z = 14; z <= 18; z += 1) {
        g.set(bx, y, z, shadeRibbon(baseHair, bx, y, z, true), 'fur');
        g.set(bx - s, y, z, shadeRibbon(baseHair, bx - s, y, z, false), 'fur');
      }
    }
    // Silk cloth bow tie wrapping outward around braid neck
    for (let y = 16; y <= 18; y += 1) {
      for (let z = 14; z <= 18; z += 1) {
        g.set(bx + s, y, z, silkBow, 'silk');
      }
    }
    g.set(bx + s * 2, 17, 15, silkBow, 'silk');
    g.set(bx + s * 2, 17, 17, silkBow, 'silk');
    // Soft tapered rounded braid tail (stays solidly connected)
    for (let i = 0; i <= 7; i += 1) {
      const ty = 16 - i;
      const tx = bx + s * (i >= 2 ? 1 : 0);
      const tz = 16 + Math.floor(i * 0.2);
      const r = i <= 5 ? 1 : 1;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dz = -r; dz <= r; dz += 1) {
          if (i >= 6 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const px = tx + dx;
          const pz = tz + dz;
          if (px >= 0 && px < 34 && ty >= 0 && ty < 38 && pz >= 0 && pz < 34) {
            g.set(px, ty, pz, shadeRibbon(baseHair, px, ty, pz, true), 'fur');
          }
        }
      }
    }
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
