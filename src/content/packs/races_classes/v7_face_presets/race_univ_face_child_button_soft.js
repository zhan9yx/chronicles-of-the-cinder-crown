import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_face_child_button_soft';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'face_shape';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ jawExp: 2.05, cheekExp: 2.2, chinForwardBias: -0.4, browRidgeBias: -0.4, slightlyShorterMidface: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_races_classes_v7_face_presets',
  name: '幼童小巧嫩颜', nameEn: 'Child Soft Button Face', label: 'Child Soft Button Face', labelZh: '幼童小巧嫩颜',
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
  const cheekDist = Math.hypot((Math.abs(dx) - 3.8) / 2.9, (y - 16.0) / 2.3, (z - 22.8) / 3.4);
  const blush = Math.max(0, 1 - cheekDist) * 16;
  const browLight = ((y - 11) / 17) * 15 - 5;
  const frontLight = ((z - 8) / 16) * 17 - 7;
  const sideShade = -Math.pow(Math.abs(dx) / 8.0, 1.9) * 13;
  const noseHi = (Math.abs(dx) <= 1.1 && y >= 15 && y <= 17 && z >= 24) ? 12 : 0;
  const d = browLight + frontLight + sideShade + noseHi;
  return (clampByte(230 + d + blush * 0.85) << 16)
    | (clampByte(190 + d * 0.92 - blush * 0.2) << 8)
    | clampByte(164 + d * 0.86 - blush * 0.1);
}

function buildFaceGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 16.5, cz = 16.0;

  // Compact neck collar (y = 7..9)
  for (let y = 7; y <= 9; y += 1) {
    for (let z = 11; z <= 20; z += 1) for (let x = 12; x <= 21; x += 1) {
      if (Math.hypot(x - cx, z - 15.5) <= 3.9) g.set(x, y, z, shadeSkin(x, y, z), 'skin_living');
    }
  }

  // Slightly shorter compact midface (y = 10..28)
  for (let y = 10; y <= 28; y += 1) {
    let rx, rzF, rzB, exp;
    if (y <= 14) {
      const u = (y - 10) / 4;
      rx = 4.9 + u * 2.6;
      rzF = 5.8 + u * 2.0;
      rzB = 6.0 + u * 1.6;
      exp = TRAITS.jawExp + u * (TRAITS.cheekExp - TRAITS.jawExp);
    } else if (y <= 21) {
      const u = (y - 14) / 7;
      rx = 7.5 - Math.abs(u - 0.4) * 0.3;
      rzF = 7.8 - u * 0.2;
      rzB = 7.8 + Math.sin(u * Math.PI * 0.5) * 0.3;
      exp = TRAITS.cheekExp;
    } else {
      const u = (y - 21) / 7;
      const dome = Math.pow(Math.max(0.06, 1 - u * u), 0.46);
      rx = 7.35 * dome;
      rzF = 7.55 * dome;
      rzB = 7.9 * dome;
      exp = 2.15;
    }
    const zShift = (y <= 13 ? TRAITS.chinForwardBias : (y >= 19 && y <= 22 ? TRAITS.browRidgeBias : 0));
    for (let z = 7; z <= 25; z += 1) for (let x = 8; x <= 25; x += 1) {
      const dx = x - cx;
      const dz = z - (cz + zShift);
      const rz = dz >= 0 ? rzF : rzB;
      const d = Math.pow(Math.abs(dx) / Math.max(1.5, rx), exp) + Math.pow(Math.abs(dz) / Math.max(1.5, rz), exp);
      if (d > 1.0) continue;
      const inEyeL = x >= 11 && x <= 14 && y >= 17 && y <= 18;
      const inEyeR = x >= 19 && x <= 22 && y >= 17 && y <= 18;
      if ((inEyeL || inEyeR) && z >= 23) continue;
      g.set(x, y, z, shadeSkin(x, y, z), 'skin_living');
    }
  }

  for (const ex of [9, 24]) for (let y = 15; y <= 18; y += 1) for (let z = 14; z <= 16; z += 1) {
    if ((y === 15 || y === 18) && z === 16) continue;
    g.set(ex, y, z, shadeSkin(ex, y, z), 'skin_living');
  }
  // Cute button nose ridge at z=24..25
  for (let y = 15; y <= 16; y += 1) for (let x = 16; x <= 17; x += 1) {
    g.set(x, y, 24, shadeSkin(x, y, 24), 'skin_living');
    g.set(x, 15, 25, shadeSkin(x, 15, 25), 'skin_living');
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
