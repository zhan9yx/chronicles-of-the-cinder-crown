import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_face_elder_jolly_broad';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'face_shape';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ jawExp: 3, cheekExp: 2.6, chinForwardBias: 0.05, browRidgeBias: 0.15, subtleSmileCrease: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_races_classes_v7_face_presets',
  name: '长者福态圆颌', nameEn: 'Elder Jolly Broad Cheeks', label: 'Elder Jolly Broad Cheeks', labelZh: '长者福态圆颌',
  category: 'races_classes', subKind: SUB_KIND, targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID, headPitchMeters: VOXEL_SIZE, voxelSizeMeters: VOXEL_SIZE,
  traits: TRAITS, materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS, allowedSexes: ALLOWED_SEXES, allowedRaces: ALLOWED_RACES,
});
export const ASSET_ENTRY = presetMeta;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({ mounts: Object.freeze(['head']), tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3']) }),
});

function clampByte(v) { return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)); }
function shadeSkin(x, y, z) {
  const dx = x - 16.5;
  const cheekWarm = Math.max(0, 1 - Math.hypot((Math.abs(dx) - 4.8) / 3.4, (y - 15.6) / 2.8, (z - 22.8) / 3.8)) * 16;
  const smileCrease = (z >= 22 && y >= 13 && y <= 15 && Math.abs(Math.abs(dx) - 3.6) < 0.75) ? -14 : 0;
  const browLight = ((y - 10) / 19) * 14 - 6;
  const frontLight = ((z - 8) / 16) * 17 - 7;
  const sideShade = -Math.pow(Math.abs(dx) / 8.8, 1.8) * 13;
  const d = browLight + frontLight + sideShade + smileCrease;
  return (clampByte(222 + d + cheekWarm * 0.9) << 16)
    | (clampByte(178 + d * 0.91 - cheekWarm * 0.2) << 8)
    | clampByte(150 + d * 0.84);
}

function buildFaceGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 16.5, cz = 16.0;

  for (let y = 7; y <= 9; y += 1) {
    for (let z = 10; z <= 21; z += 1) for (let x = 10; x <= 23; x += 1) {
      if (Math.hypot(x - cx, z - 15.5) <= 4.75) g.set(x, y, z, shadeSkin(x, y, z), 'skin_living');
    }
  }

  for (let y = 10; y <= 29; y += 1) {
    let rx, rzF, rzB, exp;
    if (y <= 15) {
      const u = (y - 10) / 5;
      rx = 6.3 + u * 2.15; // warm broad jolly cheeks & full rounded chin
      rzF = 6.7 + u * 1.7;
      rzB = 6.7 + u * 1.5;
      exp = TRAITS.jawExp + u * (TRAITS.cheekExp - TRAITS.jawExp);
    } else if (y <= 22) {
      const u = (y - 15) / 7;
      rx = 8.45 - u * 0.45;
      rzF = 8.4 - u * 0.25;
      rzB = 8.2 + u * 0.25;
      exp = TRAITS.cheekExp;
    } else {
      const u = (y - 22) / 7;
      const dome = Math.pow(Math.max(0.06, 1 - u * u), 0.45);
      rx = 8.0 * dome;
      rzF = 8.15 * dome;
      rzB = 8.4 * dome;
      exp = 2.3;
    }
    const zShift = (y <= 13 ? TRAITS.chinForwardBias : (y >= 20 && y <= 23 ? TRAITS.browRidgeBias : 0));
    for (let z = 7; z <= 26; z += 1) for (let x = 7; x <= 26; x += 1) {
      const dx = x - cx;
      const dz = z - (cz + zShift);
      const rz = dz >= 0 ? rzF : rzB;
      const d = Math.pow(Math.abs(dx) / Math.max(1.5, rx), exp) + Math.pow(Math.abs(dz) / Math.max(1.5, rz), exp);
      if (d > 1.0) continue;
      const inEyeL = x >= 11 && x <= 14 && y >= 18 && y <= 19;
      const inEyeR = x >= 19 && x <= 22 && y >= 18 && y <= 19;
      if ((inEyeL || inEyeR) && z >= 24) continue;
      g.set(x, y, z, shadeSkin(x, y, z), 'skin_living');
    }
  }

  for (const ex of [8, 25]) {
    const rx = ex === 8 ? 9 : 24;
    for (let y = 16; y <= 19; y += 1) for (let z = 14; z <= 16; z += 1) {
      g.set(rx, y, z, shadeSkin(rx, y, z), 'skin_living');
      g.set(ex, y, z, shadeSkin(ex, y, z), 'skin_living');
    }
  }
  for (let y = 15; y <= 17; y += 1) for (let x = 16; x <= 17; x += 1) {
    g.set(x, y, 24, shadeSkin(x, y, 24), 'skin_living');
    g.set(x, y, 25, shadeSkin(x, y, 25), 'skin_living');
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
    let hex = 0, best = -1;
    for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      if (oy >= best) { best = oy; hex = c & 0xffffff; }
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
  const g0 = buildFaceGrid();
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'races_classes', subKind: SUB_KIND, targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters, materialKeys: MATERIAL_KEYS, presetMeta, atomicSpec,
  });
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }
export const entry = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const ENTRIES = Object.freeze([entry]);
export default entry;
