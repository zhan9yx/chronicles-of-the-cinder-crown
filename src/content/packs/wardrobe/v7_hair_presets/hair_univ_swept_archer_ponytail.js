/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_swept_archer_ponytail.js
 * V7-PRESET-01 Slice 1: Swept Archer Tail (游猎束带高马尾).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_swept_archer_ponytail';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult']);
const ALLOWED_SEXES = Object.freeze(['female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const LATERAL_PAD_RANGE = Object.freeze([1.9, 2.65]);

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_wardrobe_v7_hair_presets',
  name: '游猎束带高马尾', nameEn: 'Swept Archer Tail', label: 'Swept Archer Tail', labelZh: '游猎束带高马尾',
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
  const ribbonId = Math.floor(ang * 6.0);
  const ribDelta = ((ribbonId % 4) - 1.5) * 9;
  const crownSheen = Math.round(((y - 8) / 26) * 28 - 10);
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

  const cx = 16.5, cy = 22.8, cz = 16.0;
  const yTop = underHat ? 31 : 35;
  const baseHair = 0x4e3222;
  const bandCol = 0x2f4e52;

  // Swept temples & smoothly domed ellipsoidal crown up to y=35
  for (let y = 16; y <= yTop; y += 1) {
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.92)) : 1.0;
    const rxOut = 10.2 * crownCap;
    const rzOut = 10.0 * crownCap;
    for (let z = 5; z <= 26; z += 1) {
      for (let x = 6; x <= 27; x += 1) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        const dOut = Math.hypot((x - cx) / Math.max(0.5, rxOut), (z - cz) / Math.max(0.5, rzOut));
        const dIn = Math.hypot((x - cx) / 7.6, (z - cz) / 7.7);
        if (dOut <= 1.02 && (dIn >= 0.93 || y >= 28)) {
          g.set(x, y, z, shadeRibbon(baseHair, x, y, z, dOut >= 0.85 || y >= yTop - 1), 'fur');
        }
      }
    }
  }

  // Woven fabric hair tie wrap at back of crown (z = 5..9, y = 24..28)
  for (let y = 24; y <= 28; y += 1) {
    for (let x = 14; x <= 19; x += 1) {
      for (let z = 5; z <= 9; z += 1) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - 26);
        if (dx > 2.4 && dy > 1.2) continue;
        const hi = ((x + y) % 2 === 0) ? 14 : -10;
        const r = Math.min(255, Math.max(0, 0x2f + hi));
        const gr = Math.min(255, Math.max(0, 0x4e + hi));
        const b = Math.min(255, Math.max(0, 0x52 + hi));
        g.set(x, y, z, (r << 16) | (gr << 8) | b, 'fabric');
      }
    }
  }

  // Fuller layered S-curve archer ponytail (rx/rz ~ 2.5..3.2 tapering smoothly to pointed tip)
  let prevY = 26;
  let prevZ = 6;
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const ty = Math.round(26 - t * 22);
    const tz = Math.round(6 - Math.sin(t * Math.PI * 0.85) * 3.8 + Math.sin(t * Math.PI * 2.0) * 0.65);
    const swell = Math.sin(Math.min(1, t * 1.15) * Math.PI);
    const rx = t > 0.88 ? 1 : (t > 0.72 ? 2 : Math.round(2.4 + swell * 0.8));
    const rz = t > 0.86 ? 1 : (t > 0.66 ? 2 : Math.round(2.0 + swell * 0.9));
    const steps = Math.max(1, Math.abs(ty - prevY), Math.abs(tz - prevZ));
    for (let s = 0; s <= steps; s += 1) {
      const by = Math.round(prevY + (ty - prevY) * (s / steps));
      const bz = Math.round(prevZ + (tz - prevZ) * (s / steps));
      for (let dx = -rx; dx <= rx; dx += 1) {
        for (let dz = -rz; dz <= rz; dz += 1) {
          if (rx >= 2 && (dx * dx) / (rx * rx + 0.2) + (dz * dz) / (rz * rz + 0.2) > 1.05) continue;
          const px = Math.round(cx + dx);
          const pz = bz + dz;
          if (px >= 0 && px < 34 && by >= 0 && by < 38 && pz >= 0 && pz < 34) {
            const outer = Math.abs(dx) >= rx - 1 || dz <= -rz + 1;
            g.set(px, by, pz, shadeRibbon(baseHair, px, by, pz, outer), 'fur');
          }
        }
      }
    }
    prevY = ty;
    prevZ = tz;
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
    let hex = 0, best = -1, bestMat = 'fur';
    for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[((c >>> 24) & 0xff) - 1] || 'fur';
      const score = mk === 'fabric' ? 10 : oy;
      if (score >= best) { best = score; hex = c & 0xffffff; bestMat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, bestMat);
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
