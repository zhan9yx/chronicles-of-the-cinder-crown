/**
 * @file altar_copperanvil_stormcall_coil_pedestal.js
 * Altar 3: Terracotta Canyon heavy stepped basalt thunder-shrine crowned by
 * twin riveted bronze lightning-arrester spires linked by a blazing golden
 * storm-arc rune halo.
 *
 * Grid: 112 x 120 x 104 @ 0.0625 m = 7.00 m x 7.50 m x 6.50 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: terracotta_canyon | Polity: commonwealth_copperanvil
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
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
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampHorizontalToroid,
  stampSummoningCircleInlay,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'altar_copperanvil_stormcall_coil_pedestal';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const THUNDER_GLYPH = [
  '..#',
  '.##',
  '###',
  '##.',
  '#..',
];

export function buildVisual(ctx = {}) {
  const g = makeAltarGrid(112, 120, 104, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 51.5;

  // Palettes: dark volcanic thunder-basalt, Copperanvil warm-terracotta/slate ashlar, riveted bronze/brass coils, golden storm-arc glow
  const thunderBasalt = makeStrataRockPainter(
    [0x262930, 0x333740, 0x424652, 0x525766, 0x626878],
    { bandH: 4, cellW: 5, seed: 113, dampTopY: 16, dampFactor: 0.78, peakY: 60, peakLift: 1.07, crackChance: 0.1 }
  );
  const copperAshlar = makeStoneTriPainter('ashlar', 0x7a5c50, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 18,
    dampFactor: 0.82,
    peakY: 56,
    peakLift: 1.07,
  });
  const warmStoneTrim = makeStoneTriPainter('ashlar', 0xb4845e, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.07,
  });
  const rivetedBronze = paint('metal', 0x6e461d, { variance: 0.08 });
  const polishedBrass = paint('metal', 0xb8842c, { variance: 0.06 });
  const brightBrass = paint('metal', 0xdfb448, { variance: 0.05 });
  const stormCore = makeEmissiveCrystalPainter(0xf0f0dc, 0xf0dc3e, 0xc48a14, 577);
  const stormArc = makeEmissiveCrystalPainter(0xf0ecc8, 0xf0cc2c, 0xb87612, 593);

  // 1. Heavy Stepped Basalt Thunder-Shrine Bastion Dais (y = 0..20)
  // Radius 43.5 octagon on X/Z -> even-min (12, 8) / odd-max (99, 95) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 5, cz, 43.5, 0, thunderBasalt, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, copperAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 13, cz, 35.0, 0, rivetedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 13, 19, cz, 29.5, 0, thunderBasalt, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 19, 20, cz, 26.5, 0, warmStoneTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });

  // Grand south (+Z) & north (-Z) Copperanvil stepped thunder-dais stairs
  stampCeremonialStair(g, cx, cz, 0, 1, {
    startDist: 39,
    endDist: 23,
    yStart: 2,
    yEnd: 19,
    halfWidth: 8,
    steps: 6,
    slabCol: warmStoneTrim,
    slabMat: 'ashlar',
    cheekCol: thunderBasalt,
    cheekMat: 'stone',
    runeCol: stormArc,
  });
  stampCeremonialStair(g, cx, cz, 0, -1, {
    startDist: 38,
    endDist: 23,
    yStart: 2,
    yEnd: 19,
    halfWidth: 6,
    steps: 5,
    slabCol: copperAshlar,
    slabMat: 'ashlar',
    cheekCol: thunderBasalt,
    cheekMat: 'stone',
    runeCol: stormArc,
  });

  // Glowing golden storm-compass conduit inlay on terrace y = 13
  stampSummoningCircleInlay(g, cx, 13, cz, {
    outerR: 32.5,
    innerR: 25.0,
    rayStart: 18.0,
    rayEnd: 34.0,
    metalCol: rivetedBronze,
    metalBrightCol: brightBrass,
    metalMat: 'brass',
    runeCol: stormArc,
    spokes: 8,
    glowRing: true,
    tickDepth: 2,
  });

  // Four stout diagonal capacitor anchor bollards bound in brass coil collars
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const bx = cx + dx * 29.0;
    const bz = cz + dz * 27.5;
    fillPolygonSlab(g, bx, 2, 16, bz, 5.0, 0, thunderBasalt, 'stone', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 10, 12, bz, 5.5, 0, polishedBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 15, 17, bz, 5.4, 0, rivetedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 17, 19, bz, 3.6, 0, polishedBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    putEven2x2(g, bx, 19, bz, stormCore, 'emissive_rune', 'y', 2);
  }

  // 2. Central Thunder-Altar Pedestal Core & Ritual Slab (y = 20..42)
  triBox(g, cx - 12.5, 20, cz - 9.5, cx + 12.5, 36, cz + 9.5, copperAshlar, 'ashlar');
  // Riveted bronze reinforcement corners & collars
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    triBox(g, cx + dx * 10.5 - 1.5, 20, cz + dz * 7.5 - 1.5, cx + dx * 10.5 + 1.5, 37, cz + dz * 7.5 + 1.5, rivetedBronze, 'brass');
    for (const ry of [24, 30, 35]) {
      g.ellipsoid(cx + dx * 12.2, ry, cz + dz * 9.2, 1.35, 1.2, 1.35, brightBrass, 'brass');
    }
  }
  fillPolygonSlab(g, cx, 36, 40, cz, 16.0, 0, warmStoneTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 39, 41, cz, 15.0, 11.2, polishedBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 40, 41, cz, 10.0, 0, stormArc, 'emissive_rune', { sides: 8, rotRad: Math.PI / 8 });

  // Outer-face glowing thunder-bolt rune plaques on all 4 pedestal faces
  carveOuterFaceRuneBand(g, THUNDER_GLYPH, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 24,
    faces: ['+z', '-z', '+x', '-x'],
    color: stormCore,
    depth: 2,
    scanHalf: 16,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // 3. Twin Towering Riveted Bronze Lightning-Arrester Coil Spires (x = cx +/- 23.0, y = 18..99)
  const coreCY = 69.5;
  for (const s of [-1, 1]) {
    const sx = cx + s * 23.5;

    // Heavy stepped basalt-and-brass coil bastion anchoring tower down into main terrace
    fillPolygonSlab(g, sx, 6, 22, cz, 8.8, 0, thunderBasalt, 'stone', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, sx, 22, 26, cz, 9.4, 0, rivetedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, sx, 26, 29, cz, 7.6, 0, polishedBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });

    // Tapered central riveted bronze mast core rising cleanly to spire finial
    for (let y = 28; y <= 88; y += 1) {
      const t = (y - 28) / 60;
      const r = lerp(5.4, 3.0, t);
      fillPolygonSlab(g, sx, y, y, cz, r, 0, (y % 6 < 2) ? rivetedBronze : thunderBasalt, (y % 6 < 2) ? 'brass' : 'stone', { sides: 8, rotRad: Math.PI / 8 });
    }

    // 4 vertical brass tie-rods with rivet bosses locking the coil tower together
    for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      sweepTube6(g, [
        [sx + dx * 6.0, 26, cz + dz * 6.0],
        [sx + dx * 4.2, 82, cz + dz * 4.2],
      ], 1.35, 1.15, polishedBrass, 'brass');
    }

    // 5 stacked stepped Tesla-coil toroidal brass radiator discs!
    const coilSpecs = [
      { y: 38, majorR: 7.4, minorR: 2.1, minorRY: 1.5, col: rivetedBronze },
      { y: 49, majorR: 6.8, minorR: 2.0, minorRY: 1.5, col: polishedBrass },
      { y: 60, majorR: 6.2, minorR: 1.9, minorRY: 1.45, col: brightBrass },
      { y: 71, majorR: 5.5, minorR: 1.8, minorRY: 1.4, col: polishedBrass },
      { y: 81, majorR: 6.6, minorR: 2.3, minorRY: 1.8, col: brightBrass },
    ];
    for (const c of coilSpecs) {
      stampHorizontalToroid(g, sx, c.y, cz, c.majorR, c.minorR, c.minorRY, c.col, 'brass', 72);
      // Glowing golden arc ring band tucked directly on coil neck
      if (c.y === 60 || c.y === 81) {
        stampHorizontalToroid(g, sx, c.y + 2.0, cz, c.majorR * 0.72, 1.15, 1.05, stormCore, 'emissive_rune', 64);
      }
    }

    // Heavy horizontal riveted bronze truss girder connecting coil bastion into central altar table
    triBox(g, Math.min(cx, sx), 30, cz - 3.5, Math.max(cx, sx), 35, cz + 3.5, rivetedBronze, 'brass');
    triBox(g, Math.min(cx, sx), 32, cz - 4.0, Math.max(cx, sx), 33, cz + 4.0, brightBrass, 'brass');

    // Crown lightning-arrester orb & spear tip (solid 2-vox top pair y = 98..99!)
    g.ellipsoid(sx, 86.0, cz, 4.2, 3.6, 4.2, brightBrass, 'brass');
    // Glowing golden corona discharge bead cradling the spire tip
    stampCrystalBipyramid(g, sx, 90.0, cz, 3.2, 4.5, 2.5, 3.2, stormCore, 'emissive_rune');
    triBox(g, sx - 1.5, 92, cz - 1.5, sx + 1.5, 96, cz + 1.5, polishedBrass, 'brass');
    triBox(g, sx - 0.5, 96, cz - 0.5, sx + 0.5, 99, cz + 0.5, brightBrass, 'brass');
  }

  // 4. Blazing Golden Storm-Arc Rune Halo Linking Twin Spires & Central Core (y = 41..101 odd maxY!)
  // Stout bronze pedestal conduit stem with glowing mid-stem capacitor collar ring
  triBox(g, cx - 2.5, 40, cz - 2.5, cx + 2.5, 58, cz + 2.5, rivetedBronze, 'brass');
  fillPolygonSlab(g, cx, 47, 48, cz, 4.6, 0, polishedBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  stampHorizontalToroid(g, cx, 49.0, cz, 3.8, 1.15, 1.05, stormCore, 'emissive_rune', 48);
  fillPolygonSlab(g, cx, 56, 59, cz, 4.8, 0, brightBrass, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Vivid vertical blazing golden storm-arc halo ring bridging right between the two lightning-arrester spires!
  const haloR = 17.5;
  for (let i = 0; i < 128; i += 1) {
    const ang = (i / 128) * Math.PI * 2;
    const hx = cx + Math.cos(ang) * haloR;
    const hy = coreCY + Math.sin(ang) * haloR;
    g.ellipsoid(hx, hy, cz, 1.85, 1.85, 1.95, i % 10 < 2 ? stormCore : stormArc, 'emissive_rune');
  }
  // Secondary riveted brass clamp nodes anchoring the halo to cardinal positions
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const nx = cx + Math.cos(ang) * haloR;
    const ny = coreCY + Math.sin(ang) * haloR;
    g.ellipsoid(nx, ny, cz, 2.7, 2.7, 2.9, polishedBrass, 'brass');
  }

  // Thick crackling golden lightning-arc bolts linking BOTH coil tops & mid-coils straight into halo & core!
  for (const s of [-1, 1]) {
    // Upper discharge arc from spire crown orb -> central storm halo top
    sweepTube6(g, [
      [cx + s * 23.0, 86.0, cz],
      [cx + s * 17.5, 81.5, cz + s * 1.5],
      [cx + s * 12.0, 86.5, cz - s * 1.0],
      [cx + s * 6.5, 83.0, cz],
      [cx, coreCY + haloR, cz],
    ], 1.75, 1.5, stormCore, 'emissive_rune', { stepsMul: 2.2 });

    // Direct equatorial thunder-bolt bridge from mid coil -> storm core!
    sweepTube6(g, [
      [cx + s * 21.0, coreCY + 1.5, cz],
      [cx + s * 15.5, coreCY - 2.0, cz - 1.2],
      [cx + s * 11.0, coreCY + 2.5, cz + 1.2],
      [cx + s * 5.0, coreCY, cz],
    ], 1.8, 1.55, stormArc, 'emissive_rune', { stepsMul: 2.2 });
  }

  // Central Blazing Golden Storm-Core Octahedron
  stampCrystalBipyramid(g, cx, coreCY, cz, 6.2, 9.6, 9.6, 6.2, stormCore, 'emissive_rune', { octagonal: true });

  // Upper bronze storm-vane needle soaring cleanly from halo crown to odd maxY = 101 (solid pair 100..101!)
  triBox(g, cx - 2.0, 86, cz - 2.0, cx + 2.0, 94, cz + 2.0, rivetedBronze, 'brass');
  triBox(g, cx - 6.0, 92, cz - 1.0, cx + 6.0, 94, cz + 1.0, brightBrass, 'brass');
  putEven2x2(g, cx, 94, cz, stormCore, 'emissive_rune', 'y', 2);
  triBox(g, cx - 1.0, 96, cz - 1.0, cx + 1.0, 101, cz + 1.0, brightBrass, 'brass');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeAltar(entryId, g, ctx, {
    biomeKey: 'terracotta_canyon',
    polityId: 'commonwealth_copperanvil',
    emissiveHex: '#f0d83c',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
