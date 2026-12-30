import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_cottage_three_leg_milking_stool';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron']);
const MAT_PRIORITY = Object.freeze({ iron: 3, endgrain: 2, timber: 1 });

function hash3(x, y, z, s = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shade(hex, k) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(g0) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, g0.voxelSizeMeters * 2);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1;
        let bestCol = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

export const VOXEL_SIZE = PITCH;
export const CATEGORY = 'furnishing';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'interior', 'floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ID,
  packId: PACK_ID,
  displayNameZh: '农舍三足矮木凳',
  displayNameEn: 'Cottage Three-Leg Wooden Stool',
  worldRole: 'seat',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.15,
    roomTypes: Object.freeze(['cottage', 'kitchen', 'workshop']),
    cultures: Object.freeze(['universal']),
    wealthTiers: Object.freeze([1]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'seat', 'interior', 'seating_furniture', 'universal', 'floor']),
});

function buildGrid() {
  const sx = 8, sy = 7, sz = 8;
  const g = grid(sx, sy, sz, PITCH);
  const cx = 3.5;
  const cz = 3.5;

  const setWood = (x, y, z, baseHex = 0x7c5733, seed = 1) => {
    const n = 0.9 + hash3(x, y, z, seed) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'timber');
  };

  const setEndgrain = (x, y, z, baseHex = 0xb38a56, seed = 11) => {
    const n = 0.92 + hash3(x, y, z, seed) * 0.16;
    g.set(x, y, z, shade(baseHex, n), 'endgrain');
  };

  const setIron = (x, y, z, baseHex = 0x454b54) => {
    const n = 0.9 + hash3(x, y, z, 25) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'iron');
  };

  // 3 distinct splayed tripod legs resting at y=0..4
  const legs = [
    [[3, 0, 1], [3, 1, 1], [3, 2, 2], [3, 3, 2], [3, 4, 2]], // Rear center
    [[1, 0, 6], [1, 1, 6], [2, 2, 5], [2, 3, 5], [2, 4, 5]], // Front left
    [[6, 0, 6], [6, 1, 6], [5, 2, 5], [5, 3, 5], [5, 4, 5]], // Front right
  ];

  for (let li = 0; li < legs.length; li += 1) {
    const pts = legs[li];
    for (let i = 0; i < pts.length; i += 1) {
      const [x, y, z] = pts[i];
      setWood(x, y, z, y === 0 ? 0x573a20 : 0x6c4a2b, 2 + li);
      // 6-connected bridge to previous point if x/z stepped
      if (i > 0) {
        const [px, py, pz] = pts[i - 1];
        if (px !== x) setWood(px, y, pz, 0x644326, 3 + li);
        if (pz !== z) setWood(x, py, z, 0x644326, 4 + li);
      }
    }
  }

  // Lower triangular stretcher braces at y=2 connecting all 3 legs
  for (let x = 2; x <= 5; x += 1) setWood(x, 2, 5, 0x72502f, 9);
  for (let z = 2; z <= 5; z += 1) {
    setWood(3, 2, z, 0x6a492b, 10);
    setWood(4, 2, z, 0x6a492b, 11);
  }
  setIron(3, 2, 5, 0x4b525c);
  setIron(4, 2, 5, 0x454b54);

  // Thick D-shaped/round rustic endgrain + timber slab seat at y=5..6
  for (let z = 0; z < sz; z += 1) {
    for (let x = 0; x < sx; x += 1) {
      const dx = (x - cx) / 3.7;
      const dz = (z - cz) / 3.6;
      const r = Math.hypot(dx, dz);
      // Slightly flattened rear D-edge on z=0
      if (r <= 1.0 && z >= 1) {
        if (r > 0.72) {
          setWood(x, 5, z, 0x654528, 13);
          setWood(x, 6, z, 0x765332, 14);
        } else {
          setEndgrain(x, 5, z, 0xa27848, 15);
          const ring = r < 0.35 ? 0x9f7545 : 0xc09662;
          setEndgrain(x, 6, z, ring, 16);
        }
      }
    }
  }

  // Iron wedge pins showing through top of seat directly above the 3 tenon legs
  setIron(3, 6, 2, 0x4c535d);
  setIron(2, 6, 5, 0x444a53);
  setIron(5, 6, 5, 0x4c535d);

  // Ensure front-to-back & side symmetry bridge at y=5
  setEndgrain(3, 5, 2, 0x9a7144, 17);

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
