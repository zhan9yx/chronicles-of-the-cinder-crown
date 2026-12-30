import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_brow_mature_tufted_thick';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';
export const SUB_KIND = 'eyebrow';
export const PACK_ID = 'pack_races_classes_v7_face_presets';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ span: 5, thickness: 2, arch: 0, feathered: true, adjacentDyLe1: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  category: 'races_classes',
  subKind: SUB_KIND,
  packId: PACK_ID,
  displayNameZh: '中年浓密丰眉',
  displayNameEn: 'Mature Tufted Thick Brow',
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
    tags: Object.freeze(['v7_option3', 'eyebrow', 'middle_aged', 'elder', 'tufted_thick']),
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
  const crease = (y === 24 && dx < 0.65) ? -8 : 0;
  const light = (1.0 - dx) * 10 + (y - 21) * 1.1 + (z - 22) * 3.4 + crease;
  return rgb(0xdcaf8c, light, light * 0.72, light * 0.48);
}

function browTone(i, dy) {
  // Salt-and-pepper / chestnut mature tufted gradient
  const silverMix = (dy === 1 && (i === 1 || i === 3)) ? 42 : 0;
  return rgb(0x5a4536, silverMix - i * 2, silverMix - i * 2, silverMix - i * 1.5);
}

function makeGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 16.5;

  // Broader mature male forehead bust plaque
  for (let y = 17; y <= 26; y++) {
    const rx = 6.9 - Math.max(0, y - 24) * 0.55;
    for (let z = 19; z <= 24; z++) {
      for (let x = 10; x <= 23; x++) {
        const dx = Math.abs(x - cx);
        if (dx > rx) continue;
        const inOrb = y <= 19 && z === 24 && ((x >= 11 && x <= 14) || (x >= 19 && x <= 22));
        if (inOrb) continue;
        g.set(x, y, z, skinTone(x, y, z), 'skin_living');
      }
    }
  }

  // Full 2-voxel thick tufted brows (span=5, thickness=2, arch=0, feathered=true, adjacent_dy<=1)
  for (let i = 0; i < 5; i++) {
    const xl = 15 - i;
    const xr = 18 + i;
    for (let dy = 0; dy <= 1; dy++) {
      // Feathered outer tip stays 1 voxel thick
      if (i === 4 && dy === 1) continue;
      const y = 20 + dy;
      const col = browTone(i, dy);
      g.set(xl, y, 24, col, 'fur');
      g.set(xl, y, 25, rgb(col, 8, 6, 4), 'fur');
      g.set(xr, y, 24, col, 'fur');
      g.set(xr, y, 25, rgb(col, 8, 6, 4), 'fur');
    }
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
