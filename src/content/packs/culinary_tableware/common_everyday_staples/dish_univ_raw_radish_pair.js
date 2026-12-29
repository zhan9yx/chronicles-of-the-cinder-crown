/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_raw_radish_pair.js
 * COMMON-01 Slice 3: 红皮水萝卜对 (Raw Red Radish Pair)
 * Micro-voxel resolution VS = 0.008m, canonical materialKeys ['foliage', 'plaster'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_radish_pair';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'produce_raw';
const DISPLAY_NAME_ZH = '红皮水萝卜对';
const DISPLAY_NAME_EN = 'Raw Red Radish Pair';
const MATERIAL_KEYS = Object.freeze(['foliage', 'plaster']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function clampByte(n) {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return rgb(ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k);
}

function shade(hex, delta) {
  return rgb(((hex >> 16) & 255) + delta, ((hex >> 8) & 255) + delta, (hex & 255) + delta);
}

function createGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = ['foliage'];
  g._matIndexByKey = new Map([['foliage', 1]]);
  return g;
}

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillTube(g, pts, radFn, colFn, matFn) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = radFn(i, t);
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -ri; dz <= ri; dz += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
              const vx = px + dx;
              const vy = py + dy;
              const vz = pz + dz;
              setSafe(g, vx, vy, vz, colFn(vx, vy, vz, i, t), matFn(i, t));
            }
          }
        }
      }
    }
  }
}

function downsample2x(src, primaryKey) {
  const nw = Math.max(8, Math.ceil(src.dimX / 2));
  const nh = Math.max(6, Math.ceil(src.dimY / 2));
  const nd = Math.max(8, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, src.voxelSizeMeters * 2);
  dst.materialKeys = [primaryKey];
  dst._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let chosenColor = 0;
        let chosenMat = null;
        for (let dy = 0; dy < 2 && chosenMat === null; dy += 1) {
          for (let dz = 0; dz < 2 && chosenMat === null; dz += 1) {
            for (let dx = 0; dx < 2 && chosenMat === null; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              if (src.isSolid(sx, sy, sz)) {
                chosenColor = src.getColor(sx, sy, sz);
                const mIdx = src.getMaterial(sx, sy, sz);
                chosenMat = src.materialKeys[mIdx - 1] || primaryKey;
              }
            }
          }
        }
        if (chosenMat !== null) dst.set(x, y, z, chosenColor, chosenMat);
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === 'function') dst.pruneFloatingVoxels();
  return dst;
}

const PAL = {
  crimsonDeep: 0x991b2b,
  crimsonMid: 0xc92c3e,
  crimsonBright: 0xe34b5c,
  roseBlush: 0xeb7f8b,
  whiteCore: 0xf4eee4,
  whiteTint: 0xe6d8cc,
  rootTip: 0xd9cbb8,
  stemPale: 0xaad16b,
  leafMid: 0x5ea139,
  leafLight: 0x82c252,
  leafDark: 0x3b7325,
};

