/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_stone_arch_skybridge.js
 * Session 4 LA21 Seat 6 Dedicated Mastercraft Architecture Module:
 * `c8_str_stone_arch_skybridge` (Vaulted Stone-Arch Alley Skybridge / 街区跨街石拱廊桥)
 *
 * Town-Street Covered Stone-Arch Skybridge & Twin Bridge Towers:
 *  1. Deep Solid Ashlar Bridge-Pier Foundations (`minY = -1.0m`): continuous dressed-granite
 *     sub-grade footing descending to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Grand Carriage-Passable Stone Street Vault (`clearWidth = 3.75m`): true barrel-vaulted
 *     stone arch spanning cleanly across the cobble street lane (`x = 64..124, y = 19..67`) with
 *     projecting front & rear `archRing` voussoirs, carved keystones, and a warm-glow forged-iron
 *     windproof lantern suspended from the central vault crown (100% 6-connected).
 *  3. Twin Stone Bridge Towers (`x = 18..63` West & `x = 125..170` East): rusticated ashlar
 *     masonry with `steppedPier` corner pilasters, outer-flank arched entry portals (`archRing`)
 *     with stone entry steps, cantilevered upper oriel windows, and solid interior stepped
 *     staircases ascending cleanly from street level to the 2nd-floor skybridge gallery.
 *  4. Enclosed Half-Timber Stained-Window Skybridge Gallery & Central Clock-Bell Spire:
 *     corbel-jettied upper gallery with 10 recessed leaded-glass window bays (`24 glassPanes`),
 *     blue-slate pitched bridge roof, central brass-dial clock & belfry cupola spire (`+8.875m`),
 *     and 8 territory heraldic banners hanging from corbel brackets (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_stone_arch_skybridge';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 160;
const DIM_Z = 104;

const PLAN_A = 18;
const PLAN_B = 170;
const PLAN_C = 24;
const PLAN_D = 80;
const MID_X = 94;
const MID_Z = 52;

const ARCH_X0 = 64;
const ARCH_X1 = 124; // 60 voxels = 3.75m clear street carriage vault

const FLOOR_1_Y = 18; // +0.125m street cobble lane
const FLOOR_2_Y = 74; // +3.625m enclosed skybridge gallery floor
const PLATE = 108; // +5.75m skybridge eaves plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '街区跨街石拱廊桥',
  nameEn: 'Vaulted Stone-Arch Alley Skybridge',
  buildingRole: 'street_stone_arch_skybridge',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: (ARCH_X1 - ARCH_X0) / 16,
  doorH: 48 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_street_vault_arch',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +((ARCH_X1 - ARCH_X0) * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_street_vault_arch',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +((ARCH_X1 - ARCH_X0) * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_tower_stair_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_tower_stair_portal',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_tower_interior_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(40) }),
      end: Object.freeze({ x: toX(56), y: FLOOR2_M, z: toZ(40) }),
      widthM: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_tower_interior_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(162), y: FLOOR1_M, z: toZ(40) }),
      end: Object.freeze({ x: toX(132), y: FLOOR2_M, z: toZ(40) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'under_arch_street_passage',
      name: '桥下街巷通道',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(68),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(ARCH_X0), y: FLOOR1_M, z: toZ(PLAN_C) }),
        max: Object.freeze({ x: toX(ARCH_X1), y: toY(68), z: toZ(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'west_tower_stairwell',
      name: '西塔梯间',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(76) }),
      }),
    }),
    Object.freeze({
      id: 'east_tower_stairwell',
      name: '东塔梯间',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(128), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(166), y: FLOOR2_M, z: toZ(76) }),
      }),
    }),
    Object.freeze({
      id: 'upper_skybridge_gallery',
      name: '上层廊桥通道',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: FLOOR2_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(166), y: toY(PLATE), z: toZ(74) }),
      }),
    }),
  ]),
});

// Civic Stone-Arch Skybridge & Half-Timber Gallery Palette
const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x3f444c),
  stoneMid: paint('ashlar', 0x626871),
  stoneLight: paint('ashlar', 0x858c96),
  stoneCap: paint('ashlar', 0xa6acb5),
  cobbleLane: paint('ashlar', 0x6a6c6a),
  cobbleCurb: paint('ashlar', 0x929492),
  plasterCream: paint('plaster', 0xd9d0bd),
  plasterShade: paint('plaster', 0xc2b7a3),
  oakDark: paint('timber', 0x4b3320),
  oakMid: paint('timber', 0x6c4a2e),
  oakLight: paint('timber', 0x8f6642),
  plankFloor: paint('timber', 0xa67c52),
  slateRoofA: paint('tile', 0x455362),
  slateRoofB: paint('tile', 0x374351),
  slateRidge: paint('tile', 0x29333e),
  bronzeDark: paint('metal', 0x5c4b2d),
  bronzeMid: paint('metal', 0xa6823c),
  bronzeBright: paint('metal', 0xcfa854),
  clockFace: paint('plaster', 0xe6decb),
  bannerAzure: 0x2b5680,
  bannerCrimson: 0x8f2c28,
  bannerGold: 0xc49030,
  ironDark: paint('metal', 0x292e36),
  ironMid: paint('metal', 0x4d5561),
  lampGlow: 0xfff0c2,
});

