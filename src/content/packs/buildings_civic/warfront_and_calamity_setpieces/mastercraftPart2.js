/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 06 (Carbon-04): Part 2 V3 Mastercraft resculpts for
 * pack_c8_warfront_and_calamity_setpieces (12 setpieces -> 24/24 full-pack V3 closure):
 *   - 8 Calamity Warning Steles, Warding Braziers & Postwar Mutual-Aid Micro-Scenes (0.0075m)
 *   - 1 Amethyst Calamity Erosion Landform Cluster (0.035m)
 *   - 3 Heavy Siege Engineering & Defense Supply Vehicles/Mechanisms (0.032m, incl. 5-bone wagon)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero banned external IP terms, and zero module-top-level grid/geometry allocations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_09_defense_supply_wagon.js';

const PROP_VS = 0.0075;
const LANDFORM_VS = 0.035;
const MECH_VS = 0.032;

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

// Coherent 17-step directional material painters
const basaltStone = paint('ashlar', 0x3f3d46);
const diabaseStone = paint('ashlar', 0x4b565e);
const graniteAshlar = paint('ashlar', 0x7c766c);
const warmLimestone = paint('ashlar', 0xb3a792);
const paleMarble = paint('ashlar', 0xdcd6c8);
const shaleBedrock = paint('ashlar', 0x45444d);
const blueStone = paint('ashlar', 0x5c6975);

const darkFlagstone = paint('tile', 0x524f56);
const warmFlagstone = paint('tile', 0x9b907d);
const marbleFlagstone = paint('tile', 0xcfc8b8);

const darkOak = paint('timber', 0x553521);
const weatheredElm = paint('timber', 0x6f4a2e);
const warmFir = paint('timber', 0x8d5c38);
const pinePlank = paint('timber', 0xb07c4b);
const pitchCypress = paint('timber', 0x463022);
const bambooWood = paint('timber', 0x9e9258);
const cutEndgrain = paint('endgrain', 0xc58a50);
const signGreen = paint('plaster', 0x2f6b55);
const warningYellow = paint('plaster', 0xdfb128);
const chalkWhite = paint('plaster', 0xe8e4da);

const burlapSack = paint('thatch', 0xb89e71);
const hempCoil = paint('thatch', 0x9e8153);
const wheatBundle = paint('thatch', 0xd9ab45);

const forgedIron = paint('metal', 0x353b46);
const brightSteel = paint('metal', 0x6c7a8c);
const agedBronze = paint('metal', 0x99753a);
const chasedBrass = paint('metal', 0xd79f3c);
const redCopper = paint('metal', 0xb85e35);
const veinSilver = paint('metal', 0x8ab8cc);

const dampLinen = paint('silk', 0xe6e2d6);
const oliveTarp = paint('silk', 0x4f6649);
const slateTarp = paint('silk', 0x43576b);
const crimsonRibbon = paint('silk', 0xa22c2a);
const leatherSling = paint('fur', 0x6a4128);

const deepAmethyst = paint('glaze', 0x4c2278);
const royalAmethyst = paint('glaze', 0x7638b8);
const paleLavender = paint('glaze', 0xb98ae8);
const riftViolet = paint('glaze', 0x672d91);
const waterGlaze = paint('glaze', 0x3e84a8);
const coarseSalt = paint('glaze', 0xebe8df);

function finishV3(id, g, ctx, extra = {}) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

