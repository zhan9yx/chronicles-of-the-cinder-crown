/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/rur_ironthorn_elevated_timber_granary.js
 * Ironthorn Nordic Stabbur Granary (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 6.40m H x 5.40m D -> 128 x 128 x 108 occupied vox):
 * - Iconic Nordic stabbur-style elevated notched-pine granary standing on 6 wide granite staddle pillars
 * - Overhanging corbeled upper loft gallery with turned timber balustrade & open arcaded front porch
 * - Steep snow-capped shake gable roof with eave icicles & crossed carved ridge finials
 * - Projecting hoist beam with iron pulley & dry burlap grain-sack bale (6-connected taut rope!)
 * - Glowing brass porch lanterns (emissive_rune), wide unobstructed timber doorway (1.55m clear W),
 *   dry stave grain tub (initialMass: 0), and sheltered cordwood stack underneath
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawBurlapSack,
  drawDryStaveVat,
  drawHangingLantern,
  drawWoodpile,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishGranaryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './granary_helpers.js';

export const entryId = 'rur_ironthorn_elevated_timber_granary';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const RARITY_TIER = 2;
export const ECONOMY_ROLE = 'alpine_grain_storage';
export const DOOR_CLEAR_WIDTH_M = 1.55; // 31 vox unobstructed wide timber doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'ice',
  'fabric',
  'iron',
  'brass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tub_granary_dry_grain',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.65, y: 0.35, z: -0.5 }),
    rimY: 0.6,
    capacityLiters: 140,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Iconic wide carved granite staddle pillar (vermin-guard mushroom cap).
 */
function drawStaddlePillar(g, cx, cz, baseY, graniteFn, capFn) {
  fillCylinder(g, cx, cz, baseY, baseY + 3, 5.2, graniteFn, 'stone');
  fillCylinder(g, cx, cz, baseY + 4, baseY + 6, 4.1, graniteFn, 'stone');
  fillCylinder(g, cx, cz, baseY + 7, baseY + 13, 3.3, graniteFn, 'stone');
  fillCylinder(g, cx, cz, baseY + 14, baseY + 15, 4.6, graniteFn, 'stone');
  // Wide overhanging flat mushroom vermin-guard slab capping pillar
  fillCylinder(g, cx, cz, baseY + 16, baseY + 18, 6.2, capFn, 'ashlar');
  fillCylinder(g, cx, cz, baseY + 19, baseY + 19, 5.2, capFn, 'ashlar');
}

