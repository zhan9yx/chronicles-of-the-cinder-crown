/**
 * @file wys_canyon_sunspire_astrolabe_waystone.js
 * Waystone 4: Amber Canyon Badlands terracotta-sandstone stepped mesa plinth
 * topped by twin interlocking tilted gilded-bronze compass rings framing a
 * glowing amber-gold solar travel diamond.
 *
 * Grid: 96 x 120 x 96 @ 0.0625 m = 6.00 m x 7.50 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: amber_canyon_badlands | Polity: neutral_steppe_nomad_khanate
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeWaystone,
  lerp,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  makeWaystoneGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCompassRoseInlay,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'wys_canyon_sunspire_astrolabe_waystone';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

export function buildVisual(ctx = {}) {
  const g = makeWaystoneGrid(96, 120, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 47.5;
  const cz = 47.5;

  // Palettes (red-ochre canyon mesa strata, carved terracotta-sandstone ashlar, gilded bronze, solar amber-gold)
  const mesaBedrock = makeStrataRockPainter(
    [0x6d3c28, 0x84492f, 0x9b5836, 0xb0683e, 0xc47c4b],
    { bandH: 3, cellW: 5, seed: 67, dampTopY: 10, dampFactor: 0.78, crackChance: 0.08 }
  );
  const terracotta = makeStoneTriPainter('ashlar', 0xc97d4d, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 16,
    dampFactor: 0.84,
    peakY: 64,
    peakLift: 1.06,
  });
  const sandstoneTrim = makeStoneTriPainter('ashlar', 0xdba96c, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.07,
  });
  const gildedBronze = paint('metal', 0xdba83e, { variance: 0.06 });
  const deepBronze = paint('metal', 0x966424, { variance: 0.08 });
  const giltHighlight = paint('metal', 0xecc85c, { variance: 0.05 });
  const amberCore = makeEmissiveCrystalPainter(0xf0ecc2, 0xf0a828, 0xc45e12, 613);
  const amberGlyph = makeEmissiveCrystalPainter(0xf0dca0, 0xec9622, 0xb85210, 631);

  // 1. Terracotta-Sandstone Stepped Mesa Plinth (y = 0..21)
  // Radius 41.5 -> exact even-min (6) / odd-max (89) footprint.
  fillPolygonSlab(g, cx, 0, 5, cz, 41.5, 0, mesaBedrock, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  // Corner weathered mesa rock shoulders strictly inside x: 6..89, z: 6..89
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (let i = 0; i < diagDirs.length; i += 1) {
    const [dx, dz] = diagDirs[i];
    const rx = cx + dx * 26.5;
    const rz = cz + dz * 26.5;
    g.ellipsoid(rx, 4.5, rz, 5.2, 3.2, 5.2, mesaBedrock, 'stone');
  }

  // Two stepped canyon-nomad terracotta ziggurat tiers
  fillPolygonSlab(g, cx, 5, 12, cz, 33.5, 0, terracotta, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 12, 13, cz, 30.5, 0, sandstoneTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 13, 20, cz, 24.5, 0, terracotta, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 20, 21, cz, 21.5, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // 4 Cardinal stepped sundial stair bollards & glowing amber markers
  const cardDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    const bx = cx + dx * 32.5;
    const bz = cz + dz * 32.5;
    triBox(g, bx - 3, 2, bz - 3, bx + 3, 10, bz + 3, terracotta, 'ashlar');
    triBox(g, bx - 3, 11, bz - 3, bx + 3, 12, bz + 3, sandstoneTrim, 'ashlar');
    triBox(g, bx - 2, 13, bz - 2, bx + 2, 15, bz + 2, deepBronze, 'brass');
    putEven2x2(g, bx, 15, bz, amberCore, 'emissive_rune', 'y', 2);
  }

  // Crisp glowing solar compass rose inlaid on lower terrace (y = 13)
  stampCompassRoseInlay(g, cx, 13, cz, {
    outerR: 28.0,
    innerR: 20.5,
    rayStart: 16.0,
    rayEnd: 29.0,
    metalCol: deepBronze,
    metalBrightCol: giltHighlight,
    metalMat: 'brass',
    runeCol: amberGlyph,
    includeDiagonals: true,
    ringGlow: true,
    tickDepth: 2,
  });

  // 2. Chamfered Terracotta Pedestal Column & Gilded-Bronze Bands (y = 21..53)
  for (let y = 21; y <= 53; y += 1) {
    const t = (y - 21) / 32;
    const half = lerp(12.2, 8.6, t);
    const bevel = lerp(3.5, 2.5, t);
    for (let z = 34; z <= 61; z += 1) {
      for (let x = 34; x <= 61; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        const isBelt = y >= 32 && y <= 34;
        const mat = isBelt ? 'brass' : 'ashlar';
        const col = isBelt
          ? giltHighlight(x, y, z)
          : ((y % 10 < 2) ? sandstoneTrim.xy(x, y, z) : (dz >= dx ? terracotta.xy(x, y, z) : terracotta.zy(x, y, z)));
        putVox(g, x, y, z, col, mat);
      }
    }
  }
  // Stepped gilded-bronze collars clamping lower & upper pedestal
  for (const by of [28, 41, 51]) {
    const t = (by - 21) / 32;
    const r = lerp(13.2, 9.8, t) + 1.4;
    fillPolygonSlab(g, cx, by, by + 2, cz, r, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, cx, by + 1, by + 1, cz, r + 0.9, 0, giltHighlight, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  }

  // Dynamic per-row outer face glowing desert-sun fretwork centered cleanly between gilded-bronze collars
  carveOuterFaceRuneBand(g, [
    '.#.',
    '###',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 22,
    faces: ['+z', '-z', '+x', '-x'],
    color: amberGlyph,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, [
    '.#.',
    '###',
    '.#.',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 34,
    faces: ['+z', '-z', '+x', '-x'],
    color: amberCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, [
    '.#.',
    '###',
    '.#.',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 44,
    faces: ['+z', '-z', '+x', '-x'],
    color: amberCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // 3. Sweeping Gilded-Bronze Crescent Astrolabe Cradle Yoke (y = 51..76)
  const astroCY = 76.5;
  const outerR = 22.0;
  const innerR = 16.5;

  // Solid base socket bowl supporting the cradle arms and lower spindle
  fillPolygonSlab(g, cx, 53, 56, cz, 10.2, 0, deepBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 56, 58, cz, 7.6, 0, gildedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Twin broad crescent yoke arms springing outward to hold the outer tilted ring pivots
  for (const s of [-1, 1]) {
    sweepTube6(g, [
      [cx + s * 6.5, 53, cz],
      [cx + s * 16.0, 58, cz],
      [cx + s * 22.5, 67, cz],
      [cx + s * 23.0, astroCY, cz],
    ], 1.85, 1.55, deepBronze, 'brass');
    // Subtle decorative gilt knuckle boss at equator pivot
    g.ellipsoid(cx + s * 23.0, astroCY, cz, 2.2, 2.2, 2.2, giltHighlight, 'brass');
  }
  // Slender central brass support needle rising into lower solar diamond point
  triBox(g, cx - 1.5, 56, cz - 1.5, cx + 1.5, 66, cz + 1.5, gildedBronze, 'brass');

  // 4. Twin Interlocking Tilted Gilded-Bronze Compass Rings (zero floating!)
  const rotOutX = 0.42;
  const rotOutY = 0.0;
  const rotOutZ = -0.28;
  drawTiltedRing(g, cx, astroCY, cz, outerR, 1.85, rotOutX, rotOutY, rotOutZ, gildedBronze, 'brass', {
    segs: 120,
    bandStep: 12,
    bandCol: giltHighlight,
  });

  const rotInX = 1.24;
  const rotInY = 0.68;
  const rotInZ = 0.22;
  drawTiltedRing(g, cx, astroCY, cz, innerR, 1.65, rotInX, rotInY, rotInZ, deepBronze, 'brass', {
    segs: 108,
    bandStep: 12,
    bandCol: giltHighlight,
  });

  // Exact mathematical trunnion struts locking BOTH tilted rings straight into cradle & central core!
  const bridge = (p0, p1, r, col) => {
    const steps = 24;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      g.ellipsoid(lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), lerp(p0[2], p1[2], t), r, r, r, col, 'brass');
    }
  };
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const pOut = sampleTiltedRingPoint(cx, astroCY, cz, outerR, ang, rotOutX, rotOutY, rotOutZ);
    bridge([cx, astroCY, cz], pOut, 1.25, deepBronze);
    // Radiant amber compass jewel mounted onto each cardinal node of the outer tilted ring!
    g.ellipsoid(pOut[0], pOut[1], pOut[2], 2.1, 2.1, 2.1, amberCore, 'emissive_rune');
  }
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const pIn = sampleTiltedRingPoint(cx, astroCY, cz, innerR, ang, rotInX, rotInY, rotInZ);
    bridge([cx, astroCY, cz], pIn, 1.2, gildedBronze);
  }
  // Connect outer yoke pivots cleanly to central spindle axis
  bridge([cx - 23.0, astroCY, cz], [cx + 23.0, astroCY, cz], 1.3, deepBronze);

  // 5. Glowing Amber-Gold Solar Travel Diamond Core (y = 63..89)
  stampCrystalBipyramid(g, cx, astroCY, cz, 6.8, 12.6, 12.6, 6.8, amberCore, 'emissive_rune', { octagonal: true });

  // 6. Upper Meridian Spindle & Nomad Sunburst Crown Finial (exact odd maxY = 107!)
  triBox(g, cx - 1.5, 88, cz - 1.5, cx + 1.5, 98, cz + 1.5, gildedBronze, 'brass');
  // Small collar linking top outer ring arc straight to crown finial spindle
  g.ellipsoid(cx, 97.5, cz, 3.0, 2.0, 3.0, giltHighlight, 'brass');
  // Horizontal crossed nomad sun-pointer vanes at crown base
  triBox(g, cx - 7, 98, cz - 1, cx + 7, 100, cz + 1, giltHighlight, 'brass');
  triBox(g, cx - 1, 98, cz - 7, cx + 1, 100, cz + 7, giltHighlight, 'brass');
  // Small glowing amber apex bead inside upper finial cradle
  putEven2x2(g, cx, 100, cz, amberCore, 'emissive_rune', 'y', 2);
  // Crisp tapering spear tip (solid 2-vox top pair y=106..107 for 0.000% LOD1 drift!)
  triBox(g, cx - 1.5, 102, cz - 1.5, cx + 1.5, 104, cz + 1.5, deepBronze, 'brass');
  triBox(g, cx - 0.5, 104, cz - 0.5, cx + 0.5, 107, cz + 0.5, giltHighlight, 'brass');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeWaystone(entryId, g, ctx, {
    biomeKey: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    emissiveHex: '#f0a828',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
