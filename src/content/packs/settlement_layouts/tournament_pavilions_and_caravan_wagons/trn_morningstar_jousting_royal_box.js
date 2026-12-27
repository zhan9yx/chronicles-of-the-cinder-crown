/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/trn_morningstar_jousting_royal_box.js
 * Morningstar Jousting Royal Box (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 6.40m H x 5.20m D -> 144 x 128 x 104 vox):
 * - Lush wildflower meadow tournament apron with buttercup/crimson tufts & limestone curbing
 * - Elevated two-tier oak-and-ashlar viewing box with broad central red-carpet ceremonial stairs (1.60m clear)
 * - Gilded heraldic heater shields flanking the viewing parapet facing the tilt yard (+Z)
 * - High-backed crimson velvet royal chairs & flanking noble bench seating across both tiers
 * - Crimson-and-gold striped pitched tent roof with scalloped awning valances & swallowtail pennants
 * - Corner brass standard finials & hanging pierced brass festival lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawGlazedJar,
  drawHangingLantern,
  drawRoundPost,
  drawShieldEmblem,
  drawSwallowtailPennant,
  drawWildflowerTuft,
  finishTournamentHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './tournament_helpers.js';

export const entryId = 'trn_morningstar_jousting_royal_box';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed ceremonial stair & royal box entry
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'foliage',
  'soil',
  'iron',
  'brass',
  'fabric',
  'silk',
  'glaze',
  'emissive_rune',
]);

// Unobstructed royal entry bay & carpet promenade runs straight along Z across x in [60..91] (cx = 76 -> -16..+15 = 32 vox = 1.60m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 13,
  xMinOff: -16,
  xMaxOff: 15,
  minClearHeightVox: 48, // y = 14..61 (2.40m clear headroom under scalloped front awning valance)
  zMinOff: 2, // z = 58..104 (lower viewing box terrace + grand front stair opening!)
  zMaxOff: 48,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_royal_box_front_stairs',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.8, y: 0.1, z: 1.5 }, max: { x: 0.8, y: 0.65, z: 2.4 } }),
    topY: 0.65,
  }),
  Object.freeze({
    id: 'span_royal_box_tier1_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.8, y: 0.65, z: 0.1 }, max: { x: 2.8, y: 0.65, z: 1.5 } }),
    topY: 0.65,
  }),
  Object.freeze({
    id: 'span_royal_box_tier2_dais',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.8, y: 1.25, z: -1.7 }, max: { x: 2.8, y: 1.25, z: -0.1 } }),
    topY: 1.25,
  }),
]);

function drawRoyalChair(g, cx, y0, cz, oakFn, endFn, velvetFn, brassFn) {
  // Turned oak legs grounded onto dais
  for (const ox of [-5, 4]) {
    for (const oz of [-5, 4]) {
      g.box(cx + ox, y0, cz + oz, cx + ox + 1, y0 + 8, cz + oz + 1, oakFn, 'timber');
    }
  }
  // Stretcher rails
  g.box(cx - 5, y0 + 2, cz - 4, cx + 5, y0 + 3, cz - 4, oakFn, 'timber');
  g.box(cx - 5, y0 + 2, cz + 4, cx + 5, y0 + 3, cz + 4, oakFn, 'timber');
  // Carved seat frame + plump crimson velvet cushion
  g.box(cx - 6, y0 + 7, cz - 6, cx + 6, y0 + 8, cz + 6, oakFn, 'timber');
  g.box(cx - 5, y0 + 9, cz - 5, cx + 5, y0 + 11, cz + 5, velvetFn, 'silk');
  // Curved oak armrests with brass front finials
  for (const s of [-1, 1]) {
    const ax = s < 0 ? cx - 6 : cx + 5;
    g.box(ax, y0 + 9, cz - 5, ax + 1, y0 + 14, cz + 5, oakFn, 'timber');
    g.box(ax, y0 + 13, cz - 5, ax + 1, y0 + 14, cz + 6, endFn, 'endgrain');
    g.box(ax, y0 + 15, cz + 4, ax + 1, y0 + 16, cz + 6, brassFn, 'brass');
  }
  // High gilded royal backrest facing +Z
  g.box(cx - 6, y0 + 9, cz - 6, cx + 6, y0 + 25, cz - 5, oakFn, 'timber');
  g.box(cx - 4, y0 + 12, cz - 4, cx + 4, y0 + 23, cz - 4, velvetFn, 'silk');
  // Brass crown crest on backrest top
  g.box(cx - 6, y0 + 26, cz - 6, cx - 5, y0 + 28, cz - 5, brassFn, 'brass');
  g.box(cx + 5, y0 + 26, cz - 6, cx + 6, y0 + 28, cz - 5, brassFn, 'brass');
  g.box(cx - 2, y0 + 26, cz - 6, cx + 2, y0 + 29, cz - 5, brassFn, 'brass');
}

