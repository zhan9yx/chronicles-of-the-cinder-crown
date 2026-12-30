/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_nose_child_tiny_button.js
 * V7-PRESET-02 Slice 4: Child Tiny Button Nose (幼童小巧圆点鼻).
 * Rule #11 pure-human boundary: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_nose_child_tiny_button';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'nose';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({
  projectionV: 1,
  widthV: 1,
  tipUp: true,
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '幼童小巧圆点鼻',
  nameEn: 'Child Tiny Button Nose',
  label: 'Child Tiny Button Nose',
  labelZh: '幼童小巧圆点鼻',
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
    tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3', 'child']),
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

function skinShade(x, y, z, isNoseTip, isHighlight) {
  const dx = Math.abs(x - 16.5);
  const cheek = Math.exp(-Math.pow((dx - 4.0) / 2.2, 2) - Math.pow((y - 16.8) / 2.2, 2));
  const depth = clamp((z - 19) / 6.5, 0, 1);
  const vert = clamp((y - 13) / 9, 0, 1);
  let c = mixHex(0xc89378, 0xe8bba0, depth * 0.65 + vert * 0.35);
  c = mixHex(c, 0xf2c5af, cheek * 0.28);
  if (y <= 14) c = mixHex(c, 0xb88168, 0.22);
  if (dx <= 1.2 && y <= 14.5 && z === 24) c = mixHex(c, 0xaa735a, 0.32); // soft philtrum
  if (isNoseTip) c = mixHex(c, 0xf6c7b4, 0.55);
  if (isHighlight) c = mixHex(c, 0xfae1d2, 0.52);
  return c;
}

function buildNoseGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5;

  // Compact curved chubby child midface cheek carrier (solid z=24 medial plane)
  for (let y = 13; y <= 21; y++) {
    const xSpan = y <= 14 ? 5.1 : y >= 20 ? 5.3 : 6.0;
    for (let x = 10; x <= 23; x++) {
      const dx = Math.abs(x - cx);
      if (dx > xSpan) continue;
      const latT = Math.max(0, (dx - 2.0) / Math.max(1, xSpan - 1.4));
      const zFront = Math.max(20, Math.round(24 - Math.pow(latT, 2.0) * 3.0));
      for (let z = 19; z <= zFront; z++) {
        // Confine nose highlight strictly to tip area y=15..16; zero pale stripe above y=16
        const isTipZone = z === 24 && dx <= 1.0 && (y === 15 || y === 16);
        g.set(x, y, z, skinShade(x, y, z, false, isTipZone), 'skin_living');
      }
    }
  }

  // Soft nostril & philtrum shadow painted on solid z=24 directly beneath button nose
  g.set(16, 14, 24, mixHex(skinShade(16, 14, 24, false, false), 0x8e5d48, 0.34), 'skin_living');
  g.set(17, 14, 24, mixHex(skinShade(17, 14, 24, false, false), 0x8e5d48, 0.34), 'skin_living');

  // 100% symmetric 2x2x1 child tiny button nub at x=16..17, y=15..16, z=25 ONLY
  g.set(16, 15, 25, skinShade(16, 15, 25, true, false), 'skin_living');
  g.set(17, 15, 25, skinShade(17, 15, 25, true, false), 'skin_living');
  g.set(16, 16, 25, skinShade(16, 16, 25, true, true), 'skin_living');
  g.set(17, 16, 25, skinShade(17, 16, 25, true, true), 'skin_living');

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
