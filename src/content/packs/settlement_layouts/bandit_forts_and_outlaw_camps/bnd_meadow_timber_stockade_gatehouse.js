/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/bnd_meadow_timber_stockade_gatehouse.js
 * Meadow Timber Stockade Gatehouse (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.00m H x 4.80m D -> 140 x 120 x 96 vox):
 * - Rutted clay-earth ambush highway with wheel tracks, gravel shoulders & wildflower tufts
 * - Honest 1.80m W x 2.20m H unobstructed central road passage through twin oak gate-towers
 * - Rough-hewn sharpened-log palisade flanks with pale sawn `endgrain` tips & diagonal braces
 * - Overhanging plank archer catwalk with arrow slits, timber merlons & diagonal knee braces
 * - Asymmetric crooked watchtower loft with pitched thatch roof, exposed rafters & rear ladder
 * - Flanking spiked wooden cheval-de-frise anti-cavalry barricades on both approach shoulders
 * - Looted merchant crates (one pried open showing brass goods), iron-hooped barrels & burlap sacks
 * - Tattered crimson outlaw pennant flying on west tower flagpole (`y = 119`)
 * - Hanging caged iron lanterns & elevated watchfire brazier (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBarrel,
  drawBeam6,
  drawBrazier,
  drawChevalDeFrise,
  drawCrate,
  drawHangingLantern,
  drawSharpenedLog,
  finishOutlawHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bandit_helpers.js';

export const entryId = 'bnd_meadow_timber_stockade_gatehouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear ambush road
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'thatch',
  'soil',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'plaster',
  'emissive_rune',
]);

// Passage runs straight through Z across x in [56..91] (cx = 74 -> offsets -18..+17 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -18,
  xMaxOff: 17,
  minClearHeightVox: 44, // y = 3..46 (2.20m rectangular headroom under archer catwalk beams at y = 47)
  zMinOff: -46,
  zMaxOff: 46,
});

