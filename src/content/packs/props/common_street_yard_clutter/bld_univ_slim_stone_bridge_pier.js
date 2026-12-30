/**
 * @file src/content/packs/props/common_street_yard_clutter/bld_univ_slim_stone_bridge_pier.js
 * COMMON-10 building.modular_pier: Slim Sculpted Stone Mid-Stream Bridge Pier (素石修长河心桥墩).
 * Strictly NO mossy green foliage voxels and NO mid-shaft horizontal collar flange.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'bld_univ_slim_stone_bridge_pier';
export const VOXEL_SIZE = 0.0625;

const MAT_KEYS = Object.freeze(['ashlar', 'stone', 'iron']);
const GRID_W = 32; // 2.0m span (X)
const GRID_H = 64; // 4.0m height (Y)
const GRID_D = 88; // 5.5m width (Z)

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['building', 'common_everyday', 'modular_bridge_pier', 'cutwater_pier', 'masonry']),
    mounts: Object.freeze(['ground']),
  }),
});

export const pierMeta = Object.freeze({
  hasMossCollarFlange: false,
  minEmbedM: 1.5,
  dryShellOnly: true,
  profileId: 'pier_cutwater_stone_2m',
});

export const modularKit = Object.freeze({
  schemaVersion: 1,
  family: 'bridge',
  role: 'pier_shaft',
  profileId: 'pier_cutwater_stone_2m',
  joinRule: 'half_pier_symmetric',
  spanM: 2.0,
  widthM: 5.5,
  heightM: 4.0,
  voxelPitchM: VOXEL_SIZE,
  originMode: 'bottom_center',
  deckY: 4.0,
  pierStepM: 4.0,
  minEmbedM: 1.5,
  hasMossCollarFlange: false,
  dryShellOnly: true,
  snapSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pier_top',
      pos: Object.freeze([0, 4.0, 0]),
      normal: Object.freeze([0, 1, 0]),
      kind: 'pier_cap',
    }),
    Object.freeze({
      id: 'sock_pier_bot',
      pos: Object.freeze([0, 0.0, 0]),
      normal: Object.freeze([0, -1, 0]),
      kind: 'pier_foot',
    }),
  ]),
  walkableSurfaces: Object.freeze([]),
  solidColliders: Object.freeze([
    Object.freeze({
      id: 'col_pier_shaft',
      min: Object.freeze([-1.0, 0.0, -2.75]),
      max: Object.freeze([1.0, 4.0, 2.75]),
      kind: 'masonry_pier',
    }),
  ]),
  hollowClearances: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
  standardId: 'building.modular_pier',
  subKind: 'modular_bridge_pier',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 67) {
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

function buildBridgePierGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const STONE_MAIN = 0x7e7d78;
  const STONE_ALT = 0x74736e;
  const STONE_JOINT = 0x5c5b57;
  const ASHLAR_TRIM = 0x9b9992;
  const ASHLAR_CAP = 0xa7a59d;
  const ASHLAR_QUOIN = 0x908e87;
  const IRON_PLATE = 0x3f4348;

  const cx = 15.5;
  const cz = 43.5;

  // Slim elongated lozenge/octagonal cutwater cross-section:
  // Rectangular central body + sharp 45-degree triangular cutwater prows at +-Z
  function insidePierProfile(ax, az, halfX, halfBodyZ, prowLenZ) {
    if (ax > halfX) return false;
    if (az <= halfBodyZ) return true;
    const tipZ = halfBodyZ + prowLenZ;
    if (az > tipZ) return false;
    const maxAtZ = halfX * (1 - (az - halfBodyZ) / prowLenZ);
    return ax <= maxAtZ;
  }

  for (let y = 0; y < GRID_H; y += 1) {
    // Gentle architectural batter/taper from bottom footing to top coping (NO mid-shaft horizontal flange!)
    const isTopCap = y >= 58; // y=3.625..4.00m dressed ashlar bearing coping cap
    const isCapLip = y >= 59 && y <= 62;
    const isCapBevel = y === 58 || y === 63;

    let halfX;
    let halfBodyZ;
    let prowLenZ;

    if (isTopCap) {
      // Subtle sculpted bearing cap at the very top only
      halfX = isCapLip ? 15.2 : 14.3;
      halfBodyZ = isCapLip ? 29.0 : 28.0;
      prowLenZ = isCapLip ? 13.8 : 13.0;
    } else {
      // Clean continuous vertical-battered shaft with NO mid-shaft collar or shelf
      const t = y / 57;
      halfX = 14.5 - t * 1.4; // slim ~1.81m -> 1.64m body
      halfBodyZ = 27.6 - t * 1.2;
      prowLenZ = 14.6 - t * 1.4; // sharp crisp cutwater prow pointing +-Z
    }

    const courseH = 6;
    const courseIdx = Math.floor(y / courseH);
    const inHorizJoint = !isTopCap && (y % courseH === 0) && y > 0;
    const staggerZ = (courseIdx % 2) * 5;

    for (let z = 0; z < GRID_D; z += 1) {
      const az = Math.abs(z - cz);
      for (let x = 0; x < GRID_W; x += 1) {
        const ax = Math.abs(x - cx);
        if (!insidePierProfile(ax, az, halfX, halfBodyZ, prowLenZ)) continue;

        const isOuterX = !insidePierProfile(ax + 1, az, halfX, halfBodyZ, prowLenZ);
        const isOuterZ = !insidePierProfile(ax, az + 1, halfX, halfBodyZ, prowLenZ);
        const isShell = isOuterX || isOuterZ;

        // Hollow internal core slightly to keep voxel/vertex count lean while staying fully sealed
        if (!isTopCap && y > 2 && !insidePierProfile(ax + 3, az + 3, halfX, halfBodyZ, prowLenZ) === false) {
          continue;
        }

        // Dressed ashlar top bearing cap with genuine 1-voxel recessed mortar joints
        if (isTopCap) {
          const topSeam = (z % 8 === 0) || (Math.abs(x - cx) < 0.6 && (Math.floor(z / 8) % 2 === 0));
          if (y === 63 && topSeam) continue;
          if (y === 62 && topSeam) {
            g.set(x, y, z, jitterHex(STONE_JOINT, 5, hash3(x, y, z, 3)), 'stone');
            continue;
          }
          const sideCapSeam = (y < 63) && ((z + (y >= 60 ? 4 : 0)) % 8 === 0) && (ax >= halfX - 0.9 || az >= halfBodyZ + prowLenZ - 1.2);
          if (sideCapSeam) continue;
          const col = isCapBevel ? ASHLAR_TRIM : ASHLAR_CAP;
          g.set(x, y, z, jitterHex(col, 7, hash3(x, y, z, 3)), 'ashlar');
          continue;
        }

        // Vertical cutwater prow nosing & chamfered corner quoins in dressed ashlar
        const isProwNose = az >= halfBodyZ + prowLenZ - 2.6;
        const isQuoinCorner = az >= halfBodyZ - 2.2 && az <= halfBodyZ + 1.8 && ax >= halfX - 2.2;

        if (isProwNose || isQuoinCorner) {
          const seam = (y % 6 === 0 && y > 0);
          const base = isProwNose ? ASHLAR_TRIM : ASHLAR_QUOIN;
          g.set(x, y, z, jitterHex(seam ? STONE_JOINT : base, 8, hash3(x, y, z, 7)), 'ashlar');
          continue;
        }

        // Raked 1-voxel recessed mortar joints in coursed stone faces
        const inVertJoint = ((Math.round(z + staggerZ) % 10 === 0) && az < halfBodyZ - 1.5);
        if (isShell && (inHorizJoint || inVertJoint)) {
          // Physically recess 1v at horizontal mortar line except at the very bottom courses
          if (inHorizJoint && y > 6 && isOuterX) {
            continue;
          }
          g.set(x, y, z, jitterHex(STONE_JOINT, 7, hash3(x, y, z, 11)), 'stone');
          continue;
        }

        const blockHash = hash3(Math.floor(x / 3), courseIdx, Math.floor((z + staggerZ) / 10), 13);
        const baseCol = blockHash > 0.5 ? STONE_MAIN : STONE_ALT;
        g.set(x, y, z, jitterHex(baseCol, 9, hash3(x, y, z, 17)), 'stone');
      }
    }
  }

  // Subtle +1v proud forged iron tie-rod anchor bosses & stone crampons on both +-X flanks
  const bossRows = [17, 35, 51];
  const bossZs = [27, 43, 59];
  for (const by of bossRows) {
    const t = by / 57;
    const halfX = 14.5 - t * 1.4;
    const pxLeft = Math.max(0, Math.round(cx - halfX) - 1);
    const pxRight = Math.min(GRID_W - 1, Math.round(cx + halfX) + 1);
    for (const bz of bossZs) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const y = by + dy;
        for (const px of [pxLeft, pxRight]) {
          // Small cross-shaped tie-rod pattress plate
          g.set(px, y, bz, jitterHex(IRON_PLATE, 6, hash3(px, y, bz, 23)), 'iron');
          // Bridge inward 1v to guarantee solid flush attachment
          const innerX = px < cx ? px + 1 : px - 1;
          g.set(innerX, y, bz, jitterHex(IRON_PLATE, 6, hash3(innerX, y, bz, 25)), 'iron');
        }
      }
      for (const px of [pxLeft, pxRight]) {
        g.set(px, by, bz - 1, jitterHex(IRON_PLATE, 6, hash3(px, by, bz - 1, 29)), 'iron');
        g.set(px, by, bz + 1, jitterHex(IRON_PLATE, 6, hash3(px, by, bz + 1, 31)), 'iron');
      }
    }
  }

  // Dressed ashlar top bearing pedestals along center Z where steel/stone bridge girders seat
  for (const gz of [22, 43, 64]) {
    for (let z = gz - 2; z <= gz + 2; z += 1) {
      for (let x = 9; x <= 22; x += 1) {
        g.set(x, 63, z, jitterHex(ASHLAR_CAP, 6, hash3(x, 63, z, 37)), 'ashlar');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src, primaryKey = 'stone') {
  const nw = Math.max(2, Math.ceil(src.dimX / 2));
  const nh = Math.max(2, Math.ceil(src.dimY / 2));
  const nd = Math.max(2, Math.ceil(src.dimZ / 2));
  const out = grid(nw, nh, nd, src.voxelSize * 2);
  out.materialKeys = [primaryKey];
  out._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = y * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = z * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = y === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) out.set(x, y, z, chosenHex, chosenMat);
      }
    }
  }
  out.pruneFloatingVoxels();
  return out;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g0 = buildBridgePierGrid();
  const g = lod >= 1 ? downsample2x(g0, 'stone') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    pierMeta,
    modularKit,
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
  category: 'building',
  subKind: 'modular_bridge_pier',
  standardId: 'building.modular_pier',
  voxelSizeMeters: VOXEL_SIZE,
  name: '素石修长河心桥墩',
  nameEn: 'Slim Sculpted Stone Mid-Stream Bridge Pier',
  displayNameZh: '素石修长河心桥墩',
  displayNameEn: 'Slim Sculpted Stone Mid-Stream Bridge Pier',
  materialKeys: MAT_KEYS,
  atomicSpec,
  pierMeta,
  modularKit,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