// ============================================================================
// Group A (1/8): c8_war_calamity_rift_stele (灾潮裂隙碑)
// ============================================================================
function buildCalamityRiftStele(id, ctx) {
  const g = grid(108, 150, 88, PROP_VS);

  // Two-tier dark basalt observation plinth & carved corner bollards
  g.box(12, 0, 10, 96, 9, 78, darkFlagstone);
  g.box(18, 9, 16, 90, 18, 72, basaltStone);
  g.box(24, 18, 22, 84, 24, 66, diabaseStone);
  for (const bx of [15, 91]) {
    for (const bz of [13, 73]) {
      g.box(bx - 3, 9, bz - 3, bx + 3, 21, bz + 3, basaltStone);
      g.box(bx - 2, 21, bz - 2, bx + 2, 24, bz + 2, agedBronze, MAT_METAL);
    }
  }

  // Front scholar's rubbing slate, weight stone & charcoal tray on front step
  g.box(34, 18, 67, 68, 21, 76, warmLimestone);
  g.box(37, 21, 69, 61, 22, 74, dampLinen);
  g.box(63, 21, 69, 66, 23, 73, agedBronze, MAT_METAL);
  strand(g, [[40, 22, 71], [54, 22, 72]], basaltStone, 0);

  // Split ancient basalt stele with jagged diagonal rift & staggered halves
  for (let y = 24; y <= 136; y++) {
    const taper = Math.floor((y - 24) / 22);
    const xL = 29 + taper;
    const xR = 79 - taper;
    const riftCenter = 53 + Math.round(Math.sin(y * 0.11) * 4) + Math.floor((y - 24) * 0.06);
    const gap = y < 44 ? 1 : y < 96 ? 2 : 3;

    // Left monolith half (taller jagged crest)
    if (y <= 136) {
      const topCutL = y > 124 ? (y - 124) * 1.4 : 0;
      const maxXL = Math.min(xR, riftCenter - gap - Math.round(topCutL * 0.4));
      if (maxXL >= xL) {
        g.box(xL, y, 34, maxXL, y, 54, basaltStone);
      }
    }
    // Right monolith half (stepped broken fracture)
    if (y <= 126) {
      const minXR = Math.max(xL, riftCenter + gap);
      if (xR >= minXR) {
        g.box(minXR, y, 35, xR, y, 53, diabaseStone);
      }
    }

    // Glowing calamity crystal vein bridging the internal fracture so both halves bond solidly
    g.box(riftCenter - gap, y, 38, riftCenter + gap, y, 50, riftViolet);
    if (y % 4 === 0 && y > 30 && y < 122) {
      g.box(riftCenter - 1, y, 36, riftCenter + 1, y, 52, 0xc855ff, MAT_GLOW);
    }

    // Incised tide-chronicle graduation notches along front & rear faces
    if (y >= 34 && y <= 118 && y % 7 === 0) {
      g.box(xL + 3, y, 55, Math.min(riftCenter - gap - 2, xL + 14), y + 1, 55, veinSilver, MAT_METAL);
      g.box(Math.max(riftCenter + gap + 2, xR - 14), y, 54, xR - 3, y + 1, 54, chasedBrass, MAT_METAL);
      g.box(xL + 3, y, 33, xL + 11, y + 1, 33, agedBronze, MAT_METAL);
    }
  }

  // Twin heavy riveted bronze clamping bands bolted across the split stele
  for (const by of [48, 86]) {
    g.box(28, by, 32, 78, by + 5, 56, agedBronze, MAT_METAL);
    for (const rx of [33, 44, 63, 73]) {
      g.box(rx, by + 1, 31, rx + 2, by + 4, 57, chasedBrass, MAT_METAL);
    }
  }

  // Side forged-iron bracket arm suspending resonating crimson alarm orb & bronze wind-bell
  g.box(74, 102, 42, 95, 106, 46, forgedIron, MAT_METAL);
  strand(g, [[76, 90, 44], [91, 103, 44]], forgedIron, 1, MAT_METAL);
  strand(g, [[92, 102, 44], [92, 86, 44]], forgedIron, 1, MAT_METAL);
  g.ellipsoid(92, 82, 44, 5, 6, 5, 0xff3b5c, MAT_GLOW);
  lathe(g, 92, 44, [[68, 6], [73, 5], [77, 3]], agedBronze, MAT_METAL);
  g.box(91, 64, 43, 93, 68, 45, chasedBrass, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (2/8): c8_war_warding_seal_pillar (镇魔封印柱)
// ============================================================================
function buildWardingSealPillar(id, ctx) {
  const g = grid(98, 150, 98, PROP_VS);
  const cx = 49;
  const cz = 49;

  // Octagonal carved sealing-array stone disc base with inlaid veinsilver channels
  lathe(g, cx, cz, [[0, 41], [7, 40], [13, 34], [19, 28]], darkFlagstone);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * 27;
      const pz = cz + sz * 27;
      g.box(px - 5, 0, pz - 5, px + 5, 16, pz + 5, diabaseStone);
      g.box(px - 3, 16, pz - 3, px + 3, 21, pz + 3, forgedIron, MAT_METAL);
    }
  }
  // Cardinal veinsilver sealing lines across plinth
  g.box(cx - 2, 13, 14, cx + 2, 15, 84, veinSilver, MAT_METAL);
  g.box(14, 13, cz - 2, 84, 15, cz + 2, veinSilver, MAT_METAL);

  // Square diabase warding pillar shaft with chamfered arrises & stepped moldings
  g.box(cx - 19, 19, cz - 19, cx + 19, 28, cz + 19, basaltStone);
  for (let y = 28; y <= 114; y++) {
    g.box(cx - 15, y, cz - 13, cx + 15, y, cz + 13, diabaseStone);
    g.box(cx - 13, y, cz - 15, cx + 13, y, cz + 15, diabaseStone);
    if (y % 18 === 0) {
      g.box(cx - 16, y, cz - 16, cx + 16, y + 2, cz + 16, basaltStone);
    }
  }

  // Four cardinal veinsilver & brass ward plaques mounted on the shaft
  for (const py of [44, 78]) {
    g.box(cx - 8, py, cz + 15, cx + 8, py + 20, cz + 17, chasedBrass, MAT_METAL);
    g.box(cx - 5, py + 3, cz + 17, cx + 5, py + 17, cz + 18, veinSilver, MAT_METAL);
    g.box(cx - 1, py + 5, cz + 18, cx + 1, py + 15, cz + 19, 0x5ee7ff, MAT_GLOW);

    g.box(cx - 8, py, cz - 17, cx + 8, py + 20, cz - 15, chasedBrass, MAT_METAL);
    g.box(cx - 5, py + 3, cz - 18, cx + 5, py + 17, cz - 17, veinSilver, MAT_METAL);

    g.box(cx + 15, py + 2, cz - 7, cx + 17, py + 18, cz + 7, agedBronze, MAT_METAL);
    g.box(cx + 17, py + 5, cz - 4, cx + 18, py + 15, cz + 4, veinSilver, MAT_METAL);

    g.box(cx - 17, py + 2, cz - 7, cx - 15, py + 18, cz + 7, agedBronze, MAT_METAL);
    g.box(cx - 18, py + 5, cz - 4, cx - 17, py + 15, cz + 4, veinSilver, MAT_METAL);
  }

  // Crossed heavy forged-iron chains spiralling from corner shackles up the pillar
  const corners = [
    [cx - 27, cz - 27, cx - 16, cz - 16],
    [cx + 27, cz - 27, cx + 16, cz - 16],
    [cx - 27, cz + 27, cx - 16, cz + 16],
    [cx + 27, cz + 27, cx + 16, cz + 16],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    strand(g, [[x0, 20, z0], [x1, 38, z1]], forgedIron, 1, MAT_METAL);
  }
  for (let step = 0; step < 36; step++) {
    const a0 = (step / 36) * Math.PI * 3.0;
    const a1 = ((step + 1) / 36) * Math.PI * 3.0;
    const y0 = 36 + Math.round((step / 36) * 74);
    const y1 = 36 + Math.round(((step + 1) / 36) * 74);
    const r = 17;
    strand(
      g,
      [
        [cx + Math.round(r * Math.cos(a0)), y0, cz + Math.round(r * Math.sin(a0))],
        [cx + Math.round(r * Math.cos(a1)), y1, cz + Math.round(r * Math.sin(a1))],
      ],
      forgedIron,
      1,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx + Math.round(r * Math.cos(a0 + Math.PI)), y0, cz + Math.round(r * Math.sin(a0 + Math.PI))],
        [cx + Math.round(r * Math.cos(a1 + Math.PI)), y1, cz + Math.round(r * Math.sin(a1 + Math.PI))],
      ],
      forgedIron,
      1,
      MAT_METAL
    );
  }

  // Crown lantern capital with azure veinsilver warding flame & pagoda finial
  g.box(cx - 20, 114, cz - 20, cx + 20, 120, cz + 20, basaltStone);
  for (const sx of [-13, 11]) {
    for (const sz of [-13, 11]) {
      g.box(cx + sx, 120, cz + sz, cx + sx + 2, 134, cz + sz + 2, forgedIron, MAT_METAL);
    }
  }
  lathe(g, cx, cz, [[121, 9], [127, 11], [133, 8]], 0x5fe2ff, MAT_GLOW);
  g.box(cx - 22, 134, cz - 22, cx + 22, 138, cz + 22, diabaseStone);
  g.box(cx - 15, 138, cz - 15, cx + 15, 142, cz + 15, agedBronze, MAT_METAL);
  lathe(g, cx, cz, [[142, 6], [146, 3], [149, 1]], veinSilver, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (3/8): c8_war_purifying_brazier_array (净界火盆阵)
// ============================================================================
function stampTripodBrazier(g, cx, cz, baseY, height, bowlR, legMat, rimMat, legRad = 1) {
  const bowlY = baseY + height;
  for (let k = 0; k < 3; k++) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const fx = cx + Math.round((bowlR + 3) * Math.cos(ang));
    const fz = cz + Math.round((bowlR + 3) * Math.sin(ang));
    const mx = cx + Math.round((bowlR - 2) * Math.cos(ang));
    const mz = cz + Math.round((bowlR - 2) * Math.sin(ang));
    const tx = cx + Math.round((bowlR * 0.62) * Math.cos(ang));
    const tz = cz + Math.round((bowlR * 0.62) * Math.sin(ang));
    g.box(fx - 2, baseY, fz - 2, fx + 2, baseY + 3, fz + 2, rimMat, MAT_METAL);
    strand(
      g,
      [
        [fx, baseY + 2, fz],
        [mx, baseY + Math.round(height * 0.52), mz],
        [tx, bowlY + 2, tz],
      ],
      legMat,
      legRad,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx, baseY + Math.round(height * 0.44), cz],
        [mx, baseY + Math.round(height * 0.48), mz],
      ],
      rimMat,
      1,
      MAT_METAL
    );
  }
  lathe(g, cx, cz, [[baseY, 3], [baseY + Math.round(height * 0.45), 2.5], [bowlY, 4]], legMat, MAT_METAL);
  lathe(
    g,
    cx,
    cz,
    [
      [bowlY, Math.round(bowlR * 0.5)],
      [bowlY + 5, Math.round(bowlR * 0.84)],
      [bowlY + 10, bowlR],
      [bowlY + 13, bowlR + 1.5],
    ],
    legMat,
    MAT_METAL
  );
  lathe(g, cx, cz, [[bowlY + 12, bowlR + 2], [bowlY + 14, bowlR + 2]], rimMat, MAT_METAL);

  lathe(g, cx, cz, [[bowlY + 11, Math.max(4, bowlR - 2)], [bowlY + 15, Math.max(3, bowlR - 3)]], coarseSalt);
  strand(g, [[cx - bowlR + 4, bowlY + 15, cz - 2], [cx + bowlR - 4, bowlY + 18, cz + 3]], darkOak, 1);
  strand(g, [[cx - 2, bowlY + 15, cz + bowlR - 4], [cx + 3, bowlY + 18, cz - bowlR + 4]], warmFir, 1);

  const flameTop = bowlY + 15 + Math.round(bowlR * 1.35);
  lathe(
    g,
    cx,
    cz,
    [
      [bowlY + 15, Math.max(3, Math.round(bowlR * 0.58))],
      [bowlY + 22, Math.max(2, Math.round(bowlR * 0.42))],
      [flameTop - 4, 2],
      [flameTop, 1],
    ],
    0xffb838,
    MAT_GLOW
  );
  for (let f = 0; f < 3; f++) {
    const a = f * 2.09 + 0.4;
    const ox = Math.round(bowlR * 0.34 * Math.cos(a));
    const oz = Math.round(bowlR * 0.34 * Math.sin(a));
    strand(
      g,
      [
        [cx + ox, bowlY + 15, cz + oz],
        [cx + ox, bowlY + 22, cz + oz],
        [cx + Math.round(ox * 0.4), flameTop - 2, cz + Math.round(oz * 0.4)],
      ],
      0xfff0a8,
      1,
      MAT_GLOW
    );
  }
}