function buildGrid() {
  const dimX = 148;
  const dimY = 128;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..119] = 120 vox = 6.00m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural material painters (strictly valid paint() presets)
  const oakWallXY = paint('timber', 0x5c3e25, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
  const oakWallZY = paint('timber', 0x563922, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 });
  const oakDeckXZ = paint('timber', 0x6b4a2c, { plane: 'xz', plankW: 3, plankLen: 20, variance: 0.075 });
  const darkLog = (x, y, z) => {
    const grain = Math.sin(x * 0.8 + z * 0.8) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 2, z >> 1, 211);
    return lerpColorHex(0x3f2a19, 0x67472a, grain * 0.45 + n * 0.55);
  };
  const sprucePlank = paint('timber', 0x765434, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.075 });
  const paleEndgrain = (x, y, z) => {
    const ring = Math.sin(Math.hypot((x % 7) - 3, (z % 7) - 3) * 1.45) * 0.5 + 0.5;
    return lerpColorHex(0x9b7a4c, 0xc9a874, ring * 0.6 + hash3(x, y, z, 223) * 0.4);
  };
  const roughStone = paint('ashlar', 0x6e6c66, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const roadEarth = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 229);
    const nFine = hash2(x, z, 233);
    return lerpColorHex(0x5b4630, 0x876c4a, n * 0.65 + nFine * 0.35);
  };
  const darkSoil = (x, y, z) => lerpColorHex(0x3d2e20, 0x56412d, hash2(x >> 1, z >> 1, 239));
  const meadowGrass = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 241);
    if (n > 0.90) return 0xe4be46; // buttercup wildflower
    if (n > 0.84) return 0xdce4e6; // wild daisy
    return lerpColorHex(0x3d682a, 0x6b9740, hash2(x, z, 251));
  };
  const mossGreen = (x, y, z) => lerpColorHex(0x3b5d2a, 0x5c7f36, hash3(x >> 1, y >> 1, z >> 1, 257));
  const thatchRoof = paint('thatch', 0x9b7c3e, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.10 });
  const ironCol = paint('metal', 0x2c3138, { variance: 0.075 });
  const brassCol = paint('metal', 0xc99c38, { variance: 0.065 });
  const crimsonCloth = paint('silk', 0x8f1f22, { variance: 0.08 });
  const crimsonTrim = paint('silk', 0x231d1e, { variance: 0.06 });
  const burlapSack = paint('plaster', 0xb39a70, { plane: 'xy', variance: 0.07 });
  const paintedSign = paint('plaster', 0xd8cbb2, { plane: 'xy', variance: 0.05 });
  const watchfireEmber = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.6 + z * 0.5) * 0.5 + 0.5;
    return p > 0.65 ? 0xffe88c : p > 0.30 ? 0xff9e2c : 0xd44b18;
  };

  const laneX0 = 56;
  const laneX1 = 91;
  const laneCX = 73.5;

  // ---------------------------------------------------------------------------
  // 1. Ambush Earth Road, Wheel Ruts, Damp Trenches & Meadow Verge (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inLane = x >= laneX0 && x <= laneX1;
      const inYard = z >= 14 && z <= 88 && x >= 12 && x <= 135;
      const wheelRut = inLane && Math.abs(Math.abs(x - laneCX) - 9.5) <= 2.2;
      const palisadeTrench = !inLane && z >= 46 && z <= 58;

      if (inLane) {
        g.set(x, 0, z, roughStone(x, 0, z), 'stone');
        g.set(x, 1, z, darkSoil(x, 1, z), 'soil');
        const gravel = hash2(x >> 1, z >> 1, 263) > 0.80;
        if (gravel && !wheelRut) {
          g.set(x, 2, z, roughStone(x, 2, z), 'stone');
        } else {
          g.set(x, 2, z, wheelRut ? shadeColorHex(roadEarth(x, 2, z), 0.78) : roadEarth(x, 2, z), 'soil');
        }
      } else if (palisadeTrench) {
        g.set(x, 0, z, roughStone(x, 0, z), 'stone');
        g.set(x, 1, z, darkSoil(x, 1, z), 'soil');
        g.set(x, 2, z, darkSoil(x, 2, z), 'soil');
      } else if (inYard) {
        g.set(x, 0, z, roughStone(x, 0, z), 'stone');
        g.set(x, 1, z, darkSoil(x, 1, z), 'soil');
        const tuft = hash2(x >> 1, z >> 1, 269) > 0.72 && (z > 68 || z < 32 || x < 22 || x > 126);
        g.set(x, 2, z, tuft ? meadowGrass(x, 2, z) : roadEarth(x, 2, z), tuft ? 'foliage' : 'soil');
      } else {
        g.set(x, 0, z, roughStone(x, 0, z), 'stone');
        g.set(x, 1, z, meadowGrass(x, 1, z), 'foliage');
        if (hash2(x >> 1, z >> 1, 271) > 0.56) {
          g.set(x, 2, z, meadowGrass(x, 2, z), 'foliage');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Wildflower meadow scrub clusters tucked cleanly outside the road & barricades
  for (const [bx, bz, rx, ry, rz] of [
    [12, 16, 5, 3, 4],
    [13, 88, 5, 3, 4],
    [135, 16, 5, 4, 4],
    [134, 88, 5, 3, 4],
    [128, 38, 4, 3, 4],
  ]) {
    g.ellipsoid(bx, 2, bz, rx, ry, rz, meadowGrass, 'foliage');
  }

  // Rough foundation boulders tucked beneath the palisade toes
  for (const [rx, rz, rad] of [
    [18, 56, 4], [28, 56, 3], [41, 58, 4], [108, 58, 4], [122, 56, 3], [132, 55, 4],
    [18, 46, 4], [130, 46, 4],
  ]) {
    g.ellipsoid(rx, 2, rz, rad, 3, 3, roughStone, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Rough-Hewn Sharpened-Log Highwayman Palisade Flanks (z ~ 50..54)
  // ---------------------------------------------------------------------------
  const drawPalisadeRun = (xStart, xEnd, zBase, seedBase) => {
    for (let x = xStart; x <= xEnd; x += 4) {
      const hVar = Math.round(hash2(x, seedBase, 277) * 14);
      const zJit = Math.round((hash2(x, seedBase + 11, 281) - 0.5) * 2);
      const yTop = 36 + hVar;
      drawSharpenedLog(g, x, zBase + zJit, 1, yTop, 2.15, darkLog, paleEndgrain, 5);
    }
    // Two horizontal lashed timber cross-stringers along the rear face (-Z)
    g.box(xStart - 2, 16, zBase - 4, xEnd + 2, 19, zBase - 2, oakWallXY, 'timber');
    g.box(xStart - 2, 29, zBase - 4, xEnd + 2, 32, zBase - 2, oakWallXY, 'timber');
    // Iron lash bands along the horizontal cross-beams
    for (let x = xStart + 2; x <= xEnd - 2; x += 10) {
      g.box(x, 15, zBase - 5, x + 1, 20, zBase - 1, ironCol, 'iron');
      g.box(x, 28, zBase - 5, x + 1, 33, zBase - 1, ironCol, 'iron');
    }
    // Diagonal timber bracing struts into ground stake anchors on the rear
    for (let x = xStart + 4; x <= xEnd - 4; x += 14) {
      drawBeam6(g, x, 2, zBase - 16, x, 30, zBase - 3, oakWallZY, 'timber', 1, 1, 1);
      // Ground anchor stake at strut foot
      drawSharpenedLog(g, x, zBase - 17, 1, 9, 1.5, darkLog, paleEndgrain, 3);
    }
    // Low interior firing step ledge along the rear of the palisade
    g.box(xStart, 2, zBase - 11, xEnd, 11, zBase - 4, oakWallZY, 'timber');
    g.box(xStart - 1, 11, zBase - 12, xEnd + 1, 12, zBase - 3, oakDeckXZ, 'timber');
  };

  drawPalisadeRun(10, 36, 52, 19);
  drawPalisadeRun(112, 138, 52, 47);

  // Outer wing-return sharpened stakes flanking the camp sides
  for (let z = 30; z <= 46; z += 4) {
    const hL = 24 + Math.round(hash2(z, 61, 283) * 10);
    drawSharpenedLog(g, 10, z, 1, hL, 2.0, darkLog, paleEndgrain, 4);
    const hR = 26 + Math.round(hash2(z, 79, 293) * 10);
    drawSharpenedLog(g, 138, z, 1, hR, 2.0, darkLog, paleEndgrain, 4);
  }
  g.box(12, 14, 29, 14, 17, 50, oakWallZY, 'timber');
  g.box(134, 14, 29, 136, 17, 50, oakWallZY, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Spiked Wooden Cheval-de-Frise Approach Barricades (+Z front shoulders)
  // ---------------------------------------------------------------------------
  // Strictly clear of road passage x in [56..91]!
  drawChevalDeFrise(g, 31, 2, 77, 14, darkLog, paleEndgrain, ironCol);
  drawChevalDeFrise(g, 117, 2, 77, 14, darkLog, paleEndgrain, ironCol);

  // ---------------------------------------------------------------------------
  // 4. Twin Rough-Hewn Oak Gate-Towers (West x:37..55, East x:92..111)
  // ---------------------------------------------------------------------------
  const buildGateTower = (tx0, tx1, tz0, tz1, topY) => {
    // Low dry-stone rough plinth collar (y = 2..10)
    g.box(tx0, 2, tz0, tx1, 9, tz1, roughStone, 'stone');
    // Hollow timber body shell for authentic walls & window slits
    for (let y = 10; y <= topY; y += 1) {
      for (let z = tz0 + 1; z <= tz1 - 1; z += 1) {
        for (let x = tx0 + 1; x <= tx1 - 1; x += 1) {
          const onX = x <= tx0 + 2 || x >= tx1 - 2;
          const onZ = z <= tz0 + 2 || z >= tz1 - 2;
          if (!onX && !onZ) continue;
          const isHorizBand = y === 26 || y === 27 || y === 46 || y === 47;
          if (isHorizBand) {
            g.set(x, y, z, oakWallXY(x, y, z), 'timber');
          } else {
            g.set(x, y, z, onX ? oakWallZY(x, y, z) : oakWallXY(x, y, z), 'timber');
          }
        }
      }
    }
    // Thick peeled-oak corner posts projecting proud of walls
    for (const px of [tx0, tx1 - 2]) {
      for (const pz of [tz0, tz1 - 2]) {
        g.box(px, 2, pz, px + 2, topY + 2, pz + 2, darkLog, 'timber');
        // Iron reinforcement corner bands (clamped strictly outside road lane x=[56..91]!)
        for (const by of [14, 30, 46]) {
          if (by <= topY) {
            const bx0 = Math.max(tx0, px - 1);
            const bx1 = Math.min(tx1, px + 3);
            g.box(bx0, by, pz - 1, bx1, by + 1, pz + 3, ironCol, 'iron');
          }
        }
      }
    }
    // Solid floor decks inside
    g.box(tx0 + 1, 25, tz0 + 1, tx1 - 1, 26, tz1 - 1, oakDeckXZ, 'timber');
    g.box(tx0 + 1, 46, tz0 + 1, tx1 - 1, 47, tz1 - 1, oakDeckXZ, 'timber');
    // Carve honest deep vertical arrow slits on front & rear faces
    const midX = Math.round((tx0 + tx1) / 2);
    g.clearBox(midX - 1, 31, tz1 - 3, midX + 1, 41, tz1 + 1);
    g.clearBox(midX - 1, 31, tz0 - 1, midX + 1, 41, tz0 + 3);
    // Exposed timber endgrain joists along the outer tower eaves
    for (let x = tx0 + 2; x <= tx1 - 2; x += 5) {
      g.box(x, 45, tz1, x + 1, 47, tz1 + 2, paleEndgrain, 'endgrain');
      g.box(x, 45, tz0 - 2, x + 1, 47, tz0, paleEndgrain, 'endgrain');
    }
  };

  // West tower (x:37..55, z:36..68, y up to 62)
  buildGateTower(37, 55, 36, 68, 62);
  // East taller watchtower (x:92..111, z:36..68, y up to 74)
  buildGateTower(92, 111, 36, 68, 74);

  // Diagonal timber knee-braces supporting the overhanging passage gallery
  // Positioned flush along lane sides x = 55 and x = 92 (NEVER entering [56..91]!)
  // Wait: braces under y=47 must stay strictly inside y=42..46? No! Check DOOR_PROBE: y=3..46 in x=[56..91]!
  // So put knee braces projecting on +Z/-Z tower faces and at y >= 47 over the road!
  for (const bz of [40, 52, 64]) {
    drawBeam6(g, 55, 37, bz, 55, 47, bz + 2, darkLog, 'timber', 0, 1, 0);
    drawBeam6(g, 92, 37, bz, 92, 47, bz + 2, darkLog, 'timber', 0, 1, 0);
  }
  // Open-pinned studded double gate doors flush outside the corridor (x=55 & x=92? No, fold forward along tower wall z=69..70!)
  // Left gate leaf swung wide open flat against west tower +Z face (x:39..54, z:69..71)
  g.box(39, 3, 69, 54, 42, 71, oakWallXY, 'timber');
  for (const gy of [9, 22, 36]) {
    g.box(38, gy, 71, 55, gy + 2, 72, ironCol, 'iron');
  }
  // Right gate leaf swung slightly open against east tower +Z face (x:93..108, z:69..71)
  g.box(93, 3, 69, 108, 42, 71, oakWallXY, 'timber');
  for (const gy of [9, 22, 36]) {
    g.box(92, gy, 71, 109, gy + 2, 72, ironCol, 'iron');
  }
  // Iron hinge straps & boss studs on gate leaves
  for (const [gx, gz] of [[42, 72], [49, 72], [97, 72], [104, 72]]) {
    for (const gy of [10, 23, 37]) {
      g.box(gx, gy, gz, gx + 1, gy + 1, gz, brassCol, 'brass');
    }
  }
  // Painted outlaw warning chevron shield tucked cleanly below the west lantern
  g.box(43, 14, 72, 50, 21, 72, paintedSign, 'plaster');
  drawBeam6(g, 44, 19, 72, 49, 15, 72, crimsonCloth, 'fabric', 0, 0, 0);
  drawBeam6(g, 44, 15, 72, 49, 19, 72, crimsonCloth, 'fabric', 0, 0, 0);

  // ---------------------------------------------------------------------------
  // 5. Overhanging Plank Archer Catwalk Bridge (y = 47..65 across road!)
  // ---------------------------------------------------------------------------
  // Heavy longitudinal oak beams strictly at y >= 47 (honest 2.20m clear passage below!)
  for (const gz of [36, 44, 52, 60, 68]) {
    g.box(50, 47, gz - 1, 97, 50, gz + 1, darkLog, 'timber');
  }
  // Overhanging plank catwalk floor overhanging forward (+Z: 72) & rear (-Z: 32)
  g.box(38, 50, 32, 110, 52, 72, oakDeckXZ, 'timber');
  // Exposed protruding floor joists beneath front & rear overhangs
  for (let x = 40; x <= 108; x += 6) {
    g.box(x, 48, 31, x + 1, 49, 35, paleEndgrain, 'endgrain');
    g.box(x, 48, 69, x + 1, 49, 73, paleEndgrain, 'endgrain');
  }
  // Diagonal overhang brackets seated cleanly on tower front/rear faces (strictly outside x=[56..91]!)
  for (const bx of [41, 49, 96, 105]) {
    drawBeam6(g, bx, 40, 68, bx, 49, 72, darkLog, 'timber', 1, 0, 0);
    drawBeam6(g, bx, 40, 36, bx, 49, 32, darkLog, 'timber', 1, 0, 0);
  }
  // Front & rear rough-plank archer parapet breastworks with notched merlons & arrow slits
  for (const pz of [32, 71]) {
    const zOuter = pz === 71 ? 72 : 31;
    // Lower waist-high plank shield
    g.box(52, 53, Math.min(pz, zOuter), 95, 61, Math.max(pz, zOuter), oakWallXY, 'timber');
    // Iron rim caps
    g.box(52, 61, Math.min(pz, zOuter), 95, 62, Math.max(pz, zOuter), ironCol, 'iron');
    // Raised rough timber merlons creating jagged outlaw silhouette
    for (let x = 55; x <= 90; x += 9) {
      g.box(x, 63, Math.min(pz, zOuter), x + 5, 68, Math.max(pz, zOuter), sprucePlank, 'timber');
      // Sharp sawn board crowns
      g.box(x + 1, 69, Math.min(pz, zOuter), x + 4, 69, Math.max(pz, zOuter), paleEndgrain, 'endgrain');
    }
  }
  // Rough spiked beam warning trophy across the central catwalk front
  for (let x = 58; x <= 88; x += 6) {
    g.box(x, 53, 73, x + 1, 56, 75, darkLog, 'timber');
    g.box(x, 55, 76, x + 1, 56, 77, paleEndgrain, 'endgrain');
  }
  // Bold crimson-and-cream outlaw cross-chevron heraldic shield mounted prominently on central catwalk face
  g.box(69, 53, 73, 78, 60, 73, paintedSign, 'plaster');
  drawBeam6(g, 70, 54, 73, 77, 59, 73, crimsonCloth, 'fabric', 0, 0, 0);
  drawBeam6(g, 70, 59, 73, 77, 54, 73, crimsonCloth, 'fabric', 0, 0, 0);
  g.box(68, 53, 73, 68, 60, 73, ironCol, 'iron');
  g.box(79, 53, 73, 79, 60, 73, ironCol, 'iron');
  // Rear timber access ladder leaning from ground yard (z=26) up onto west catwalk edge (z=33)
  drawBeam6(g, 43, 2, 24, 43, 53, 32, darkLog, 'timber', 1, 0, 1);
  drawBeam6(g, 49, 2, 24, 49, 53, 32, darkLog, 'timber', 1, 0, 1);
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const ry = Math.round(6 + t * 44);
    const rz = Math.round(25 + t * 7);
    g.box(44, ry, rz, 49, ry + 1, rz + 1, sprucePlank, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 6. West Tower Upper Hoarding Platform & Tall Flagpole (y up to 119!)
  // ---------------------------------------------------------------------------
  g.box(35, 62, 34, 57, 64, 70, oakDeckXZ, 'timber');
  // Palisade parapet around west tower crown
  for (let x = 35; x <= 57; x += 4) {
    const h = 71 + (x % 8 === 0 ? 3 : 0);
    drawSharpenedLog(g, x, 34, 64, h, 1.5, darkLog, paleEndgrain, 3);
    drawSharpenedLog(g, x, 70, 64, h, 1.5, darkLog, paleEndgrain, 3);
  }
  for (let z = 38; z <= 66; z += 4) {
    drawSharpenedLog(g, 35, z, 64, 72, 1.5, darkLog, paleEndgrain, 3);
    drawSharpenedLog(g, 57, z, 64, 70, 1.5, darkLog, paleEndgrain, 3);
  }
  // Sturdy 2x2 even-aligned outlaw flagpole anchored inside west tower corner (x:44..45, z:44..45)
  g.box(44, 62, 44, 45, 117, 45, darkLog, 'timber');
  g.box(43, 64, 43, 46, 68, 46, ironCol, 'iron'); // base collar socket
  // Diagonal pole brace struts
  drawBeam6(g, 40, 64, 44, 44, 76, 44, darkLog, 'timber', 1, 0, 1);
  drawBeam6(g, 44, 64, 40, 44, 76, 44, darkLog, 'timber', 1, 0, 1);
  // Brass/iron finial knob pinned at EXACT y = 118..119 (6.00m on LOD0 & LOD1!)
  g.box(44, 118, 44, 45, 119, 45, brassCol, 'brass');
  g.box(43, 114, 43, 46, 115, 46, ironCol, 'iron');
  // Tattered crimson forked outlaw pennant (2 vox thick, strictly 6-connected for zero LOD0/LOD1 loss!)
  for (let dx = 1; dx <= 24; dx += 1) {
    const waveZ = Math.round(Math.sin(dx * 0.28) * 1.4);
    const droopY = Math.round(dx * 0.10);
    const halfH = Math.max(2, Math.round(6 - dx * 0.15));
    const py0 = 104 - halfH - droopY;
    const py1 = 104 + halfH - droopY;
    const centerY = 104 - droopY;
    for (let y = py0; y <= py1; y += 1) {
      // Swallowtail fork cut at trailing tip while keeping both upper/lower tails connected!
      if (dx > 18 && Math.abs(y - centerY) < Math.min(halfH - 1, Math.floor((dx - 17) * 0.5))) continue;
      const isBorder = y === py0 || y === py1 || dx === 1;
      const isStripe = Math.abs(y - centerY) <= 1 && dx >= 4 && dx <= 15;
      const col = isBorder || isStripe ? crimsonTrim : crimsonCloth;
      g.box(45 + dx, y, 44 + waveZ, 45 + dx, y, 45 + waveZ, col, 'fabric');
    }
  }
  // Iron mounting bracket collars on flagpole
  g.box(43, 98, 43, 46, 99, 46, ironCol, 'iron');
  g.box(43, 109, 43, 46, 110, 46, ironCol, 'iron');

  // ---------------------------------------------------------------------------
  // 7. East Asymmetric Watchtower Loft & Pitched Thatch Roof (x:90..115, y:74..102)
  // ---------------------------------------------------------------------------
  g.box(90, 74, 34, 113, 76, 70, oakDeckXZ, 'timber');
  // Open-sided corner lookout posts holding crooked pitched thatch roof
  for (const px of [91, 110]) {
    for (const pz of [35, 67]) {
      g.box(px, 76, pz, px + 2, 90, pz + 2, darkLog, 'timber');
    }
  }
  // Low waist-high lookout rail & planks
  g.box(91, 77, 35, 112, 83, 37, sprucePlank, 'timber');
  g.box(91, 77, 67, 112, 83, 69, sprucePlank, 'timber');
  g.box(110, 77, 35, 112, 83, 69, sprucePlank, 'timber');
  g.box(91, 77, 35, 93, 83, 69, sprucePlank, 'timber');
  // Pitched thatch roof sloping across X with moss patches and exposed oak rafters
  for (let z = 31; z <= 73; z += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const rx = 102 + dx;
      const dist = Math.abs(dx);
      const yBase = Math.round(104 - dist * 0.92);
      // Exposed timber rafter tails underneath eaves
      if (dist % 1 === 0 && (z % 7 === 0) && dist >= 10) {
        g.box(rx, yBase - 2, z, rx, yBase - 1, z + 1, paleEndgrain, 'endgrain');
      }
      // Solid 3-vox thick shaggy thatch course
      for (let t = 0; t <= 2; t += 1) {
        const y = yBase + t;
        const isMoss = dx < -2 && hash2(rx >> 1, z >> 1, 299) > 0.68 && t === 2;
        if (isMoss) {
          g.set(rx, y, z, mossGreen(rx, y, z), 'foliage');
        } else {
          g.set(rx, y, z, thatchRoof(rx, y, z), 'thatch');
        }
      }
    }
    // Dark weathered timber ridge pole binding the thatch apex
    g.box(101, 106, z, 103, 107, z, darkLog, 'timber');
  }
  // Gable plank triangles front & back sealing roof ends cleanly
  for (const gz of [35, 68]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const yTop = Math.round(104 - Math.abs(dx) * 0.92);
      for (let y = 90; y <= yTop; y += 1) {
        g.set(102 + dx, y, gz, oakWallXY(102 + dx, y, gz), 'timber');
      }
    }
  }
  // Rear iron-rimmed plank hatch shield leaning against west tower wall
  g.box(38, 12, 34, 48, 22, 35, darkLog, 'timber');
  g.box(41, 15, 33, 45, 19, 34, ironCol, 'iron');

  // ---------------------------------------------------------------------------
  // 8. Looted Merchant Crates, Grain Sacks & Banded Barrel Stash (Rear/Side Pockets)
  // ---------------------------------------------------------------------------
  // Left courtyard loot pile (x:18..36, z:20..44)
  drawCrate(g, 16, 3, 30, 27, 13, 41, sprucePlank, oakWallXY, ironCol);
  drawCrate(g, 28, 3, 31, 36, 11, 39, oakWallXY, darkLog, ironCol);
  // Open pried merchant chest crate showing stolen brass ingots/goblets inside!
  drawCrate(g, 17, 14, 31, 26, 20, 40, sprucePlank, oakWallXY, ironCol);
  g.box(19, 19, 33, 24, 21, 38, brassCol, 'brass');
  g.box(18, 21, 31, 25, 22, 33, oakWallXY, 'timber'); // cracked lid leaning back
  // Iron-hooped barrels
  drawBarrel(g, 22, 3, 22, { radius: 3.4, height: 11, woodFn: oakWallZY, ironFn: ironCol, topFn: paleEndgrain });
  drawBarrel(g, 30, 3, 23, { radius: 3.2, height: 10, woodFn: oakWallZY, ironFn: ironCol, topFn: paleEndgrain });
  // Plump burlap looted grain sacks (`fabric` / `plaster`? use `fabric` + `plaster` variation!)
  g.ellipsoid(15, 5, 44, 3.5, 3.5, 3.0, burlapSack, 'fabric');
  g.ellipsoid(21, 5, 45, 3.0, 4.0, 3.0, burlapSack, 'fabric');
  // Right courtyard barrel & crate stash (x:114..132, z:22..44)
  drawCrate(g, 116, 3, 28, 128, 13, 40, oakWallXY, darkLog, ironCol);
  drawBarrel(g, 120, 3, 21, { radius: 3.5, height: 11, woodFn: oakWallZY, ironFn: ironCol, topFn: paleEndgrain });
  drawBarrel(g, 129, 3, 22, { radius: 3.2, height: 10, woodFn: oakWallZY, ironFn: ironCol, topFn: paleEndgrain });
  g.ellipsoid(124, 15, 34, 3.2, 2.8, 3.0, burlapSack, 'fabric');

  // ---------------------------------------------------------------------------
  // 9. Warm Watchfire Lanterns & Elevated Brazier (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Hanging caged lanterns flanking the road portal outside x=[56..91]!
  g.box(48, 43, 69, 51, 45, 79, ironCol, 'iron'); // west bracket arm
  drawHangingLantern(g, 50, 35, 77, 43, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: watchfireEmber,
    halfW: 2,
    halfH: 3,
  });
  g.box(96, 43, 69, 99, 45, 79, ironCol, 'iron'); // east bracket arm
  drawHangingLantern(g, 97, 35, 77, 43, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: watchfireEmber,
    halfW: 2,
    halfH: 3,
  });
  // Rear departure lantern hanging on east tower back
  g.box(96, 43, 26, 99, 45, 36, ironCol, 'iron');
  drawHangingLantern(g, 97, 35, 28, 43, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: watchfireEmber,
    halfW: 2,
    halfH: 3,
  });
  // Elevated watchfire brazier burning atop the west tower crown!
  drawBrazier(g, 48, 64, 61, ironCol, watchfireEmber, { bowlY: 71, radius: 4, flameHeight: 5 });
  // Ground corner campfire watch-brazier near the east loot stash
  drawBrazier(g, 118, 3, 46, ironCol, watchfireEmber, { bowlY: 10, radius: 4, flameHeight: 4, legSpread: 4 });

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_ambush_road_lane`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
    Object.freeze({
      id: `span_${entryId}_archer_catwalk_deck`,
      minX: -1.8,
      maxX: 1.8,
      minZ: -0.95,
      maxZ: 0.95,
      topY: 2.65,
      bottomY: 2.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_west_loot_yard`,
      minX: -3.0,
      maxX: -1.9,
      minZ: -1.6,
      maxZ: 0.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutlawHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.15,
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
  name: '草野尖桩匪寨木门楼',
  nameEn: 'Meadow Timber Stockade Gatehouse',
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
