/**
 * @file src/content/packs/buildings_civic/regional_bazaar_pavilions_and_plazas/bzr_greyharbor_fishmarket_quay_canopy.js
 * Greyharbor Fishmarket Quay Canopy (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.80m W x 6.00m H x 6.00m D -> 156 x 120 x 120 occupied vox):
 * - Wide timber-trussed slate-roofed harbor auction pavilion on granite seawall & plank deck
 * - Broad unobstructed dockside central promenade (`x = 58..101`, 44 vox = 2.20m clear!)
 * - Wooden auctioneer lectern, chalk catch tally board & dry salt barrels in west bay
 * - Stacked crushed-ice fish crates (`ice`/`timber`, ZERO static water!) in east bay
 * - Cantilevered hanging cast-brass harbor market bell, louvered glowing ridge monitor,
 *   wrought-iron anchor gable finial & coastal sea-lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCargoCrate,
  drawDryBarrel,
  drawHangingLantern,
  drawPedestalBrazier,
  fillBox,
  fillCylinder,
  finishBazaarHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bazaar_helpers.js';

export const entryId = 'bzr_greyharbor_fishmarket_quay_canopy';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 2.2; // 44 vox unobstructed dockside promenade (x = 58..101)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'ice',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'plaster',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawFishCrateIce(g, x0, y0, z0, w, h, d, timberFn, darkTimberFn, ironFn, iceFn, silverFishFn, coralFishFn) {
  drawCargoCrate(g, x0, y0, z0, w, h, d, timberFn, darkTimberFn, ironFn);
  // Hollow top rim & pack sparkling crushed ice (`ice` canonical key, ZERO static water!)
  const yTop = y0 + h - 1;
  g.clearBox(x0 + 2, yTop - 1, z0 + 2, x0 + w - 3, yTop + 1, z0 + d - 3);
  fillBox(g, x0 + 2, yTop - 1, z0 + 2, x0 + w - 3, yTop + 1, z0 + d - 3, iceFn, 'ice');
  // Subtle faceted ice ridge mounds poking above crate lip
  fillBox(g, x0 + 3, yTop + 1, z0 + 3, x0 + w - 4, yTop + 2, z0 + d - 4, iceFn, 'ice');
  // Sculpted silver-herring & coral-snapper fish silhouettes resting on crushed ice
  const midZ = z0 + Math.floor(d * 0.5);
  fillBox(g, x0 + 3, yTop + 2, midZ - 2, x0 + w - 4, yTop + 2, midZ - 1, silverFishFn, 'forged_metal');
  if (d >= 10) {
    fillBox(g, x0 + 4, yTop + 2, midZ + 1, x0 + w - 5, yTop + 2, midZ + 2, coralFishFn, 'tile');
  }
}

function drawMooringBollard(g, cx, baseY, cz, ironFn, ropeFn) {
  fillBox(g, cx - 2, baseY, cz - 2, cx + 3, baseY + 1, cz + 3, ironFn, 'iron');
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 2, baseY + 8, 2.2, ironFn, 'iron');
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 4, baseY + 6, 2.8, ropeFn, 'fabric', 1.8);
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 8, baseY + 10, 3.0, ironFn, 'iron');
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..157 (7.80m), y: 0..119 (6.00m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(160, 124, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 157;
  const zMin = 2;
  const zMax = 121;
  const cx = 79.5;
  const cz = 61.5;

  // Maritime granite, tarred harbor oak, blue-grey slate shingles, frosty crushed ice & sea-lanterns
  const graniteXY = paint('ashlar', 0x5d646b, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.09 });
  const graniteXZ = paint('ashlar', 0x676f77, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.08 });
  const pierPlanks = (x, y, z) => {
    const seam = z % 4 === 0;
    const endJoint = ((x + (Math.floor(z / 4) & 1) * 10) % 20) === 0;
    if (seam || endJoint) return 0x3b2c20;
    return lerpColorHex(0x6e543e, 0x82664d, hash2(Math.floor(x / 10), Math.floor(z / 4), 1801));
  };
  const tarOakFn = paint('timber', 0x423328, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakFn = paint('timber', 0x705035, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0x99734d, { variance: 0.08 });
  const slateTileFn = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((z + (course & 1) * 3) / 6);
    const isEdge = (y % 3 === 0) || ((z + (course & 1) * 3) % 6 === 0);
    if (isEdge) return 0x2c3a44;
    const h = hash3(x >> 2, course, col, 1811);
    return h > 0.65 ? 0x4c6878 : h > 0.25 ? 0x3f5766 : 0x364a56;
  };
  const ridgeSlateFn = paint('tile', 0x2f4350, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.07 });
  const crushedIce = (x, y, z) => {
    const h = hash3(x, y, z, 1823);
    return h > 0.62 ? 0xdff5fc : h > 0.28 ? 0xb5e3f4 : 0x8dc9e4;
  };
  const silverFish = () => 0xa7b7c4;
  const coralFish = () => 0xd96e4b;
  const brassFn = (x, y, z) => lerpColorHex(0xc99632, 0xf4d470, Math.sin(x * 0.3 + y * 0.28 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2f353b, { variance: 0.06 });
  const forgedFn = paint('metal', 0x454d55, { variance: 0.07 });
  const navyCanvasX = (x, y, z) => ((Math.floor(x / 5) % 2) === 0 ? 0x234469 : 0xe4dfd1);
  const navyCanvasZ = (x, y, z) => ((Math.floor(z / 5) % 2) === 0 ? 0x234469 : 0xe4dfd1);
  const ropeFn = paint('plaster', 0xc9b286, { variance: 0.07 });
  const chalkBoardFn = (x, y, z) => {
    if (y % 4 === 2 && x % 3 !== 0 && y > 26 && y < 44) return 0xe9e6dc;
    return 0x273036;
  };
  const seaGlow = (x, y, z) => {
    const p = Math.sin(x * 0.34 + y * 0.36 + z * 0.32) * 0.5 + 0.5;
    return p > 0.6 ? 0xe0fff8 : p > 0.28 ? 0x73e2d3 : 0x36a8ad;
  };
  const amberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.38 + z * 0.34) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff2c2 : 0xffb84a;
  };

  // ---------------------------------------------------------------------------
  // 1. Granite Seawall Curbing & Plank Quay Floor Deck (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 3, zMax, graniteXY, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXZ, 'stone');
  // Recessed weathered plank dock floor (`y = 4..5`, 2-vox thick for LOD1 survival!) inside granite quay coping
  fillBox(g, 8, 4, 8, 151, 5, 115, pierPlanks, 'timber');
  fillBox(g, 2, 4, 2, 157, 5, 7, graniteXZ, 'ashlar');
  fillBox(g, 2, 4, 116, 157, 5, 121, graniteXZ, 'ashlar');
  fillBox(g, 2, 4, 2, 7, 5, 121, graniteXZ, 'ashlar');
  fillBox(g, 152, 4, 2, 157, 5, 121, graniteXZ, 'ashlar');
  // Exposed timber pier piling heads protruding cleanly inside outer apron corners
  for (const [px, pz] of [[10, 10], [148, 10], [10, 112], [148, 112]]) {
    fillCylinder(g, px, pz, 0, 12, 3.2, tarOakFn, 'timber');
    fillCylinder(g, px, pz, 12, 13, 3.1, endgrainFn, 'endgrain');
    fillCylinder(g, px, pz, 8, 10, 3.6, ropeFn, 'fabric', 2.8);
  }
  // Iron mooring bollards on front (+Z) quay edge flanking open central promenade
  drawMooringBollard(g, 38, 6, 116, ironFn, ropeFn);
  drawMooringBollard(g, 120, 6, 116, ironFn, ropeFn);

  // ---------------------------------------------------------------------------
  // 2. Wide Timber-Trussed Harbor Auction Pavilion Frame (y = 6..64)
  // ---------------------------------------------------------------------------
  const colZs = [16, 46, 76, 106];
  // Outer eaves columns (`x = 16..21` and `x = 138..143`) and inner nave columns (`x = 50..55` and `x = 104..109`)
  // Central promenade `x = 58..101` (44 vox = 2.20m) stays 100% clear!
  for (const czRow of colZs) {
    for (const [cx0, cx1] of [[16, 21], [50, 55], [104, 109], [138, 143]]) {
      fillBox(g, cx0 - 1, 6, czRow - 1, cx1 + 1, 13, czRow + 6, graniteXY, 'ashlar');
      fillBox(g, cx0, 14, czRow, cx1, 62, czRow + 5, tarOakFn, 'timber');
      // Forged iron gusset collar straps reinforcing harbor columns against gales
      fillBox(g, cx0 - 1, 14, czRow - 1, cx1 + 1, 15, czRow + 6, forgedFn, 'forged_metal');
      fillBox(g, cx0 - 1, 52, czRow - 1, cx1 + 1, 54, czRow + 6, forgedFn, 'forged_metal');
    }
    // Full-width heavy hammer-beam tie truss spanning `x = 14..145` safely at `y = 58..63`
    fillBox(g, 14, 58, czRow, 145, 62, czRow + 5, tarOakFn, 'timber');
    // Diagonal knee braces framing side bays and soaring central nave arch (`bottom >= 51` over promenade!)
    drawBeam6(g, 55, 51, czRow + 2, 66, 59, czRow + 2, oakFn, 'timber', 1, 1, 1);
    drawBeam6(g, 104, 51, czRow + 2, 93, 59, czRow + 2, oakFn, 'timber', 1, 1, 1);
    drawBeam6(g, 21, 46, czRow + 2, 33, 58, czRow + 2, oakFn, 'timber', 1, 1, 1);
    drawBeam6(g, 138, 46, czRow + 2, 126, 58, czRow + 2, oakFn, 'timber', 1, 1, 1);
    // King-post truss struts supporting pitched slate roof slopes
    fillBox(g, 77, 62, czRow + 1, 82, 88, czRow + 4, tarOakFn, 'timber');
    drawBeam6(g, 52, 62, czRow + 2, 78, 84, czRow + 2, oakFn, 'timber', 1, 1, 1);
    drawBeam6(g, 107, 62, czRow + 2, 81, 84, czRow + 2, oakFn, 'timber', 1, 1, 1);
    // Iron truss tension gusset plate at king-post peak
    fillBox(g, 76, 61, czRow, 83, 64, czRow + 5, forgedFn, 'forged_metal');
  }

  // Longitudinal wall plates & side timber weather-curtains (rolled under eaves)
  for (const [px0, px1] of [[16, 21], [50, 55], [104, 109], [138, 143]]) {
    fillBox(g, px0, 58, 14, px1, 63, 111, tarOakFn, 'timber');
  }
  // Striped maritime navy-and-ivory rolled canvas weather-valances along sides (orientation-matched Z stripes!)
  for (const [sx, dir] of [[15, -1], [144, 1]]) {
    for (let z = 18; z <= 108; z += 1) {
      const drop = 5 + (Math.floor(z / 4) % 2) * 2;
      fillBox(g, sx, 56 - drop, z, sx + dir, 56, z, navyCanvasZ, 'fabric');
    }
  }
  // Front & rear navy-and-ivory valance framing central harbor gable arch (X stripes!)
  for (const [fz, dir] of [[14, -1], [111, 1]]) {
    for (let x = 22; x <= 137; x += 1) {
      if (x >= 56 && x <= 103) continue; // keep center arch open for soaring market bell sightline!
      const drop = 5 + (Math.floor(x / 4) % 2) * 2;
      fillBox(g, x, 56 - drop, fz, x, 56, fz + dir, navyCanvasX, 'fabric');
    }
  }

  // Front (+Z) cantilevered timber bell-gallows & Hanging Cast-Brass Market Bell (`y = 58..77`)
  fillBox(g, 76, 72, 106, 83, 76, 119, tarOakFn, 'timber');
  drawBeam6(g, 79, 63, 108, 79, 73, 116, oakFn, 'timber', 1, 1, 1);
  // Forged iron yoke + taut chain inside gallows beam
  fillBox(g, 76, 69, 112, 83, 72, 116, forgedFn, 'forged_metal');
  // Thick cast-brass harbor auction bell (`bottom rim at y = 58`, clearly above `y = 50`!)
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const r = dy === 0 ? 5.6 : Math.max(2.6, 5.4 - t * 2.8);
    fillCylinder(g, 79.5, 114, 58 + dy, 58 + dy, r, brassFn, 'brass', Math.max(0, r - 1.6));
  }
  fillBox(g, 78, 56, 113, 81, 61, 116, ironFn, 'iron'); // clapper
  // Braided pull rope tied safely aside onto west front nave column (`x = 55..78`)? Keep promenade clear!
  drawBeam6(g, 78, 57, 113, 78, 54, 113, ropeFn, 'fabric', 1, 0, 1);

  // ---------------------------------------------------------------------------
  // 3. Steep Blue-Grey Slate Shingled Roof & Glowing Ridge Monitor (y = 56..119)
  // ---------------------------------------------------------------------------
  const rZ0 = 10;
  const rZ1 = 113;
  const eaveY = 56;
  const peakY = 92;
  for (let x = 6; x <= 153; x += 1) {
    const t = Math.abs(x - cx) / 73.5;
    const ry = Math.round(peakY - t * (peakY - eaveY));
    fillBox(g, x, ry, rZ0, x, ry + 3, rZ1, slateTileFn, 'tile');
    // Exposed timber rafter tails along front & rear eaves
    if (x % 8 === 0 && x >= 12 && x <= 148) {
      fillBox(g, x, ry - 2, rZ0 + 1, x + 2, ry - 1, rZ0 + 6, endgrainFn, 'endgrain');
      fillBox(g, x, ry - 2, rZ1 - 6, x + 2, ry - 1, rZ1 - 1, endgrainFn, 'endgrain');
    }
  }
  // Open clear interior slot along roof ridge underneath raised clerestory monitor
  g.clearBox(68, 86, 26, 91, 95, 97);

  // Bold timber bargeboards curving softly outward at lower eaves
  drawBeam6(g, 6, eaveY + 1, rZ0, 79, peakY + 1, rZ0, tarOakFn, 'timber', 1, 2, 2);
  drawBeam6(g, 152, eaveY + 1, rZ0, 79, peakY + 1, rZ0, tarOakFn, 'timber', 1, 2, 2);
  drawBeam6(g, 6, eaveY + 1, rZ1 - 2, 79, peakY + 1, rZ1 - 2, tarOakFn, 'timber', 1, 2, 2);
  drawBeam6(g, 152, eaveY + 1, rZ1 - 2, 79, peakY + 1, rZ1 - 2, tarOakFn, 'timber', 1, 2, 2);

  // Full-length raised louvered ridge monitor clerestory (`z = 26..97`, `y = 86..108`)
  for (const mz of [26, 48, 72, 95]) {
    fillBox(g, 67, 86, mz, 70, 102, mz + 2, tarOakFn, 'timber');
    fillBox(g, 89, 86, mz, 92, 102, mz + 2, tarOakFn, 'timber');
  }
  fillBox(g, 69, 91, 28, 70, 99, 95, seaGlow, 'emissive_rune');
  fillBox(g, 89, 91, 28, 90, 99, 95, seaGlow, 'emissive_rune');
  // Louvered slate gable monitor roof
  for (let x = 64; x <= 95; x += 1) {
    const t = Math.abs(x - cx) / 15.5;
    const my = Math.round(110 - t * 9);
    fillBox(g, x, my, 24, x, my + 2, 99, ridgeSlateFn, 'tile');
  }
  fillBox(g, 77, 110, 24, 82, 112, 99, ridgeSlateFn, 'tile');
  // Exact even-odd crown wrought-iron harbor anchor finial (`y = 113..119`, `2x2x2` cap!)
  fillBox(g, 79, 112, 61, 80, 119, 62, forgedFn, 'forged_metal');
  drawBeam6(g, 74, 114, 61, 74, 117, 62, forgedFn, 'forged_metal', 1, 0, 1);
  drawBeam6(g, 74, 114, 61, 85, 114, 62, forgedFn, 'forged_metal', 0, 1, 1);
  drawBeam6(g, 85, 114, 61, 85, 117, 62, forgedFn, 'forged_metal', 1, 0, 1);
  fillBox(g, 79, 118, 61, 80, 119, 62, brassFn, 'brass');

  // Hanging coastal sea-lanterns down center ridge tie-beams (`bot >= 54 > 50`)
  fillBox(g, 78, 62, 16, 81, 66, 108, tarOakFn, 'timber');
  for (const lz of [32, 61, 90]) {
    fillBox(g, 78, 62, lz - 1, 81, 66, lz + 2, tarOakFn, 'timber');
    drawHangingLantern(g, 79, 64, lz, 2, ironFn, 'iron', brassFn, seaGlow, 'brass');
  }
  // Twin warm amber dockside bollards flanking front quay entrance
  drawPedestalBrazier(g, 45, 5, 111, 18, graniteXY, 'ashlar', ironFn, brassFn, amberGlow);
  drawPedestalBrazier(g, 113, 5, 111, 18, graniteXY, 'ashlar', ironFn, brassFn, amberGlow);

  // ---------------------------------------------------------------------------
  // 4. West Bay: Auctioneer Lectern, Chalk Board & Dry Salt Barrels
  // ---------------------------------------------------------------------------
  // Raised auctioneer dais & angled oak lectern facing center promenade (`x = 26..44`)
  fillBox(g, 24, 6, 46, 45, 12, 75, oakFn, 'timber');
  fillBox(g, 35, 13, 54, 43, 30, 67, tarOakFn, 'timber');
  fillBox(g, 34, 30, 52, 44, 32, 69, oakFn, 'timber');
  fillBox(g, 38, 33, 58, 41, 35, 63, brassFn, 'brass'); // auction brass gavel & stand
  // Cozy glowing brass auctioneer desk lantern lighting the west ledger bay
  fillBox(g, 35, 33, 53, 37, 36, 55, amberGlow, 'emissive_rune');
  fillBox(g, 34, 37, 52, 38, 37, 56, brassFn, 'brass');
  // Standing iron-framed chalk catch tally board (`plaster` chalk lines on dark slate) grounded on quay deck y=6
  fillBox(g, 24, 6, 24, 27, 48, 27, tarOakFn, 'timber');
  fillBox(g, 24, 6, 39, 27, 48, 42, tarOakFn, 'timber');
  fillBox(g, 24, 16, 24, 27, 48, 42, tarOakFn, 'timber');
  fillBox(g, 26, 22, 26, 28, 45, 40, chalkBoardFn, 'plaster');
  fillBox(g, 25, 21, 25, 29, 22, 41, ironFn, 'iron');
  fillBox(g, 25, 45, 25, 29, 46, 41, ironFn, 'iron');
  // Dry iron-hooped salt barrels clustered cleanly inside west bay
  drawDryBarrel(g, 32, 6, 86, 14, 4.2, oakFn, ironFn);
  drawDryBarrel(g, 41, 6, 94, 12, 3.8, oakFn, ironFn);
  drawDryBarrel(g, 27, 6, 96, 13, 4.0, oakFn, ironFn);

  // ---------------------------------------------------------------------------
  // 5. East Bay: Stacked Crushed-Ice Fish Crates (`ice`/`timber`, ZERO static water!)
  // ---------------------------------------------------------------------------
  // Slatted wooden display trestle bench supporting angled crushed-ice fish crates
  fillBox(g, 113, 6, 26, 135, 15, 96, tarOakFn, 'timber');
  fillBox(g, 112, 15, 25, 136, 17, 97, oakFn, 'timber');
  // Front row crushed-ice catch crates brimming with faceted ice & silver/coral fish
  drawFishCrateIce(g, 113, 18, 28, 11, 9, 15, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 113, 18, 48, 11, 9, 15, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 113, 18, 68, 11, 9, 15, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 113, 18, 84, 11, 9, 11, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  // Stacked rear crushed-ice reserve crates for deep market storytelling
  drawFishCrateIce(g, 125, 18, 30, 10, 10, 14, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 125, 28, 32, 9, 9, 12, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 125, 18, 52, 10, 10, 16, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  drawFishCrateIce(g, 125, 18, 76, 10, 10, 15, oakFn, tarOakFn, ironFn, crushedIce, silverFish, coralFish);
  // Extra dry cargo crate tucked near south-east corner column
  drawCargoCrate(g, 115, 6, 98, 13, 10, 11, oakFn, tarOakFn, ironFn);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_central_quay_walk`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_west_auction_bay`,
      minX: -3.3,
      maxX: -1.2,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_fish_bay`,
      minX: 1.2,
      maxX: 3.3,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_seawall_apron`,
      minX: -3.9,
      maxX: 3.9,
      minZ: 2.5,
      maxZ: 3.0,
      topY: 0.3,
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
  return finishBazaarHandle(entryId, g, ctx, {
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
  name: '灰港渔市码头雨棚',
  nameEn: 'Greyharbor Fishmarket Quay Canopy',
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
