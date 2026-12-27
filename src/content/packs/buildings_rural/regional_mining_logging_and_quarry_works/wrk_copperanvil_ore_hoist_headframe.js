/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/wrk_copperanvil_ore_hoist_headframe.js
 * Copperanvil Ore Hoist Headframe (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.00m W x 7.40m H x 5.00m D -> 120 x 148 x 100 vox occupied):
 * - Stepped terracotta-canyon sandstone terrace plinth with dry timber-cribbed mineshaft collar pit
 * - Towering 4-post battered dark-timber and riveted forged-iron headframe with X-bracing & backstays
 * - Overhead gantry deck, iron safety railing, cage ladder, and twin spoked brass sheave pulley wheel
 * - Taut 6-connected iron hoist chain & haul cable suspending an iron-bound ore-skip bucket heaped with ore
 * - Inclined timber ore-sorting chute feeding a stone tailings bin with copper-iron ore nuggets
 * - Rear terracotta-roofed winch-engine shelter with winding drum, flywheel, dry barrel & canvas tarp
 * - Mine-cart stub rails and tall glowing amber safety-lantern post (`emissive_rune`)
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
  drawBollardLantern,
  drawDryBarrel,
  drawHangingLantern,
  drawHoistChain6,
  drawSpokedWheel6,
  drawWallLantern,
  fillBox,
  fillCylinderX,
  fillEllipsoid,
  finishWorksiteHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './worksite_helpers.js';

