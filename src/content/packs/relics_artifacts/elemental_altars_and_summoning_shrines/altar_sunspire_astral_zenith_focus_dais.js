/**
 * @file altar_sunspire_astral_zenith_focus_dais.js
 * Altar 5: Amber Canyon Badlands stepped ochre sandstone celestial altar
 * topped by a carved gilded-bronze crescent cradle holding a blazing
 * cerulean-and-gold astral zenith star.
 *
 * Grid: 112 x 120 x 112 @ 0.0625 m = 7.00 m x 7.50 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: amber_canyon_badlands | Polity: neutral_steppe_nomad_khanate
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  inspectAndFinalizeAltar,
  lerp,
  makeAltarGrid,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampSummoningCircleInlay,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'altar_sunspire_astral_zenith_focus_dais';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const ASTRAL_GLYPH = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '###',
];

export function buildVisual(ctx = {}) {
  const g = makeAltarGrid(112, 120, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 55.5;

  // Palettes: stratified ochre-canyon bedrock, golden-ochre sandstone ashlar, gilded bronze, cerulean-and-gold astral star
  const canyonBedrock = makeStrataRockPainter(
    [0x6e4028, 0x864e2e, 0x9e5e38, 0xb67042, 0xc8824e],
    { bandH: 3, cellW: 5, seed: 67, dampTopY: 12, dampFactor: 0.78, crackChance: 0.08 }
  );
  const ochreAshlar = makeStoneTriPainter('ashlar', 0xcfa062, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 16,
    dampFactor: 0.84,
    peakY: 56,
    peakLift: 1.07,
  });
  const warmSandstone = makeStoneTriPainter('ashlar', 0xdcbc84, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.06,
  });
  const deepBronze = paint('metal', 0x966322, { variance: 0.08 });
  const gildedBronze = paint('metal', 0xdca83e, { variance: 0.06 });
  const giltBright = paint('metal', 0xeec85c, { variance: 0.05 });
  const astralGoldCore = makeEmissiveCrystalPainter(0xf0ecc2, 0xf0be32, 0xc87414, 617);
  const astralCerulean = makeEmissiveCrystalPainter(0xd8f0f0, 0x48b8f0, 0x1a64c4, 643);

  // 1. Stepped Ochre Sandstone Celestial Ziggurat Dais (y = 0..20)
  // Radius 45.5 octagon (rotRad PI/8) -> exact even-min (10) / odd-max (101) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, canyonBedrock, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  // Rugged stratified canyon shoulders tucked strictly inside diagonal perimeter
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.ellipsoid(cx + dx * 29.0, 4.8, cz + dz * 29.0, 5.8, 3.4, 5.8, canyonBedrock, 'stone');
  }

  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, ochreAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 12, cz, 34.5, 0, warmSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 12, 18, cz, 28.5, 0, ochreAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 18, 20, cz, 25.5, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Four cardinal stepped sundial stair approaches
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    stampCeremonialStair(g, cx, cz, dx, dz, {
      startDist: 40,
      endDist: 25,
      yStart: 2,
      yEnd: 17,
      halfWidth: 6,
      steps: 5,
      slabCol: warmSandstone,
      slabMat: 'ashlar',
      cheekCol: canyonBedrock,
      cheekMat: 'stone',
      runeCol: astralCerulean,
    });
  }

  // Huge gilded-bronze zodiac compass rose inlaid on terrace y = 12
  stampSummoningCircleInlay(g, cx, 12, cz, {
    outerR: 32.0,
    innerR: 25.0,
    rayStart: 18.0,
    rayEnd: 33.5,
    metalCol: deepBronze,
    metalBrightCol: giltBright,
    metalMat: 'brass',
    runeCol: astralCerulean,
    spokes: 8,
    glowRing: true,
    tickDepth: 2,
  });

  // Four slender gilded-bronze celestial sight-line obelisks on diagonals with stepped pyramid caps
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const bx = cx + dx * 29.0;
    const bz = cz + dz * 29.0;
    fillPolygonSlab(g, bx, 2, 14, bz, 4.6, 0, ochreAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 14, 16, bz, 4.8, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    triBox(g, bx - 2.0, 16, bz - 2.0, bx + 2.0, 23, bz + 2.0, gildedBronze, 'brass');
    putEven2x2(g, bx, 22, bz, astralCerulean, 'emissive_rune', 'y', 2);
    triBox(g, bx - 2.0, 24, bz - 2.0, bx + 2.0, 25, bz + 2.0, deepBronze, 'brass');
    triBox(g, bx - 1.5, 26, bz - 1.5, bx + 1.5, 27, bz + 1.5, gildedBronze, 'brass');
    triBox(g, bx - 0.5, 28, bz - 0.5, bx + 0.5, 30, bz + 0.5, giltBright, 'brass');
  }

  // 2. Stepped Octagonal Ochre-Sandstone Celestial Altar Column (y = 20..44)
  for (let y = 20; y <= 40; y += 1) {
    const t = (y - 20) / 20;
    const half = lerp(13.5, 10.5, t);
    const bevel = lerp(3.6, 2.8, t);
    for (let z = 39; z <= 72; z += 1) {
      for (let x = 39; x <= 72; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        const isBand = y === 29 || y === 30;
        const mat = isBand ? 'brass' : 'ashlar';
        const col = isBand
          ? giltBright(x, y, z)
          : (Math.abs(dz) >= Math.abs(dx) ? ochreAshlar.xy(x, y, z) : ochreAshlar.zy(x, y, z));
        putVox(g, x, y, z, col, mat);
      }
    }
  }
  fillPolygonSlab(g, cx, 40, 44, cz, 15.2, 0, warmSandstone, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 43, 45, cz, 14.0, 9.8, gildedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 44, 45, cz, 9.5, 0, astralCerulean, 'emissive_rune', { sides: 8, rotRad: Math.PI / 8 });

  // Dynamic outer-face cerulean astral rune glyphs on all 4 altar faces
  carveOuterFaceRuneBand(g, ASTRAL_GLYPH, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 21,
    faces: ['+z', '-z', '+x', '-x'],
    color: astralCerulean,
    depth: 2,
    scanHalf: 16,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, ['#.#', '.#.', '#.#'], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 32,
    faces: ['+z', '-z', '+x', '-x'],
    color: astralGoldCore,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // 3. Sweeping Carved Gilded-Bronze Crescent Cradle (y = 44..93)
  const starCY = 72.5;
  const cresR = 25.5;

  // Solid gilded-bronze cradle base chalice seated cleanly on sandstone slab
  fillPolygonSlab(g, cx, 44, 48, cz, 10.6, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 48, 51, cz, 7.6, 0, gildedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Broad sculptural golden Crescent Moon Arch sweeping up along X-Y plane, horns cradling above the star equator!
  const cresSegs = 112;
  const startAng = Math.PI * 0.80;
  const endAng = Math.PI * 2.20; // Sweeps from upper-left through bottom belly to upper-right!
  for (let i = 0; i <= cresSegs; i += 1) {
    const t = i / cresSegs;
    const ang = lerp(startAng, endAng, t);
    const bell = Math.sin(t * Math.PI); // Thick sculptural belly at bottom tapering smoothly to moon horns
    const rad = lerp(cresR + 1.0, cresR, bell);
    const tubeR = lerp(1.75, 4.6, bell);
    const px = cx + Math.cos(ang) * rad;
    const py = starCY + Math.sin(ang) * rad;
    g.ellipsoid(px, py, cz, tubeR, tubeR, Math.max(2.0, tubeR * 0.74), (x, y, z) => {
      if (bell > 0.45 && i % 10 < 2) return giltBright(x, y, z);
      return bell > 0.3 ? gildedBronze(x, y, z) : deepBronze(x, y, z);
    }, 'brass');

    // Decorative carved sunburst brass notches radiating off outer underside of the crescent
    if (i % 12 === 6 && t > 0.14 && t < 0.86) {
      const nx = cx + Math.cos(ang) * (rad + tubeR + 2.4);
      const ny = starCY + Math.sin(ang) * (rad + tubeR + 2.4);
      sweepTube6(g, [[px, py, cz], [nx, ny, cz]], 1.65, 1.15, giltBright, 'brass');
    }
  }

  // Twin slender tilted brass meridian arcs cradling the star in depth (+Z / -Z)
  drawTiltedRing(g, cx, starCY, cz, 19.5, 1.5, 0.36, 0.92, 0.18, deepBronze, 'brass', {
    segs: 108,
    bandStep: 12,
    bandCol: giltBright,
  });

  // Central spindle pedestal + horizontal horn-tip braces anchoring the entire crescent & zenith star solidly!
  triBox(g, cx - 2.0, 48, cz - 2.0, cx + 2.0, 62, cz + 2.0, gildedBronze, 'brass');
  const hornL = [cx + Math.cos(startAng) * (cresR + 1.0), starCY + Math.sin(startAng) * (cresR + 1.0), cz];
  const hornR = [cx + Math.cos(endAng) * (cresR + 1.0), starCY + Math.sin(endAng) * (cresR + 1.0), cz];
  // Delicate gilded meridian crossbar bridging crescent horn tips cleanly into the central star
  sweepTube6(g, [hornL, [cx, starCY, cz]], 1.35, 1.25, deepBronze, 'brass');
  sweepTube6(g, [hornR, [cx, starCY, cz]], 1.35, 1.25, deepBronze, 'brass');
  // Small gilt collar + glowing cerulean astral beads mounted cleanly at both crescent horn tips
  g.ellipsoid(hornL[0], hornL[1] - 1.2, cz, 2.3, 1.8, 2.3, deepBronze, 'brass');
  g.ellipsoid(hornR[0], hornR[1] - 1.2, cz, 2.3, 1.8, 2.3, deepBronze, 'brass');
  g.ellipsoid(hornL[0], hornL[1] + 0.6, cz, 2.6, 2.6, 2.6, astralCerulean, 'emissive_rune');
  g.ellipsoid(hornR[0], hornR[1] + 0.6, cz, 2.6, 2.6, 2.6, astralCerulean, 'emissive_rune');

  // Lock tilted meridian ring cleanly to central bottom pedestal, upper zenith star axis, and 4 exact cardinal trunnions
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const pRing = sampleTiltedRingPoint(cx, starCY, cz, 19.5, ang, 0.36, 0.92, 0.18);
    sweepTube6(g, [[cx, starCY, cz], pRing], 1.4, 1.35, deepBronze, 'brass', { stepsMul: 2.0 });
    g.ellipsoid(pRing[0], pRing[1], pRing[2], 2.1, 2.1, 2.1, giltBright, 'brass');
  }
  sweepTube6(g, [[cx, starCY - 19.5, cz], [cx, starCY + 19.5, cz]], 1.4, 1.4, gildedBronze, 'brass');

  // 4. Blazing Cerulean-and-Gold Astral Zenith Star (y = 56..101 odd maxY!)
  // Warm golden diamond nucleus
  stampCrystalBipyramid(g, cx, starCY, cz, 6.4, 11.0, 11.0, 6.4, astralGoldCore, 'emissive_rune', { octagonal: true });

  // Six crisp sculpted cerulean star-ray spikes radiating along cardinal & vertical zenith axes!
  const starRays = [
    [[cx, starCY, cz], [cx + 16.0, starCY, cz], 2.35, 1.2],
    [[cx, starCY, cz], [cx - 16.0, starCY, cz], 2.35, 1.2],
    [[cx, starCY, cz], [cx, starCY, cz + 15.5], 2.45, 1.25],
    [[cx, starCY, cz], [cx, starCY, cz - 15.5], 2.45, 1.25],
    // Four dramatic diagonal cerulean rays framing X-Y silhouette!
    [[cx, starCY, cz], [cx + 12.0, starCY + 12.0, cz], 1.9, 1.15],
    [[cx, starCY, cz], [cx - 12.0, starCY + 12.0, cz], 1.9, 1.15],
    [[cx, starCY, cz], [cx + 11.5, starCY - 11.0, cz], 1.8, 1.15],
    [[cx, starCY, cz], [cx - 11.5, starCY - 11.0, cz], 1.8, 1.15],
  ];
  for (const [p0, p1, r0, r1] of starRays) {
    sweepTube6(g, [p0, p1], r0, r1, astralCerulean, 'emissive_rune', { stepsMul: 2.0 });
  }

  // Tall golden upper zenith star spire finial anchored cleanly into central meridian ring (exact odd maxY = 101!)
  stampCrystalBipyramid(g, cx, starCY + 16.5, cz, 2.8, 8.5, 4.5, 2.8, astralCerulean, 'emissive_rune');
  triBox(g, cx - 1.5, 89, cz - 1.5, cx + 1.5, 97, cz + 1.5, gildedBronze, 'brass');
  triBox(g, cx - 5.0, 94, cz - 0.5, cx + 5.0, 96, cz + 0.5, giltBright, 'brass');
  triBox(g, cx - 0.5, 96, cz - 0.5, cx + 0.5, 101, cz + 0.5, giltBright, 'brass');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeAltar(entryId, g, ctx, {
    biomeKey: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    emissiveHex: '#48b8f0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