function buildPurifyingBrazierArray(id, ctx) {
  const g = grid(118, 110, 108, PROP_VS);

  // Two-tier stepped stone ritual dais with clean ashlar terraces uniting all 3 braziers
  for (let step = 0; step < 5; step++) {
    const z0 = 12 + step * 17;
    const z1 = Math.min(96, z0 + 17);
    const hw = 28 + step * 5;
    g.box(59 - hw, 0, z0, 59 + hw, 6, z1, basaltStone);
    g.box(59 - hw + 5, 6, z0 + 2, 59 + hw - 5, 11, z1 - 2, warmLimestone);
  }
  g.box(41, 11, 16, 77, 17, 48, graniteAshlar);
  strand(g, [[59, 11, 32], [32, 11, 74], [86, 11, 74], [59, 11, 32]], chasedBrass, 1, MAT_METAL);

  // Main rear-center tall beast-footed bronze purifying brazier
  stampTripodBrazier(g, 59, 32, 17, 32, 14, agedBronze, chasedBrass, 2);

  // Twin flanking medium cast-iron & bronze braziers on front-left and front-right corners
  stampTripodBrazier(g, 32, 74, 11, 23, 11, forgedIron, agedBronze, 1);
  stampTripodBrazier(g, 86, 74, 11, 23, 11, forgedIron, agedBronze, 1);

  // Front offering basket heaped with coarse white salt, camphor billets & wooden scoop
  lathe(g, 59, 80, [[11, 8], [16, 9.5], [21, 10]], burlapSack);
  lathe(g, 59, 80, [[20, 8], [24, 6], [26, 3]], coarseSalt);
  strand(g, [[56, 24, 80], [67, 30, 84]], pinePlank, 1);
  g.box(43, 11, 81, 50, 16, 90, warmFir);
  g.box(44, 16, 82, 49, 18, 89, wheatBundle);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (4/8): c8_war_leyline_stabilizer_anchor (地脉稳压锚, LOD0 <= 24,000v, LOD1 <= 8,500v, <= 2 DC)
// ============================================================================
function makeBlockTonePainter(baseHex, shades, bx, by, bz, isDistant) {
  if (isDistant) return baseHex;
  return (x, y, z) => {
    const qx = Math.floor(x / bx);
    const qy = Math.floor(y / by);
    const qz = Math.floor(z / bz);
    const h = (((qx * 7 + qy * 13 + qz * 19) % shades.length) + shades.length) % shades.length;
    return shades[h];
  };
}

function buildLeylineStabilizerAnchor(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(116, 146, 116, PROP_VS);
  const cx = 58;
  const cz = 58;

  const shaleBlock = makeBlockTonePainter(0x45444d, [0x383740, 0x414049, 0x4a4953, 0x53525d, 0x5c5b67], 14, 8, 14, isDistant);
  const diabaseBlock = makeBlockTonePainter(0x4b565e, [0x3e484f, 0x465159, 0x4f5b63, 0x59666f, 0x62707a], 12, 8, 12, isDistant);
  const ironBlock = makeBlockTonePainter(0x353b46, [0x2a2f38, 0x323843, 0x3b424e, 0x454d5b, 0x505968], 12, 14, 12, isDistant);
  const steelBlock = makeBlockTonePainter(0x6c7a8c, [0x5c6979, 0x677586, 0x738294, 0x7f8fa3], 10, 10, 10, isDistant);
  const brassBlock = makeBlockTonePainter(0xd79f3c, [0xb88329, 0xc89132, 0xd79f3c, 0xe4ae4c, 0xf0be5f], 12, 10, 12, isDistant);
  const bronzeBlock = makeBlockTonePainter(0x99753a, [0x80602c, 0x8d6b33, 0x9b773b, 0xa98344], 12, 12, 12, isDistant);
  const copperBlock = makeBlockTonePainter(0xb85e35, [0x9a4b27, 0xa9542e, 0xb85e35, 0xc86b40, 0xd6794d], 10, 8, 10, isDistant);

  // Even-aligned grounded shale bedrock pad (y = 0..7, exact minY = 0) & heavy iron/brass baseplate (2 DC total)
  g.box(14, 0, 14, 101, 7, 101, shaleBlock);
  g.box(24, 8, 24, 91, 15, 91, ironBlock);
  g.box(28, 16, 28, 87, 19, 87, brassBlock);

  // Four corner carved diabase counterweight blocks, glowing leyline slots & steel ground talons
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 30;
      const bz = cz + sz * 30;
      g.box(bx - 8, 8, bz - 8, bx + 7, 23, bz + 7, diabaseBlock);
      if (!isDistant) {
        g.box(bx - 6, 24, bz - 1, bx + 5, 24, bz, 0x4ee8ff, MAT_GLOW);
        // Steel ground-claw talon gripping into bedrock + brass grounding bolt
        g.box(bx + sx * 8 - 2, 12, bz + sz * 8 - 2, bx + sx * 13 + 1, 19, bz + sz * 13 + 1, ironBlock);
        g.box(bx + sx * 12 - 2, 4, bz + sz * 12 - 2, bx + sx * 16 + 1, 13, bz + sz * 16 + 1, steelBlock);
        g.box(bx - 3, 24, bz - 3, bx + 2, 29, bz + 2, brassBlock);
      }
    }
  }

  // Artisan's forged steel wrench engaged onto front-right grounding bolt
  if (!isDistant) {
    g.box(88, 26, 84, 103, 29, 87, steelBlock);
    g.box(100, 26, 76, 103, 29, 85, steelBlock);
  }

  // Stepped forged-iron base collar & faceted anchor shaft (y = 20..85)
  g.box(cx - 16, 20, cz - 16, cx + 15, 27, cz + 15, ironBlock);
  g.box(cx - 12, 28, cz - 12, cx + 11, 35, cz + 11, ironBlock);
  g.box(cx - 10, 36, cz - 8, cx + 9, 85, cz + 7, ironBlock);
  g.box(cx - 8, 36, cz - 10, cx + 7, 85, cz + 9, ironBlock);

  // Red-copper energy-conducting induction bands & cyan leyline core slit
  const bandYs = isDistant ? [44, 68] : [40, 52, 64, 76];
  for (const cy of bandYs) {
    g.box(cx - 12, cy, cz - 10, cx + 11, cy + 3, cz + 9, copperBlock);
  }
  g.box(cx - 2, 36, cz - 11, cx + 1, 85, cz + 10, 0x38d9ff, MAT_GLOW);

  // Three-stepped brass & bronze stabilizer buttress fins bracing shaft to baseplate
  for (let step = 0; step < 3; step++) {
    const y0 = 20 + step * 18;
    const y1 = y0 + 17;
    const reach = 26 - step * 6;
    g.box(cx - reach, y0, cz - 2, cx - 10, y1, cz + 1, brassBlock);
    g.box(cx + 10, y0, cz - 2, cx + reach - 1, y1, cz + 1, brassBlock);
    if (!isDistant) {
      g.box(cx - 2, y0, cz - reach, cx + 1, y1, cz - 10, bronzeBlock);
    }
  }

  // Front seismic pressure-stabilizer gauge housing, white dial & crimson indicator bar
  if (!isDistant) {
    g.box(cx - 8, 58, cz + 10, cx + 7, 73, cz + 15, brassBlock);
    g.box(cx - 5, 61, cz + 16, cx + 4, 70, cz + 16, 0xe8e4da);
    g.box(cx - 1, 65, cz + 17, cx + 3, 67, cz + 17, 0xa82a28);
  }

  // Caged deep-cyan leyline crystal prism core (y = 86..123) & stepped brass crown cap (y = 124..144)
  g.box(cx - 14, 86, cz - 14, cx + 13, 89, cz + 13, brassBlock);
  g.box(cx - 8, 90, cz - 8, cx + 7, 123, cz + 7, 0x45e6ff, MAT_GLOW);
  if (!isDistant) {
    g.box(cx - 10, 96, cz - 6, cx + 9, 117, cz + 5, 0x7ef2ff, MAT_GLOW);
  }

  for (const sx of [-12, 10]) {
    for (const sz of [-12, 10]) {
      g.box(cx + sx, 90, cz + sz, cx + sx + 1, 123, cz + sz + 1, ironBlock);
    }
  }
  g.box(cx - 14, 124, cz - 14, cx + 13, 129, cz + 13, brassBlock);
  g.box(cx - 10, 130, cz - 10, cx + 9, 135, cz + 9, bronzeBlock);
  g.box(cx - 6, 136, cz - 6, cx + 5, 141, cz + 5, brassBlock);
  g.box(cx - 2, 142, cz - 2, cx + 1, 144, cz + 1, steelBlock);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (5/8): c8_war_ash_quarantine_barrier (灰烬隔离栏)
