/**
 * @file src/content/packs/culinary_tableware/p4d_oak_board_aged_cheese_cured_ham.js
 * Session 5 Phase 4 - Wave P4F23 (Oak Board Aged Cheese & Cured Ham).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c5_cul_oak_board_aged_cheese_cured_ham` (`pack_c2_culinary_tableware_feasts`):
 * - Thick live-edge oiled oak charcuterie board with bark-trimmed edges and an
 *   eyelet paddle handle (`matte_voxel`), grounded strictly flush at y = 0
 *   across both LOD0 and LOD1.
 * - Golden wax-rinded aged cheese wedge (`matte_voxel` + `glazed_ceramic`) with
 *   three freshly cut triangular slices, fanned ruffled ribbons of ruby cured
 *   ham with translucent-edged marbling (`translucent_crystal`), a cluster of
 *   glossy purple grapes, toasted walnut halves, a small glazed jar of amber
 *   honey with a wooden dipper, and a forged brass-bolster cheese knife
 *   (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_oak_board_aged_cheese_cured_ham';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 26;
const GRID_D = 46;
const CX = 31;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '橡木板陈年奶酪火腿拼盘',
  nameEn: 'Oak Board Aged Cheese & Cured Ham',
  category: 'small_prop',
  subCategory: 'culinary_charcuterie',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.024 }),
  serving: Object.freeze({ portions: 4, style: 'oak_charcuterie_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['charcuterie', 'oak_board', 'cheese', 'cured_ham', 'grapes', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.11, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.11, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the thick live-edge oiled oak charcuterie board with bark-trimmed
 * undulating sides and an ergonomic paddle handle grounded strictly flush at
 * gy = 0..3 across both LOD0 and LOD1.
 */
