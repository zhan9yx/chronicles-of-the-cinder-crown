import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_brow_child_soft_puff';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const SUB_KIND = 'eyebrow';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ span: 3, thickness: 1, arch: 0, faint: true, adjacentDyLe1: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  category: 'races_classes',
  subKind: SUB_KIND,
  packId: PACK_ID,
  displayNameZh: '幼童浅柔短眉',
  displayNameEn: 'Child Soft Short Brow',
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
    tags: Object.freeze(['v7_option3', 'eyebrow', 'child', 'soft_puff']),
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
  const dx = Math.abs(x - cx) / 7.0;
  const warmth = (1.0 - dx) * 10 + (y - 21) * 1.4 + (z - 22) * 3.5;
  const blush = (y <= 18 && dx > 0.35 && dx < 0.85) ? 6 : 0;
  return rgb(0xf0c7a8, warmth + blush, warmth * 0.72 - blush * 0.2, warmth * 0.48 - blush * 0.3);
}

function browTone(i, span, dy) {
  const t = i / Math.max(1, span - 1);
  return rgb(0x9b7552, (1 - t) * 10 + dy * 4 - 4, (1 - t) * 8 + dy * 3 - 4, (1 - t) * 6 + dy * 2 - 4);
}

function makeGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 16.5;

  // Compact rounded child forehead & glabella bust plaque
  for (let y = 17; y <= 25; y++) {
    const yf = (y - 21.0) / 4.4;
    const rx = 6.2 - Math.max(0, y - 23) * 0.75;
    for (let z = 19; z <= 24; z++) {
      const curveBack = z === 24 ? 0.25 : 0;
      for (let x = 10; x <= 23; x++) {
        const dx = Math.abs(x - cx);
        if (dx > rx - curveBack) continue;
        // Soft child rounded upper corners
        if (y === 25 && dx > 4.2) continue;
        if (y === 17 && dx > 5.0) continue;
        // Shallow 1v upper orbital recesses under brows
        const inOrb = y <= 18 && z === 24 && ((x >= 12 && x <= 14) || (x >= 19 && x <= 21));
        if (inOrb) continue;
        // Slight temple curvature at rear edges
        if (z === 19 && dx > 5.2 && Math.abs(yf) > 0.65) continue;
        g.set(x, y, z, skinTone(x, y, z), 'skin_living');
      }
    }
  }

  // Bilateral soft short child eyebrows (span=3, thickness=1, arch=0, adjacent_dy<=1)
  const offsets = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const yBase = 20 + offsets[i];
    const xl = 15 - i;
    const xr = 18 + i;
    const col = browTone(i, 3, 0);
    g.set(xl, yBase, 24, col, 'fur');
    g.set(xl, yBase, 25, rgb(col, 6, 4, 2), 'fur');
    g.set(xr, yBase, 24, col, 'fur');
    g.set(xr, yBase, 25, rgb(col, 6, 4, 2), 'fur');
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