// ============================================================================
function buildAshQuarantineBarrier(id, ctx) {
  const g = grid(150, 112, 86, PROP_VS);

  // Grounded stone & timber kerb threshold uniting barrier posts, sandbag wall & ewer stand
  g.box(6, 0, 22, 144, 6, 66, darkFlagstone);

  // Left-flank stacked lime-dusted burlap sandbag wall
  for (let row = 0; row < 4; row++) {
    const y0 = 6 + row * 9;
    const xShift = (row % 2) * 4;
    for (let b = 0; b < 2; b++) {
      const bx = 10 + b * 18 + xShift;
      g.box(bx, y0, 28, bx + 16, y0 + 8, 58, row === 3 ? chalkWhite : burlapSack);
      g.box(bx + 2, y0 + 8, 31, bx + 14, y0 + 9, 55, chalkWhite);
    }
  }

  // Three sturdy iron-shod oak barrier posts & diagonal trestle feet
  for (const px of [38, 88, 134]) {
    g.box(px - 4, 6, 26, px + 4, 12, 62, darkOak);
    g.box(px - 3, 6, 40, px + 3, 92, 48, darkOak);
    g.box(px - 4, 18, 39, px + 4, 23, 49, forgedIron, MAT_METAL);
    g.box(px - 4, 78, 39, px + 4, 83, 49, forgedIron, MAT_METAL);
    strand(g, [[px, 11, 28], [px, 34, 41]], weatheredElm, 1);
    strand(g, [[px, 11, 60], [px, 34, 47]], weatheredElm, 1);
  }

  // Lower & upper quarantine rails painted in alternating yellow & black warning stripes
  for (let x = 34; x <= 138; x++) {
    const stripeCol = Math.floor(x / 7) % 2 === 0 ? warningYellow : basaltStone;
    g.box(x, 82, 41, x, 91, 47, stripeCol);
    g.box(x, 34, 42, x, 40, 46, warmFir);
  }

  // Two hung damp medicated white-linen dust curtains (solidly attached to y=82 top rail & y=38 mid rail)
  drape(
    g,
    38,
    42,
    (u, v) => [
      44 + u,
      82 - v,
      47 + Math.round(Math.sin(u * 0.35) * 1.6 + Math.sin(v * 0.2) * 1.2),
    ],
    dampLinen
  );
  drape(
    g,
    34,
    38,
    (u, v) => [
      94 + u,
      82 - v,
      47 + Math.round(Math.cos(u * 0.38) * 1.6 + Math.sin(v * 0.22) * 1.2),
    ],
    dampLinen
  );

  // Detour warning wooden placard & transit-tally box mounted on middle post
  g.box(79, 54, 48, 97, 74, 53, pinePlank);
  relief(g, 80, 55, 53, 15, 17, warningYellow);
  g.box(82, 42, 48, 94, 52, 56, darkOak);
  g.box(84, 52, 50, 92, 54, 54, chasedBrass, MAT_METAL);

  // Right-flank timber wash-stand with red-copper hand-washing water ewer & basin
  g.box(116, 6, 52, 138, 24, 65, warmFir);
  lathe(g, 127, 58, [[24, 5], [30, 8], [38, 6], [43, 4], [46, 5]], redCopper, MAT_METAL);
  g.box(123, 45, 55, 131, 46, 61, waterGlaze);
  strand(g, [[133, 30, 58], [137, 36, 58], [132, 43, 58]], chasedBrass, 1, MAT_METAL);

  // Twin warm-amber quarantine storm lanterns atop end posts
  for (const lx of [38, 134]) {
    g.box(lx - 4, 92, 40, lx + 4, 95, 48, forgedIron, MAT_METAL);
    g.box(lx - 3, 95, 41, lx + 3, 104, 47, 0xffbe42, MAT_GLOW);
    g.box(lx - 5, 104, 39, lx + 5, 107, 49, chasedBrass, MAT_METAL);
    g.box(lx - 2, 107, 42, lx + 2, 110, 46, forgedIron, MAT_METAL);
  }

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (6/8): c8_war_fallen_heroes_memorial (英烈纪念碑)
// ============================================================================
function buildFallenHeroesMemorial(id, ctx) {
  const g = grid(118, 150, 114, PROP_VS);
  const cx = 59;
  const cz = 54;

  // Quiet 3-tier warm-white granite & marble memorial dais with white pebble border
  g.box(12, 0, 12, 106, 7, 102, warmFlagstone);
  g.box(16, 7, 16, 102, 9, 98, chalkWhite);
  g.box(20, 7, 20, 98, 15, 92, marbleFlagstone);
  g.box(28, 15, 26, 90, 23, 82, paleMarble);

  // Corner carved stone low bollards around the memorial platform
  for (const bx of [23, 95]) {
    for (const bz of [23, 89]) {
      g.box(bx - 3, 15, bz - 3, bx + 3, 27, bz + 3, warmLimestone);
      g.box(bx - 2, 27, bz - 2, bx + 2, 30, bz + 2, paleMarble);
    }
  }

  // Tapered pale-marble obelisk memorial stele
  g.box(cx - 21, 23, cz - 15, cx + 21, 33, cz + 15, warmLimestone);
  for (let y = 33; y <= 132; y++) {
    const t = (y - 33) / 99;
    const hw = Math.round(17 - t * 6);
    const hd = Math.round(11 - t * 4);
    g.box(cx - hw, y, cz - hd, cx + hw, y, cz + hd, paleMarble);
    if (y === 64 || y === 108) {
      g.box(cx - hw - 1, y, cz - hd - 1, cx + hw + 1, y + 2, cz + hd + 1, warmLimestone);
    }
  }
  // Pyramidal obelisk apex & bronze olive finial
  for (let dy = 0; dy <= 13; dy++) {
    const r = Math.max(1, 11 - Math.floor(dy * 0.8));
    const rz = Math.max(1, 7 - Math.floor(dy * 0.5));
    g.box(cx - r, 133 + dy, cz - rz, cx + r, 133 + dy, cz + rz, paleMarble);
  }
  g.box(cx - 2, 146, cz - 2, cx + 2, 149, cz + 2, chasedBrass, MAT_METAL);

  // Front carved defender's heater-shield & olive-branch relief crest
  g.box(cx - 9, 80, cz + 10, cx + 9, 100, cz + 12, warmLimestone);
  g.box(cx - 6, 83, cz + 12, cx + 6, 97, cz + 13, chasedBrass, MAT_METAL);
  strand(g, [[cx - 10, 77, cz + 12], [cx - 4, 83, cz + 13], [cx - 8, 93, cz + 13]], signGreen, 1);
  strand(g, [[cx + 10, 77, cz + 12], [cx + 4, 83, cz + 13], [cx + 8, 93, cz + 13]], signGreen, 1);

  // Recessed eternal-candle stone niche at base of stele
  g.clearBox(cx - 6, 36, cz + 6, cx + 6, 54, cz + 13);
  g.box(cx - 7, 54, cz + 8, cx + 7, 57, cz + 13, warmLimestone);
  g.box(cx - 2, 36, cz + 8, cx + 2, 44, cz + 11, chalkWhite);
  g.box(cx - 2, 44, cz + 8, cx + 2, 50, cz + 11, 0xffcf62, MAT_GLOW);

  // Hand-woven wheat-ear & wildflower bouquets + eternal small lanterns on front ledge
  for (const ox of [-15, 0, 15]) {
    strand(g, [[cx + ox - 5, 24, 72], [cx + ox + 4, 26, 84]], wheatBundle, 2);
    strand(g, [[cx + ox - 2, 25, 76], [cx + ox + 3, 27, 81]], signGreen, 1);
    g.box(cx + ox - 2, 26, 78, cx + ox + 2, 28, 82, ox === 0 ? crimsonRibbon : paleLavender);
  }
  for (const lx of [34, 84]) {
    g.box(lx - 3, 23, 73, lx + 3, 26, 79, agedBronze, MAT_METAL);
    g.box(lx - 2, 26, 74, lx + 2, 32, 78, 0xffc654, MAT_GLOW);
    g.box(lx - 3, 32, 73, lx + 3, 35, 79, agedBronze, MAT_METAL);
  }

  // Resting defender's steel & brass saluting helm on the right plinth step
  lathe(g, 82, 56, [[23, 7], [28, 7], [33, 5], [36, 2]], brightSteel, MAT_METAL);
  g.box(79, 25, 62, 85, 32, 64, chasedBrass, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (7/8): c8_war_temporary_timber_pontoon (临时木浮桥, LOD0 <= 24,000v, LOD1 <= 8,500v, <= 2 DC)
// ============================================================================
function buildTemporaryTimberPontoon(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(98, 86, 140, PROP_VS);

  const cypressBlock = makeBlockTonePainter(0x463022, [0x37251a, 0x402b1e, 0x493224, 0x543a2a, 0x5f4230], 12, 8, 16, isDistant);
  const endgrainBlock = makeBlockTonePainter(0xc58a50, [0xad7640, 0xba8148, 0xc78d52, 0xd49a5d], 10, 8, 10, isDistant);
  const oakBlock = makeBlockTonePainter(0x553521, [0x442a19, 0x4e301d, 0x583722, 0x633f28, 0x6e472e], 12, 8, 16, isDistant);
  const elmBlock = makeBlockTonePainter(0x6f4a2e, [0x5d3d25, 0x68452b, 0x734d31, 0x7f5638], 12, 8, 18, isDistant);
  const firBlock = makeBlockTonePainter(0x8d5c38, [0x784d2e, 0x845634, 0x905f3a, 0x9d6942, 0xaa734a], 14, 6, 14, isDistant);
  const pineBlock = makeBlockTonePainter(0xb07c4b, [0x996a3e, 0xa57344, 0xb27e4c, 0xbf8955, 0xcc955f], 14, 6, 14, isDistant);
  const hempBlock = makeBlockTonePainter(0x9e8153, [0x886e45, 0x95794d, 0xa28556, 0xb09260], 12, 8, 16, isDistant);
  const ironBlock = makeBlockTonePainter(0x353b46, [0x2a2f38, 0x343a45, 0x3f4653, 0x4b5362], 12, 10, 12, isDistant);
  const brassBlock = makeBlockTonePainter(0xd79f3c, [0xbe892e, 0xcf9737, 0xdfa844, 0xedb854], 10, 8, 10, isDistant);
  const bronzeBlock = makeBlockTonePainter(0x99753a, [0x82622e, 0x926f36, 0xa37d3f], 10, 8, 10, isDistant);

  // Four iron-banded pitched-cypress pontoon float drums grounded at y = 0 (even-aligned for clean LOD1, 2 DC total)
  for (const bx of [28, 68]) {
    for (const bz of [36, 104]) {
      g.box(bx - 10, 0, bz - 16, bx + 11, 19, bz + 15, cypressBlock);
      if (!isDistant) {
        g.box(bx - 12, 4, bz - 14, bx + 13, 15, bz + 13, cypressBlock);
        for (const hz of [bz - 10, bz + 8]) {
          g.box(bx - 12, 2, hz, bx + 13, 17, hz + 1, ironBlock);
        }
        g.box(bx - 8, 2, bz - 18, bx + 9, 17, bz - 17, endgrainBlock);
        g.box(bx - 8, 2, bz + 16, bx + 9, 17, bz + 17, endgrainBlock);
      }
    }
  }

  // Transverse oak saddle beams & twin longitudinal elm stringers
  for (const tz of [36, 104]) {
    g.box(14, 20, tz - 4, 83, 25, tz + 3, oakBlock);
  }
  for (const sx of [24, 72]) {
    g.box(sx - 4, 24, 6, sx + 3, 27, 133, elmBlock);
  }

  // Continuous mortised fir & pine bridge deck (y = 28..31) with flush plank courses
  g.box(14, 28, 6, 83, 31, 133, firBlock);
  if (!isDistant) {
    for (let z = 8; z <= 120; z += 16) {
      g.box(18, 31, z, 79, 31, z + 7, pineBlock);
    }
  }
  // End approach ramps & side wheel-guard kerbs
  g.box(16, 26, 2, 81, 29, 5, firBlock);
  g.box(16, 26, 134, 81, 29, 137, firBlock);
  g.box(14, 32, 6, 19, 35, 133, oakBlock);
  g.box(78, 32, 6, 83, 35, 133, oakBlock);

  // Shoreward forged-iron mooring stakes, brass caps & coiled hemp mooring line
  for (const [mx0, mx1] of [[8, 11], [86, 89]]) {
    g.box(mx0, 0, 14, mx1, 35, 17, ironBlock);
    g.box(mx0 - 2, 36, 12, mx1 + 2, 39, 19, brassBlock);
    g.box(mx0 < 49 ? 12 : 84, 32, 14, mx0 < 49 ? 13 : 85, 35, 17, hempBlock);
  }
  if (!isDistant) {
    g.box(22, 32, 16, 29, 35, 23, hempBlock);
  }

  // Side handrail posts, taut twin hemp-rope guardrails & night navigation lanterns
  const postZs = [14, 50, 90, 126];
  for (const rx of [16, 80]) {
    for (const pz of postZs) {
      g.box(rx - 2, 36, pz - 2, rx + 1, 67, pz + 1, oakBlock);
      if (!isDistant) {
        g.box(rx - 3, 66, pz - 3, rx + 2, 69, pz + 2, ironBlock);
      }
    }
    g.box(rx - 1, 60, 16, rx, 63, 123, hempBlock);
    if (!isDistant) {
      g.box(rx - 1, 46, 16, rx, 49, 123, hempBlock);
    }
  }

  for (const [lx, lz] of [[16, 14], [80, 126]]) {
    g.box(lx - 3, 70, lz - 3, lx + 2, 73, lz + 2, brassBlock);
    g.box(lx - 2, 74, lz - 2, lx + 1, 79, lz + 1, 0xffc44d, MAT_GLOW);
    g.box(lx - 4, 80, lz - 4, lx + 3, 83, lz + 3, bronzeBlock);
  }

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group A (8/8): c8_war_homecoming_waypost (归乡指路牌)
// ============================================================================
function buildHomecomingWaypost(id, ctx) {
  const g = grid(118, 150, 114, PROP_VS);
  const cx = 56;
  const cz = 56;

  // Newly dressed bluestone kerb base uniting signpost, notice shelter & water barrel
  g.box(16, 0, 18, 102, 8, 96, darkFlagstone);
  g.box(cx - 16, 8, cz - 16, cx + 16, 22, cz + 16, blueStone);
  g.box(cx - 13, 22, cz - 13, cx + 13, 27, cz + 13, warmLimestone);

  // Tall chamfered oak main signpost shaft with forged-iron base collar & finial cap
  g.box(cx - 6, 27, cz - 6, cx + 6, 33, cz + 6, forgedIron, MAT_METAL);
  g.box(cx - 5, 27, cz - 5, cx + 5, 142, cz + 5, darkOak);
  g.box(cx - 7, 140, cz - 7, cx + 7, 145, cz + 7, chasedBrass, MAT_METAL);
  lathe(g, cx, cz, [[145, 5], [148, 2], [149, 1]], agedBronze, MAT_METAL);

  // Sheltered wooden family-reunion notice box on the post with pinned safe-arrival tallies
  g.box(cx - 18, 52, cz + 5, cx + 18, 82, cz + 14, warmFir);
  g.box(cx - 15, 55, cz + 14, cx + 15, 78, cz + 15, pinePlank);
  // Sloped rain-hood roof over notice box
  for (let dz = 0; dz <= 12; dz++) {
    const ry = 85 - Math.floor(dz * 0.35);
    g.box(cx - 21, ry, cz + 4 + dz, cx + 21, ry + 3, cz + 4 + dz, darkOak);
  }
  // Pinned wooden family safe-arrival tallies & red peace ribbons
  for (const tx of [-11, -4, 3, 10]) {
    g.box(cx + tx, 64, cz + 15, cx + tx + 3, 75, cz + 17, dampLinen);
    g.box(cx + tx, 56, cz + 15, cx + tx + 3, 62, cz + 17, tx % 2 === 0 ? crimsonRibbon : wheatBundle);
  }

  // Multi-directional homecoming wooden arrow boards (+X, -X, +Z, -Z)
  // +X board (forest-green ferry sign)
  g.box(cx + 5, 118, cz - 3, cx + 44, 129, cz + 3, signGreen);
  for (let k = 0; k < 6; k++) {
    g.box(cx + 45 + k, 118 + k, cz - 2, cx + 45 + k, 129 - k, cz + 2, signGreen);
  }
  g.box(cx + 10, 122, cz + 3, cx + 38, 125, cz + 4, chalkWhite);

  // -X board (warm pine tea-stall sign)
  g.box(cx - 42, 106, cz - 3, cx - 5, 117, cz + 3, pinePlank);
  for (let k = 0; k < 6; k++) {
    g.box(cx - 43 - k, 106 + k, cz - 2, cx - 43 - k, 117 - k, cz + 2, pinePlank);
  }
  g.box(cx - 36, 110, cz + 3, cx - 10, 113, cz + 4, darkOak);

  // +Z board (warm cream village-gate sign)
  g.box(cx - 3, 126, cz + 5, cx + 3, 136, cz + 41, chalkWhite);
  for (let k = 0; k < 5; k++) {
    g.box(cx - 2, 126 + k, cz + 42 + k, cx + 2, 136 - k, cz + 42 + k, chalkWhite);
  }

  // -Z board (weathered elm granary-road sign)
  g.box(cx - 3, 96, cz - 38, cx + 3, 106, cz - 5, weatheredElm);

  // Woven golden wheat-ear & crimson-ribbon homecoming wreath on front of post
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.round(9 * Math.cos(a0)), 96 + Math.round(9 * Math.sin(a0)), cz + 6],
        [cx + Math.round(9 * Math.cos(a1)), 96 + Math.round(9 * Math.sin(a1)), cz + 6],
      ],
      i % 4 === 0 ? crimsonRibbon : wheatBundle,
      1
    );
  }

  // Forged-iron scroll bracket suspending windproof warm-amber glass lantern
  strand(g, [[cx + 5, 112, cz], [cx + 26, 112, cz], [cx + 26, 104, cz]], forgedIron, 1, MAT_METAL);
  strand(g, [[cx + 5, 103, cz], [cx + 18, 112, cz]], forgedIron, 1, MAT_METAL);
  g.box(cx + 22, 101, cz - 4, cx + 30, 104, cz + 4, chasedBrass, MAT_METAL);
  g.box(cx + 23, 92, cz - 3, cx + 29, 101, cz + 3, 0xffbe45, MAT_GLOW);
  g.box(cx + 22, 89, cz - 4, cx + 30, 92, cz + 4, agedBronze, MAT_METAL);

  // Roadside iron-hooped drinking-water oak barrel with bamboo ladle on right side of plinth
  lathe(g, 85, 62, [[8, 11], [18, 13], [28, 13], [36, 11]], warmFir);
  lathe(g, 85, 62, [[13, 13.5], [15, 13.5]], forgedIron, MAT_METAL);
  lathe(g, 85, 62, [[29, 13.5], [31, 13.5]], forgedIron, MAT_METAL);
  lathe(g, 85, 62, [[35, 9], [36, 9]], waterGlaze);
  strand(g, [[83, 36, 60], [95, 46, 68]], bambooWood, 1);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group B (9/12): c8_war_amethyst_erosion_cluster (紫晶侵蚀簇, 0.035m)
// ============================================================================
function buildAmethystErosionCluster(id, ctx) {
  const g = grid(116, 108, 104, LANDFORM_VS);

  // Stratified cracked grey-black shale bedrock & stepped weathered stone terrace
  for (let z = 8; z <= 95; z++) {
    for (let x = 8; x <= 107; x++) {
      const dx = (x - 56) / 48;
      const dz = (z - 50) / 42;
      const radial = dx * dx + dz * dz;
      if (radial > 1.06) continue;
      const ridge = Math.sin(x * 0.12 + z * 0.08) * 3 + Math.cos(x * 0.07 - z * 0.14) * 2.5;
      const h = Math.max(4, Math.round((1 - radial * 0.78) * 22 + ridge));
      const fissure = Math.abs(x - 54 - (z - 50) * 0.45) < 3.2;
      g.box(x, 0, z, x, fissure ? Math.max(3, h - 5) : h, z, (x + z) % 19 === 0 ? basaltStone : shaleBedrock);
      if (fissure && radial < 0.72) {
        g.box(x, Math.max(2, h - 5), z, x, Math.max(4, h - 3), z, 0xb55cff, MAT_GLOW);
      }
    }
  }

  // Half-engulfed ruined old ashlar stone wall corner & broken window jamb on rear-left terrace
  g.box(18, 12, 22, 54, 46, 30, graniteAshlar);
  g.box(18, 12, 30, 26, 42, 60, graniteAshlar);
  // Stepped jagged fracture along top of ruined wall
  for (let x = 28; x <= 54; x++) {
    const cutTop = 30 + Math.round(Math.sin(x * 0.25) * 6) + Math.max(0, 48 - x);
    if (cutTop < 46) g.clearBox(x, cutTop, 21, x, 47, 31);
  }
  // Arched stone window remnant pierced in old wall
  g.clearBox(29, 22, 21, 38, 35, 31);
  g.box(27, 35, 21, 40, 38, 31, warmLimestone);

  // Stepped giant multi-faceted amethyst crystal spires erupting obliquely along the fault line
  const spires = [
    // [x0, y0, z0, dx, dy, dz, len, rBase, bodyPainter, tipGlow]
    [54, 16, 46, 0.08, 1.0, 0.06, 84, 11, royalAmethyst, 0xe5c2ff],
    [41, 18, 36, -0.24, 0.96, -0.14, 68, 9, deepAmethyst, 0xd7a6ff],
    [68, 15, 52, 0.28, 0.94, 0.12, 64, 9, royalAmethyst, 0xe0b8ff],
    [47, 17, 57, -0.18, 0.92, 0.26, 54, 8, paleLavender, 0xf0dcff],
    [63, 16, 37, 0.22, 0.93, -0.25, 56, 8, deepAmethyst, 0xd8a8ff],
    [33, 20, 46, -0.34, 0.88, 0.08, 44, 7, royalAmethyst, 0xe5c2ff],
    [77, 13, 44, 0.36, 0.86, -0.08, 42, 7, paleLavender, 0xf0dcff],
    [55, 14, 65, 0.05, 0.88, 0.34, 38, 6, deepAmethyst, 0xd9adff],
  ];
  for (const [x0, y0, z0, dx, dy, dz, len, rBase, bodyMat, tipHex] of spires) {
    stampCrystalPrism(g, x0, y0, z0, dx, dy, dz, len, rBase, bodyMat, tipHex);
  }

  // Secondary druzy crystal basal clusters engulfing the old wall corner
  for (const [cx, cy, cz, rx, ry] of [
    [46, 24, 31, 7, 12],
    [38, 20, 33, 6, 10],
    [60, 18, 48, 8, 11],
    [72, 14, 58, 6, 9],
  ]) {
    g.ellipsoid(cx, cy, cz, rx, ry, rx, deepAmethyst);
  }

  // Miners' white-chalk safety line on bedrock & 4 oak survey stakes linked by quarantine rope
  const stakes = [
    [24, 74],
    [46, 86],
    [72, 86],
    [92, 70],
  ];
  for (let i = 0; i < stakes.length; i++) {
    const [sx, sz] = stakes[i];
    g.box(sx - 2, 4, sz - 2, sx + 2, 28, sz + 2, warmFir);
    g.box(sx - 2, 25, sz - 2, sx + 2, 29, sz + 2, warningYellow);
    g.box(sx - 3, 6, sz - 3, sx + 3, 10, sz + 3, chalkWhite);
    if (i > 0) {
      const [px, pz] = stakes[i - 1];
      const mx = Math.round((px + sx) / 2);
      const mz = Math.round((pz + sz) / 2);
      // Ground white-chalk line
      strand(g, [[px, 9, pz], [sx, 9, sz]], chalkWhite, 1);
      // Taut suspended white-and-ochre quarantine rope
      strand(g, [[px, 24, pz], [mx, 20, mz], [sx, 24, sz]], dampLinen, 1);
    }
  }
  // Miner's brass survey lantern resting on front-left rock shelf
  g.box(27, 10, 70, 31, 13, 74, chasedBrass, MAT_METAL);
  g.box(28, 13, 71, 30, 17, 73, 0xffc857, MAT_GLOW);
  g.box(27, 17, 70, 31, 19, 74, forgedIron, MAT_METAL);

  return finishV3(id, g, ctx);
}

function stampCrystalPrism(g, x0, y0, z0, dx, dy, dz, len, rBase, bodyMat, tipHex) {
  for (let s = 0; s <= len; s++) {
    const t = s / Math.max(1, len);
    const cx = Math.round(x0 + dx * s);
    const cy = Math.round(y0 + dy * s);
    const cz = Math.round(z0 + dz * s);
    const rad = Math.max(1, Math.round(rBase * (1 - t * 0.74)));
    const isTip = t > 0.8;
    const matChannel = isTip ? MAT_GLOW : 1;
    const col = isTip ? tipHex : s % 9 === 0 ? paleLavender : bodyMat;
    for (let ox = -rad; ox <= rad; ox++) {
      for (let oz = -rad; oz <= rad; oz++) {
        if (Math.abs(ox) + Math.abs(oz) <= Math.ceil(rad * 1.45)) {
          g.box(cx + ox, Math.max(1, cy - 1), cz + oz, cx + ox, cy + 1, cz + oz, col, matChannel);
        }
      }
    }
  }
}

// ============================================================================
// Group C (10/12): c8_war_counterweight_trebuchet (配重投石车, 0.032m)
// ============================================================================
function buildCounterweightTrebuchet(id, ctx) {
  const g = grid(84, 114, 122, MECH_VS);
  const cx = 42;

  // Heavy oak longitudinal ground skids, transverse sleepers & iron corner shoes
  for (const sx of [12, 70]) {
    g.box(sx - 3, 0, 4, sx + 3, 7, 117, darkOak);
    for (const sz of [6, 56, 114]) {
      g.box(sx - 4, 0, sz - 2, sx + 4, 8, sz + 2, forgedIron, MAT_METAL);
    }
  }
  for (const tz of [8, 36, 58, 86, 112]) {
    g.box(8, 2, tz - 3, 76, 8, tz + 3, weatheredElm);
  }
  // Outrigger ballast cross-beam & sandbags at main pivot station
  g.box(3, 0, 52, 81, 6, 62, darkOak);
  for (const bx of [5, 73]) {
    g.box(bx - 2, 6, 50, bx + 4, 13, 64, burlapSack);
  }

  // Greased central oak launch trough & leather sling pouch holding dressed stone projectile
  g.box(cx - 7, 7, 14, cx + 7, 11, 108, pinePlank);
  g.box(cx - 8, 11, 14, cx - 6, 15, 108, warmFir);
  g.box(cx + 6, 11, 14, cx + 8, 15, 108, warmFir);
  g.box(cx - 5, 11, 86, cx + 5, 14, 100, leatherSling);
  g.ellipsoid(cx, 16, 93, 5, 5, 5, graniteAshlar);

  // Side timber ammunition rack with 3 dressed stone shots & tallow grease bucket
  g.box(16, 7, 86, 26, 13, 110, warmFir);
  for (const sz of [91, 99, 107]) {
    g.ellipsoid(21, 16, sz, 4, 4, 4, warmLimestone);
  }
  lathe(g, 63, 96, [[7, 4], [14, 5], [16, 5]], warmFir);
  lathe(g, 63, 96, [[11, 5.4], [12, 5.4]], forgedIron, MAT_METAL);

  // Twin towering triangular A-frame oak trestles with diagonal braces & iron gussets
  for (const tx of [22, 62]) {
    // Vertical main kingpost
    g.box(tx - 3, 7, 54, tx + 3, 78, 60, darkOak);
    // Front & rear inclined A-legs
    strand(g, [[tx, 7, 16], [tx, 75, 56]], weatheredElm, 3);
    strand(g, [[tx, 7, 102], [tx, 75, 58]], weatheredElm, 3);
    // Mid-height horizontal tie-beam & diagonal knee braces
    g.box(tx - 2, 38, 34, tx + 2, 43, 82, warmFir);
    strand(g, [[tx, 24, 57], [tx, 40, 40]], darkOak, 2);
    strand(g, [[tx, 24, 57], [tx, 40, 74]], darkOak, 2);
    // Forged-iron gusset plates & top brass-bushed trunnion bearing block
    g.box(tx - 4, 72, 52, tx + 4, 80, 62, forgedIron, MAT_METAL);
    g.box(tx - 5, 74, 55, tx + 5, 78, 59, chasedBrass, MAT_METAL);
  }

  // Main forged-iron & oak trunnion cross-axle at y=76, z=57
  g.box(16, 74, 55, 68, 78, 59, forgedIron, MAT_METAL);

  // Massive riveted-iron & oak stone-filled counterweight hopper suspended on front short arm (z=34..50)
  // Short forward arm of throwing beam: (cx, 76, 57) -> (cx, 88, 39)
  strand(g, [[cx, 76, 57], [cx, 89, 38]], darkOak, 4);
  // Twin iron hanger bars dropping from short arm pin (y=88, z=40) down to counterweight hopper
  for (const hx of [cx - 10, cx + 10]) {
    g.box(hx - 1, 40, 38, hx + 1, 89, 42, forgedIron, MAT_METAL);
  }
  g.box(cx - 13, 86, 38, cx + 13, 90, 42, chasedBrass, MAT_METAL);
  // Hopper body & riveted iron straps
  g.box(cx - 13, 22, 30, cx + 13, 46, 50, darkOak);
  g.box(cx - 10, 17, 33, cx + 10, 22, 47, darkOak);
  for (const hy of [23, 34, 44]) {
    g.box(cx - 14, hy, 29, cx + 14, hy + 2, 51, forgedIron, MAT_METAL);
  }
  // Heaped ballast boulders visible inside open top of counterweight box
  for (const [ox, oz] of [[-6, 36], [5, 37], [-4, 44], [6, 44], [0, 40]]) {
    g.ellipsoid(cx + ox, 47, oz, 5, 4, 5, graniteAshlar);
  }

  // Long tapered oak throwing arm cocked rearward/upward ( Wait: or angled up to y=110 at rear/front? )
  // Let's angle the long throwing arm backward-downward toward the rear trigger winch OR upward-backward to y=110, z=112!
  // Angling upward-rearward from (cx, 76, 57) to (cx, 108, 114) gives dramatic siege silhouette & 112-cell height,
  // with taut trigger & winch haul-down cables pulling from tip (cx, 108, 114) down to the rear windlass at z=104!
  for (let s = 0; s <= 60; s++) {
    const t = s / 60;
    const ay = Math.round(76 + t * 32);
    const az = Math.round(57 + t * 57);
    const r = t < 0.35 ? 3 : t < 0.75 ? 2 : 1;
    const isBand = s % 12 === 0;
    g.box(
      cx - r,
      ay - r,
      az - r,
      cx + r,
      ay + r,
      az + r,
      isBand ? forgedIron : warmFir,
      isBand ? MAT_METAL : 1
    );
  }
  // Forged-iron sling release prong at throwing tip & taut hemp winch haul cables + sling cords
  g.box(cx - 2, 107, 113, cx + 2, 112, 117, forgedIron, MAT_METAL);
  strand(g, [[cx - 2, 108, 114], [cx - 6, 22, 104]], hempCoil, 1);
  strand(g, [[cx + 2, 108, 114], [cx + 6, 22, 104]], hempCoil, 1);
  strand(g, [[cx, 108, 114], [cx, 14, 98]], leatherSling, 1);

  // Rear twin-cheek ratchet windlass winch drum, iron gear wheel & hand-spikes (z=98..112)
  for (const wx of [26, 58]) {
    g.box(wx - 2, 8, 98, wx + 2, 27, 110, darkOak);
  }
  g.box(24, 19, 102, 60, 25, 106, pinePlank);
  g.box(34, 18, 101, 50, 26, 107, hempCoil);
  g.ellipsoid(24, 22, 104, 2, 6, 6, forgedIron, MAT_METAL);
  strand(g, [[20, 14, 98], [20, 30, 110]], warmFir, 1);
  strand(g, [[64, 30, 98], [64, 14, 110]], warmFir, 1);

  // Front crew storm lantern mounted on left kingpost knee
  g.box(16, 44, 52, 20, 46, 56, chasedBrass, MAT_METAL);
  g.box(17, 46, 53, 19, 51, 55, 0xffc44f, MAT_GLOW);
  g.box(16, 51, 52, 20, 53, 56, forgedIron, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Group C (11/12): c8_war_defense_supply_wagon (城防补给车, 5-bone articulated wagon, 0.032m)
// ============================================================================
function buildDefenseSupplyWagon(id, ctx) {
  const { bone, complete } = rig(id, MECH_VS, 'wagon', ctx);

  bone('root', null, [0, 0, 0], [74, 86, 126], [37, 0, 63], (g, x, y, z) => {
    // Front (+36 -> z=99) & rear (-38 -> z=25) forged-iron axle trees & oak bolster blocks
    for (const dz of [-38, 36]) {
      const az = z + dz;
      g.box(3, 14, az - 2, 71, 17, az + 2, forgedIron, MAT_METAL);
      g.box(14, 17, az - 3, 60, 21, az + 3, darkOak);
    }

    // Twin longitudinal oak chassis stringers & amphibious pitched-keel underbody
    for (const ux of [16, 54]) {
      g.box(ux, 17, 6, ux + 4, 22, 120, darkOak);
    }
    // Boat-bellied watertight barge hull floor & stepped flared clinker lower chines
    g.box(14, 20, 8, 60, 24, 114, pitchCypress);
    g.box(11, 23, 7, 63, 28, 115, weatheredElm);
    g.box(9, 27, 6, 65, 41, 102, warmFir);

    // Exterior iron strakes, brass lashing cleats & pitched rubbing rail along both flanks
    for (const sx of [9, 63]) {
      g.box(sx - 1, 27, 6, sx + 3, 30, 102, pitchCypress);
      g.box(sx - 1, 39, 6, sx + 3, 41, 102, darkOak);
      for (let wz = 10; wz <= 98; wz += 14) {
        g.box(sx - 1, 24, wz, sx + 3, 42, wz + 2, forgedIron, MAT_METAL);
        g.box(sx - 2, 34, wz, sx + 4, 36, wz + 2, chasedBrass, MAT_METAL);
      }
    }

    // Side-lashed amphibious shallow-ford wooden ferrying sweeps/oars on exterior brackets
    strand(g, [[7, 33, 18], [7, 35, 86]], pinePlank, 1);
    g.box(6, 31, 12, 8, 36, 24, warmFir);
    strand(g, [[67, 33, 18], [67, 35, 86]], pinePlank, 1);
    g.box(66, 31, 12, 68, 36, 24, warmFir);

    // Interior & rear-visible cargo: wall-repair lime-mortar barrels, hot ration boxes & plump grain sacks
    // Rear tailgate folded down as loading apron
    g.box(12, 24, 3, 62, 33, 7, darkOak);
    strand(g, [[12, 33, 4], [11, 40, 8]], forgedIron, 1, MAT_METAL);
    strand(g, [[62, 33, 4], [63, 40, 8]], forgedIron, 1, MAT_METAL);

    // Three iron-hooped wall-repair mortar barrels along right cargo bay
    for (let i = 0; i < 3; i++) {
      const bz = 18 + i * 24;
      lathe(g, 48, bz, [[24, 7], [33, 9], [42, 7]], warmFir);
      lathe(g, 48, bz, [[28, 9.4], [29, 9.4]], forgedIron, MAT_METAL);
      lathe(g, 48, bz, [[38, 9.4], [39, 9.4]], forgedIron, MAT_METAL);
      lathe(g, 48, bz, [[42, 6], [43, 6]], chalkWhite);
    }

    // Plump tied burlap grain sacks & brass-bound hot-ration chest along left cargo bay
    for (let i = 0; i < 3; i++) {
      const sz = 16 + i * 18;
      g.ellipsoid(24, 30, sz, 9, 6, 8, burlapSack);
      g.ellipsoid(25, 38, sz + 2, 8, 5, 7, wheatBundle);
    }
    g.box(15, 24, 70, 36, 40, 92, pinePlank);
    g.box(14, 31, 69, 37, 33, 93, chasedBrass, MAT_METAL);
    g.box(23, 34, 69, 28, 38, 70, crimsonRibbon);

    // Continuous parametric military waterproof tarpaulin canopy hood welded to both gunwales
    drape(
      g,
      64,
      88,
      (i, j) => [
        Math.round(x + 27 * Math.cos((i * Math.PI) / 64)),
        Math.round(41 + 38 * Math.sin((i * Math.PI) / 64)),
        10 + j,
      ],
      oliveTarp
    );
    // Wait: drape passes color function (x,y,z) via strand! So pass oliveTarp directly!
    // Let's add bent-oak hoop ribs & slate-blue waterproof reinforcement bands over the canopy
    for (let j = 10; j <= 98; j += 14) {
      const arc = [];
      for (let i = 0; i <= 64; i++) {
        arc.push([
          Math.round(x + 28 * Math.cos((i * Math.PI) / 64)),
          Math.round(41 + 39 * Math.sin((i * Math.PI) / 64)),
          j,
        ]);
      }
      strand(g, arc, j === 10 || j === 94 ? darkOak : slateTarp, 1);
    }

    // Rolled-up rear tarpaulin valance & side tie-back flaps at rear bay (z=8..11)
    for (const s of [-1, 1]) {
      drape(
        g,
        14,
        30,
        (u, v) => [
          Math.round(x + s * (12 + u * 0.9)),
          Math.round(72 - v),
          9 + Math.round(Math.sin(u * 0.4)),
        ],
        slateTarp
      );
    }

    // Front driver's bench box, dashboard, brake lever, twin draft shafts & brass storm lantern (z=102..123)
    g.box(12, 27, 102, 62, 36, 115, darkOak);
    g.box(13, 36, 101, 61, 45, 104, weatheredElm);
    g.box(14, 32, 115, 60, 35, 119, pinePlank);
    // Twin forward draft shafts & whiffletree crossbar
    for (const dxShaft of [21, 53]) {
      g.box(dxShaft, 22, 110, dxShaft + 3, 25, 124, darkOak);
      g.box(dxShaft - 1, 22, 122, dxShaft + 4, 25, 125, forgedIron, MAT_METAL);
    }
    g.box(18, 22, 114, 58, 25, 117, weatheredElm);
    // Hand-brake lever & front brass quartermaster storm lantern
    strand(g, [[63, 30, 106], [66, 50, 110]], forgedIron, 1, MAT_METAL);
    strand(g, [[59, 36, 108], [59, 56, 108], [66, 56, 108], [66, 52, 108]], forgedIron, 1, MAT_METAL);
    g.box(63, 44, 105, 69, 51, 111, 0xffbe3b, MAT_GLOW);
    g.box(62, 43, 104, 70, 44, 112, chasedBrass, MAT_METAL);
    g.box(62, 51, 104, 70, 53, 112, chasedBrass, MAT_METAL);
  });

  // Four articulated 12-spoke iron-shod oak wheels grounded at y=0 and 6-adjacent to axle ends
  for (const s of [-1, 1]) {
    for (const dz of [-38, 36]) {
      bone(`wheel_${s}_${dz}`, 'root', [s * 32, 16, dz], [9, 33, 33], [4, 16, 16], (g, wx, wy, wz) => {
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          strand(
            g,
            [
              [wx, wy, wz],
              [wx, wy + Math.round(14 * Math.sin(a)), wz + Math.round(14 * Math.cos(a))],
            ],
            darkOak,
            1
          );
        }
        for (let v = -16; v <= 16; v++) {
          for (let w = -16; w <= 16; w++) {
            const r = Math.hypot(v, w);
            if (r >= 12.4 && r <= 16.2) {
              g.box(2, wy + v, wz + w, 6, wy + v, wz + w, r > 14.6 ? forgedIron : weatheredElm);
            }
          }
        }
        g.ellipsoid(wx, wy, wz, 4, 4, 4, chasedBrass);
      });
    }
  }

  const h = complete();
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

// ============================================================================
// Group C (12/12): c8_war_wall_repair_hoist_frame (修城滑车架, 0.032m, spanZ >= 64)
// ============================================================================
function buildWallRepairHoistFrame(id, ctx) {
  const g = grid(88, 112, 84, MECH_VS);
  const cx = 44;

  // Dressed stone leveling pads & heavy longitudinal elm sleeper skids (z = 4..79 -> spanZ = 76 >= 64)
  for (const sx of [16, 72]) {
    for (const sz of [8, 40, 74]) {
      g.box(sx - 6, 0, sz - 5, sx + 6, 4, sz + 5, graniteAshlar);
    }
    g.box(sx - 4, 4, 4, sx + 4, 10, 79, weatheredElm);
  }
  // Transverse tie-sleepers & rear mason's planked winch deck
  for (const tz of [8, 26, 54, 74]) {
    g.box(12, 5, tz - 3, 76, 10, tz + 3, darkOak);
  }
  for (let z = 54; z <= 76; z += 5) {
    g.box(18, 10, z, 70, 12, Math.min(77, z + 3), pinePlank);
  }

  // Towering twin-column elm gantry frame (x=16 & x=72, z=40) with wide A-frame Z-braces
  for (const gx of [16, 72]) {
    g.box(gx - 4, 10, 36, gx + 4, 100, 44, weatheredElm);
    g.box(gx - 5, 10, 35, gx + 5, 16, 45, forgedIron, MAT_METAL);
    g.box(gx - 5, 92, 35, gx + 5, 98, 45, forgedIron, MAT_METAL);
    // Wide front & rear diagonal A-struts anchoring columns along Z
    strand(g, [[gx, 10, 10], [gx, 82, 38]], darkOak, 3);
    strand(g, [[gx, 10, 72], [gx, 82, 42]], darkOak, 3);
    // Mid-height horizontal Z tie-brace
    g.box(gx - 2, 44, 22, gx + 2, 49, 58, warmFir);
  }

  // Heavy double-beam gantry header cap, diagonal knee brackets & overhanging timber hood
  g.box(6, 98, 34, 82, 106, 46, darkOak);
  g.box(10, 106, 32, 78, 110, 48, weatheredElm);
  for (const s of [-1, 1]) {
    const px = cx + s * 28;
    strand(g, [[px, 76, 40], [px - s * 14, 98, 40]], warmFir, 3);
    g.box(px - 4, 97, 33, px + 4, 107, 47, forgedIron, MAT_METAL);
  }

  // Dual-sheave forged-iron & chased-brass overhead pulley block under center of gantry beam
  g.box(cx - 6, 86, 36, cx + 6, 98, 44, forgedIron, MAT_METAL);
  g.ellipsoid(cx - 2, 90, 40, 2, 5, 5, chasedBrass, MAT_METAL);
  g.ellipsoid(cx + 2, 90, 40, 2, 5, 5, chasedBrass, MAT_METAL);
  // Secondary guide sheave leading cable back to winch
  g.box(cx - 4, 88, 52, cx + 4, 98, 58, forgedIron, MAT_METAL);
  g.ellipsoid(cx, 91, 55, 2, 4, 4, chasedBrass, MAT_METAL);

  // Suspended timber-and-iron stone-lifting cradle hoisting a freshly dressed wall ashlar block
  g.box(cx - 4, 56, 37, cx + 4, 63, 43, forgedIron, MAT_METAL);
  // Multi-fall hemp hoisting ropes between upper pulley & lower hook block
  strand(g, [[cx - 3, 88, 39], [cx - 3, 62, 39]], hempCoil, 1);
  strand(g, [[cx + 3, 88, 41], [cx + 3, 62, 41]], hempCoil, 1);
  // Four corner sling chains/ropes down to timber lifting pallet (y=30..34)
  for (const sx of [-12, 12]) {
    for (const sz of [31, 49]) {
      strand(g, [[cx, 57, 40], [cx + sx, 33, sz]], forgedIron, 1, MAT_METAL);
    }
  }
  g.box(cx - 14, 29, 29, cx + 14, 33, 51, darkOak);
  // Freshly dressed limestone wall-ashlar block resting securely on suspended cradle
  g.box(cx - 11, 33, 32, cx + 11, 48, 48, warmLimestone);
  g.box(cx - 12, 39, 31, cx + 12, 41, 49, hempCoil);

  // Taut mason's steadying guide-rope from suspended cradle down to front mooring post (connects cradle too!)
  g.box(24, 5, 10, 29, 24, 15, darkOak);
  g.box(23, 20, 9, 30, 23, 16, forgedIron, MAT_METAL);
  strand(g, [[cx - 12, 31, 31], [27, 21, 13]], hempCoil, 1);

  // Rear geared hand-cranked ratchet winch drum, twin crank handles & haul cable (z=58..70)
  for (const wx of [30, 58]) {
    g.box(wx - 3, 12, 58, wx + 3, 32, 68, darkOak);
    g.box(wx - 4, 24, 60, wx + 4, 30, 66, forgedIron, MAT_METAL);
  }
  g.box(27, 24, 61, 61, 29, 65, pinePlank);
  g.box(35, 22, 59, 53, 31, 67, hempCoil);
  g.ellipsoid(28, 27, 63, 2, 7, 7, forgedIron, MAT_METAL);
  // Twin iron & wood crank handles
  strand(g, [[23, 27, 63], [23, 36, 63], [19, 36, 63]], forgedIron, 1, MAT_METAL);
  strand(g, [[65, 27, 63], [65, 18, 63], [69, 18, 63]], forgedIron, 1, MAT_METAL);
  // Haul cable from upper guide pulley down to winch drum
  strand(g, [[cx, 91, 43], [cx, 91, 55], [cx, 30, 63]], hempCoil, 1);

  // Waiting stack of freshly dressed wall stones & mason's mortar bucket on front apron (z=10..24)
  g.box(46, 5, 10, 68, 15, 23, warmLimestone);
  g.box(48, 15, 12, 66, 24, 22, graniteAshlar);
  lathe(g, 36, 18, [[5, 4], [12, 5], [14, 5]], warmFir);
  lathe(g, 36, 18, [[13, 4], [14, 4]], chalkWhite);

  // Worksite brass storm lantern hung from left gantry column
  g.box(20, 62, 38, 25, 65, 42, chasedBrass, MAT_METAL);
  g.box(21, 55, 39, 24, 62, 41, 0xffc64f, MAT_GLOW);
  g.box(20, 53, 38, 25, 55, 42, forgedIron, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Part 2 Mastercraft Specs (initial spans -> calibrated to exact tight LOD0 spans)
// ============================================================================
export const PART2_MASTERCRAFT_SPECS = Object.freeze({
  c8_war_calamity_rift_stele: {
    vs: PROP_VS,
    span: [87, 137, 69],
    build: buildCalamityRiftStele,
  },
  c8_war_warding_seal_pillar: {
    vs: PROP_VS,
    span: [83, 150, 83],
    build: buildWardingSealPillar,
  },
  c8_war_purifying_brazier_array: {
    vs: PROP_VS,
    span: [97, 84, 85],
    build: buildPurifyingBrazierArray,
  },
  c8_war_leyline_stabilizer_anchor: {
    vs: PROP_VS,
    span: [93, 145, 93],
    build: buildLeylineStabilizerAnchor,
  },
  c8_war_ash_quarantine_barrier: {
    vs: PROP_VS,
    span: [139, 111, 45],
    build: buildAshQuarantineBarrier,
  },
  c8_war_fallen_heroes_memorial: {
    vs: PROP_VS,
    span: [95, 150, 91],
    build: buildFallenHeroesMemorial,
  },
  c8_war_temporary_timber_pontoon: {
    vs: PROP_VS,
    span: [86, 84, 136],
    build: buildTemporaryTimberPontoon,
  },
  c8_war_homecoming_waypost: {
    vs: PROP_VS,
    span: [99, 150, 85],
    build: buildHomecomingWaypost,
  },
  c8_war_amethyst_erosion_cluster: {
    vs: LANDFORM_VS,
    span: [98, 102, 86],
    build: buildAmethystErosionCluster,
  },
  c8_war_counterweight_trebuchet: {
    vs: MECH_VS,
    span: [79, 113, 114],
    build: buildCounterweightTrebuchet,
  },
  c8_war_defense_supply_wagon: {
    vs: MECH_VS,
    span: [73, 82, 123],
    build: buildDefenseSupplyWagon,
  },
  c8_war_wall_repair_hoist_frame: {
    vs: MECH_VS,
    span: [77, 111, 77],
    build: buildWallRepairHoistFrame,
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c8_war_defense_supply_wagon: Object.freeze({ mod: _atFwMod0, vs: 0.03125, span: Object.freeze([50, 62, 87]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7813, y: 0, z: -1.3594 }), max: Object.freeze({ x: 0.7813, y: 1.9375, z: 1.3594 }) }), oneArg: false }),
});

export function upgradeWarfrontPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = PART2_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
