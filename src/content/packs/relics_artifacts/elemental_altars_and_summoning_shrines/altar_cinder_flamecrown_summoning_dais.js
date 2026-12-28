/**
 * @file altar_cinder_flamecrown_summoning_dais.js
 * Altar 1: Cinder Charred Thicket stepped jagged obsidian-basalt summoning dais
 * flanked by four curved forged-iron demon-horn prongs cradling a blazing
 * ember-amber pyromancy crown prism (strictly dry shell, zero magma).
 *
 * Grid: 112 x 120 x 112 @ 0.0625 m = 7.00 m x 7.50 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, iron, emissive_rune
 * Biome: cinder_charred_thicket | Polity: cinder_abyss_cult
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeAltar,
  lerp,
  makeEmissiveCrystalPainter,
  makeObsidianPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  makeAltarGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampSummoningCircleInlay,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'altar_cinder_flamecrown_summoning_dais';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const FLAME_RUNE_GLYPH = [
  '.#.',
  '###',
  '#.#',
  '###',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeAltarGrid(112, 120, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 55.5;

  // Palettes: jagged obsidian-basalt, charred dressed basalt ashlar, blackened forged iron, blazing ember-amber flame runes
  const obsidianRock = makeObsidianPainter(
    [0x1a1620, 0x241e2b, 0x302738, 0x3d3247, 0x4b3d56],
    { cellW: 4, seed: 103, dampTopY: 16, dampFactor: 0.78, peakY: 64, peakLift: 1.08, glintHex: 0x6b5678 }
  );
  const basaltAshlar = makeStoneTriPainter('ashlar', 0x3d3a42, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.09,
    dampTopY: 18,
    dampFactor: 0.80,
    peakY: 58,
    peakLift: 1.08,
  });
  const basaltTrim = makeStoneTriPainter('ashlar', 0x5c525a, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.08,
  });
  const scoriaStrata = makeStrataRockPainter(
    [0x241c20, 0x302429, 0x3f2e33, 0x4f383b],
    { bandH: 3, cellW: 4, seed: 149, crackChance: 0.14 }
  );
  const forgedIron = paint('metal', 0x26262e, { variance: 0.08 });
  const ironEdge = paint('metal', 0x585b68, { variance: 0.07 });
  const emberCore = makeEmissiveCrystalPainter(0xf0e4a8, 0xf07820, 0xb82810, 409);
  const emberGlyph = makeEmissiveCrystalPainter(0xf0c878, 0xec5c18, 0xa8200c, 421);

  // 1. Stepped Jagged Obsidian-Basalt Summoning Dais (y = 0..18)
  // Radius 45.5 octagon (rotRad PI/8) gives exact integer bounds x: 10..101, z: 10..101 (even/odd).
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, obsidianRock, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  // Jagged volcanic obsidian outcrop teeth ringing the outer apron (strictly inside radius 44.5)
  for (let i = 0; i < 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    const isCard = Math.abs(Math.cos(ang)) > 0.94 || Math.abs(Math.sin(ang)) > 0.94;
    if (isCard) continue; // Keep cardinal ceremonial stairs unobstructed
    const dist = 36.5 + (i % 2) * 3.0;
    const ox = cx + Math.cos(ang) * dist;
    const oz = cz + Math.sin(ang) * dist;
    const h = 6 + Math.round(hash2(i, 5, 37) * 8);
    sweepTube6(g, [
      [ox, 2, oz],
      [ox - Math.cos(ang) * 2.2, h, oz - Math.sin(ang) * 2.2],
    ], 3.8, 1.5, i % 3 === 0 ? scoriaStrata : obsidianRock, 'stone');
  }

  // Stepped dressed basalt ashlar ziggurat tiers
  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, basaltAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 12, cz, 34.5, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 12, 17, cz, 28.5, 0, basaltAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 17, 18, cz, 25.5, 0, basaltTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });

  // Grand south (+Z) and north (-Z) ceremonial obsidian stair approaches
  stampCeremonialStair(g, cx, cz, 0, 1, {
    startDist: 41,
    endDist: 25,
    yStart: 2,
    yEnd: 17,
    halfWidth: 8,
    steps: 6,
    slabCol: basaltTrim,
    slabMat: 'ashlar',
    cheekCol: obsidianRock,
    cheekMat: 'stone',
    runeCol: emberGlyph,
  });
  stampCeremonialStair(g, cx, cz, 0, -1, {
    startDist: 40,
    endDist: 25,
    yStart: 2,
    yEnd: 17,
    halfWidth: 6,
    steps: 5,
    slabCol: basaltAshlar,
    slabMat: 'ashlar',
    cheekCol: obsidianRock,
    cheekMat: 'stone',
    runeCol: emberGlyph,
  });

  // Blazing pyromancy summoning circle inlay on middle terrace y = 12
  stampSummoningCircleInlay(g, cx, 12, cz, {
    outerR: 32.0,
    innerR: 24.5,
    rayStart: 18.0,
    rayEnd: 34.0,
    metalCol: forgedIron,
    metalBrightCol: ironEdge,
    metalMat: 'iron',
    runeCol: emberGlyph,
    spokes: 8,
    glowRing: true,
    tickDepth: 2,
  });

  // Four flanking forged-iron ember braziers on diagonal bastions (dry iron bowls with emissive_rune coal beds)
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [dx, dz] of diagDirs) {
    const bx = cx + dx * 29.5;
    const bz = cz + dz * 29.5;
    fillPolygonSlab(g, bx, 2, 14, bz, 5.2, 0, obsidianRock, 'stone', { sides: 6 });
    fillPolygonSlab(g, bx, 14, 16, bz, 5.8, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 16, 18, bz, 6.4, 3.6, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    // Glowing ember crystal bed & flame tongue inside iron brazier basket
    fillPolygonSlab(g, bx, 16, 17, bz, 3.8, 0, emberGlyph, 'emissive_rune', { sides: 0 });
    stampCrystalBipyramid(g, bx, 20.5, bz, 2.6, 5.8, 2.2, 2.6, emberCore, 'emissive_rune');
    // Outer brazier iron prong spikes
    for (let k = 0; k < 4; k += 1) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      sweepTube6(g, [
        [bx + Math.cos(ang) * 5.2, 16, bz + Math.sin(ang) * 5.2],
        [bx + Math.cos(ang) * 6.4, 21.5, bz + Math.sin(ang) * 6.4],
      ], 1.25, 0.95, forgedIron, 'iron');
    }
  }

  // 2. Central Sacrificial Basalt Altar Pedestal & Offering Table (y = 18..46)
  for (let y = 18; y <= 40; y += 1) {
    const t = (y - 18) / 22;
    const half = lerp(14.5, 11.0, t);
    const bevel = lerp(4.0, 2.8, t);
    for (let z = 38; z <= 73; z += 1) {
      for (let x = 38; x <= 73; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        const isCornerIron = dx + dz >= half * 2 - bevel - 2.0;
        const mat = isCornerIron ? 'iron' : 'ashlar';
        const col = isCornerIron
          ? (y % 5 === 0 ? ironEdge(x, y, z) : forgedIron(x, y, z))
          : (Math.abs(dz) >= Math.abs(dx) ? basaltAshlar.xy(x, y, z) : basaltAshlar.zy(x, y, z));
        putVox(g, x, y, z, col, mat);
      }
    }
  }
  // Broad beveled sacrificial altar tabletop slab with iron corner clamps
  fillPolygonSlab(g, cx, 40, 44, cz, 16.5, 0, basaltTrim, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 43, 45, cz, 15.2, 11.5, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  // Recessed glowing ember sigil hearth plate on top of altar table
  fillPolygonSlab(g, cx, 44, 45, cz, 10.5, 0, emberGlyph, 'emissive_rune', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 45, 45, cz, 6.5, 0, emberCore, 'emissive_rune', { sides: 8, rotRad: Math.PI / 8 });

  // Dynamic outer-face blazing pyromancy glyphs on all 4 pedestal faces
  carveOuterFaceRuneBand(g, FLAME_RUNE_GLYPH, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 24,
    faces: ['+z', '-z', '+x', '-x'],
    color: emberCore,
    depth: 2,
    scanHalf: 18,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // Riveted horizontal iron bands locking the altar core
  fillPolygonSlab(g, cx, 20, 22, cz, 15.6, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 36, 38, cz, 13.0, 0, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });

  // 3. Four Dramatic Curved Forged-Iron Horn Prongs Framing the Crown Chamber (y = 16..92)
  for (let i = 0; i < diagDirs.length; i += 1) {
    const [dx, dz] = diagDirs[i];
    const isRear = dz < 0;
    const tipY = isRear ? 91.5 : 83.5;
    const spreadMid = isRear ? 26.5 : 24.5;
    const tipSpread = isRear ? 12.0 : 13.5;
    const hornPts = [
      [cx + dx * 18.5, 16, cz + dz * 18.5],
      [cx + dx * 24.0, 32, cz + dz * 24.0],
      [cx + dx * spreadMid, 52, cz + dz * spreadMid],
      [cx + dx * (spreadMid - 3.5), 68, cz + dz * (spreadMid - 3.5)],
      [cx + dx * (tipSpread + 4.5), tipY - 8, cz + dz * (tipSpread + 4.5)],
      [cx + dx * tipSpread, tipY, cz + dz * tipSpread],
    ];
    sweepTube6(g, hornPts, 3.6, 1.5, forgedIron, 'iron', { stepsMul: 2.0 });

    // Bright forged iron horn ridges & binding collars along each prong
    for (const [hx, hy, hz, hr] of [
      [cx + dx * 24.0, 32, cz + dz * 24.0, 3.7],
      [cx + dx * spreadMid, 52, cz + dz * spreadMid, 3.1],
      [cx + dx * (spreadMid - 3.5), 68, cz + dz * (spreadMid - 3.5), 2.5],
    ]) {
      g.ellipsoid(hx, hy, hz, hr, 1.9, hr, ironEdge, 'iron');
    }

    // Glowing ember rune core embedded flush inside the iron horn knee boss
    const kneeR = lerp(24.0, spreadMid, 16 / 20);
    g.ellipsoid(cx + dx * kneeR, 48, cz + dz * kneeR, 2.5, 2.5, 2.5, ironEdge, 'iron');
    putEven2x2(g, cx + dx * kneeR - (dx > 0 ? 1 : 0), 48, cz + dz * kneeR - (dz > 0 ? 1 : 0), emberCore, 'emissive_rune', 'y', 2);

    // Bright forged iron crest studs tracing the upper outer spine for strong silhouette read
    sweepTube6(g, [
      [cx + dx * (spreadMid - 1.5), 55, cz + dz * (spreadMid - 1.5)],
      [cx + dx * (spreadMid - 2.8), 69, cz + dz * (spreadMid - 2.8)],
      [cx + dx * (tipSpread + 4.2), tipY - 7, cz + dz * (tipSpread + 4.2)],
    ], 1.25, 1.0, ironEdge, 'iron', { stepsMul: 1.6 });

    // Aggressive secondary outward-flaring iron barb on each horn shoulder
    sweepTube6(g, [
      [cx + dx * (spreadMid - 1.5), 53, cz + dz * (spreadMid - 1.5)],
      [cx + dx * (spreadMid + 5.5), 59, cz + dz * (spreadMid + 5.5)],
      [cx + dx * (spreadMid + 7.5), 65, cz + dz * (spreadMid + 7.5)],
    ], 1.9, 1.15, ironEdge, 'iron');

    // Forged inward bridge strut tying lower horn knees firmly into altar tabletop
    sweepTube6(g, [
      [cx + dx * 21.5, 42, cz + dz * 21.5],
      [cx + dx * 12.0, 42, cz + dz * 12.0],
    ], 2.0, 1.7, forgedIron, 'iron');

    // Upper diagonal iron halo rib connecting rear & front horns smoothly into crown collar ring
    sweepTube6(g, [
      [cx + dx * (spreadMid - 3.5), 68, cz + dz * (spreadMid - 3.5)],
      [cx + dx * 14.5, 67, cz + dz * 14.5],
    ], 1.65, 1.45, forgedIron, 'iron');
  }

  // Heavy forged-iron equatorial containment halo ring locking all 4 horn prongs together
  drawTiltedRing(g, cx, 67.0, cz, 18.8, 1.75, 0.0, 0.0, 0.0, ironEdge, 'iron', {
    segs: 108,
    bandStep: 12,
    bandCol: forgedIron,
  });

  // Tilted glowing ember flame-ward halo suspended inside iron cage (anchored via radial spokes)
  drawTiltedRing(g, cx, 67.0, cz, 15.2, 1.45, 0.34, 0.45, -0.26, emberGlyph, 'emissive_rune', {
    segs: 96,
    bandStep: 10,
    bandCol: emberCore,
  });
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const rx = Math.cos(ang) * 15.2;
    const rz = Math.sin(ang) * 15.2;
    // Match X -> Z -> Y tilt rotation for exact radial anchor
    const y1 = -rz * Math.sin(0.34);
    const z1 = rz * Math.cos(0.34);
    const x2 = rx * Math.cos(-0.26) - y1 * Math.sin(-0.26);
    const y2 = rx * Math.sin(-0.26) + y1 * Math.cos(-0.26);
    const x3 = x2 * Math.cos(0.45) + z1 * Math.sin(0.45);
    const z3 = -x2 * Math.sin(0.45) + z1 * Math.cos(0.45);
    sweepTube6(g, [[cx, 67.0, cz], [cx + x3, 67.0 + y2, cz + z3]], 1.45, 1.25, emberCore, 'emissive_rune');
  }

  // 4. Blazing Ember-Amber Pyromancy Flame-Crown Prism (y = 45..101 odd maxY!)
  // Grounded forged-iron crown socket wrapped in erupting base flame tongues (no bare thin neck!)
  triBox(g, cx - 3.5, 44, cz - 3.5, cx + 3.5, 51, cz + 3.5, forgedIron, 'iron');
  fillPolygonSlab(g, cx, 46, 48, cz, 8.8, 5.2, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 6.5, 45.5, cz + Math.sin(ang) * 6.5],
      [cx + Math.cos(ang) * 8.2, 52.0, cz + Math.sin(ang) * 8.2],
      [cx + Math.cos(ang) * 5.2, 59.0, cz + Math.sin(ang) * 5.2],
    ], 2.0, 1.25, emberGlyph, 'emissive_rune', { stepsMul: 1.8 });
  }
  triBox(g, cx - 2.5, 51, cz - 2.5, cx + 2.5, 54, cz + 2.5, ironEdge, 'iron');

  // Solid luminous central prism heart
  const coreCY = 67.5;
  stampCrystalBipyramid(g, cx, coreCY, cz, 7.6, 18.5, 14.5, 7.6, emberCore, 'emissive_rune', { octagonal: true });

  // Five tall licking pyromancy crown spikes fanning around the blazing core (all solidly merged!)
  const crownSpikes = 6;
  for (let i = 0; i < crownSpikes; i += 1) {
    const ang = (i / crownSpikes) * Math.PI * 2 + Math.PI / 6;
    const bx = cx + Math.cos(ang) * 6.8;
    const bz = cz + Math.sin(ang) * 6.8;
    const mx = cx + Math.cos(ang) * 10.6;
    const mz = cz + Math.sin(ang) * 10.6;
    const tx = cx + Math.cos(ang) * 8.4;
    const tz = cz + Math.sin(ang) * 8.4;
    const tipH = i % 2 === 0 ? 89.0 : 83.0;
    sweepTube6(g, [
      [bx, 58.0, bz],
      [mx, 71.0, mz],
      [tx, tipH, tz],
    ], 2.5, 1.25, emberGlyph, 'emissive_rune', { stepsMul: 2.0 });
    // Anchor base of each crown spike into central hearth prism
    sweepTube6(g, [[cx, 58.5, cz], [bx, 58.0, bz]], 2.1, 1.8, emberCore, 'emissive_rune');
  }

  // Fiery central crown apex soaring to exact odd maxY = 101 (solid pair 100..101!)
  sweepTube6(g, [
    [cx, 82, cz],
    [cx, 93, cz],
    [cx, 100.5, cz],
  ], 3.2, 1.15, emberCore, 'emissive_rune', { stepsMul: 2.0 });
  triBox(g, cx - 1.0, 96, cz - 1.0, cx + 1.0, 101, cz + 1.0, emberCore, 'emissive_rune');

  // Four iron cardinal prong clamps hugging the lower flame crown collar
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    sweepTube6(g, [
      [cx + dx * 18.8, 67.0, cz + dz * 18.8],
      [cx + dx * 8.5, 67.0, cz + dz * 8.5],
    ], 1.45, 1.25, forgedIron, 'iron');
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeAltar(entryId, g, ctx, {
    biomeKey: 'cinder_charred_thicket',
    polityId: 'cinder_abyss_cult',
    emissiveHex: '#f06a1c',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
