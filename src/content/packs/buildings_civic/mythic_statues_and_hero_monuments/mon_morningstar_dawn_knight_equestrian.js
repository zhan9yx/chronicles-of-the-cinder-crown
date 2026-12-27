/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/mon_morningstar_dawn_knight_equestrian.js
 * Morningstar Dawn Knight Equestrian Monument (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 9.20m H x 6.60m D -> 152 x 184 x 132 vox):
 * - Stepped cream-limestone hexagonal commemorative plaza terrace with recessed front stair,
 *   corner wildflower planter beds, inlaid bronze compass ribs, four corner bronze braziers
 *   (`emissive_rune`, zero static magma), and two tall crimson memorial banner standards
 * - Fluted ashlar equestrian plinth with carved bronze battle-relief plaques, cornice dentils,
 *   and sculpted battlefield rock crest anchoring the rearing steed's hind hooves and billowing tail
 * - Heroic gilded-bronze rearing warhorse in dynamic armored barding with crimson-silk caparison
 *   and sculpted dawn-knight paladin raising a skyward steel broadsword
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBezierTube6,
  drawBronzePlaqueX,
  drawBronzePlaqueZ,
  drawBrazierPedestal,
  drawCapsule6,
  drawLine6,
  drawMemorialBannerPole,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillHexPrism,
  finishMonumentHandle,
  hash2,
  hash3,
  hexNormZ,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './monument_helpers.js';