function buildGrid() {
  // Occupied target: X = 4..131 (128 = 6.40m), Y = 0..127 (128 = 6.40m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(136, 132, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 111;
  const cx = 68;
  const cz = 58;

  // Alpine frost-ridge granite, warm aged honey-pine logs, charred shake roof & snow
  const granite = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x767c83,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x41464d,
    variation: 0.13,
    seed: 5113,
  }), y <= 6 ? 0.85 : 1.0);
  const graniteCap = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9ca4ac,
    plane: 'xz',
    blockW: 6,
    blockD: 6,
    mortarHex: 0x5c636b,
    variation: 0.09,
    seed: 5119,
  });
  const pineLogXY = paint('timber', 0x7f4f2c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.1 });
  const pineLogZY = paint('timber', 0x744726, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.1 });
  const darkBeam = paint('timber', 0x442d1c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const pineDeck = paint('timber', 0x8e6039, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xd6a564, { variance: 0.1 });
  const shakeRoof = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3b3532,
    plane: 'xz',
    blockW: 4,
    blockD: 4,
    mortarHex: 0x201d1b,
    variation: 0.14,
    seed: 5147,
  });
  const snowFn = (x, y, z) => lerpColorHex(0xdce6f0, 0xf2f7fb, hash3(x >> 2, y >> 1, z >> 2, 5153));
  const iceFn = (x, y, z) => lerpColorHex(0x8bcbe3, 0xcff0fb, hash3(x >> 1, y >> 1, z >> 1, 5167));
  const burlapFn = paint('silk', 0xc2a274, { variance: 0.09 });
  const ropeFn = paint('silk', 0x9b7e50, { variance: 0.06 });
  const ironFn = paint('metal', 0x2b313a, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88424, 0xf2cf6c, Math.sin(x * 0.32 + y * 0.28 + z * 0.3) * 0.5 + 0.5);
  const spruceFn = (x, y, z) => lerpColorHex(0x274d35, 0x41744e, hash3(x >> 1, y >> 1, z >> 1, 5179));
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.36 + z * 0.36) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff1ac : p > 0.25 ? 0xffb340 : 0xde6e1d;
  };

  // ---------------------------------------------------------------------------
  // 1. Frost-Rimmed Alpine Granite Yard & Snow Drifts (y = 0..1)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, granite, 'stone');
  fillBox(g, 12, 0, 12, 123, 1, 98, graniteCap, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteCap, 'stone');

  // Sculpted perimeter snow drifts & frosty dwarf spruce clusters
  for (const [sx, sz, rx, rz] of [
    [14, 12, 9, 7], [120, 13, 10, 8], [13, 98, 9, 9], [120, 99, 10, 8],
    [22, 105, 11, 5], [108, 105, 10, 5], [8, 56, 4, 14], [127, 56, 4, 14],
  ]) {
    fillEllipsoid(g, sx, 2, sz, rx, 2.2, rz, snowFn, 'snow');
  }
  // Dwarf alpine frost spruce shrubs framing far yard corners
  for (const [tx, tz] of [[14, 96], [120, 94], [14, 18]]) {
    fillBox(g, tx, 2, tz, tx + 1, 6, tz + 1, darkBeam, 'timber');
    fillEllipsoid(g, tx, 8, tz, 4.2, 3.8, 4.2, spruceFn, 'foliage');
    fillEllipsoid(g, tx, 12, tz, 2.8, 3.2, 2.8, spruceFn, 'foliage');
    fillEllipsoid(g, tx, 14, tz, 2.4, 1.5, 2.4, snowFn, 'snow');
  }

  // ---------------------------------------------------------------------------
  // 2. Six Wide Carved Granite Staddle Pillars & Undercroft Storage (y = 2..21)
  // ---------------------------------------------------------------------------
  const pXs = [32, 68, 104];
  const pZs = [24, 68];
  for (const px of pXs) {
    for (const pz of pZs) {
      drawStaddlePillar(g, px, pz, 2, granite, graniteCap);
    }
  }
  // Sheltered dry birch/pine cordwood pile & dry stave grain tub tucked between pillars!
  drawWoodpile(g, 74, 2, 36, 98, 54, 3, pineLogXY, endgrainFn, granite);
  drawDryStaveVat(g, 36, 2, 46, 12, 5.2, pineLogXY, 'timber', ironFn, 'iron');
  // Front stone threshold pad beneath wide timber stair base
  fillBox(g, 48, 0, 99, 87, 2, 110, graniteCap, 'ashlar');

  // ---------------------------------------------------------------------------
  // 3. Heavy Sill Beams, Elevated Porch Deck & Timber Access Stairs (y = 22..25)
  // ---------------------------------------------------------------------------
  // Longitudinal & cross foundation sill beams resting solidly on all 6 staddle caps
  for (const pz of pZs) {
    fillBox(g, 24, 22, pz - 3, 111, 25, pz + 3, darkBeam, 'timber');
    fillBox(g, 23, 22, pz - 2, 23, 25, pz + 2, endgrainFn, 'endgrain');
    fillBox(g, 112, 22, pz - 2, 112, 25, pz + 2, endgrainFn, 'endgrain');
  }
  for (const px of pXs) {
    fillBox(g, px - 3, 22, 18, px + 3, 25, 76, darkBeam, 'timber');
    fillBox(g, px - 2, 22, 17, px + 2, 25, 17, endgrainFn, 'endgrain');
  }
  // Solid planked granary floor & elevated front porch landing (z = 74..88)
  fillBox(g, 26, 22, 20, 109, 25, 74, pineDeck, 'timber');
  fillBox(g, 42, 22, 74, 93, 25, 88, pineDeck, 'timber');
  // Two stout front porch support posts resting cleanly on granite blocks
  for (const px of [44, 90]) {
    fillBox(g, px - 2, 2, 83, px + 2, 7, 87, granite, 'stone');
    fillBox(g, px - 1, 8, 84, px + 1, 25, 86, darkBeam, 'timber');
    // Upper gallery porch corner posts rising cleanly to overhanging loft deck
    fillBox(g, px - 1, 26, 84, px + 1, 62, 86, darkBeam, 'timber');
  }
  // Low protective side porch railings outside stair opening (x=52..83 stays 100% open!)
  fillBox(g, 43, 35, 75, 51, 36, 86, darkBeam, 'timber');
  fillBox(g, 84, 35, 75, 92, 36, 86, darkBeam, 'timber');
  for (const bx of [47, 88]) {
    fillBox(g, bx, 26, 84, bx + 1, 35, 85, pineLogXY, 'timber');
  }

  // Broad exterior timber staircase climbing from ground threshold (z=107, y=2) to porch (z=88, y=25)
  const stepCount = 10;
  for (let i = 0; i < stepCount; i += 1) {
    const sy = Math.round(2 + i * 2.2);
    const sz0 = 107 - i * 2;
    fillBox(g, 52, sy, sz0 - 2, 83, sy + 1, sz0, pineDeck, 'timber');
    // Solid enclosed stair riser skirt beneath each step so zero gaps look floaty
    if (i > 0) {
      fillBox(g, 52, Math.max(2, sy - 2), sz0 - 2, 83, sy - 1, sz0 - 1, darkBeam, 'timber');
    }
  }
  // Heavy angled outer stringer beams & handrails supporting staircase from yard stone to deck
  drawBeam6(g, 50, 2, 108, 50, 22, 86, darkBeam, 'timber', 1, 2, 1);
  drawBeam6(g, 84, 2, 108, 84, 22, 86, darkBeam, 'timber', 1, 2, 1);
  // Handrail posts & sloping handrails flanking steps cleanly outside doorway width
  fillBox(g, 50, 2, 106, 51, 16, 107, darkBeam, 'timber');
  fillBox(g, 84, 2, 106, 85, 16, 107, darkBeam, 'timber');
  drawBeam6(g, 50, 16, 106, 50, 35, 86, darkBeam, 'timber', 1, 1, 1);
  drawBeam6(g, 84, 16, 106, 84, 35, 86, darkBeam, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 4. Lower Saddle-Notched Pine Log Chamber (y = 26..61) & Wide Timber Doorway
  // ---------------------------------------------------------------------------
  const wx0 = 26;
  const wx1 = 109;
  const wz0 = 20;
  const wz1 = 74;
  fillBox(g, wx0, 26, wz0, wx1, 61, wz1, (x, y, z) => (
    x <= wx0 + 3 || x >= wx1 - 3 ? pineLogZY(x, y, z) : pineLogXY(x, y, z)
  ), 'timber');
  g.clearBox(wx0 + 5, 26, wz0 + 5, wx1 - 5, 60, wz1 - 5);

  // Iconic alternating saddle-notched projecting corner log-ends (`endgrain`)
  for (let y = 26; y <= 58; y += 4) {
    const extX = ((y / 4) & 1) === 0;
    for (const qz of [wz0 + 1, wz1 - 3]) {
      if (extX) {
        fillBox(g, wx0 - 4, y, qz, wx0 - 1, y + 3, qz + 3, pineLogXY, 'timber');
        fillBox(g, wx0 - 4, y + 1, qz + 1, wx0 - 4, y + 2, qz + 2, endgrainFn, 'endgrain');
        fillBox(g, wx1 + 1, y, qz, wx1 + 4, y + 3, qz + 3, pineLogXY, 'timber');
        fillBox(g, wx1 + 4, y + 1, qz + 1, wx1 + 4, y + 2, qz + 2, endgrainFn, 'endgrain');
      } else {
        for (const qx of [wx0 + 1, wx1 - 3]) {
          const zOut = qz === wz0 + 1 ? wz0 - 4 : wz1 + 1;
          const zEnd = qz === wz0 + 1 ? wz0 - 4 : wz1 + 4;
          fillBox(g, qx, y, zOut, qx + 3, y + 3, zOut + 3, pineLogZY, 'timber');
          fillBox(g, qx + 1, y + 1, zEnd, qx + 2, y + 2, zEnd, endgrainFn, 'endgrain');
        }
      }
    }
  }

  // Wide unobstructed timber doorway (+Z, x = 53..83 -> 31 vox = 1.55m W x 1.70m H!)
  fillBox(g, 49, 26, wz1 - 1, 52, 61, wz1 + 2, darkBeam, 'timber');
  fillBox(g, 84, 26, wz1 - 1, 87, 61, wz1 + 2, darkBeam, 'timber');
  fillBox(g, 48, 60, wz1 - 1, 88, 63, wz1 + 3, darkBeam, 'timber');
  g.clearBox(53, 26, wz1 - 8, 83, 59, wz1 + 10);
  // Heavy iron-strapped timber double doors swung open inside reveal
  fillBox(g, 51, 26, wz1 - 12, 52, 57, wz1 - 5, pineDeck, 'timber');
  fillBox(g, 84, 26, wz1 - 12, 85, 57, wz1 - 5, pineDeck, 'timber');
  fillBox(g, 51, 34, wz1 - 11, 52, 35, wz1 - 5, ironFn, 'iron');
  fillBox(g, 51, 49, wz1 - 11, 52, 50, wz1 - 5, ironFn, 'iron');
  fillBox(g, 84, 34, wz1 - 11, 85, 35, wz1 - 5, ironFn, 'iron');
  fillBox(g, 84, 49, wz1 - 11, 85, 50, wz1 - 5, ironFn, 'iron');

  // Interior grain sacks clearly visible inside open doorway!
  drawBurlapSack(g, 60, 26, 48, 4.4, 13, 4.2, burlapFn, ropeFn, 'fabric');
  drawBurlapSack(g, 72, 26, 44, 4.0, 11, 4.0, burlapFn, ropeFn, 'fabric');
  drawBurlapSack(g, 64, 26, 36, 4.5, 14, 4.2, burlapFn, ropeFn, 'fabric');

  // ---------------------------------------------------------------------------
  // 5. Overhanging Corbeled Upper Loft Gallery (True Nordic Stabbur Jetty!)
  // ---------------------------------------------------------------------------
  const lx0 = 19;
  const lx1 = 116;
  const lz0 = 13;
  const lz1 = 81;
  // Stepped carved dragon-scroll timber corbel brackets carrying overhanging jetty
  for (const bx of [28, 48, 68, 88, 106]) {
    for (const [bz, sgn] of [[wz0, -1], [wz1, 1]]) {
      const inFrontDoorway = bz === wz1 && bx === 68;
      if (!inFrontDoorway) {
        fillBox(g, bx - 1, 54, bz, bx + 1, 56, bz + sgn * 3, darkBeam, 'timber');
        fillBox(g, bx - 1, 57, bz, bx + 1, 59, bz + sgn * 5, darkBeam, 'timber');
      }
      fillBox(g, bx - 1, 60, bz, bx + 1, 62, bz + sgn * 7, darkBeam, 'timber');
    }
  }
  for (const bz of [24, 47, 70]) {
    for (const [bx, sgn] of [[wx0, -1], [wx1, 1]]) {
      fillBox(g, bx, 54, bz - 1, bx + sgn * 3, 56, bz + 1, darkBeam, 'timber');
      fillBox(g, bx, 57, bz - 1, bx + sgn * 5, 59, bz + 1, darkBeam, 'timber');
      fillBox(g, bx, 60, bz - 1, bx + sgn * 7, 62, bz + 1, darkBeam, 'timber');
    }
  }
  // Overhanging loft floor deck (y = 62..65)
  fillBox(g, lx0, 62, lz0, lx1, 65, lz1, pineDeck, 'timber');
  fillBox(g, lx0 - 1, 63, lz0 - 1, lx1 + 1, 65, lz1 + 1, darkBeam, 'timber');
  // Enclosed rear/upper loft walls (z = 13..70) leaving open arcaded front gallery (z = 71..81)!
  fillBox(g, lx0, 66, lz0, lx1, 90, 70, (x, y, z) => (
    x <= lx0 + 3 || x >= lx1 - 3 ? pineLogZY(x, y, z) : pineLogXY(x, y, z)
  ), 'timber');
  g.clearBox(lx0 + 5, 66, lz0 + 5, lx1 - 5, 88, 65);
  // Open front gallery balustrade & arcaded columns supporting loft roof plate
  fillBox(g, lx0, 76, lz1 - 2, lx1, 78, lz1, darkBeam, 'timber');
  for (let bx = lx0 + 4; bx <= lx1 - 4; bx += 6) {
    fillBox(g, bx, 66, lz1 - 1, bx + 1, 75, lz1, pineLogXY, 'timber');
  }
  for (const px of [lx0, 44, 90, lx1 - 3]) {
    fillBox(g, px, 66, lz1 - 3, px + 3, 90, lz1, darkBeam, 'timber');
    drawBeam6(g, px + 1, 82, lz1 - 2, px + 1, 89, lz1 - 9, darkBeam, 'timber', 1, 0, 1);
  }
  // Two side-flank hanging brass porch lanterns under loft deck (clear of x=53..83!)
  drawHangingLantern(g, 46, 63, 79, 3, ironFn, 'iron', brassFn, lanternGlow, 'brass');
  drawHangingLantern(g, 88, 63, 79, 3, ironFn, 'iron', brassFn, lanternGlow, 'brass');
  // Stacked burlapped grain sacks & glowing upper gallery brass lantern
  drawBurlapSack(g, 32, 66, 75, 3.8, 10, 3.4, burlapFn, ropeFn, 'fabric');
  drawBurlapSack(g, 102, 66, 75, 3.6, 9, 3.4, burlapFn, ropeFn, 'fabric');
  // High arched loft hay-door opening above front gallery
  g.clearBox(60, 66, 64, 76, 86, 72);
  fillBox(g, 58, 66, 69, 60, 86, 71, darkBeam, 'timber');
  fillBox(g, 76, 66, 69, 78, 86, 71, darkBeam, 'timber');
  fillBox(g, 57, 86, 69, 79, 88, 72, darkBeam, 'timber');

  // ---------------------------------------------------------------------------
  // 6. Steep Snow-Capped Shake Gable Roof, Icicles & Carved Finials (y = 82..127)
  // ---------------------------------------------------------------------------
  const ridgeY = 120;
  // Front & rear gable timber triangles
  for (let y = 90; y <= 118; y += 1) {
    const t = (y - 90) / 28;
    const hw = Math.round(48 * (1 - t));
    if (hw < 1) continue;
    fillBox(g, cx - hw, y, lz0, cx + hw, y, lz0 + 4, pineLogXY, 'timber');
    fillBox(g, cx - hw, y, 66, cx + hw, y, 70, pineLogXY, 'timber');
  }
  // Small glowing ventilation diamond slit on rear gable wall
  fillBox(g, cx - 5, 93, lz0 - 1, cx + 5, 104, lz0 + 1, darkBeam, 'timber');
  fillBox(g, cx - 2, 96, lz0, cx + 3, 101, lz0 + 1, lanternGlow, 'emissive_rune');
  fillBox(g, cx - 5, 93, lz0 + 2, cx + 5, 104, lz0 + 3, darkBeam, 'timber');

  // Sweeping steep Nordic cedar-shake gable roof with snow blanket & grounded icicles
  for (let z = lz0 - 4; z <= lz1 + 6; z += 1) {
    const isBarge = z <= lz0 - 2 || z >= lz1 + 4;
    for (let dx = 0; dx <= 58; dx += 1) {
      const sy = Math.round(ridgeY - dx * 0.66);
      if (sy < 81) continue;
      for (const sgn of [-1, 1]) {
        const rx = cx + sgn * dx;
        fillBox(g, rx, sy, z, rx, sy + 2, z, isBarge ? darkBeam : shakeRoof, isBarge ? 'timber' : 'tile');
        // Thick wind-drifted snow blanket capping roof shakes
        const snowThick = isBarge ? 1 : (hash2(rx >> 2, z >> 2, 5189) > 0.2 ? 2 : 1);
        if (dx <= 55 && sy + 3 + snowThick < 126) {
          fillBox(g, rx, sy + 3, z, rx, sy + 2 + snowThick, z, snowFn, 'snow');
        }
        // Grounded translucent eave icicles hanging strictly from roof underside!
        if (!isBarge && dx === 56 && z % 9 === 0) {
          const icLen = 4 + Math.floor(hash2(rx, z, 5197) * 5);
          fillBox(g, rx, sy - icLen, z, rx + sgn * -1, sy, z + 1, iceFn, 'ice');
        }
      }
    }
  }
  // Heavy carved timber ridge beam + snow cap
  fillBox(g, cx - 2, ridgeY + 2, lz0 - 4, cx + 2, ridgeY + 4, lz1 + 6, darkBeam, 'timber');
  fillBox(g, cx - 1, ridgeY + 5, lz0 - 2, cx + 1, ridgeY + 5, lz1 + 4, snowFn, 'snow');
  // Iconic crossed Nordic gable dragon-finial horns pinned cleanly at y = 126..127 (even-odd aligned!)
  for (const fz of [lz0 - 3, lz1 + 5]) {
    drawBeam6(g, cx - 2, ridgeY + 2, fz, cx - 6, 126, fz, darkBeam, 'timber', 1, 1, 1);
    drawBeam6(g, cx + 1, ridgeY + 2, fz, cx + 5, 126, fz, darkBeam, 'timber', 1, 1, 1);
    fillBox(g, cx - 6, 126, fz, cx - 5, 127, fz + 1, brassFn, 'brass');
    fillBox(g, cx + 4, 126, fz, cx + 5, 127, fz + 1, brassFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 7. Projecting Hoist Beam, Iron Pulley & Dry Burlap Grain-Sack Bale
  // ---------------------------------------------------------------------------
  // Beam projects cleanly toward +Z from gable peak (z = 66..99) well above doorway!
  fillBox(g, cx - 2, 108, 66, cx + 2, 111, 99, darkBeam, 'timber');
  fillBox(g, cx - 1, 107, 94, cx + 1, 110, 96, ironFn, 'iron');
  drawBeam6(g, cx - 1, 99, 71, cx - 1, 108, 86, darkBeam, 'timber', 2, 0, 1);
  // Taut 2x2 6-connected hemp hoist rope descending straight to plump grain-sack bale (y >= 67!)
  fillBox(g, cx, 78, 94, cx + 1, 107, 95, ropeFn, 'fabric');
  // Iron hook collar binding rope to burlap bale
  fillBox(g, cx - 1, 77, 93, cx + 2, 78, 96, ironFn, 'iron');
  drawBurlapSack(g, cx + 0.5, 67, 94.5, 5.2, 12, 4.6, burlapFn, ropeFn, 'fabric');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_yard_apron`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.2,
      maxZ: 2.5,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_porch_deck`,
      minX: -1.3,
      maxX: 1.25,
      minZ: 0.8,
      maxZ: 1.5,
      topY: 1.3,
      bottomY: 1.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_lower_granary_floor`,
      minX: -1.85,
      maxX: 1.85,
      minZ: -1.65,
      maxZ: 0.55,
      topY: 1.3,
      bottomY: 1.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_loft_gallery_floor`,
      minX: -2.35,
      maxX: 2.35,
      minZ: 0.65,
      maxZ: 1.15,
      topY: 3.3,
      bottomY: 3.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishGranaryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    economyRole: ECONOMY_ROLE,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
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
  name: '铁棘柱脚高架谷仓',
  nameEn: 'Ironthorn Elevated Timber Granary',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  economyRole: ECONOMY_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