function buildLiveEdgeOakBoard(g, pal, isLod1) {
  // Main rectangular-oval slab with organic live-edge +/-Z contours (dx = -23..21)
  for (let dx = -23; dx <= 21; dx += 1) {
    const endTaper = dx < -18 ? ((-18 - dx) / 5) * 4.2 : dx > 16 ? ((dx - 16) / 5) * 4.5 : 0;
    const wavePos = Math.sin(dx * 0.22) * 1.15 + Math.cos(dx * 0.11) * 0.65;
    const waveNeg = Math.cos(dx * 0.19 + 0.7) * 1.1 + Math.sin(dx * 0.13) * 0.6;
    const zMax = 15.8 - endTaper + wavePos;
    const zMin = -15.8 + endTaper - waveNeg;

    for (let dz = -19; dz <= 19; dz += 1) {
      if (dz < zMin || dz > zMax) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const distEdge = Math.min(dz - zMin, zMax - dz);
      const isBarkEdge = distEdge < 1.35 && dx >= -19 && dx <= 17;

      for (let y = 0; y <= 3; y += 1) {
        if (!inBounds(x, y, z)) continue;
        // Subtle chamfer on top bark edge
        if (y === 3 && distEdge < 0.45) continue;
        let col;
        if (isBarkEdge) {
          col = pal.oakBark(x, y, z);
        } else if (y === 3) {
          col = ((dz + 20) % 7 === 0) ? pal.oakGrainDark(x, y, z) : pal.oakTop(x, y, z);
        } else {
          col = pal.oakSide(x, y, z);
        }
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Ergonomic oak paddle handle extending along +X (dx = 21..33, gy = 0..2)
  for (let dx = 21; dx <= 33; dx += 1) {
    const s = (dx - 21) / 12;
    const halfW = s < 0.25 ? 4.4 - s * 5.2 : 3.1 + Math.sin(s * Math.PI) * 0.65;
    for (let dz = -5; dz <= 5; dz += 1) {
      if (Math.abs(dz) > halfW) continue;
      // Round hanging eyelet near handle tip (dx = 29..31, dz = -1..1)
      if (!isLod1 && Math.hypot(dx - 30, dz) <= 1.25) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 0; y <= 2; y += 1) {
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 2 ? pal.oakTop(x, y, z) : pal.oakSide(x, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Builds the golden wax-rinded aged cheese wedge (`gy = 4..12`) and three
 * freshly cut triangular cheese slices fanned beside it.
 */
function buildAgedCheeseWedge(g, pal, isLod1) {
  const tipX = CX - 8;
  const tipZ = CZ - 3;

  // Main triangular sector wedge pointing toward (+X, +Z), curved wax rind on back
  for (let dz = -10; dz <= 2; dz += 1) {
    for (let dx = -12; dx <= 1; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 0.5 || r > 11.4) continue;
      const ang = Math.atan2(dz, dx);
      // Sector spans roughly -165 deg to -102 deg (back-left wedge)
      if (ang < -2.92 || ang > -1.78) continue;

      const x = tipX + dx;
      const z = tipZ + dz;
      const isOuterRind = r >= 10.1;
      const topY = 11 + (r > 7.5 ? 1 : 0);

      for (let y = 4; y <= topY; y += 1) {
        if (!inBounds(x, y, z)) continue;
        const isWax = isOuterRind || y === 4 || (y === topY && r > 9.4);
        if (isWax) {
          g.set(x, y, z, pal.cheeseWax(x, y, z), 'glazed_ceramic');
        } else {
          // Small aged cheese eyes / tyrosine crystal flecks on cut faces
          const isEye = !isLod1 && ((dx * 23 + dz * 41 + y * 13) & 31) === 0;
          const col = isEye ? pal.cheeseEye(x, y, z) : pal.cheesePaste(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // Three cut triangular cheese slices fanned forward-right from the wedge
  const slices = [
    { ox: CX - 6, oz: CZ - 9, yaw: 0.25, y0: 4 },
    { ox: CX - 3, oz: CZ - 7, yaw: 0.52, y0: 4 },
    { ox: CX - 1, oz: CZ - 4, yaw: 0.80, y0: 4 },
  ];
  for (const sl of slices) {
    const cosY = Math.cos(sl.yaw);
    const sinY = Math.sin(sl.yaw);
    for (let u = 0; u <= 6; u += 1) {
      const maxV = Math.round(u * 0.55);
      for (let v = -maxV; v <= maxV; v += 1) {
        const rx = Math.round(sl.ox + u * cosY - v * sinY);
        const rz = Math.round(sl.oz + u * sinY + v * cosY);
        for (let dy = 0; dy <= 1; dy += 1) {
          const y = sl.y0 + dy;
          if (!inBounds(rx, y, rz)) continue;
          const isRind = u === 6;
          g.set(
            rx,
            y,
            rz,
            isRind ? pal.cheeseWax(rx, y, rz) : pal.cheesePaste(rx, y, rz),
            isRind ? 'glazed_ceramic' : 'matte_voxel',
          );
        }
      }
    }
  }
}

/**
 * Builds fanned ruffled ribbons of ruby cured prosciutto/ham (`gy = 4..9`) with
 * creamy fat marbling and translucent-edged ruby sheen (`translucent_crystal`).
 */
function buildCuredHamRibbons(g, pal, isLod1) {
  const ribbons = [
    { cx: CX - 1, cz: CZ + 6, yaw: -0.35, len: 10 },
    { cx: CX + 2, cz: CZ + 7, yaw: -0.15, len: 11 },
    { cx: CX + 5, cz: CZ + 6, yaw: 0.08, len: 11 },
    { cx: CX + 8, cz: CZ + 5, yaw: 0.30, len: 10 },
    { cx: CX + 10, cz: CZ + 3, yaw: 0.52, len: 9 },
  ];

  for (let rIdx = 0; rIdx < ribbons.length; rIdx += 1) {
    const rb = ribbons[rIdx];
    const cosY = Math.cos(rb.yaw);
    const sinY = Math.sin(rb.yaw);
    for (let s = -Math.floor(rb.len / 2); s <= Math.floor(rb.len / 2); s += 1) {
      // Soft S-wave folding height to mimic draped prosciutto ribbons
      const foldWave = Math.sin(s * 0.72 + rIdx * 1.1);
      const ridgeH = 2 + Math.round((foldWave + 1) * 1.5);
      for (let w = -1; w <= 1; w += 1) {
        const gx = Math.round(rb.cx + s * cosY - w * sinY);
        const gz = Math.round(rb.cz + s * sinY + w * cosY);
        for (let dy = 0; dy <= ridgeH; dy += 1) {
          const y = 4 + dy;
          if (!inBounds(gx, y, gz)) continue;
          const isTopEdge = dy === ridgeH;
          const isMarbling = !isLod1 && ((s * 7 + dy * 11 + rIdx * 5) % 6 === 0);
          if (isTopEdge && (w === 1 || Math.abs(s) >= Math.floor(rb.len / 2) - 1)) {
            g.set(gx, y, gz, pal.hamEdgeTranslucent(gx, y, gz), 'translucent_crystal');
          } else if (isMarbling) {
            g.set(gx, y, gz, pal.hamFat(gx, y, gz), 'glazed_ceramic');
          } else {
            const col = dy >= ridgeH - 1 ? pal.hamRubyLight(gx, y, gz) : pal.hamRubyDark(gx, y, gz);
            g.set(gx, y, gz, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Builds a plump pyramidal cluster of glossy purple grapes (`glazed_ceramic`)
 * with a woody stem on the front-left of the board (`gy = 4..10`).
 */
function buildGrapeCluster(g, pal, isLod1) {
  const grapes = [
    // Lower bed (gy = 5)
    [-16, 5, 7], [-14, 5, 6], [-12, 5, 7], [-15, 5, 9], [-13, 5, 9],
    [-11, 5, 9], [-14, 5, 11], [-12, 5, 11], [-10, 5, 10], [-13, 5, 12],
    // Middle tier (gy = 7)
    [-15, 7, 7], [-13, 7, 7], [-11, 7, 8], [-14, 7, 9], [-12, 7, 10],
    // Upper crown (gy = 9)
    [-14, 9, 8], [-12, 9, 8],
  ];

  const rGrape = isLod1 ? 1.35 : 1.45;
  for (const [gx0, gy0, gz0] of grapes) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dy, dz) > rGrape) continue;
          const x = CX + gx0 + dx;
          const y = gy0 + dy;
          const z = CZ + gz0 + dz;
          if (!inBounds(x, y, z) || y < 4) continue;
          const col = dy === 1 ? pal.grapeBloom(x, y, z) : pal.grapeDeep(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Woody green-brown grape cluster stem curving out of the back-left
  const stemPts = [
    [-14, 9, 6], [-15, 10, 5], [-16, 10, 4], [-17, 11, 4],
  ];
  for (const [sx, sy, sz] of stemPts) {
    const x = CX + sx;
    const z = CZ + sz;
    if (inBounds(x, sy, z)) {
      g.set(x, sy, z, pal.grapeStem(x, sy, z), 'matte_voxel');
    }
  }
}

/**
 * Builds four toasted lobed walnut halves scattered across the center gap
 * (`gy = 4..6`, `matte_voxel`).
 */
function buildWalnutHalves(g, pal) {
  const nuts = [
    { x: CX + 2, z: CZ - 3 },
    { x: CX + 5, z: CZ - 5 },
    { x: CX + 4, z: CZ - 1 },
    { x: CX - 7, z: CZ + 4 },
  ];
  for (const n of nuts) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        const x = n.x + dx;
        const z = n.z + dz;
        for (let dy = 0; dy <= 2; dy += 1) {
          const y = 4 + dy;
          if (dy === 2 && (dx === 0 || Math.abs(dx) === 2)) continue;
          if (!inBounds(x, y, z)) continue;
          const col = dy === 2 ? pal.walnutLight(x, y, z) : pal.walnutDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Builds the small stoneware-glazed honey jar (`gy = 4..14`) filled with
 * glowing amber honey (`translucent_crystal`) and a petite wooden dipper.
 */
function buildGlazedHoneyJar(g, pal, isLod1) {
  const jx = CX + 13;
  const jz = CZ - 8;

  // Glazed ceramic pot belly & lip (`gy = 4..12`)
  lathe(
    g,
    jx,
    jz,
    [
      [4, 3.6],
      [5, 4.4],
      [6, 4.8],
      [7, 4.8],
      [8, 4.5],
      [9, 4.0],
      [10, 3.5],
      [11, 3.9],
    ],
    pal.jarCream,
    'glazed_ceramic',
  );

  // Ochre decorative band around jar belly (`gy = 6..7`) & hollow top filled with amber honey
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      const x = jx + dx;
      const z = jz + dz;
      if (r >= 4.0 && r <= 4.9) {
        if (inBounds(x, 6, z)) g.set(x, 6, z, pal.jarOchre(x, 6, z), 'glazed_ceramic');
        if (inBounds(x, 7, z)) g.set(x, 7, z, pal.jarOchre(x, 7, z), 'glazed_ceramic');
      }
      // Translucent golden honey pool filling top of jar (`gy = 10..11`)
      if (r <= 2.9) {
        if (inBounds(x, 10, z)) g.set(x, 10, z, pal.honeyAmber(x, 10, z), 'translucent_crystal');
        if (inBounds(x, 11, z)) g.set(x, 11, z, pal.honeyGold(x, 11, z), 'translucent_crystal');
      }
    }
  }

  // Glossy honey drip trailing over the jar lip (`gy = 8..11`)
  if (!isLod1) {
    for (let y = 8; y <= 11; y += 1) {
      const x = jx - 4;
      const z = jz + 1;
      if (inBounds(x, y, z)) {
        g.set(x, y, z, pal.honeyAmber(x, y, z), 'translucent_crystal');
      }
    }
  }

  // Wooden honey dipper sticking out of the jar at an angle (`gy = 11..16`)
  for (let s = 0; s <= 5; s += 1) {
    const dx = jx + Math.round(s * 0.75);
    const dy = 11 + s;
    const dz = jz - Math.round(s * 0.4);
    if (inBounds(dx, dy, dz)) {
      g.set(dx, dy, dz, pal.oakTop(dx, dy, dz), 'matte_voxel');
    }
  }
}

/**
 * Builds the forged brass-bolster cheese knife resting along the right edge
 * of the oak board (`gy = 4..6`, `metallic_forged` + `matte_voxel`).
 */
function buildBrassBolsterCheeseKnife(g, pal) {
  const kx0 = CX + 16;
  const kz0 = CZ + 8;
  const yaw = -0.78;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Total length 16 voxels: handle (-7..-2), brass bolster (-1..0), steel blade (1..7), forked tip (8..9)
  for (let s = -7; s <= 9; s += 1) {
    const halfW = s <= -2 ? 1 : s <= 0 ? 1 : s <= 7 ? 1 : 0;
    for (let w = -halfW; w <= halfW; w += 1) {
      // Forked cheese-knife prongs at tip (s = 8..9)
      if (s >= 8) {
        for (const prong of [-1, 1]) {
          const px = Math.round(kx0 + s * cosY - prong * sinY);
          const pz = Math.round(kz0 + s * sinY + prong * cosY);
          if (inBounds(px, 4, pz)) {
            g.set(px, 4, pz, pal.steelBlade(px, 4, pz), 'metallic_forged');
          }
        }
        continue;
      }

      const x = Math.round(kx0 + s * cosY - w * sinY);
      const z = Math.round(kz0 + s * sinY + w * cosY);
      if (s <= -2) {
        // Dark walnut handle (`gy = 4..5`)
        for (let y = 4; y <= 5; y += 1) {
          if (inBounds(x, y, z)) g.set(x, y, z, pal.walnutHandle(x, y, z), 'matte_voxel');
        }
      } else if (s <= 0) {
        // Forged brass bolster collar (`gy = 4..5`)
        for (let y = 4; y <= 5; y += 1) {
          if (inBounds(x, y, z)) g.set(x, y, z, pal.brassBolster(x, y, z), 'metallic_forged');
        }
      } else {
        // Forged steel blade (`gy = 4`)
        if (inBounds(x, 4, z)) g.set(x, 4, z, pal.steelBlade(x, 4, z), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    oakTop: paint('timber', 0xb6814a),
    oakSide: paint('timber', 0x946234),
    oakGrainDark: paint('endgrain', 0x7a4e26),
    oakBark: paint('endgrain', 0x452b18),
    cheesePaste: paint('plaster', 0xe8b948),
    cheeseEye: paint('plaster', 0xc9932c),
    cheeseWax: paint('glaze', 0xb83824),
    hamRubyDark: paint('plaster', 0x8c232c),
    hamRubyLight: paint('silk', 0xb53942),
    hamFat: paint('glaze', 0xf2dfd5),
    hamEdgeTranslucent: paint('glaze', 0xd6565c),
    grapeDeep: paint('glaze', 0x4b245e),
    grapeBloom: paint('glaze', 0x73448a),
    grapeStem: paint('timber', 0x5c6632),
    walnutLight: paint('timber', 0xb88652),
    walnutDark: paint('endgrain', 0x7a4f2b),
    jarCream: paint('glaze', 0xebe2d0),
    jarOchre: paint('glaze', 0xb87a38),
    honeyAmber: paint('glaze', 0xd98416),
    honeyGold: paint('glaze', 0xf2b42c),
    steelBlade: paint('metal', 0xc6ccd2),
    brassBolster: paint('metal', 0xc89a3c),
    walnutHandle: paint('endgrain', 0x4a2e1d),
  };

  // 1. Thick live-edge oiled oak charcuterie board grounded at gy = 0..3
  buildLiveEdgeOakBoard(g, pal, isLod1);

  // 2. Golden wax-rinded aged cheese wedge & cut slices
  buildAgedCheeseWedge(g, pal, isLod1);

  // 3. Fanned translucent-edged ruby cured ham ribbons
  buildCuredHamRibbons(g, pal, isLod1);

  // 4. Cluster of glossy purple grapes
  buildGrapeCluster(g, pal, isLod1);

  // 5. Toasted walnut halves
  buildWalnutHalves(g, pal);

  // 6. Small glazed honey jar with amber honey & dipper
  buildGlazedHoneyJar(g, pal, isLod1);

  // 7. Forged brass-bolster cheese knife
  buildBrassBolsterCheeseKnife(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.150, y: 0, z: -0.110 }),
  max: Object.freeze({ x: 0.205, y: 0.105, z: 0.110 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '橡木板陈年奶酪火腿拼盘',
  nameEn: 'Oak Board Aged Cheese & Cured Ham',
  lore: '带自然树皮边与提手孔的厚重润油橡木拼盘板上，盛放着红金蜡封陈年奶酪块与切角奶酪片、扇形褶叠的半透明油边宝石红熟成火腿卷、串状紫葡萄、核桃仁、釉陶琥珀蜂蜜罐与黄铜护手锻钢奶酪刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'charcuterie', 'cheese', 'cured_ham', 'oak_board', 'feast']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
