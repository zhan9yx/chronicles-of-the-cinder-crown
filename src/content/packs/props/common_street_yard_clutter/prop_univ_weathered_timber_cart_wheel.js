/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_weathered_timber_cart_wheel.js
 * COMMON-10 prop.yard: Weathered Wooden Cart Wheel (靠墙破旧木车轮).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_weathered_timber_cart_wheel';
export const VOXEL_SIZE = 0.02;

const MAT_KEYS = Object.freeze(['timber', 'iron']);
const GRID_W = 54; // ~1.08m
const GRID_H = 52; // ~1.04m
const GRID_D = 26; // ~0.52m

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'cart_wheel']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 53) {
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

function buildCartWheelGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const FELLOE_DARK = 0x624428;
  const FELLOE_MID = 0x7b5835;
  const SPOKE_WOOD = 0x89643e;
  const HUB_WOOD = 0x573b21;
  const CHOCK_WOOD = 0x6c4c2d;
  const IRON_RIM = 0x45494e;
  const IRON_RUST = 0x5a4a41;
  const IRON_RIVET = 0x686e75;

  const cx = 26.5;
  const cy = 24.5;
  const czBase = 13.5;
  const tiltSlope = -0.21; // ~12 degrees leaning backward toward -Z

  const outerR = 23.0;
  const felloeInnerR = 19.2;
  const tireInnerR = 22.0;
  const hubOuterR = 5.4;
  const hubInnerR = 2.1;

  // Grounded timber wedge chock block tucked in front of bottom wheel arc so it stands naturally
  for (let x = 18; x <= 35; x += 1) {
    for (let z = 14; z <= 22; z += 1) {
      const slopeH = Math.round((22 - z) * 0.52);
      const maxY = Math.max(0, Math.min(4, slopeH));
      for (let y = 0; y <= maxY; y += 1) {
        // Subtle chamfered front ends
        if ((x === 18 || x === 35) && y > 2) continue;
        g.set(x, y, z, jitterHex(CHOCK_WOOD, 11, hash3(x, y, z, 5)), 'timber');
      }
    }
  }

  // Secondary short timber rest rail/prop block behind bottom rear tire contact
  for (let x = 20; x <= 33; x += 1) {
    for (let z = 7; z <= 14; z += 1) {
      const hMax = z <= 9 ? 2 : 3;
      for (let y = 0; y <= hMax; y += 1) {
        g.set(x, y, z, jitterHex(FELLOE_DARK, 10, hash3(x, y, z, 7)), 'timber');
      }
    }
  }

  // Scan local tilted wheel frame and map back to voxel grid
  const numSpokes = 10;
  for (let y = 0; y < GRID_H; y += 1) {
    const dy = y - cy;
    const zCenter = czBase + dy * tiltSlope;
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      // 1) Wooden felloe rim + proud riveted iron tire band
      if (r >= felloeInnerR && r <= outerR + 0.9) {
        const isTire = r >= tireInnerR;
        const halfThick = isTire ? 2.15 : 1.75;
        // Occasional weathering chip on upper felloe edge
        const felloeSeam = Math.abs(((ang + Math.PI) / (Math.PI * 2) * 5) % 1 - 0.5) < 0.018;
        const z0 = Math.max(0, Math.round(zCenter - halfThick));
        const z1 = Math.min(GRID_D - 1, Math.round(zCenter + halfThick));
        for (let z = z0; z <= z1; z += 1) {
          if (isTire) {
            const isRust = hash3(x, y, z, 11) > 0.72;
            g.set(x, y, z, jitterHex(isRust ? IRON_RUST : IRON_RIM, 9, hash3(x, y, z, 13)), 'iron');
          } else {
            if (felloeSeam && r < felloeInnerR + 1.2) continue;
            const c = r > felloeInnerR + 1.4 ? FELLOE_MID : FELLOE_DARK;
            g.set(x, y, z, jitterHex(c, 12, hash3(x, y, z, 17)), 'timber');
          }
        }
        // Proud iron rivets around outer tire circumference
        if (r >= tireInnerR + 0.1 && r <= outerR + 0.4) {
          const rivetPhase = ((ang + Math.PI) / (Math.PI * 2) * 20) % 1;
          if (Math.abs(rivetPhase - 0.5) < 0.045) {
            const zr = Math.round(zCenter);
            if (zr >= 0 && zr < GRID_D) {
              const rx = Math.round(cx + Math.cos(ang) * (outerR + 0.95));
              const ry = Math.round(cy + Math.sin(ang) * (outerR + 0.95));
              if (rx >= 0 && rx < GRID_W && ry >= 0 && ry < GRID_H) {
                g.set(rx, ry, zr, jitterHex(IRON_RIVET, 8, hash3(rx, ry, zr, 19)), 'iron');
              }
            }
          }
        }
      }

      // 2) 10 tapered radial wooden spokes
      if (r >= hubOuterR - 1.2 && r <= felloeInnerR + 1.0) {
        const sector = (Math.PI * 2) / numSpokes;
        const rel = ((ang + Math.PI * 2) % sector);
        const distFromSpoke = Math.min(rel, sector - rel) * r;
        const spokeHalfW = r < 10 ? 1.25 : 0.95;
        if (distFromSpoke <= spokeHalfW) {
          const z0 = Math.max(0, Math.round(zCenter - 1.1));
          const z1 = Math.min(GRID_D - 1, Math.round(zCenter + 1.1));
          for (let z = z0; z <= z1; z += 1) {
            g.set(x, y, z, jitterHex(SPOKE_WOOD, 11, hash3(x, y, z, 23)), 'timber');
          }
        }
      }

      // 3) Barrel-shaped protruding wooden nave/hub with hollow axle bore
      if (r >= hubInnerR && r <= hubOuterR) {
        const hubProfile = 1 - Math.max(0, (r - hubInnerR) / (hubOuterR - hubInnerR)) * 0.25;
        const hubHalfZ = 4.6 * hubProfile;
        const z0 = Math.max(0, Math.round(zCenter - hubHalfZ));
        const z1 = Math.min(GRID_D - 1, Math.round(zCenter + hubHalfZ));
        for (let z = z0; z <= z1; z += 1) {
          const dz = Math.abs(z - zCenter);
          const isIronBand = (r >= hubOuterR - 1.25 && (Math.abs(dz - 3.6) <= 0.85 || Math.abs(dz - 1.8) <= 0.65))
            || (r <= hubInnerR + 0.95);
          if (isIronBand) {
            g.set(x, y, z, jitterHex(IRON_RIM, 9, hash3(x, y, z, 29)), 'iron');
          } else {
            g.set(x, y, z, jitterHex(HUB_WOOD, 11, hash3(x, y, z, 31)), 'timber');
          }
        }
      }
    }
  }

  // Ensure bottom rim touches minY === 0 solidly into the chock/rest
  for (let x = 22; x <= 31; x += 1) {
    for (let z = 11; z <= 15; z += 1) {
      g.set(x, 0, z, jitterHex(IRON_RIM, 8, hash3(x, 0, z, 37)), 'iron');
      g.set(x, 1, z, jitterHex(IRON_RIM, 8, hash3(x, 1, z, 39)), 'iron');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src, primaryKey = 'timber') {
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
  const g0 = buildCartWheelGrid();
  const g = lod >= 1 ? downsample2x(g0, 'timber') : g0;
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
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  voxelSizeMeters: VOXEL_SIZE,
  name: '靠墙破旧木车轮',
  nameEn: 'Weathered Wooden Cart Wheel',
  displayNameZh: '靠墙破旧木车轮',
  displayNameEn: 'Weathered Wooden Cart Wheel',
  materialKeys: MAT_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
