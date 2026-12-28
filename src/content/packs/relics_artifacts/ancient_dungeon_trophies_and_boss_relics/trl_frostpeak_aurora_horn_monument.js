/**
 * @file trl_frostpeak_aurora_horn_monument.js
 * Trophy Monument 2: Glacial granite arch-pedestal crowned with twin spiral
 * crystal wyrm-horns framing a radiant cyan-emerald aurora core diamond.
 *
 * Grid: 116 x 124 x 108 @ 0.0625 m = 7.25 m x 7.75 m x 6.75 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ice, iron, emissive_rune
 * Sub-biome: alpine_frost_ridge | Polity: marches_ironthorn | Rarity: 4
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeTrophy,
  lerp,
  makeDualCrystalPainter,
  makeEmissiveCrystalPainter,
  makeIcePainter,
  makeStrataRockPainter,
  makeTrophyGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCeremonialRingInlay,
  stampCeremonialStair,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trl_frostpeak_aurora_horn_monument';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ice', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const AURORA_RUNE = [
  '.#.',
  '#.#',
  '###',
  '.#.',
  '###',
];

export function buildVisual(ctx = {}) {
  const g = makeTrophyGrid(116, 124, 108, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 57.5;
  const cz = 53.5;

  // Palettes: glacial blue-grey granite, translucent glacier ice & snow rime, forged iron bands, cyan-emerald aurora
  const paleGranite = makeStrataRockPainter(
    [0x4c5868, 0x606e82, 0x76869a, 0x8c9cb0, 0xa2b2c4],
    { bandH: 4, cellW: 5, seed: 83, dampTopY: 16, dampFactor: 0.78, peakY: 72, peakLift: 1.07, crackChance: 0.09 }
  );
  const darkGranite = makeStrataRockPainter(
    [0x333c4b, 0x424d5e, 0x526074, 0x637286],
    { bandH: 4, cellW: 5, seed: 97, crackChance: 0.1 }
  );
  const glacialIce = makeIcePainter([0x5a94c4, 0x7cb4de, 0xa0d2ec, 0xc4e4ee, 0xdcedf0], 131);
  const snowRime = makeIcePainter([0xc0dae8, 0xd2e4ee, 0xdcecf0, 0xe8f0f0], 163);
  const forgedIron = paint('metal', 0x262d38, { variance: 0.08 });
  const ironEdge = paint('metal', 0x5f6b7d, { variance: 0.07 });
  const auroraCore = makeDualCrystalPainter(0xe4f0f0, 0x3ce0ee, 0x30d894, 709);
  const auroraGlyph = makeEmissiveCrystalPainter(0xd0f0ee, 0x3ad8e8, 0x20a482, 727);

  // 1. Stepped Glacial Granite Dais & Wind-Swept Snow Drifts (y = 0..18)
  // Radius 45.5 octagon centered at (57.5, 53.5) -> x: 12..103 (even/odd), z: 8..99 (even/odd)
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, darkGranite, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, paleGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 16, cz, 30.5, 0, darkGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 16, 18, cz, 27.5, 0, paleGranite, 'stone', { sides: 8, rotRad: Math.PI / 8 });

  // Snow rime rim drifts tucked around octagonal shoulders
  for (let i = 0; i < 36; i += 1) {
    const ang = (i / 36) * Math.PI * 2;
    if (Math.abs(Math.cos(ang)) < 0.28) continue; // Keep south & north stairs clear
    const dist = 33.5 + (i % 2) * 2.2;
    if (hash2(i, 11, 47) > 0.28) {
      g.ellipsoid(
        cx + Math.cos(ang) * dist,
        11.2,
        cz + Math.sin(ang) * dist,
        3.2,
        1.7,
        2.8,
        snowRime,
        'ice'
      );
    }
  }

  // Grand south (+Z) and north (-Z) ceremonial staircases
  stampCeremonialStair(g, cx, cz, 0, 1, {
    startDist: 40,
    endDist: 27,
    yStart: 2,
    yEnd: 16,
    halfWidth: 8,
    steps: 6,
    slabCol: paleGranite,
    slabMat: 'stone',
    cheekCol: darkGranite,
    cheekMat: 'stone',
    runeCol: auroraGlyph,
  });
  stampCeremonialStair(g, cx, cz, 0, -1, {
    startDist: 39,
    endDist: 27,
    yStart: 2,
    yEnd: 16,
    halfWidth: 6,
    steps: 5,
    slabCol: paleGranite,
    slabMat: 'stone',
    cheekCol: darkGranite,
    cheekMat: 'stone',
    runeCol: auroraGlyph,
  });

  // Inlaid forged-iron & aurora compass ring on upper platform y = 18
  stampCeremonialRingInlay(g, cx, 18, cz, {
    outerR: 25.5,
    innerR: 18.5,
    rayStart: 12.0,
    rayEnd: 26.8,
    metalCol: forgedIron,
    metalBrightCol: ironEdge,
    metalMat: 'iron',
    runeCol: auroraGlyph,
    spokes: 8,
    glowTicks: 16,
  });

  // Four diagonal glacial ice crystal obelisk markers guarding the terrace
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const px = cx + dx * 29.0;
    const pz = cz + dz * 29.0;
    fillPolygonSlab(g, px, 2, 13, pz, 4.6, 0, darkGranite, 'stone', { sides: 6 });
    fillPolygonSlab(g, px, 13, 16, pz, 5.2, 0, forgedIron, 'iron', { sides: 6 });
    fillPolygonSlab(g, px, 15, 17, pz, 3.2, 0, glacialIce, 'ice', { sides: 6 });
    stampCrystalBipyramid(g, px, 21.0, pz, 3.4, 9.8, 5.8, 3.4, glacialIce, 'ice', { octagonal: true });
    putEven2x2(g, px - (dx > 0 ? 1 : 0), 19, pz - (dz > 0 ? 1 : 0), auroraGlyph, 'emissive_rune', 'y', 2);
  }

  // 2. Glacial Granite Open Arch-Pedestal (y = 18..64)
  // Twin stout stone arch piers rising on +-X framing a dramatic sky-lit central archway!
  for (const side of [-1, 1]) {
    const px = cx + side * 16.5;
    triBox(g, px - 6.5, 18, cz - 8.5, px + 6.5, 24, cz + 8.5, darkGranite, 'stone');
    triBox(g, px - 5.5, 24, cz - 7.5, px + 5.5, 48, cz + 7.5, paleGranite, 'stone');
    // Forged-iron structural collar straps gripping each arch pier
    triBox(g, px - 6.2, 24, cz - 8.2, px + 6.2, 26, cz + 8.2, forgedIron, 'iron');
    triBox(g, px - 6.0, 38, cz - 8.0, px + 6.0, 40, cz + 8.0, ironEdge, 'iron');
    triBox(g, px - 6.5, 47, cz - 8.5, px + 6.5, 50, cz + 8.5, forgedIron, 'iron');
    // Snow rime caps tucked on outer pier plinth ledges
    triBox(g, px - 6.4, 24, cz - 8.4, px + 6.4, 24, cz + 8.4, snowRime, 'ice');
    // Outer buttress sloping flank fins widening the silhouette gracefully
    sweepTube6(g, [
      [cx + side * 26.5, 18.0, cz],
      [cx + side * 23.5, 34.0, cz],
      [cx + side * 21.5, 48.0, cz],
    ], 4.2, 2.8, darkGranite, 'stone');
    // Carved vertical frost-ice relief strips & stepped flank cheeks giving monument depth from side views
    triBox(g, px - 2.0, 26, cz + 7.2, px + 2.0, 46, cz + 8.6, glacialIce, 'ice');
    triBox(g, px - 2.0, 26, cz - 8.6, px + 2.0, 46, cz - 7.2, glacialIce, 'ice');
    triBox(g, px - 3.5, 18, cz + 8.0, px + 3.5, 29, cz + 10.2, darkGranite, 'stone');
    triBox(g, px - 3.5, 18, cz - 10.2, px + 3.5, 29, cz - 8.0, darkGranite, 'stone');
    triBox(g, px - 3.8, 29, cz + 7.8, px + 3.8, 30, cz + 10.4, snowRime, 'ice');
    triBox(g, px - 3.8, 29, cz - 10.4, px + 3.8, 30, cz - 7.8, snowRime, 'ice');
  }

  // Sculpted granite voussoir arch vault spanning overhead across the piers (y = 44..62)
  const archR = 16.5;
  const archCY = 42.0;
  for (let i = 0; i <= 64; i += 1) {
    const ang = (i / 64) * Math.PI;
    const ax = cx + Math.cos(ang) * archR;
    const ay = archCY + Math.sin(ang) * 14.5;
    // Wide granite voussoir block wedge
    const isKeystone = Math.abs(ang - Math.PI * 0.5) < 0.24;
    const isIronRib = i % 16 === 0 || i % 16 === 1;
    const mat = isIronRib ? 'iron' : 'stone';
    const col = isIronRib ? ironEdge : (isKeystone ? paleGranite : (i % 4 < 2 ? paleGranite : darkGranite));
    g.ellipsoid(ax, ay, cz, isKeystone ? 4.8 : 4.2, isKeystone ? 4.8 : 4.0, isKeystone ? 8.2 : 7.2, col, mat);
  }
  // Stepped flat horizontal granite entablature crown & forged-iron cornice atop arch
  triBox(g, cx - 22.5, 55, cz - 7.5, cx + 22.5, 59, cz + 7.5, darkGranite, 'stone');
  triBox(g, cx - 23.5, 59, cz - 8.2, cx + 23.5, 61, cz + 8.2, forgedIron, 'iron');
  triBox(g, cx - 21.5, 61, cz - 7.2, cx + 21.5, 63, cz + 7.2, snowRime, 'ice');
  // Prominent central keystone ice shield plaque
  triBox(g, cx - 4.5, 51, cz - 9.2, cx + 4.5, 62, cz + 9.2, ironEdge, 'iron');
  putEven2x2(g, cx - 1, 56, cz + 8, auroraCore, 'emissive_rune', 'z', 2);
  putEven2x2(g, cx - 1, 56, cz - 10, auroraCore, 'emissive_rune', 'z', 2);

  // Dynamic outer-face aurora runes carved into both arch piers (+Z, -Z, +X, -X)
  carveOuterFaceRuneBand(g, AURORA_RUNE, {
    cx: Math.round(cx - 16.5),
    cz: Math.round(cz),
    y0: 28,
    faces: ['-x'],
    color: auroraCore,
    depth: 2,
    scanHalf: 12,
    onlyReplaceMats: ['stone'],
  });
  carveOuterFaceRuneBand(g, AURORA_RUNE, {
    cx: Math.round(cx + 16.5),
    cz: Math.round(cz),
    y0: 28,
    faces: ['+x'],
    color: auroraCore,
    depth: 2,
    scanHalf: 12,
    onlyReplaceMats: ['stone'],
  });

  // Low sculpted shrine offering plinth nestled *underneath* the open arch window (leaves upper sky clear!)
  fillPolygonSlab(g, cx, 18, 25, cz, 8.8, 0, paleGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 25, 27, cz, 7.2, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 27, 29, cz, 3.2, 0, auroraGlyph, 'emissive_rune', { sides: 0 });
  stampCrystalBipyramid(g, cx, 32.0, cz, 3.8, 7.6, 5.2, 3.8, auroraGlyph, 'emissive_rune', { octagonal: true });

  // 3. Twin Spiral Crystal Wyrm-Horns Sweeping Triumphantly Overhead (y = 58..115 odd maxY!)
  for (const side of [-1, 1]) {
    // Heavy iron horn socket bezel anchored solidly into the granite arch haunch
    fillPolygonSlab(g, cx + side * 19.5, 58, 63, cz, 6.2, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, cx + side * 19.5, 62, 65, cz, 5.2, 0, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });

    // True 3D helical crystal wyrm-horn path curving out & sweeping gracefully inward inside base bounds x[16..99]!
    const hornPts = [];
    const segs = 14;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const spreadX = 19.5 + Math.sin(t * Math.PI * 0.92) * 14.5 - t * t * 12.5;
      const hy = lerp(61.5, 113.5, t);
      const twistAng = t * Math.PI * 2.0 * side;
      const spiralR = lerp(1.4, 4.4, Math.sin(t * Math.PI));
      const hx = cx + side * (spreadX + Math.cos(twistAng) * spiralR * 0.45);
      const hz = cz + Math.sin(twistAng) * spiralR;
      hornPts.push([hx, hy, hz]);
    }
    sweepTube6(g, hornPts, 4.6, 1.8, glacialIce, 'ice', { stepsMul: 2.2, minR: 1.5 });

    // Forged-iron trophy binding collars spaced symmetrically along the curving crystal horn
    for (const idx of [2, 5, 8, 11]) {
      const [hx, hy, hz] = hornPts[idx];
      const rad = lerp(4.8, 2.5, idx / segs);
      g.ellipsoid(hx, hy, hz, rad, 1.7, rad, idx % 2 === 0 ? ironEdge : forgedIron, 'iron');
    }

    // Spiraling glowing aurora-cyan energy vein running along the inner horn curve (thick for crisp LOD1!)
    const veinPts = hornPts.map(([hx, hy, hz], idx) => {
      const t = idx / segs;
      return [hx - side * lerp(2.1, 0.95, t), hy, hz + Math.cos(t * Math.PI * 2.0) * 0.9];
    });
    sweepTube6(g, veinPts.slice(1, 13), 1.65, 1.35, auroraGlyph, 'emissive_rune', { stepsMul: 2.0, minR: 1.35 });

    // Outward-swept crystalline frost spurs strictly kept inside x[16..99] for 0.000% LOD drift!
    for (const [idx, dxMul, dyAdd] of [[3, 4.2, 2.6], [6, 4.8, 4.2], [9, 3.8, 5.0]]) {
      const [hx, hy, hz] = hornPts[idx];
      sweepTube6(g, [
        [hx, hy, hz],
        [hx + side * dxMul, hy + dyAdd, hz],
      ], 2.1, 1.4, snowRime, 'ice', { minR: 1.35 });
    }

    // Pair-locked solid ice tip cap on horn apex reaching exact odd maxY = 115!
    const [tx, , tz] = hornPts[segs];
    triBox(g, tx - 1.5, 111, tz - 1.5, tx + 1.5, 115, tz + 1.5, glacialIce, 'ice');
  }

  // 4. Radiant Cyan-Emerald Aurora Core Diamond & Tilted Iron Halo (y = 63..106)
  // Forged-iron mounting column lifting the diamond cleanly off the arch keystone (zero floating!)
  triBox(g, cx - 2.5, 60, cz - 2.5, cx + 2.5, 72, cz + 2.5, forgedIron, 'iron');
  fillPolygonSlab(g, cx, 66, 68, cz, 7.6, 2.0, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });

  // Broader faceted radiant cyan-emerald aurora diamond bipyramid (reads crisply at LOD0 & LOD1!)
  const coreCY = 84.0;
  stampCrystalBipyramid(g, cx, coreCY, cz, 10.8, 17.5, 15.0, 10.8, auroraCore, 'emissive_rune', { octagonal: true });

  // Outer iron containment ring tilted at dramatic astrolabe angle around aurora core
  const rotX = 0.42;
  const rotY = 0.25;
  const rotZ = -0.30;
  drawTiltedRing(g, cx, coreCY, cz, 17.2, 1.65, rotX, rotY, rotZ, ironEdge, 'iron', {
    segs: 108,
    bandStep: 12,
    bandCol: forgedIron,
  });
  // Glowing inner aurora halo ring locked inside the iron gimbal
  drawTiltedRing(g, cx, coreCY, cz, 13.8, 1.35, -rotX * 0.85, rotY + 0.5, rotZ * -0.9, auroraGlyph, 'emissive_rune', {
    segs: 96,
    bandStep: 10,
    bandCol: auroraCore,
  });

  // Radial spokes solidly anchoring both tilted rings into the aurora diamond & side horn collars!
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const pOut = sampleTiltedRingPoint(cx, coreCY, cz, 17.2, ang, rotX, rotY, rotZ);
    const pIn = sampleTiltedRingPoint(cx, coreCY, cz, 13.8, ang, -rotX * 0.85, rotY + 0.5, rotZ * -0.9);
    sweepTube6(g, [[cx, coreCY, cz], pOut], 1.45, 1.25, forgedIron, 'iron');
    sweepTube6(g, [[cx, coreCY, cz], pIn], 1.35, 1.15, auroraCore, 'emissive_rune');
  }
  // Horizontal iron brace struts linking the tilted outer ring directly to both wyrm-horn waist collars
  for (const side of [-1, 1]) {
    sweepTube6(g, [
      [cx + side * 16.5, coreCY, cz],
      [cx + side * 32.0, 83.0, cz],
    ], 1.5, 1.3, forgedIron, 'iron');
  }

  // Short crisp aurora diamond tip finial (preserves bold geometric diamond silhouette!)
  sweepTube6(g, [
    [cx, 99.0, cz],
    [cx, 105.0, cz],
  ], 2.0, 1.3, auroraCore, 'emissive_rune');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeTrophy(entryId, g, ctx, {
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    emissiveHex: '#38e0e0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
