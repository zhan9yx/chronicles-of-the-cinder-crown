/**
 * @file src/content/packs/buildings_civic/border_watchtowers_and_outposts/bdr_morningstar_royal_road_tollhouse.js
 * Morningstar Royal Road Tollhouse (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 5.80m H x 4.60m D -> 136 x 116 x 92 vox):
 * - Dressed cream-limestone royal highway carriage lane with twin subtle wheel ruts
 *   and grass/wildflower shoulder tufts (zero static water)
 * - Vaulted cream-limestone arch spanning an honest 1.80m W x 2.70m H unobstructed road passage
 * - Flanking 2-storey cream-limestone & lime-plaster half-timbered royal tollhouse tower
 *   with sentry booth counter window facing the lane, stone chimney, & front timber porch
 * - Steep terracotta barrel-tile gable roof with exposed oak rafters, ridge tiles & gilded finial
 * - Raised crimson-and-cream striped counterweighted toll-boom pole pivoted on west pier
 * - Gilded sunburst royal crest on both approach (+Z) and departure (-Z) arch faces
 * - Hanging Morningstar navy-blue/gold banner & glowing amber road lanterns (`emissive_rune`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  drawLine6,
  finishBorderHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './border_helpers.js';

export const entryId = 'bdr_morningstar_royal_road_tollhouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear carriage lane!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

// Passage runs straight through Z across x in [38..73] (cx = 72 -> offsets -34..+1 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -34,
  xMaxOff: 1,
  minClearHeightVox: 44, // y = 3..46 (2.20m rectangular headroom, soaring to 3.15m at arch crown!)
  zMinOff: -44,
  zMaxOff: 44,
});

function buildGrid() {
  const dimX = 144;
  const dimY = 124;
  const dimZ = 100;
  const cx = 72;
  const cz = 50;

  // Even-aligned bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..139] = 136 vox = 6.80m, y: [0..115] = 116 vox = 5.80m, z: [4..95] = 92 vox = 4.60m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 95;
  const yMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Royal cream-limestone ashlar painters (orthogonal xy / zy / xz)
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd9cdb2,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x9b8d74,
    variation: 0.065,
    seed: 101,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd1c4a8,
    plane: 'zy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x93866e,
    variation: 0.065,
    seed: 103,
  });
  const roadCobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2b69c,
    plane: 'xz',
    blockW: 7,
    blockD: 9,
    mortarHex: 0x7b7160,
    variation: 0.075,
    seed: 107,
  });
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9d9484,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x625b50,
    variation: 0.08,
    seed: 113,
  });
  const quoinCol = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 127);
    return n > 0.65 ? 0xe6dcc4 : n > 0.3 ? 0xd9ccb0 : 0xc6b696;
  };
  const creamPlaster = paint('plaster', 0xe8dec6, { plane: 'xy', variance: 0.045 });
  const creamPlasterZY = paint('plaster', 0xe3d8be, { plane: 'zy', variance: 0.045 });
  const warmOak = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.075 });
  const floorOak = paint('timber', 0x6e4d30, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 });
  const terracottaRoof = (x, y, z) => {
    const ridgeWave = Math.sin(z * 1.15) * 0.5 + 0.5;
    const course = Math.floor(y / 3) + Math.floor(x / 3);
    const n = hash2(z >> 1, course, 131);
    const base = lerpColorHex(0xa8482c, 0xd46a42, ridgeWave * 0.55 + n * 0.45);
    return (x + y) % 5 === 0 ? shadeColorHex(base, 0.86) : base;
  };
  const terracottaRidge = (x, y, z) => lerpColorHex(0xb85232, 0xe07e52, hash2(x >> 1, z >> 1, 137));
  const darkIron = paint('metal', 0x2c323b, { variance: 0.07 });
  const royalGold = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.3 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0xb48324, 0xf0ca54, s * 0.7 + 0.25);
  };
  const royalBlue = (x, y, z) => {
    const w = Math.sin(y * 0.24 + x * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0x1f3a6e, 0x355c9e, w * 0.65 + 0.2);
  };
  const tollCrimson = (x, y, z) => {
    const w = Math.sin(x * 0.25 + y * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x9a2626, 0xc93b32, w * 0.6 + 0.25);
  };
  const tollCream = () => 0xe6dcc4;
  const windowGlass = (x, y, z) => {
    const sheen = Math.sin(x * 0.3 + y * 0.35 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x88b4cc, 0xd0e8f4, sheen * 0.6 + 0.2);
  };
  const meadowGrass = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 149);
    if (n > 0.86) return 0xe8c448; // golden wildflower fleck
    if (n > 0.78) return 0xdfebf0; // daisy fleck
    return lerpColorHex(0x467432, 0x72a246, hash2(x, z, 151));
  };
  const amberLantern = (x, y, z) => {
    const p = Math.sin(x * 0.45 + y * 0.4 + z * 0.42) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0aa : p > 0.28 ? 0xffb336 : 0xe0761c;
  };

  // Carriageway spans x: [38..73] (36 vox = 1.80m clear)
  const laneX0 = 38;
  const laneX1 = 73;
  const laneCX = 55.5;
  const gateZ0 = cz - 24; // 26
  const gateZ1 = cz + 24; // 74

  // ---------------------------------------------------------------------------
  // 1. Royal Highway Apron, Cobblestone Carriage Lane & Meadow Verge (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inLane = x >= laneX0 && x <= laneX1;
      const inPlaza = z >= gateZ0 - 12 && z <= gateZ1 + 12 && x >= 14 && x <= 130;
      const onVerge = !inLane && (x < 16 || x > 128 || z < 16 || z > 84);

      if (inLane) {
        g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
        g.set(x, 1, z, plinthStone(x, 1, z), 'stone');
        const wheelRut = Math.abs(Math.abs(x - laneCX) - 9.5) <= 1.8;
        g.set(x, 2, z, wheelRut ? shadeColorHex(roadCobbleXZ(x, 2, z), 0.85) : roadCobbleXZ(x, 2, z), 'ashlar');
      } else if (inPlaza) {
        g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
        g.set(x, 1, z, plinthStone(x, 1, z), 'stone');
        g.set(x, 2, z, roadCobbleXZ(x, 2, z), 'ashlar');
      } else if (onVerge) {
        g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
        g.set(x, 1, z, meadowGrass(x, 1, z), 'foliage');
        if (hash2(x >> 1, z >> 1, 157) > 0.58) {
          g.set(x, 2, z, meadowGrass(x, 2, z), 'foliage');
        }
      } else {
        g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
        g.set(x, 1, z, roadCobbleXZ(x, 1, z), 'ashlar');
        g.set(x, 2, z, roadCobbleXZ(x, 2, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthStone, 'stone');

  // Wildflower meadow corner bush clusters outside the road corridor
  for (const [bx, bz, rx, ry, rz] of [
    [13, 14, 5, 3, 4], [13, 84, 4, 3, 4], [131, 14, 5, 3, 5], [131, 86, 4, 3, 4],
  ]) {
    g.ellipsoid(bx, 2, bz, rx, ry, rz, meadowGrass, 'foliage');
  }

  // Dressed limestone wheel-guard bollards flanking lane curbs outside the 36-vox span
  for (const bx of [laneX0 - 3, laneX1 + 3]) {
    for (const bz of [gateZ0 - 4, gateZ1 + 4]) {
      g.box(bx - 2, 2, bz - 2, bx + 2, 8, bz + 2, plinthStone, 'stone');
      g.box(bx - 2, 9, bz - 2, bx + 2, 11, bz + 2, quoinCol, 'ashlar');
      g.set(bx, 12, bz, royalGold(bx, 12, bz), 'brass');
    }
  }
  // Low stone curb edging running along passage jambs
  g.box(laneX0 - 4, 2, gateZ0 - 1, laneX0 - 1, 4, gateZ1 + 1, quoinCol, 'ashlar');
  g.box(laneX1 + 1, 2, gateZ0 - 1, laneX1 + 4, 4, gateZ1 + 1, quoinCol, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Western Limestone Arch Buttress Pier (x: 16..37, z: 26..74)
  // ---------------------------------------------------------------------------
  const pierTopY = 72;
  for (let y = 3; y <= pierTopY; y += 1) {
    const batter = y < 20 ? Math.round(((20 - y) / 17) * 3) : 0;
    const px0 = 16 - batter;
    const px1 = 37;
    const pz0 = gateZ0 - batter;
    const pz1 = gateZ1 + batter;
    for (let z = pz0; z <= pz1; z += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const isEdgeX = x === px0 || x === px1;
        const isEdgeZ = z === pz0 || z === pz1;
        const isCorner = (x < px0 + 4 || x > px1 - 4) && (z < pz0 + 4 || z > pz1 - 4);
        const isBelt = y === 20 || y === 21 || y === 42 || y === 43 || y >= 69;
        if (!isEdgeX && !isEdgeZ && y > 4 && y < 69) {
          if (x > px0 + 2 && x < px1 - 2 && z > pz0 + 2 && z < pz1 - 2) continue;
        }
        if (isBelt) {
          g.set(x, y, z, quoinCol(x, y, z), 'ashlar');
        } else if (isCorner && Math.floor(y / 6) % 2 === 0) {
          g.set(x, y, z, quoinCol(x, y, z), 'ashlar');
        } else if (y < 14) {
          g.set(x, y, z, plinthStone(x, y, z), 'stone');
        } else if (isEdgeX) {
          g.set(x, y, z, limestoneZY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, limestoneXY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Stepped west-side buttress finial cap & miniature terracotta hipped turret roof!
  g.box(14, pierTopY, gateZ0 - 2, 39, pierTopY + 2, gateZ1 + 2, quoinCol, 'ashlar');
  for (let i = 0; i <= 14; i += 1) {
    const y = pierTopY + 3 + i;
    const tx0 = 15 + Math.floor(i * 0.75);
    const tx1 = 38 - Math.floor(i * 0.75);
    const tz0 = gateZ0 - 1 + Math.floor(i * 1.4);
    const tz1 = gateZ1 + 1 - Math.floor(i * 1.4);
    if (tx0 > tx1 || tz0 > tz1) break;
    g.box(tx0, y, tz0, tx1, y, tz1, i === 14 ? terracottaRidge : terracottaRoof, 'tile');
  }
  g.box(25, pierTopY + 18, cz - 2, 28, pierTopY + 23, cz + 1, royalGold, 'brass');
  g.box(26, pierTopY + 24, cz - 1, 27, pierTopY + 27, cz, royalGold, 'brass');

  // Recessed arched lantern niche on west pier outer flank
  g.clearBox(14, 30, cz - 4, 18, 46, cz + 4);
  g.box(17, 30, cz - 4, 18, 46, cz + 4, shadeColorHex(0xb8ab91, 0.6), 'stone');
  g.box(15, 29, cz - 5, 18, 30, cz + 5, quoinCol, 'ashlar');
  g.box(15, 46, cz - 5, 18, 47, cz + 5, quoinCol, 'ashlar');

  // ---------------------------------------------------------------------------
  // 3. Vaulted Cream-Limestone Royal Road Arch (spans x: 38..73 cleanly!)
  // ---------------------------------------------------------------------------
  const archSpringY = 46;
  const archHalfW = 18; // center 55.5 -> spans [38..73] = 36 vox = 1.80m clear!
  const archCrownY = 64; // 3.20m interior crown height
  const archTopY = 76;

  for (let y = archSpringY; y <= archTopY; y += 1) {
    for (let z = gateZ0; z <= gateZ1; z += 1) {
      for (let x = laneX0 - 2; x <= laneX1 + 2; x += 1) {
        const dx = x - laneCX;
        const dy = y - archSpringY;
        const r = Math.hypot(dx, dy);
        if (y < archCrownY && r < archHalfW) continue;
        const isVoussoir = (z <= gateZ0 + 2 || z >= gateZ1 - 2) && r >= archHalfW && r <= archHalfW + 4.5;
        const isFace = z === gateZ0 || z === gateZ1;
        if (isVoussoir) {
          const isKey = Math.abs(dx) <= 2.5 && dy >= archHalfW - 3;
          const col = isKey ? shadeColorHex(quoinCol(x, y, z), 1.1) : (Math.floor(Math.atan2(dy, dx) * 5) % 2 === 0 ? quoinCol(x, y, z) : limestoneXY(x, y, z));
          g.set(x, y, z, col, 'ashlar');
          if (z === gateZ0) g.set(x, y, gateZ0 - 1, col, 'ashlar');
          if (z === gateZ1) g.set(x, y, gateZ1 + 1, col, 'ashlar');
        } else if (isFace || y >= archTopY - 2) {
          g.set(x, y, z, y >= archTopY - 2 ? quoinCol(x, y, z) : limestoneXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, plinthStone(x, y, z), 'stone');
        }
      }
    }
  }
  // Ensure 100% unobstructed carriage passage (36 vox wide, y: 3..54 clean throughout!)
  g.clearBox(laneX0, 3, zMin, laneX1, archSpringY - 1, zMax);
  for (let y = archSpringY; y < archCrownY; y += 1) {
    const dy = y - archSpringY;
    const hw = Math.sqrt(Math.max(0, (archHalfW - 0.1) * (archHalfW - 0.1) - dy * dy));
    const cx0 = Math.max(laneX0, Math.ceil(laneCX - hw));
    const cx1 = Math.min(laneX1, Math.floor(laneCX + hw));
    if (cx0 <= cx1) {
      g.clearBox(cx0, y, gateZ0 - 2, cx1, y, gateZ1 + 2);
    }
  }

  // Archway parapet rail + low pitched terracotta bridge cover
  g.box(laneX0 - 2, archTopY, gateZ0 - 2, laneX1 + 2, archTopY + 3, gateZ0 + 1, quoinCol, 'ashlar');
  g.box(laneX0 - 2, archTopY, gateZ1 - 1, laneX1 + 2, archTopY + 3, gateZ1 + 2, quoinCol, 'ashlar');
  g.box(laneX0 - 2, archTopY + 4, gateZ0 - 2, laneX1 + 2, archTopY + 5, gateZ0 + 1, terracottaRidge, 'tile');
  g.box(laneX0 - 2, archTopY + 4, gateZ1 - 1, laneX1 + 2, archTopY + 5, gateZ1 + 2, terracottaRidge, 'tile');
  for (let z = gateZ0 + 4; z <= gateZ1 - 4; z += 1) {
    const d = Math.abs(z - cz);
    const ry = archTopY + Math.max(0, Math.round((20 - d) * 0.52));
    g.box(laneX0 - 2, ry - 1, z, laneX1 + 2, ry + 1, z, d < 2 ? terracottaRidge : terracottaRoof, 'tile');
  }

  // Sculpted Gilded Sunburst Royal Crest mounted on both +Z & -Z arch spandrels
  for (const dir of [-1, 1]) {
    const fz = dir > 0 ? gateZ1 + 2 : gateZ0 - 2;
    const sunY = archCrownY + 7;
    const sunX = 56;
    // Royal blue shield backing anchored flush into arch masonry
    g.box(sunX - 7, sunY - 6, fz - dir, sunX + 7, sunY + 6, fz, royalBlue, 'fabric');
    g.box(sunX - 5, sunY - 8, fz - dir, sunX + 5, sunY + 8, fz, royalGold, 'brass');
    g.ellipsoid(sunX, sunY, fz + dir * 0.5, 4.2, 4.2, 1.4, royalGold, 'brass');
    // 8 crisp radiant sunburst rays
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2;
      drawLine6(
        g,
        sunX + Math.cos(ang) * 3.5,
        sunY + Math.sin(ang) * 3.5,
        fz,
        sunX + Math.cos(ang) * 7.8,
        sunY + Math.sin(ang) * 7.8,
        fz,
        royalGold,
        'brass',
        0.75
      );
    }
    g.box(sunX - 1, sunY - 1, fz, sunX + 1, sunY + 1, fz + dir, amberLantern, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 4. Flanking 2-Storey Royal Tollhouse Tower & Sentry Booth (x: 74..126)
  // ---------------------------------------------------------------------------
  const thX0 = 74;
  const thX1 = 126;
  const thZ0 = gateZ0 - 2; // 24
  const thZ1 = gateZ1 + 2; // 76
  const floor1Top = 44;
  const plateY = 82;

  // Ground floor dressed cream-limestone walls (y = 3..44)
  for (let y = 3; y <= floor1Top; y += 1) {
    for (let z = thZ0; z <= thZ1; z += 1) {
      for (let x = thX0; x <= thX1; x += 1) {
        const isEdgeX = x === thX0 || x === thX1;
        const isEdgeZ = z === thZ0 || z === thZ1;
        const nearShell = x <= thX0 + 2 || x >= thX1 - 2 || z <= thZ0 + 2 || z >= thZ1 - 2;
        if (!nearShell && y > 4 && y < floor1Top - 1) continue;
        const isCorner = (x < thX0 + 4 || x > thX1 - 4) && (z < thZ0 + 4 || z > thZ1 - 4);
        if (y < 14) {
          g.set(x, y, z, plinthStone(x, y, z), 'stone');
        } else if (isCorner && Math.floor(y / 6) % 2 === 0) {
          g.set(x, y, z, quoinCol(x, y, z), 'ashlar');
        } else if (isEdgeX) {
          g.set(x, y, z, limestoneZY(x, y, z), 'ashlar');
        } else if (isEdgeZ) {
          g.set(x, y, z, limestoneXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, plinthStone(x, y, z), 'stone');
        }
      }
    }
  }
  // Solid ground floor interior slab
  g.box(thX0 + 2, 2, thZ0 + 2, thX1 - 2, 3, thZ1 - 2, floorOak, 'timber');
  // Carved belt course & overhanging oak corbels separating 1F & 2F
  g.box(thX0 - 1, floor1Top - 1, thZ0 - 2, thX1 + 2, floor1Top + 1, thZ1 + 2, quoinCol, 'ashlar');
  for (let x = thX0 + 2; x <= thX1 - 2; x += 8) {
    g.box(x, floor1Top - 4, thZ1 + 1, x + 2, floor1Top, thZ1 + 3, warmOak, 'timber');
    g.box(x, floor1Top - 4, thZ0 - 3, x + 2, floor1Top, thZ0 - 1, warmOak, 'timber');
  }
  for (let z = thZ0 + 2; z <= thZ1 - 2; z += 9) {
    g.box(thX1 + 1, floor1Top - 4, z, thX1 + 3, floor1Top, z + 2, warmOak, 'timber');
  }

  // Sentry Toll-Clerk Booth Window opening onto carriage lane (west wall of 1F, x = thX0)
  // Note: recessed cleanly INSIDE thX0 (never protruding into lane [38..73]!)
  g.clearBox(thX0, 20, cz - 8, thX0 + 4, 34, cz + 8);
  g.box(thX0 + 3, 20, cz - 8, thX0 + 4, 34, cz + 8, amberLantern, 'emissive_rune');
  g.box(thX0 + 1, 20, cz - 7, thX0 + 2, 34, cz + 7, windowGlass, 'glass');
  g.box(thX0, 19, cz - 9, thX0 + 2, 20, cz + 9, warmOak, 'timber'); // clerk sill counter
  g.box(thX0, 34, cz - 9, thX0 + 2, 36, cz + 9, warmOak, 'timber');
  g.box(thX0, 20, cz - 1, thX0 + 1, 34, cz, warmOak, 'timber'); // central mullion

  // Front (+Z) tollhouse arched doorway + timber porch canopy
  g.clearBox(94, 3, thZ1 - 4, 108, 28, thZ1 + 1);
  g.box(94, 3, thZ1 - 4, 108, 28, thZ1 - 3, shadeColorHex(0x4a321e, 0.8), 'timber');
  g.box(93, 28, thZ1 - 1, 109, 30, thZ1 + 2, quoinCol, 'ashlar');
  // Brass ring knockers on oak door
  g.box(104, 14, thZ1 - 2, 105, 16, thZ1 - 2, royalGold, 'brass');
  // Projecting front toll-clerk porch canopy & oak posts (within zMax = 95!)
  g.box(88, 3, thZ1 + 1, 114, 3, thZ1 + 11, roadCobbleXZ, 'ashlar');
  g.box(88, 3, thZ1 + 9, 90, 31, thZ1 + 11, warmOak, 'timber');
  g.box(112, 3, thZ1 + 9, 114, 31, thZ1 + 11, warmOak, 'timber');
  // Small toll ledger strongbox resting beside porch door
  g.box(90, 4, thZ1 + 2, 93, 9, thZ1 + 6, warmOak, 'timber');
  g.box(90, 7, thZ1 + 2, 93, 7, thZ1 + 6, darkIron, 'iron');
  g.set(91, 6, thZ1 + 6, royalGold(91, 6, thZ1 + 6), 'brass');
  for (let i = 0; i <= 5; i += 1) {
    const py = 31 + i;
    const pz = thZ1 + 11 - i * 2;
    g.box(86, py, pz - 2, 116, py + 1, pz + 1, i === 5 ? terracottaRidge : terracottaRoof, 'tile');
  }
  // Small toll ledger window on ground floor east side (+X)
  g.clearBox(thX1 - 3, 20, cz - 6, thX1 + 1, 34, cz + 6);
  g.box(thX1 - 3, 20, cz - 6, thX1 - 2, 34, cz + 6, amberLantern, 'emissive_rune');
  g.box(thX1 - 1, 20, cz - 5, thX1 - 1, 34, cz + 5, windowGlass, 'glass');
  g.box(thX1 - 1, 19, cz - 7, thX1 + 2, 20, cz + 7, quoinCol, 'ashlar');

  // Rear (-Z) realistic service door + lean-to firewood storage shed
  g.clearBox(94, 3, thZ0 - 1, 106, 26, thZ0 + 3);
  g.box(94, 3, thZ0 + 2, 106, 26, thZ0 + 3, warmOak, 'timber');
  g.box(93, 26, thZ0 - 2, 107, 28, thZ0 + 1, quoinCol, 'ashlar');
  // Firewood lean-to shed nestled against rear east wall
  g.box(112, 3, thZ0 - 9, 114, 22, thZ0 - 7, warmOak, 'timber');
  g.box(124, 3, thZ0 - 9, 126, 22, thZ0 - 7, warmOak, 'timber');
  for (let i = 0; i <= 4; i += 1) {
    g.box(110, 22 + i, thZ0 - 10 + i * 2, 127, 23 + i, thZ0 - 7 + i * 2, terracottaRoof, 'tile');
  }
  g.box(114, 3, thZ0 - 8, 124, 11, thZ0 - 2, floorOak, 'timber');

  // Upper Storey (2F, y = 45..82): Warm cream plaster panels + crisp dark-oak half-timbering!
  for (let y = floor1Top + 2; y <= plateY; y += 1) {
    for (let z = thZ0 - 1; z <= thZ1 + 1; z += 1) {
      for (let x = thX0; x <= thX1 + 1; x += 1) {
        const nearShell = x <= thX0 + 2 || x >= thX1 - 1 || z <= thZ0 + 1 || z >= thZ1 - 1;
        if (!nearShell && y < plateY - 1) continue;
        const onZFace = z === thZ0 - 1 || z === thZ1 + 1;
        const onXFace = x === thX0 || x === thX1 + 1;
        const onPostX = x <= thX0 + 2 || x >= thX1 - 1 || Math.abs(x - (thX0 + 17)) <= 1 || Math.abs(x - (thX0 + 35)) <= 1;
        const onPostZ = z <= thZ0 + 1 || z >= thZ1 - 1 || Math.abs(z - (cz - 12)) <= 1 || Math.abs(z - (cz + 12)) <= 1;
        const onFrameV = (onZFace && onPostX) || (onXFace && onPostZ);
        const onFrameH = (y <= floor1Top + 4 || y === 62 || y === 63 || y >= plateY - 2);
        if (onFrameV || onFrameH) {
          g.set(x, y, z, warmOak(x, y, z), 'timber');
        } else if (onXFace) {
          g.set(x, y, z, creamPlasterZY(x, y, z), 'plaster');
        } else {
          g.set(x, y, z, creamPlaster(x, y, z), 'plaster');
        }
      }
    }
  }
  // Diagonal oak braces on upper front & rear bays
  drawBeam6(g, thX0 + 2, 48, thZ1 + 1, thX0 + 14, 62, thZ1 + 1, warmOak, 'timber', 1, 1, 0);
  drawBeam6(g, thX1 - 1, 48, thZ1 + 1, thX1 - 13, 62, thZ1 + 1, warmOak, 'timber', 1, 1, 0);
  drawBeam6(g, thX0 + 2, 48, thZ0 - 1, thX0 + 14, 62, thZ0 - 1, warmOak, 'timber', 1, 1, 0);
  drawBeam6(g, thX1 - 1, 48, thZ0 - 1, thX1 - 13, 62, thZ0 - 1, warmOak, 'timber', 1, 1, 0);

  // Upper storey recessed glowing watch windows (front, rear, east)
  const addWindowZ = (wx, wy0, wy1, wz, dirZ) => {
    g.clearBox(wx - 6, wy0, wz - dirZ * 3, wx + 6, wy1, wz + dirZ);
    g.box(wx - 6, wy0, wz - dirZ * 3, wx + 6, wy1, wz - dirZ * 2, amberLantern, 'emissive_rune');
    g.box(wx - 5, wy0 + 1, wz - dirZ, wx + 5, wy1 - 1, wz - dirZ, windowGlass, 'glass');
    g.box(wx, wy0, wz, wx + 1, wy1, wz, warmOak, 'timber');
    g.box(wx - 6, Math.round((wy0 + wy1) * 0.5), wz, wx + 6, Math.round((wy0 + wy1) * 0.5), wz, warmOak, 'timber');
    g.box(wx - 7, wy0 - 1, wz - dirZ, wx + 7, wy0, wz + dirZ * 2, warmOak, 'timber');
    g.box(wx - 7, wy1, wz - dirZ, wx + 7, wy1 + 1, wz + dirZ, warmOak, 'timber');
  };
  addWindowZ(100, 56, 71, thZ1 + 1, 1);
  addWindowZ(100, 56, 71, thZ0 - 1, -1);

  // East window (+X)
  g.clearBox(thX1 - 3, 56, cz - 7, thX1 + 2, 71, cz + 7);
  g.box(thX1 - 3, 56, cz - 7, thX1 - 2, 71, cz + 7, amberLantern, 'emissive_rune');
  g.box(thX1 - 1, 57, cz - 6, thX1, 70, cz + 6, windowGlass, 'glass');
  g.box(thX1 + 1, 56, cz - 1, thX1 + 1, 71, cz, warmOak, 'timber');
  g.box(thX1, 55, cz - 8, thX1 + 3, 56, cz + 8, warmOak, 'timber');

  // ---------------------------------------------------------------------------
  // 5. Steep Terracotta Barrel-Tile Gable Roof, Chimney & Gilded Finial (y = 82..115)
  // ---------------------------------------------------------------------------
  const roofPeakY = 109;
  const roofRise = roofPeakY - plateY;
  const rZ0 = thZ0 - 6; // 18
  const rZ1 = thZ1 + 6; // 82
  const rX0 = thX0 - 4; // 70
  const rX1 = thX1 + 6; // 132

  for (let y = plateY; y <= roofPeakY; y += 1) {
    const t = (y - plateY) / roofRise;
    const hz = Math.max(0, Math.round((cz - rZ0) * (1 - t)));
    const zL = cz - hz;
    const zR = cz + hz;
    // Gable infill triangles on west & east ends
    if (hz > 2) {
      g.box(thX0, y, zL + 2, thX0 + 2, y, zR - 2, creamPlasterZY, 'plaster');
      g.box(thX1 - 1, y, zL + 2, thX1 + 1, y, zR - 2, creamPlasterZY, 'plaster');
    }
    // Overhanging terracotta tile slopes (3 vox thick for LOD1 solidity)
    for (let x = rX0; x <= rX1; x += 1) {
      g.box(x, y, zL, x, y, Math.min(zL + 2, zR), terracottaRoof, 'tile');
      g.box(x, y, Math.max(zR - 2, zL), x, y, zR, terracottaRoof, 'tile');
      if (y <= plateY + 4 && x % 7 === 0) {
        g.box(x, y - 2, zL - 1, x + 1, y - 1, zL + 1, warmOak, 'timber');
        g.box(x, y - 2, zR - 1, x + 1, y - 1, zR + 1, warmOak, 'timber');
      }
    }
    if (hz <= 2) {
      g.box(rX0, y, cz - 2, rX1, y + 2, cz + 2, terracottaRidge, 'tile');
    }
  }
  // Exposed timber bargeboards flanking both gable ends
  drawBeam6(g, rX1, plateY, rZ0, rX1, roofPeakY, cz, warmOak, 'timber', 1, 1, 1);
  drawBeam6(g, rX1, plateY, rZ1, rX1, roofPeakY, cz, warmOak, 'timber', 1, 1, 1);
  drawBeam6(g, rX0, plateY, rZ0, rX0, roofPeakY, cz, warmOak, 'timber', 1, 1, 1);
  drawBeam6(g, rX0, plateY, rZ1, rX0, roofPeakY, cz, warmOak, 'timber', 1, 1, 1);

  // Dressed limestone chimney rising cleanly through rear-east slope
  g.box(113, 82, 32, 122, 111, 41, limestoneXY, 'ashlar');
  g.box(112, 110, 31, 123, 112, 42, quoinCol, 'ashlar');
  g.clearBox(115, 108, 34, 120, 113, 39);
  g.box(114, 113, 33, 116, 114, 35, darkIron, 'iron');
  g.box(119, 113, 38, 121, 114, 40, darkIron, 'iron');

  // Gilded Morningstar sunburst peak finial hitting exact yMax = 115 (5.80m!)
  g.box(100, roofPeakY + 1, cz - 1, 102, roofPeakY + 3, cz + 1, darkIron, 'iron');
  g.box(99, roofPeakY + 3, cz - 2, 103, roofPeakY + 5, cz + 2, royalGold, 'brass');
  g.box(100, roofPeakY + 5, cz - 1, 102, yMax, cz + 1, royalGold, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Raised Striped Counterweighted Toll-Boom Pole (Clear Over Road!)
  // ---------------------------------------------------------------------------
  // Iron yoke trunnion mounted on west buttress front face (+Z), clear of sunburst & lantern!
  const pivotX = 30;
  const pivotY = 66;
  const pivotZ = gateZ1 + 5;
  // Supporting bracket anchored into west pier masonry
  g.box(pivotX - 3, 56, gateZ1, pivotX + 3, pivotY + 2, pivotZ + 2, darkIron, 'iron');
  g.box(pivotX - 4, pivotY - 2, pivotZ - 2, pivotX + 4, pivotY + 4, pivotZ + 3, darkIron, 'iron');
  g.box(pivotX - 1, pivotY, pivotZ + 3, pivotX + 1, pivotY + 2, pivotZ + 4, royalGold, 'brass');

  // Long diagonal crimson-and-cream striped toll-boom pole soaring cleanly above the sunburst crest!
  const bx0 = 17;
  const by0 = 56;
  const bx1 = 70;
  const by1 = 104;
  const boomSteps = 32;
  for (let i = 0; i <= boomSteps; i += 1) {
    const t = i / boomSteps;
    const tx = Math.round(bx0 + (bx1 - bx0) * t);
    const ty = Math.round(by0 + (by1 - by0) * t);
    const stripe = Math.floor(i / 4) % 2 === 0;
    g.box(tx - 1, ty - 1, pivotZ - 1, tx + 1, ty + 1, pivotZ + 1, stripe ? tollCrimson : tollCream, stripe ? 'fabric' : 'plaster');
    if (i < boomSteps) {
      const ntx = Math.round(bx0 + (bx1 - bx0) * ((i + 1) / boomSteps));
      const nty = Math.round(by0 + (by1 - by0) * ((i + 1) / boomSteps));
      drawBeam6(g, tx, ty, pivotZ, ntx, nty, pivotZ, stripe ? tollCrimson : tollCream, 'timber', 1, 1, 0);
    }
  }
  // Heavy iron-bound stone counterweight box attached to lower tail (clear of lantern!)
  g.box(13, 51, pivotZ - 3, 21, 59, pivotZ + 3, darkIron, 'iron');
  g.box(14, 52, pivotZ - 2, 20, 58, pivotZ + 2, plinthStone, 'stone');
  g.box(69, 103, pivotZ - 1, 71, 105, pivotZ + 1, royalGold, 'brass');

  // ---------------------------------------------------------------------------
  // 7. Royal Banner & Glowing Amber Road Lanterns (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Hanging Morningstar navy-blue & gold pennant on solid tollhouse front wall
  const bnX = 81;
  const bnZ = thZ1 + 3;
  g.box(bnX - 5, 68, thZ1 + 1, bnX + 5, 70, bnZ + 1, darkIron, 'iron');
  g.box(bnX - 6, 68, bnZ, bnX - 5, 70, bnZ + 2, royalGold, 'brass');
  g.box(bnX + 5, 68, bnZ, bnX + 6, 70, bnZ + 2, royalGold, 'brass');
  for (let y = 44; y <= 67; y += 1) {
    const t = (67 - y) / 23;
    const wave = Math.round(Math.sin(t * Math.PI * 1.4) * 1.0);
    const half = y < 50 ? Math.max(1, Math.round(4 * ((y - 43) / 7))) : 4;
    for (let dx = -half; dx <= half; dx += 1) {
      const isTrim = Math.abs(dx) === half || (y >= 64 && y <= 66) || (Math.abs(dx) <= 1 && y >= 54 && y <= 60);
      g.box(bnX + dx, y, bnZ + wave, bnX + dx, y, bnZ + wave + 1, isTrim ? royalGold : royalBlue, isTrim ? 'brass' : 'fabric');
    }
  }

  // Front approach forged-iron scroll lantern bracket projecting off west pier
  g.box(34, 48, gateZ1 + 1, 36, 50, gateZ1 + 9, darkIron, 'iron');
  drawHangingLantern(g, 35, 41, gateZ1 + 8, 48, {
    frameFn: darkIron,
    capFn: royalGold,
    glowFn: amberLantern,
    halfW: 2,
    halfH: 3,
  });
  // Secondary road lantern flanking east porch corner
  g.box(116, 42, thZ1 + 1, 118, 44, thZ1 + 8, darkIron, 'iron');
  drawHangingLantern(g, 117, 35, thZ1 + 7, 42, {
    frameFn: darkIron,
    capFn: royalGold,
    glowFn: amberLantern,
    halfW: 2,
    halfH: 3,
  });
  // Rear departure lantern on west pier
  g.box(34, 48, gateZ0 - 9, 36, 50, gateZ0 - 1, darkIron, 'iron');
  drawHangingLantern(g, 35, 41, gateZ0 - 8, 48, {
    frameFn: darkIron,
    capFn: royalGold,
    glowFn: amberLantern,
    halfW: 2,
    halfH: 3,
  });

  // Final safety carve guaranteeing exact honest 1.80m x 2.20m rectangular passage (3.15m crown)
  g.clearBox(laneX0, 3, zMin, laneX1, archSpringY, zMax);
  for (let y = archSpringY + 1; y < archCrownY; y += 1) {
    const dy = y - archSpringY;
    const hw = Math.sqrt(Math.max(0, (archHalfW - 0.1) * (archHalfW - 0.1) - dy * dy));
    const cx0 = Math.max(laneX0, Math.ceil(laneCX - hw));
    const cx1 = Math.min(laneX1, Math.floor(laneCX + hw));
    if (cx0 <= cx1) {
      g.clearBox(cx0, y, gateZ0 - 2, cx1, y, gateZ1 + 2);
    }
  }
  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_royal_road_lane`,
      minX: -1.7,
      maxX: 0.1,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tollhouse_porch`,
      minX: 0.8,
      maxX: 2.1,
      minZ: 1.25,
      maxZ: 1.85,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_verge_apron`,
      minX: -2.8,
      maxX: -1.8,
      minZ: -2.0,
      maxZ: 2.0,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBorderHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.12,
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
  name: '晨星王国御道关税收驿',
  nameEn: 'Morningstar Royal Road Tollhouse',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