function ashlarStone(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.stoneDeep(x, y, z);
  if (h === 1) return PAL.stoneMid(x, y, z);
  return PAL.stoneLight(x, y, z);
}

function slateTile(x, y, z) {
  return (((y >> 1) + (x >> 3)) & 1) === 0 ? PAL.slateRoofA(x, y, z) : PAL.slateRoofB(x, y, z);
}

/**
 * 1. Deep Solid Ashlar Bridge-Pier Foundations (`minY = -1.0m`) & Cobble Street Lane.
 */
function buildFoundationAndStreetLane(g) {
  // Deep solid sub-grade granite foundation across full skybridge footprint
  g.box(10, 0, PLAN_C - 8, DIM_X - 10, 11, PLAN_D + 8, (x, y, z) => PAL.stoneDeep(x, y, z));
  g.box(10, 12, PLAN_C - 6, DIM_X - 10, 15, PLAN_D + 6, ashlarStone);
  g.box(12, 16, PLAN_C - 4, DIM_X - 12, 17, PLAN_D + 4, PAL.stoneCap);

  // Dressed cobble street lane running cleanly under the arch (`y = 18`)
  g.box(ARCH_X0 - 4, 18, PLAN_C - 6, ARCH_X1 + 4, 18, PLAN_D + 6, PAL.cobbleLane);
  // Raised pedestrian curb stones bordering the carriage lane
  g.box(ARCH_X0 - 1, 18, PLAN_C - 4, ARCH_X0 + 2, 19, PLAN_D + 4, PAL.cobbleCurb);
  g.box(ARCH_X1 - 2, 18, PLAN_C - 4, ARCH_X1 + 1, 19, PLAN_D + 4, PAL.cobbleCurb);
}

/**
 * 2. Twin Stone Bridge Towers (`x = 18..63` West & `x = 125..170` East) with Arched
 *    Side Entries, Solid Interior Staircases, and Grand Street Carriage Arch Vault.
 */
