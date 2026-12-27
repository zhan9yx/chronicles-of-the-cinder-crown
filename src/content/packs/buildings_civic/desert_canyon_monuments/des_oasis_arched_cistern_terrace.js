/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/des_oasis_arched_cistern_terrace.js
 * Oasis Arched Cistern Terrace (`terracotta_canyon`, `amber_canyon_badlands`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.00m H x 5.40m D -> 128 x 100 x 108 voxels):
 * - Shaded U-shaped ochre-sandstone & cobalt/turquoise-tile oasis courtyard pavilion
 *   with scalloped horseshoe arches, mosaic spandrels & fluted desert dome (`5.00m` apex)
 * - Recessed DRY turquoise-glazed stone water basin (`fluidContainers: [{ initialMass: 0,
 *   dryShell: true, forbidStaticWater: true }]`, ZERO static water/oil/magma voxels!)
 *   with geometric cobalt-star floor medallion & inner corner access steps
 * - Sculpted bronze dry water-spout mounted on a carved sandstone escutcheon pier
 * - Flanking carved date-palm trunks with ringed bark scars, hanging amber dates &
 *   arching feathery pinnate fronds framing the open courtyard vista
 * - Dry glazed cobalt/turquoise/terracotta clay amphorae & pierced brass arch lanterns
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  agedBronzeColor,
  canyonSandColor,
  drawAmphora,
  drawDatePalm,
  drawLine6,
  drawSandDrift,
  finishDesertHandle,
  gildedBrassColor,
  pinFootprintBounds,
  turquoiseGlazeColor,
} from './desert_helpers.js';

export const entryId = 'des_oasis_arched_cistern_terrace';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 voxels wide courtyard entry stair & 1.20m central arch
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'glaze',
  'sand',
  'timber',
  'foliage',
  'brass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'oasis_arched_cistern_basin_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'recessed_rectangular_turquoise_glazed_cistern_basin',
    floorY: 0.25,
    rimY: 0.65,
  }),
]);

