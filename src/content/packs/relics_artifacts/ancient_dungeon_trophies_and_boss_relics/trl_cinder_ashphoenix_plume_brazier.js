/**
 * @file trl_cinder_ashphoenix_plume_brazier.js
 * Trophy Monument 1: Tiered basalt & carved ashlar stepped dais cradling twin
 * swept iron-framed phoenix wings around a towering molten ember feather brazier.
 *
 * Grid: 120 x 124 x 112 @ 0.0625 m = 7.50 m x 7.75 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, iron, emissive_rune
 * Sub-biome: cinder_charred_thicket | Polity: cinder_abyss_cult | Rarity: 4
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeTrophy,
  lerp,
  makeBasaltPainter,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  makeTrophyGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCeremonialRingInlay,
  stampCeremonialStair,
  stampCrystalBipyramid,
  stampFeatherPlume,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trl_cinder_ashphoenix_plume_brazier';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const PHOENIX_RUNE = [
  '#.#',
  '.#.',
  '###',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeTrophyGrid(120, 124, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 59.5;
  const cz = 55.5;

  // Palettes: columnar volcanic basalt, charred dressed ashlar, riveted forged iron, molten ember plumes
  const basaltRock = makeBasaltPainter(
    [0x1b1822, 0x25202e, 0x312a3c, 0x3f364b, 0x4d425a],
    { cellW: 4, seed: 107, dampTopY: 16, dampFactor: 0.78, peakY: 64, peakLift: 1.08, glintHex: 0x6c5878 }
  );
  const scoriaStone = makeStrataRockPainter(
    [0x261c20, 0x34252a, 0x453034, 0x563b3e],
    { bandH: 3, cellW: 4, seed: 151, crackChance: 0.14 }
  );
  const charredAshlar = makeStoneTriPainter('ashlar', 0x403b44, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.09,
    dampTopY: 18,
    dampFactor: 0.80,
    peakY: 62,
    peakLift: 1.08,
  });
  const trimAshlar = makeStoneTriPainter('ashlar', 0x645860, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.08,
  });
  const forgedIron = paint('metal', 0x24252e, { variance: 0.08 });
  const ironEdge = paint('metal', 0x5d6272, { variance: 0.07 });
  const emberCore = makeEmissiveCrystalPainter(0xf0e49c, 0xf07a20, 0xb82410, 419);
  const emberPlume = makeEmissiveCrystalPainter(0xf0c868, 0xec5c18, 0x9c1e0c, 431);

  // 1. Tiered Basalt & Carved Ashlar Stepped Dais (y = 0..22)
  // Radius 45.5 octagon centered at (59.5, 55.5) -> x: 14..105 (even/odd), z: 10..101 (even/odd)
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, basaltRock, 'stone', { sides: 8, rotRad: Math.PI / 8 });

  // Scoria outcrop spikes framing the octagonal corners
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2 + Math.PI / 16;
    if (Math.abs(Math.cos(ang)) > 0.9 || Math.abs(Math.sin(ang)) > 0.9) continue;
    const dist = 38.5 + (i % 2) * 2.5;
    const ox = cx + Math.cos(ang) * dist;
    const oz = cz + Math.sin(ang) * dist;
    const h = 7 + Math.round(hash2(i, 3, 59) * 7);
    sweepTube6(g, [
      [ox, 2, oz],
      [ox - Math.cos(ang) * 2.0, h, oz - Math.sin(ang) * 2.0],
    ], 3.4, 1.3, i % 2 === 0 ? scoriaStone : basaltRock, 'stone');
  }

  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, charredAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 12, cz, 34.5, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 12, 18, cz, 28.5, 0, charredAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 18, 20, cz, 25.5, 0, trimAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });

  // South (+Z) and north (-Z) grand ceremonial staircases
  stampCeremonialStair(g, cx, cz, 0, 1, {
    startDist: 41,
    endDist: 25,
    yStart: 2,
    yEnd: 18,
    halfWidth: 8,
    steps: 6,
    slabCol: trimAshlar,
    slabMat: 'ashlar',
    cheekCol: basaltRock,
    cheekMat: 'stone',
    runeCol: emberPlume,
  });
  stampCeremonialStair(g, cx, cz, 0, -1, {
    startDist: 40,
    endDist: 25,
    yStart: 2,
    yEnd: 18,
    halfWidth: 6,
    steps: 5,
    slabCol: charredAshlar,
    slabMat: 'ashlar',
    cheekCol: basaltRock,
    cheekMat: 'stone',
    runeCol: emberPlume,
  });

  // Inlaid iron-and-ember phoenix ward ring on middle terrace y = 12
  stampCeremonialRingInlay(g, cx, 12, cz, {
    outerR: 32.0,
    innerR: 25.0,
    rayStart: 19.0,
    rayEnd: 33.8,
    metalCol: forgedIron,
    metalBrightCol: ironEdge,
    metalMat: 'iron',
    runeCol: emberPlume,
    spokes: 8,
    glowTicks: 16,
  });

  // Four diagonal iron ember cresset pylons flanking the dais (strictly dry bowls)
  const diagDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [dx, dz] of diagDirs) {
    const bx = cx + dx * 29.0;
    const bz = cz + dz * 29.0;
    fillPolygonSlab(g, bx, 2, 16, bz, 5.0, 0, basaltRock, 'stone', { sides: 6 });
    fillPolygonSlab(g, bx, 16, 18, bz, 5.8, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 18, 20, bz, 6.2, 3.6, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, bx, 18, 20, bz, 3.6, 0, emberPlume, 'emissive_rune', { sides: 0 });
    stampCrystalBipyramid(g, bx, 21.8, bz, 2.8, 6.2, 3.4, 2.8, emberCore, 'emissive_rune');
    for (let k = 0; k < 4; k += 1) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      sweepTube6(g, [
        [bx + Math.cos(ang) * 5.0, 18, bz + Math.sin(ang) * 5.0],
        [bx + Math.cos(ang) * 6.0, 23.0, bz + Math.sin(ang) * 6.0],
      ], 1.2, 0.95, forgedIron, 'iron');
    }
  }

  // 2. Stepped Trophy Pedestal & Riveted-Iron Talon Cradle (y = 20..46)
  for (let y = 20; y <= 40; y += 1) {
    const t = (y - 20) / 20;
    const half = lerp(15.5, 11.5, t);
    const bevel = lerp(4.0, 2.8, t);
    for (let z = 37; z <= 74; z += 1) {
      for (let x = 41; x <= 78; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        const isStrap = dx + dz >= half * 2 - bevel - 2.2;
        const mat = isStrap ? 'iron' : 'ashlar';
        const col = isStrap
          ? (y % 5 === 0 ? ironEdge : forgedIron)
          : charredAshlar;
        putVox(g, x, y, z, col, mat, dz >= dx ? 'xy' : 'zy');
      }
    }
  }
  fillPolygonSlab(g, cx, 22, 24, cz, 16.5, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 38, 41, cz, 14.5, 0, ironEdge, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 41, 45, cz, 17.0, 0, trimAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });

  // Dynamic outer-face blazing phoenix sigil runes on all 4 pedestal faces
  carveOuterFaceRuneBand(g, PHOENIX_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 26,
    faces: ['+z', '-z', '+x', '-x'],
    color: emberCore,
    depth: 2,
    scanHalf: 18,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // Sculpted dry iron brazier basket supported by 4 heavy riveted-iron talon brackets
  fillPolygonSlab(g, cx, 45, 50, cz, 12.8, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  for (let y = 50; y <= 60; y += 1) {
    const t = (y - 50) / 10;
    const rOut = lerp(11.8, 17.6, t);
    const rIn = lerp(8.5, 13.8, t);
    const isBand = y === 50 || y === 55 || y === 59 || y === 60;
    fillPolygonSlab(g, cx, y, y, cz, rOut, rIn, isBand ? ironEdge : forgedIron, 'iron', {
      sides: 8,
      rotRad: Math.PI / 8,
      // Slotted basket ribs between bands so molten ember core shines out on every side
      arcSkipFn: isBand ? null : (ang) => {
        const s = ((ang % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4);
        return s > 0.22 && s < Math.PI / 4 - 0.22;
      },
    });
  }
  // Glowing ember bed packed inside the dry brazier bowl
  fillPolygonSlab(g, cx, 50, 56, cz, 10.6, 0, emberPlume, 'emissive_rune', { sides: 0 });
  fillPolygonSlab(g, cx, 56, 59, cz, 13.2, 0, emberCore, 'emissive_rune', { sides: 0 });
  // Iron talon claw spurs gripping outer brazier rim
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 14.5, 42, cz + Math.sin(ang) * 14.5],
      [cx + Math.cos(ang) * 18.2, 52, cz + Math.sin(ang) * 18.2],
      [cx + Math.cos(ang) * 19.2, 62.5, cz + Math.sin(ang) * 19.2],
    ], 1.85, 1.1, i % 2 === 0 ? ironEdge : forgedIron, 'iron');
  }

  // 3. Twin Swept Iron-Framed Ashphoenix Wings (dramatically spanning x: 14..105 -> exact parity inside base!)
  for (const side of [-1, 1]) {
    // Heavy iron shoulder gusset rooting each wing directly into the dais & brazier waist
    sweepTube6(g, [
      [cx + side * 12.0, 24.0, cz - 1.0],
      [cx + side * 19.5, 36.0, cz - 2.5],
      [cx + side * 26.5, 50.0, cz - 4.0],
    ], 3.8, 2.8, forgedIron, 'iron');
    // Lower iron strut tying wing elbow straight into the brazier bowl collar
    sweepTube6(g, [
      [cx + side * 14.5, 52.0, cz - 2.0],
      [cx + side * 26.5, 50.0, cz - 4.0],
    ], 2.2, 1.9, ironEdge, 'iron');

    // Primary soaring swept wing leading-edge iron spar (arches out to ±41.5, sweeps high to y=96!)
    const mainSpar = [
      [cx + side * 22.0, 44.0, cz - 2.5],
      [cx + side * 31.5, 56.0, cz - 4.5],
      [cx + side * 38.5, 70.0, cz - 6.0],
      [cx + side * 42.5, 84.0, cz - 6.5],
      [cx + side * 38.0, 95.0, cz - 5.5],
      [cx + side * 31.0, 99.0, cz - 4.0],
    ];
    sweepTube6(g, mainSpar, 3.3, 1.65, forgedIron, 'iron', { stepsMul: 2.2 });
    // Bright iron crest ridge lining the outer spar edge
    sweepTube6(g, [
      [cx + side * 32.0, 56.0, cz - 3.5],
      [cx + side * 39.2, 70.0, cz - 4.8],
      [cx + side * 43.2, 84.0, cz - 5.2],
      [cx + side * 38.6, 95.5, cz - 4.2],
    ], 1.5, 1.1, ironEdge, 'iron', { stepsMul: 1.8 });

    // Glowing ember socket medallion embedded at the iron wing wrist boss
    g.ellipsoid(cx + side * 38.5, 70.0, cz - 4.5, 3.0, 3.0, 3.0, ironEdge, 'iron');
    putEven2x2(
      g,
      cx + side * 38.5 - (side > 0 ? 1 : 0),
      70,
      cz - 4.0,
      emberCore,
      'emissive_rune',
      'z',
      2
    );

    // Secondary inner wing arch rib framing the layered feather fan
    const innerRib = [
      [cx + side * 19.0, 38.0, cz - 2.5],
      [cx + side * 26.5, 50.0, cz - 4.2],
      [cx + side * 31.5, 66.0, cz - 5.6],
      [cx + side * 30.5, 80.0, cz - 5.4],
      [cx + side * 26.0, 89.0, cz - 4.2],
    ];
    sweepTube6(g, innerRib, 2.5, 1.5, forgedIron, 'iron');

    // Nine lush overlapping sculpted phoenix wing coverts & primary ember flight feathers (zero skeletal gaps!)
    const feathers = [
      // Lower secondary coverts anchoring the wing web seamlessly into the shoulder
      [[cx + side * 20.5, 42.0, cz - 3.2], [cx + side * 26.5, 40.0, cz - 4.5], [cx + side * 31.5, 33.0, cz - 5.6], 3.8, 3.0, 0.62],
      [[cx + side * 23.0, 48.0, cz - 3.6], [cx + side * 30.5, 46.0, cz - 5.0], [cx + side * 36.5, 39.0, cz - 6.2], 4.0, 3.2, 0.60],
      [[cx + side * 26.0, 56.0, cz - 4.0], [cx + side * 34.0, 53.0, cz - 5.4], [cx + side * 40.0, 47.0, cz - 6.6], 4.2, 3.3, 0.56],
      // Swept primary flight blades fanning broadly outward and back
      [[cx + side * 29.0, 63.0, cz - 4.5], [cx + side * 37.5, 61.0, cz - 5.8], [cx + side * 43.2, 56.0, cz - 7.0], 4.2, 3.3, 0.54],
      [[cx + side * 30.5, 70.0, cz - 4.8], [cx + side * 39.5, 69.0, cz - 6.0], [cx + side * 44.8, 66.0, cz - 7.2], 4.2, 3.2, 0.52],
      [[cx + side * 31.0, 77.0, cz - 5.0], [cx + side * 40.0, 78.0, cz - 6.0], [cx + side * 44.8, 79.0, cz - 6.8], 4.0, 3.1, 0.50],
      // Towering upper pinion plumes curling proudly inward to frame the blazing brazier
      [[cx + side * 29.5, 83.0, cz - 4.8], [cx + side * 38.5, 86.0, cz - 5.6], [cx + side * 42.5, 92.0, cz - 6.0], 3.8, 2.9, 0.48],
      [[cx + side * 28.0, 88.0, cz - 4.4], [cx + side * 35.5, 94.0, cz - 4.8], [cx + side * 35.0, 102.0, cz - 4.4], 3.5, 2.6, 0.45],
      [[cx + side * 26.0, 91.0, cz - 4.0], [cx + side * 29.0, 99.0, cz - 3.8], [cx + side * 23.5, 105.0, cz - 3.0], 3.1, 2.2, 0.42],
    ];
    for (let f = 0; f < feathers.length; f += 1) {
      const [b, m, tp, wb, wm, ts] = feathers[f];
      stampFeatherPlume(
        g,
        b,
        m,
        tp,
        wb,
        wm,
        1.85,
        f % 2 === 0 ? charredAshlar : ironEdge,
        f % 2 === 0 ? 'ashlar' : 'iron',
        f % 2 === 0 ? emberCore : emberPlume,
        'emissive_rune',
        ts
      );
      // Thick iron quill spine bracing every feather firmly across wing web
      sweepTube6(g, [b, m], 1.4, 1.15, forgedIron, 'iron', { stepsMul: 1.5 });
    }
    // Inner charred-ashlar covert plate sealing gaps near the wing shoulder smoothly
    sweepTube6(g, [
      [cx + side * 21.0, 44.0, cz - 3.2],
      [cx + side * 28.0, 58.0, cz - 4.6],
      [cx + side * 31.5, 74.0, cz - 5.2],
      [cx + side * 29.0, 86.0, cz - 4.6],
    ], 3.6, 2.4, charredAshlar, 'ashlar', { stepsMul: 1.8 });
  }

  // Sculpted iron phoenix crest arc curving behind the brazier bowl (replaces flat protruding loop!)
  for (const side of [-1, 1]) {
    sweepTube6(g, [
      [cx + side * 20.5, 58.0, cz - 5.0],
      [cx + side * 19.0, 74.0, cz - 7.5],
      [cx + side * 12.0, 88.0, cz - 8.5],
      [cx, 94.0, cz - 8.8],
    ], 2.1, 1.6, ironEdge, 'iron', { stepsMul: 1.9 });
    // Glowing crest rib tucked right along upper phoenix collar arc
    sweepTube6(g, [
      [cx + side * 18.0, 72.0, cz - 6.8],
      [cx + side * 11.5, 85.0, cz - 7.8],
      [cx, 91.0, cz - 8.0],
    ], 1.35, 1.15, emberPlume, 'emissive_rune', { stepsMul: 1.8 });
    // Solid iron collar tie bridging rear wing ribs into brazier rim
    sweepTube6(g, [
      [cx + side * 20.5, 58.0, cz - 5.0],
      [cx + side * 14.2, 57.0, cz - 4.5],
    ], 1.75, 1.5, forgedIron, 'iron');
  }

  // 4. Towering Molten Ember Feather Brazier Flame (y = 58..111 exact odd maxY!)
  // Faceted glowing incandescent phoenix heart bipyramid rising from the coal bed
  stampCrystalBipyramid(g, cx, 75.5, cz, 8.2, 20.5, 17.5, 8.2, emberCore, 'emissive_rune', { octagonal: true });

  // Tilted luminous flame-halo ring encircling the brazier plumes (anchored by 4 radial ember spokes)
  drawTiltedRing(g, cx, 75.5, cz, 14.2, 1.45, 0.36, 0.42, -0.24, emberPlume, 'emissive_rune', {
    segs: 96,
    bandStep: 10,
    bandCol: emberCore,
  });
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const rx = Math.cos(ang) * 14.2;
    const rz = Math.sin(ang) * 14.2;
    const y1 = -rz * Math.sin(0.36);
    const z1 = rz * Math.cos(0.36);
    const x2 = rx * Math.cos(-0.24) - y1 * Math.sin(-0.24);
    const y2 = rx * Math.sin(-0.24) + y1 * Math.cos(-0.24);
    const x3 = x2 * Math.cos(0.42) + z1 * Math.sin(0.42);
    const z3 = -x2 * Math.sin(0.42) + z1 * Math.cos(0.42);
    sweepTube6(g, [[cx, 75.5, cz], [cx + x3, 75.5 + y2, cz + z3]], 1.4, 1.2, emberCore, 'emissive_rune');
  }

  // Eight curving molten feather tongues erupting from brazier bowl & curling around the apex
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const tall = i % 2 === 0;
    const r0 = 7.4;
    const rMid = tall ? 11.4 : 9.8;
    const rTip = tall ? 6.8 : 8.2;
    const yTip = tall ? 98.5 : 88.0;
    sweepTube6(g, [
      [cx + Math.cos(ang) * r0, 56.5, cz + Math.sin(ang) * r0],
      [cx + Math.cos(ang) * rMid, 72.0, cz + Math.sin(ang) * rMid],
      [cx + Math.cos(ang + 0.14) * rTip, yTip, cz + Math.sin(ang + 0.14) * rTip],
    ], 2.55, 1.2, tall ? emberCore : emberPlume, 'emissive_rune', { stepsMul: 2.0 });
    sweepTube6(g, [[cx, 58.0, cz], [cx + Math.cos(ang) * r0, 56.5, cz + Math.sin(ang) * r0]], 2.0, 1.8, emberCore, 'emissive_rune');
  }

  // Central soaring phoenix crown feather apex locked solidly at y = 110..111 (odd maxY = 111!)
  sweepTube6(g, [
    [cx, 88.0, cz],
    [cx, 100.0, cz],
    [cx, 110.5, cz],
  ], 3.4, 1.15, emberCore, 'emissive_rune', { stepsMul: 2.0 });
  triBox(g, cx - 1.0, 105, cz - 1.0, cx + 1.0, 111, cz + 1.0, emberCore, 'emissive_rune');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeTrophy(entryId, g, ctx, {
    subBiome: 'cinder_charred_thicket',
    polity: 'cinder_abyss_cult',
    emissiveHex: '#f06e1e',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