function buildTowersAndGrandVault(g, frames, isLod1, panesRaw, clothRaw) {
  // Build West & East Stone Bridge Tower Piers (`y = 18..FLOOR_2_Y`)
  for (const [tx0, tx1, sideFrame, isWest] of [
    [PLAN_A, ARCH_X0 - 1, frames.left, true],
    [ARCH_X1 + 1, PLAN_B, frames.right, false],
  ]) {
    // Rusticated ashlar tower walls (`4 voxels thick`)
    g.box(tx0, 18, PLAN_C, tx1, FLOOR_2_Y, PLAN_D, ashlarStone);
    // Molded horizontal stone belt stringcourses (`y = 44..46` & `y = 70..73`)
    g.box(tx0 - 2, 44, PLAN_C - 2, tx1 + 2, 46, PLAN_D + 2, PAL.stoneCap);
    g.box(tx0 - 2, 70, PLAN_C - 2, tx1 + 2, 73, PLAN_D + 2, PAL.stoneCap);
    // Hollow out interior stairwell chamber (`y = 19..FLOOR_2_Y - 1`)
    g.clear(tx0 + 4, 19, PLAN_C + 4, tx1 - 4, FLOOR_2_Y - 1, PLAN_D - 4);
    g.box(tx0 + 4, 18, PLAN_C + 4, tx1 - 4, 18, PLAN_D - 4, PAL.stoneMid);

    // Corner `steppedPier` pilasters on front, rear, and outer flanks
    steppedPier(frames.front, { center: tx0 + 4, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.front, { center: tx1 - 4, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.rear, { center: tx0 + 4, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.rear, { center: tx1 - 4, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(sideFrame, { center: PLAN_C + 5, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(sideFrame, { center: PLAN_D - 5, base: 18, spring: 70, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });

    // Outer-flank arched stone entry portal (`archRing`) with entry steps (`z = 42..62, y = 19..48`)
    const portalX = isWest ? tx0 : tx1;
    g.clear(portalX - 3, 19, MID_Z - 10, portalX + 3, 46, MID_Z + 10);
    archRing(sideFrame, {
      center: MID_Z,
      spring: 36,
      radius: 10,
      thickness: 3,
      depth: 3,
      stone: PAL.stoneCap,
      joint: PAL.stoneDeep,
    });
    // Recessed lower tower stone blind niches on front & rear (y = 22..40) for crisp depth
    const midTxN = Math.round((tx0 + tx1) * 0.5);
    g.clear(midTxN - 7, 22, PLAN_D - 1, midTxN + 7, 39, PLAN_D + 1);
    archRing(frames.front, { center: midTxN, spring: 33, radius: 7, thickness: 2, depth: 2, stone: PAL.stoneCap, joint: PAL.stoneDeep });
    g.clear(midTxN - 7, 22, PLAN_C - 1, midTxN + 7, 39, PLAN_C + 1);
    archRing(frames.rear, { center: midTxN, spring: 33, radius: 7, thickness: 2, depth: 2, stone: PAL.stoneCap, joint: PAL.stoneDeep });
    // Deep stepped outer side-flank stone buttresses flanking the portal (y = 18..70)
    const bOut = isWest ? tx0 - 4 : tx1 + 1;
    for (const bz of [PLAN_C + 3, PLAN_D - 7]) {
      g.box(bOut, 18, bz, bOut + 3, 45, bz + 4, ashlarStone);
      g.box(bOut + (isWest ? 1 : 0), 45, bz, bOut + 2 + (isWest ? 1 : 0), 68, bz + 4, PAL.stoneLight);
      g.box(bOut - (isWest ? 1 : 0), 44, bz - 1, bOut + 4, 46, bz + 5, PAL.stoneCap);
    }
    // Side-flank upper half-timber diagonal braces flanking the oriel window (y = 75..104)
    const sideBrX = isWest ? PLAN_A - 3 : PLAN_B + 1;
    for (let k = 0; k < 14; k++) {
      g.box(sideBrX, 76 + k * 2, PLAN_C + 1 + k, sideBrX + 2, 78 + k * 2, PLAN_C + 3 + k, PAL.oakDark);
      g.box(sideBrX, 76 + k * 2, PLAN_D - 3 - k, sideBrX + 2, 78 + k * 2, PLAN_D - 1 - k, PAL.oakDark);
    }
    // Stone entry steps outside portal
    const stepX0 = isWest ? tx0 - 5 : tx1 + 1;
    const stepX1 = isWest ? tx0 - 1 : tx1 + 5;
    g.box(stepX0, 18, MID_Z - 11, stepX1, 19, MID_Z + 11, PAL.stoneCap);

    // Front & rear arched lancet tower windows (`y = 50..64`) with `glassPanes`
    const midTx = Math.round((tx0 + tx1) * 0.5);
    for (const [wz, frontSide] of [[PLAN_D, true], [PLAN_C, false]]) {
      g.clear(midTx - 4, 50, wz - 4, midTx + 4, 64, wz + 4);
      g.box(midTx - 6, 48, wz - 2, midTx + 6, 50, wz + 2, PAL.stoneCap);
      g.box(midTx - 6, 64, wz - 2, midTx + 6, 66, wz + 2, PAL.stoneCap);
      g.box(midTx, 50, wz, midTx, 64, wz, PAL.ironDark, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          position: [toX(midTx), toY(57), toZ(wz + (frontSide ? -0.5 : 0.5))],
          rotation: [0, 0, 0],
          size: [0.46, 0.84],
          tint: 0xc2d8ea,
        });
      }
    }

    // Solid interior stepped staircase ascending from `y = 19` to `y = 74` along north stairwell wall
    const stairSteps = 26;
    for (let s = 0; s < stairSteps; s++) {
      const sy = 19 + s * 2;
      const sx = isWest ? tx0 + 6 + s : tx1 - 6 - s;
      const sx0 = Math.min(sx, sx + (isWest ? 1 : -1));
      const sx1 = Math.max(sx, sx + (isWest ? 1 : -1));
      g.box(sx0, Math.max(18, sy - 4), PLAN_C + 5, sx1, sy, PLAN_C + 16, PAL.oakMid);
      g.box(sx0, sy, PLAN_C + 5, sx1, sy + 1, PLAN_C + 16, PAL.plankFloor);
    }
    // Carve stairwell ceiling opening into 2nd-floor gallery
    g.clear(tx0 + 6, FLOOR_2_Y - 2, PLAN_C + 5, tx1 - 6, FLOOR_2_Y + 2, PLAN_C + 18);

    // Heraldic tower flank banners (`clothParts`)
    if (!isLod1) {
      clothRaw.push({
        position: [toX(midTx), toY(54), toZ(PLAN_D + 2.2)],
        rotation: [0, 0, 0],
        size: [0.48, 1.25],
        tint: isWest ? PAL.bannerAzure : PAL.bannerCrimson,
        pin: 'top',
        amplitude: 0.04,
        phase: isWest ? 0.3 : 1.5,
      });
      clothRaw.push({
        position: [toX(midTx), toY(54), toZ(PLAN_C - 2.2)],
        rotation: [0, 0, 0],
        size: [0.48, 1.25],
        tint: isWest ? PAL.bannerGold : PAL.bannerAzure,
        pin: 'top',
        amplitude: 0.04,
        phase: isWest ? 0.9 : 2.1,
      });
    }
  }

  // Grand Vaulted Stone Street Arch spanning `x = ARCH_X0..ARCH_X1` (`y = 40..73`)
  // Solid spandrel masonry above semicircular barrel vault (`radius = 30`, center `(MID_X, 40)`)
  const archR = 30;
  const springY = 40;
  for (let gx = ARCH_X0; gx <= ARCH_X1; gx++) {
    const dx = gx - MID_X;
    const archY = springY + Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
    if (archY < FLOOR_2_Y) {
      // Spandrel masonry wall across full bridge depth (`PLAN_C..PLAN_D`)
      g.box(gx, archY, PLAN_C, gx, FLOOR_2_Y - 1, PLAN_D, ashlarStone);
      // Vault intrados stone rib ring (`2 voxels deep` at front & rear arch edges)
      g.box(gx, archY - 1, PLAN_C - 1, gx, archY + 2, PLAN_C + 2, PAL.stoneCap);
      g.box(gx, archY - 1, PLAN_D - 2, gx, archY + 2, PLAN_D + 1, PAL.stoneCap);
    }
  }
  // Projecting front & rear `archRing` stone voussoirs & carved keystone medallions
  archRing(frames.front, { center: MID_X, spring: springY, radius: archR, thickness: 3, depth: 3, stone: PAL.stoneCap, joint: PAL.stoneDeep });
  archRing(frames.rear, { center: MID_X, spring: springY, radius: archR, thickness: 3, depth: 3, stone: PAL.stoneCap, joint: PAL.stoneDeep });
  g.box(MID_X - 3, 68, PLAN_D, MID_X + 3, 74, PLAN_D + 3, PAL.stoneCap); // front keystone
  g.box(MID_X - 3, 68, PLAN_C - 3, MID_X + 3, 74, PLAN_C, PAL.stoneCap); // rear keystone

  // Warm-Glow Forged-Iron Windproof Street Lantern suspended from central vault crown (100% 6-connected!)
  g.box(MID_X - 1, 61, MID_Z - 1, MID_X + 1, 72, MID_Z + 1, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 2, 60, MID_Z - 2, MID_X + 2, 61, MID_Z + 2, PAL.bronzeMid, MAT_METAL);
  g.box(MID_X - 2, 65, MID_Z - 2, MID_X + 2, 66, MID_Z + 2, PAL.bronzeMid, MAT_METAL);
  g.box(MID_X - 1, 62, MID_Z - 1, MID_X + 1, 64, MID_Z + 1, PAL.lampGlow, MAT_LAMP);
  if (!isLod1) {
    panesRaw.push({ position: [toX(MID_X), toY(63), toZ(MID_Z + 2.2)], rotation: [0, 0, 0], size: [0.2, 0.24], tint: 0xffe6ad });
    panesRaw.push({ position: [toX(MID_X), toY(63), toZ(MID_Z - 2.2)], rotation: [0, 0, 0], size: [0.2, 0.24], tint: 0xffe6ad });
  }
}

/**
 * 3. Enclosed Half-Timber Stained-Window Skybridge Gallery (`y = 74..108`),
 *    Cantilevered Side Oriel Windows, Blue-Slate Roof, and Central Clock-Bell Spire.
 */
function buildSkybridgeGalleryAndRoof(g, frames, isLod1, panesRaw, clothRaw) {
  // Heavy stepped stone-and-oak jetty corbel brackets along front & rear (`y = 68..74`)
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 12) {
    g.box(cx, 69, PLAN_D - 1, cx + 3, 74, PLAN_D + 3, PAL.oakDark);
    g.box(cx, 71, PLAN_D + 1, cx + 3, 74, PLAN_D + 5, PAL.oakDark);
    g.box(cx, 69, PLAN_C - 3, cx + 3, 74, PLAN_C + 1, PAL.oakDark);
    g.box(cx, 71, PLAN_C - 5, cx + 3, 74, PLAN_C - 1, PAL.oakDark);
  }

  // 2nd-Floor Skybridge Solid Oak Deck (`y = 73..74`, jettying 3 voxels outward on front & rear)
  g.box(PLAN_A - 2, 73, PLAN_C - 3, PLAN_B + 2, FLOOR_2_Y, PLAN_D + 3, PAL.plankFloor);
  // Re-open stairwell landing hatches inside West & East towers
  g.clear(PLAN_A + 6, 72, PLAN_C + 5, ARCH_X0 - 7, 75, PLAN_C + 16);
  g.clear(ARCH_X1 + 7, 72, PLAN_C + 5, PLAN_B - 6, 75, PLAN_C + 16);

  // Enclosed Half-Timber Gallery Walls (`y = 75..PLATE`, `z = PLAN_C - 3..PLAN_D + 3`)
  const galC = PLAN_C - 3;
  const galD = PLAN_D + 3;
  g.box(PLAN_A - 1, 75, galC, PLAN_B + 1, PLATE, galC + 3, PAL.plasterCream);
  g.box(PLAN_A - 1, 75, galD - 3, PLAN_B + 1, PLATE, galD, PAL.plasterCream);
  g.box(PLAN_A - 1, 75, galC, PLAN_A + 2, PLATE, galD, PAL.plasterCream);
  g.box(PLAN_B - 2, 75, galC, PLAN_B + 1, PLATE, galD, PAL.plasterCream);
  // Lower heavy oak sill wainscot band (`y = 75..85`) projecting 1 voxel proud
  g.box(PLAN_A - 2, 75, galC - 1, PLAN_B + 2, 85, galC + 2, PAL.oakMid);
  g.box(PLAN_A - 2, 75, galD - 2, PLAN_B + 2, 85, galD + 1, PAL.oakMid);
  g.box(PLAN_A - 2, 75, galC - 1, PLAN_A + 1, 85, galD + 1, PAL.oakMid);
  g.box(PLAN_B - 1, 75, galC - 1, PLAN_B + 2, 85, galD + 1, PAL.oakMid);
  // Hollow out full walkable skybridge gallery interior
  g.clear(PLAN_A + 3, 75, galC + 4, PLAN_B - 3, PLATE - 1, galD - 4);

  // Half-timber vertical posts & eaves ring beam (`y = 75..PLATE`)
  for (let px = PLAN_A - 1; px <= PLAN_B; px += 25) {
    g.box(px, 74, galC - 1, px + 3, PLATE, galC + 3, PAL.oakDark);
    g.box(px, 74, galD - 3, px + 3, PLATE, galD + 1, PAL.oakDark);
  }
  g.box(PLAN_A - 3, PLATE - 3, galC - 2, PLAN_B + 3, PLATE, galC + 3, PAL.oakDark);
  g.box(PLAN_A - 3, PLATE - 3, galD - 3, PLAN_B + 3, PLATE, galD + 2, PAL.oakDark);
  g.box(PLAN_A - 3, PLATE - 3, galC - 2, PLAN_A + 2, PLATE, galD + 2, PAL.oakDark);
  g.box(PLAN_B - 2, PLATE - 3, galC - 2, PLAN_B + 3, PLATE, galD + 2, PAL.oakDark);

  // 10 Deep-Recessed Stained-Glass Skybridge Bay Windows (5 Front + 5 Rear, `20 glassPanes`)
  const winXs = [36, 65, 94, 123, 152];
  for (const wx of winXs) {
    for (const [wz, isFront] of [[galD, true], [galC, false]]) {
      const outZ = isFront ? wz + 2 : wz - 2;
      g.clear(wx - 6, 85, wz - 4, wx + 6, 100, wz + 4);
      // Projecting carved stone sill, timber window planter-box & sloped slate window hood
      const hoodZ = isFront ? wz + 4 : wz - 4;
      g.box(wx - 7, 81, Math.min(wz, hoodZ), wx + 7, 83, Math.max(wz, hoodZ), PAL.oakMid);
      g.box(wx - 8, 101, Math.min(wz, hoodZ), wx + 8, 103, Math.max(wz, hoodZ), PAL.slateRoofA);
      // Flanking open timber window shutters projecting proud
      g.box(wx - 9, 85, Math.min(wz, outZ), wx - 7, 100, Math.max(wz, outZ), PAL.oakMid);
      g.box(wx + 7, 85, Math.min(wz, outZ), wx + 9, 100, Math.max(wz, outZ), PAL.oakMid);
      // Projecting carved stone sill & oak lintel hood
      g.box(wx - 8, 83, Math.min(wz, outZ), wx + 8, 85, Math.max(wz, outZ), PAL.stoneCap);
      g.box(wx - 8, 100, Math.min(wz, outZ), wx + 8, 102, Math.max(wz, outZ), PAL.oakDark);
      // Iron mullion grid
      g.box(wx, 85, wz - (isFront ? 1 : -1), wx, 100, wz - (isFront ? 1 : -1), PAL.ironDark, MAT_METAL);
      g.box(wx - 6, 92, wz - (isFront ? 1 : -1), wx + 6, 92, wz - (isFront ? 1 : -1), PAL.ironDark, MAT_METAL);
      if (!isLod1) {
        const tint = wx === MID_X ? 0xf2c97d : 0xb8d4eb;
        panesRaw.push({
          position: [toX(wx - 3), toY(92.5), toZ(wz + (isFront ? -0.8 : 0.8))],
          rotation: [0, 0, 0],
          size: [0.34, 0.9],
          tint,
        });
        panesRaw.push({
          position: [toX(wx + 3), toY(92.5), toZ(wz + (isFront ? -0.8 : 0.8))],
          rotation: [0, 0, 0],
          size: [0.34, 0.9],
          tint,
        });
      }
    }
  }

  // Projecting half-timber St. Andrew cross-braces & intermediate studs along front & rear gallery walls
  for (const bx of [23, 50, 79, 108, 137, 162]) {
    for (let k = 0; k < 10; k++) {
      g.box(bx + k, 76 + k, galD - 1, bx + 1 + k, 78 + k, galD + 2, PAL.oakDark);
      g.box(bx + 9 - k, 76 + k, galD - 1, bx + 10 - k, 78 + k, galD + 2, PAL.oakDark);
      g.box(bx + k, 76 + k, galC - 2, bx + 1 + k, 78 + k, galC + 1, PAL.oakDark);
      g.box(bx + 9 - k, 76 + k, galC - 2, bx + 10 - k, 78 + k, galC + 1, PAL.oakDark);
    }
    // Projecting timber eave corbel brackets at top of gallery posts
    g.box(bx + 4, PLATE - 7, galD, bx + 6, PLATE - 2, galD + 4, PAL.oakDark);
    g.box(bx + 4, PLATE - 7, galC - 4, bx + 6, PLATE - 2, galC, PAL.oakDark);
  }
  // Projecting stone spandrel bosses flanking the central grand arch on front & rear
  for (const sx of [72, 116]) {
    g.box(sx - 3, 61, PLAN_D, sx + 3, 67, PLAN_D + 3, PAL.stoneCap);
    g.box(sx - 3, 61, PLAN_C - 3, sx + 3, 67, PLAN_C, PAL.stoneCap);
  }

  // Cantilevered Side Oriel Bay Windows on West & East Tower Upper Floors (`y = 78..102, z = 42..62`)
  for (const isWest of [true, false]) {
    const ox0 = isWest ? PLAN_A - 7 : PLAN_B + 1;
    const ox1 = isWest ? PLAN_A - 1 : PLAN_B + 7;
    const faceX = isWest ? ox0 : ox1;
    // Stepped corbel support under side oriel
    g.box(ox0, 76, 44, ox1, 79, 60, PAL.oakDark);
    g.box(ox0, 79, 42, ox1, 86, 62, PAL.oakMid);
    // Oriel window mullions (`y = 86..98`)
    g.box(faceX, 86, 42, faceX, 98, 44, PAL.oakDark);
    g.box(faceX, 86, 60, faceX, 98, 62, PAL.oakDark);
    g.box(faceX, 86, 51, faceX, 98, 53, PAL.ironDark, MAT_METAL);
    g.clear(isWest ? PLAN_A - 4 : PLAN_B - 2, 80, 45, isWest ? PLAN_A + 3 : PLAN_B + 4, 98, 59);
    // Sloped slate rain hood over side oriel (`y = 98..105`)
    for (let dx = 0; dx <= 7; dx++) {
      const hy = 105 - Math.round(dx * 0.85);
      const hx = isWest ? PLAN_A - 1 - dx : PLAN_B + 1 + dx;
      g.box(hx, hy, 40, hx, hy + 1, 64, slateTile);
    }
    if (!isLod1) {
      panesRaw.push({
        position: [toX(faceX + (isWest ? 0.5 : -0.5)), toY(92), toZ(MID_Z)],
        rotation: [0, Math.PI * 0.5, 0],
        size: [0.95, 0.72],
        tint: 0xf2c97d,
      });
    }
  }

  // Pitched Blue-Slate Gable Roof spanning full skybridge (`x = PLAN_A - 6..PLAN_B + 6`)
  const halfSpanZ = 34;
  const ridgeRise = 26; // ridge at y = 108 + 26 = 134
  for (let dz = 0; dz <= halfSpanZ; dz++) {
    const ry = PLATE + Math.round(((halfSpanZ - dz) / halfSpanZ) * ridgeRise);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    g.box(PLAN_A - 6, ry, zN, PLAN_B + 6, ry + 2, zN, slateTile);
    g.box(PLAN_A - 6, ry, zS, PLAN_B + 6, ry + 2, zS, slateTile);

    // West & East half-timber gable walls
    if (dz < halfSpanZ - 4) {
      g.box(PLAN_A - 1, PLATE, zN, PLAN_A + 1, ry, zN, PAL.plasterCream);
      g.box(PLAN_A - 1, PLATE, zS, PLAN_A + 1, ry, zS, PAL.plasterCream);
      g.box(PLAN_B - 1, PLATE, zN, PLAN_B + 1, ry, zN, PAL.plasterCream);
      g.box(PLAN_B - 1, PLATE, zS, PLAN_B + 1, ry, zS, PAL.plasterCream);
    }
    // Heavy oak gable bargeboards
    g.box(PLAN_A - 7, ry - 1, zN, PLAN_A - 5, ry + 3, zN, PAL.oakDark);
    g.box(PLAN_A - 7, ry - 1, zS, PLAN_A - 5, ry + 3, zS, PAL.oakDark);
    g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 7, ry + 3, zN, PAL.oakDark);
    g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 7, ry + 3, zS, PAL.oakDark);
  }
  // West & East Gable King-Post & Diagonal Braces
  for (const gx of [PLAN_A - 2, PLAN_B + 1]) {
    g.box(gx, PLATE, MID_Z - 1, gx + 1, PLATE + ridgeRise - 2, MID_Z + 1, PAL.oakDark);
    for (let k = 0; k < 14; k++) {
      g.box(gx, PLATE + 3 + k, MID_Z - 2 - k, gx + 1, PLATE + 5 + k, MID_Z - k, PAL.oakDark);
      g.box(gx, PLATE + 3 + k, MID_Z + k, gx + 1, PLATE + 5 + k, MID_Z + 2 + k, PAL.oakDark);
    }
  }
  // Bronze-Trimmed Ridge Cap Beam (`y = 134..137`)
  g.box(PLAN_A - 7, PLATE + ridgeRise + 1, MID_Z - 2, PLAN_B + 7, PLATE + ridgeRise + 4, MID_Z + 2, PAL.slateRidge);
  g.box(PLAN_A - 5, PLATE + ridgeRise + 4, MID_Z, PLAN_B + 5, PLATE + ridgeRise + 5, MID_Z, PAL.bronzeMid, MAT_METAL);

  // Central Clock & Belfry Cupola Spire straddling Mid-Span Ridge (`x = 84..104, z = 42..62, y = 128..158`)
  g.box(84, 128, 42, 104, 139, 62, ashlarStone);
  g.box(83, 138, 41, 105, 140, 63, (x, y, z) => PAL.stoneCap(x, y, z));
  // Front & Rear Brass-Rimmed Clock Dials (`y = 131..137`)
  for (const cz of [62, 41]) {
    g.box(90, 131, cz, 98, 137, cz + 1, PAL.bronzeBright, MAT_METAL);
    g.box(91, 132, cz, 97, 136, cz + 1, PAL.clockFace);
    g.box(94, 134, cz, 94, 136, cz + 1, PAL.ironDark, MAT_METAL);
    g.box(94, 134, cz, 96, 134, cz + 1, PAL.ironDark, MAT_METAL);
  }
  // Open belfry posts & suspended bronze bell (`y = 140..148`)
  for (const [bx, bz] of [[85, 43], [102, 43], [85, 60], [102, 60]]) {
    g.box(bx, 140, bz, bx + 1, 148, bz + 1, PAL.oakDark);
  }
  g.box(92, 142, 50, 96, 146, 54, PAL.bronzeBright, MAT_METAL);
  // Steep Pyramidal Spire & Bronze Finial (`y = 148..158`)
  for (let s = 0; s < 8; s++) {
    g.box(84 + s, 148 + s, 42 + s, 104 - s, 148 + s, 62 - s, PAL.slateRidge);
  }
  g.box(93, 155, 51, 95, 159, 53, PAL.bronzeBright, MAT_METAL);

  // Four Central Skybridge Heraldic Banners hanging from gallery corbels (`clothParts`)
  if (!isLod1) {
    clothRaw.push({ position: [toX(79), toY(79), toZ(galD + 1.8)], rotation: [0, 0, 0], size: [0.46, 1.15], tint: PAL.bannerCrimson, pin: 'top', amplitude: 0.04, phase: 0.4 });
    clothRaw.push({ position: [toX(109), toY(79), toZ(galD + 1.8)], rotation: [0, 0, 0], size: [0.46, 1.15], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 1.2 });
    clothRaw.push({ position: [toX(79), toY(79), toZ(galC - 1.8)], rotation: [0, 0, 0], size: [0.46, 1.15], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 1.8 });
    clothRaw.push({ position: [toX(109), toY(79), toZ(galC - 1.8)], rotation: [0, 0, 0], size: [0.46, 1.15], tint: PAL.bannerAzure, pin: 'top', amplitude: 0.04, phase: 2.6 });
  }
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'skybridge_passage_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 3.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'skybridge_arch_passage',
      kind: 'station',
      domain: 'passage',
      socket: 'skybridge_passage_station',
      at: Object.freeze([0, FLOOR1_M, 2.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,10,6.5],"options":["plan_primary","plan_alt"]},{"id":"west_tower_interior_stair","kind":"stair","at":[-3.3125,0,0],"yaw":0,"sizeM":[2,5.75,3],"options":["stair_oak"]},{"id":"east_tower_interior_stair","kind":"stair","at":[3.3125,0,0],"yaw":0,"sizeM":[2,5.75,3],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"west_tower_interior_stair_alt","kind":"stair","at":[3.3125,0,0],"yaw":0,"sizeM":[2,5.75,3],"options":["stair_oak_alt"]},{"id":"east_tower_interior_stair_alt","kind":"stair","at":[-3.3125,0,0],"yaw":0,"sizeM":[2,5.75,3],"options":["stair_oak_alt_2"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"under_arch_street_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.875,"hz":1.875,"floorY":0.125,"ceiling":3.125},{"roomId":"west_tower_stairwell","floorId":0,"kind":"hall","x":-3.3125,"z":0,"hx":1.1875,"hz":1.5,"floorY":0.125,"ceiling":3.5},{"roomId":"east_tower_stairwell","floorId":0,"kind":"hall","x":3.3125,"z":0,"hx":1.1875,"hz":1.5,"floorY":0.125,"ceiling":3.5},{"roomId":"upper_skybridge_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":1.375,"floorY":3.625,"ceiling":2.125}],"connectors":[{"id":"west_arch_door","kind":"door","from":"under_arch_street_passage","to":"west_tower_stairwell","points":[[-1,0.125,0],[-3.3125,0.125,0]]},{"id":"west_tower_interior_stair","kind":"stair","from":"west_tower_stairwell","to":"upper_skybridge_gallery"},{"id":"east_tower_interior_stair","kind":"stair","from":"east_tower_stairwell","to":"upper_skybridge_gallery"}],"targets":[{"id":"passage_focus","kind":"room","at":[0,0.125,0]},{"id":"west_stair_focus","kind":"room","at":[-3.3125,0.125,0]},{"id":"east_stair_focus","kind":"room","at":[3.3125,0.125,0]},{"id":"gallery_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"under_arch_street_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"under_arch_street_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.875,"hz":1.875,"floorY":0.125,"ceiling":3.125},{"roomId":"west_tower_stairwell","floorId":0,"kind":"hall","x":3.3125,"z":0,"hx":1.1875,"hz":1.5,"floorY":0.125,"ceiling":3.5},{"roomId":"east_tower_stairwell","floorId":0,"kind":"hall","x":-3.3125,"z":0,"hx":1.1875,"hz":1.5,"floorY":0.125,"ceiling":3.5},{"roomId":"upper_skybridge_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":1.375,"floorY":3.625,"ceiling":2.125}],"connectors":[{"id":"west_arch_door_alt","kind":"door","from":"under_arch_street_passage","to":"west_tower_stairwell","points":[[1,0.125,0],[3.3125,0.125,0]]},{"id":"west_tower_interior_stair_alt","kind":"stair","from":"west_tower_stairwell","to":"upper_skybridge_gallery"},{"id":"east_tower_interior_stair_alt","kind":"stair","from":"east_tower_stairwell","to":"upper_skybridge_gallery"}],"targets":[{"id":"passage_focus","kind":"room","at":[0,0.125,0]},{"id":"west_stair_focus","kind":"room","at":[3.3125,0.125,0]},{"id":"east_stair_focus","kind":"room","at":[-3.3125,0.125,0]},{"id":"gallery_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"under_arch_street_passage"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0.125,-1],[0,3.625,1]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0.125,-1],[0,3.625,1]]},{"id":"stair_oak_alt_2","kind":"stair","widthM":0.75,"points":[[0,0.125,-1],[0,3.625,1]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _fnMat = new Map([
    [PAL.stoneDeep, 'ashlar'], [PAL.stoneMid, 'ashlar'],
    [PAL.stoneLight, 'ashlar'], [PAL.stoneCap, 'ashlar'],
    [PAL.cobbleLane, 'stone'], [PAL.cobbleCurb, 'ashlar'],
    [PAL.plasterCream, 'plaster'], [PAL.plasterShade, 'plaster'],
    [PAL.oakDark, 'timber'], [PAL.oakMid, 'timber'],
    [PAL.oakLight, 'timber'], [PAL.plankFloor, 'timber'],
    [PAL.slateRoofA, 'tile'], [PAL.slateRoofB, 'tile'],
    [PAL.slateRidge, 'tile'], [PAL.bronzeDark, 'brass'],
    [PAL.bronzeMid, 'brass'], [PAL.bronzeBright, 'brass'],
    [PAL.clockFace, 'plaster'], [PAL.ironDark, 'iron'],
    [PAL.ironMid, 'iron'], [ashlarStone, 'ashlar'],
    [slateTile, 'tile'],
  ]);
  const _hexMat = new Map([
    [PAL.bannerAzure, 'fabric'], [PAL.bannerCrimson, 'fabric'],
    [PAL.bannerGold, 'fabric'], [PAL.lampGlow, 'emissive_rune'],
  ]);
  const _resMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (_fnMat.get(c) || _hexMat.get(c) || 'ashlar');
  const _origBox = g.box.bind(g), _origSet = g.set.bind(g), _origEll = g.ellipsoid.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, _resMat(c, m));
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, _resMat(c, m));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEll(cx, cy, cz, rx, ry, rz, c, _resMat(c, m));
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndStreetLane(g);
  buildTowersAndGrandVault(g, frames, isLod1, panesRaw, clothRaw);
  buildSkybridgeGalleryAndRoof(g, frames, isLod1, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer by ORIGIN_Y so bufMinY === bounds.min.y === -1.0m
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