function buildGrid() {
  const dimX = 136;
  const dimY = 108;
  const dimZ = 116;
  const cx = 68;
  const cz = 58;

  // Target exact occupied bounds: 128 x 100 x 108 voxels = 6.40m W x 5.00m H x 5.40m D
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const ochreWallXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd4a062,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x8d6235,
    variation: 0.07,
    seed: 301,
  });
  const ochreWallZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xcc9759,
    plane: 'zy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x845b30,
    variation: 0.07,
    seed: 307,
  });
  const oasisFloorXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xddb37a,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x946d40,
    variation: 0.07,
    seed: 311,
  });
  const warmPlaster = (x, y, z) => {
    const w = Math.sin(x * 0.14 + y * 0.12 - z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xc99c6d, 0xe2c398, w * 0.6 + 0.22);
  };
  const canyonStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x96603b,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x5c3820,
    variation: 0.08,
    seed: 317,
  });
  const terracotta = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xab4e32,
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x6b2c1a,
    variation: 0.07,
    seed: 331,
  });
  const darkCedar = (x, y, z) => {
    const gr = Math.sin(x * 0.34 + z * 0.34 + y * 0.09) * 0.5 + 0.5;
    return lerpColorHex(0x52311b, 0x80512d, gr * 0.72 + 0.18);
  };
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.4 + z * 0.38) * 0.5 + 0.5;
    return p > 0.6 ? 0xffe999 : p > 0.25 ? 0xffb338 : 0xe36b19;
  };

  // Helper: carve a scalloped Moorish horseshoe arch bay into an existing wall slab
  const carveHorseshoeArch = (axis, wallMid, uCenter, yFloor, springY, archR, thicknessHalf) => {
    // Scalloped horseshoe center raised above spring line so opening pinches subtly
    const archCY = springY + Math.round(archR * 0.35);
    const openHalfBase = Math.round(archR * 0.84);
    const yMax = archCY + Math.round(archR * 1.15) + 1;

    for (let y = yFloor; y <= yMax; y += 1) {
      for (let u = uCenter - archR - 4; u <= uCenter + archR + 4; u += 1) {
        const du = u - uCenter;
        let inHole = false;
        let onRing = false;

        if (y <= springY) {
          if (Math.abs(du) < openHalfBase) inHole = true;
          else if (Math.abs(du) <= openHalfBase + 2) onRing = true;
        } else {
          const dy = y - archCY;
          const r = Math.hypot(du, dy);
          // Delicate scalloped multifoil lobe modulation along inner intrados
          const ang = Math.atan2(dy, du);
          const scallop = dy > -archR * 0.35 ? Math.cos(ang * 7) * 0.85 : 0;
          const effR = archR + scallop;
          if (r < effR) inHole = true;
          else if (r <= archR + 2.8) onRing = true;
        }

        for (let d = -thicknessHalf; d <= thicknessHalf; d += 1) {
          const px = axis === 'x' ? wallMid + d : u;
          const pz = axis === 'z' ? wallMid + d : u;
          if (inHole) {
            g.clear(px, y, pz);
          } else if (onRing && (Math.abs(d) >= thicknessHalf - 1)) {
            const angIdx = Math.floor((Math.atan2(y - archCY, du) + Math.PI) * 5.2);
            const isAlt = (y <= springY ? Math.floor(y / 3) : angIdx) & 1;
            g.set(
              px,
              y,
              pz,
              isAlt ? turquoiseGlazeColor(px, y, pz, 'cobalt') : oasisFloorXZ(px, y, pz),
              isAlt ? 'glaze' : 'ashlar'
            );
          }
        }
      }
    }

    // Carved sandstone piers + lotus capitals flanking arch spring line
    for (const sgn of [-1, 1]) {
      const pu = uCenter + sgn * (openHalfBase + 1);
      for (let y = yFloor; y <= springY + 1; y += 1) {
        const cap = y >= springY - 1;
        for (let d = -thicknessHalf - (cap ? 1 : 0); d <= thicknessHalf + (cap ? 1 : 0); d += 1) {
          const px = axis === 'x' ? wallMid + d : pu;
          const pz = axis === 'z' ? wallMid + d : pu;
          g.set(px, y, pz, cap ? gildedBrassColor(px, y, pz) : ochreWallXY(px, y, pz), cap ? 'brass' : 'ashlar');
        }
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Oasis Courtyard Terrace Platform (y = 0..12, deck top = 0.65m)
  // ---------------------------------------------------------------------------
  const deckY = 12; // top face at (12 + 1) * 0.05 = 0.65m
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx + dz > 108) continue;

      const onTerrace = dx <= 58 && dz <= 46;
      if (onTerrace) {
        const isEdge = dx >= 56 || dz >= 44;
        const isBorderTile = (dx === 52 || dz === 40) && !isEdge;
        for (let y = 0; y <= deckY; y += 1) {
          if (y <= 5) {
            g.set(x, y, z, canyonStone(x, y, z), 'stone');
          } else if (y === deckY && isBorderTile) {
            g.set(x, y, z, turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
          } else if (y === deckY) {
            g.set(x, y, z, oasisFloorXZ(x, y, z), 'ashlar');
          } else if (isEdge) {
            g.set(x, y, z, ochreWallXY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, canyonStone(x, y, z), 'stone');
          }
        }
      } else {
        g.set(x, 0, z, canyonStone(x, 0, z), 'stone');
        g.set(x, 1, z, canyonSandColor(x, 1, z, 17), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonStone, 'stone');

  // Broad ceremonial front (+Z) entry steps (36 vox = 1.80m clear!)
  for (let step = 0; step < 3; step += 1) {
    const sy = 3 + step * 3;
    const sz = 109 - step * 3;
    g.box(cx - 18, 0, sz - 3, cx + 18, sy, sz, oasisFloorXZ, 'ashlar');
    g.box(cx - 21, 0, sz - 3, cx - 19, sy + 2, sz, terracotta, 'tile');
    g.box(cx + 19, 0, sz - 3, cx + 21, sy + 2, sz, terracotta, 'tile');
  }
  // Low cheek-wall turquoise finials flanking front entry
  for (const sgn of [-1, 1]) {
    g.box(cx + sgn * 20 - 1, 13, 101, cx + sgn * 20 + 1, 15, 104, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  }

  // Side (-X/+X) secondary steps down to desert floor
  for (const sgn of [-1, 1]) {
    const bx = cx + sgn * 60;
    for (let step = 0; step < 2; step += 1) {
      g.box(bx - 2 + (sgn < 0 ? step * 2 : -step * 2), 0, cz - 8, bx + 2 + (sgn < 0 ? step * 2 : -step * 2), 4 + step * 4, cz + 8, oasisFloorXZ, 'ashlar');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Recessed DRY Turquoise-Glazed Stone Cistern Basin (ZERO static water!)
  //    Inner cavity: x = 47..89, z = 44..79, floor top = y = 4 (0.25m), rim = y = 12 (0.65m)
  // ---------------------------------------------------------------------------
  const bx0 = 47;
  const bx1 = 89;
  const bz0 = 44;
  const bz1 = 79;
  const basinFloorY = 4; // top surface at (4 + 1) * 0.05 = 0.25m!

  // Carve completely empty DRY cavity from y = 5..12
  g.clearBox(bx0, basinFloorY + 1, bz0, bx1, deckY, bz1);

  // Turquoise & cobalt glazed geometric mosaic floor (y = 4)
  for (let z = bz0; z <= bz1; z += 1) {
    for (let x = bx0; x <= bx1; x += 1) {
      const dx = x - cx;
      const dz = z - 61.5;
      const diamond = Math.abs(dx) + Math.abs(dz);
      const isStar = (diamond >= 8 && diamond <= 10) || (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && diamond <= 14) || diamond <= 4;
      const isBorder = x <= bx0 + 2 || x >= bx1 - 2 || z <= bz0 + 2 || z >= bz1 - 2;
      let col = turquoiseGlazeColor(x, basinFloorY, z, 'wave');
      if (isStar) col = gildedBrassColor(x, basinFloorY, z);
      else if (isBorder) col = turquoiseGlazeColor(x, basinFloorY, z, 'cobalt');
      else col = turquoiseGlazeColor(x, basinFloorY, z, 'mosaic');
      g.set(x, basinFloorY, z, col, isStar ? 'brass' : 'glaze');
    }
  }

  // Glazed inner basin walls (y = 5..11) + carved sandstone stepped rim coping (y = 12..13)
  for (let y = basinFloorY + 1; y <= deckY; y += 1) {
    const isBand = y === 8 || y === 11;
    for (let x = bx0 - 2; x <= bx1 + 2; x += 1) {
      for (const zWall of [bz0 - 1, bz1 + 1]) {
        g.set(x, y, zWall, isBand ? turquoiseGlazeColor(x, y, zWall, 'cobalt') : turquoiseGlazeColor(x, y, zWall, 'wave'), 'glaze');
      }
    }
    for (let z = bz0 - 1; z <= bz1 + 1; z += 1) {
      for (const xWall of [bx0 - 1, bx1 + 1]) {
        g.set(xWall, y, z, isBand ? turquoiseGlazeColor(xWall, y, z, 'cobalt') : turquoiseGlazeColor(xWall, y, z, 'wave'), 'glaze');
      }
    }
  }
  // Low chamfered rim coping around cistern perimeter (open gaps on front corners for steps)
  for (let x = bx0 - 3; x <= bx1 + 3; x += 1) {
    g.box(x, deckY, bz0 - 3, x, deckY + 1, bz0 - 1, (xx, yy, zz) => (xx % 4 === 0 ? turquoiseGlazeColor(xx, yy, zz, 'cobalt') : oasisFloorXZ(xx, yy, zz)), x % 4 === 0 ? 'glaze' : 'ashlar');
    g.box(x, deckY, bz1 + 1, x, deckY + 1, bz1 + 3, (xx, yy, zz) => (xx % 4 === 0 ? turquoiseGlazeColor(xx, yy, zz, 'cobalt') : oasisFloorXZ(xx, yy, zz)), x % 4 === 0 ? 'glaze' : 'ashlar');
  }
  for (let z = bz0 - 3; z <= bz1 + 3; z += 1) {
    g.box(bx0 - 3, deckY, z, bx0 - 1, deckY + 1, z, oasisFloorXZ, 'ashlar');
    g.box(bx1 + 1, deckY, z, bx1 + 3, deckY + 1, z, oasisFloorXZ, 'ashlar');
  }

  // Miniature descending glazed steps inside front corners of the dry basin
  for (const sgn of [-1, 1]) {
    const sx0 = sgn < 0 ? bx0 : bx1 - 7;
    const sx1 = sgn < 0 ? bx0 + 7 : bx1;
    g.box(sx0, basinFloorY + 1, bz1 - 3, sx1, basinFloorY + 4, bz1, oasisFloorXZ, 'ashlar');
    g.box(sx0, basinFloorY + 5, bz1 - 1, sx1, basinFloorY + 7, bz1, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 3. Rear Arched Pavilion & Flanking Horseshoe-Arch Colonnade (y = 13..63)
  // ---------------------------------------------------------------------------
  const wallTopY = 58;

  // Rear gallery main wall (z = 16..20, x = 14..122) + inner arcade facade (z = 36..40)
  g.box(14, deckY + 1, 16, 122, wallTopY, 20, ochreWallXY, 'ashlar');
  g.box(14, deckY + 1, 35, 122, wallTopY, 39, ochreWallXY, 'ashlar');
  // Enclose left (-X) & right (+X) side end walls of the rear gallery with arched windows
  g.box(14, deckY + 1, 16, 17, wallTopY, 39, ochreWallZY, 'ashlar');
  g.box(119, deckY + 1, 16, 122, wallTopY, 39, ochreWallZY, 'ashlar');
  carveHorseshoeArch('x', 15, 28, deckY + 1, 31, 6, 2);
  carveHorseshoeArch('x', 120, 28, deckY + 1, 31, 6, 2);
  // Sculpted Moorish recessed blind arches along rear (-Z) exterior wall
  for (const rx of [24, 46, 68, 90, 112]) {
    g.box(rx - 8, 19, 16, rx + 8, 49, 17, terracotta, 'tile');
    g.box(rx - 6, 22, 16, rx + 6, 46, 17, warmPlaster, 'plaster');
    for (let y = 24; y <= 44; y += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const isArch = y > 38 && dx * dx + (y - 38) * (y - 38) * 0.7 > 25;
        if (isArch) continue;
        g.set(rx + dx, y, 16, turquoiseGlazeColor(rx + dx, y, 16, 'cobalt'), 'glaze');
        if (Math.abs(dx) <= 1 && Math.abs(y - 34) <= 1) {
          g.set(rx + dx, y, 16, gildedBrassColor(rx + dx, y, 16), 'brass');
        }
      }
    }
    // Stepped stone sill under blind arch
    g.box(rx - 8, 18, 15, rx + 8, 19, 17, oasisFloorXZ, 'ashlar');
  }
  // Roof deck covering rear gallery (z = 14..41, y = 58..61)
  g.box(13, wallTopY, 14, 123, wallTopY + 3, 41, oasisFloorXZ, 'ashlar');
  // Projecting dark cedar roof beam vigas along rear gallery overhang
  for (let vx = 18; vx <= 118; vx += 8) {
    g.box(vx, wallTopY - 1, 12, vx + 2, wallTopY + 1, 43, darkCedar, 'timber');
  }

  // Carve 3 monumental scalloped horseshoe arches across rear arcade facade (z = 35..39)
  carveHorseshoeArch('z', 37, cx, deckY + 1, 32, 12, 2);
  carveHorseshoeArch('z', 37, cx - 32, deckY + 1, 31, 9, 2);
  carveHorseshoeArch('z', 37, cx + 32, deckY + 1, 31, 9, 2);

  // Decorative cobalt ceramic spandrel stars above rear arches
  for (const ax of [cx - 17, cx + 17, cx - 47, cx + 47]) {
    g.box(ax - 2, 48, 39, ax + 2, 52, 40, (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
    g.box(ax - 1, 49, 40, ax + 1, 51, 40, gildedBrassColor, 'brass');
  }
  // Continuous turquoise & terracotta geometric frieze ribbon under rear eaves
  g.box(14, 54, 15, 122, 56, 40, (x, y, z) => (y === 55 ? turquoiseGlazeColor(x, y, z, 'wave') : terracotta(x, y, z)), 'glaze');
  g.box(14, 53, 15, 122, 53, 40, terracotta, 'tile');
  g.box(14, 57, 15, 122, 57, 40, terracotta, 'tile');

  // Re-ensure central dry basin area is clear of frieze wrap
  g.clearBox(16, 13, 21, 120, 57, 34);

  // Sculpted Bronze Dry Water-Spout projecting from rear central pier over dry basin!
  g.box(cx - 5, 13, 38, cx + 5, 29, 42, ochreWallXY, 'ashlar');
  g.box(cx - 4, 17, 41, cx + 4, 25, 43, (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
  g.ellipsoid(cx, 21, 43, 3.0, 3.0, 1.8, agedBronzeColor, 'brass');
  // Hollow dry spout channel arching cleanly outward over dry basin edge (ZERO water!)
  drawLine6(g, cx, 21, 43, cx, 19, 49, agedBronzeColor, 'brass', 1.15);
  g.box(cx - 1, 19, 47, cx + 1, 21, 50, agedBronzeColor, 'brass');
  g.clear(cx, 20, 50);
  g.clear(cx, 20, 49);

  // Flanking Left (-X) & Right (+X) Shaded Horseshoe-Arch Wing Loggias (z = 39..80)
  for (const sgn of [-1, 1]) {
    const outerX = sgn < 0 ? 14 : 118;
    const innerX = sgn < 0 ? 29 : 103;
    g.box(outerX, deckY + 1, 39, outerX + 3, 52, 80, ochreWallZY, 'ashlar');
    g.box(innerX, deckY + 1, 39, innerX + 3, 52, 80, ochreWallZY, 'ashlar');
    // Wing roof slab & cedar vigas
    g.box(Math.min(outerX, innerX) - 1, 52, 38, Math.max(outerX, innerX) + 4, 55, 82, oasisFloorXZ, 'ashlar');
    for (let vz = 44; vz <= 76; vz += 8) {
      g.box(Math.min(outerX, innerX) - 2, 51, vz, Math.max(outerX, innerX) + 5, 53, vz + 2, darkCedar, 'timber');
    }
    // Front terminal end arch framing each wing loggia
    g.box(Math.min(outerX, innerX), deckY + 1, 77, Math.max(outerX, innerX) + 3, 52, 80, ochreWallXY, 'ashlar');
    carveHorseshoeArch('z', 78, Math.round((outerX + innerX) * 0.5) + 1, deckY + 1, 29, 6, 2);

    // Dual scalloped horseshoe arches facing inward toward dry cistern
    carveHorseshoeArch('x', innerX + 1, 51, deckY + 1, 29, 7, 2);
    carveHorseshoeArch('x', innerX + 1, 69, deckY + 1, 29, 7, 2);
    // Exterior arches on outer flank walls so side views stay airy & detailed
    carveHorseshoeArch('x', outerX + 1, 51, deckY + 1, 29, 7, 2);
    carveHorseshoeArch('x', outerX + 1, 69, deckY + 1, 29, 7, 2);

    // Turquoise frieze & stepped merlons on wing parapets
    g.box(Math.min(outerX, innerX), 49, 39, Math.max(outerX, innerX) + 3, 51, 80, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
    // Re-clear interior gallery walkways after frieze stamp
    g.clearBox(Math.min(outerX, innerX) + 4, deckY + 1, 40, Math.max(outerX, innerX) - 1, 51, 76);

    for (let mz = 42; mz <= 78; mz += 9) {
      g.box(outerX, 56, mz - 2, outerX + 2, 58, mz + 2, terracotta, 'tile');
      g.box(outerX, 59, mz - 1, outerX + 2, 60, mz + 1, (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
    }

    // Hanging pierced brass lanterns under side arch crowns
    for (const lz of [51, 69]) {
      drawLine6(g, innerX + 1, 41, lz, innerX + 1, 35, lz, agedBronzeColor, 'brass', 0.8);
      g.box(innerX, 31, lz - 1, innerX + 2, 35, lz + 1, agedBronzeColor, 'brass');
      g.set(innerX + 1, 33, lz - 1, lanternGlow, 'emissive_rune');
      g.set(innerX + 1, 33, lz + 1, lanternGlow, 'emissive_rune');
      g.set(innerX, 33, lz, lanternGlow, 'emissive_rune');
      g.set(innerX + 2, 33, lz, lanternGlow, 'emissive_rune');
    }
  }

  // Hanging brass lantern inside central rear horseshoe arch
  drawLine6(g, cx, 49, 37, cx, 41, 37, agedBronzeColor, 'brass', 0.85);
  g.box(cx - 2, 35, 35, cx + 2, 41, 39, agedBronzeColor, 'brass');
  g.box(cx - 1, 36, 34, cx + 1, 40, 40, lanternGlow, 'emissive_rune');
  g.box(cx - 3, 36, 36, cx + 3, 40, 38, lanternGlow, 'emissive_rune');

  // Stepped turquoise-and-terracotta merlons along rear gallery parapet
  for (let mx = 18; mx <= 118; mx += 8) {
    if (Math.abs(mx - cx) <= 18) continue;
    g.box(mx - 2, wallTopY + 4, 15, mx + 2, wallTopY + 6, 17, terracotta, 'tile');
    g.box(mx - 1, wallTopY + 7, 15, mx + 1, wallTopY + 8, 17, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
    g.box(mx - 2, wallTopY + 4, 38, mx + 2, wallTopY + 6, 40, terracotta, 'tile');
    g.box(mx - 1, wallTopY + 7, 38, mx + 1, wallTopY + 8, 40, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 4. Fluted Cobalt & Turquoise Desert Dome Crown (y = 61..99 -> EXACT 5.00m!)
  // ---------------------------------------------------------------------------
  const domeCZ = 27;
  // Octagonal drum collar supporting dome
  for (let y = 61; y <= 69; y += 1) {
    const r = y === 69 ? 17 : 16;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (oct > r || oct < r - 3) continue;
        const isGlaze = y >= 65 && y <= 67;
        g.set(cx + dx, y, domeCZ + dz, isGlaze ? turquoiseGlazeColor(cx + dx, y, domeCZ + dz, 'cobalt') : ochreWallXY(cx + dx, y, domeCZ + dz), isGlaze ? 'glaze' : 'ashlar');
      }
    }
  }
  // Bulbous fluted oasis dome (cobalt + turquoise vertical ribs)
  for (let y = 69; y <= 92; y += 1) {
    const t = (y - 69) / 23;
    const bulge = t < 0.35
      ? 1.0 + Math.sin((t / 0.35) * Math.PI * 0.5) * 0.08
      : Math.cos(((t - 0.35) / 0.65) * Math.PI * 0.5);
    const rad = Math.max(1.5, bulge * 16.5);
    const rCeil = Math.ceil(rad);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad || (y < 88 && d < rad - 2.6)) continue;
        const ang = Math.atan2(dz, dx);
        const rib = Math.abs(Math.sin(ang * 8)) > 0.85;
        g.set(
          cx + dx,
          y,
          domeCZ + dz,
          rib ? turquoiseGlazeColor(cx + dx, y, domeCZ + dz, 'wave') : turquoiseGlazeColor(cx + dx, y, domeCZ + dz, 'cobalt'),
          'glaze'
        );
      }
    }
  }
  // Gilded bronze spire & crescent-orb finial reaching EXACT y = 99 (100 vox = 5.00m!)
  g.box(cx - 2, 92, domeCZ - 2, cx + 2, 94, domeCZ + 2, gildedBrassColor, 'brass');
  drawLine6(g, cx, 94, domeCZ, cx, 98, domeCZ, gildedBrassColor, 'brass', 0.95);
  g.ellipsoid(cx, 96, domeCZ, 2.2, 1.8, 2.2, gildedBrassColor, 'brass');
  g.box(cx - 1, 98, domeCZ - 1, cx + 1, 99, domeCZ + 1, gildedBrassColor, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Framing Carved Date-Palm Frond Trunks & Dry Glazed Clay Amphorae
  // ---------------------------------------------------------------------------
  // Front-corner raised oasis planter beds + sculptural date palms arching inward
  for (const [px, pz, leanX, leanZ, h, seed] of [
    [25, 92, 11, -6, 60, 19],
    [111, 92, -11, -6, 58, 29],
  ]) {
    g.box(px - 6, deckY + 1, pz - 6, px + 6, deckY + 4, pz + 6, terracotta, 'tile');
    g.box(px - 5, deckY + 3, pz - 5, px + 5, deckY + 4, pz + 5, canyonSandColor, 'sand');
    drawDatePalm(g, px, pz, deckY + 4, h, leanX, leanZ, seed);
  }

  // Dry glazed clay amphora clusters beside steps & shaded colonnade
  drawAmphora(g, 37, 86, deckY + 1, 14, { maxR: 4.1, bodyMat: 'glaze', bodyColor: (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), bandColor: 0xc98d3c, bandMat: 'tile' });
  drawAmphora(g, 43, 91, deckY + 1, 10, { maxR: 3.1, bodyMat: 'tile', bodyColor: terracotta, bandColor: 0x38b3ad, bandMat: 'glaze' });
  drawAmphora(g, 99, 86, deckY + 1, 14, { maxR: 4.2, bodyMat: 'glaze', bodyColor: (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), bandColor: 0xa64a2e, bandMat: 'tile' });
  drawAmphora(g, 93, 91, deckY + 1, 11, { maxR: 3.3, bodyMat: 'glaze', bodyColor: (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), bandColor: 0xd4a455, bandMat: 'brass' });
  drawAmphora(g, 22, 60, deckY + 1, 13, { maxR: 3.8, bodyMat: 'tile', bodyColor: terracotta, bandColor: 0x228e96, bandMat: 'glaze' });
  drawAmphora(g, 113, 60, deckY + 1, 13, { maxR: 3.8, bodyMat: 'glaze', bodyColor: (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), bandColor: 0xb05432, bandMat: 'tile' });

  // Drifted golden canyon sandbanks strictly inside [xMin..xMax, zMin..zMax]
  const sandBounds = { xMin, xMax, zMin, zMax };
  drawSandDrift(g, 18, 99, 15, 13, 7, 0, 0.7, -0.7, 43, sandBounds);
  drawSandDrift(g, 118, 100, 15, 13, 6, 0, -0.7, -0.7, 53, sandBounds);
  drawSandDrift(g, 18, 17, 15, 14, 7, 0, 0.8, 0.6, 61, sandBounds);
  drawSandDrift(g, 118, 16, 15, 14, 8, 0, -0.8, 0.6, 71, sandBounds);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_stair`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 2.0,
      maxZ: 2.6,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_courtyard_terrace`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.6,
      maxZ: 1.9,
      topY: 0.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_cistern_floor`,
      minX: -1.05,
      maxX: 1.05,
      minZ: -0.7,
      maxZ: 1.05,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_arcade`,
      minX: -2.5,
      maxX: 2.5,
      minZ: -2.0,
      maxZ: -1.1,
      topY: 0.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_pavilion_roof`,
      minX: -2.5,
      maxX: 2.5,
      minZ: -2.0,
      maxZ: -0.9,
      topY: 3.1,
      bottomY: 2.9,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishDesertHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    fluidContainers,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '绿洲拱廊蓄水露台庭院',
  nameEn: 'Oasis Arched Cistern Terrace',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
