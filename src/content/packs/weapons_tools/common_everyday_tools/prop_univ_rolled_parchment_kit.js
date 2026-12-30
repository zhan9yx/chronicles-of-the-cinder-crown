/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_rolled_parchment_kit.js
 * COMMON-07 prop.small: Wood Ruler, Parchment Scroll & Ink Tube Kit (粗木尺与墨管).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_rolled_parchment_kit';
export const VOXEL_SIZE = 0.00625;

const MAT_KEYS = Object.freeze(['timber', 'fabric', 'glass']);
const GRID_W = 56;
const GRID_H = 16;
const GRID_D = 32;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'drafting_kit']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'workshop_prop',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildKitGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const TRAY_DARK = 0x54381e;
  const TRAY_MID = 0x6f4b2a;
  const RULER_WOOD = 0xb58d57;
  const RULER_MARK = 0x3a2614;
  const PARCHMENT_A = 0xe1d2b1;
  const PARCHMENT_B = 0xcfbda0;
  const PARCHMENT_EDGE = 0xa9926d;
  const CORD_RED = 0x8b3a2e;
  const GLASS_BODY = 0x6696a8;
  const GLASS_INK = 0x203542;
  const CORK = 0x997044;

  // Low beveled wooden pen-tray cradle (1 connected base unifying all kit pieces)
  for (let z = 3; z <= 28; z += 1) {
    for (let x = 2; x <= 53; x += 1) {
      if ((x === 2 || x === 53) && (z === 3 || z === 28)) continue;
      const isEdge = x === 2 || x === 53 || z === 3 || z === 28;
      const isDivider = z === 12 || (x === 40 && z >= 12);
      const maxY = isEdge || isDivider ? 2 : 1;
      for (let y = 0; y <= maxY; y += 1) {
        if (y === 0 && isEdge && (x === 2 || x === 53)) continue; // slight underside bevel
        const h = hash3(x, y, z, 3);
        g.set(x, y, z, jitterHex(y === 2 ? TRAY_MID : TRAY_DARK, 12, h), 'timber');
      }
    }
  }

  // Front compartment: graduated notched timber straightedge ruler (x=4..51, z=5..9, y=2..3)
  for (let x = 4; x <= 51; x += 1) {
    for (let z = 5; z <= 9; z += 1) {
      for (let y = 2; y <= 3; y += 1) {
        if (y === 3 && z === 5 && (x % 4 === 0)) continue; // subtle carved notch at ruler ticks
        const isTick = y === 3 && (z === 6 || (x % 8 === 0 && z === 7)) && (x % 4 === 0);
        const h = hash3(x, y, z, 13);
        g.set(x, y, z, jitterHex(isTick ? RULER_MARK : RULER_WOOD, 12, h), 'timber');
      }
    }
  }

  // Rear-left compartment: rolled cream parchment scroll with cord tie straps
  const scrollCy = 5.4;
  const scrollCz = 20.5;
  const scrollR = 3.9;
  for (let x = 5; x <= 37; x += 1) {
    const isStrap = x === 14 || x === 15 || x === 27 || x === 28;
    const isEnd = x === 5 || x === 37;
    const rMax = isStrap ? scrollR + 0.55 : scrollR;
    for (let y = 1; y <= 11; y += 1) {
      for (let z = 14; z <= 27; z += 1) {
        const d = Math.hypot(y - scrollCy, z - scrollCz);
        if (d > rMax) continue;
        // Hollow core opening visible at both rolled ends
        if ((x <= 7 || x >= 35) && d < 1.8) continue;
        if (isEnd && d < 2.3) continue;
        const h = hash3(x, y, z, 19);
        let col;
        if (isStrap) {
          col = jitterHex(CORD_RED, 12, h);
        } else if (isEnd) {
          col = jitterHex(PARCHMENT_EDGE, 14, h);
        } else {
          const band = ((x + Math.round(z)) % 3 === 0) ? PARCHMENT_B : PARCHMENT_A;
          col = jitterHex(band, 12, h);
        }
        g.set(x, y, z, col, 'fabric');
      }
    }
  }

  // Rear-right compartment: stoppered glass ink tube/vial standing upright
  const vx = 46.5;
  const vz = 20.5;
  for (let y = 2; y <= 14; y += 1) {
    const rMax = y <= 8 ? 3.5 : (y === 9 ? 2.7 : (y <= 11 ? 2.0 : 2.3));
    for (let z = 15; z <= 26; z += 1) {
      for (let x = 41; x <= 52; x += 1) {
        const d = Math.hypot(x - vx, z - vz);
        if (d > rMax) continue;
        // Slight faceted chamfer on ink bottle body
        if (y <= 8 && Math.abs(x - vx) > 3.1 && Math.abs(z - vz) > 3.1) continue;
        const h = hash3(x, y, z, 29);
        if (y >= 12) {
          g.set(x, y, z, jitterHex(CORK, 14, h), 'timber');
        } else {
          const isInk = y <= 5 && d < 2.9;
          g.set(x, y, z, jitterHex(isInk ? GLASS_INK : GLASS_BODY, 14, h), 'glass');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const g0 = buildKitGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'timber') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '粗木尺与墨管',
  nameEn: 'Wood Ruler & Ink Tube',
  category: 'prop',
  standardId: 'prop.small',
  subKind: 'workshop_prop',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
