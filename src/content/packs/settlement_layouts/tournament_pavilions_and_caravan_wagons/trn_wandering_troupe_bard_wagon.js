/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/trn_wandering_troupe_bard_wagon.js
 * Wandering Troupe Bard Wagon (`wildflower_meadow`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (4.40m W x 5.20m H x 7.20m D -> 88 x 104 x 144 vox):
 * - Wildflower meadow rutted track apron grounded cleanly at minY === 0
 * - Four ornate spoked iron-rimmed wooden wheels with brass hub caps & oak axle bolsters
 * - Carved mahogany & brass theatrical caravan body with mullioned amber glow windows
 * - Painted cobalt-and-gold ribbed barrel roof, brass chimney vent & waving troupe pennant
 * - Wide fold-down rear performance stage ramp (>= 1.40m clear deck!) with parted crimson curtains
 * - Twin front harness shafts resting on grounded hitch stand, glowing coach lamps & hanging lanterns (`emissive_rune`)
 * - Stowed pear-shaped mahogany lute, banded prop crates & glazed crimson amphora
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCrate,
  drawGlazedJar,
  drawHangingLantern,
  drawSpokedWheelYZ,
  drawSwallowtailPennant,
  drawWildflowerTuft,
  finishTournamentHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './tournament_helpers.js';

export const entryId = 'trn_wandering_troupe_bard_wagon';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox clear rear stage proscenium deck & ramp opening
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'foliage',
  'soil',
  'iron',
  'brass',
  'fabric',
  'silk',
  'glaze',
  'glass',
  'emissive_rune',
]);

// Unobstructed rear fold-down performance stage deck runs cleanly across x in [33..62] (cx = 48 -> -15..+14 = 30 vox = 1.50m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 25,
  xMinOff: -15,
  xMaxOff: 14,
  minClearHeightVox: 38, // y = 26..63 (1.90m clear proscenium opening!)
  zMinOff: -56, // z = 20..56 (stage ramp + open proscenium doorway)
  zMaxOff: -20,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_bard_wagon_stage_ramp',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.1, z: -3.5 }, max: { x: 1.1, y: 1.25, z: -2.6 } }),
    topY: 1.25,
  }),
  Object.freeze({
    id: 'span_bard_wagon_stage_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 1.25, z: -2.6 }, max: { x: 1.1, y: 1.25, z: -1.4 } }),
    topY: 1.25,
  }),
  Object.freeze({
    id: 'span_bard_wagon_interior',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.75, y: 1.25, z: -1.4 }, max: { x: 0.75, y: 1.25, z: 1.1 } }),
    topY: 1.25,
  }),
]);

function drawLute(g, cx, y0, cz, mahoganyFn, soundboardFn, brassFn) {
  // Pear-shaped soundbox resting upright on stage deck (z-thin along X facing -Z rear stage)
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const hw = Math.max(1, Math.round(Math.sin(t * Math.PI) * 3.4 + (1 - t) * 0.9));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isHole = dy >= 4 && dy <= 6 && Math.abs(dx) <= 1;
      g.set(cx + dx, y0 + dy, cz, mahoganyFn(cx + dx, y0 + dy, cz), 'timber');
      g.set(cx + dx, y0 + dy, cz - 1, isHole ? 0x1e1410 : soundboardFn(cx + dx, y0 + dy, cz - 1), 'timber');
    }
  }
  // Slender neck + angled brass pegbox
  g.box(cx - 1, y0 + 10, cz - 1, cx, y0 + 21, cz, mahoganyFn, 'timber');
  g.box(cx - 1, y0 + 21, cz - 1, cx + 1, y0 + 23, cz, brassFn, 'brass');
  // Brass bridge bar across soundbox
  g.box(cx - 2, y0 + 2, cz - 1, cx + 2, y0 + 2, cz - 1, brassFn, 'brass');
}

