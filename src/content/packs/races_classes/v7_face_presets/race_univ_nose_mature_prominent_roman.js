/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_nose_mature_prominent_roman.js
 * V7-PRESET-02 Slice 4: Mature Prominent Ridge Nose (中年隆起鹰梁鼻).
 * Rule #11 pure-human boundary: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_nose_mature_prominent_roman';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'nose';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({
  projectionV: 2,
  widthV: 2,
  bridgedArc: true,
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '中年隆起鹰梁鼻',
  nameEn: 'Mature Prominent Ridge Nose',
  label: 'Mature Prominent Ridge Nose',
  labelZh: '中年隆起鹰梁鼻',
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
    tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3', 'mature']),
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

function skinShade(x, y, z, isArch, isCrease) {
  const dx = Math.abs(x - 16.5);
  const depth = clamp((z - 19) / 7.5, 0, 1);
  const vert = clamp((y - 13) / 9, 0, 1);
  let c = mixHex(0xa8755c, 0xd4a488, depth * 0.65 + vert * 0.35);
  if (dx >= 4.4) c = mixHex(c, 0x905e47, 0.25);
  if (isCrease) c = mixHex(c, 0x875640, 0.38);
  if (isArch) c = mixHex(c, 0xefd0bd, 0.50);
  return c;
}

function buildNoseGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5;

  // Broader mature midface bust plaque with strong cheekbone planes
  for (let y = 13; y <= 22; y++) {
    const xSpan = y <= 14 ? 6.0 : y >= 21 ? 6.6 : 6.8;
    for (let z = 19; z <= 24; z++) {
      for (let x = 9; x <= 24; x++) {
        const dx = Math.abs(x - cx);
        if (dx > xSpan) continue;
        if (z === 19 && dx > xSpan - 1.0) continue;
        if (z === 24 && y >= 20 && dx >= 2.2 && dx <= 5.4) continue;
        const isCrease = z === 24 && ((dx >= 1.5 && dx <= 2.3 && y <= 16) || (y <= 14 && dx <= 1.1));
        g.set(x, y, z, skinShade(x, y, z, false, isCrease), 'skin_living');
      }
    }
  }

  // Bold 2-voxel proud aquiline/Roman dorsal bridge arch (z = 25..26, projectionV = 2, widthV = 2)
  for (let y = 15; y <= 20; y++) {
    g.set(16, y, 25, skinShade(16, y, 25, false, false), 'skin_living');
    g.set(17, y, 25, skinShade(17, y, 25, false, false), 'skin_living');
  }
  // Proud Roman dorsal hump arch protruding to z = 26 across y = 16..18
  for (let y = 16; y <= 18; y++) {
    g.set(16, y, 26, skinShade(16, y, 26, true, false), 'skin_living');
    g.set(17, y, 26, skinShade(17, y, 26, true, false), 'skin_living');
  }
  // Defined alar nostril wings flanking lower tip at z = 25
  g.set(15, 15, 25, skinShade(15, 15, 25, false, true), 'skin_living');
  g.set(18, 15, 25, skinShade(18, 15, 25, false, true), 'skin_living');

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