function buildRadish(g, cx, cy, cz, rx, ry, rz, tiltX, tiltZ, leafDirs, tailDir) {
  // Bulb body with crisp crimson-to-white lower transition
  const bx0 = Math.floor(cx - rx - 2);
  const bx1 = Math.ceil(cx + rx + 2);
  const by0 = 0;
  const by1 = Math.ceil(cy + ry + 2);
  const bz0 = Math.floor(cz - rz - 2);
  const bz1 = Math.ceil(cz + rz + 2);

  for (let y = by0; y <= by1; y += 1) {
    for (let z = bz0; z <= bz1; z += 1) {
      for (let x = bx0; x <= bx1; x += 1) {
        const dy = y - cy;
        const dx = (x - cx) - dy * tiltX;
        const dz = (z - cz) - dy * tiltZ;
        // Slightly plump shoulders and softly tapered lower belly
        const taper = dy < 0 ? 1.0 + Math.abs(dy / ry) * 0.14 : 1.0;
        const norm = (dx * dx * taper) / (rx * rx) + (dz * dz * taper) / (rz * rz) + (dy * dy) / (ry * ry);
        if (norm > 1.0) continue;

        const v = (dy + ry) / (2 * ry); // 0 = bottom root, 1 = top crown
        const n = hash3(x, y, z);

        if (v < 0.25 + (n - 0.5) * 0.08) {
          const wt = v / 0.28;
          const col = shade(mixRgb(PAL.rootTip, PAL.whiteCore, wt), (n - 0.5) * 14);
          setSafe(g, x, y, z, col, 'plaster');
        } else if (v < 0.36) {
          const rt = (v - 0.25) / 0.11;
          const col = shade(mixRgb(PAL.whiteTint, PAL.roseBlush, rt), (n - 0.5) * 14);
          setSafe(g, x, y, z, col, rt < 0.45 ? 'plaster' : 'foliage');
        } else {
          const topGlow = Math.max(0, (v - 0.36) / 0.64);
          const col = shade(
            mixRgb(mixRgb(PAL.crimsonMid, PAL.crimsonBright, topGlow * 0.65), PAL.crimsonDeep, norm < 0.8 ? 0.3 : 0),
            (n - 0.5) * 18
          );
          setSafe(g, x, y, z, col, 'foliage');
        }
      }
    }
  }

  // Grounded tapered white root tail
  const tx0 = cx - ry * tiltX;
  const tz0 = cz - ry * tiltZ;
  fillTube(
    g,
    [
      [tx0, 1.4, tz0],
      [tx0 + tailDir[0] * 1.6, 0.5, tz0 + tailDir[1] * 1.6],
      [tx0 + tailDir[0] * 3.1, 0.0, tz0 + tailDir[1] * 3.1],
    ],
    (seg, t) => Math.max(0.45, 1.05 - (seg + t) * 0.3),
    (x, y, z, seg, t) => shade(mixRgb(PAL.whiteCore, PAL.rootTip, (seg + t) * 0.45), (hash3(x, y, z) - 0.5) * 12),
    () => 'plaster'
  );

  // Leafy top crown rosette
  const topX = cx + ry * tiltX;
  const topY = cy + ry - 0.6;
  const topZ = cz + ry * tiltZ;
  for (let i = 0; i < leafDirs.length; i += 1) {
    const [ox, oz, len, rise] = leafDirs[i];
    const p1 = [topX + ox * 0.45 * len, topY + rise * 0.58, topZ + oz * 0.45 * len];
    const p2 = [topX + ox * len, topY + rise, topZ + oz * len];
    fillTube(
      g,
      [[topX, topY, topZ], p1, p2],
      (seg, t) => (seg === 0 ? 0.72 + t * 0.25 : 0.95 - t * 0.2),
      (x, y, z, seg, t) => {
        const n = hash3(x, y, z);
        if (seg === 0 && t < 0.5) return shade(PAL.stemPale, (n - 0.5) * 14);
        return shade(mixRgb(PAL.leafDark, PAL.leafLight, 0.35 + seg * 0.35 + t * 0.2), (n - 0.5) * 18);
      },
      () => 'foliage'
    );
    // Small leaf blade flare near upper half of each stalk
    const mx = topX + ox * len * 0.75;
    const my = topY + rise * 0.85;
    const mz = topZ + oz * len * 0.75;
    const perpX = -oz;
    const perpZ = ox;
    for (let s = -1; s <= 1; s += 1) {
      for (let k = -1; k <= 1; k += 1) {
        if (Math.abs(s) === 1 && Math.abs(k) === 1) continue;
        const lx = mx + perpX * s * 1.1 + ox * k * 0.8;
        const lz = mz + perpZ * s * 1.1 + oz * k * 0.8;
        const ly = my + k * 0.5;
        const col = Math.abs(s) === 0 ? PAL.leafLight : PAL.leafMid;
        setSafe(g, lx, ly, lz, shade(col, (hash3(lx, ly, lz) - 0.5) * 16), 'foliage');
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = createGrid(32, 22, 32, VOXEL_SIZE);

  // Radish A: upright-tilted left, leaning subtly toward partner
  buildRadish(
    g,
    12.5, 5.2, 15.0,
    5.4, 5.1, 5.2,
    -0.12, -0.05,
    [
      [-0.8, -0.35, 5.4, 6.2],
      [-0.3, 0.85, 4.8, 7.0],
      [0.45, -0.75, 4.6, 6.8],
      [-0.95, 0.4, 4.9, 5.4],
      [0.15, 0.25, 4.2, 8.2],
    ],
    [-0.9, -0.45]
  );

  // Radish B: leaning snugly against Radish A (connected flank at x ~ 16..17)
  buildRadish(
    g,
    20.2, 4.8, 16.8,
    5.0, 4.7, 4.9,
    0.18, 0.08,
    [
      [0.85, 0.3, 5.2, 6.0],
      [0.5, -0.75, 4.8, 6.4],
      [0.2, 0.85, 4.5, 5.8],
      [0.95, -0.15, 4.6, 4.9],
    ],
    [0.85, 0.55]
  );

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();

  const outGrid = lodLevel >= 1 ? g.downsample(2) : g;
  if (lodLevel >= 1 && typeof outGrid.pruneFloatingVoxels === 'function') outGrid.pruneFloatingVoxels();
  return finish(entryId, outGrid, { ...ctx, lodLevel }, { atomicSpec, furnishingMeta });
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
  packId: 'pack_culinary_common_everyday_staples',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'dish_tableware',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