export const entryId = 'wrk_copperanvil_ore_hoist_headframe';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed shaft-deck approach lane

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'forged_metal',
  'iron',
  'brass',
  'tile',
  'soil',
  'sand',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sump_mineshaft_collar_pit',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.45, z: -0.3 }),
    rimY: 0.8,
    capacityLiters: 1450,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'barrel_winch_coolant_dry',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.15, y: 1.05, z: 1.5 }),
    rimY: 1.35,
    capacityLiters: 160,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawOreMound(g, cx, baseY, cz, rx, ry, rz, stoneFn, copperFn, ironOreFn, soilFn) {
  for (let dy = 0; dy <= ry; dy += 1) {
    const t = dy / Math.max(1, ry);
    const scale = Math.max(0.18, 1 - t * 0.82);
    const curRx = Math.ceil(rx * scale);
    const curRz = Math.ceil(rz * scale);
    for (let dz = -curRz; dz <= curRz; dz += 1) {
      for (let dx = -curRx; dx <= curRx; dx += 1) {
        const d2 = (dx * dx) / Math.max(1, (rx * scale) ** 2) + (dz * dz) / Math.max(1, (rz * scale) ** 2);
        const hNoise = (hash2(cx + dx, cz + dz, 409) - 0.5) * 0.25;
        if (d2 > 1.0 + hNoise) continue;
        const px = cx + dx;
        const py = baseY + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const r = hash3(px, py, pz, 419);
        if (dy === 0 && d2 > 0.72) {
          g.set(px, py, pz, soilFn(px, py, pz), 'soil');
        } else if (r > 0.76) {
          g.set(px, py, pz, copperFn(px, py, pz), 'brass');
        } else if (r > 0.56) {
          g.set(px, py, pz, ironOreFn(px, py, pz), 'iron');
        } else {
          g.set(px, py, pz, stoneFn(px, py, pz), 'stone');
        }
      }
    }
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..123 (120 = 6.00m), Y = 0..147 (148 = 7.40m), Z = 4..103 (100 = 5.00m)
  const g = new VoxelCraftGrid(128, 154, 108, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 123;
  const zMin = 4;
  const zMax = 103;
  const cx = 64;
  const cz = 54;

  // Cause-driven terracotta canyon, creosote timber & forged iron painters
  const canyonRock = (x, y, z) => {
    const strata = Math.sin(y * 0.28 + Math.sin(x * 0.08 + z * 0.07) * 1.4) * 0.5 + 0.5;
    const base = lerpColorHex(0x8c442d, 0xb86643, strata);
    return shadeColorHex(base, 0.88 + hash3(x >> 1, y >> 1, z >> 1, 503) * 0.16);
  };
  const sandstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xc2774b,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x7a4227,
    variation: 0.08,
    seed: 509,
  }), y <= 6 ? 0.88 : 1.0);
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc88154,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x824c2e,
    variation: 0.07,
    seed: 521,
  });
  const darkTimber = paint('timber', 0x4b3222, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const warmTimber = paint('timber', 0x6c462b, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 });
  const cutEnd = paint('endgrain', 0x9b6d41, { variance: 0.08 });
  const forgedPlate = (x, y, z) => {
    const rivet = (x % 4 === 1 && y % 4 === 1) || (z % 4 === 1 && y % 4 === 1);
    if (rivet) return 0x5c6066;
    return paint('metal', 0x2a2d33, x, y, z, { variance: 0.06 });
  };
  const ironFn = paint('metal', 0x3b4047, { variance: 0.07 });
  const ironBright = (x, y, z) => shadeColorHex(ironFn(x, y, z), 1.18);
  const brassFn = (x, y, z) => lerpColorHex(0xb87a24, 0xf0c960, Math.sin(x * 0.25 + y * 0.3 + z * 0.25) * 0.5 + 0.5);
  const copperOre = (x, y, z) => lerpColorHex(0xb85828, 0xe89042, hash3(x >> 1, y >> 1, z >> 1, 523));
  const roofTile = paint('tile', 0x9e432b, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const soilFn = (x, y, z) => lerpColorHex(0x6e3a24, 0x8e5034, hash3(x >> 1, y >> 1, z >> 1, 541));
  const sandFn = (x, y, z) => lerpColorHex(0xd4a46a, 0xbc864c, hash2(x >> 1, z >> 1, 547));
  const canvasFn = (x, y, z) => {
    const stripe = (x + z) % 8 < 4;
    return stripe ? paint('silk', 0xc9b48d, x, y, z, { variance: 0.05 }) : paint('silk', 0x91402b, x, y, z, { variance: 0.05 });
  };
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.4) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0ad : p > 0.3 ? 0xffb83e : 0xde781e;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Terracotta-Canyon Plinth, Apron & Dry Mineshaft Collar Pit (y = 0..15)
  // ---------------------------------------------------------------------------
  fillBox(g, 10, 0, 10, 118, 11, 98, canyonRock, 'stone');
  fillBox(g, 12, 12, 12, 116, 15, 96, sandstoneXZ, 'ashlar');
  // Dressed beveled sandstone edge courses wrapping terrace rim
  fillBox(g, 10, 12, 10, 118, 15, 11, sandstoneXY, 'ashlar');
  fillBox(g, 10, 12, 97, 118, 15, 98, sandstoneXY, 'ashlar');
  fillBox(g, 10, 12, 12, 11, 15, 96, sandstoneXY, 'ashlar');
  fillBox(g, 117, 12, 12, 118, 15, 96, sandstoneXY, 'ashlar');

  // Cardinal footprint grounding pads organically blended inside exact X=4..123, Z=4..103 bounds
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonRock, 'stone');
  fillBox(g, xMin, 0, cz - 8, 11, 3, cz + 7, sandFn, 'sand');
  fillEllipsoid(g, xMin + 5, 2, cz, 5, 3, 7, canyonRock, 'stone');
  fillBox(g, 117, 0, cz - 8, xMax, 3, cz + 7, sandFn, 'sand');
  fillEllipsoid(g, xMax - 5, 2, cz, 5, 3, 7, canyonRock, 'stone');
  fillBox(g, cx - 10, 0, zMin, cx + 9, 3, 11, sandstoneXZ, 'ashlar');
  fillBox(g, cx - 10, 0, 97, cx + 9, 3, zMax, sandFn, 'sand');
  fillEllipsoid(g, cx, 2, zMax - 5, 8, 3, 5, canyonRock, 'stone');
  fillEllipsoid(g, cx - 18, 2, 99, 6, 3, 4, sandFn, 'sand');
  fillEllipsoid(g, cx + 18, 2, 99, 6, 3, 4, sandFn, 'sand');

  // Canyon sand drifts hugging base corners
  fillEllipsoid(g, 14, 2, 14, 7, 3, 6, sandFn, 'sand');
  fillEllipsoid(g, 112, 2, 14, 8, 3, 6, sandFn, 'sand');
  fillEllipsoid(g, 16, 2, 94, 8, 3, 7, sandFn, 'sand');
  fillEllipsoid(g, 112, 2, 92, 9, 4, 7, sandFn, 'sand');

  // Carve dry vertical mineshaft collar pit (ZERO static water inside!)
  const pitX0 = 50;
  const pitX1 = 78;
  const pitZ0 = 34;
  const pitZ1 = 62;
  g.clearBox(pitX0, 3, pitZ0, pitX1, 16, pitZ1);
  // Thick timber cribbing framing the recessed dry shaft walls
  for (let y = 3; y <= 15; y += 3) {
    fillBox(g, pitX0, y, pitZ0, pitX1, y + 1, pitZ0 + 1, darkTimber, 'timber');
    fillBox(g, pitX0, y, pitZ1 - 1, pitX1, y + 1, pitZ1, darkTimber, 'timber');
    fillBox(g, pitX0, y, pitZ0 + 2, pitX0 + 1, y + 1, pitZ1 - 2, darkTimber, 'timber');
    fillBox(g, pitX1 - 1, y, pitZ0 + 2, pitX1, y + 1, pitZ1 - 2, darkTimber, 'timber');
  }
  // Raised ashlar safety curb along East/West sides (keeping front South portal open!)
  fillBox(g, pitX0 - 3, 16, pitZ0 - 2, pitX0, 19, pitZ1 + 2, sandstoneXY, 'ashlar');
  fillBox(g, pitX1, 16, pitZ0 - 2, pitX1 + 3, 19, pitZ1 + 2, sandstoneXY, 'ashlar');
  fillBox(g, pitX0, 16, pitZ1, pitX1, 19, pitZ1 + 3, sandstoneXY, 'ashlar');
  // Timber endgrain sill beams flanking South approach mouth
  fillBox(g, pitX0 - 2, 16, pitZ0 - 2, pitX0 + 1, 17, pitZ0 + 1, cutEnd, 'endgrain');
  fillBox(g, pitX1 - 1, 16, pitZ0 - 2, pitX1 + 2, 17, pitZ0 + 1, cutEnd, 'endgrain');

  // Front approach steps & flush iron mine-cart rails (South apron z = 4..34)
  fillBox(g, cx - 12, 0, zMin + 1, cx + 11, 5, 11, sandstoneXZ, 'ashlar');
  fillBox(g, cx - 10, 6, 8, cx + 9, 10, 11, sandstoneXZ, 'ashlar');
  fillBox(g, cx - 8, 11, 11, cx + 7, 15, 13, sandstoneXZ, 'ashlar');
  // Narrow iron stub rails inlaid flush at y = 16 outside walk lane center (leaving wide portal clear)
  for (let z = 14; z <= 32; z += 4) {
    fillBox(g, 52, 15, z, 75, 15, z + 1, warmTimber, 'timber');
  }
  fillBox(g, 53, 16, 14, 54, 16, 33, ironBright, 'iron');
  fillBox(g, 73, 16, 14, 74, 16, 33, ironBright, 'iron');

  // ---------------------------------------------------------------------------
  // 2. Massive Stone Footing Piers & Battered 4-Post Timber Headframe (y = 16..115)
  // ---------------------------------------------------------------------------
  const legBases = [
    [43, 28, 50, 40], // Front-West -> Crown Front-West
    [81, 28, 74, 40], // Front-East -> Crown Front-East
    [43, 64, 50, 52], // Rear-West  -> Crown Rear-West
    [81, 64, 74, 52], // Rear-East  -> Crown Rear-East
  ];
  for (const [bx, bz, tx, tz] of legBases) {
    fillBox(g, bx - 3, 16, bz - 3, bx + 6, 22, bz + 6, sandstoneXY, 'ashlar');
    fillBox(g, bx - 2, 23, bz - 2, bx + 5, 25, bz + 5, forgedPlate, 'forged_metal');
    drawBeam6(g, bx, 23, bz, tx, 114, tz, darkTimber, 'timber', 3, 2, 3);
    // Forged-metal iron corner collar straps every 22 voxels
    for (const t of [0.22, 0.48, 0.74, 0.94]) {
      const rx = Math.round(bx + (tx - bx) * t);
      const ry = Math.round(23 + (114 - 23) * t);
      const rz = Math.round(bz + (tz - bz) * t);
      fillBox(g, rx - 1, ry, rz - 1, rx + 4, ry + 3, rz + 4, forgedPlate, 'forged_metal');
    }
  }

  // Heavy angled rear backstay A-frame struts anchored to stone deadman piers (z = 86..94)
  for (const [sx, tx, bx] of [[50, 50, 45], [74, 74, 79]]) {
    fillBox(g, bx - 3, 16, 84, bx + 6, 26, 94, sandstoneXY, 'ashlar');
    fillBox(g, bx - 2, 27, 86, bx + 5, 29, 92, forgedPlate, 'forged_metal');
    drawBeam6(g, tx, 110, 52, bx, 27, 87, darkTimber, 'timber', 3, 2, 3);
    // Intermediate tie strut linking backstay back to rear tower leg
    drawBeam6(g, Math.round((tx + bx) * 0.5), 68, 70, sx, 68, 57, darkTimber, 'timber', 2, 2, 2);
  }
  // Horizontal cross-beam uniting backstay piers
  fillBox(g, 45, 52, 74, 82, 55, 77, darkTimber, 'timber');
  fillBox(g, 47, 84, 62, 80, 87, 65, darkTimber, 'timber');

  // Horizontal cross-girts & X-bracing on West, East, and Rear tower bays
  // (Front South face stays OPEN below y = 56 for unobstructed shaft-deck entry!)
  for (const gy of [56, 84, 108]) {
    const frac = (gy - 23) / (114 - 23);
    const fxW = Math.round(43 + 7 * frac);
    const fxE = Math.round(81 - 7 * frac);
    const fzS = Math.round(28 + 12 * frac);
    const fzN = Math.round(64 - 12 * frac);
    // Front girt (starts at y = 56 leaving 40-vox high portal clearance!)
    fillBox(g, fxW, gy, fzS, fxE + 3, gy + 3, fzS + 3, darkTimber, 'timber');
    // Rear girt
    fillBox(g, fxW, gy, fzN, fxE + 3, gy + 3, fzN + 3, darkTimber, 'timber');
    // West & East girts
    fillBox(g, fxW, gy, fzS, fxW + 3, gy + 3, fzN + 3, darkTimber, 'timber');
    fillBox(g, fxE, gy, fzS, fxE + 3, gy + 3, fzN + 3, darkTimber, 'timber');
    // Forged gusset plates at girt corners
    for (const gx of [fxW - 1, fxE]) {
      for (const gz of [fzS - 1, fzN]) {
        fillBox(g, gx, gy - 1, gz, gx + 4, gy + 4, gz + 4, forgedPlate, 'forged_metal');
      }
    }
  }
  // X-bracing in upper front bay (y = 58..108), rear bays, and side bays
  drawBeam6(g, 46, 59, 34, 78, 84, 37, darkTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 78, 59, 34, 46, 84, 37, darkTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 48, 87, 37, 76, 108, 40, darkTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 76, 87, 37, 48, 108, 40, darkTimber, 'timber', 1, 1, 1);
  // Side & rear X-braces
  for (const sideX of [44, 80]) {
    drawBeam6(g, sideX, 25, 32, sideX, 56, 62, darkTimber, 'timber', 1, 1, 1);
    drawBeam6(g, sideX, 56, 32, sideX, 25, 62, darkTimber, 'timber', 1, 1, 1);
    drawBeam6(g, sideX + 2, 59, 36, sideX + 2, 84, 58, darkTimber, 'timber', 1, 1, 1);
    drawBeam6(g, sideX + 2, 84, 36, sideX + 2, 59, 58, darkTimber, 'timber', 1, 1, 1);
  }
  drawBeam6(g, 48, 59, 58, 76, 84, 58, darkTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 76, 59, 58, 48, 84, 58, darkTimber, 'timber', 1, 1, 1);

  // Overhead gantry deck platform (y = 112..115) leaving central cable slot clear
  fillBox(g, 43, 112, 33, 84, 115, 62, warmTimber, 'timber');
  g.clearBox(57, 112, 42, 71, 116, 56);
  // Exposed timber endgrain joists projecting past gantry deck
  for (let x = 44; x <= 84; x += 6) {
    fillBox(g, x, 111, 31, x + 2, 113, 33, cutEnd, 'endgrain');
    fillBox(g, x, 111, 62, x + 2, 113, 64, cutEnd, 'endgrain');
  }
  // Iron safety railing around crown gantry (2-vox thick for LOD1 survival!)
  for (const [rx, rz] of [[44, 34], [64, 34], [83, 34], [44, 60], [83, 60], [44, 47], [83, 47]]) {
    fillBox(g, rx, 116, rz, rx + 1, 126, rz + 1, ironFn, 'iron');
  }
  fillBox(g, 44, 125, 34, 84, 126, 35, ironFn, 'iron');
  fillBox(g, 44, 125, 60, 84, 126, 61, ironFn, 'iron');
  fillBox(g, 44, 125, 34, 45, 126, 61, ironFn, 'iron');
  fillBox(g, 83, 125, 34, 84, 126, 61, ironFn, 'iron');

  // Vertical iron safety ladder climbing East leg up to gantry deck
  fillBox(g, 87, 16, 44, 88, 118, 45, ironFn, 'iron');
  fillBox(g, 87, 16, 51, 88, 118, 52, ironFn, 'iron');
  for (let ly = 20; ly <= 116; ly += 6) {
    fillBox(g, 87, ly, 45, 88, ly + 1, 51, ironBright, 'iron');
  }
  // Tie brackets bonding ladder cleanly to East tower leg
  for (const ly of [32, 56, 84, 112]) {
    fillBox(g, 76, ly, 44, 87, ly + 2, 46, forgedPlate, 'forged_metal');
    fillBox(g, 76, ly, 50, 87, ly + 2, 52, forgedPlate, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 3. Overhead A-Frame Pillow Blocks & Hero Spoked Brass Sheave Pulley Wheel
  // ---------------------------------------------------------------------------
  const wheelY = 128;
  const wheelZ = 48;
  // Twin A-frame bearing mounts cradling wheel axle along X
  for (const bx of [54, 72]) {
    drawBeam6(g, bx, 115, 36, bx, wheelY + 2, wheelZ - 1, darkTimber, 'timber', 3, 2, 3);
    drawBeam6(g, bx, 115, 58, bx, wheelY + 2, wheelZ - 1, darkTimber, 'timber', 3, 2, 3);
    fillBox(g, bx - 1, wheelY - 3, wheelZ - 4, bx + 4, wheelY + 4, wheelZ + 4, forgedPlate, 'forged_metal');
    fillBox(g, bx, wheelY - 2, wheelZ - 2, bx + 3, wheelY + 3, wheelZ + 2, brassFn, 'brass');
  }
  // Overhead steel cross-lintel cap spanning the twin pillow blocks up to y = 147 (7.40m!)
  fillBox(g, 53, 144, wheelZ - 2, 75, 145, wheelZ + 2, forgedPlate, 'forged_metal');
  drawBeam6(g, 54, wheelY + 2, wheelZ - 1, 54, 144, wheelZ - 1, forgedPlate, 'forged_metal', 2, 1, 2);
  drawBeam6(g, 72, wheelY + 2, wheelZ - 1, 72, 144, wheelZ - 1, forgedPlate, 'forged_metal', 2, 1, 2);
  // Central brass lightning finial / survey spire peaking cleanly at y = 147 (even-odd aligned!)
  fillBox(g, 62, 144, wheelZ - 2, 65, 147, wheelZ + 1, brassFn, 'brass');
  // Continuous iron axle shaft through brass pulley hub
  fillCylinderX(g, 52, 76, wheelY, wheelZ, 2.2, ironBright, 'iron');
  // Hero grooved brass spoked sheave wheel (radius 13 -> y = 115..141)
  drawSpokedWheel6(g, 64, wheelY, wheelZ, 13, 'x', 8, brassFn, 'brass', ironFn, 'iron', brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Taut Hoist Cable, 6-Connected Iron Chain & Ore-Skip Bucket
  // ---------------------------------------------------------------------------
  // Rear winding drum seated inside winch house
  fillCylinderX(g, 52, 76, 30, 82, 5.2, ironFn, 'iron');
  fillCylinderX(g, 50, 52, 30, 82, 6.8, forgedPlate, 'forged_metal');
  fillCylinderX(g, 76, 78, 30, 82, 6.8, forgedPlate, 'forged_metal');
  // Wrapped steel rope coils across drum
  for (let wx = 55; wx <= 73; wx += 3) {
    fillCylinderX(g, wx, wx + 1, 30, 82, 5.7, ironBright, 'iron');
  }
  // Inclined taut haul cable from drum top to sheave rim top
  drawBeam6(g, 63, 35, 81, 63, wheelY + 12, wheelZ + 3, ironBright, 'iron', 1, 1, 1);
  // Vertical taut 6-connected chain descending from sheave center to ore-skip bail yoke
  drawHoistChain6(g, 63, 66, wheelY + 12, wheelZ - 1, ironFn, ironBright);
  // Flared iron bail yoke & shackles clutching the riveted ore-skip bucket
  drawBeam6(g, 63, 67, wheelZ - 1, 56, 60, wheelZ - 1, ironBright, 'iron', 1, 1, 1);
  drawBeam6(g, 63, 67, wheelZ - 1, 71, 60, wheelZ - 1, ironBright, 'iron', 1, 1, 1);
  fillBox(g, 61, 65, wheelZ - 2, 66, 68, wheelZ + 1, brassFn, 'brass');

  // Suspended iron-bound riveted ore-skip bucket (mid-hoist y = 46..61)
  fillBox(g, 56, 46, 40, 72, 60, 56, ironFn, 'iron');
  g.clearBox(58, 49, 42, 70, 61, 54);
  // Heavy forged corner straps & horizontal riveted reinforcing hoops
  for (const [bx, bz] of [[55, 39], [71, 39], [55, 55], [71, 55]]) {
    fillBox(g, bx, 46, bz, bx + 2, 60, bz + 2, forgedPlate, 'forged_metal');
  }
  fillBox(g, 55, 46, 39, 73, 48, 57, forgedPlate, 'forged_metal');
  g.clearBox(58, 49, 42, 70, 50, 54);
  fillBox(g, 55, 54, 39, 73, 55, 57, forgedPlate, 'forged_metal');
  g.clearBox(58, 54, 42, 70, 55, 54);
  // Brass load plate on South face of skip bucket
  fillBox(g, 61, 50, 39, 67, 53, 39, brassFn, 'brass');
  // Heaped copper-iron ore nuggets inside suspended skip bucket
  drawOreMound(g, 64, 49, 48, 5.5, 9, 5.5, canyonRock, copperOre, ironBright, soilFn);

  // ---------------------------------------------------------------------------
  // 5. Rear Winch-Engine Shelter Pavilion & Dry Coolant Barrel
  // ---------------------------------------------------------------------------
  // Timber posts anchored cleanly to plinth
  for (const [px, pz] of [[42, 72], [84, 72], [42, 92], [84, 92]]) {
    fillBox(g, px, 16, pz, px + 3, 48, pz + 3, darkTimber, 'timber');
  }
  // Low stone winch engine bearing walls
  fillBox(g, 48, 16, 79, 52, 34, 85, sandstoneXY, 'ashlar');
  fillBox(g, 76, 16, 79, 80, 34, 85, sandstoneXY, 'ashlar');
  // Hand-crank spoked flywheel mounted on East side of drum shaft
  fillCylinderX(g, 76, 86, 30, 82, 1.5, ironBright, 'iron');
  drawSpokedWheel6(g, 85, 30, 82, 8, 'x', 6, forgedPlate, 'forged_metal', ironFn, 'iron', brassFn, 'brass');
  // Terracotta sloped shed roof over winch shelter
  for (let z = 68; z <= 96; z += 1) {
    const ry = 46 + Math.round((z - 68) * 0.42);
    fillBox(g, 38, ry - 1, z, 88, ry, z, darkTimber, 'timber');
    fillBox(g, 38, ry + 1, z, 88, ry + 2, z, roofTile, 'tile');
  }
  // Back wall masonry curtain with recessed timber pilasters, iron-louvered vent & brass nameplate
  fillBox(g, 44, 16, 92, 84, 46, 94, sandstoneXY, 'ashlar');
  for (const px of [52, 74]) {
    fillBox(g, px, 16, 94, px + 2, 46, 95, darkTimber, 'timber');
  }
  // Stepped sandstone sill & recessed dark louver vent window centered on rear facade
  fillBox(g, 56, 26, 94, 72, 27, 96, sandstoneXZ, 'ashlar');
  fillBox(g, 57, 28, 94, 71, 40, 95, darkTimber, 'timber');
  g.clearBox(59, 30, 93, 69, 38, 95);
  for (let ly = 31; ly <= 37; ly += 2) {
    fillBox(g, 59, ly, 93, 69, ly, 94, ironFn, 'iron');
  }
  fillBox(g, 56, 40, 94, 72, 42, 96, forgedPlate, 'forged_metal');
  // Small glowing safety lantern mounted cleanly on rear wall
  drawWallLantern(g, 48, 38, 95, 1, ironFn, brassFn, glowFn);
  // Riveted copperanvil foundry emblem bar under eave
  fillBox(g, 58, 19, 95, 70, 23, 95, brassFn, 'brass');
  // Pinned weathered striped canvas dust tarp hanging across West shelter bay
  fillBox(g, 40, 28, 74, 42, 46, 90, canvasFn, 'fabric');
  // Dry iron-hooped barrel tucked neatly beneath winch overhang
  drawDryBarrel(g, 41, 16, 84, 11, 4.2, warmTimber, ironFn);
  // Warm amber wall lantern on front-East winch house post
  drawWallLantern(g, 85, 38, 71, -1, ironFn, brassFn, glowFn);

  // ---------------------------------------------------------------------------
  // 6. Inclined Timber Ore-Sorting Chute, Tailings Bin & Safety-Lantern Post
  // ---------------------------------------------------------------------------
  // Timber trestle bents supporting sorting chute sloping Westward from tower collar
  for (const [tx, topY] of [[24, 29], [36, 38], [46, 46]]) {
    fillBox(g, tx, 16, 39, tx + 2, topY, 41, darkTimber, 'timber');
    fillBox(g, tx, 16, 53, tx + 2, topY, 55, darkTimber, 'timber');
    fillBox(g, tx, Math.min(topY - 3, 24), 41, tx + 2, Math.min(topY - 1, 26), 53, darkTimber, 'timber');
  }
  // Sloped trough bed & flared side boards carrying ore rubble into stone bin
  for (let x = 22; x <= 48; x += 1) {
    const cyFloor = 26 + Math.round((x - 22) * 0.72);
    fillBox(g, x, cyFloor, 41, x, cyFloor + 1, 53, warmTimber, 'timber');
    fillBox(g, x, cyFloor + 2, 39, x, cyFloor + 6, 40, darkTimber, 'timber');
    fillBox(g, x, cyFloor + 2, 54, x, cyFloor + 6, 55, darkTimber, 'timber');
    // Sheet-iron wear liner inside chute bed
    fillBox(g, x, cyFloor + 2, 42, x, cyFloor + 2, 52, ironFn, 'iron');
  }
  // Stone-and-timber tailings bin resting on West pad catching sorted ore
  fillBox(g, 14, 16, 34, 30, 24, 58, sandstoneXY, 'ashlar');
  g.clearBox(16, 18, 36, 28, 25, 56);
  drawOreMound(g, 22, 18, 46, 5.5, 9, 8.5, canyonRock, copperOre, ironBright, soilFn);
  // Spoil dirt mound & tightly nested stacked mine-shoring cribbing logs on East pad
  drawOreMound(g, 102, 16, 66, 9, 11, 10, canyonRock, copperOre, ironBright, soilFn);
  fillBox(g, 93, 16, 35, 95, 17, 48, warmTimber, 'timber');
  fillBox(g, 109, 16, 35, 111, 17, 48, warmTimber, 'timber');
  for (let row = 0; row < 3; row += 1) {
    const ly = 18 + row * 3;
    for (let k = 0; k < 3 - row; k += 1) {
      const lz = 36 + k * 5 + row * 2;
      fillCylinderX(g, 92, 112, ly, lz, 2.1, darkTimber, 'timber');
      fillCylinderX(g, 92, 92, ly, lz, 1.85, cutEnd, 'endgrain');
      fillCylinderX(g, 112, 112, ly, lz, 1.85, cutEnd, 'endgrain');
    }
  }

  // Towering glowing amber safety-lantern post guarding South-East haul road
  drawBollardLantern(g, 96, 16, 22, 34, darkTimber, 'timber', ironFn, brassFn, glowFn);
  // Secondary twin headframe crown safety lamps hung cleanly from gantry deck
  drawHangingLantern(g, 46, 111, 35, 3, ironFn, 'iron', brassFn, glowFn);
  drawHangingLantern(g, 80, 111, 35, 3, ironFn, 'iron', brassFn, glowFn);

  // Subtle brass ore-claim plaque & bracketed swallowtail pennant on safety-lantern post
  fillBox(g, 46, 68, 31, 56, 76, 32, brassFn, 'brass');
  fillBox(g, 98, 41, 22, 110, 42, 23, ironFn, 'iron');
  fillBox(g, 99, 32, 22, 108, 40, 23, canvasFn, 'fabric');
  fillBox(g, 108, 33, 22, 110, 35, 23, canvasFn, 'fabric');
  fillBox(g, 108, 37, 22, 110, 39, 23, canvasFn, 'fabric');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_collar_deck`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.1,
      maxZ: 2.1,
      topY: 0.8,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_south_approach_lane`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -2.15,
      maxZ: -0.85,
      topY: 0.8,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_mineshaft_dry_sump`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -1.0,
      maxZ: 0.4,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_overhead_gantry_deck`,
      minX: -1.05,
      maxX: 1.0,
      minZ: -1.05,
      maxZ: 0.4,
      topY: 5.8,
      bottomY: 5.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWorksiteHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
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
  name: '铜砧矿井绞车井架',
  nameEn: 'Copperanvil Ore Hoist Headframe',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
