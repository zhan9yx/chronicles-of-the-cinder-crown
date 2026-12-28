/**
 * @file src/content/packs/buildings_civic/ancient_aqueducts_and_colonnades/run_meadow_imperial_aqueduct_span.js
 * Meadow Imperial Aqueduct Span (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 7.30m H x 4.20m D -> 160 x 146 x 84 vox):
 * - Double-tiered weathered limestone ancient Romanesque aqueduct ruin
 * - One intact monumental round arch framing a >= 1.90m unobstructed meadow road span
 *   (X = 34..71, Y = 6..57) and one jagged fractured end-span cantilevering over
 *   fallen carved keystone rubble embedded at y = 0
 * - Three-arch upper arcade supporting a completely dry stone specus conduit trough
 *   (`forbidStaticWater: true`, zero static baked fluids) with weathered terracotta lining
 * - Lush 2-vox thick green ivy vines draped across cornices, piers, and broken arch stubs
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearRect,
  drawBeam6,
  drawDentilCornice,
  drawFallenKeystone,
  drawHangingVine6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishAqueductHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  sculptRomanesqueArch,
  tintHeight,
} from './aqueduct_helpers.js';

export const entryId = 'run_meadow_imperial_aqueduct_span';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.9; // 38 vox unobstructed (X = 34..71)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // 52 vox clear under arch springline/soffit

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'soil',
  'foliage',
  'timber',
  'brass',
  'iron',
  'tile',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `dry_conduit_trough_${entryId}`,
    role: 'dry_aqueduct_channel',
    initialMass: 0,
    dryShell: true,
    closedShell: false,
    forbidStaticWater: true,
    centerMeters: Object.freeze({ x: -1.45, y: 6.55, z: 0.0 }),
    rimY: 6.95,
    floorY: 6.3,
  }),
]);

function buildGrid() {
  // Occupied target: X = 4..163 (160 = 8.00m), Y = 0..145 (146 = 7.30m), Z = 4..87 (84 = 4.20m)
  const g = new VoxelCraftGrid(168, 152, 92, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 163;
  const zMin = 4;
  const zMax = 87;
  const cx = 84;
  const cz = 46;

  // Material painters (strictly valid paint() presets only)
  const bedrockFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x868174,
      plane: 'xy',
      courseH: 6,
      blockW: 14,
      mortarHex: 0x575247,
      variation: 0.09,
      seed: 6101,
    }),
    y, 0, 22, 0.78, 1.05
  );
  const ashlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xd4cbb6,
      plane: 'xy',
      courseH: 7,
      blockW: 15,
      mortarHex: 0x8f8672,
      variation: 0.08,
      seed: 6113,
    }),
    y, 4, 140, 0.84, 1.06
  );
  const ashlarZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xcbc2ac,
      plane: 'zy',
      courseH: 7,
      blockW: 13,
      mortarHex: 0x867d69,
      variation: 0.08,
      seed: 6121,
    }),
    y, 4, 140, 0.84, 1.05
  );
  const ashlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2b8a1,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x7e7663,
    variation: 0.09,
    seed: 6131,
  });
  const voussoirFn = (x, y, z) => tintHeight(
    paint('ashlar', 0xe2dac6, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 })(x, y, z),
    y, 20, 128, 0.9, 1.06
  );
  const keystoneFn = (x, y, z) => paint('ashlar', 0xece5d2, { plane: 'xy', courseH: 6, blockW: 8, variance: 0.05 })(x, y, z);
  const coreRubbleFn = makeToneNoise(0x8e8677, 0xa89f8c, 6143, 2);
  const limeCrustFn = paint('plaster', 0xd7d0be, { variance: 0.08 });
  const terracottaFn = paint('tile', 0xa66346, { plane: 'xz', variance: 0.08 });
  const soilFn = paint('plaster', 0x6b533b, { variance: 0.09 });
  const grassFn = makeToneNoise(0x4a7d39, 0x74a94c, 6151, 2);
  const ivyFn = makeToneNoise(0x2f6838, 0x57924a, 6163, 2);
  const ivyBrightFn = makeToneNoise(0x448543, 0x72b15a, 6173, 1);
  const wildflowerGold = makeToneNoise(0xe4c549, 0xf2df78, 6197, 1);
  const wildflowerBlue = makeToneNoise(0x6daee2, 0xa9d4f5, 6199, 1);
  const timberFn = paint('timber', 0x6d5034, { plane: 'xy', variance: 0.08 });
  const bronzeFn = paint('metal', 0xbd9348, { variance: 0.09 });
  const ironFn = paint('metal', 0x4b4f54, { variance: 0.08 });
  const runeAmberFn = (x, y, z) => lerpColorHex(0xd99b38, 0xfbe08a, 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.3));

  // 1. Undulating wildflower meadow mound & flagstone road corridor
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 79;
      const dz = (z - cz) / 41;
      const edge = 1.0 + Math.sin(x * 0.07) * 0.06 + Math.cos(z * 0.11) * 0.05;
      const dist = Math.hypot(dx, dz);
      if (dist > edge) continue;

      const inRoad = x >= 31 && x <= 74;
      let h = 3 + Math.round((1.0 - dist / edge) * 6);
      if (x > 96 && x < 146 && Math.abs(z - cz) < 28) {
        h += Math.round(hash2(x >> 2, z >> 2, 6203) * 2.4);
      }
      if (inRoad) {
        h = (z <= 8 || z >= 83) ? 1 : (z <= 14 || z >= 77) ? 3 : 5;
      }
      h = clampH(h, 1, 14);

      for (let y = 0; y <= h; y += 1) {
        if (inRoad && y >= h - 1) {
          const isRut = (Math.abs(x - 44) <= 2 || Math.abs(x - 61) <= 2) && y === h;
          g.set(x, y, z, isRut ? coreRubbleFn(x, y, z) : ashlarXZ(x, y, z), isRut ? 'stone' : 'ashlar');
        } else if (y === h && !inRoad) {
          const rocky = dist > 0.85 && hash2(x >> 1, z >> 1, 6211) > 0.6;
          g.set(x, y, z, rocky ? bedrockFn(x, y, z) : grassFn(x, y, z), rocky ? 'stone' : 'foliage');
        } else if (y === h - 1 && !inRoad) {
          g.set(x, y, z, soilFn(x, y, z), 'soil');
        } else {
          g.set(x, y, z, bedrockFn(x, y, z), 'stone');
        }
      }
    }
  }

  // Exact even-aligned cardinal ground pins (0.00% LOD0->LOD1 drift)
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, bedrockFn, 'stone');

  // 2. Three monumental battered Romanesque piers along X (centered on cz = 46)
  // West Abutment Pier: X = 12..33, Z = 32..60
  fillBox(g, 10, 0, 29, 34, 14, 63, bedrockFn, 'stone');
  fillBox(g, 12, 15, 31, 33, 46, 61, ashlarXY, 'ashlar');
  // Outer west stepped buttress ruin tail sloping down to meadow
  fillBox(g, 6, 0, 35, 11, 24, 57, bedrockFn, 'stone');
  fillBox(g, 8, 25, 37, 11, 56, 55, ashlarZY, 'ashlar');
  fillBox(g, 10, 57, 39, 13, 72, 53, ashlarZY, 'ashlar');
  // Cutwater triangular prows facing +/-Z
  for (let step = 0; step < 5; step += 1) {
    const hw = 7 - step;
    fillBox(g, 22 - hw, 0, 28 - step, 22 + hw, 34 - step * 3, 28 - step, ashlarZY, 'ashlar');
    fillBox(g, 22 - hw, 0, 64 + step, 22 + hw, 34 - step * 3, 64 + step, ashlarZY, 'ashlar');
  }
  // Molded impost capitals at springline Y = 36..39
  fillBox(g, 10, 36, 29, 34, 38, 63, voussoirFn, 'ashlar');
  fillBox(g, 11, 39, 30, 33, 39, 62, limeCrustFn, 'plaster');

  // Center Load-Bearing Pier: X = 72..95, Z = 31..61
  fillBox(g, 70, 0, 28, 97, 15, 64, bedrockFn, 'stone');
  fillBox(g, 72, 16, 31, 95, 48, 61, ashlarXY, 'ashlar');
  // Cutwater triangular prows on both front (+Z) & back (-Z) faces
  for (let step = 0; step < 6; step += 1) {
    const hw = 8 - step;
    fillBox(g, 83 - hw, 0, 27 - step, 83 + hw, 36 - step * 3, 27 - step, ashlarZY, 'ashlar');
    fillBox(g, 83 - hw, 0, 65 + step, 83 + hw, 36 - step * 3, 65 + step, ashlarZY, 'ashlar');
  }
  // Impost capital band
  fillBox(g, 70, 36, 29, 97, 38, 63, voussoirFn, 'ashlar');
  fillBox(g, 71, 39, 30, 96, 39, 62, limeCrustFn, 'plaster');
  // Recessed bronze waymarker plaque + faint amber lantern niche on front & back of central pier
  for (const dir of [-1, 1]) {
    const fz = dir > 0 ? 61 : 31;
    clearRect(g, 80, 44, fz - dir, 86, 57, fz);
    fillBox(g, 79, 43, fz, 87, 43, fz + dir, voussoirFn, 'ashlar');
    fillBox(g, 79, 58, fz, 87, 58, fz + dir, voussoirFn, 'ashlar');
    fillBox(g, 82, 46, fz - dir, 84, 52, fz, runeAmberFn, 'emissive_rune');
    fillBox(g, 81, 53, fz, 85, 55, fz, bronzeFn, 'brass');
    // Iron tie-rod anchor plates
    fillBox(g, 75, 28, fz + dir, 77, 30, fz + dir, ironFn, 'iron');
    fillBox(g, 89, 28, fz + dir, 91, 30, fz + dir, ironFn, 'iron');
  }

  // East Fractured Half-Pier Stub: X = 132..152, Z = 31..61 (clean stepped ashlar break, zero diagonal noise!)
  fillBox(g, 130, 0, 29, 153, 14, 63, bedrockFn, 'stone');
  for (let y = 15; y <= 52; y += 1) {
    const courseStep = Math.floor((y - 15) / 5);
    for (let z = 31; z <= 61; z += 1) {
      for (let x = 132; x <= 151; x += 1) {
        const edgeJitter = (Math.floor(z / 6) % 2 === 0 ? 1 : -1) + (Math.floor(y / 6) % 2);
        const maxX = 148 - courseStep * 2 + edgeJitter;
        const maxZDist = Math.abs(z - 46);
        if (x > maxX) continue;
        if (y > 42 && maxZDist > 13 - Math.floor((y - 42) / 3)) continue;
        if (y > 46 && x > 140) continue;
        const isCore = x >= maxX - 1 || y >= 48;
        g.set(x, y, z, isCore ? coreRubbleFn(x, y, z) : ashlarXY(x, y, z), isCore ? 'stone' : 'ashlar');
      }
    }
  }
  // Broken impost stub projecting toward the gap on west face of east pier
  fillBox(g, 130, 36, 30, 138, 38, 62, voussoirFn, 'ashlar');

  // 3. Lower Tier Intact Monumental Arch (cx = 53, innerR = 19, ySpring = 39 -> crown = 58!)
  // Fill side spandrel haunches
  fillBox(g, 12, 39, 32, 33, 73, 60, ashlarXY, 'ashlar');
  fillBox(g, 72, 39, 32, 95, 73, 60, ashlarXY, 'ashlar');
  sculptRomanesqueArch(g, 53, 39, 32, 60, 19, 73, {
    stoneFn: ashlarXY,
    voussoirFn,
    keystoneFn,
    matKey: 'ashlar',
    voussoirMat: 'ashlar',
    keystoneMat: 'ashlar',
    ringThick: 5,
    reliefOut: 2,
    voussoirCount: 13,
    coffer: true,
  });

  // Lower Tier East Jagged Cantilevered Half-Arch Stubs (strictly 6-connected to Center & East piers!)
  const archECx = 113;
  const archEInnerR = 19;
  const archEROut = 24;
  for (let y = 39; y <= 73; y += 1) {
    const dy = y - 39;
    for (let x = 94; x <= 133; x += 1) {
      const dx = x - archECx;
      const dist = Math.hypot(dx, dy);
      if (dist < archEInnerR || dist > archEROut) continue;
      // Left cantilever breaks cleanly past X = 112; right stub rises jaggedly from East pier to Y = 54
      const leftBreak = x <= 108 + Math.round(Math.sin(y * 0.25) * 3.0) && y <= 71 - Math.round(Math.max(0, x - 99) * 0.45);
      const rightBreak = x >= 126 && y <= 52 + Math.round(hash2(x >> 1, y >> 1, 6247) * 2);
      if (!leftBreak && !rightBreak) continue;
      for (let z = 32; z <= 60; z += 1) {
        const isEdge = Math.abs(z - 46) >= 13;
        const isInner = dist < archEInnerR + 2.2;
        const isBrokenTip = (x >= 106 && leftBreak) || (rightBreak && y >= 48);
        if (x >= 106 && leftBreak && hash3(x >> 1, y >> 1, z >> 1, 6257) > 0.78) continue;
        const col = isInner ? voussoirFn : isBrokenTip ? coreRubbleFn : (isEdge ? ashlarXY : ashlarZY);
        const mat = isBrokenTip ? 'stone' : 'ashlar';
        g.set(x, y, z, col(x, y, z), mat);
      }
    }
  }
  // Fill solid spandrel triangle connecting left cantilever seamlessly into Center Pier
  fillBox(g, 95, 58, 32, 102, 73, 60, ashlarXY, 'ashlar');
  // Exposed weathered iron tie-rods projecting out of broken masonry
  drawBeam6(g, 94, 65, 38, 109, 64, 38, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 94, 62, 52, 106, 61, 52, ironFn, 'iron', 1, 1, 1);

  // 4. First-Tier Stringcourse Dentil Cornice (Y = 74..77)
  drawDentilCornice(g, 11, 100, 74, 31, 61, ashlarXZ, voussoirFn, 'ashlar', 'ashlar', 2);

  // 5. Upper-Tier Romanesque Three-Arch Arcade (Y = 78..120)
  // Upper Arcade Piers (slimmer, lighter proportions)
  const upperPiers = [
    [13, 22], // Far west pier
    [39, 46], // Pier between Arch A & B
    [64, 71], // Pier between Arch B & C
    [89, 97], // Eastmost intact upper pier
  ];
  for (const [px0, px1] of upperPiers) {
    fillBox(g, px0, 78, 35, px1, 120, 57, ashlarXY, 'ashlar');
    fillBox(g, px0 - 1, 93, 34, px1 + 1, 95, 58, voussoirFn, 'ashlar');
    fillBox(g, px0 - 1, 78, 34, px1 + 1, 80, 58, bedrockFn, 'stone');
  }
  // Three crisp open upper arches
  sculptRomanesqueArch(g, 30, 95, 35, 57, 8, 120, {
    stoneFn: ashlarXY,
    voussoirFn,
    keystoneFn,
    matKey: 'ashlar',
    ringThick: 3,
    reliefOut: 1,
    voussoirCount: 9,
    coffer: true,
  });
  sculptRomanesqueArch(g, 55, 95, 35, 57, 9, 120, {
    stoneFn: ashlarXY,
    voussoirFn,
    keystoneFn,
    matKey: 'ashlar',
    ringThick: 3,
    reliefOut: 1,
    voussoirCount: 9,
    coffer: true,
  });
  sculptRomanesqueArch(g, 80, 95, 35, 57, 9, 120, {
    stoneFn: ashlarXY,
    voussoirFn,
    keystoneFn,
    matKey: 'ashlar',
    ringThick: 3,
    reliefOut: 1,
    voussoirCount: 9,
    coffer: true,
  });

  // Shattered overhanging upper half-arch projecting east over the abyss
  for (let y = 95; y <= 118; y += 1) {
    const dy = y - 95;
    for (let x = 97; x <= 108; x += 1) {
      const dx = x - 106;
      const dist = Math.hypot(dx, dy);
      if (dist < 8 || dist > 12) continue;
      if (x > 105 && y > 109) continue;
      for (let z = 35; z <= 57; z += 1) {
        g.set(x, y, z, (x >= 103 ? coreRubbleFn : ashlarXY)(x, y, z), x >= 103 ? 'stone' : 'ashlar');
      }
    }
  }
  fillBox(g, 95, 110, 35, 103, 119, 57, coreRubbleFn, 'stone');

  // 6. Upper Entablature Cornice & DRY Stone Specus Conduit Trough (Y = 121..145, ZERO static fluid!)
  drawDentilCornice(g, 12, 99, 121, 34, 58, ashlarXZ, voussoirFn, 'ashlar', 'ashlar', 2);
  // Trough base deck (dry terracotta/mortar opus signinum lining inside stone walls!)
  fillBox(g, 12, 125, 36, 101, 127, 56, ashlarXZ, 'ashlar');
  fillBox(g, 13, 127, 41, 98, 127, 51, terracottaFn, 'tile');
  // Thick carved outer conduit walls (leaving 9-vox wide completely dry channel Z = 42..50!)
  fillBox(g, 12, 128, 36, 97, 139, 40, ashlarXY, 'ashlar');
  fillBox(g, 12, 128, 52, 95, 139, 56, ashlarXY, 'ashlar');
  // Mineral lime-sinter crust lining inner trough cheeks
  fillBox(g, 13, 128, 41, 93, 134, 41, limeCrustFn, 'plaster');
  fillBox(g, 13, 128, 51, 91, 134, 51, limeCrustFn, 'plaster');
  // Coping cap slabs along west half; jagged crumbling rim toward east!
  fillBox(g, 11, 139, 35, 68, 141, 41, ashlarXZ, 'ashlar');
  fillBox(g, 11, 139, 51, 64, 141, 57, ashlarXZ, 'ashlar');
  // Partial weathered vault cover stone slab spanning across west end of conduit
  fillBox(g, 14, 141, 36, 32, 143, 56, ashlarXZ, 'ashlar');
  // Carve completely dry interior channel explicitly to confirm open trough
  clearRect(g, 33, 128, 42, 104, 143, 50);
  // Scattered dry stone rubble chips resting inside dry conduit floor (6-connected to floor Y=127)
  fillBox(g, 48, 128, 43, 51, 129, 46, coreRubbleFn, 'stone');
  fillBox(g, 74, 128, 47, 77, 130, 50, limeCrustFn, 'plaster');
  // Crumbling jagged east end break of conduit cheeks
  clearRect(g, 89, 134, 52, 102, 142, 57);
  clearRect(g, 92, 135, 35, 102, 142, 41);
  // Bronze sluice-gate frame crowning intact west aqueduct head (reaches exact Y = 145 even-aligned!)
  fillBox(g, 16, 142, 37, 19, 145, 40, bronzeFn, 'brass');
  fillBox(g, 16, 142, 52, 19, 145, 55, bronzeFn, 'brass');
  fillBox(g, 16, 144, 37, 19, 145, 55, ironFn, 'iron');
  fillBox(g, 24, 142, 42, 27, 145, 49, bronzeFn, 'brass');

  // 7. Fallen Carved Keystone Rubble & Tumbled Voussoirs in East Gap (grounded y = 0!)
  drawFallenKeystone(g, 114, 48, 0, 17, 12, 14, keystoneFn, ivyFn, 'ashlar');
  drawFallenKeystone(g, 124, 38, 0, 12, 10, 10, voussoirFn, ivyBrightFn, 'ashlar');
  // Tumbled upper-arcade column/voussoir chunk resting near road flank
  fillBox(g, 102, 0, 55, 112, 9, 65, ashlarXZ, 'ashlar');
  fillBox(g, 104, 10, 57, 110, 12, 63, limeCrustFn, 'plaster');
  fillEllipsoid(g, 107, 13, 60, 4, 2, 4, ivyFn, 'foliage');
  // Scattered smaller stone rubble & wildflower clusters
  for (const [rx, rz, rr, rh] of [
    [98, 34, 4, 7], [122, 60, 5, 9], [148, 52, 4, 6], [156, 46, 3, 5],
    [16, 68, 4, 6], [28, 22, 4, 7], [116, 70, 4, 6],
  ]) {
    fillCylinder(g, rx, rz, 0, rh, rr, coreRubbleFn, 'stone');
    fillEllipsoid(g, rx, rh + 1, rz, rr + 1, 2, rr + 1, ivyFn, 'foliage');
  }
  // Ancient weathered oak road sign-post by west arch entry
  fillBox(g, 74, 0, 74, 76, 20, 76, timberFn, 'timber');
  fillBox(g, 71, 16, 74, 79, 19, 76, timberFn, 'timber');
  fillBox(g, 73, 20, 74, 77, 21, 76, ironFn, 'iron');

  // 8. Lush 2-vox thick draped green ivy vines (anchored straight into solid stone!)
  const vineCoords = [
    [18, 139, 56, 34], [26, 124, 58, 28], [41, 124, 58, 38],
    [52, 124, 58, 24], [67, 124, 58, 42], [86, 124, 58, 32],
    [95, 118, 56, 26], [104, 70, 59, 28], [76, 75, 62, 26],
    [20, 75, 62, 30], [34, 139, 35, 32], [62, 124, 34, 36],
    [82, 124, 34, 30], [134, 48, 60, 22], [90, 75, 30, 24],
    [15, 76, 30, 26],
  ];
  for (let i = 0; i < vineCoords.length; i += 1) {
    const [vx, vy, vz, vlen] = vineCoords[i];
    drawHangingVine6(g, vx, vy, vz, vlen, i % 3 === 0 ? ivyBrightFn : ivyFn, 6301 + i * 17);
  }

  // Moss cushions perched along upper ledges & broken east stub
  fillEllipsoid(g, 38, 142, 40, 8, 2.5, 4, ivyFn, 'foliage');
  fillEllipsoid(g, 60, 142, 54, 7, 2.5, 4, ivyBrightFn, 'foliage');
  fillEllipsoid(g, 80, 126, 38, 6, 2, 4, ivyFn, 'foliage');
  fillEllipsoid(g, 137, 50, 44, 7, 3, 8, ivyFn, 'foliage');
  // Wildflower meadow tufts scattered around pier bases
  const flowerSites = [
    [18, 16], [28, 76], [96, 18], [106, 76], [136, 74], [150, 28], [158, 58], [14, 74],
  ];
  for (let i = 0; i < flowerSites.length; i += 1) {
    const [fx, fz] = flowerSites[i];
    fillCylinder(g, fx, fz, 0, 5, 3.2, grassFn, 'foliage');
    const fc = i % 2 === 0 ? wildflowerGold : wildflowerBlue;
    fillBox(g, fx - 1, 6, fz - 1, fx, 6, fz, fc, 'foliage');
    fillBox(g, fx + 1, 6, fz + 1, fx + 2, 6, fz + 2, fc, 'foliage');
  }
  // Curved living timber root wrapping east stub base
  drawLine6(g, 132, 16, 61, 124, 5, 68, timberFn, 'timber', 1.2);
  drawLine6(g, 124, 5, 68, 118, 1, 72, timberFn, 'timber', 1.0);

  // 9. Strictly re-clear unobstructed >= 1.90m road corridor through intact west Romanesque arch
  // Rectangular full-width passage below springline (Y = 6..39), TRUE round arch curve above (Y = 39..58)!
  clearRect(g, 34, 6, 4, 71, 39, 87);
  for (let y = 39; y <= 59; y += 1) {
    const dy = y - 39;
    for (let x = 34; x <= 71; x += 1) {
      if (Math.hypot(x - 53, dy) < 18.85) {
        g.clearBox(x, y, 4, x, y, 87);
      }
    }
  }

  return g;
}

function clampH(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_arch_road`,
      minX: -2.5,
      maxX: -0.6,
      minZ: -2.1,
      maxZ: 2.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_rubble_clearing`,
      minX: 0.8,
      maxX: 2.6,
      minZ: -1.4,
      maxZ: 1.4,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_conduit_floor`,
      minX: -3.5,
      maxX: 0.5,
      minZ: -0.25,
      maxZ: 0.25,
      topY: 6.4,
      bottomY: 6.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'tile',
    }),
    Object.freeze({
      id: `span_${entryId}_west_meadow_verge`,
      minX: -3.6,
      maxX: -2.6,
      minZ: -1.2,
      maxZ: 1.2,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'foliage',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishAqueductHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '牧野帝国双层古水渠遗迹',
  nameEn: 'Meadow Imperial Aqueduct Span',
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
