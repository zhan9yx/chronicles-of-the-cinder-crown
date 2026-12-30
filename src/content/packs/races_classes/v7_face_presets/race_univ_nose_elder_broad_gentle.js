/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_nose_elder_broad_gentle.js
 * V7-PRESET-02 Slice 4: Elder Broad Warm Nose (长者圆润宽鼻).
 * Rule #11 pure-human boundary: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_nose_elder_broad_gentle';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'nose';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({
  projectionV: 2,
  widthV: 3,
  roundedTip: true,
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '长者圆润宽鼻',
  nameEn: 'Elder Broad Warm Nose',
  label: 'Elder Broad Warm Nose',
  labelZh: '长者圆润宽鼻',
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
    tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3', 'elder']),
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

function skinShade(x, y, z, isTip, isCrease) {
  const dx = Math.abs(x - 16.5);
  const depth = clamp((z - 19) / 7.5, 0, 1);
  const vert = clamp((y - 13) / 9, 0, 1);
  const warmth = Math.exp(-Math.pow(dx / 2.6, 2) - Math.pow((y - 15.6) / 2.0, 2));
  let c = mixHex(0xa87a64, 0xd4a992, depth * 0.62 + vert * 0.38);
  c = mixHex(c, 0xdd9f88, warmth * 0.28);
  if (isCrease) c = mixHex(c, 0x865946, 0.36);
  if (isTip) c = mixHex(c, 0xecd0be, 0.48);
  return c;
}

function buildNoseGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5;

  // Warm elder midface plaque with soft hollow under-eye troughs
  for (let y = 13; y <= 22; y++) {
    const xSpan = y <= 14 ? 6.2 : y >= 21 ? 6.4 : 6.7;
    for (let z = 19; z <= 24; z++) {
      for (let x = 9; x <= 24; x++) {
        const dx = Math.abs(x - cx);
        if (dx > xSpan) continue;
        if (z === 19 && dx > xSpan - 0.8) continue;
        if (z === 24 && y >= 19 && y <= 21 && dx >= 2.2 && dx <= 5.6) continue;
        const isCrease = z === 24 && dx >= 1.8 && dx <= 2.6 && y <= 16;
        g.set(x, y, z, skinShade(x, y, z, false, isCrease), 'skin_living');
      }
    }
  }

  // Broad warm rounded elder nose (widthV = 3, projectionV = 2)
  // Full base layer at z = 25 (x = 15..17, y = 15..19)
  for (let y = 15; y <= 19; y++) {
    for (let x = 15; x <= 17; x++) {
      const isOuter = x === 15 || x === 17;
      if (y === 19 && isOuter) continue;
      g.set(x, y, 25, skinShade(x, y, 25, y === 15 || y === 16, y === 15 && isOuter), 'skin_living');
    }
  }
  // Soft rounded 3-wide tip protruding to z = 26 (y = 15..16)
  for (let x = 15; x <= 17; x++) {
    g.set(x, 15, 26, skinShade(x, 15, 26, true, false), 'skin_living');
    g.set(x, 16, 26, skinShade(x, 16, 26, true, false), 'skin_living');
  }
  // Gentle soft rounded alar wing edge at x = 18 on z = 24
  g.set(18, 15, 24, skinShade(18, 15, 24, false, true), 'skin_living');
  g.set(14, 15, 24, skinShade(14, 15, 24, false, true), 'skin_living');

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
