/**
 * @file src/content/packs/props_civic/guild_training_and_arena_props/arenaB.js
 * Remaining 2 grand colosseum, tournament & arena spectacle props (vs = 0.03m):
 *   4. arn_champion_victory_laurel_arch (100 x 104 x 48 -> 3.00 x 3.12 x 1.44m)
 *   5. arn_colosseum_bronze_war_gong     (84 x 92 x 48 -> 2.52 x 2.76 x 1.44m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected arch ribs, 2-vox chains, laurel garlands & braziers,
 * grounded at y === 0.
 */

import {
  ARENA_VS,
  boxSafe,
  drawArenaFullPad,
  drawBeam6,
  drawCylinderY,
  drawCylinderZ,
  drawEllipsoid,
  drawEndgrainDiscX,
  drawEndgrainDiscY,
  drawHangingBanner,
  finishArena,
  hash2,
  hash3,
  lerp,
  makeArenaGrid,
  makeArenaPalettes,
  setSafe,
} from './arenaA.js';

// ============================================================================
// 4. arn_champion_victory_laurel_arch (100 x 104 x 48 -> 3.00 x 3.12 x 1.44m)
//    Stepped cream-marble & bronze victor's podium framed by a gilded bronze
//    laurel archway with twin glowing amber victory braziers (`emissive_rune`)
//    & gilded trophy chalice (`kingdom_morningstar`).
// ============================================================================
export function buildChampionVictoryLaurelArch(ctx = {}) {
  const id = 'arn_champion_victory_laurel_arch';
  const mats = [
    'ashlar', 'stone', 'timber', 'forged_metal', 'brass',
    'iron', 'fabric', 'silk', 'foliage', 'emissive_rune',
  ];
  const g = makeArenaGrid(100, 104, 48, mats);
  const P = makeArenaPalettes();
  const cx = 50;

  // 1. Grounded cream-marble & dark-slate terrace foundation (100 x 48, y = 0..2)
  drawArenaFullPad(g, P, {
    padH: 2,
    mainFn: P.marbleXZ,
    mainMat: 'ashlar',
    altFn: P.marbleVein,
    rimFn: P.slateTrim,
    rimMat: 'stone',
    cornerFn: P.basaltXZ,
    cornerMat: 'stone',
    seed: 67,
  });

  // 2. Stepped 3-tier cream-marble & bronze victor's podium (Rank II, I, III)
  // Rank II (left, y = 3..18), Rank I (center, y = 3..26), Rank III (right, y = 3..13)
  const tiers = [
    { x0: 14, x1: 35, topY: 18, z0: 12, z1: 37, num: 2 },
    { x0: 34, x1: 66, topY: 26, z0: 10, z1: 39, num: 1 },
    { x0: 65, x1: 86, topY: 13, z0: 12, z1: 37, num: 3 },
  ];

  for (const T of tiers) {
    // Dark slate base shadow plinth
    boxSafe(g, T.x0 - 1, 3, T.z0 - 1, T.x1 + 1, 5, T.z1 + 1, P.slateTrim, 'stone');
    // Main cream-marble block body
    boxSafe(g, T.x0, 6, T.z0, T.x1, T.topY - 2, T.z1, P.marbleXY, 'ashlar');
    // Projecting top marble cornice slab with gilded bronze trim molding
    boxSafe(g, T.x0 - 1, T.topY - 1, T.z0 - 1, T.x1 + 1, T.topY, T.z1 + 1, P.marbleXZ, 'ashlar');
    boxSafe(g, T.x0 - 1, T.topY - 2, T.z0 - 1, T.x1 + 1, T.topY - 2, T.z1 + 1, P.brass, 'brass');
    // Vertical corner bronze pilaster strips front & back
    for (const px of [T.x0, T.x1]) {
      boxSafe(g, px, 6, T.z1, px, T.topY - 2, T.z1 + 1, P.bronze, 'brass');
      boxSafe(g, px, 6, T.z0 - 1, px, T.topY - 2, T.z0, P.bronze, 'brass');
    }
    // Royal-blue velvet runner carpet draped over top & front center
    const txMid = Math.round((T.x0 + T.x1) * 0.5);
    const rw = T.num === 1 ? 8 : 5;
    boxSafe(g, txMid - rw, T.topY + 1, T.z0, txMid + rw, T.topY + 1, T.z1 + 1, P.royalBlueVelvet, 'fabric');
    boxSafe(g, txMid - rw, T.topY + 1, T.z0, txMid - rw, T.topY + 1, T.z1 + 1, P.goldSilk, 'silk');
    boxSafe(g, txMid + rw, T.topY + 1, T.z0, txMid + rw, T.topY + 1, T.z1 + 1, P.goldSilk, 'silk');

    // Rear face decorative heraldic bronze panel & royal-blue medallion for 360-degree craft
    if (T.num === 1) {
      boxSafe(g, txMid - 8, 8, T.z0 - 1, txMid + 8, 22, T.z0 - 1, P.bronze, 'brass');
      boxSafe(g, txMid - 6, 10, T.z0 - 1, txMid + 6, 20, T.z0 - 1, P.royalBlueVelvet, 'fabric');
      boxSafe(g, txMid - 2, 13, T.z0 - 1, txMid + 2, 17, T.z0 - 1, P.brassBright, 'brass');
    } else {
      boxSafe(g, txMid - 4, 7, T.z0 - 1, txMid + 4, T.topY - 4, T.z0 - 1, P.bronze, 'brass');
    }

    // Raised 2-vox-deep, 2-vox-wide Roman numerals I / II / III directly on cream marble so LOD1 preserves them crisply!
    const numY0 = T.num === 1 ? 9 : (T.num === 2 ? 7 : 6);
    const numH = T.num === 1 ? 12 : (T.num === 2 ? 8 : 5);
    const numZ0 = T.z1 + 1;
    const numZ1 = T.z1 + 2;
    if (T.num === 1) {
      // Roman 'I' (bright brass with crisp serifs)
      boxSafe(g, txMid - 2, numY0, numZ0, txMid + 2, numY0 + numH - 1, numZ1, P.brassBright, 'brass');
      boxSafe(g, txMid - 6, numY0, numZ0, txMid + 6, numY0 + 1, numZ1, P.brassBright, 'brass');
      boxSafe(g, txMid - 6, numY0 + numH - 2, numZ0, txMid + 6, numY0 + numH - 1, numZ1, P.brassBright, 'brass');
    } else if (T.num === 2) {
      // Roman 'II' (2-vox-wide crisp iron/silver bars separated by 4-vox cream marble gap)
      boxSafe(g, txMid - 4, numY0, numZ0, txMid - 3, numY0 + numH - 1, numZ1, P.steelBright, 'iron');
      boxSafe(g, txMid + 2, numY0, numZ0, txMid + 3, numY0 + numH - 1, numZ1, P.steelBright, 'iron');
      boxSafe(g, txMid - 6, numY0, numZ0, txMid + 5, numY0 + 1, numZ1, P.forgedRim, 'forged_metal');
      boxSafe(g, txMid - 6, numY0 + numH - 2, numZ0, txMid + 5, numY0 + numH - 1, numZ1, P.forgedRim, 'forged_metal');
    } else {
      // Roman 'III' (three 2-vox-wide bronze bars spaced cleanly on marble)
      for (const ox of [-5, -1, 3]) {
        boxSafe(g, txMid + ox, numY0, numZ0, txMid + ox + 1, numY0 + numH - 1, numZ1, P.bronzeDark, 'brass');
      }
      boxSafe(g, txMid - 6, numY0, numZ0, txMid + 5, numY0, numZ1, P.bronze, 'brass');
      boxSafe(g, txMid - 6, numY0 + numH - 1, numZ0, txMid + 5, numY0 + numH - 1, numZ1, P.bronze, 'brass');
    }
  }

  // Front marble access step to Rank I podium
  boxSafe(g, 41, 3, 41, 59, 6, 44, P.marbleXY, 'ashlar');
  boxSafe(g, 44, 7, 41, 56, 7, 43, P.royalBlueVelvet, 'fabric');

  // 3. Sweeping gilded bronze triumphal laurel archway (z = 11..21)
  const az = 16;
  const pierXs = [13, 87];
  for (const px of pierXs) {
    // Stepped marble pier plinth & fluted column shaft
    boxSafe(g, px - 5, 3, az - 5, px + 5, 11, az + 5, P.marbleXY, 'ashlar');
    boxSafe(g, px - 6, 3, az - 6, px + 6, 5, az + 6, P.slateTrim, 'stone');
    boxSafe(g, px - 5, 12, az - 5, px + 5, 13, az + 5, P.brass, 'brass');
    boxSafe(g, px - 4, 14, az - 4, px + 4, 52, az + 4, P.marbleZY, 'ashlar');
    // Recessed vertical bronze fluting ribs on front & rear pier faces
    for (const fx of [px - 2, px + 2]) {
      boxSafe(g, fx, 15, az + 4, fx, 50, az + 5, P.bronze, 'brass');
      boxSafe(g, fx, 15, az - 5, fx, 50, az - 4, P.bronze, 'brass');
    }
    // Molded bronze capital at arch springline (y = 52..57)
    boxSafe(g, px - 5, 52, az - 5, px + 5, 54, az + 5, P.brassDark, 'brass');
    boxSafe(g, px - 6, 55, az - 6, px + 6, 57, az + 6, P.brassBright, 'brass');
    // Inner hanging royal-blue victory banner from brass crossbar
    const bDir = px < cx ? 1 : -1;
    const bx = px + bDir * 10;
    boxSafe(g, px + bDir * 4, 50, az - 1, bx + bDir * 5, 52, az + 1, P.brass, 'brass');
    drawHangingBanner(g, bx, 50, 29, az, 4, P, P.royalBlueVelvet, P.goldSilk, {
      bodyMat: 'fabric',
      trimMat: 'silk',
      dirZ: 1,
      swallow: 5,
      emblem: true,
    });
  }

  // Semicircular gilded bronze arch rib spanning from x=13 to x=87, springY=57, peakY=94
  const archRX = 37;
  const archRY = 36;
  const archCY = 57;
  const archSteps = 120;
  for (let i = 0; i <= archSteps; i += 1) {
    const theta = Math.PI * (i / archSteps);
    const ax = cx + Math.cos(theta) * archRX;
    const ay = archCY + Math.sin(theta) * archRY;
    // Outer cream-marble voussoir arch ring
    boxSafe(g, ax - 3, ay - 2, az - 4, ax + 3, ay + 2, az + 4, i % 10 < 2 ? P.bronze : P.marbleXY, i % 10 < 2 ? 'brass' : 'ashlar');
    // Twin projecting gilded bronze inner & outer moldings (front & rear)
    boxSafe(g, ax - 2, ay - 3, az - 5, ax + 2, ay + 3, az - 4, P.brass, 'brass');
    boxSafe(g, ax - 2, ay - 3, az + 4, ax + 2, ay + 3, az + 5, P.brass, 'brass');
    if (i % 12 === 0 && i > 8 && i < archSteps - 8) {
      boxSafe(g, ax - 1, ay - 2, az + 5, ax + 1, ay + 2, az + 6, P.brassBright, 'brass');
      boxSafe(g, ax - 1, ay - 2, az - 6, ax + 1, ay + 2, az - 5, P.brassBright, 'brass');
    }

    // Lush sculpted emerald laurel leaf clusters spiralling along BOTH haunches
    if (i >= 6 && i <= archSteps - 6 && i % 4 === 0) {
      const lx = Math.round(ax + Math.cos(theta) * 3.8);
      const ly = Math.round(ay + Math.sin(theta) * 3.6);
      const sideSign = i % 8 === 0 ? 1 : -1;
      drawEllipsoid(g, lx, ly, az + sideSign * 2.2, 2.8, 2.5, 2.6, i % 8 === 0 ? P.laurelBright : P.laurel, 'foliage');
      // Gilded laurel berries tucked into foliage nodes
      if (i % 12 === 0) {
        boxSafe(g, lx - 1, ly, az + 4, lx, ly + 1, az + 5, P.brassBright, 'brass');
        boxSafe(g, lx - 1, ly, az - 5, lx, ly + 1, az - 4, P.brassBright, 'brass');
      }
    }
  }

  // Radiant Morningstar gilded sunburst keystone crown peaking at y = 103
  boxSafe(g, cx - 5, 89, az - 5, cx + 5, 96, az + 5, P.brassDark, 'brass');
  drawEllipsoid(g, cx, 94, az, 4.8, 4.8, 5.2, P.brassBright, 'brass');
  // Five fanned sunburst crown rays grounded into keystone
  const rayAngles = [-0.88, -0.44, 0, 0.44, 0.88];
  for (const ang of rayAngles) {
    const rLen = ang === 0 ? 9.2 : (Math.abs(ang) < 0.6 ? 7.6 : 6.2);
    drawBeam6(
      g,
      [cx, 94, az],
      [cx + Math.sin(ang) * rLen, Math.min(103, 94 + Math.cos(ang) * rLen), az],
      1.2,
      0.85,
      P.brassBright,
      'brass'
    );
  }
  boxSafe(g, cx - 1, 102, az - 1, cx + 1, 103, az + 1, P.brassBright, 'brass');

  // 4. Twin glowing amber victory braziers (`emissive_rune`) flanking front corners
  for (const bx of [8, 91]) {
    const bz = 36;
    // Fluted cream-marble octagonal base pedestal
    boxSafe(g, bx - 5, 3, bz - 5, bx + 5, 6, bz + 5, P.slateTrim, 'stone');
    boxSafe(g, bx - 4, 7, bz - 4, bx + 4, 24, bz + 4, P.marbleXY, 'ashlar');
    boxSafe(g, bx - 5, 25, bz - 5, bx + 5, 27, bz + 5, P.brass, 'brass');
    // Forged dark-bronze tripod cradle legs gripping fire bowl
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      drawBeam6(g, [bx + ox, 27, bz + oz], [bx + ox * 1.1, 33, bz + oz * 1.1], 1.1, 1.1, P.forged, 'forged_metal');
    }
    // Flared hammered dark-bronze fire bowl (y = 28..37)
    for (let y = 28; y <= 37; y += 1) {
      const t = (y - 28) / 9;
      const r = lerp(3.4, 6.2, t);
      drawCylinderY(g, bx, y, y, bz, r, y >= 35 ? P.bronzeBright : P.forged, y >= 35 ? 'brass' : 'forged_metal');
    }
    // Recessed charcoal fuel bed inside bowl
    drawCylinderY(g, bx, 35, 37, bz, 4.8, P.charOakXZ, 'timber');
    // Layered glowing amber victory flames grounded directly onto charred logs
    drawEllipsoid(g, bx, 40, bz, 4.2, 4.0, 4.2, P.amberFlame, 'emissive_rune');
    drawEllipsoid(g, bx, 45, bz, 2.8, 4.4, 2.8, P.amberFlame, 'emissive_rune');
    boxSafe(g, bx - 1, 47, bz - 1, bx + 1, 51, bz + 1, P.amberFlame, 'emissive_rune');
    // Side curling ember tongues for vivid 3D flame silhouette
    drawBeam6(g, [bx - 2, 39, bz + 1], [bx - 4, 45, bz + 2], 1.1, 0.8, P.amberFlame, 'emissive_rune');
    drawBeam6(g, [bx + 2, 39, bz - 1], [bx + 4, 44, bz - 2], 1.1, 0.8, P.amberFlame, 'emissive_rune');
  }

  // 5. Gilded trophy chalice crowning Rank I center (x = 50, y = 27..48, z = 25)
  const trX = cx;
  const trZ = 26;
  // Plush royal-blue velvet cushion trimmed in gold
  boxSafe(g, trX - 6, 27, trZ - 5, trX + 6, 29, trZ + 5, P.royalBlueVelvet, 'fabric');
  boxSafe(g, trX - 6, 27, trZ - 5, trX + 6, 27, trZ + 5, P.goldSilk, 'silk');
  // Turned chalice foot, knopped stem, flared goblet bell
  drawCylinderY(g, trX, 30, 32, trZ, 4.4, P.brassDark, 'brass');
  drawCylinderY(g, trX, 33, 38, trZ, 1.8, P.brass, 'brass');
  drawEllipsoid(g, trX, 35, trZ, 2.8, 1.6, 2.8, P.brassBright, 'brass');
  for (let y = 39; y <= 49; y += 1) {
    const t = (y - 39) / 10;
    const r = lerp(2.2, 5.4, Math.pow(t, 0.65));
    drawCylinderY(g, trX, y, y, trZ, r, y === 49 ? P.brassBright : P.brass, 'brass');
  }
  // Hollow cup rim shadow recess
  drawCylinderY(g, trX, 49, 49, trZ, 3.8, P.bronzeDark, 'brass');
  // Twin sweeping scrolled trophy handles (2-vox thick!)
  for (const s of [-1, 1]) {
    drawBeam6(g, [trX + s * 4, 41, trZ], [trX + s * 8, 46, trZ], 1.1, 1.0, P.brassBright, 'brass', { bendX: s * 2.2 });
    drawBeam6(g, [trX + s * 8, 46, trZ], [trX + s * 5, 48, trZ], 1.0, 1.0, P.brassBright, 'brass');
  }

  // Secondary Rank II silver laurel wreath & Rank III bronze medallion cup
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const wx = 24 + Math.cos(ang) * 4.2;
    const wz = 25 + Math.sin(ang) * 4.2;
    boxSafe(g, wx, 19, wz, wx + 1, 20, wz + 1, i % 3 === 0 ? P.steelBright : P.laurelBright, i % 3 === 0 ? 'iron' : 'foliage');
  }
  drawCylinderY(g, 75, 14, 15, 25, 2.8, P.bronze, 'brass');
  drawCylinderY(g, 75, 16, 20, 25, 1.6, P.bronzeBright, 'brass');
  drawCylinderY(g, 75, 20, 23, 25, 3.0, P.bronzeBright, 'brass');

  return finishArena(id, g, ctx, {
    voxelSizeMeters: ARENA_VS,
    forbidStaticWater: true,
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 5. arn_colosseum_bronze_war_gong (84 x 92 x 48 -> 2.52 x 2.76 x 1.44m)
//    Carved dark-timber & bronze-bracketed arena signal frame suspending a
//    hammered concentric-ringed bronze tournament gong (2-vox chains!) with
//    resting leather-headed striker mallet & glowing ember sconces
//    (`emissive_rune`) (`marches_ironthorn`).
// ============================================================================
export function buildColosseumBronzeWarGong(ctx = {}) {
  const id = 'arn_colosseum_bronze_war_gong';
  const mats = [
    'stone', 'ashlar', 'snow', 'timber', 'endgrain',
    'brass', 'iron', 'forged_metal', 'fur', 'fabric', 'emissive_rune',
  ];
  const g = makeArenaGrid(84, 92, 48, mats);
  const P = makeArenaPalettes();
  const cx = 42;
  const cz = 24;

  // 1. Stepped dark basalt & granite arena dais pad (84 x 48, y = 0..3)
  drawArenaFullPad(g, P, {
    padH: 2,
    mainFn: P.basaltXZ,
    mainMat: 'stone',
    altFn: P.slateTrim,
    rimFn: P.graniteXZ,
    rimMat: 'ashlar',
    cornerFn: P.forged,
    cornerMat: 'forged_metal',
    seed: 79,
  });
  boxSafe(g, 4, 3, 4, 79, 3, 43, P.basaltXZ, 'stone');
  // Inlaid forged-iron cross straps across stone platform top
  boxSafe(g, 4, 3, cz - 1, 79, 3, cz + 1, P.forgedRim, 'forged_metal');
  // Subtle frost/snow drifts nestled in rear & outer sheltered corners (Ironthorn nod)
  for (let z = 1; z < 47; z += 1) {
    for (let x = 1; x < 83; x += 1) {
      const inRearCorner = z <= 10 && (x <= 18 || x >= 66);
      const inRimDrift = (z <= 5 || x <= 6 || x >= 77) && hash2(x, z, 113) > 0.72;
      if ((inRearCorner && hash2(x, z, 107) > 0.48) || inRimDrift) {
        boxSafe(g, x, 3, z, Math.min(82, x + 1), 3, Math.min(46, z + 1), P.snowFrost, 'snow');
      }
    }
  }
  boxSafe(g, 5, 4, 6, 11, 4, 9, P.snowShade, 'snow');
  boxSafe(g, 72, 4, 6, 78, 4, 9, P.snowShade, 'snow');

  // 2. Monumental carved dark charred-oak & bronze-bracketed gantry frame
  const colXs = [16, 68];
  for (const px of colXs) {
    // Stepped stone anchor plinth
    boxSafe(g, px - 6, 4, cz - 7, px + 6, 9, cz + 7, P.graniteXY, 'ashlar');
    boxSafe(g, px - 5, 10, cz - 6, px + 5, 14, cz + 6, P.basaltXY, 'stone');
    boxSafe(g, px - 5, 14, cz - 6, px + 5, 15, cz + 6, P.bronzeDark, 'brass');
    // Massive dark charred-oak upright column (y = 15..78)
    boxSafe(g, px - 3, 15, cz - 3, px + 3, 77, cz + 3, P.charOakXY, 'timber');
    // Riveted bronze column collar bands & iron reinforcement straps
    for (const cy of [24, 42, 60, 72]) {
      boxSafe(g, px - 4, cy, cz - 4, px + 4, cy + 2, cz + 4, cy === 42 ? P.bronzeBright : P.bronze, 'brass');
      setSafe(g, px - 4, cy + 1, cz + 4, P.iron, 'iron');
      setSafe(g, px + 4, cy + 1, cz + 4, P.iron, 'iron');
    }
    // Front & rear splayed oak buttress struts grounded into stone blocks
    for (const dirZ of [-1, 1]) {
      const bz = cz + dirZ * 17;
      boxSafe(g, px - 3, 4, bz - 3, px + 3, 7, bz + 3, P.graniteXY, 'ashlar');
      drawBeam6(g, [px, 7, bz], [px, 46, cz + dirZ * 3], 1.85, 1.5, P.charOakZY, 'timber');
      // Bronze strut clamp plates
      boxSafe(g, px - 2, 19, cz + dirZ * 12, px + 2, 22, cz + dirZ * 14, P.bronze, 'brass');
    }
    // Diagonal pierced bronze knee-brace brackets tying columns to main crossbar
    const innerDir = px < cx ? 1 : -1;
    drawBeam6(g, [px + innerDir * 3, 56, cz], [px + innerDir * 14, 71, cz], 1.6, 1.5, P.bronze, 'brass');
    drawBeam6(g, [px + innerDir * 3, 62, cz], [px + innerDir * 9, 71, cz], 1.0, 1.0, P.iron, 'iron');
  }

  // Lower carved horizontal oak tie beam above plinth
  boxSafe(g, 16, 12, cz - 2, 68, 15, cz + 2, P.charOakXY, 'timber');
  boxSafe(g, 16, 13, cz - 3, 68, 14, cz + 3, P.bronzeDark, 'brass');

  // Double-tiered carved crossbeam architrave (y = 70..83) with upturned horn-scroll tips
  boxSafe(g, 4, 70, cz - 4, 80, 74, cz + 4, P.charOakXY, 'timber');
  boxSafe(g, 6, 75, cz - 3, 78, 78, cz + 3, P.oakDark, 'timber');
  boxSafe(g, 10, 79, cz - 4, 74, 83, cz + 4, P.charOakXZ, 'timber');
  boxSafe(g, 10, 78, cz - 5, 74, 79, cz + 5, P.bronze, 'brass');
  drawEndgrainDiscX(g, 4, 72, cz, 2.5, P, true);
  drawEndgrainDiscX(g, 80, 72, cz, 2.5, P, true);
  // Upturned horn-scroll end caps (distinctive Ironthorn silhouette!)
  for (const [hx, s] of [[6, -1], [78, 1]]) {
    drawBeam6(g, [hx, 74, cz], [hx + s * 4, 83, cz], 1.8, 1.2, P.bronzeBright, 'brass', { bendX: s * 1.4 });
    boxSafe(g, hx + s * 3 - 1, 82, cz - 1, hx + s * 3 + 1, 85, cz + 1, P.brassBright, 'brass');
  }

  // Central Ironthorn bronze wolf/thorn crest finial peaking at y = 91
  boxSafe(g, cx - 7, 83, cz - 3, cx + 7, 85, cz + 3, P.bronze, 'brass');
  drawBeam6(g, [cx - 5, 84, cz], [cx, 91, cz], 1.4, 1.0, P.brassBright, 'brass');
  drawBeam6(g, [cx + 5, 84, cz], [cx, 91, cz], 1.4, 1.0, P.brassBright, 'brass');
  drawBeam6(g, [cx, 84, cz], [cx, 91, cz], 1.6, 1.1, P.forgedRim, 'forged_metal');
  boxSafe(g, cx - 2, 85, cz - 2, cx + 2, 88, cz + 2, P.brassBright, 'brass');

  // 3. Heavy 2-vox forged-iron suspension chains (strictly 6-connected!)
  const chainXs = [31, 52];
  for (const chX of chainXs) {
    // Forged bronze U-bolt anchor beneath main crossbar
    boxSafe(g, chX - 1, 68, cz - 2, chX + 2, 71, cz + 2, P.bronzeBright, 'brass');
    // Alternating solid 2-vox forged-iron chain links descending to gong lugs
    for (let y = 55; y <= 68; y += 1) {
      const linkPhase = Math.floor((y - 55) / 3) % 2;
      if (linkPhase === 0) {
        boxSafe(g, chX - 1, y, cz - 1, chX + 2, y, cz + 1, P.iron, 'iron');
        boxSafe(g, chX, y, cz - 1, chX + 1, y, cz + 1, P.forged, 'forged_metal');
      } else {
        boxSafe(g, chX, y, cz - 2, chX + 1, y, cz + 2, P.ironDark, 'iron');
        boxSafe(g, chX, y, cz - 1, chX + 1, y, cz + 1, P.iron, 'iron');
      }
    }
    // Forged bronze gong rim suspension lug
    boxSafe(g, chX - 1, 52, cz - 3, chX + 2, 57, cz + 3, P.bronzeBright, 'brass');
  }

  // 4. Massive hammered concentric-ringed bronze tournament gong (r = 19.5)
  const gongCY = 39;
  const gongR = 19.5;
  const iR = Math.ceil(gongR + 1);
  for (let dy = -iR; dy <= iR; dy += 1) {
    for (let dx = -iR; dx <= iR; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > gongR) continue;
      const gx = cx + dx;
      const gy = gongCY + dy;
      const ang = Math.atan2(dy, dx);
      // Raised hammered concentric ring profile on BOTH front and rear faces
      let zHalf = 2;
      let col = P.bronze;
      if (d <= 4.6) {
        // Raised polished golden central strike dome boss
        zHalf = 3 + Math.round(Math.cos((d / 4.6) * Math.PI * 0.5) * 2.2);
        col = d < 2.2 ? P.brassBright : P.brass;
      } else if (d >= 4.6 && d < 6.4) {
        // Deep verdigris patinated moat ring around central dome
        zHalf = 1;
        col = P.verdigris;
      } else if (d >= 6.4 && d < 10.6) {
        // Inner burnished hammered bronze ring
        const dimple = Math.sin(ang * 12 + d * 2.5) > 0.35;
        zHalf = 2;
        col = dimple ? P.bronzeBright : P.bronze;
      } else if (d >= 10.6 && d < 12.2) {
        // Dark etched concentric shadow ring
        zHalf = 1;
        col = P.bronzeDark;
      } else if (d >= 12.2 && d < 16.0) {
        // Outer hammered bronze field with subtle verdigris flecks
        const h = hash3(gx, gy, cz, 41);
        zHalf = 2;
        col = h > 0.82 ? P.verdigris : (h > 0.45 ? P.bronzeBright : P.bronze);
      } else if (d >= 16.0 && d < 17.6) {
        // Patinated verdigris outer accent band
        zHalf = 2;
        col = P.verdigris;
      } else {
        // Thick rolled hammered rim lip
        zHalf = 3;
        col = d > 18.8 ? P.bronzeDark : P.brass;
      }
      boxSafe(g, gx, gy, cz - zHalf, gx, gy, cz + zHalf, col, 'brass');
    }
  }
  // Subtle bronze decorative rivets around gong outer rim
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = cx + Math.cos(ang) * 18.2;
    const ry = gongCY + Math.sin(ang) * 18.2;
    boxSafe(g, rx, ry, cz - 4, rx, ry, cz + 4, P.brassBright, 'brass');
  }

  // 5. Twin forged-iron glowing ember sconces (`emissive_rune`) bolted to columns
  for (const [sx, dirX] of [[10, -1], [74, 1]]) {
    // Forged bracket arm bolted directly into column shaft
    boxSafe(g, dirX < 0 ? sx - 1 : 71, 46, cz - 2, dirX < 0 ? 14 : sx + 1, 49, cz + 2, P.forged, 'forged_metal');
    // Forged iron basket cage (bottom solid + vertical bars)
    boxSafe(g, sx - 3, 49, cz - 3, sx + 3, 51, cz + 3, P.forged, 'forged_metal');
    boxSafe(g, sx - 4, 56, cz - 4, sx + 4, 57, cz + 4, P.forgedRim, 'forged_metal');
    for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      boxSafe(g, sx + ox, 51, cz + oz, sx + ox, 57, cz + oz, P.forged, 'forged_metal');
    }
    // Glowing crimson-amber-gold embers packed inside iron basket
    drawEllipsoid(g, sx, 54, cz, 2.8, 3.0, 2.8, P.emberCore, 'emissive_rune');
    drawEllipsoid(g, sx, 59, cz, 2.0, 2.6, 2.0, P.emberCore, 'emissive_rune');
    boxSafe(g, sx - 1, 60, cz - 1, sx + 1, 62, cz + 1, P.amberFlame, 'emissive_rune');
  }

  // 6. Flanking weathered crimson-slate Ironthorn war pennants hung visibly off outer crossbeam tips
  for (const px of [5, 79]) {
    boxSafe(g, px - 2, 68, cz - 2, px + 2, 70, cz + 2, P.iron, 'iron');
    drawHangingBanner(g, px, 68, 54, cz - 1, 2, P, P.crimsonSlate, P.bronzeBright, {
      bodyMat: 'fabric',
      trimMat: 'brass',
      dirZ: 1,
      swallow: 3,
      emblem: false,
    });
  }

  // 7. Resting leather-headed striker mallet on freestanding twin-forked oak stand (front-right plinth)
  const mBaseX = 63;
  const mBaseZ = 39;
  boxSafe(g, mBaseX - 6, 4, mBaseZ - 3, mBaseX + 6, 7, mBaseZ + 3, P.oakDark, 'timber');
  boxSafe(g, mBaseX - 6, 4, mBaseZ - 3, mBaseX - 4, 13, mBaseZ + 3, P.forged, 'forged_metal');
  boxSafe(g, mBaseX + 4, 4, mBaseZ - 3, mBaseX + 6, 13, mBaseZ + 3, P.forged, 'forged_metal');
  // Cradle riser post supporting angled mallet shaft cleanly (no confusing column strap!)
  boxSafe(g, mBaseX - 2, 7, mBaseZ - 2, mBaseX + 1, 18, mBaseZ + 2, P.oakXY, 'timber');
  boxSafe(g, mBaseX - 2, 16, mBaseZ - 2, mBaseX + 1, 19, mBaseZ + 2, P.bronze, 'brass');
  const mTail = [mBaseX + 7, 10, mBaseZ + 1];
  const mHead = [mBaseX - 8, 25, mBaseZ - 2];
  drawBeam6(g, mTail, mHead, 1.2, 1.15, P.oakLight, 'timber');
  // Grounded butt rest prop on lower stand lip
  boxSafe(g, mBaseX + 5, 4, mBaseZ - 2, mBaseX + 8, 10, mBaseZ + 2, P.oakDark, 'timber');
  // Leather-wrapped grip section & endgrain pommel cap
  drawBeam6(g, mTail, [lerp(mTail[0], mHead[0], 0.36), lerp(mTail[1], mHead[1], 0.36), lerp(mTail[2], mHead[2], 0.36)], 1.4, 1.35, P.leatherDark, 'fur');
  drawEndgrainDiscY(g, mTail[0], mTail[1], mTail[2], 1.2, P);
  // Brass ferrule collar + heavy bulbous padded dark-leather striker head (`fur`)
  drawEllipsoid(g, mHead[0] + 2, mHead[1] - 2, mHead[2], 2.2, 2.2, 2.2, P.brassBright, 'brass');
  drawCylinderZ(g, mHead[0], mHead[1], mHead[2] - 4, mHead[2] + 4, 4.2, P.leather, 'fur');
  drawEllipsoid(g, mHead[0], mHead[1], mHead[2] + 4, 3.8, 3.8, 2.0, P.leatherTan, 'fur');
  drawEllipsoid(g, mHead[0], mHead[1], mHead[2] - 4, 3.8, 3.8, 2.0, P.leatherTan, 'fur');

  // Curved bronze arena signal horn resting on front-left dais corner
  drawCylinderY(g, 11, 4, 7, 36, 2.4, P.charOakXY, 'timber');
  drawBeam6(g, [11, 8, 36], [22, 12, 34], 2.2, 0.9, P.bronzeBright, 'brass', { bendY: -2.0 });
  drawEllipsoid(g, 11, 8, 36, 2.6, 2.6, 1.8, P.brassBright, 'brass');

  return finishArena(id, g, ctx, {
    voxelSizeMeters: ARENA_VS,
    forbidStaticWater: true,
    polityId: 'marches_ironthorn',
  });
}

export const ARENA_B_BUILDERS = Object.freeze({
  arn_champion_victory_laurel_arch: buildChampionVictoryLaurelArch,
  arn_colosseum_bronze_war_gong: buildColosseumBronzeWarGong,
});
