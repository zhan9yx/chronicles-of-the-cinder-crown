/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_claret_braised_oxtail.js
 * Session 5 Phase 4 (Wave P4F12 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_claret_braised_oxtail` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Claret Braised Oxtail (红酒焖牛尾深盘):
 * - Deep vintage white-glazed soup plate with double claret-burgundy rim bands
 *   and strictly grounded foot ring at y = 0 (`glazed_ceramic`), filled with
 *   rich glossy ruby-claret braising jus (`translucent_crystal`), mounded with
 *   three tender dark-braised bone-in oxtail cuts showing ivory vertebra rings
 *   and roasted marrow, garnished with caramelized pearl onions, braised carrot
 *   chunks, fragrant rosemary sprigs, and two angled toasted garlic baguette
 *   slices, flanked by a forged dinner fork and knife (`metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_claret_braised_oxtail';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 52;
const CX = 32;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红酒焖牛尾深盘',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.088 }),
  serving: Object.freeze({ portions: 1, style: 'deep_soup_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'stew', 'oxtail', 'wine_braised', 'plate', 'cutlery', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.12, 0.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.12, 0.3]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps the deep vintage white-glazed soup plate with double claret-burgundy
 * rim bands and strictly flat grounded foot ring at gy = 0 (`glazed_ceramic`).
 */
function buildDeepClaretPlate(g, pal) {
  for (let z = 3; z <= GRID_D - 4; z += 1) {
    for (let x = 9; x <= GRID_W - 10; x += 1) {
      const r = Math.hypot(x - CX, z - CZ);

      // Strictly grounded circular foot ring at gy = 0
      if (r >= 11.2 && r <= 13.8) {
        g.set(x, 0, z, pal.plateFoot(x, 0, z), 'glazed_ceramic');
      }

      // Solid lower base (gy = 1..2)
      if (r <= 14.6) {
        g.set(x, 1, z, pal.plateShadow(x, 1, z), 'glazed_ceramic');
      }
      if (r <= 15.8) {
        g.set(x, 2, z, pal.plateWhite(x, 2, z), 'glazed_ceramic');
      }

      // Deep flaring soup-plate bowl wall (gy = 3..7)
      for (let y = 3; y <= 7; y += 1) {
        const t = (y - 3) / 4;
        const rIn = 14.2 + t * 2.5;
        const rOut = 16.4 + t * 2.7;
        if (r >= rIn && r <= rOut) {
          const isOuter = r >= rOut - 1.1;
          const col = isOuter ? pal.plateShadow(x, y, z) : pal.plateWhite(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }

      // Classic wide vintage soup-plate rim (gy = 8..9) with double burgundy bands
      if (r >= 16.4 && r <= 21.8) {
        const yRim = r >= 19.2 ? 9 : 8;
        const isOuterBand = r >= 20.1;
        const isInnerStripe = r >= 17.2 && r <= 18.0;
        let col = pal.plateWhite(x, yRim, z);
        if (isOuterBand) {
          col = r >= 21.1 ? pal.plateWineDark(x, yRim, z) : pal.plateWineRim(x, yRim, z);
        } else if (isInnerStripe) {
          col = pal.plateWineRim(x, yRim, z);
        }
        g.set(x, yRim, z, col, 'glazed_ceramic');
        if (yRim === 9 && r <= 20.8) {
          g.set(x, 8, z, pal.plateShadow(x, 8, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the deep bowl well with rich, glossy ruby-claret red wine braising jus
 * (`translucent_crystal`).
 */
function buildClaretJus(g, pal) {
  for (let y = 3; y <= 6; y += 1) {
    const rMax = 14.3 + (y - 3) * 0.62;
    for (let z = CZ - 17; z <= CZ + 17; z += 1) {
      for (let x = CX - 17; x <= CX + 17; x += 1) {
        const r = Math.hypot(x - CX, z - CZ);
        if (r > rMax) continue;
        let col;
        if (y <= 4) {
          col = pal.jusDeep(x, y, z);
        } else if (y === 5) {
          col = pal.jusRich(x, y, z);
        } else {
          const sheen = hash2D(x, z, 19);
          col = sheen > 0.78 ? pal.jusHighlight(x, y, z) : pal.jusGloss(x, y, z);
        }
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * Stamps a single tender bone-in claret-braised oxtail cut with scalloped meat
 * lobes, visible ivory vertebra ring, roasted marrow center, and claret glaze
 * sheen.
 */
function stampOxtailCut(g, cfg, pal, isLod1) {
  const { cx, cy, cz, rx, ry, rz, yaw } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const padX = Math.ceil(rx) + 2;
  const padY = Math.ceil(ry) + 2;
  const padZ = Math.ceil(rz) + 2;

  for (let dy = -padY; dy <= padY; dy += 1) {
    for (let dz = -padZ; dz <= padZ; dz += 1) {
      for (let dx = -padX; dx <= padX; dx += 1) {
        const lx = dx * cosY + dz * sinY;
        const lz = -dx * sinY + dz * cosY;
        const ang = Math.atan2(lz, lx);
        // Characteristic 4-lobed oxtail vertebra cross-section silhouette
        const lobe = 1.0 + 0.11 * Math.cos(ang * 4 + 0.4);
        const nx = lx / (rx * lobe);
        const ny = dy / ry;
        const nz = lz / (rz * lobe);
        const dist = Math.hypot(nx, ny, nz);
        if (dist > 1.0) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gx < 1 || gx >= GRID_W - 1 || gy < 4 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

        const radialCore = Math.hypot(lx, lz);
        const isTopFace = dy >= ry * 0.42;

        if (isTopFace && radialCore <= 1.2) {
          // Dark roasted bone marrow center
          g.set(gx, gy, gz, pal.marrowDark(gx, gy, gz), 'glazed_ceramic');
        } else if (isTopFace && radialCore <= 2.35) {
          // Ivory cross-sectioned oxtail vertebra bone ring
          g.set(gx, gy, gz, pal.boneIvory(gx, gy, gz), 'glazed_ceramic');
        } else {
          // Rich wine-braised dark mahogany oxtail meat
          const grain = hash2D(gx * 3 + gy, gz * 5, 37);
          const isGlazePool = !isLod1 && dy >= 0 && dist > 0.84 && grain > 0.82;
          if (isGlazePool) {
            g.set(gx, gy, gz, pal.jusGloss(gx, gy, gz), 'translucent_crystal');
          } else {
            let col = pal.oxtailBraise(gx, gy, gz);
            if (dy < -1 || grain < 0.25) {
              col = pal.oxtailDark(gx, gy, gz);
            } else if (dy > 1 && grain > 0.65) {
              col = pal.oxtailGlaze(gx, gy, gz);
            }
            g.set(gx, gy, gz, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Stamps caramelized pearl onions and oblique-cut braised carrot chunks
 * nestled in the claret wine jus around the oxtail mound.
 */
function buildBraisedGarnishes(g, pal) {
  // Caramelized pearl onions
  const onions = [
    [22, 6.8, 22, 2.2],
    [39, 6.8, 20, 2.1],
    [42, 6.6, 28, 2.2],
    [26, 7.0, 32, 2.0],
    [34, 6.8, 17, 2.1],
  ];
  for (const [ox, oy, oz, rad] of onions) {
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dy * 1.15, dz) > rad) continue;
          const gx = Math.round(ox + dx);
          const gy = Math.round(oy + dy);
          const gz = Math.round(oz + dz);
          if (gy < 4 || gy >= GRID_H - 1) continue;
          let col = pal.onionCaramel(gx, gy, gz);
          if (dy >= 1) col = pal.onionHighlight(gx, gy, gz);
          else if (dy <= -1) col = pal.onionDeep(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Braised carrot chunks (short beveled cylinders)
  const carrots = [
    [20, 6.6, 27, 0.3],
    [38, 6.7, 34, -0.4],
    [29, 6.6, 16, 0.8],
    [43, 6.6, 23, -0.2],
    [33, 6.8, 36, 0.5],
  ];
  for (const [kx, ky, kz, ang] of carrots) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const u = dx * cosA + dz * sinA;
          const v = -dx * sinA + dz * cosA;
          if (Math.abs(u) <= 2.3 && Math.hypot(v, dy * 1.1) <= 1.85) {
            const gx = Math.round(kx + dx);
            const gy = Math.round(ky + dy);
            const gz = Math.round(kz + dz);
            if (gy < 4 || gy >= GRID_H - 1) continue;
            const col = dy >= 0 ? pal.carrotBright(gx, gy, gz) : pal.carrotDeep(gx, gy, gz);
            g.set(gx, gy, gz, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Drapes two fragrant fresh rosemary sprigs across the top oxtail cut and
 * plate edge.
 */
function buildRosemarySprigs(g, pal, isLod1) {
  const sprigs = [
    [
      [27, 15, 22],
      [31, 16, 25],
      [35, 15, 27],
      [39, 12, 28],
    ],
    [
      [33, 15, 23],
      [36, 13, 20],
      [40, 10, 18],
    ],
  ];

  for (const pts of sprigs) {
    // Central woody green stem
    strand(
      g,
      pts,
      (x, y, z) => pal.rosemaryStem(x, y, z),
      0,
      'glazed_ceramic'
    );

    // Radiating aromatic rosemary needles along the sprig
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0, z0] = pts[i];
      const [x1, y1, z1] = pts[i + 1];
      const steps = isLod1 ? 2 : 4;
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const mx = Math.round(x0 + (x1 - x0) * t);
        const my = Math.round(y0 + (y1 - y0) * t);
        const mz = Math.round(z0 + (z1 - z0) * t);
        const sideOffsets = isLod1
          ? [[-1, 1, 0], [1, 1, 0]]
          : [[-1, 1, 0], [1, 1, 0], [0, 1, -1], [0, 1, 1]];
        for (const [ox, oy, oz] of sideOffsets) {
          const nx = mx + ox;
          const ny = my + oy;
          const nz = mz + oz;
          if (nx < 1 || nx >= GRID_W - 1 || ny < 4 || ny >= GRID_H - 1 || nz < 1 || nz >= GRID_D - 1) continue;
          const col = (s + ox) % 2 === 0 ? pal.rosemaryTip(nx, ny, nz) : pal.rosemaryLeaf(nx, ny, nz);
          g.set(nx, ny, nz, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps two diagonal toasted garlic baguette slices leaning against the
 * front-left rim of the deep plate, with crusty golden-brown edges, buttered
 * crumb centers, and chopped herb flecks.
 */
function buildGarlicBaguetteSlices(g, pal, isLod1) {
  const slices = [
    { cx: 21.5, cy: 10.2, cz: 35.5, yaw: -0.55, pitch: 0.45 },
    { cx: 26.5, cy: 10.0, cz: 38.0, yaw: -0.35, pitch: 0.42 },
  ];

  for (const s of slices) {
    const cosY = Math.cos(s.yaw);
    const sinY = Math.sin(s.yaw);
    const cosP = Math.cos(s.pitch);
    const sinP = Math.sin(s.pitch);

    for (let u = -5; u <= 5; u += 1) {
      for (let v = -3; v <= 3; v += 1) {
        const ell = Math.hypot(u / 4.8, v / 2.8);
        if (ell > 1.0) continue;
        for (let w = -1; w <= 1; w += 1) {
          // Apply pitch then yaw
          const py = v * cosP - w * sinP;
          const pz = v * sinP + w * cosP;
          const rx = u * cosY + pz * sinY;
          const rz = -u * sinY + pz * cosY;

          const gx = Math.round(s.cx + rx);
          const gy = Math.round(s.cy + py);
          const gz = Math.round(s.cz + rz);
          if (gx < 1 || gx >= GRID_W - 1 || gy < 4 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

          const isCrust = ell >= 0.78;
          let col;
          if (isCrust) {
            col = u > 2 || v > 1 ? pal.breadChar(gx, gy, gz) : pal.breadCrust(gx, gy, gz);
          } else {
            const herb = !isLod1 && w === 1 && hash2D(gx * 7, gz * 11, 89) > 0.84;
            if (herb) {
              col = pal.rosemaryTip(gx, gy, gz);
            } else {
              col = w >= 0 && hash2D(gx, gz, 41) > 0.45
                ? pal.garlicButter(gx, gy, gz)
                : pal.breadCrumb(gx, gy, gz);
            }
          }
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps the forged silver-steel dinner fork (left of plate) and dinner knife
 * (right of plate), strictly grounded at gy = 0 (`metallic_forged`).
 */
function buildCutlery(g, pal) {
  // Dinner fork on the left side (x = 4..8, z = 11..41)
  for (let z = 11; z <= 41; z += 1) {
    if (z >= 25) {
      // Tapered grounded handle (gy = 0..1)
      const halfW = z >= 35 ? 1 : 0;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const x = 6 + dx;
        g.set(x, 0, z, pal.silverDark(x, 0, z), 'metallic_forged');
        g.set(x, 1, z, pal.silverBright(x, 1, z), 'metallic_forged');
      }
    } else if (z >= 20) {
      // Narrow neck rising gently to fork shoulder
      g.set(6, 0, z, pal.silverDark(6, 0, z), 'metallic_forged');
      g.set(6, 1, z, pal.silverMid(6, 1, z), 'metallic_forged');
    } else if (z >= 17) {
      // Fork shoulder bridge (width 5 voxels)
      for (let x = 4; x <= 8; x += 1) {
        g.set(x, 1, z, pal.silverMid(x, 1, z), 'metallic_forged');
      }
    } else {
      // Three crisp forged fork tines (x = 4, 6, 8) slightly upturned at tip
      const ty = z <= 13 ? 2 : 1;
      for (const tx of [4, 6, 8]) {
        g.set(tx, ty, z, pal.silverBright(tx, ty, z), 'metallic_forged');
      }
    }
  }

  // Dinner knife on the right side (x = 56..59, z = 11..41)
  for (let z = 11; z <= 41; z += 1) {
    if (z >= 26) {
      // Weighted forged handle grounded at gy = 0..1
      for (let x = 57; x <= 58; x += 1) {
        g.set(x, 0, z, pal.silverDark(x, 0, z), 'metallic_forged');
        g.set(x, 1, z, pal.silverMid(x, 1, z), 'metallic_forged');
      }
    } else if (z >= 24) {
      // Bolster collar
      for (let x = 56; x <= 58; x += 1) {
        g.set(x, 0, z, pal.silverDark(x, 0, z), 'metallic_forged');
        g.set(x, 1, z, pal.silverBright(x, 1, z), 'metallic_forged');
      }
    } else {
      // Sleek tapered knife blade with inward-facing cutting edge
      const bladeMinX = z <= 13 ? 57 : 56;
      for (let x = bladeMinX; x <= 58; x += 1) {
        const isEdge = x === bladeMinX;
        g.set(x, 0, z, isEdge ? pal.silverBright(x, 0, z) : pal.silverDark(x, 0, z), 'metallic_forged');
        if (!isEdge) {
          g.set(x, 1, z, pal.silverBright(x, 1, z), 'metallic_forged');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    plateWhite: paint('glaze', 0xf2ece1),
    plateShadow: paint('glaze', 0xd6cdc0),
    plateFoot: paint('glaze', 0xbdb3a4),
    plateWineRim: paint('glaze', 0x7d1c2b),
    plateWineDark: paint('glaze', 0x54101b),

    jusDeep: paint('glaze', 0x450b14),
    jusRich: paint('glaze', 0x661220),
    jusGloss: paint('glaze', 0x871a2b),
    jusHighlight: paint('glaze', 0xb33042),

    oxtailDark: paint('glaze', 0x3b1b13),
    oxtailBraise: paint('glaze', 0x59271b),
    oxtailGlaze: paint('glaze', 0x7a3622),
    boneIvory: paint('plaster', 0xeae0c8),
    marrowDark: paint('glaze', 0x5c3422),

    onionCaramel: paint('glaze', 0xc98940),
    onionDeep: paint('glaze', 0x8c511f),
    onionHighlight: paint('glaze', 0xe8b974),

    carrotBright: paint('glaze', 0xdc601e),
    carrotDeep: paint('glaze', 0xa63c10),

    rosemaryStem: paint('timber', 0x546134),
    rosemaryLeaf: paint('glaze', 0x2f5e2c),
    rosemaryTip: paint('glaze', 0x4e853e),

    breadCrust: paint('timber', 0xa86426),
    breadChar: paint('timber', 0x693914),
    breadCrumb: paint('plaster', 0xedda9f),
    garlicButter: paint('glaze', 0xdcb858),

    silverBright: paint('metal', 0xdce2e8),
    silverMid: paint('metal', 0xb2bac2),
    silverDark: paint('metal', 0x7d858e),
  };

  // 1. Deep vintage claret-rimmed white-glazed soup plate grounded at gy = 0
  buildDeepClaretPlate(g, pal);

  // 2. Rich glossy ruby-claret braising jus filling the bowl well
  buildClaretJus(g, pal);

  // 3. Three stacked tender bone-in braised oxtail cuts
  const oxtailCuts = [
    { cx: 28, cy: 8.8, cz: 22.5, rx: 5.5, ry: 3.7, rz: 4.8, yaw: -0.25 },
    { cx: 36, cy: 8.5, cz: 28.5, rx: 5.4, ry: 3.6, rz: 4.7, yaw: 0.32 },
    { cx: 32, cy: 12.6, cz: 25.5, rx: 4.9, ry: 3.4, rz: 4.4, yaw: 0.14 },
  ];
  for (const cfg of oxtailCuts) {
    stampOxtailCut(g, cfg, pal, isLod1);
  }

  // 4. Caramelized pearl onions and braised carrot chunks
  buildBraisedGarnishes(g, pal);

  // 5. Fragrant rosemary sprigs draped over the top oxtail cut
  buildRosemarySprigs(g, pal, isLod1);

  // 6. Two diagonal toasted garlic baguette slices along the front-left rim
  buildGarlicBaguetteSlices(g, pal, isLod1);

  // 7. Forged dinner fork (left) and knife (right) grounded at gy = 0
  buildCutlery(g, pal);

  const resolvedCtx = isLod1 ? { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 1, lod: ctx?.lod ?? ctx?.lodLevel ?? 1 } : ctx;
  const handle = finish(id || ASSET_ID, g, resolvedCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.192, y: 0, z: -0.156 }),
  max: Object.freeze({ x: 0.192, y: 0.114, z: 0.156 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红酒焖牛尾深盘',
  nameEn: 'Claret Braised Oxtail',
  lore: '深口复古酒红边白釉大汤盘底足稳贴桌面，盘中三块软烂浓褐的带骨红酒焖牛尾浸于醇厚绛红肉汁中，佐以焦糖小洋葱、胡萝卜段、迷迭香枝与两片烤蒜香法棍，盘侧配锻造银质餐叉餐刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'stew', 'oxtail', 'wine_braised', 'plate', 'cutlery', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
