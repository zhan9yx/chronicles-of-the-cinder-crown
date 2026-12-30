import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_brow_adult_hawk_ridge';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const SUB_KIND = 'eyebrow';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['male', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ span: 4, thickness: 1, arch: 1, innerBias: -1, adjacentDyLe1: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  category: 'races_classes',
  subKind: SUB_KIND,
  packId: PACK_ID,
  displayNameZh: '成人锐利鹰峰眉',
  displayNameEn: 'Adult Sharp Ridge Brow',
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  traits: TRAITS,
  materialKeys: MATERIAL_KEYS,
  option3LocalMaterialHint: 'hair_strand',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  zeroMatteVoxel: true,
  forbidSphereGeometry: true,
});

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['head', 'face_eyebrow']),
    tags: Object.freeze(['v7_option3', 'eyebrow', 'adult', 'middle_aged', 'hawk_ridge']),
  }),
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function skinTone(x, y, z) {
  const cx = 16.5;
  const dx = Math.abs(x - cx) / 7.2;
  const ridge = (y === 21 || y === 22) && z >= 23 ? 8 : 0;
  const light = (1.0 - dx) * 11 + (y - 21) * 1.2 + (z - 22) * 3.5 + ridge;
  return rgb(0xdfb290, light, light * 0.72, light * 0.50);
}

function browTone(i, span) {
  const t = i / Math.max(1, span - 1);
  return rgb(0x3a2a20, (1 - t) * 10 - 2, (1 - t) * 8 - 2, (1 - t) * 6 - 2);
}

function makeGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 16.5;

  // Broad adult supraorbital forehead bust plaque with strong brow ridge
  for (let y = 17; y <= 26; y++) {
    const rx = 6.7 - Math.max(0, y - 24) * 0.7;
    for (let z = 19; z <= 24; z++) {
      for (let x = 10; x <= 23; x++) {
        const dx = Math.abs(x - cx);
        if (dx > rx) continue;
        // Deepened orbital shadow recesses below hawk ridge
        const inOrb = y <= 19 && z === 24 && ((x >= 11 && x <= 14) || (x >= 19 && x <= 22));
        if (inOrb) continue;
        g.set(x, y, z, skinTone(x, y, z), 'skin_living');
      }
    }
  }
  // Pronounced glabella brow-ridge skin buttress at y=20..21
  for (let x = 14; x <= 19; x++) {
    g.set(x, 21, 25, skinTone(x, 21, 25), 'skin_living');
  }

  // Focused angled inner-down hawk brow (span=4, thickness=1, arch=1, innerBias=-1, adjacent_dy<=1)
  const offsets = [-1, 0, 1, 1];
  for (let i = 0; i < 4; i++) {
    const yBase = 21 + offsets[i];
    const xl = 15 - i;
    const xr = 18 + i;
    const col = browTone(i, 4);
    g.set(xl, yBase, 24, col, 'fur');
    g.set(xl, yBase, 25, rgb(col, 8, 5, 3), 'fur');
    g.set(xr, yBase, 24, col, 'fur');
    g.set(xr, yBase, 25, rgb(col, 8, 5, 3), 'fur');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) {
          const matId = (best >>> 24) & 0xff;
          dst.set(x, y, z, best & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = makeGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'races_classes',
    subKind: SUB_KIND,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
  });
  return { ...handle, grid: g, presetMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const ASSET_ENTRY = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