function buildGrid() {
  const dimX = 152;
  const dimY = 136;
  const dimZ = 112;
  const cx = 76;
  const cz = 56;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..147] = 144 vox = 7.20m, y: [0..127] = 128 vox = 6.40m, z: [4..107] = 104 vox = 5.20m
  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 107;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly canonical paint() presets)
  const meadowSoil = (x, y, z) => lerpColorHex(0x4b3b28, 0x675035, hash2(x >> 1, z >> 1, 501));
  const meadowGrass = (x, y, z) => {
    const wave = Math.sin(x * 0.14 + z * 0.12) * 0.5 + 0.5;
    return lerpColorHex(0x3f7836, 0x72a648, wave * 0.5 + hash3(x >> 1, y >> 1, z >> 1, 503) * 0.5);
  };
  const petalGold = (x, y, z) => lerpColorHex(0xefc03a, 0xfae175, hash3(x, y, z, 509));
  const petalCrimson = (x, y, z) => lerpColorHex(0xb8363c, 0xe06a64, hash3(x, y, z, 511));
  const petalDaisy = (x, y, z) => lerpColorHex(0xe8e4d8, 0xfaf7ee, hash3(x, y, z, 517));
  const roughStone = paint('ashlar', 0x7d7a72, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const limestoneWall = paint('ashlar', 0xc9c2b2, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const limestoneDeck = paint('ashlar', 0xd6cfc0, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.07 });
  const oakTimber = paint('timber', 0x5c3c24, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const oakDeck = paint('timber', 0x724b2c, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 });
  const oakEndgrain = (x, y, z) => {
    const ring = Math.sin(Math.hypot((x % 7) - 3, (z % 7) - 3) * 1.45) * 0.5 + 0.5;
    return lerpColorHex(0xa88254, 0xd4b27d, ring * 0.55 + hash3(x, y, z, 521) * 0.45);
  };
  const royalCrimson = paint('silk', 0x9b1f2a, { variance: 0.07 });
  const velvetDeep = paint('silk', 0x781421, { variance: 0.065 });
  const goldSilk = paint('silk', 0xd9aa3e, { variance: 0.065 });
  const ivorySilk = paint('silk', 0xe6ddc7, { variance: 0.055 });
  const royalBlue = paint('silk', 0x264170, { variance: 0.07 });
  const brassCol = paint('metal', 0xd1a23b, { variance: 0.065 });
  const ironCol = paint('metal', 0x2f343c, { variance: 0.07 });
  const whiteGlaze = paint('glaze', 0xdcd6c4, { variance: 0.06 });
  const cobaltGlaze = paint('glaze', 0x2d538a, { variance: 0.07 });
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.45 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a3 : p > 0.28 ? 0xffb838 : 0xe07620;
  };

  // ---------------------------------------------------------------------------
  // 1. Lush Wildflower Meadow Tournament Apron (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, roughStone(x, 0, z), 'stone');
      const isBorder = edgeX < 7 || edgeZ < 7;
      g.set(x, 1, z, isBorder ? meadowGrass(x, 1, z) : meadowSoil(x, 1, z), isBorder ? 'foliage' : 'soil');
      if (edgeX < 10 || edgeZ < 10) {
        g.set(x, 2, z, meadowGrass(x, 2, z), 'foliage');
      } else {
        g.set(x, 2, z, limestoneDeck(x, 2, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Front meadow entry stone runner leading to grand crimson staircase
  g.box(56, 2, 86, 95, 2, 107, limestoneDeck, 'ashlar');
  g.box(62, 2, 86, 89, 2, 107, royalCrimson, 'fabric');
  g.box(60, 2, 86, 61, 2, 107, goldSilk, 'fabric');
  g.box(90, 2, 86, 91, 2, 107, goldSilk, 'fabric');

  // Wildflower meadow tufts framing all 4 corners with exposed rich soil beds
  for (const [fx, fz, rad, h, pFn, seed] of [
    [14, 14, 6, 8, petalGold, 541],
    [137, 14, 6, 9, petalCrimson, 547],
    [14, 97, 6, 8, petalDaisy, 557],
    [137, 97, 6, 8, petalGold, 563],
    [28, 99, 4, 6, petalCrimson, 569],
    [124, 99, 4, 6, petalDaisy, 571],
  ]) {
    g.box(fx - rad, 2, fz - rad, fx + rad, 2, fz + rad, meadowSoil, 'soil');
    drawWildflowerTuft(g, fx, 3, fz, rad, h, meadowGrass, pFn, seed);
  }

  // ---------------------------------------------------------------------------
  // 2. Elevated Two-Tier Viewing Box Plinth & Ceremonial Grand Stairs (1.60m clear)
  // ---------------------------------------------------------------------------
  // Tier 1 Deck (x: 16..135, z: 54..85, y = 2..13 -> deck surface y = 13)
  g.box(16, 2, 54, 135, 11, 85, limestoneWall, 'ashlar');
  g.box(15, 2, 54, 136, 4, 86, roughStone, 'stone');
  g.box(16, 12, 54, 135, 13, 85, oakDeck, 'timber');
  // Recessed oak arch panelling along Tier 1 front plinth wings
  for (const ax of [24, 38, 106, 120]) {
    g.box(ax, 5, 85, ax + 9, 10, 85, oakTimber, 'timber');
    g.box(ax + 1, 6, 86, ax + 8, 9, 86, royalCrimson, 'fabric');
    g.box(ax, 10, 86, ax + 9, 10, 86, brassCol, 'brass');
  }

  // Tier 2 Elevated Royal Dais (x: 16..135, z: 18..53, y = 2..25 -> deck surface y = 25)
  g.box(16, 2, 18, 135, 23, 53, limestoneWall, 'ashlar');
  g.box(15, 2, 17, 136, 4, 54, roughStone, 'stone');
  g.box(16, 24, 18, 135, 25, 53, oakDeck, 'timber');
  // Brass fascia edge nosing on Tier 2 riser overlooking Tier 1
  g.box(16, 24, 53, 135, 25, 54, brassCol, 'brass');

  // Grand crimson-and-gold central aisle carpet across Tier 1 & Tier 2
  g.box(62, 13, 54, 89, 13, 85, royalCrimson, 'fabric');
  g.box(60, 13, 54, 61, 13, 85, goldSilk, 'fabric');
  g.box(90, 13, 54, 91, 13, 85, goldSilk, 'fabric');
  g.box(62, 25, 24, 89, 25, 53, royalCrimson, 'fabric');
  g.box(60, 25, 24, 61, 25, 53, goldSilk, 'fabric');
  g.box(90, 25, 24, 91, 25, 53, goldSilk, 'fabric');

  // Stepped wide grand ceremonial staircase from meadow apron (z = 104, y = 2) to Tier 1 (z = 86, y = 13)
  // Full clear opening x in [60..91] (32 vox = 1.60m!) flanked by dressed stone cheek walls!
  const stepCount = 5;
  for (let s = 0; s < stepCount; s += 1) {
    const sy = 11 - s * 2;
    const sz0 = 86 + s * 4;
    const sz1 = Math.min(104, sz0 + 3);
    g.box(60, 2, sz0, 91, sy, sz1, limestoneDeck, 'ashlar');
    // 2-vox thick royal carpet tread so LOD1 downsample(2) preserves vivid crimson-and-gold stairs!
    g.box(62, Math.max(2, sy - 1), sz0, 89, sy, sz1, royalCrimson, 'fabric');
    g.box(60, Math.max(2, sy - 1), sz0, 61, sy, sz1, goldSilk, 'fabric');
    g.box(90, Math.max(2, sy - 1), sz0, 91, sy, sz1, goldSilk, 'fabric');
  }
  // Stepped stone stair cheek balustrades with brass newel urns (strictly outside x: [60..91]!)
  for (const bx of [53, 93]) {
    g.box(bx, 2, 86, bx + 5, 16, 102, limestoneWall, 'ashlar');
    g.box(bx, 17, 86, bx + 5, 18, 102, oakEndgrain, 'endgrain');
    g.box(bx, 14, 101, bx + 5, 22, 105, limestoneWall, 'ashlar');
    g.box(bx - 1, 23, 100, bx + 6, 24, 106, brassCol, 'brass');
    drawGlazedJar(g, bx + 2, 25, 103, 7, 2.4, whiteGlaze, cobaltGlaze);
  }
  // Internal Tier 1 -> Tier 2 broad center step riser (x: 60..91, z: 50..53, y: 14..23)
  for (let s = 0; s < 3; s += 1) {
    const sy = 21 - s * 3;
    const sz = 50 + s * 2;
    g.box(60, 13, sz, 91, sy, sz + 2, oakDeck, 'timber');
    g.box(62, sy, sz, 89, sy, sz + 2, royalCrimson, 'fabric');
  }

  // ---------------------------------------------------------------------------
  // 3. Gilded Heraldic Shield Parapet (Front Wings + Sides + Rear Wall Screen)
  // ---------------------------------------------------------------------------
  // Front viewing parapet wings on Tier 1 (strictly outside x: [60..91]!)
  for (const [wx0, wx1] of [[16, 59], [92, 135]]) {
    // Low oak parapet rail wall (y = 14..29) draped in crimson & gold cloth
    g.box(wx0, 14, 83, wx1, 27, 85, oakTimber, 'timber');
    g.box(wx0, 14, 86, wx1, 27, 86, royalCrimson, 'silk');
    // Gold bullion horizontal border bands
    g.box(wx0, 14, 86, wx1, 15, 86, goldSilk, 'silk');
    g.box(wx0, 26, 86, wx1, 27, 86, goldSilk, 'silk');
    // Wide dressed oak & brass viewing ledge rail
    g.box(wx0, 28, 82, wx1, 29, 87, oakEndgrain, 'endgrain');
    g.box(wx0, 29, 86, wx1, 29, 87, brassCol, 'brass');
  }
  // 4 Hero Gilded Morningstar Heraldic Heater Shields mounted proud on the front parapet!
  for (const sx of [27, 47, 104, 124]) {
    drawShieldEmblem(g, sx, 15, 87, 1, 6, 12, {
      primaryFn: royalCrimson,
      secondaryFn: royalBlue,
      trimFn: brassCol,
      chargeFn: goldSilk,
      primaryMat: 'silk',
      trimMat: 'brass',
    });
  }
  // Flanking side waist balustrades on Tier 1 & Tier 2
  for (const sx of [16, 133]) {
    g.box(sx, 14, 54, sx + 2, 28, 83, oakTimber, 'timber');
    g.box(sx, 28, 54, sx + 2, 29, 83, brassCol, 'brass');
    g.box(sx, 26, 18, sx + 2, 39, 53, oakTimber, 'timber');
    g.box(sx, 39, 18, sx + 2, 40, 53, brassCol, 'brass');
  }
  // Ornate rear tapestry screen wall on Tier 2 (-Z, z = 18..20)
  g.box(16, 26, 18, 135, 68, 20, oakTimber, 'timber');
  // Rich heraldic crimson-and-gold rear royal tapestry panels
  for (let x = 22; x <= 129; x += 1) {
    const isStripe = Math.floor((x - 22) / 9) % 2 === 0;
    const colFn = isStripe ? royalCrimson : ivorySilk;
    g.box(x, 30, 21, x, 64, 21, colFn, 'silk');
  }
  g.box(22, 62, 21, 129, 64, 22, goldSilk, 'silk');
  g.box(22, 30, 21, 129, 31, 22, goldSilk, 'silk');
  // Central Morningstar royal crest shield behind the sovereign's aisle!
  drawShieldEmblem(g, cx, 41, 22, 1, 9, 18, {
    primaryFn: royalCrimson,
    secondaryFn: royalBlue,
    trimFn: brassCol,
    chargeFn: goldSilk,
    primaryMat: 'silk',
    trimMat: 'brass',
  });
  // Gilded flanking timber wainscoting & heraldic banners on rear exterior (-Z) so back view shines!
  for (const rx of [28, 54, 76, 98, 124]) {
    g.box(rx - 2, 26, 17, rx + 2, 68, 17, oakTimber, 'timber');
    g.box(rx - 1, 30, 16, rx + 1, 64, 16, brassCol, 'brass');
  }
  for (const bx of [41, 65, 87, 111]) {
    g.box(bx - 5, 34, 17, bx + 5, 62, 17, bx === 65 || bx === 87 ? royalCrimson : royalBlue, 'silk');
    g.box(bx - 5, 34, 17, bx + 5, 36, 17, goldSilk, 'brass');
    g.box(bx - 5, 60, 17, bx + 5, 62, 17, goldSilk, 'brass');
  }
  drawShieldEmblem(g, cx, 41, 16, -1, 7, 15, {
    primaryFn: royalCrimson,
    secondaryFn: royalBlue,
    trimFn: brassCol,
    chargeFn: goldSilk,
    primaryMat: 'silk',
    trimMat: 'brass',
  });

  // ---------------------------------------------------------------------------
  // 4. Royal Velvet Chairs & Noble Seating Across Both Tiers
  // ---------------------------------------------------------------------------
  // Tier 2 Sovereign Twin High-Backed Velvet Thrones (flanking center aisle!)
  drawRoyalChair(g, 42, 26, 36, oakTimber, oakEndgrain, velvetDeep, brassCol);
  drawRoyalChair(g, 110, 26, 36, oakTimber, oakEndgrain, velvetDeep, brassCol);
  // Central gilded herald's side-table with glazed chalice goblet between the thrones
  g.box(68, 26, 28, 83, 35, 34, oakTimber, 'timber');
  g.box(67, 35, 27, 84, 36, 35, brassCol, 'brass');
  drawGlazedJar(g, 76, 37, 31, 7, 2.2, cobaltGlaze, brassCol);
  // Tier 1 Lower Noble Box Velvet Bench Seating (left & right boxes overlooking tilt yard!)
  for (const [bx0, bx1] of [[24, 52], [100, 128]]) {
    g.box(bx0, 14, 62, bx1, 20, 72, oakTimber, 'timber');
    g.box(bx0 + 1, 21, 63, bx1 - 1, 23, 71, royalCrimson, 'silk');
    g.box(bx0, 14, 61, bx1, 26, 62, oakTimber, 'timber');
    g.box(bx0 + 1, 22, 63, bx1 - 1, 25, 63, velvetDeep, 'silk');
  }

  // ---------------------------------------------------------------------------
  // 5. Timber Corner Masts, Arched Proscenium & Scalloped Striped Tent Roof
  // ---------------------------------------------------------------------------
  // Six sturdy chamfered oak masts (front corner x=19,132 z=83; inner front piers x=56,95 z=83 clearing x:60..91; rear x=19,132 z=19)
  const masts = [
    [19, 83, 13, 86], [132, 83, 13, 86],
    [56, 83, 13, 76], [95, 83, 13, 76],
    [19, 19, 25, 86], [132, 19, 25, 86],
  ];
  for (const [mx, mz, my0, my1] of masts) {
    drawRoundPost(g, mx, mz, my0, my1, 2.3, oakTimber, oakEndgrain);
    g.box(mx - 3, my0, mz - 3, mx + 3, my0 + 4, mz + 3, limestoneWall, 'ashlar');
    g.box(mx - 3, my0 + 5, mz - 3, mx + 3, my0 + 6, mz + 3, brassCol, 'brass');
    g.box(mx - 3, Math.min(my1 - 3, 72), mz - 3, mx + 3, Math.min(my1 - 1, 74), mz + 3, brassCol, 'brass');
  }
  // Eave ring beams & rear gable king-posts rising to support pitched ridge
  g.box(16, 72, 17, 135, 76, 21, oakTimber, 'timber');
  g.box(16, 72, 81, 135, 76, 85, oakTimber, 'timber');
  g.box(16, 72, 17, 21, 76, 85, oakTimber, 'timber');
  g.box(130, 72, 17, 135, 76, 85, oakTimber, 'timber');
  // Diagonal knee braces framing central entrance arch (above y = 61!)
  drawBeam6(g, 57, 63, 83, 66, 72, 83, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 94, 63, 83, 85, 72, 83, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 21, 63, 83, 30, 72, 83, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 130, 63, 83, 121, 72, 83, oakTimber, 'timber', 1, 1, 1);

  // Longitudinal central ridge beam at y = 101..104 kept cleanly inside pitched roof canvas!
  g.box(74, 76, 18, 77, 102, 21, oakTimber, 'timber');
  g.box(74, 76, 81, 77, 102, 84, oakTimber, 'timber');
  g.box(16, 102, 49, 135, 105, 53, oakTimber, 'timber');
  // Supporting cross rafters tying outer eaves to central ridge beam
  for (const rx of [19, 56, 95, 132]) {
    drawBeam6(g, rx, 75, 19, rx, 104, 51, oakTimber, 'timber', 1, 1, 1);
    drawBeam6(g, rx, 75, 83, rx, 104, 51, oakTimber, 'timber', 1, 1, 1);
  }

  // Sweeping crimson, gold & ivory striped hipped-pavilion canvas roof
  const awningStripe = (x, y, z) => {
    const band = Math.floor((x - 10) / 8) % 3;
    return band === 0 ? royalCrimson(x, y, z) : band === 1 ? goldSilk(x, y, z) : ivorySilk(x, y, z);
  };
  for (let z = 11; z <= 91; z += 1) {
    const dz = Math.abs(z - 51);
    const tz = dz / 40;
    for (let x = 10; x <= 141; x += 1) {
      // Gentle royal marquee saddle flare along Z, curving cleanly down at outer side edges
      const sideFlare = Math.max(0, Math.abs(x - cx) - 56) / 10;
      const ySurf = Math.round(108 - Math.pow(tz, 1.08) * 35 - sideFlare * 3);
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        const col = dy === 0 ? awningStripe(x, py, z) : shadeColorHex(awningStripe(x, py, z), 0.84);
        g.set(x, py, z, col, 'silk');
      }
      // Scalloped hanging awning valance fringe along front/rear/side eaves (strictly y >= 62!)
      const isEdge = z <= 13 || z >= 89 || x <= 12 || x >= 139;
      if (isEdge) {
        const scallopPhase = (z <= 13 || z >= 89) ? x : z;
        const drop = 4 + Math.round(Math.sin(scallopPhase * 0.52) * 2.5 + 2.5);
        const yBot = Math.max(62, ySurf - drop);
        for (let py = yBot; py < ySurf; py += 1) {
          const isTrim = py === yBot;
          g.set(x, py, z, isTrim ? brassCol(x, py, z) : awningStripe(x, py, z), isTrim ? 'brass' : 'silk');
        }
      }
    }
  }
  // Gilded roof cresting bar along peak ridge (x: 16..135)
  g.box(16, 108, 50, 135, 110, 52, brassCol, 'brass');
  for (let x = 24; x <= 128; x += 16) {
    g.box(x, 111, 50, x + 1, 114, 52, brassCol, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 6. Corner Brass Standard Finials, Swallowtail Pennants & Glowing Lanterns
  // ---------------------------------------------------------------------------
  // Tall center royal morningstar mast rising straight from peak to y = 127 (6.40m exact odd!)
  g.box(cx - 2, 106, 49, cx + 1, 115, 52, brassCol, 'brass');
  g.box(cx - 1, 116, 50, cx, 127, 51, brassCol, 'brass');
  g.box(cx - 5, 120, 50, cx + 4, 121, 51, brassCol, 'brass');
  g.box(cx - 1, 117, 46, cx, 123, 55, brassCol, 'brass');
  drawSwallowtailPennant(g, cx + 1, 122, 50, 26, 5, 1, royalCrimson, goldSilk, brassCol);

  // Corner standard finials with glowing hanging lanterns anchored into mast collars
  const cornerStandards = [
    [19, 83, 1], [132, 83, -1], [19, 19, 1], [132, 19, -1],
  ];
  for (const [sx, sz, dirX] of cornerStandards) {
    g.box(sx - 1, 74, sz - 1, sx + 1, 109, sz + 1, brassCol, 'brass');
    g.box(sx - 2, 105, sz - 2, sx + 2, 109, sz + 2, brassCol, 'brass');
    drawSwallowtailPennant(g, sx, 99, sz, 18, 4, dirX, sz > 50 ? royalCrimson : royalBlue, goldSilk, brassCol);
  }
  // Twin glowing festival lanterns flanking the front royal entrance arch (strictly outside x: [60..91]!)
  for (const lx of [56, 95]) {
    g.box(lx - 1, 66, 83, lx + 1, 69, 91, ironCol, 'iron');
    drawHangingLantern(g, lx, 59, 90, 68, {
      frameFn: ironCol,
      frameMat: 'iron',
      capFn: brassCol,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
      chainMat: 'brass',
    });
  }
  // Interior hanging brass candelabra-lantern beneath ridge illuminating the royal chairs
  drawHangingLantern(g, cx, 84, 51, 103, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 3,
    halfH: 3,
    chainMat: 'brass',
  });

  // Grounded ceremonial heraldic lances flanking the front stair newels
  for (const [lx, colFn] of [[44, royalCrimson], [107, royalBlue]]) {
    g.box(lx, 2, 92, lx + 2, 6, 94, limestoneWall, 'ashlar');
    g.box(lx + 1, 6, 93, lx + 1, 56, 93, oakTimber, 'timber');
    g.box(lx, 6, 92, lx + 1, 54, 93, oakTimber, 'timber');
    g.box(lx, 54, 92, lx + 2, 62, 94, brassCol, 'brass');
    drawSwallowtailPennant(g, lx + 1, 47, 92, 13, 3, lx < 76 ? -1 : 1, colFn, goldSilk, brassCol);
  }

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
