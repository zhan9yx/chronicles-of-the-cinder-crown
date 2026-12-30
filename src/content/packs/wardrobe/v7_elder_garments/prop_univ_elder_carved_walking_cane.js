import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_elder_carved_walking_cane';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'iron']);
const FIT_SPEC = Object.freeze({ gripRightSocket: true, ferruleTip: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'accessory', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['accessory']),
  }),
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: 'accessory',
  hostSlot: 'accessory',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function makeGrid() {
  const W = 7, H = 58, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 3;
  const shaftZ = 9;

  // Grounded iron ferrule tip (y = 0..4)
  for (let y = 0; y <= 4; y++) {
    for (let z = shaftZ - 1; z <= shaftZ + 1; z++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        if (y === 0 && (x !== cx && z !== shaftZ)) continue;
        const rim = (y === 4 || y === 0) ? -10 : 8;
        const shade = rim + (x - cx) * 5 + (z - shaftZ) * 4;
        g.set(x, y, z, rgb(0x525860, shade, shade, shade + 2), 'iron');
      }
    }
  }

  // Spirally fluted carved warm walnut timber shaft (y = 5..46)
  for (let y = 5; y <= 46; y++) {
    const spiral = y * 0.42;
    for (let z = shaftZ - 1; z <= shaftZ + 1; z++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        const dx = x - cx, dz = z - shaftZ;
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const angle = Math.atan2(dz, dx);
        const flute = Math.sin(angle * 2 + spiral) * 14;
        const grain = ((y % 4 === 0) ? -6 : 4);
        const taper = (y < 14 ? -4 : (y > 40 ? 6 : 0));
        g.set(x, y, z, rgb(0x6e4226, flute + grain + taper, flute * 0.78 + grain * 0.8, flute * 0.55), 'timber');
      }
    }
  }

  // Engraved brass neck collar ring (y = 47..49)
  for (let y = 47; y <= 49; y++) {
    for (let z = shaftZ - 1; z <= shaftZ + 1; z++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        const dx = x - cx, dz = z - shaftZ;
        const isRingEdge = y === 47 || y === 49;
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && !isRingEdge) continue;
        const engrave = (y === 48 && ((x + z) % 2 === 0)) ? 18 : -6;
        g.set(x, y, z, rgb(0xd4a442, engrave + (x - cx) * 4, engrave * 0.85, 0), 'brass');
      }
    }
  }

  // Sculpted ergonomic curved derby / crook handle arching from +Z shaft back toward -Z (y = 50..56)
  // Upper riser & flare into grip crest (y = 50..55, z = 8..10)
  for (let y = 50; y <= 55; y++) {
    const zMin = y >= 54 ? 7 : shaftZ - 1;
    const zMax = y >= 53 ? 11 : shaftZ + 1;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        if (Math.abs(x - cx) === 1 && (z === zMin || z === zMax) && y >= 53) continue;
        const shade = (y - 50) * 3.5 + (z - shaftZ) * 3.0;
        g.set(x, y, z, rgb(0x5b341e, shade, shade * 0.78, shade * 0.55), 'timber');
      }
    }
  }

  // Main curved palm grip bar extending forward to +Z=14 and back to -Z=2 (6-connected)
  const handleSegs = [
    { z: 14, y0: 53, y1: 54 },
    { z: 13, y0: 53, y1: 55 },
    { z: 12, y0: 54, y1: 56 },
    { z: 11, y0: 54, y1: 56 },
    { z: 10, y0: 54, y1: 56 },
    { z: 9, y0: 54, y1: 56 },
    { z: 8, y0: 54, y1: 56 },
    { z: 7, y0: 54, y1: 56 },
    { z: 6, y0: 54, y1: 56 },
    { z: 5, y0: 53, y1: 55 },
    { z: 4, y0: 52, y1: 54 },
    { z: 3, y0: 51, y1: 53 },
    { z: 2, y0: 50, y1: 52 },
  ];
  for (const seg of handleSegs) {
    for (let y = seg.y0; y <= seg.y1; y++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        if (Math.abs(x - cx) === 1 && (y === seg.y0 || y === seg.y1) && (seg.z <= 3 || seg.z >= 13)) continue;
        const carve = ((seg.z + y) % 2 === 0 ? 7 : -6);
        const topLight = y >= 56 ? 12 : (y <= 51 ? -8 : 0);
        g.set(x, y, seg.z, rgb(0x643b22, carve + topLight, (carve + topLight) * 0.78, (carve + topLight) * 0.55), 'timber');
      }
    }
  }
  // Brass end-cap button on forward nose (+Z=14) & rear crook tip (-Z=2)
  g.set(cx, 54, 15, rgb(0xe0b454, 14, 10, 2), 'brass');
  g.set(cx, 51, 1, rgb(0xc49436, 4, 2, -2), 'brass');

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
        let best = 0, bestPriority = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) {
                  const matId = (v >>> 24) & 0xff;
                  const prio = matId === 3 ? 3 : (matId === 2 ? 2 : 1);
                  if (prio > bestPriority) { bestPriority = prio; best = v; }
                }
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
    category: 'prop',
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
  });
  return { ...handle, grid: g };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_elder_garments',
  name: '长者雕木曲柄手杖',
  nameEn: 'Elder Carved Walking Cane',
  category: 'prop',
  slot: 'accessory',
  hostSlot: 'accessory',
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
