import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_elder_round_spectacles';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['brass', 'glass']);
const FIT_SPEC = Object.freeze({ headFaceSocket: true, hideWithHelmet: true });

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
  const W = 28, H = 12, D = 20;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const zFront = 18;
  const cy = 5.0;
  const lensCenters = [7.5, 19.5];

  // Circular brass wire-rim frames facing +Z with recessed pale-blue glass lenses
  for (const cx of lensCenters) {
    for (let y = 0; y <= 10; y++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 5.2 && d >= 3.85) {
          const highlight = (y >= 7 ? 16 : (y <= 2 ? -14 : 0)) + (x === Math.round(cx) ? 6 : 0);
          g.set(x, y, zFront, rgb(0xd4a644, highlight, highlight * 0.85, highlight * 0.35), 'brass');
          if (d >= 4.2 && y <= 9 && y >= 1) {
            g.set(x, y, zFront - 1, rgb(0xb88c34, highlight * 0.6, highlight * 0.5, 0), 'brass');
          }
        } else if (d < 3.85) {
          // Recessed translucent pale-blue glass lens inside frame
          const glint = (Math.abs((x - cx) + (y - cy) - 2.2) < 1.1) ? 28 : 0;
          const tint = (y - cy) * 3.5 + glint;
          g.set(x, y, zFront - 1, rgb(0x88bcd4, tint * 0.7, tint * 0.85, tint), 'glass');
        }
      }
    }
  }

  // Arched brass nose bridge connecting both rims solidly at z = zFront
  for (let x = 11; x <= 16; x++) {
    const dx = Math.abs(x - 13.5);
    const by = dx <= 1.2 ? 6 : 5;
    g.set(x, by, zFront, rgb(0xe0b454, 14, 10, 2), 'brass');
    g.set(x, by, zFront - 1, rgb(0xc49436, 0, -2, -4), 'brass');
    if (dx >= 1.5) {
      g.set(x, 5, zFront, rgb(0xd0a242, 4, 2, -2), 'brass');
      g.set(x, 4, zFront - 1, rgb(0xbe9034, -8, -6, -4), 'brass');
    }
  }

  // Grounded hinges & 6-connected temple arms extending rearward (-Z) with curved ear hooks
  for (const side of [-1, 1]) {
    const tx = side < 0 ? 2 : 25;
    const rimX = side < 0 ? 3 : 24;
    // Hinge lug connecting rim (z=18..17) to temple arm (z=17..2)
    for (let z = 16; z <= 18; z++) {
      g.set(rimX, 5, z, rgb(0xdcb04c, 10, 8, 2), 'brass');
      g.set(tx, 5, z, rgb(0xc49638, 0, 0, -2), 'brass');
    }
    // Slight step-down from hinge to grounded arm resting at y = 0..1? Keep arm at y = 5 sloping down to ear hooks at y = 0
    for (let z = 3; z <= 16; z++) {
      const shade = ((z % 3 === 0) ? 10 : -4);
      g.set(tx, 5, z, rgb(0xcfa142, shade, shade * 0.8, 0), 'brass');
      g.set(tx, 4, z, rgb(0xb3852e, shade - 8, shade * 0.6 - 6, -4), 'brass');
    }
    // Curved rear ear hook descending smoothly down to ground y = 0
    g.set(tx, 3, 3, rgb(0xb88c34, -4, -4, -4), 'brass');
    g.set(tx, 2, 2, rgb(0xb88c34, -6, -6, -4), 'brass');
    g.set(tx, 3, 2, rgb(0xc6983c, 2, 0, -2), 'brass');
    g.set(tx, 1, 2, rgb(0xa87c2c, -10, -8, -6), 'brass');
    g.set(tx, 0, 2, rgb(0x9a7026, -12, -10, -6), 'brass');
    g.set(tx, 0, 3, rgb(0xa87c2c, -8, -6, -4), 'brass');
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
        let best = 0, minority = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) {
                  if (!best) best = v;
                  const matId = (v >>> 24) & 0xff;
                  if (matId === 2) minority = v;
                }
              }
            }
          }
        }
        const chosen = minority || best;
        if (chosen) {
          const matId = (chosen >>> 24) & 0xff;
          dst.set(x, y, z, chosen & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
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
  name: '长者圆框黄铜眼镜',
  nameEn: 'Elder Round Brass Spectacles',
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
