/**
 * @file trl_sunspire_solarprism_mirror_obelisk.js
 * Trophy Monument 4: Fluted red-sandstone & hammered-brass stepped monument
 * obelisk topped by a tilted brass solar mirror ring and blazing golden
 * zenith prism.
 *
 * Grid: 112 x 136 x 112 @ 0.0625 m = 7.00 m x 8.50 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Sub-biome: amber_canyon_badlands | Polity: sunspire_sultanate | Rarity: 4
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  inspectAndFinalizeTrophy,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  makeTrophyGrid,
  putEven2x2,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCeremonialRingInlay,
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampFlutedObeliskShaft,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trl_sunspire_solarprism_mirror_obelisk';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const SOLAR_EYE_RUNE = [
  '.#.',
  '###',
  '#.#',
  '###',
  '.#.',
];

const SOLAR_CHEVRON_RUNE = [
  '#.#',
  '.#.',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeTrophyGrid(112, 136, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 55.5;

  // Palettes: terracotta canyon bedrock, fluted red sandstone ashlar, hammered sultanate brass, blazing golden zenith prism
  const canyonStone = makeStrataRockPainter(
    [0x663022, 0x7c3c28, 0x944a30, 0xac5a3a, 0xc06b46],
    { bandH: 3, cellW: 5, seed: 67, dampTopY: 14, dampFactor: 0.78, crackChance: 0.09 }
  );
  const redSandstone = makeStoneTriPainter('ashlar', 0xc26e46, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 18,
    dampFactor: 0.84,
    peakY: 82,
    peakLift: 1.07,
  });
  const warmSandstone = makeStoneTriPainter('ashlar', 0xda9862, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.06,
  });
  const deepBrass = paint('metal', 0x8f5b20, { variance: 0.08 });
  const hammeredBrass = paint('metal', 0xd69e38, { variance: 0.06 });
  const brassHighlight = paint('metal', 0xecc458, { variance: 0.05 });
  const zenithCore = makeEmissiveCrystalPainter(0xf0ecb8, 0xf0be28, 0xc86812, 617);
  const solarGold = makeEmissiveCrystalPainter(0xf0de88, 0xeca422, 0xb85610, 643);

  // 1. Stepped Red-Sandstone Ziggurat Dais & Four Cardinal Sundial Stairs (y = 0..22)
  // Radius 45.5 octagon centered at (55.5, 55.5) -> exact even-min (10) / odd-max (101) footprint
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, canyonStone, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.ellipsoid(cx + dx * 30.0, 4.8, cz + dz * 30.0, 5.4, 3.0, 5.4, canyonStone, 'stone');
  }
  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, redSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 13, cz, 34.5, 0, deepBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 13, 19, cz, 28.5, 0, warmSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 19, 22, cz, 24.5, 0, hammeredBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Four cardinal stepped sundial stairways
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    stampCeremonialStair(g, cx, cz, dx, dz, {
      startDist: 40,
      endDist: 25,
      yStart: 2,
      yEnd: 18,
      halfWidth: 6,
      steps: 5,
      slabCol: warmSandstone,
      slabMat: 'ashlar',
      cheekCol: canyonStone,
      cheekMat: 'stone',
      runeCol: solarGold,
    });
  }

  // Hammered-brass sundial compass rose inlay on terrace y = 13
  stampCeremonialRingInlay(g, cx, 13, cz, {
    outerR: 31.8,
    innerR: 25.0,
    rayStart: 19.0,
    rayEnd: 33.4,
    metalCol: deepBrass,
    metalBrightCol: brassHighlight,
    metalMat: 'brass',
    runeCol: solarGold,
    spokes: 8,
    glowTicks: 16,
  });

  // Four diagonal brass solar obelisk-fin bollards guarding upper terrace
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const px = cx + dx * 28.0;
    const pz = cz + dz * 28.0;
    fillPolygonSlab(g, px, 2, 16, pz, 4.4, 0, redSandstone, 'ashlar', { sides: 6 });
    fillPolygonSlab(g, px, 16, 18, pz, 5.0, 0, hammeredBrass, 'brass', { sides: 6 });
    fillPolygonSlab(g, px, 18, 19, pz, 2.6, 0, solarGold, 'emissive_rune', { sides: 0 });
    stampCrystalBipyramid(g, px, 21.8, pz, 2.6, 6.6, 3.6, 2.6, solarGold, 'emissive_rune');
  }

  // 2. Fluted Red-Sandstone & Hammered-Brass Obelisk Shaft (y = 22..82)
  // Grounded diagonal stone-and-brass buttress wings anchoring shaft solidly into the ziggurat dais
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    sweepTube6(g, [
      [cx + dx * 18.5, 21.0, cz + dz * 18.5],
      [cx + dx * 15.0, 32.0, cz + dz * 15.0],
      [cx + dx * 11.5, 44.0, cz + dz * 11.5],
    ], 3.8, 2.1, redSandstone, 'ashlar');
    // Brass edge spine lining each buttress wing
    sweepTube6(g, [
      [cx + dx * 19.8, 22.0, cz + dz * 19.8],
      [cx + dx * 16.0, 33.0, cz + dz * 16.0],
      [cx + dx * 12.2, 44.0, cz + dz * 12.2],
    ], 1.4, 1.1, brassHighlight, 'brass');
  }

  // Fluted tapering red-sandstone monument shaft with brass collar bands and vertical corner rails
  stampFlutedObeliskShaft(g, cx, cz, 22, 78, 12.6, 8.8, redSandstone, 'ashlar', hammeredBrass, 'brass', {
    fluteDepth: 1.35,
    flutePeriod: 4.0,
    collarEvery: 18,
    cornerTrim: true,
  });

  // Heavy lower, waist, and capital hammered-brass collars with raised corner bosses
  for (const [cy0, cy1, rad, col] of [
    [22, 25, 14.0, deepBrass],
    [48, 51, 11.8, hammeredBrass],
    [76, 79, 10.6, deepBrass],
  ]) {
    fillPolygonSlab(g, cx, cy0, cy1, cz, rad, 0, col, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  }

  // Smooth brass-framed cartouche tablets inlaid over fluted shaft so solar glyphs read symmetrically!
  for (const [y0, y1, rPad] of [[52, 65, 9.6], [28, 41, 11.4]]) {
    triBox(g, cx - 4.5, y0, cz - rPad - 0.8, cx + 4.5, y1, cz + rPad + 0.8, deepBrass, 'brass');
    triBox(g, cx - 3.5, y0 + 1, cz - rPad - 1.0, cx + 3.5, y1 - 1, cz + rPad + 1.0, redSandstone, 'ashlar');
    triBox(g, cx - rPad - 0.8, y0, cz - 4.5, cx + rPad + 0.8, y1, cz + 4.5, deepBrass, 'brass');
    triBox(g, cx - rPad - 1.0, y0 + 1, cz - 3.5, cx + rPad + 1.0, y1 - 1, cz + 3.5, redSandstone, 'ashlar');
  }

  // Stacked glowing golden solar cartouche glyphs on all 4 fluted faces
  carveOuterFaceRuneBand(g, SOLAR_EYE_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 54,
    faces: ['+z', '-z', '+x', '-x'],
    color: zenithCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, SOLAR_CHEVRON_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 30,
    faces: ['+z', '-z', '+x', '-x'],
    color: solarGold,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // Flared Sultanate lotus/cavetto sandstone-and-brass obelisk capital (y = 78..88)
  fillPolygonSlab(g, cx, 78, 82, cz, 11.5, 0, warmSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 82, 85, cz, 14.2, 0, warmSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 85, 88, cz, 15.6, 0, hammeredBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  // Brass corner ear finials around the capital rim
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    putEven2x2(g, cx + Math.cos(ang) * 14.2, 88, cz + Math.sin(ang) * 14.2, solarGold, 'emissive_rune', 'y', 2);
  }

  // 3. Tilted Brass Solar Mirror Ring & Sultanate Gimbal Yoke (y = 86..126)
  const ringCY = 106.5;
  const ringR = 17.8;
  const rotX = 0.42;
  const rotY = 0.18;
  const rotZ = -0.22;

  // Twin sweeping hammered-brass crescent yoke arms cradling the tilted solar mirror ring from the capital!
  for (const side of [-1, 1]) {
    sweepTube6(g, [
      [cx + side * 12.5, 86.0, cz],
      [cx + side * 20.5, 95.0, cz],
      [cx + side * 21.8, 106.5, cz],
      [cx + side * 17.8, 113.5, cz],
    ], 2.5, 1.55, hammeredBrass, 'brass', { stepsMul: 2.0 });
    // Horizontal yoke pivot pin tying directly into the tilted mirror ring rim
    sweepTube6(g, [
      [cx + side * 21.5, 106.5, cz],
      [cx + side * 16.5, 106.5, cz],
    ], 1.75, 1.5, brassHighlight, 'brass');
  }

  // Main broad tilted hammered-brass solar mirror ring (dual concentric rings + sunburst ray spikes!)
  drawTiltedRing(g, cx, ringCY, cz, ringR, 2.05, rotX, rotY, rotZ, hammeredBrass, 'brass', {
    segs: 120,
    bandStep: 10,
    bandCol: brassHighlight,
  });
  drawTiltedRing(g, cx, ringCY, cz, ringR - 2.8, 1.35, rotX, rotY, rotZ, deepBrass, 'brass', {
    segs: 108,
    bandStep: 12,
    bandCol: brassHighlight,
  });

  // Eight bold brass solar-ray finials radiating outward from the tilted mirror bezel!
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const pBase = sampleTiltedRingPoint(cx, ringCY, cz, ringR + 0.5, ang, rotX, rotY, rotZ);
    const pTip = sampleTiltedRingPoint(cx, ringCY, cz, ringR + (i % 2 === 0 ? 7.2 : 4.8), ang, rotX, rotY, rotZ);
    sweepTube6(g, [pBase, pTip], 1.7, 0.95, i % 2 === 0 ? brassHighlight : hammeredBrass, 'brass', { stepsMul: 1.9 });
  }

  // Secondary orthogonal meridian half-arc anchoring the lower tilted ring cleanly back into the obelisk capital
  drawTiltedRing(g, cx, ringCY, cz, ringR - 1.2, 1.35, 0.0, Math.PI * 0.5, Math.PI * 0.5, deepBrass, 'brass', {
    segs: 96,
    bandStep: 12,
    bandCol: brassHighlight,
    skipFn: (ang) => Math.sin(ang) > 0.25, // Keep upper zenith sky window wide open!
  });

  // 4. Blazing Golden Zenith Prism Centered Inside the Solar Mirror Ring (exact odd maxY = 127!)
  // Grounded carved brass lotus pedestal stem lifting zenith prism off the obelisk capital (zero floating!)
  triBox(g, cx - 3.0, 86, cz - 3.0, cx + 3.0, 94, cz + 3.0, deepBrass, 'brass');
  fillPolygonSlab(g, cx, 91, 93, cz, 6.2, 3.0, brassHighlight, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Towering faceted golden zenith sun-prism bipyramid (vivid core glow at LOD0 & LOD1!)
  stampCrystalBipyramid(g, cx, ringCY, cz, 7.6, 17.5, 14.5, 7.6, zenithCore, 'emissive_rune', { octagonal: true });

  // Four cardinal brass focus rods bracing the tilted mirror bezel into the glowing prism heart
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const pRing = sampleTiltedRingPoint(cx, ringCY, cz, ringR - 2.0, ang, rotX, rotY, rotZ);
    sweepTube6(g, [[cx, ringCY, cz], pRing], 1.35, 1.2, brassHighlight, 'brass');
  }

  // Blazing vertical golden zenith apex needle locked solidly at y = 126..127 (odd maxY = 127!)
  sweepTube6(g, [
    [cx, 118.0, cz],
    [cx, 126.5, cz],
  ], 2.2, 1.1, zenithCore, 'emissive_rune', { stepsMul: 2.0 });
  triBox(g, cx - 1.0, 123, cz - 1.0, cx + 1.0, 127, cz + 1.0, zenithCore, 'emissive_rune');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeTrophy(entryId, g, ctx, {
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    emissiveHex: '#f0c42a',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
