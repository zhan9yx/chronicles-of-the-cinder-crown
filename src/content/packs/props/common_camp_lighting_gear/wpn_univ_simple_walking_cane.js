import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_simple_walking_cane';
export const VOXEL_SIZE = 0.008;

const ALLOWED_MATERIALS = Object.freeze(['timber', 'endgrain', 'iron']);
const WORLD_TAGS = Object.freeze(['weapon_tool', 'common_everyday', 'travel_gear', 'staff']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subKind: 'travel_gear',
  standardId: 'weapon.staff',
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.staff',
  weaponClass: 'staff',
  attackClass: 'staff',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    position: Object.freeze([0, 1.04, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  castOrigin: Object.freeze([0, 1.14, 0]),
  tipPoint: Object.freeze([0, 0, 0]),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  const primary = ALLOWED_MATERIALS[0];
  g.materialKeys = [primary];
  g._matIndexByKey = new Map([[primary, 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dimY) {
    const ng = createCleanGrid(dimX, dimY, dimZ, g.voxelSizeMeters);
    for (let y = minY; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const v = cells[x + y * _strideY + z * _strideZ];
          const slot = v >>> 24;
          if (!v || slot === 0) continue;
          ng.set(x, y - minY, z, v & 0xffffff, g.materialKeys[slot - 1]);
        }
      }
    }
    return ng;
  }
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0, pickMat = null, bestCount = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dimY) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dimZ) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dimX) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              const slot = v >>> 24;
              if (!v || slot === 0) continue;
              const mk = src.materialKeys[slot - 1];
              const c = (counts.get(mk) || 0) + 1;
              counts.set(mk, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mk;
                pickRgb = v & 0xffffff;
              }
            }
          }
        }
        if (pickMat) dst.set(x, y, z, pickRgb, pickMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function oakColor(x, y, z) {
  const h = hash3(x, y, z, 37);
  const grain = Math.sin(y * 0.42 + x * 0.9) * 0.5 + 0.5;
  return mixHex(mixHex(0x5b371b, 0x996436, grain * 0.72), 0xc9925c, h * 0.34);
}

function endgrainColor(x, y, z) {
  const h = hash3(x, y, z, 61);
  return mixHex(mixHex(0x462812, 0x7c4c26, h * 0.7), 0xb57d47, h > 0.72 ? 0.4 : 0.1);
}

function ironColor(x, y, z) {
  const h = hash3(x, y, z, 89);
  return mixHex(mixHex(0x363b42, 0x6f7782, h * 0.75), 0xadb6c2, h > 0.78 ? 0.55 : 0.14);
}

function stampSphere(g, sx, sy, sz, rad, colorFn, mat) {
  const rr = Math.ceil(rad);
  for (let dy = -rr; dy <= rr; dy++) {
    for (let dz = -rr; dz <= rr; dz++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (Math.hypot(dx, dy, dz) > rad) continue;
        const ix = Math.round(sx + dx);
        const iy = Math.round(sy + dy);
        const iz = Math.round(sz + dz);
        if (iy < 0) continue;
        g.set(ix, iy, iz, colorFn(ix, iy, iz), mat);
      }
    }
  }
}

function sculpt(g) {
  const cx = 8;
  const cz = 8;
  const shaftTopY = 132; // 144 total height * 0.008 = 1.152m walking cane

  // Iron ferrule tip at base (y=0..8)
  for (let y = 0; y <= 8; y++) {
    const rad = y === 0 ? 1.55 : 1.7 + (y / 8) * 0.2;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(cx + dx, y, cz + dz, ironColor(cx + dx, y, cz + dz), 'iron');
        }
      }
    }
  }

  // Tapered polished oak shaft (y=9..132) with subtle natural knot accents
  for (let y = 9; y <= shaftTopY; y++) {
    const f = (y - 9) / (shaftTopY - 9);
    const rad = 1.85 + f * 0.55;
    const isKnot = (y >= 42 && y <= 44) || (y >= 88 && y <= 90);
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          const isEndSpot = isKnot && dx >= 1;
          g.set(cx + dx, y, cz + dz, isEndSpot ? endgrainColor(cx + dx, y, cz + dz) : oakColor(cx + dx, y, cz + dz), isEndSpot ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // Smooth curved J-crook handle at top (center cx+8, cy=132, radius 8 -> top y ~ 143 = 1.152m)
  const archCx = cx + 8;
  const archCy = shaftTopY;
  const archR = 8.0;
  for (let a = Math.PI; a >= -0.35; a -= 0.06) {
    const hx = archCx + Math.cos(a) * archR;
    const hy = archCy + Math.sin(a) * archR;
    const isTip = a < -0.15;
    stampSphere(g, hx, hy, cz, 2.25, isTip ? endgrainColor : oakColor, isTip ? 'endgrain' : 'timber');
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(28, 146, 16, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  return finish(id, g, opts, {
    category: 'weapon_tool',
    subKind: 'travel_gear',
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    furnishingMeta,
    weaponMeta,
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
  packId: 'pack_props_common_camp_lighting_gear',
  name: '磨光橡木手杖',
  nameEn: 'Simple Wooden Walking Cane',
  category: 'weapon_tool',
  subKind: 'travel_gear',
  standardId: 'weapon.staff',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  weaponMeta,
  worldTags: WORLD_TAGS,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
