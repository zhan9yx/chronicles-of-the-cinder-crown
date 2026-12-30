/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_twine_spool_wooden.js
 * COMMON-07 prop.small: Wooden Hemp Twine Spool (缠麻绳木线轴).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_twine_spool_wooden';
export const VOXEL_SIZE = 0.00625;

const MAT_KEYS = Object.freeze(['timber', 'fabric']);
const GRID_W = 30;
const GRID_H = 30;
const GRID_D = 30;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'twine_spool']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'workshop_prop',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 29) {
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

function buildSpoolGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const TIMBER_LIGHT = 0x9b7042;
  const TIMBER_MID = 0x7b542c;
  const TIMBER_DARK = 0x56391c;
  const TWINE_LIGHT = 0xc5ad7b;
  const TWINE_MID = 0xa9905e;
  const TWINE_SHADOW = 0x7d6840;

  const cx = 12;
  const cz = 14;
  const HOLE_R = 2.4;

  // Standing turned wooden spool bobbin with hollow axial spindle hole
  for (let y = 0; y <= 27; y += 1) {
    const isBottomFlange = y <= 2;
    const isTopFlange = y >= 25;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r <= HOLE_R) continue; // Hollow axial hole all the way through

        const h = hash3(x, y, z, 11);
        if (isBottomFlange || isTopFlange) {
          const outerR = (y === 2 || y === 25) ? 9.6 : 10.6;
          if (r > outerR) continue;
          const ring = Math.sin(r * 1.4);
          const col = jitterHex(ring > 0.3 ? TIMBER_LIGHT : (ring < -0.4 ? TIMBER_DARK : TIMBER_MID), 13, h);
          g.set(x, y, z, col, 'timber');
        } else {
          // Inner wooden core barrel + thick ribbed hemp twine windings
          const strandY = (y - 3) % 2;
          const angle = Math.atan2(dz, dx);
          const coilBulge = 7.7 + (strandY === 0 ? 0.55 : -0.25) + Math.sin(angle * 3 + y * 0.5) * 0.25;
          if (r <= 4.3) {
            g.set(x, y, z, jitterHex(TIMBER_DARK, 12, h), 'timber');
          } else if (r <= coilBulge) {
            const stripe = (strandY === 0) ? TWINE_LIGHT : ((Math.floor(angle * 4 + y) & 1) ? TWINE_MID : TWINE_SHADOW);
            g.set(x, y, z, jitterHex(stripe, 13, h), 'fabric');
          }
        }
      }
    }
  }

  // Connected twine tail descending from spool and resting in a coiled loop beside bottom flange
  const tailPts = [];
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    tailPts.push([12 + t * 11, 5 - t * 4.2, 14 + t * 2]);
  }
  // Flat loose coil resting on y=0..1 around (x=24, z=15)
  for (let a = 0; a <= 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2.15;
    const rad = 3.2 - (a / 36) * 0.8;
    tailPts.push([24.2 + Math.cos(ang) * rad, 0.8, 15.0 + Math.sin(ang) * rad]);
  }
  for (const [px, py, pz] of tailPts) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    const iz = Math.round(pz);
    for (let oy = 0; oy <= 1; oy += 1) {
      for (let oz = -1; oz <= 0; oz += 1) {
        const gx = ix;
        const gy = Math.max(0, Math.min(GRID_H - 1, iy + oy - 1));
        const gz = Math.max(0, Math.min(GRID_D - 1, iz + oz));
        if (gx < 0 || gx >= GRID_W) continue;
        const h = hash3(gx, gy, gz, 37);
        const col = jitterHex(oy === 1 ? TWINE_LIGHT : TWINE_MID, 14, h);
        g.set(gx, gy, gz, col, 'fabric');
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
  const g0 = buildSpoolGrid();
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
  name: '缠麻绳木线轴',
  nameEn: 'Wooden Hemp Twine Spool',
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
