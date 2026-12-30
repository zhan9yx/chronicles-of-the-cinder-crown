import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_oil_cruet';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'pantry_jar';
export const displayNameZh = '素陶窄口油壶';
export const displayNameEn = 'Clay Oil Cruet';
export const defaultRecipe = 'lamp_oil';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const ALLOWED_KEYS = Object.freeze(['tile', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pitcher',
    capacity_ml: 450,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe,
    rim_y: 0.1625,
    min: Object.freeze([-0.044, 0.0125, -0.044]),
    max: Object.freeze([0.044, 0.1625, 0.044]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const CLAY = [0xc28a5c, 0xb57b4d, 0xce9869, 0xa86f43, 0xb98154];
const CLAY_DARK = [0x875432, 0x77472a, 0x945f39];
const CLAY_BAND = [0x9e5236, 0x8f462c, 0xad5e40];
const CORK_LIGHT = [0xd4ae7b, 0xc9a06c, 0xdcb889];
const CORK_MID = [0xa87d4b, 0x9c7241];
const CORK_PORE = [0x6a4627, 0x5b3b1f];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 28;
  const H = 34;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Pear-shaped hollow terracotta oil cruet body (y=0..25)
  for (let y = 0; y <= 25; y += 1) {
    let rOut;
    if (y === 0) rOut = 4.9;
    else if (y === 1) rOut = 5.6;
    else if (y <= 11) {
      // Full rounded lower belly
      rOut = 5.6 + Math.sin(((y - 1) / 10) * Math.PI * 0.78) * 2.55;
    } else if (y <= 18) {
      // Graceful tapered sloping shoulder
      const t = (y - 11) / 7;
      rOut = 7.7 * (1 - t) + 3.25 * t;
    } else if (y <= 23) {
      // Slender cylindrical neck
      rOut = 3.05;
    } else {
      // Slightly flared pouring lip
      rOut = y === 24 ? 3.5 : 3.9;
    }

    const rIn = y <= 1 ? 0 : Math.max(1.3, rOut - (y >= 19 ? 1.2 : 1.5));

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const n = hash3(x, y, z);
        const isBand = (y >= 9 && y <= 10) || y === 17 || y === 23;
        let hex;
        if (y === 0) {
          hex = CLAY_DARK[1];
        } else if (isBand && r > rIn + 0.5) {
          hex = mixHex(CLAY_BAND[(x + z) % CLAY_BAND.length], CLAY[0], n * 0.3);
        } else if (r < rIn + 0.7 && y >= 2) {
          hex = mixHex(CLAY_DARK[0], CLAY[3], (y / 25) * 0.4 + n * 0.25);
        } else {
          const base = CLAY[(x + y * 2 + z) % CLAY.length];
          const rib = Math.sin(y * 1.2) * 0.5 + 0.5;
          hex = mixHex(base, rib > 0.5 ? 0xd8a679 : 0x99623b, n * 0.34);
        }
        g.set(x, y, z, hex, 'tile');
      }
    }
  }

  // Slender pouring spout projecting on +X from upper shoulder (y=19..24)
  for (let i = 0; i <= 6; i += 1) {
    const t = i / 6;
    const x = Math.round(16.0 + t * 5.2);
    const y = Math.round(19.0 + t * 5.0);
    for (let dz = -1; dz <= 1; dz += 1) {
      const z = Math.round(cz + dz);
      // Channel trough left hollow in center for crisp pouring spout
      const hex = mixHex(CLAY[(x + y + z) % CLAY.length], CLAY_DARK[0], dz === 0 ? 0.25 : 0.08);
      if (dz !== 0 || i < 2) {
        g.set(x, y, z, hex, 'tile');
        g.set(x, y - 1, z, mixHex(hex, 0x7b4a2a, 0.2), 'tile');
      } else {
        g.set(x, y - 1, z, hex, 'tile');
      }
    }
  }

  // Arched curved single strap handle on -X joining neck collar (y=22) to belly (y=11)
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const ang = -Math.PI * 0.5 + t * Math.PI;
    const hx = Math.round(cx - 5.2 - Math.cos(ang) * 4.4);
    const hy = Math.round(16.2 + Math.sin(ang) * 5.8);
    for (let z = 13; z <= 14; z += 1) {
      const hex = mixHex(CLAY_DARK[0], CLAY[0], (t + z * 0.1) * 0.5);
      g.set(hx, hy, z, hex, 'tile');
      g.set(hx + 1, hy, z, mixHex(hex, 0xc79263, 0.22), 'tile');
    }
  }

  // Compact tapered cork plug solidly seated inside narrow mouth (y=24..28)
  for (let y = 24; y <= 28; y += 1) {
    const rad = y === 24 ? 2.45 : y === 25 ? 2.55 : y === 26 ? 2.25 : y === 27 ? 2.15 : 1.85;
    for (let z = 10; z <= 17; z += 1) {
      for (let x = 10; x <= 17; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 11, z);
        let hex;
        if (n < 0.18) hex = CORK_PORE[(x + z) % CORK_PORE.length];
        else if (n < 0.55) hex = mixHex(CORK_MID[(x + y) % CORK_MID.length], CORK_LIGHT[0], n * 0.8);
        else hex = CORK_LIGHT[(x + y + z) % CORK_LIGHT.length];
        g.set(x, y, z, hex, 'endgrain');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
    fluidContainers,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell,
  dryShellOnly,
  initialVolumeLiters,
  defaultRecipe,
  fluidContainers,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
