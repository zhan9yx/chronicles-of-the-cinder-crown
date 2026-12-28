/**
 * @file altar_frostpeak_glacial_mirror_shrine.js
 * Altar 2: Alpine Frost Ridge snow-carved granite crescent dais supporting
 * twin sweeping ice-crystal wings framing a radiant pale-cyan frost-mirror
 * rune disc.
 *
 * Grid: 112 x 120 x 104 @ 0.0625 m = 7.00 m x 7.50 m x 6.50 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ice, iron, emissive_rune
 * Biome: alpine_frost_ridge | Polity: marches_ironthorn
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeAltar,
  lerp,
  makeAltarGrid,
  makeEmissiveCrystalPainter,
  makeIcePainter,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampSummoningCircleInlay,
  stampVerticalMirrorDisc,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'altar_frostpeak_glacial_mirror_shrine';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ice', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const FROST_RUNE = [
  '#.#',
  '.#.',
  '###',
  '.#.',
  '#.#',
];

export function buildVisual(ctx = {}) {
  const g = makeAltarGrid(112, 120, 104, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 51.5;

  // Palettes: snow-carved pale blue-grey granite, translucent glacial ice + snow rime, dark forged iron, pale-cyan frost mirror
  const paleGranite = makeStrataRockPainter(
    [0x4c5868, 0x5f6d80, 0x748498, 0x8999ac, 0x9faec0],
    { bandH: 4, cellW: 5, seed: 83, dampTopY: 14, dampFactor: 0.78, peakY: 70, peakLift: 1.07, crackChance: 0.09 }
  );
  const darkGranite = makeStrataRockPainter(
    [0x343d4c, 0x424d5e, 0x525f72, 0x627084],
    { bandH: 4, cellW: 5, seed: 97, crackChance: 0.1 }
  );
  const glacialIce = makeIcePainter([0x5c94c4, 0x7eb4dc, 0xa2d2ec, 0xc4e4ee, 0xdcedf0], 131);
  const snowDrift = makeIcePainter([0xc0dae8, 0xd0e4ee, 0xdcecf0, 0xe8f0f0], 163);
  const forgedIron = paint('metal', 0x262c36, { variance: 0.08 });
  const ironEdge = paint('metal', 0x5a6475, { variance: 0.07 });
  const frostCore = makeEmissiveCrystalPainter(0xe8f0f0, 0x4ee0f0, 0x1a78cc, 709);
  const frostGlyph = makeEmissiveCrystalPainter(0xc8f0f0, 0x3ec6e8, 0x1664b8, 727);

  // 1. Snow-Carved Granite Crescent Dais (y = 0..20)
  // Radius 47.2 octagon on X/Z -> even-min (12, 8) / odd-max (99, 95) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 5, cz, 47.2, 0, darkGranite, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  // Lower ceremonial snow-rimmed platform
  fillPolygonSlab(g, cx, 5, 10, cz, 36.5, 0, paleGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });

  // Sculpted crescent amphitheater back-tier (-Z) curving forward toward +Z apron
  fillPolygonSlab(g, cx, 10, 15, cz, 32.5, 0, darkGranite, 'stone', {
    sides: 0,
    arcSkipFn: (ang, r) => ang > 0.62 && ang < Math.PI - 0.62 && r > 17.5,
  });
  fillPolygonSlab(g, cx, 15, 19, cz, 29.5, 18.0, paleGranite, 'stone', {
    sides: 0,
    arcSkipFn: (ang) => ang > 0.36 && ang < Math.PI - 0.36,
  });
  // Snow blanket crowning the crescent upper amphitheater rim
  fillPolygonSlab(g, cx, 19, 20, cz, 28.5, 19.0, snowDrift, 'ice', {
    sides: 0,
    arcSkipFn: (ang) => ang > 0.38 && ang < Math.PI - 0.38,
  });

  // Banked wind-swept snow drifts around outer ledges strictly inside base bounds
  for (let i = 0; i < 40; i += 1) {
    const ang = (i / 40) * Math.PI * 2;
    if (Math.abs(Math.cos(ang)) < 0.25 && Math.sin(ang) > 0) continue; // Keep south stair clean
    const dist = 33.5 + (i % 2) * 2.2;
    if (hash2(i, 9, 41) > 0.32) {
      g.ellipsoid(
        cx + Math.cos(ang) * dist,
        6.0,
        cz + Math.sin(ang) * dist,
        2.9,
        1.8,
        2.7,
        snowDrift,
        'ice'
      );
    }
  }

  // Grand south (+Z) frost-granite ceremonial staircase
  stampCeremonialStair(g, cx, cz, 0, 1, {
    startDist: 39,
    endDist: 17,
    yStart: 2,
    yEnd: 11,
    halfWidth: 9,
    steps: 5,
    slabCol: paleGranite,
    slabMat: 'stone',
    cheekCol: darkGranite,
    cheekMat: 'stone',
    runeCol: frostGlyph,
  });

  // Polar-star glowing frost summoning inlay on the ceremonial apron (y = 10)
  stampSummoningCircleInlay(g, cx, 10, cz, {
    outerR: 28.0,
    innerR: 18.0,
    rayStart: 13.0,
    rayEnd: 29.5,
    metalCol: forgedIron,
    metalBrightCol: ironEdge,
    metalMat: 'iron',
    runeCol: frostGlyph,
    spokes: 8,
    glowRing: true,
    tickDepth: 2,
  });

  // Flanking Ironthorn frost-crystal marker bollards along front apron edges
  for (const s of [-1, 1]) {
    const bx = cx + s * 22.5;
    const bz = cz + 25.5;
    fillPolygonSlab(g, bx, 2, 16, bz, 4.4, 0, darkGranite, 'stone', { sides: 6 });
    fillPolygonSlab(g, bx, 16, 18, bz, 4.8, 0, forgedIron, 'iron', { sides: 6 });
    stampCrystalBipyramid(g, bx, 21.5, bz, 2.8, 7.2, 4.5, 2.8, frostCore, 'emissive_rune', { octagonal: true });
    putEven2x2(g, bx, 11, bz + 3, frostGlyph, 'emissive_rune', 'z', 2);
  }

  // 2. Central Frost-Carved Granite Altar Plinth & Mirror Cradle Base (y = 10..38)
  triBox(g, cx - 14.5, 10, cz - 8.5, cx + 14.5, 20, cz + 8.5, paleGranite, 'stone');
  triBox(g, cx - 15.5, 20, cz - 9.5, cx + 15.5, 22, cz + 9.5, forgedIron, 'iron');
  triBox(g, cx - 12.5, 22, cz - 7.5, cx + 12.5, 34, cz + 7.5, darkGranite, 'stone');
  triBox(g, cx - 14.0, 34, cz - 9.0, cx + 14.0, 37, cz + 9.0, paleGranite, 'stone');
  triBox(g, cx - 14.5, 36, cz - 9.5, cx + 14.5, 38, cz + 9.5, ironEdge, 'iron');

  // Dynamic outer-face frost-mirror rune glyphs carved cleanly into altar front/rear/sides
  carveOuterFaceRuneBand(g, FROST_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 23,
    faces: ['+z', '-z'],
    color: frostCore,
    depth: 2,
    scanHalf: 16,
    onlyReplaceMats: ['stone'],
  });
  carveOuterFaceRuneBand(g, ['#.#', '###', '#.#'], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 24,
    faces: ['+x', '-x'],
    color: frostGlyph,
    depth: 2,
    scanHalf: 20,
    onlyReplaceMats: ['stone'],
  });

  // 3. Twin Sweeping Monumental Glacial Ice-Crystal Wings (y = 16..98)
  for (const s of [-1, 1]) {
    // Granite + forged-iron wing root buttress anchored cleanly onto crescent tier
    fillPolygonSlab(g, cx + s * 22.5, 10, 26, cz - 4.0, 6.2, 0, darkGranite, 'stone', { sides: 6 });
    fillPolygonSlab(g, cx + s * 22.5, 26, 29, cz - 4.0, 6.6, 0, forgedIron, 'iron', { sides: 6 });

    // Primary soaring wing spine with gentle sculptural forward curve for rich 3D side profile
    const primaryWing = [
      [cx + s * 20.5, 24, cz - 4.5],
      [cx + s * 28.5, 42, cz - 6.0],
      [cx + s * 35.5, 62, cz - 4.0],
      [cx + s * 39.5, 80, cz - 0.5],
      [cx + s * 34.5, 95, cz + 2.0],
    ];
    sweepTube6(g, primaryWing, 3.8, 1.65, forgedIron, 'iron', { stepsMul: 2.0 });

    // Broad layered crystalline ice feather pinions fanning inward & curving smoothly in Z
    const feathers = [
      { p0: [cx + s * 24, 34, cz - 5.0], p1: [cx + s * 17, 46, cz - 2.0], r0: 3.1, r1: 1.5, col: glacialIce },
      { p0: [cx + s * 29, 44, cz - 6.0], p1: [cx + s * 39.5, 56, cz - 8.5], r0: 3.4, r1: 1.4, col: glacialIce },
      { p0: [cx + s * 32, 54, cz - 5.0], p1: [cx + s * 42.0, 68, cz - 6.5], r0: 3.6, r1: 1.4, col: snowDrift },
      { p0: [cx + s * 36, 66, cz - 3.5], p1: [cx + s * 42.5, 82, cz - 2.5], r0: 3.5, r1: 1.35, col: glacialIce },
      { p0: [cx + s * 38, 76, cz - 1.5], p1: [cx + s * 39, 93, cz + 1.5], r0: 3.0, r1: 1.35, col: snowDrift },
      { p0: [cx + s * 35, 86, cz + 0.5], p1: [cx + s * 27, 98, cz + 3.0], r0: 2.5, r1: 1.3, col: glacialIce },
      // Inner secondary ice feather arcs cupping the mirror frame
      { p0: [cx + s * 29, 48, cz - 4.0], p1: [cx + s * 21, 62, cz - 1.5], r0: 2.5, r1: 1.35, col: snowDrift },
      { p0: [cx + s * 33, 64, cz - 2.5], p1: [cx + s * 23, 76, cz + 0.0], r0: 2.6, r1: 1.35, col: glacialIce },
    ];
    for (const f of feathers) {
      sweepTube6(g, [f.p0, f.p1], f.r0, f.r1, f.col, 'ice', { stepsMul: 2.0 });
    }

    // Thick crystalline ice backing web filling between wing spine and feathers so silhouette reads monumental!
    for (let y = 36; y <= 84; y += 2) {
      const t = (y - 36) / 48;
      const xIn = cx + s * lerp(22.5, 29.0, Math.sin(t * Math.PI * 0.78));
      const xOut = cx + s * lerp(28.5, 40.5, Math.sin(t * Math.PI * 0.72));
      const zMid = cz - 3.5;
      const xa = Math.round(Math.min(xIn, xOut));
      const xb = Math.round(Math.max(xIn, xOut));
      for (let x = xa; x <= xb; x += 1) {
        const tone = (Math.floor((x + y) / 5) % 2 === 0) ? glacialIce : snowDrift;
        putVox(g, x, y, zMid - 1, tone, 'ice');
        putVox(g, x, y, zMid, tone, 'ice');
        putVox(g, x, y + 1, zMid - 1, tone, 'ice');
        putVox(g, x, y + 1, zMid, tone, 'ice');
      }
    }

    // Forged-iron diagonal cradle strut tying each ice wing straight into the mirror bezel
    sweepTube6(g, [
      [cx + s * 24.5, 40, cz - 2.5],
      [cx + s * 17.5, 52, cz],
    ], 1.85, 1.55, ironEdge, 'iron');
    sweepTube6(g, [
      [cx + s * 27.5, 68, cz - 2.0],
      [cx + s * 19.5, 66, cz],
    ], 1.75, 1.45, forgedIron, 'iron');

    // Crisp rime icicles hanging strictly 6-connected under wing shoulders
    for (const [ix, iy, len] of [[cx + s * 36.5, 56, 6], [cx + s * 40.5, 68, 5]]) {
      for (let dy = 0; dy < len; dy += 1) {
        putVox(g, ix, iy - dy, cz - 4, glacialIce, 'ice');
        if (dy < 3) putVox(g, ix + s, iy - dy, cz - 4, snowDrift, 'ice');
      }
    }
  }

  // 4. Forged-Iron Crescent Mirror Bezel & Radiant Pale-Cyan Frost-Mirror Rune Disc (y = 38..89)
  const mirrorCY = 63.5;
  const mirrorR = 16.5;

  // Rear sculptural forged-iron buttress arch giving the mirror monumental depth from side angles
  for (const s of [-1, 1]) {
    sweepTube6(g, [
      [cx + s * 6.5, 18, cz - 19.0],
      [cx + s * 7.0, 38, cz - 13.0],
      [cx + s * 6.5, 58, cz - 6.0],
      [cx + s * 4.0, 64, cz - 3.0],
    ], 2.25, 1.55, darkGranite, 'stone', { stepsMul: 2.0 });
    sweepTube6(g, [
      [cx + s * 8.5, 36, cz],
      [cx + s * 13.5, 46, cz],
      [cx + s * 18.5, 58, cz],
      [cx + s * 18.0, 72, cz],
    ], 2.25, 1.65, forgedIron, 'iron', { stepsMul: 2.0 });
    g.ellipsoid(cx + s * 18.5, 63.5, cz, 2.5, 2.5, 2.6, ironEdge, 'iron');
  }
  // Subtle front/rear granite ice-crest lip grounding the mirror cradle base
  triBox(g, cx - 3.5, 37, cz - 4.0, cx + 3.5, 48, cz + 4.0, ironEdge, 'iron');

  // Heavy circular forged-iron mirror frame ring
  for (let i = 0; i < 128; i += 1) {
    const ang = (i / 128) * Math.PI * 2;
    const fx = cx + Math.cos(ang) * (mirrorR + 2.0);
    const fy = mirrorCY + Math.sin(ang) * (mirrorR + 2.0);
    g.ellipsoid(fx, fy, cz, 2.1, 2.1, 2.6, i % 16 < 3 ? ironEdge : forgedIron, 'iron');
  }

  // Radiant double-sided pale-cyan Frost-Mirror Rune Disc (4 vox thick in Z for vivid LOD0 & LOD1 survival!)
  stampVerticalMirrorDisc(g, cx, mirrorCY, cz, mirrorR + 0.2, 2.0, (x, y, z, norm, dx, dy) => {
    const ang = Math.atan2(dy, dx);
    // Crisp 6-spoke frost-snowflake radial glyph etched brighter inside the mirror face
    const sixSpoke = Math.abs(Math.sin(ang * 3)) < 0.14 && norm > 0.15 && norm < 0.88;
    const ring1 = Math.abs(norm - 0.72) < 0.09;
    const ring2 = Math.abs(norm - 0.34) < 0.09;
    if (norm < 0.22 || sixSpoke || ring1 || ring2) {
      return frostCore(x, y, z, norm * 0.45);
    }
    return frostGlyph(x, y, z, 0.35 + norm * 0.65);
  }, 'emissive_rune');

  // Subtle carved iron snowflake boss clasps mounted at cardinal mirror rim points
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const fx = cx + Math.cos(ang) * (mirrorR + 2.2);
    const fy = mirrorCY + Math.sin(ang) * (mirrorR + 2.2);
    g.ellipsoid(fx, fy, cz, 2.8, 2.8, 3.0, ironEdge, 'iron');
    putEven2x2(g, fx - 0.5, fy - 0.5, cz - 2.0, frostCore, 'emissive_rune', 'z', 4);
  }

  // 5. Glacial Crown Crest & Northern Star Finial (exact odd maxY = 101!)
  triBox(g, cx - 2.5, 81, cz - 2.5, cx + 2.5, 89, cz + 2.5, forgedIron, 'iron');
  sweepTube6(g, [
    [cx - 8.5, 84, cz],
    [cx, 91, cz],
    [cx + 8.5, 84, cz],
  ], 1.75, 1.75, ironEdge, 'iron');
  // Twin upward ice tiara tines framing central finial
  for (const s of [-1, 1]) {
    sweepTube6(g, [
      [cx + s * 6.0, 84, cz],
      [cx + s * 9.5, 93, cz],
    ], 1.85, 1.25, glacialIce, 'ice');
  }
  // Radiant cyan northern-star crystal jewel tucked into tiara
  stampCrystalBipyramid(g, cx, 93.0, cz, 3.0, 4.5, 3.5, 3.0, frostCore, 'emissive_rune');
  // Crisp iron spire tip solid pair at y = 100..101 (exact odd maxY = 101!)
  triBox(g, cx - 1.5, 96, cz - 1.5, cx + 1.5, 99, cz + 1.5, ironEdge, 'iron');
  triBox(g, cx - 0.5, 98, cz - 0.5, cx + 0.5, 101, cz + 0.5, ironEdge, 'iron');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeAltar(entryId, g, ctx, {
    biomeKey: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    emissiveHex: '#4ee0f0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