export const entryId = 'mon_morningstar_dawn_knight_equestrian';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'brass',
  'iron',
  'fabric',
  'silk',
  'soil',
  'foliage',
  'emissive_rune',
]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `${entryId}_lower_hex_terrace`,
    kind: 'plaza_step',
    walkable: true,
    topY: 0.2,
    bottomY: 0.0,
    minX: -3.6,
    maxX: 3.6,
    minZ: -3.2,
    maxZ: 3.2,
  }),
  Object.freeze({
    id: `${entryId}_mid_hex_terrace`,
    kind: 'plaza_step',
    walkable: true,
    topY: 0.4,
    bottomY: 0.2,
    minX: -3.0,
    maxX: 3.0,
    minZ: -2.7,
    maxZ: 2.7,
  }),
  Object.freeze({
    id: `${entryId}_upper_hex_terrace`,
    kind: 'plaza_deck',
    walkable: true,
    topY: 0.6,
    bottomY: 0.4,
    minX: -2.4,
    maxX: 2.4,
    minZ: -2.15,
    maxZ: 2.15,
  }),
  Object.freeze({
    id: `${entryId}_south_processional_apron`,
    kind: 'approach_apron',
    walkable: true,
    topY: 0.2,
    bottomY: 0.0,
    minX: -1.1,
    maxX: 1.1,
    minZ: 2.4,
    maxZ: 3.3,
  }),
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  const dimX = 160;
  const dimY = 192;
  const dimZ = 144;
  const cx = 79.5;
  const cz = 71.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Curated cream-limestone, crimson heraldry, and gilded-bronze palette
  const limestoneBase = paint('ashlar', 0xe2d6be, { plane: 'xz', courseH: 4, blockW: 12, blockD: 12, variance: 0.07 });
  const limestoneWall = paint('ashlar', 0xdcd0b6, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.07 });
  const limestoneSide = paint('ashlar', 0xd8cbb0, { plane: 'zy', courseH: 4, blockW: 10, variance: 0.07 });
  const plasterTrim = paint('plaster', 0xefe6d5, { variance: 0.05 });
  const darkBaseStone = paint('ashlar', 0x6f6c66, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.08 });
  const outcropStone = paint('ashlar', 0x7b756b, { variance: 0.1 });
  const bronzeGold = paint('metal', 0xd3a341, { variance: 0.08 });
  const bronzeWarm = paint('metal', 0xc28e32, { variance: 0.08 });
  const bronzeHighlight = paint('metal', 0xe8c468, { variance: 0.06 });
  const steelBlade = paint('metal', 0xc4ccd6, { variance: 0.05 });
  const darkIron = paint('metal', 0x32363f, { variance: 0.06 });
  const crimsonSilk = paint('silk', 0xa21f2d, { variance: 0.08 });
  const crimsonFabric = paint('silk', 0x8f1a27, { variance: 0.07 });
  const oakTimber = paint('timber', 0x64432a, { plane: 'xy', variance: 0.07 });
  const soilFn = makeToneNoise(0x4b3826, 0x63482d, 23, 2);
  const grassFn = makeToneNoise(0x426e2e, 0x6a9a3b, 47, 2);
  const petalGold = 0xf2c84b;
  const petalBlue = 0x5c84d6;
  const emberFn = (x, y, z) => lerpColorHex(0xff9b28, 0xffe478, Math.min(1, ((y % 5) / 4) * 0.65 + hash3(x, y, z, 9) * 0.35));

  const bronzeStatue = (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - 68) / 110));
    const base = lerpColorHex(bronzeWarm(x, y, z), bronzeGold(x, y, z), t);
    const sheen = 0.94 + 0.14 * Math.sin(x * 0.25 + y * 0.18 + z * 0.22);
    return shadeColorHex(base, sheen);
  };

  // =========================================================================
  // 1. Stepped Cream-Limestone Hexagonal Commemorative Plaza (y = 0..11)
  // =========================================================================
  fillHexPrism(g, cx, cz, 0, 1, 63, (x, y, z) => tintHeight(darkBaseStone(x, y, z), y, 0, 4, 0.85, 1.0), 'stone');
  fillHexPrism(g, cx, cz, 2, 3, 62, (x, y, z) => {
    const hn = hexNormZ(x - cx, z - cz, 62);
    if (hn > 0.955) return plasterTrim(x, y, z);
    const ang = Math.atan2(z - cz, x - cx);
    const spoke = Math.abs(Math.sin(ang * 3));
    if (spoke < 0.045) return bronzeWarm(x, y, z);
    return limestoneBase(x, y, z);
  }, 'ashlar');
  // Paint bronze inlay spokes explicitly with semantic 'brass'
  for (let z = 8; z <= 135; z += 1) {
    for (let x = 6; x <= 153; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const hn = hexNormZ(dx, dz, 61.5);
      if (hn > 0.95) continue;
      const d = Math.hypot(dx, dz);
      if (d < 20) continue;
      const ang = Math.atan2(dz, dx);
      if (Math.abs(Math.sin(ang * 3)) < 0.032) {
        g.set(x, 3, z, bronzeGold(x, 3, z), 'brass');
      }
    }
  }

  // Step 2 (y = 4..7)
  fillHexPrism(g, cx, cz, 4, 5, 53, (x, y, z) => tintHeight(limestoneWall(x, y, z), y, 4, 7, 0.88, 1.0), 'ashlar');
  fillHexPrism(g, cx, cz, 6, 7, 52, (x, y, z) => {
    const hn = hexNormZ(x - cx, z - cz, 52);
    return hn > 0.94 ? plasterTrim(x, y, z) : limestoneBase(x, y, z);
  }, 'ashlar');

  // Step 3 (y = 8..11)
  fillHexPrism(g, cx, cz, 8, 9, 43, (x, y, z) => tintHeight(limestoneWall(x, y, z), y, 8, 11, 0.9, 1.02), 'ashlar');
  fillHexPrism(g, cx, cz, 10, 11, 42, (x, y, z) => {
    const hn = hexNormZ(x - cx, z - cz, 42);
    return hn > 0.93 ? plasterTrim(x, y, z) : limestoneBase(x, y, z);
  }, 'ashlar');

  // Subtle decorative plaster coping band around Step 3 rim
  fillHexPrism(g, cx, cz, 11, 11, 42.5, plasterTrim, 'plaster', 39.5);

  // Grand recessed front ceremonial staircase (+Z) and rear step (-Z)
  fillBox(g, 58, 0, 128, 101, 3, 137, (x, y, z) => tintHeight(limestoneBase(x, y, z), y, 0, 3, 0.86, 1.02), 'ashlar');
  fillBox(g, 60, 4, 118, 99, 7, 129, (x, y, z) => tintHeight(limestoneBase(x, y, z), y, 4, 7, 0.88, 1.03), 'ashlar');
  fillBox(g, 62, 8, 108, 97, 11, 120, (x, y, z) => tintHeight(limestoneBase(x, y, z), y, 8, 11, 0.9, 1.04), 'ashlar');
  // Stair cheek walls flanking front steps
  for (const [x0, x1] of [[54, 58], [101, 105]]) {
    fillBox(g, x0, 0, 126, x1, 6, 137, limestoneSide, 'ashlar');
    fillBox(g, x0, 7, 126, x1, 8, 137, plasterTrim, 'plaster');
    fillBox(g, x0, 9, 128, x1, 10, 131, bronzeGold, 'brass');
    fillBox(g, x0, 4, 116, x1, 10, 127, limestoneSide, 'ashlar');
    fillBox(g, x0, 11, 116, x1, 12, 127, plasterTrim, 'plaster');
  }
  // Rear apron landing (-Z) grounded at y=0..3
  fillBox(g, 64, 0, 6, 95, 3, 15, (x, y, z) => tintHeight(limestoneBase(x, y, z), y, 0, 3, 0.85, 1.02), 'ashlar');

  // Even-odd aligned footprint pins guaranteeing 0.00% LOD0-LOD1 drift & minY === 0
  pinFootprintBounds(g, 4, 155, 6, 137, cx, cz, darkBaseStone, 'stone');
  // Flanking hex corner planter spurs anchoring x=4..155 firmly into the terrace curb
  fillBox(g, 4, 0, 66, 13, 4, 77, darkBaseStone, 'stone');
  fillBox(g, 146, 0, 66, 155, 4, 77, darkBaseStone, 'stone');
  fillBox(g, 5, 5, 67, 12, 6, 76, plasterTrim, 'plaster');
  fillBox(g, 147, 5, 67, 154, 6, 76, plasterTrim, 'plaster');
  fillBox(g, 6, 5, 68, 11, 6, 75, soilFn, 'soil');
  fillBox(g, 148, 5, 68, 153, 6, 75, soilFn, 'soil');

  // Wildflower planter beds flanking the stepped terrace corners
  const planterBeds = [
    [22, 6, 86, 36, 10, 96],
    [123, 6, 86, 137, 10, 96],
    [22, 6, 47, 36, 10, 57],
    [123, 6, 47, 137, 10, 57],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of planterBeds) {
    fillBox(g, x0, 4, z0, x1, y1 - 1, z1, limestoneWall, 'ashlar');
    fillBox(g, x0, y1, z0, x1, y1, z1, plasterTrim, 'plaster');
    fillBox(g, x0 + 2, y0, z0 + 2, x1 - 2, y1, z1 - 2, soilFn, 'soil');
    for (let z = z0 + 2; z <= z1 - 2; z += 1) {
      for (let x = x0 + 2; x <= x1 - 2; x += 1) {
        const h = hash2(x, z, 83);
        const tuftH = h > 0.65 ? 3 : h > 0.25 ? 2 : 1;
        for (let dy = 1; dy <= tuftH; dy += 1) {
          const isBlossom = dy === tuftH && hash3(x, y1 + dy, z, 19) > 0.72;
          const col = isBlossom
            ? (hash2(x, z, 97) > 0.45 ? petalGold : petalBlue)
            : grassFn(x, y1 + dy, z);
          g.set(x, y1 + dy, z, col, 'foliage');
        }
      }
    }
  }
  // Foliage tufts on extreme X planters
  for (const [bx, bz] of [[8, 71], [150, 71]]) {
    fillEllipsoid(g, bx, 8, bz, 3.0, 2.2, 3.4, grassFn, 'foliage');
    fillBox(g, bx - 1, 10, bz - 1, bx, 10, bz, petalGold, 'foliage');
  }

  // Timber ceremonial park benches on east/west terrace flanks
  for (const side of [-1, 1]) {
    const bx0 = side < 0 ? 44 : 111;
    const bx1 = bx0 + 4;
    fillBox(g, bx0, 12, 60, bx1, 15, 62, limestoneWall, 'ashlar');
    fillBox(g, bx0, 12, 81, bx1, 15, 83, limestoneWall, 'ashlar');
    fillBox(g, bx0, 16, 59, bx1, 17, 84, oakTimber, 'timber');
    fillBox(g, bx0 + (side < 0 ? 0 : 3), 18, 59, bx0 + (side < 0 ? 1 : 4), 21, 84, oakTimber, 'timber');
  }

  // Four corner standing bronze braziers with glowing amber ember cores
  for (const [bx, bz] of [[44, 102], [115, 102], [44, 41], [115, 41]]) {
    drawBrazierPedestal(g, bx, 8, bz, 15, limestoneWall, bronzeGold, darkIron, emberFn, 'ashlar');
  }

  // Two towering crimson memorial banner standards flanking the rear terrace corners
  drawMemorialBannerPole(g, 33, 8, 60, 56, {
    poleFn: oakTimber,
    poleMat: 'timber',
    trimFn: bronzeGold,
    fabricFn: crimsonFabric,
    fabricMat: 'fabric',
    bannerW: 10,
    bannerH: 26,
    dirZ: 1,
  });
  drawMemorialBannerPole(g, 126, 8, 60, 56, {
    poleFn: oakTimber,
    poleMat: 'timber',
    trimFn: bronzeGold,
    fabricFn: crimsonFabric,
    fabricMat: 'fabric',
    bannerW: 10,
    bannerH: 26,
    dirZ: 1,
  });

  // =========================================================================
  // 2. Stepped Equestrian Heroic Plinth & Battlefield Crest (y = 12..69)
  // =========================================================================
  // Base plinth socle (y = 12..21)
  fillBox(g, 56, 12, 46, 103, 17, 97, (x, y, z) => tintHeight(darkBaseStone(x, y, z), y, 12, 17, 0.88, 1.03), 'stone');
  fillBox(g, 57, 18, 47, 102, 20, 96, plasterTrim, 'plaster');
  fillBox(g, 59, 21, 49, 100, 22, 94, bronzeWarm, 'brass');

  // Main carved limestone die (y = 23..53)
  fillBox(g, 60, 23, 50, 99, 53, 93, (x, y, z) => {
    const useSide = Math.abs(x - cx) > 19;
    return tintHeight(useSide ? limestoneSide(x, y, z) : limestoneWall(x, y, z), y, 23, 53, 0.9, 1.04);
  }, 'ashlar');

  // Fluted corner pilasters framed in pale limestone + bronze capitals
  for (const [px0, px1] of [[58, 62], [97, 101]]) {
    for (const [pz0, pz1] of [[48, 52], [91, 95]]) {
      fillBox(g, px0, 23, pz0, px1, 51, pz1, plasterTrim, 'plaster');
      fillBox(g, px0 - 1, 52, pz0 - 1, px1 + 1, 53, pz1 + 1, bronzeGold, 'brass');
      fillBox(g, px0 - 1, 22, pz0 - 1, px1 + 1, 23, pz1 + 1, bronzeWarm, 'brass');
    }
  }

  // Recessed commemorative bronze battle-relief plaques on all four faces
  drawBronzePlaqueZ(g, cx, 29, 47, 93, 1, 13, bronzeGold, darkIron, bronzeHighlight);
  drawBronzePlaqueZ(g, cx, 29, 47, 50, -1, 13, bronzeGold, darkIron, bronzeHighlight);
  drawBronzePlaqueX(g, cz, 29, 47, 99, 1, 13, bronzeGold, darkIron, bronzeHighlight);
  drawBronzePlaqueX(g, cz, 29, 47, 60, -1, 13, bronzeGold, darkIron, bronzeHighlight);

  // Raised golden sunburst heraldic crest above the front inscription plaque
  fillEllipsoid(g, cx, 50, 95, 5.2, 4.2, 1.5, bronzeHighlight, 'brass');
  fillEllipsoid(g, cx, 50, 96, 2.5, 2.5, 1.1, emberFn, 'emissive_rune');
  // Subtle bronze laurel rosette studs on plinth corner pilasters
  for (const [rx, rz] of [[57, 94], [102, 94], [57, 49], [102, 49]]) {
    fillBox(g, rx, 37, rz, rx + 1, 39, rz + 1, bronzeHighlight, 'brass');
  }

  // Overhanging classical cornice with dentil corbels & bronze frieze (y = 54..63)
  fillBox(g, 58, 54, 48, 101, 55, 95, bronzeWarm, 'brass');
  // Dentil teeth around perimeter
  for (let x = 58; x <= 100; x += 4) {
    fillBox(g, x, 56, 47, x + 1, 57, 96, plasterTrim, 'plaster');
  }
  for (let z = 48; z <= 94; z += 4) {
    fillBox(g, 57, 56, z, 102, 57, z + 1, plasterTrim, 'plaster');
  }
  fillBox(g, 55, 58, 45, 104, 60, 98, plasterTrim, 'plaster');
  fillBox(g, 57, 61, 47, 102, 62, 96, bronzeGold, 'brass');
  fillBox(g, 58, 63, 48, 101, 64, 95, limestoneBase, 'ashlar');

  // Sculpted sloped stone battlefield outcrop crest (y = 65..72) grounding hind hooves & tail
  fillEllipsoid(g, cx, 66, 70, 17, 5.5, 20, outcropStone, 'stone');
  fillEllipsoid(g, cx, 69, 64, 13, 5.0, 14, outcropStone, 'stone');
  fillEllipsoid(g, cx, 67, 81, 12, 4.2, 11, outcropStone, 'stone');
  // Bronze wreath band wrapping base edge of plinth cap
  fillBox(g, 60, 65, 50, 99, 65, 93, (x, y, z) => {
    const edge = x <= 61 || x >= 98 || z <= 51 || z >= 92;
    return edge ? bronzeWarm(x, y, z) : outcropStone(x, y, z);
  }, 'stone');

  // =========================================================================
  // 3. Heroic Gilded-Bronze Rearing Warhorse (y = 68..140, facing +Z)
  // =========================================================================
  // Sweeping flowing horse tail arching down to weld solidly into the rear rock crest (classic equestrian counterweight!)
  drawBezierTube6(
    g,
    [cx, 103, 58],
    [cx, 99, 44],
    [cx, 84, 42],
    [cx, 69, 53],
    4.0,
    5.0,
    bronzeStatue,
    'brass',
    24
  );
  // Secondary sculpted tail locks flanking main plume
  drawBezierTube6(g, [cx - 2.5, 101, 57], [cx - 4.5, 93, 45], [cx - 4.0, 80, 46], [cx - 2.0, 70, 54], 2.2, 2.8, bronzeWarm, 'brass', 18);
  drawBezierTube6(g, [cx + 2.5, 101, 57], [cx + 4.5, 93, 45], [cx + 4.0, 80, 46], [cx + 2.0, 70, 54], 2.2, 2.8, bronzeWarm, 'brass', 18);

  // Planted muscular hind legs welded deeply into rock crest (y = 67..105)
  for (const side of [-1, 1]) {
    const hx = cx + side * 6.5;
    const zShift = side < 0 ? 1.5 : -2.0; // dynamic striding asymmetry
    // Hip / thigh
    drawCapsule6(g, [hx, 103, 60 + zShift], [hx + side * 1.0, 89, 64 + zShift], 5.6, 4.0, bronzeStatue, 'brass', 1.0, 1.15);
    // Hock
    drawCapsule6(g, [hx + side * 1.0, 89, 64 + zShift], [hx + side * 0.5, 79, 58 + zShift], 3.8, 2.6, bronzeStatue, 'brass');
    // Cannon bone down to fetlock & wide gilded hoof
    drawCapsule6(g, [hx + side * 0.5, 79, 58 + zShift], [hx + side * 0.5, 71, 61 + zShift], 2.5, 2.4, bronzeStatue, 'brass');
    fillCylinder(g, hx + side * 0.5, 61.5 + zShift, 67, 71, 3.2, bronzeHighlight, 'brass');
    // Short stone spur rising under hoof so grounding looks carved and monolithic
    fillCylinder(g, hx + side * 0.5, 61.5 + zShift, 64, 68, 4.6, outcropStone, 'stone');
  }

  // Sculpted rearing barrel torso (croup -> waist -> powerful deep chest pitched sharply up along +Z/+Y)
  drawCapsule6(g, [cx, 103, 60], [cx, 111, 70], 9.0, 8.6, bronzeStatue, 'brass', 1.08, 1.0);
  drawCapsule6(g, [cx, 111, 70], [cx, 121, 80], 8.8, 9.8, bronzeStatue, 'brass', 1.12, 1.02);
  // Sculpted rump haunches & shoulder muscles
  for (const side of [-1, 1]) {
    fillEllipsoid(g, cx + side * 5.2, 104, 59, 6.2, 6.8, 7.6, bronzeStatue, 'brass');
    fillEllipsoid(g, cx + side * 5.6, 120, 80, 5.8, 6.4, 6.4, bronzeStatue, 'brass');
  }
  // Armored peytral chest-plate with sunburst medallion
  fillEllipsoid(g, cx, 121, 88, 7.6, 6.2, 4.2, bronzeGold, 'brass');
  fillEllipsoid(g, cx, 121, 91.5, 3.4, 3.4, 1.5, bronzeHighlight, 'brass');

  // Crimson-silk heraldic caparison saddle cloth draped over hindquarters & flanks
  for (const side of [-1, 1]) {
    const sx = cx + side * 8.6;
    drawBezierTube6(g, [cx, 113, 65], [sx, 111, 63], [sx + side * 1.4, 101, 60], [sx + side * 1.8, 92, 58], 3.8, 2.2, crimsonSilk, 'silk', 14);
    drawBezierTube6(g, [cx, 116, 72], [sx, 113, 70], [sx + side * 1.2, 104, 68], [sx + side * 1.4, 96, 66], 3.2, 2.0, crimsonSilk, 'silk', 14);
    // Gold fringe along caparison lower border
    drawLine6(g, sx + side * 1.6, 92, 57, sx + side * 1.4, 96, 67, bronzeHighlight, 'brass', 1.1);
  }
  // Golden saddle blanket trim & high armored war-saddle cantle/pommel
  fillEllipsoid(g, cx, 116, 69, 6.8, 3.2, 7.5, crimsonSilk, 'silk');
  fillBox(g, 74, 119, 60, 85, 125, 63, bronzeHighlight, 'brass'); // cantle
  fillBox(g, 75, 121, 74, 84, 126, 76, bronzeHighlight, 'brass'); // pommel

  // Tucking heroic rearing forelegs arched skyward over +Z (slightly splayed for bolder Front silhouette)
  for (const side of [-1, 1]) {
    const fx = cx + side * 6.8;
    const lift = side > 0 ? 5.5 : -1.0; // right foreleg lifted higher in dramatic stride
    const knee = [fx + side * 1.8, 119 + lift, 96];
    const hoof = [fx + side * 1.2, 105 + lift * 0.7, 95];
    drawCapsule6(g, [fx, 122, 82], knee, 4.2, 2.9, bronzeStatue, 'brass');
    drawCapsule6(g, knee, hoof, 2.7, 2.2, bronzeStatue, 'brass');
    fillEllipsoid(g, hoof[0], hoof[1] - 1.0, hoof[2] + 0.5, 2.6, 2.1, 2.9, bronzeHighlight, 'brass');
  }

  // Powerfully arched stallion neck & billowing sculpted mane crest
  drawBezierTube6(
    g,
    [cx, 123, 80],
    [cx, 134, 83],
    [cx, 146, 86],
    [cx, 149, 95],
    6.4,
    4.2,
    bronzeStatue,
    'brass',
    18
  );
  // Sculpted flowing mane wave ridges
  drawBezierTube6(g, [cx, 128, 76], [cx, 139, 77], [cx, 150, 81], [cx, 154, 90], 3.2, 2.2, bronzeWarm, 'brass', 16);
  // Noble equine head (cheek jaws, muzzle, armored chanfron, ears, flowing crest forelock)
  drawCapsule6(g, [cx, 149, 95], [cx, 140, 106], 4.2, 2.6, bronzeStatue, 'brass', 1.15, 1.0);
  // Armored bronze chanfron & nasal ridge
  drawCapsule6(g, [cx, 150, 96], [cx, 143, 105], 2.5, 1.9, bronzeHighlight, 'brass');
  // Alert pointed ears
  drawCapsule6(g, [cx - 2.6, 152, 93], [cx - 3.6, 159, 92], 1.5, 0.9, bronzeStatue, 'brass');
  drawCapsule6(g, [cx + 2.6, 152, 93], [cx + 3.6, 159, 92], 1.5, 0.9, bronzeStatue, 'brass');
  // Bridle cheek ring + thickened flowing reins welded cleanly back to rider's left hand (LOD1 solid!)
  drawCapsule6(g, [cx - 3.0, 141, 103], [cx - 8.0, 135, 79], 1.35, 1.35, darkIron, 'iron');
  drawCapsule6(g, [cx + 3.0, 141, 103], [cx - 6.0, 135, 79], 1.35, 1.35, darkIron, 'iron');

  // =========================================================================
  // 4. Sword-Raised Gilded-Bronze Dawn Knight Paladin (y = 116..183)
  // =========================================================================
  // Greaved legs gripping horse flanks + stirrups
  for (const side of [-1, 1]) {
    const lx = cx + side * 8.5;
    drawCapsule6(g, [cx + side * 5.2, 122, 69], [lx + side * 1.4, 114, 75], 3.3, 2.6, bronzeStatue, 'brass');
    drawCapsule6(g, [lx + side * 1.4, 114, 75], [lx + side * 1.0, 102, 71], 2.4, 2.1, bronzeHighlight, 'brass');
    fillBox(g, Math.round(lx + side * 0.5) - 1, 99, 70, Math.round(lx + side * 0.5) + 1, 102, 75, bronzeGold, 'brass');
  }

  // Heroic cuirass torso with sculpted waist taper & flared armored faulds
  fillEllipsoid(g, cx, 125, 69, 6.2, 5.2, 5.0, bronzeWarm, 'brass');
  drawCapsule6(g, [cx, 125, 69], [cx, 142, 71], 5.8, 7.6, bronzeStatue, 'brass', 1.0, 0.78);
  // Raised gilded sunburst breastplate crest
  fillEllipsoid(g, cx, 137, 76, 3.8, 4.0, 1.8, bronzeHighlight, 'brass');

  // Layered fluted pauldrons & gorget
  for (const side of [-1, 1]) {
    fillEllipsoid(g, cx + side * 8.8, 143, 71, 4.4, 3.8, 4.2, bronzeHighlight, 'brass');
    fillEllipsoid(g, cx + side * 10.6, 141, 71, 3.2, 2.8, 3.4, bronzeGold, 'brass');
  }
  fillCylinder(g, cx, 71, 144, 147, 4.2, bronzeWarm, 'brass');

  // Billowing crimson-silk royal cape flowing dramatically backward (-Z) with clear air-gap above haunches
  for (let i = -3; i <= 3; i += 1) {
    const startX = cx + i * 2.5;
    const endX = cx + i * 3.7;
    const waveZ = Math.abs(i) % 2 === 0 ? -1.8 : 1.0;
    drawBezierTube6(
      g,
      [startX, 143, 66],
      [startX + i * 0.5, 137, 50 + waveZ],
      [endX, 126, 38 - waveZ],
      [endX, 113, 39],
      2.1,
      2.5,
      i === -3 || i === 3 ? bronzeHighlight : crimsonSilk,
      i === -3 || i === 3 ? 'brass' : 'silk',
      18
    );
  }
  // Anchor sweeping cape edge back cleanly onto rear arched horse tail strut
  drawCapsule6(g, [cx, 114, 39], [cx, 99, 44], 2.8, 2.5, crimsonSilk, 'silk');

  // Left arm holding reins & heraldic kite shield emblazoned with Dawn Sun
  drawCapsule6(g, [cx - 8.8, 142, 71], [cx - 11.2, 135, 76], 2.7, 2.3, bronzeStatue, 'brass');
  drawCapsule6(g, [cx - 11.2, 135, 76], [cx - 7.5, 135, 79], 2.3, 2.0, bronzeHighlight, 'brass');
  // Sculpted kite shield angled outward along left flank for stronger Front silhouette
  const shX = cx - 14.2;
  for (let dy = -11; dy <= 10; dy += 1) {
    const halfZ = dy >= 2 ? 6.2 - (dy - 2) * 0.25 : 6.2 * Math.max(0.2, (dy + 12) / 14);
    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
      const isBorder = Math.abs(dz) >= Math.floor(halfZ) - 1 || dy >= 9 || dy <= -10;
      const isSun = Math.hypot(dz, dy - 1) <= 2.6;
      const mat = isBorder || isSun ? 'brass' : 'silk';
      const col = isBorder ? bronzeHighlight(shX, 134 + dy, 74 + dz) : isSun ? emberFn(shX, 134 + dy, 74 + dz) : crimsonSilk(shX, 134 + dy, 74 + dz);
      const useMat = isSun ? 'emissive_rune' : mat;
      g.set(Math.round(shX), Math.round(134 + dy), Math.round(74 + dz), col, useMat);
      g.set(Math.round(shX + 1), Math.round(134 + dy), Math.round(74 + dz), col, useMat);
    }
  }
  // Brace shield back cleanly into left forearm
  drawLine6(g, shX + 1, 135, 75, cx - 10.2, 135, 76, bronzeWarm, 'brass', 1.45);

  // Winged crested sallet greathelm + glowing visor amber slit + arched plume
  fillEllipsoid(g, cx, 152, 72, 4.6, 5.4, 5.0, bronzeStatue, 'brass');
  // Face visor ridge & subtle warm dawn ember eye slit
  fillBox(g, 77, 151, 76, 82, 152, 77, emberFn, 'emissive_rune');
  fillBox(g, 79, 148, 76, 80, 155, 77, bronzeHighlight, 'brass');
  // Sweeping helmet wings
  for (const side of [-1, 1]) {
    drawBezierTube6(g, [cx + side * 4.0, 153, 71], [cx + side * 8.2, 156, 68], [cx + side * 9.5, 161, 64], [cx + side * 7.2, 165, 62], 1.6, 1.1, bronzeHighlight, 'brass', 12);
  }
  // Tall arched crimson silk helm crest plume
  drawBezierTube6(g, [cx, 157, 73], [cx, 164, 69], [cx, 161, 60], [cx, 148, 59], 2.0, 2.2, crimsonSilk, 'silk', 14);

  // Right arm raised powerfully skyward wielding the Dawn Broadsword (tip cleanly at y = 182..183!)
  drawCapsule6(g, [cx + 8.8, 142, 71], [cx + 12.6, 149, 74], 2.8, 2.4, bronzeStatue, 'brass');
  drawCapsule6(g, [cx + 12.6, 149, 74], [cx + 11.4, 156, 77], 2.4, 2.2, bronzeHighlight, 'brass');
  // Sword hilt, pommel & gilded cruciform crossguard (even-odd aligned grip)
  fillBox(g, 90, 152, 76, 91, 160, 77, bronzeHighlight, 'brass');
  fillBox(g, 89, 151, 75, 92, 153, 78, bronzeGold, 'brass'); // sunburst pommel
  fillBox(g, 84, 158, 75, 97, 160, 78, bronzeHighlight, 'brass'); // wide crossguard
  // Heroic gleaming steel broadsword blade rising cleanly to odd y = 183 (9.20m!)
  fillBox(g, 89, 161, 76, 92, 173, 77, steelBlade, 'iron');
  fillBox(g, 90, 161, 76, 91, 183, 77, (x, y, z) => shadeColorHex(steelBlade(x, y, z), 1.0 + (y - 161) * 0.008), 'iron');

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonumentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
  });
}
