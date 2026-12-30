/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_child_fluffy_bob.js
 * V7-PRESET-01 Slice 1: Child Fluffy Rounded Bob (幼童蓬松短波波).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_child_fluffy_bob';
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
  name: '幼童蓬松短波波', nameEn: 'Child Fluffy Rounded Bob', label: 'Child Fluffy Rounded Bob', labelZh: '幼童蓬松短波波',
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
  const crownSheen = Math.round(((y - 12) / 22) * 26 - 10);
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

  const cx = 16.5, cy = 22.0, cz = 16.0;
  const baseHair = 0x7c4f32;
  const silkBow = 0xc9525e;

  const yTop = underHat ? 31 : 34;
  for (let y = 13; y <= yTop; y += 1) {
    const t = (y - 13) / Math.max(1, yTop - 13);
    // Airy rounded bob flare peaking near cheeks (y = 17..23) + smooth ellipsoidal dome cap
    const flare = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 1.4;
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.86)) : 1.0;
    const rxOut = (9.3 + flare) * crownCap;
    const rzOut = (9.2 + flare * 0.85) * crownCap;
    const rxIn = 7.7;
    const rzIn = 7.8;

    for (let z = 5; z <= 27; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        // Keep skull interior hollow
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Open front face / eye window
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        // Rounded forehead bangs curving softly across y = 21..24
        if (y >= 21 && y <= 23 && z >= 23) {
          const bangArc = Math.abs(x - cx);
          if (bangArc < 2.4 && y === 21) continue;
        }
        const dOut = Math.hypot((x - cx) / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        if (dOut <= 1.0 && (dIn >= 1.0 || y >= 29)) {
          g.set(x, y, z, shadeRibbon(baseHair, x, y, z, dOut >= 0.86), 'fur');
        }
      }
    }
  }

  // Sculpted 3D silk bow hairclip hugging right temple (+X): narrow 1v knot, flared loops & tapered tails
  const silkDark = 0xa83e4a;
  // Anchor knot seated into temple wall
  g.set(25, 23, 21, silkDark, 'silk');
  g.set(26, 23, 21, silkDark, 'silk');
  // Front & rear flared bow wing loops
  g.set(26, 24, 22, silkBow, 'silk');
  g.set(26, 23, 22, silkBow, 'silk');
  g.set(26, 24, 23, silkBow, 'silk');
  g.set(26, 24, 20, silkBow, 'silk');
  g.set(26, 23, 20, silkBow, 'silk');
  g.set(26, 24, 19, silkBow, 'silk');
  // Tapered trailing ribbon tails hugging temple
  g.set(26, 22, 20, silkDark, 'silk');
  g.set(25, 21, 20, silkDark, 'silk');
  g.set(26, 22, 22, silkDark, 'silk');
  g.set(25, 21, 22, silkDark, 'silk');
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
