/**
 * @file wys_meadow_dawn_compass_waystone.js
 * Waystone 1: Wildflower Meadow stepped cream-limestone circular road-compass
 * dais supporting a slender fluted sunburst-capped waystone pillar with bronze
 * cardinal needle brackets and glowing warm-gold travel sigil.
 *
 * Grid: 96 x 112 x 96 @ 0.0625 m = 6.00 m x 7.00 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: wildflower_meadow | Polity: kingdom_morningstar
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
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

export const entryId = 'wys_meadow_dawn_compass_waystone';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const DAWN_SIGIL = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '###',
  '.#.',
  '.#.',
  '###',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeWaystoneGrid(96, 112, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 47.5;
  const cz = 47.5;

  // Palettes (warm Morningstar cream limestone, weathered cobble base, polished brass/bronze, dawn-gold glow)
  const cobbleStone = makeStrataRockPainter(
    [0x6e6a5e, 0x7e7a6d, 0x8f8a7c, 0x9f998a, 0xada796],
    { bandH: 3, cellW: 5, seed: 29, dampTopY: 10, dampFactor: 0.78, crackChance: 0.08 }
  );
  const creamLimestone = makeStoneTriPainter('ashlar', 0xdacfb6, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.07,
    dampTopY: 16,
    dampFactor: 0.85,
    peakY: 82,
    peakLift: 1.05,
  });
  const warmTrim = makeStoneTriPainter('ashlar', 0xb8aa8e, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.07,
  });
  const brass = paint('metal', 0xcfa03e, { variance: 0.07 });
  const bronze = paint('metal', 0x8f6626, { variance: 0.08 });
  const brassBright = paint('metal', 0xe4c25a, { variance: 0.05 });
  const goldCore = makeEmissiveCrystalPainter(0xf0ecc2, 0xf0c446, 0xc88818, 311);
  const goldGlyph = makeEmissiveCrystalPainter(0xf0e0a4, 0xebb836, 0xc07a14, 331);

  // 1. Stepped Cream-Limestone Circular Road-Compass Dais (y = 0..11)
  // Radius 41.6 around (47.5, 47.5) yields exact even-min (6) / odd-max (89) footprint.
  fillPolygonSlab(g, cx, 0, 3, cz, 41.6, 0, cobbleStone, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 3, 7, cz, 35.5, 0, creamLimestone, 'ashlar', { sides: 0, bevelTop: true });
  fillPolygonSlab(g, cx, 7, 11, cz, 28.5, 0, creamLimestone, 'ashlar', { sides: 0, bevelTop: true });

  // Outer carved cobble road-edge kerb notches & 4 diagonal dawn bollard markers
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [dx, dz] of diagDirs) {
    const bx = Math.round(cx + dx * 25.5);
    const bz = Math.round(cz + dz * 25.5);
    triBox(g, bx - 2, 3, bz - 2, bx + 2, 12, bz + 2, warmTrim, 'ashlar');
    triBox(g, bx - 2, 13, bz - 2, bx + 2, 14, bz + 2, bronze, 'brass');
    triBox(g, bx - 1, 15, bz - 1, bx + 1, 16, bz + 1, brassBright, 'brass');
    putEven2x2(g, bx, 15, bz, goldGlyph, 'emissive_rune', 'y', 2);
  }

  // 4 Cardinal approach limestone threshold steps (N/S/E/W)
  const cardDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    const px = dz;
    const pz = dx;
    for (let step = 0; step < 3; step += 1) {
      const dist = 38.5 - step * 4.0;
      const topY = 4 + step * 3;
      const sx0 = cx + dx * (dist - 2.0) - px * 5.0;
      const sx1 = cx + dx * (dist + 2.0) + px * 5.0;
      const sz0 = cz + dz * (dist - 2.0) - pz * 5.0;
      const sz1 = cz + dz * (dist + 2.0) + pz * 5.0;
      triBox(g, sx0, 0, sz0, sx1, topY, sz1, warmTrim, 'ashlar');
      // Subtle brass inlaid threshold bar on lower step
      if (step === 0) {
        const bx = cx + dx * 36.5;
        const bz = cz + dz * 36.5;
        triBox(g, bx - Math.abs(px) * 4, topY, bz - Math.abs(pz) * 4, bx + Math.abs(px) * 4, topY, bz + Math.abs(pz) * 4, brass, 'brass');
      }
    }
  }

  // Crisp inlaid road-compass rose on upper deck (y = 11) with glowing warm-gold compass pips
  stampCompassRoseInlay(g, cx, 11, cz, {
    outerR: 25.0,
    innerR: 16.0,
    rayStart: 12.0,
    rayEnd: 27.0,
    metalCol: bronze,
    metalBrightCol: brassBright,
    metalMat: 'brass',
    runeCol: goldGlyph,
    includeDiagonals: true,
    ringGlow: true,
    tickDepth: 2,
  });

  // 2. Moulded Plinth Collar & Slender Fluted Limestone Waystone Pillar (y = 11..62)
  fillPolygonSlab(g, cx, 11, 15, cz, 15.5, 0, warmTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 15, 18, cz, 13.5, 0, bronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 16, 17, cz, 14.2, 0, brassBright, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Fluted tapered circular-octagonal shaft with 8 recessed vertical flutes
  for (let y = 18; y <= 59; y += 1) {
    const t = (y - 18) / 41;
    const baseR = lerp(11.6, 8.2, Math.pow(t, 0.88));
    for (let z = 34; z <= 61; z += 1) {
      for (let x = 34; x <= 61; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 8 graceful vertical flutes around intercardinals, preserving smooth flat cardinal rune faces
        const fluteWave = Math.cos(ang * 8.0);
        const isCardinalFace = Math.abs(Math.sin(ang * 2.0)) < 0.36;
        const rLocal = isCardinalFace ? baseR - 0.15 : baseR - Math.max(0, fluteWave) * 1.15;
        if (dist <= rLocal) {
          const col = dz * dz >= dx * dx ? creamLimestone.xy(x, y, z) : creamLimestone.zy(x, y, z);
          putVox(g, x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // Moulded brass stringcourse waist band (y = 37..39) & glowing gold ley collar seam
  fillPolygonSlab(g, cx, 36, 39, cz, 11.4, 0, bronze, 'brass', { sides: 0 });
  fillPolygonSlab(g, cx, 37, 38, cz, 12.1, 0, brassBright, 'brass', { sides: 0 });
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const gx = cx + Math.cos(ang) * 11.2;
    const gz = cz + Math.sin(ang) * 11.2;
    putEven2x2(g, gx, 37, gz, goldCore, 'emissive_rune', Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang)) ? 'x' : 'z', 2);
  }

  // Dynamic per-row outer face emissive_rune carving on ALL 4 cardinal shaft faces
  carveOuterFaceRuneBand(g, DAWN_SIGIL, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 20,
    faces: ['+z', '-z', '+x', '-x'],
    color: goldGlyph,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, [
    '.#.',
    '###',
    '#.#',
    '###',
    '.#.',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 42,
    faces: ['+z', '-z', '+x', '-x'],
    color: goldCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // 3. Flared Capital Crown & Bronze Cardinal Needle Brackets (y = 55..66)
  fillPolygonSlab(g, cx, 55, 59, cz, 10.6, 0, warmTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 59, 63, cz, 13.0, 0, bronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 61, 62, cz, 13.8, 0, brassBright, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // 4 Bold Projecting Bronze Cardinal Compass-Needle Brackets pointing N/S/E/W
  for (const [dx, dz] of cardDirs) {
    const px = -dz;
    const pz = dx;
    // Scroll corbel brace sweeping from shaft (y=49) outward into bracket underside (y=59)
    sweepTube6(g, [
      [cx + dx * 8.0, 49, cz + dz * 8.0],
      [cx + dx * 13.5, 55, cz + dz * 13.5],
      [cx + dx * 19.0, 59.5, cz + dz * 19.0],
    ], 1.5, 1.3, bronze, 'brass');
    // Tapered horizontal compass needle spear arrow extending to r = 25.5
    for (let r = 11; r <= 25; r += 1) {
      const halfW = r < 18 ? 2.1 : lerp(2.6, 0.8, (r - 18) / 7);
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        if (Math.abs(w) > halfW) continue;
        const bx = cx + dx * r + px * w;
        const bz = cz + dz * r + pz * w;
        putVox(g, bx, 60, bz, r >= 18 ? brassBright : brass, 'brass');
        putVox(g, bx, 61, bz, r >= 18 ? brassBright : bronze, 'brass');
        if (r >= 13 && r <= 22 && Math.abs(w) <= 1) {
          putVox(g, bx, 62, bz, brassBright, 'brass');
        }
      }
    }
    // Glowing warm-gold cardinal travel pip seated cleanly on each needle collar
    putEven2x2(g, cx + dx * 20.5, 61, cz + dz * 20.5, goldCore, 'emissive_rune', 'y', 2);
  }

  // 4. Upright Bronze Sunburst Halo Ring & Radiant Travel Sigil Crystal (y = 63..97)
  const haloCY = 76.5;
  const haloR = 14.5;
  // Upper cradle pedestal supporting the floating-look travel sigil solidly from below
  fillPolygonSlab(g, cx, 63, 66, cz, 7.6, 0, brass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  // Twin curved bronze lotus prongs embracing lower crystal base
  for (const [dx, dz] of cardDirs) {
    sweepTube6(g, [
      [cx + dx * 6.0, 64, cz + dz * 6.0],
      [cx + dx * 9.0, 69, cz + dz * 9.0],
      [cx + dx * 7.8, 74, cz + dz * 7.8],
    ], 1.35, 1.15, brassBright, 'brass');
  }

  // Primary vertical bronze sunburst halo ring facing front/rear (+Z/-Z)
  for (let i = 0; i < 96; i += 1) {
    const ang = (i / 96) * Math.PI * 2;
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, haloCY, cz, haloR, ang, Math.PI * 0.5, 0, 0);
    g.ellipsoid(wx, wy, wz, 1.6, 1.6, 1.9, i % 8 < 2 ? brassBright : brass, 'brass');
  }
  // Slender secondary perpendicular cross-arc for crisp 360-degree side silhouette
  for (let i = 0; i < 84; i += 1) {
    const ang = (i / 84) * Math.PI * 2;
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, haloCY, cz, haloR - 1.5, ang, Math.PI * 0.5, Math.PI * 0.5, 0);
    g.ellipsoid(wx, wy, wz, 1.35, 1.35, 1.35, bronze, 'brass');
  }

  // 12 Sculpted radiating sunburst rays flaring outward from the halo rim (2x2-safe!)
  for (let r = 0; r < 12; r += 1) {
    const ang = (r / 12) * Math.PI * 2;
    // Skip bottom ray directly inside pillar capital
    if (Math.sin(ang) < -0.82) continue;
    const isMajor = r % 3 === 0;
    const rayLen = isMajor ? 7.2 : 4.2;
    const p0 = [cx + Math.cos(ang) * (haloR - 0.5), haloCY + Math.sin(ang) * (haloR - 0.5), cz];
    const p1 = [cx + Math.cos(ang) * (haloR + rayLen), haloCY + Math.sin(ang) * (haloR + rayLen), cz];
    sweepTube6(g, [p0, p1], isMajor ? 1.6 : 1.25, isMajor ? 1.15 : 1.05, isMajor ? brassBright : brass, 'brass');
    if (isMajor && Math.sin(ang) > -0.2 && Math.sin(ang) < 0.85) {
      // Glowing gold dawn stud near the outer ray tip on cardinal E/W rays
      putEven2x2(g, p1[0], p1[1], cz - 0.5, goldCore, 'emissive_rune', 'z', 2);
    }
  }

  // Subtle solid bridge struts connecting crystal waist to inner halo ring (zero floating!)
  for (const s of [-1, 1]) {
    triBox(g, cx + s * 4, haloCY - 1, cz - 1, cx + s * 14, haloCY + 1, cz + 1, bronze, 'brass');
    triBox(g, cx - 1, haloCY - 1, cz + s * 4, cx + 1, haloCY + 1, cz + s * 13, bronze, 'brass');
  }

  // Central faceted warm-gold dawn travel sigil crystal (unmistakable glowing core!)
  stampCrystalBipyramid(g, cx, haloCY, cz, 5.2, 10.5, 10.5, 5.2, goldCore, 'emissive_rune', { octagonal: true });

  // Crowned sunburst apex cap finial (odd maxY = 97, solid 2-vox top pair for 0.00% LOD drift!)
  triBox(g, cx - 2, 88, cz - 2, cx + 2, 92, cz + 2, brassBright, 'brass');
  triBox(g, cx - 1, 92, cz - 1, cx + 1, 95, cz + 1, brass, 'brass');
  triBox(g, cx - 0.5, 95, cz - 0.5, cx + 0.5, 97, cz + 0.5, brassBright, 'brass');
  // Faint gold glint behind apex tip
  putEven2x2(g, cx, 92, cz, goldCore, 'emissive_rune', 'y', 2);

  // Subtle organic wildflower-meadow stone pebbles at dais foot
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.25;
    const dist = 39.2;
    const rx = cx + Math.cos(ang) * dist;
    const rz = cz + Math.sin(ang) * dist;
    const pr = 1.9 + hash2(i, 11, 7) * 0.9;
    g.ellipsoid(rx, 2.2, rz, pr, 1.4, pr, cobbleStone, 'stone');
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeWaystone(entryId, g, ctx, {
    biomeKey: 'wildflower_meadow',
    polityId: 'kingdom_morningstar',
    emissiveHex: '#f0c446',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