function buildGrid() {
  const dimX = 96;
  const dimY = 112;
  const dimZ = 152;
  const cx = 48;
  const cz = 76;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..91] = 88 vox = 4.40m, y: [0..103] = 104 vox = 5.20m, z: [4..147] = 144 vox = 7.20m
  const xMin = 4;
  const xMax = 91;
  const zMin = 4;
  const zMax = 147;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly canonical paint() presets)
  const roughStone = paint('ashlar', 0x76746e, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 });
  const earthTrack = (x, y, z) => lerpColorHex(0x664d36, 0x7f6244, hash2(x >> 3, z >> 3, 601));
  const meadowGrass = (x, y, z) => {
    const patch = hash2(x >> 3, z >> 3, 607);
    return lerpColorHex(0x417838, 0x6ba047, patch);
  };
  const tuftGrass = (x, y, z) => lerpColorHex(0x3f7637, 0x6ea347, hash3(x >> 1, y >> 1, z >> 1, 609));
  const petalButter = (x, y, z) => lerpColorHex(0xefca42, 0xfce782, hash3(x, y, z, 613));
  const petalBerry = (x, y, z) => lerpColorHex(0xbc3c52, 0xe36b7f, hash3(x, y, z, 617));
  const mahogany = paint('timber', 0x5d281f, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const mahoganyZY = paint('timber', 0x56231a, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 });
  const warmOak = paint('timber', 0x845a34, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 });
  const lightSpruce = paint('timber', 0xc29964, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const wheelEndgrain = (x, y, z) => lerpColorHex(0x9a7147, 0xc39864, hash3(x, y, z, 619));
  const ironCol = paint('metal', 0x2a2f38, { variance: 0.075 });
  const brassCol = paint('metal', 0xd5a63e, { variance: 0.065 });
  const cobaltRoof = paint('silk', 0x20477c, { variance: 0.07 });
  const cobaltDeep = paint('silk', 0x163158, { variance: 0.07 });
  const goldSilk = paint('silk', 0xd8aa3d, { variance: 0.065 });
  const crimsonVelvet = paint('silk', 0x9b2232, { variance: 0.07 });
  const wineGlaze = paint('glaze', 0x7c2235, { variance: 0.08 });
  const amberGlass = (x, y, z) => lerpColorHex(0xffc966, 0xffe4a0, hash3(x, y, z, 631));
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.52 + y * 0.48 + z * 0.52) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a8 : p > 0.28 ? 0xffb938 : 0xe2771f;
  };

  // ---------------------------------------------------------------------------
  // 1. Wildflower Meadow Road Track Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const isWheelRut = Math.abs(x - 20) <= 6 || Math.abs(x - 75) <= 6 || (x >= 26 && x <= 69 && z <= 32);
      const isOuterEdge = edgeX < 2 || edgeZ < 2;
      g.set(x, 0, z, (isOuterEdge || isWheelRut) ? roughStone(x, 0, z) : meadowGrass(x, 0, z), (isOuterEdge || isWheelRut) ? 'stone' : 'foliage');
      g.set(x, 1, z, isWheelRut ? earthTrack(x, 1, z) : meadowGrass(x, 1, z), isWheelRut ? 'soil' : 'foliage');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Subtle wildflower tufts flanking the roadside verge
  drawWildflowerTuft(g, 11, 2, 24, 5, 7, tuftGrass, petalButter, 641);
  drawWildflowerTuft(g, 84, 2, 26, 5, 8, tuftGrass, petalBerry, 643);
  drawWildflowerTuft(g, 10, 2, 80, 4, 7, tuftGrass, petalBerry, 647);
  drawWildflowerTuft(g, 85, 2, 78, 4, 7, tuftGrass, petalButter, 653);
  drawWildflowerTuft(g, 11, 2, 134, 5, 8, tuftGrass, petalButter, 659);
  drawWildflowerTuft(g, 84, 2, 132, 5, 7, tuftGrass, petalBerry, 661);

  // ---------------------------------------------------------------------------
  // 2. Four Ornate Spoked Iron-Rimmed Wooden Wheels & Undercarriage Bolsters
  // ---------------------------------------------------------------------------
  // Larger rear wheels (center y = 16, r = 14 -> bottom touches y = 2 cleanly on earth rut!)
  drawSpokedWheelYZ(g, 17, 16, 54, 14, {
    halfWidth: 2,
    tireThick: 1.8,
    felloeThick: 2.3,
    spokeCount: 8,
    spokeSpan: 1,
    tireFn: ironCol,
    tireMat: 'iron',
    felloeFn: mahoganyZY,
    felloeMat: 'timber',
    spokeFn: lightSpruce,
    spokeMat: 'timber',
    hubFn: brassCol,
    hubMat: 'brass',
    studFn: brassCol,
    studMat: 'brass',
    hubR: 3.4,
    hubExtraW: 2,
  });
  drawSpokedWheelYZ(g, 78, 16, 54, 14, {
    halfWidth: 2,
    tireThick: 1.8,
    felloeThick: 2.3,
    spokeCount: 8,
    spokeSpan: 1,
    tireFn: ironCol,
    tireMat: 'iron',
    felloeFn: mahoganyZY,
    felloeMat: 'timber',
    spokeFn: lightSpruce,
    spokeMat: 'timber',
    hubFn: brassCol,
    hubMat: 'brass',
    studFn: brassCol,
    studMat: 'brass',
    hubR: 3.4,
    hubExtraW: 2,
  });
  // Slightly smaller steerable front wheels (center y = 13, r = 11 -> bottom rests at y = 2!)
  drawSpokedWheelYZ(g, 19, 13, 108, 11, {
    halfWidth: 2,
    tireThick: 1.6,
    felloeThick: 2.1,
    spokeCount: 8,
    spokeSpan: 1,
    tireFn: ironCol,
    tireMat: 'iron',
    felloeFn: mahoganyZY,
    felloeMat: 'timber',
    spokeFn: lightSpruce,
    spokeMat: 'timber',
    hubFn: brassCol,
    hubMat: 'brass',
    studFn: brassCol,
    studMat: 'brass',
    hubR: 3.0,
    hubExtraW: 2,
  });
  drawSpokedWheelYZ(g, 76, 13, 108, 11, {
    halfWidth: 2,
    tireThick: 1.6,
    felloeThick: 2.1,
    spokeCount: 8,
    spokeSpan: 1,
    tireFn: ironCol,
    tireMat: 'iron',
    felloeFn: mahoganyZY,
    felloeMat: 'timber',
    spokeFn: lightSpruce,
    spokeMat: 'timber',
    hubFn: brassCol,
    hubMat: 'brass',
    studFn: brassCol,
    studMat: 'brass',
    hubR: 3.0,
    hubExtraW: 2,
  });

  // Grounding wheel chocks on earth rut so wheel contact spans solidly to y = 1!
  for (const [wx, wz] of [[17, 54], [78, 54], [19, 108], [76, 108]]) {
    g.box(wx - 2, 1, wz - 3, wx + 2, 3, wz + 3, roughStone, 'stone');
  }
  // Heavy solid oak axle beams & iron-banded undercarriage bolsters
  g.box(17, 14, 52, 78, 18, 56, mahogany, 'timber');
  g.box(19, 11, 106, 76, 15, 110, mahogany, 'timber');
  // Longitudinal iron-shod chassis reach rails linking front & rear axles
  g.box(24, 17, 46, 28, 22, 116, mahoganyZY, 'timber');
  g.box(67, 17, 46, 71, 22, 116, mahoganyZY, 'timber');
  g.box(23, 16, 46, 29, 17, 116, ironCol, 'iron');
  g.box(66, 16, 46, 72, 17, 116, ironCol, 'iron');
  // Bolster risers cradling wagon deck solidly onto both axles
  g.box(22, 18, 51, 73, 22, 57, mahogany, 'timber');
  g.box(22, 15, 105, 73, 22, 111, mahogany, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Wagon Deck, Front Coachman Bench & Grounded Twin Harness Shafts (+Z)
  // ---------------------------------------------------------------------------
  // Solid planked deck (x: 20..75, z: 42..124, y = 22..25 -> floor top y = 25)
  g.box(20, 22, 42, 75, 25, 124, warmOak, 'timber');
  // Gilded brass lower skirt trim & scalloped side valance moldings
  g.box(19, 22, 42, 76, 23, 124, brassCol, 'brass');
  for (let z = 44; z <= 104; z += 6) {
    g.box(19, 20, z, 20, 21, z + 3, mahoganyZY, 'timber');
    g.box(75, 20, z, 76, 21, z + 3, mahoganyZY, 'timber');
  }
  // Forward driver's seat box (+Z, z = 104..123)
  g.box(22, 26, 106, 73, 35, 117, mahogany, 'timber');
  g.box(24, 36, 107, 71, 38, 116, cobaltRoof, 'silk');
  g.box(22, 36, 116, 73, 37, 117, brassCol, 'brass');
  // Angled footboard & brass footrest rail
  g.box(22, 26, 118, 73, 28, 125, warmOak, 'timber');
  drawBeam6(g, 22, 28, 125, 22, 35, 125, brassCol, 'brass', 1, 0, 0);
  drawBeam6(g, 72, 28, 125, 72, 35, 125, brassCol, 'brass', 1, 0, 0);
  g.box(22, 34, 125, 73, 35, 126, brassCol, 'brass');

  // Twin carved harness shafts extending forward to z = 147, resting cleanly on grounded wooden hitch prop!
  g.box(31, 18, 116, 34, 21, 147, mahoganyZY, 'timber');
  g.box(61, 18, 116, 64, 21, 147, mahoganyZY, 'timber');
  g.box(30, 18, 143, 65, 21, 147, brassCol, 'brass'); // front yoke collar
  // Grounded oak hitch trestle cradling the shafts firmly to earth track (`y = 1..20`, zero floating!)
  g.box(31, 1, 138, 34, 19, 141, mahogany, 'timber');
  g.box(61, 1, 138, 64, 19, 141, mahogany, 'timber');
  g.box(29, 1, 137, 66, 3, 142, ironCol, 'iron');

  // Twin glowing brass coach headlamps anchored solidly into driver bench & front cabin wall (+Z)
  for (const lx of [18, 77]) {
    const wallX = lx < 48 ? 22 : 73;
    g.box(Math.min(wallX, lx), 35, 104, Math.max(wallX, lx), 40, 114, ironCol, 'iron');
    g.box(lx - 2, 41, 110, lx + 2, 43, 115, brassCol, 'brass');
    g.box(lx - 1, 44, 111, lx + 1, 49, 114, lanternGlow, 'emissive_rune');
    g.box(lx - 2, 50, 110, lx + 2, 52, 115, brassCol, 'brass');
    // Iron cage ribs flanking glowing coach lamp
    for (const ox of [-2, 2]) {
      for (const oz of [110, 115]) {
        g.box(lx + ox, 44, oz, lx + ox, 49, oz, ironCol, 'iron');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Carved Mahogany & Brass Theatrical Cabin + Glowing Mullioned Windows
  // ---------------------------------------------------------------------------
  // Side walls (x = 20..23 and x = 72..75, z = 44..104, y = 26..66)
  g.box(20, 26, 44, 23, 66, 104, mahoganyZY, 'timber');
  g.box(72, 26, 44, 75, 66, 104, mahoganyZY, 'timber');
  // Front cabin wall (z = 101..104) with small arched transom glow window above driver bench
  g.box(20, 26, 101, 75, 66, 104, mahogany, 'timber');
  // Recessed glowing front driver transom window
  g.clearBox(39, 44, 101, 56, 56, 104);
  g.box(40, 45, 101, 55, 55, 102, lanternGlow, 'emissive_rune');
  g.box(40, 45, 103, 55, 55, 103, amberGlass, 'glass');
  g.box(47, 45, 103, 48, 55, 104, brassCol, 'brass');
  g.box(40, 50, 103, 55, 50, 104, brassCol, 'brass');
  g.box(38, 43, 104, 57, 44, 105, brassCol, 'brass');
  g.box(38, 56, 104, 57, 57, 105, brassCol, 'brass');

  // Brass corner pilasters & carved wall moldings
  for (const [px, pz] of [[19, 44], [73, 44], [19, 101], [73, 101], [19, 73], [73, 73]]) {
    g.box(px, 26, pz, px + 3, 66, pz + 3, brassCol, 'brass');
  }
  // Recessed arched glowing stained-glass windows along BOTH wagon flanks!
  for (const wz of [58, 86]) {
    // Left wall (-X)
    g.clearBox(20, 38, wz - 6, 23, 56, wz + 6);
    g.box(22, 39, wz - 5, 22, 55, wz + 5, lanternGlow, 'emissive_rune');
    g.box(21, 39, wz - 5, 21, 55, wz + 5, amberGlass, 'glass');
    g.box(20, 47, wz - 5, 21, 47, wz + 5, brassCol, 'brass');
    g.box(20, 39, wz, 21, 55, wz, brassCol, 'brass');
    g.box(19, 37, wz - 7, 23, 38, wz + 7, brassCol, 'brass');
    g.box(19, 56, wz - 7, 23, 58, wz + 7, brassCol, 'brass');
    // Right wall (+X)
    g.clearBox(72, 38, wz - 6, 75, 56, wz + 6);
    g.box(73, 39, wz - 5, 73, 55, wz + 5, lanternGlow, 'emissive_rune');
    g.box(74, 39, wz - 5, 74, 55, wz + 5, amberGlass, 'glass');
    g.box(74, 47, wz - 5, 75, 47, wz + 5, brassCol, 'brass');
    g.box(74, 39, wz, 75, 55, wz, brassCol, 'brass');
    g.box(72, 37, wz - 7, 76, 38, wz + 7, brassCol, 'brass');
    g.box(72, 56, wz - 7, 76, 58, wz + 7, brassCol, 'brass');
  }
  // Ornate brass-framed theatrical sunburst medallions flanking lower side panels
  for (const wz of [58, 86]) {
    g.box(19, 28, wz - 4, 20, 34, wz + 4, cobaltDeep, 'silk');
    g.box(18, 30, wz - 2, 19, 32, wz + 2, goldSilk, 'brass');
    g.box(75, 28, wz - 4, 76, 34, wz + 4, cobaltDeep, 'silk');
    g.box(76, 30, wz - 2, 77, 32, wz + 2, goldSilk, 'brass');
  }
  // Parted cobalt & gold upper side canvas awnings over the mullioned windows (`fabric`, 3 vox thick for LOD1!)
  for (const sx of [16, 76]) {
    for (let dx = 0; dx < 4; dx += 1) {
      const xNow = sx === 16 ? 20 - dx : 75 + dx;
      const yNow = 64 - Math.floor(dx * 0.75);
      for (let z = 48; z <= 98; z += 1) {
        const stripe = Math.floor((z - 48) / 5) % 2 === 0;
        g.box(xNow, yNow - 2, z, xNow, yNow, z, stripe ? cobaltRoof : goldSilk, 'fabric');
      }
    }
    // Scalloped fabric fringe & side iron awning support struts tucked cleanly under awning eaves
    const strutX = sx === 16 ? 17 : 78;
    const wallX = sx === 16 ? 20 : 75;
    for (const sz of [50, 73, 96]) {
      drawBeam6(g, Math.min(strutX, wallX), 58, sz, Math.max(strutX, wallX), 62, sz, ironCol, 'iron', 0, 1, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Rear Open Proscenium Archway & Fold-Down Performance Stage Ramp (-Z)
  // ---------------------------------------------------------------------------
  // Rear wall frame leaving wide unobstructed doorway x in [33..62] (`1.50m` clear!)
  g.box(20, 26, 44, 32, 66, 47, mahogany, 'timber');
  g.box(63, 26, 44, 75, 66, 47, mahogany, 'timber');
  g.box(32, 64, 44, 63, 67, 47, brassCol, 'brass');
  // Parted crimson velvet proscenium curtains strictly outside x: [33..62]!
  g.box(25, 26, 42, 32, 63, 44, crimsonVelvet, 'silk');
  g.box(63, 26, 42, 70, 63, 44, crimsonVelvet, 'silk');
  g.box(31, 41, 41, 32, 43, 44, goldSilk, 'brass');
  g.box(63, 41, 41, 64, 43, 44, goldSilk, 'brass');
  // Valance curtain swag across proscenium header (y = 64..67 -> clear above y = 63!)
  g.box(25, 64, 41, 70, 67, 43, crimsonVelvet, 'silk');
  g.box(25, 64, 41, 70, 64, 41, goldSilk, 'brass');

  // Red velvet stage runner carpeting interior & rear stage deck!
  g.box(36, 25, 22, 59, 25, 98, crimsonVelvet, 'silk');
  g.box(34, 25, 22, 35, 25, 98, goldSilk, 'silk');
  g.box(60, 25, 22, 61, 25, 98, goldSilk, 'silk');

  // Fold-down rear performance stage deck (x: 22..73, z: 20..42, y = 22..25)
  g.box(22, 22, 20, 73, 25, 42, warmOak, 'timber');
  g.box(22, 22, 20, 73, 23, 21, brassCol, 'brass');
  // Sturdy oak & iron trestle legs grounding the stage deck onto the track (y = 1..22)
  for (const lx of [24, 69]) {
    g.box(lx, 1, 22, lx + 2, 22, 24, mahogany, 'timber');
    g.box(lx, 1, 21, lx + 2, 3, 25, ironCol, 'iron');
  }
  drawBeam6(g, 25, 16, 24, 25, 23, 42, ironCol, 'iron', 1, 1, 1);
  drawBeam6(g, 70, 16, 24, 70, 23, 42, ironCol, 'iron', 1, 1, 1);
  // Wide hinged performer loading ramp descending cleanly from z = 20 (y=24) to z = 6 (y=2)
  for (let dz = 0; dz <= 14; dz += 1) {
    const pz = 20 - dz;
    const py = Math.round(24 - (dz / 14) * 22);
    g.box(28, Math.max(1, py - 2), pz, 67, py, pz, warmOak, 'timber');
    g.box(36, py, pz, 59, py, pz, crimsonVelvet, 'silk');
    // Iron ramp cleat ribs & side curb rails
    if (dz % 3 === 0) g.box(29, py, pz, 66, py, pz, ironCol, 'iron');
    g.box(28, py + 1, pz, 29, py + 2, pz, brassCol, 'brass');
    g.box(66, py + 1, pz, 67, py + 2, pz, brassCol, 'brass');
  }
  // Taut 2x2x2 brass stage suspension stay-chains from rear corner posts down to stage edge
  drawBeam6(g, 21, 61, 45, 23, 25, 21, brassCol, 'brass', 1, 1, 1);
  drawBeam6(g, 73, 61, 45, 71, 25, 21, brassCol, 'brass', 1, 1, 1);

  // Decorative underside oak & iron cross-ribs and stowed coil of stage rigging rope (`fabric`)
  for (let z = 50; z <= 102; z += 12) {
    g.box(24, 19, z, 71, 21, z + 2, mahogany, 'timber');
    g.box(23, 18, z + 1, 25, 22, z + 1, ironCol, 'iron');
    g.box(70, 18, z + 1, 72, 22, z + 1, ironCol, 'iron');
  }
  // Ornate brass coach scroll brackets beneath driver footboard & rear stage corners
  for (const bx of [24, 70]) {
    drawBeam6(g, bx, 18, 114, bx, 25, 123, ironCol, 'iron', 1, 1, 1);
    g.box(bx - 1, 22, 42, bx + 2, 25, 44, ironCol, 'iron');
  }
  // Coiled canvas rigging bundle beside front driver box (`fabric` + brass buckle!)
  g.box(24, 26, 106, 30, 32, 112, goldSilk, 'fabric');
  g.box(26, 26, 105, 28, 32, 113, cobaltRoof, 'fabric');

  // Stowed props flanking the rear stage deck (strictly outside x: [33..62]!)
  drawLute(g, 27, 26, 36, mahogany, lightSpruce, brassCol);
  drawCrate(g, 64, 26, 29, 72, 34, 38, mahogany, lightSpruce, brassCol, { trimMat: 'endgrain', metalMat: 'brass' });
  drawGlazedJar(g, 68, 35, 33, 8, 2.5, wineGlaze, brassCol);

  // Twin hanging theatrical lanterns flanking the rear proscenium stage
  for (const lx of [22, 73]) {
    g.box(lx - 1, 60, 34, lx + 1, 63, 44, ironCol, 'iron');
    drawHangingLantern(g, lx, 53, 35, 62, {
      frameFn: ironCol,
      frameMat: 'iron',
      capFn: brassCol,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 2,
      chainMat: 'brass',
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Painted Cobalt-and-Gold Barrel Roof, Vent Stack & Troupe Pennant
  // ---------------------------------------------------------------------------
  // Front & rear lunette barrel-end tympanum walls (y = 66..86) with sculpted cobalt & brass theatrical lyre-starburst crests!
  for (let x = 20; x <= 75; x += 1) {
    const t = (x - 47.5) / 28.5;
    if (Math.abs(t) > 1.0) continue;
    const h = Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 20);
    g.box(x, 66, 44, x, 66 + h, 46, mahogany, 'timber');
    g.box(x, 66, 102, x, 66 + h, 104, mahogany, 'timber');
  }
  // Sculpted theatrical crest medallion on BOTH front (+Z z=105) and rear (-Z z=43) lunettes
  for (const [czFace, zBack] of [[105, 104], [43, 44]]) {
    // Deep cobalt oval backing with burnished brass rim
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const d = Math.hypot(dx / 11, dy / 7);
        if (d > 1.02) continue;
        const px = 48 + dx;
        const py = 74 + dy;
        const isRim = d >= 0.80;
        g.set(px, py, czFace, isRim ? brassCol(px, py, czFace) : cobaltDeep(px, py, czFace), isRim ? 'brass' : 'silk');
      }
    }
    // Carved golden theatrical lyre silhouette inside the cobalt oval!
    g.box(45, 70, czFace, 51, 71, czFace, brassCol, 'brass');
    g.box(43, 72, czFace, 44, 78, czFace, brassCol, 'brass');
    g.box(52, 72, czFace, 53, 78, czFace, brassCol, 'brass');
    g.box(44, 78, czFace, 52, 79, czFace, brassCol, 'brass');
    // Subtle taut golden lyre strings (on face flush with zBack!)
    g.box(46, 72, czFace, 46, 77, czFace, goldSilk, 'brass');
    g.box(48, 72, czFace, 48, 77, czFace, goldSilk, 'brass');
    g.box(50, 72, czFace, 50, 77, czFace, goldSilk, 'brass');
    // Small glowing marquee festoon gem lights flanking the crest
    for (const fx of [31, 35, 61, 65]) {
      g.box(fx, 70, zBack, fx + 1, 71, czFace, lanternGlow, 'emissive_rune');
    }
  }
  // Sweeping semicircular painted barrel roof (`z = 41..108`, overhang past walls!)
  for (let z = 41; z <= 108; z += 1) {
    const isGoldRib = ((z - 41) % 9 === 0) || z <= 43 || z >= 106;
    const isStripe = Math.floor((z - 41) / 6) % 2 === 0;
    for (let x = 18; x <= 77; x += 1) {
      const t = (x - 47.5) / 29.5;
      if (Math.abs(t) > 1.0) continue;
      const ySurf = Math.round(66 + Math.sqrt(Math.max(0, 1 - t * t)) * 22);
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        if (isGoldRib && dy === 0) {
          g.set(x, py, z, brassCol(x, py, z), 'brass');
        } else {
          const base = isStripe ? cobaltRoof(x, py, z) : cobaltDeep(x, py, z);
          g.set(x, py, z, dy === 0 ? base : shadeColorHex(base, 0.82), 'silk');
        }
      }
    }
  }
  // Gilded barrel roof crest rail
  g.box(46, 88, 41, 49, 90, 108, brassCol, 'brass');

  // Brass stove-pipe chimney vent near front-right barrel roof
  g.box(58, 80, 91, 63, 96, 96, ironCol, 'iron');
  g.box(57, 94, 90, 64, 97, 97, brassCol, 'brass');
  g.box(59, 98, 92, 62, 99, 95, ironCol, 'iron');

  // Tall festive troupe banner mast rising from rear barrel crest to y = 103 (`5.20m` exact odd!)
  g.box(46, 88, 44, 49, 96, 47, brassCol, 'brass');
  g.box(47, 96, 45, 48, 103, 46, brassCol, 'brass');
  drawSwallowtailPennant(g, 48, 97, 45, 22, 4, 1, crimsonVelvet, goldSilk, brassCol);

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTournamentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
