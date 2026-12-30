/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_nose_adult_sculpted_straight.js
 * V7-PRESET-02 Slice 4: Adult Sculpted Straight Nose (成人匀称挺鼻).
 * Rule #11 pure-human boundary: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_nose_adult_sculpted_straight';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'nose';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({
  projectionV: 1,
  widthV: 2,
  refinedBridge: true,
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '成人匀称挺鼻',
  nameEn: 'Adult Sculpted Straight Nose',
  label: 'Adult Sculpted Straight Nose',
  labelZh: '成人匀称挺鼻',
  category: 'races_classes',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  anchorId: 'head.face',
  requiredBones: Object.freeze(['head']),
  hostSlot: 'face',
  mountSlot: 'face',
  traits: TRAITS,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  zeroMatteVoxel: true,
  forbidSphereGeometry: true,
});

export const ASSET_ENTRY = presetMeta;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3', 'adult']),
    mounts: Object.freeze(['head']),
  }),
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

function skinShade(x, y, z, isRidge, isSideShadow) {
  const dx = Math.abs(x - 16.5);
  const depth = clamp((z - 19) / 6.5, 0, 1);
  const vert = clamp((y - 13) / 9, 0, 1);
  let c = mixHex(0xb68168, 0xdfb196, depth * 0.65 + vert * 0.35);
  if (dx >= 4.0 && y <= 15) c = mixHex(c, 0x9f6b53, 0.28);
  if (isSideShadow) c = mixHex(c, 0x9a654e, 0.34);
  if (isRidge) c = mixHex(c, 0xf6dbca, 0.48);
  return c;
}

function buildNoseGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5;

  // Curved sculpted adult midface cheek carrier
  for (let y = 13; y <= 22; y++) {
    const xSpan = y <= 14 ? 5.3 : y >= 21 ? 6.1 : 6.4;
    for (let x = 10; x <= 23; x++) {
      const dx = Math.abs(x - cx);
      if (dx > xSpan) continue;
      const latT = Math.max(0, (dx - 2.1) / Math.max(1, xSpan - 1.5));
      const zFront = Math.max(20, Math.round(24 - Math.pow(latT, 2.2) * 3.0));
      for (let z = 19; z <= zFront; z++) {
        const isGlabellaBridge = z === 24 && (y === 19 || y === 20) && dx <= 1.0;
        const sideShadow = z === zFront && y >= 15 && y <= 19 && dx >= 1.3 && dx <= 2.2;
        g.set(x, y, z, skinShade(x, y, z, isGlabellaBridge, sideShadow), 'skin_living');
      }
    }
  }

  // Straight sculpted nasal bridge (y=16..18, z=25) -> projecting tip (y=15..16, z=26)
  for (let y = 15; y <= 18; y++) {
    g.set(16, y, 25, skinShade(16, y, 25, y >= 16, false), 'skin_living');
    g.set(17, y, 25, skinShade(17, y, 25, y >= 16, false), 'skin_living');
  }
  g.set(16, 15, 26, skinShade(16, 15, 26, true, false), 'skin_living');
  g.set(17, 15, 26, skinShade(17, 15, 26, true, false), 'skin_living');
  g.set(16, 16, 26, skinShade(16, 16, 26, true, false), 'skin_living');
  g.set(17, 16, 26, skinShade(17, 16, 26, true, false), 'skin_living');

  // Flanking 1v alar wing relief (x=15,18, y=15, z=25)
  g.set(15, 15, 25, skinShade(15, 15, 25, false, true), 'skin_living');
  g.set(18, 15, 25, skinShade(18, 15, 25, false, true), 'skin_living');

  // Warm nostril & philtrum shadow directly beneath sculpted tip (y=14, z=24)
  g.set(16, 14, 24, mixHex(skinShade(16, 14, 24, false, true), 0x8a5640, 0.38), 'skin_living');
  g.set(17, 14, 24, mixHex(skinShade(17, 14, 24, false, true), 0x8a5640, 0.38), 'skin_living');
  g.set(15, 14, 24, mixHex(skinShade(15, 14, 24, false, true), 0x8a5640, 0.24), 'skin_living');
  g.set(18, 14, 24, mixHex(skinShade(18, 14, 24, false, true), 0x8a5640, 0.24), 'skin_living');

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      if (sz > best) { best = sz; hex = c & 0xffffff; }
    }
    if (hex) dst.set(x, y, z, hex, 'skin_living');
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildNoseGrid();
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'races_classes',
    subKind: SUB_KIND,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    presetMeta,
    atomicSpec,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }
export const entry = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const ENTRIES = Object.freeze([entry]);
export default entry;
