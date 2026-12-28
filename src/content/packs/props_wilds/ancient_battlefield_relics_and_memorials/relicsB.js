/**
 * @file src/content/packs/props_wilds/ancient_battlefield_relics_and_memorials/relicsB.js
 * Ancient battlefield relics & fallen hero memorials 4-5:
 *   4. prop_bfl_cinder_shattered_titan_gauntlet   (volcanic_ashfall, cinder_abyss, vs=0.04m)
 *   5. prop_bfl_silverwoods_whispering_sword_glade (whispering_forest, concord_emerald_bough, vs=0.035m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids,
 * strictly <= 8 canonical materialKeys per asset, 6-connected LOD0 & LOD1.
 */

import {
  boxSafe,
  capColorHex,
  drawBeam6,
  drawCap,
  drawCylinderY,
  drawEllipsoid,
  drawFernTuft,
  drawHeavyChain6,
  drawOctaPad,
  finishRelic,
  hash2,
  hash3,
  makeCappedPaint,
  makeRelicGrid,
  setSafe,
} from './relicHelpers.js';

export const CINDER_VS = 0.04;
export const SILVERWOODS_VS = 0.035;

// ============================================================================
// 4. prop_bfl_cinder_shattered_titan_gauntlet
//    Monumental basalt-and-dark-iron ancient titan gauntlet jutting diagonally
//    from fractured volcanic slag, articulated armored knuckles, glowing ember
//    fissure runes (`emissive_rune`), heavy iron manacle & broken chain links
//    draped over forearm cuff.
//    Materials (7): stone, ashlar, soil, iron, forged_metal, brass, emissive_rune
// ============================================================================
export function buildCinderShatteredTitanGauntlet(ctx = {}) {
  const id = 'prop_bfl_cinder_shattered_titan_gauntlet';
  const mats = ['stone', 'ashlar', 'soil', 'iron', 'forged_metal', 'brass', 'emissive_rune'];
  const g = makeRelicGrid(94, 110, 90, CINDER_VS, mats);

  const P = {
    ash: makeCappedPaint('plaster', 0x3b3634, { plane: 'xz', variance: 0.14 }),
    ashWarm: makeCappedPaint('plaster', 0x5c4a3c, { plane: 'xz', variance: 0.14 }),
    basaltXY: makeCappedPaint('ashlar', 0x454652, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.14 }),
    basaltZY: makeCappedPaint('ashlar', 0x343844, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.14 }),
    basaltDark: makeCappedPaint('ashlar', 0x262930, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.13 }),
    armorStone: makeCappedPaint('ashlar', 0x545664, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.13 }),
    armorTop: makeCappedPaint('ashlar', 0x6b6f7d, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.12 }),
    forged: makeCappedPaint('metal', 0x3c4554, { variance: 0.12 }),
    forgedLit: makeCappedPaint('metal', 0x637085, { variance: 0.12 }),
    iron: makeCappedPaint('metal', 0x32363e, { variance: 0.12 }),
    ironHi: capColorHex(0x6e7580),
    brass: makeCappedPaint('metal', 0xb37f38, { variance: 0.06 }),
    brassBright: makeCappedPaint('metal', 0xd69f49, { variance: 0.05 }),
    emberCore: capColorHex(0xf09234),
    emberHot: capColorHex(0xf0cf62),
    emberDeep: capColorHex(0xc94222),
  };

  const cx = 44;
  const cz = 44;

  // 1. Fractured volcanic slag crater plinth grounded solidly at y = 0..16
  for (let dz = -38; dz <= 38; dz += 1) {
    for (let dx = -38; dx <= 38; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const spike = 1.0 + 0.1 * Math.sin(ang * 5 + 0.4) + 0.06 * Math.cos(ang * 7 - 0.8);
      const nd = Math.hypot(dx / (35 * spike), dz / (34 * spike));
      if (nd > 1.0) continue;
      const x = cx + dx;
      const z = cz + dz;
      // Raised blast crater rim around nd ~ 0.62
      const rim = Math.exp(-(((nd - 0.56) / 0.24) ** 2)) * 9;
      const core = Math.max(0, 1 - nd * 1.1) * 11;
      const cragH = Math.max(1, Math.round(3 + rim + core * 0.7 + hash2(Math.floor(x / 2), Math.floor(z / 2), 19) * 3));
      // Glowing radial ember fissure cracks radiating across the crater stone!
      const rayA = Math.abs(Math.sin(ang * 3 + 0.35));
      const isFissure = nd > 0.14 && nd < 0.72 && rayA < 0.085;
      for (let y = 0; y <= cragH; y += 1) {
        if (isFissure && y >= cragH - 2) {
          setSafe(g, x, y, z, y === cragH ? P.emberHot : P.emberCore, 'emissive_rune');
        } else if (y === cragH && (nd > 0.78 || hash2(x, z, 53) > 0.65)) {
          setSafe(g, x, y, z, hash2(x, z, 71) > 0.5 ? P.ashWarm : P.ash, 'soil');
        } else {
          setSafe(g, x, y, z, y <= 2 ? P.basaltDark : (Math.abs(dz) > Math.abs(dx) ? P.basaltXY : P.basaltZY), 'stone');
        }
      }
    }
  }
  // Dramatic jutting radial fractured basalt slag shards encircling the impact pit
  const shards = [
    [-22, 16, 10, 6, -0.35, 0.2],
    [21, 14, 12, 7, 0.32, 0.25],
    [-16, -20, 11, 6, -0.25, -0.32],
    [19, -18, 13, 6, 0.28, -0.26],
    [4, 24, 9, 6, 0.08, 0.36],
  ];
  for (const [sx, sz, h, rBase, tx, tz] of shards) {
    for (let y = 1; y <= h; y += 1) {
      const t = y / h;
      const rad = Math.max(2, rBase * (1 - t * 0.68));
      drawCap(g, cx + sx + y * tx, y + 3, cz + sz + y * tz, rad, y < 5 ? P.basaltDark : P.basaltXY, 'stone');
    }
  }

  // 2. Monumental tilted titan armored forearm / vambrace jutting out diagonally!
  // Base anchored deeply into center crater, climbing up-right-front toward y = 52
  const wristBase = [cx - 4, 10, cz - 2];
  const wristTop = [cx + 8, 52, cz + 6];
  const armSteps = 44;
  for (let i = 0; i <= armSteps; i += 1) {
    const t = i / armSteps;
    const ax = wristBase[0] + (wristTop[0] - wristBase[0]) * t;
    const ay = wristBase[1] + (wristTop[1] - wristBase[1]) * t;
    const az = wristBase[2] + (wristTop[2] - wristBase[2]) * t;
    // Slight flare toward upper elbow cuff & taper slightly into wrist
    const rx = 12.2 - t * 1.4 + Math.sin(t * Math.PI) * 1.6;
    const rz = 10.6 - t * 1.2 + Math.sin(t * Math.PI) * 1.2;
    const irx = Math.ceil(rx + 1);
    const irz = Math.ceil(rz + 1);
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1 || nz > 1 || nx + nz > 1.68) continue;
        // Dramatic battle-cleave gash into outer left vambrace wall exposing glowing rune core!
        const isCleave = i >= 16 && i <= 29 && dx < -5 && Math.abs(dz) <= 5;
        if (isCleave && Math.abs(dx) > 9) continue;
        const isSeam = (i % 11 === 0 || i % 11 === 1);
        const isRuneVein = (isCleave && dx <= -6) || (Math.abs(dz) <= 1 && dx > 4 && i >= 8 && i <= 38) || (i === 24 && Math.abs(dx) <= 9 && nz > 0.78);
        const isBrassTrim = i >= 38 && i <= 41 && (nx > 0.85 || nz > 0.85 || nx + nz > 1.54);
        const isSpine = Math.abs(dx) <= 2 && dz < -rz * 0.72;
        let col = P.armorStone;
        let mat = 'ashlar';
        if (isRuneVein) {
          col = (i % 3 === 0) ? P.emberHot : P.emberCore;
          mat = 'emissive_rune';
        } else if (isBrassTrim) {
          col = P.brassBright;
          mat = 'brass';
        } else if (isSpine) {
          col = P.forgedLit;
          mat = 'forged_metal';
        } else if (isSeam) {
          col = P.forged;
          mat = 'forged_metal';
        } else if (nx > 0.84 && nz > 0.35) {
          col = P.forged;
          mat = 'forged_metal';
        }
        setSafe(g, ax + dx, ay, az + dz, col, mat);
      }
    }
  }
  // Raised projecting armored dorsal blade fin along the outer forearm back
  drawBeam6(g, [cx - 4, 18, cz - 12], [cx + 8, 50, cz - 6], 2.8, 2.2, P.forgedLit, 'forged_metal');
  // Brass rivets lining the upper forearm wrist collar
  for (let angDeg = 0; angDeg < 360; angDeg += 45) {
    const rad = (angDeg * Math.PI) / 180;
    const rx = Math.round(wristTop[0] + Math.cos(rad) * 11.2);
    const rz = Math.round(wristTop[2] + Math.sin(rad) * 9.8);
    boxSafe(g, rx - 1, wristTop[1] - 3, rz - 1, rx + 1, wristTop[1] - 1, rz + 1, P.brassBright, 'brass');
  }

  // 3. Articulated titanic palm & metacarpal knuckle block (y = 52..74)
  const palmCenter = [wristTop[0] + 3, wristTop[1] + 10, wristTop[2] + 2];
  for (let dy = -9; dy <= 11; dy += 1) {
    const t = (dy + 9) / 20;
    const rx = 11.5 + t * 3.8;
    const rz = 6.8 + Math.sin(t * Math.PI) * 1.8;
    const driftX = dy * 0.22;
    const driftZ = dy * 0.14;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1 || nz > 1 || nx + nz > 1.7) continue;
        const isDorsalPlate = dz < -rz * 0.55;
        const isRuneCrest = dz <= -rz * 0.72 && (Math.abs(dx) <= 1.5 || (Math.abs(dy - 2) <= 1.5 && Math.abs(dx) <= 8));
        const isPalmFissure = dz >= rz * 0.68 && (Math.abs(dx + dy * 0.25) <= 1.3 || (Math.abs(dy - 3) <= 1.2 && Math.abs(dx) <= 6));
        const isKnuckleRidge = dy >= 8 && Math.abs(dx) <= rx - 1 && (dz <= -2 || dy === 11);
        let col = P.forged;
        let mat = 'forged_metal';
        if (isRuneCrest || isPalmFissure) {
          col = (Math.abs(dx) < 2) ? P.emberHot : P.emberCore;
          mat = 'emissive_rune';
        } else if (isKnuckleRidge) {
          col = P.forgedLit;
          mat = 'forged_metal';
        } else if (isDorsalPlate) {
          col = P.armorStone;
          mat = 'ashlar';
        } else if (dy <= -6) {
          col = P.brass;
          mat = 'brass';
        }
        setSafe(g, palmCenter[0] + driftX + dx, palmCenter[1] + dy, palmCenter[2] + driftZ + dz, col, mat);
      }
    }
  }
  // Glowing dorsal & front palm ember sigil bezel rings
  boxSafe(g, palmCenter[0] - 4, palmCenter[1] - 2, palmCenter[2] - 8, palmCenter[0] + 4, palmCenter[1] + 5, palmCenter[2] - 6, P.brass, 'brass');
  boxSafe(g, palmCenter[0] - 2, palmCenter[1] - 1, palmCenter[2] - 9, palmCenter[0] + 2, palmCenter[1] + 4, palmCenter[2] - 7, P.emberHot, 'emissive_rune');
  boxSafe(g, palmCenter[0] - 2, palmCenter[1] - 1, palmCenter[2] + 6, palmCenter[0] + 3, palmCenter[1] + 4, palmCenter[2] + 8, P.emberCore, 'emissive_rune');
  boxSafe(g, palmCenter[0] - 1, palmCenter[1], palmCenter[2] + 7, palmCenter[0] + 2, palmCenter[1] + 3, palmCenter[2] + 8, P.emberHot, 'emissive_rune');

  // 4. Five articulated clawed titan fingers arching skyward in a clutching grasp!
  const fingers = [
    // [baseOffset, joints[], radius]
    { pts: [[-10, 10, 1], [-14, 21, 5], [-12, 31, 11], [-8, 36, 17]], r: 3.1 }, // Index
    { pts: [[-2, 12, 2], [-3, 25, 6], [0, 35, 13], [3, 41, 19]], r: 3.4 },    // Middle (tallest apex!)
    { pts: [[6, 11, 2], [8, 22, 6], [10, 31, 12], [11, 35, 18]], r: 3.1 },     // Ring
    { pts: [[13, 8, 1], [16, 17, 5], [17, 25, 10], [15, 28, 15]], r: 2.6 },   // Pinky
    { pts: [[-12, -3, 4], [-21, 4, 10], [-22, 14, 16], [-15, 20, 20]], r: 3.2 }, // Thumb clutching inward
  ];
  for (const f of fingers) {
    const wp = f.pts.map(([ox, oy, oz]) => [
      palmCenter[0] + ox + 2,
      palmCenter[1] + oy,
      palmCenter[2] + oz + 1,
    ]);
    for (let s = 0; s < wp.length - 1; s += 1) {
      const r0 = f.r * (1 - s * 0.14);
      const r1 = f.r * (1 - (s + 1) * 0.14);
      const isTip = s === wp.length - 2;
      // Armored knuckle plate collar at each joint
      drawEllipsoid(g, wp[s][0], wp[s][1], wp[s][2], r0 + 0.9, r0 + 0.6, r0 + 0.9, P.forgedLit, 'forged_metal');
      // Brass knuckle ring accent on proximal joint
      if (s === 0) {
        drawEllipsoid(g, wp[s][0], wp[s][1] - 1, wp[s][2] - 1, r0 + 0.6, 1.4, r0 + 0.6, P.brass, 'brass');
      }
      // Phalanx armor shaft
      drawBeam6(g, wp[s], wp[s + 1], r0, isTip ? r1 * 0.6 : r1, isTip ? P.forgedLit : P.armorStone, isTip ? 'forged_metal' : 'ashlar');
      // Glowing ember fissure dot on middle knuckle seam
      if (s === 1) {
        boxSafe(g, wp[s][0] - 1, wp[s][1] - 1, wp[s][2] - Math.ceil(r0) - 1, wp[s][0] + 1, wp[s][1] + 1, wp[s][2] - Math.ceil(r0) + 1, P.emberCore, 'emissive_rune');
      }
    }
    // Sharp beveled talon claw tip!
    const tip = wp[wp.length - 1];
    boxSafe(g, tip[0] - 1, tip[1] - 1, tip[2] - 1, tip[0] + 1, tip[1] + 2, tip[2] + 2, P.forgedLit, 'forged_metal');
  }

  // 5. Heavy iron manacle cuff clasped snugly around forearm wrist & draped chains!
  const manacleY = 39;
  const mx = wristBase[0] + (wristTop[0] - wristBase[0]) * 0.69;
  const mz = wristBase[2] + (wristTop[2] - wristBase[2]) * 0.69;
  for (let y = manacleY - 3; y <= manacleY + 3; y += 1) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const ox = Math.cos(rad) * 13.6;
      const oz = Math.sin(rad) * 12.1;
      boxSafe(g, mx + ox - 1, y, mz + oz - 1, mx + ox + 1, y, mz + oz + 1, (y === manacleY - 3 || y === manacleY + 3) ? P.ironHi : P.iron, 'iron');
    }
  }
  // Massive bolted padlock plate on front of manacle
  boxSafe(g, mx - 4, manacleY - 4, mz + 11, mx + 4, manacleY + 4, mz + 15, P.iron, 'iron');
  boxSafe(g, mx - 2, manacleY - 2, mz + 14, mx + 2, manacleY + 2, mz + 16, P.brassBright, 'brass');

  // Heavy iron chain draping downward from front shackle into volcanic crater floor!
  drawHeavyChain6(g, [
    [mx + 2, manacleY - 3, mz + 14],
    [mx + 10, manacleY - 12, mz + 19],
    [mx + 17, 17, mz + 21],
    [mx + 22, 9, mz + 20],
    [mx + 24, 5, mz + 16],
    [mx + 18, 4, mz + 11],
  ], P.iron, 0x767d88, 'iron', 1.45);

  // Secondary snapped shorter chain draped over left cuff forward onto basalt rim!
  drawHeavyChain6(g, [
    [mx - 12, manacleY - 1, mz + 5],
    [mx - 20, 31, mz + 10],
    [mx - 24, 21, mz + 14],
    [mx - 24, 13, mz + 16],
    [mx - 20, 8, mz + 17],
  ], P.iron, 0x767d88, 'iron', 1.5);

  // Subtle brass seal band on lower forearm emerging from crater
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const ox = Math.cos(rad) * 13.0;
    const oz = Math.sin(rad) * 11.4;
    setSafe(g, wristBase[0] + 2 + ox, 19, wristBase[2] + 1 + oz, P.brass, 'brass');
    setSafe(g, wristBase[0] + 2 + ox, 20, wristBase[2] + 1 + oz, P.brass, 'brass');
  }

  return finishRelic(id, g, ctx);
}

// ============================================================================
// 5. prop_bfl_silverwoods_whispering_sword_glade
//    Ancient mossy runestone ring cradling a silverwood-entwined runeblade
//    beneath an arched flowering briar-and-branch canopy, flanked by twin
//    carved jade vigil stones (`emissive_rune`) and woodland fern tufts.
//    Materials (8): soil, stone, ashlar, timber, foliage, iron, brass, emissive_rune
// ============================================================================
export function buildSilverwoodsWhisperingSwordGlade(ctx = {}) {
  const id = 'prop_bfl_silverwoods_whispering_sword_glade';
  const mats = ['soil', 'stone', 'ashlar', 'timber', 'foliage', 'iron', 'brass', 'emissive_rune'];
  const g = makeRelicGrid(100, 108, 94, SILVERWOODS_VS, mats);

  const P = {
    soil: makeCappedPaint('plaster', 0x453525, { plane: 'xz', variance: 0.08 }),
    soilDark: makeCappedPaint('plaster', 0x302418, { plane: 'xz', variance: 0.08 }),
    moss: makeCappedPaint('plaster', 0x3a6a38, { plane: 'xz', variance: 0.07 }),
    mossBright: makeCappedPaint('plaster', 0x568d4a, { plane: 'xz', variance: 0.06 }),
    fernDark: capColorHex(0x2d5e37),
    fernLight: capColorHex(0x64a353),
    canopyDeep: capColorHex(0x275137),
    canopyMid: capColorHex(0x417a48),
    canopyLit: capColorHex(0x6aa65c),
    blossomWhite: capColorHex(0xe2dce6),
    blossomRose: capColorHex(0xd689a3),
    blossomLilac: capColorHex(0xb49cd9),
    stoneXY: makeCappedPaint('ashlar', 0x6f7572, { plane: 'xy', courseH: 6, blockW: 9, variance: 0.08 }),
    stoneZY: makeCappedPaint('ashlar', 0x626966, { plane: 'zy', courseH: 6, blockW: 9, variance: 0.08 }),
    stoneDark: makeCappedPaint('ashlar', 0x4c5350, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.09 }),
    ashlarPale: makeCappedPaint('ashlar', 0xa8ada7, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.06 }),
    ashlarTop: makeCappedPaint('ashlar', 0xbfc4bd, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.05 }),
    silverBark: makeCappedPaint('timber', 0xc2c0b4, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    silverKnot: makeCappedPaint('timber', 0x76746b, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.08 }),
    vine: capColorHex(0x4e7e46),
    steel: makeCappedPaint('metal', 0xb6cad8, { variance: 0.05 }),
    steelEdge: makeCappedPaint('metal', 0xd8e4ec, { variance: 0.04 }),
    steelDark: makeCappedPaint('metal', 0x5c7282, { variance: 0.06 }),
    brass: makeCappedPaint('metal', 0xcba64c, { variance: 0.05 }),
    brassBright: makeCappedPaint('metal', 0xe2c770, { variance: 0.04 }),
    jadeGlow: capColorHex(0x52dfa6),
    jadeBright: capColorHex(0xa8eed0),
  };

  const cx = 49;
  const cz = 46;

  // 1. Lush mossy woodland glade floor mound grounded cleanly at y = 0..4
  for (let dz = -38; dz <= 38; dz += 1) {
    for (let dx = -40; dx <= 40; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.07 * Math.sin(ang * 3 + 0.5) + 0.04 * Math.cos(ang * 5 - 1.2);
      const nd = Math.hypot(dx / (37.5 * wobble), dz / (35.5 * wobble));
      if (nd > 1.0) continue;
      const x = cx + dx;
      const z = cz + dz;
      const h = nd < 0.45 ? 4 : nd < 0.74 ? 3 : nd < 0.9 ? 2 : 1;
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const col = hash2(x, z, 37) > 0.42 ? P.mossBright : P.moss;
          setSafe(g, x, y, z, col, 'foliage');
        } else {
          setSafe(g, x, y, z, y === 0 ? P.soilDark : P.soil, 'soil');
        }
      }
    }
  }

  // 2. Stepped circular pale-silver altar plinth cradling the runeblade (y = 3..14)
  drawOctaPad(g, cx, 3, 7, cz, 16, 15, P.stoneDark, 'stone', 0.72);
  drawOctaPad(g, cx, 7, 11, cz, 11.5, 11, P.ashlarPale, 'ashlar', 0.7);
  drawOctaPad(g, cx, 11, 14, cz, 7.8, 7.4, P.ashlarTop, 'ashlar', 0.68);
  // Subtle mossy drapery across lower altar step corners
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.4;
    const mx = Math.round(cx + Math.cos(ang) * 13);
    const mz = Math.round(cz + Math.sin(ang) * 12);
    boxSafe(g, mx - 2, 7, mz - 2, mx + 2, 8, mz + 2, P.mossBright, 'foliage');
  }

  // 3. Ring of 7 weathered leaning moss-capped perimeter runestones
  const stones = [
    { ang: -Math.PI * 0.85, h: 30, w: 6, r: 28, tilt: 0.1 },
    { ang: -Math.PI * 0.62, h: 36, w: 7, r: 29, tilt: -0.06 },
    { ang: -Math.PI * 0.38, h: 34, w: 7, r: 29, tilt: 0.08 },
    { ang: -Math.PI * 0.14, h: 28, w: 6, r: 28, tilt: -0.09 },
    { ang: Math.PI * 0.18, h: 22, w: 5, r: 27, tilt: 0.07 },
    { ang: Math.PI * 0.82, h: 24, w: 5, r: 27, tilt: -0.08 },
  ];
  for (let si = 0; si < stones.length; si += 1) {
    const st = stones[si];
    const bx = cx + Math.cos(st.ang) * st.r;
    const bz = cz + Math.sin(st.ang) * st.r;
    const dirX = -Math.sin(st.ang);
    const dirZ = Math.cos(st.ang);
    const radX = Math.cos(st.ang);
    const radZ = Math.sin(st.ang);
    for (let y = 2; y <= st.h; y += 1) {
      const t = y / st.h;
      const hw = st.w * (1 - t * 0.34);
      const sx = bx - radX * (y * st.tilt);
      const sz = bz - radZ * (y * st.tilt);
      for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u += 1) {
        for (let d = -2; d <= 2; d += 1) {
          const wx = sx + dirX * u + radX * d;
          const wz = sz + dirZ * u + radZ * d;
          const isRune = d === -2 && Math.abs(u) <= 1 && y >= 10 && y <= st.h - 7 && ((y % 5) < 3);
          const isMossCap = y >= st.h - 2;
          setSafe(g, wx, y, wz, isRune ? P.jadeGlow : (isMossCap ? P.mossBright : (d < 0 ? P.stoneXY : P.stoneZY)), isRune ? 'emissive_rune' : (isMossCap ? 'foliage' : 'stone'));
        }
      }
    }
  }

  // 4. Twin carved jade vigil lantern monoliths flanking the front entry threshold!
  for (const side of [-1, 1]) {
    const vx = cx + side * 20;
    const vz = cz + 21;
    // Stepped pale ashlar pedestal grounded into moss
    drawOctaPad(g, vx, 1, 7, vz, 5.4, 5.4, P.stoneDark, 'stone', 0.65);
    drawOctaPad(g, vx, 7, 13, vz, 4.2, 4.2, P.ashlarPale, 'ashlar', 0.65);
    // Deep recessed glowing carved jade lantern core (3x6x3 for vivid LOD0/LOD1 glow!)
    boxSafe(g, vx - 2, 13, vz - 2, vx + 2, 20, vz + 2, P.jadeGlow, 'emissive_rune');
    boxSafe(g, vx - 1, 14, vz - 1, vx + 1, 19, vz + 1, P.jadeBright, 'emissive_rune');
    // 4 carved ashlar corner mullions
    for (const sx of [-2, 2]) {
      for (const sz of [-2, 2]) {
        boxSafe(g, vx + sx, 13, vz + sz, vx + sx, 21, vz + sz, P.ashlarPale, 'ashlar');
      }
    }
    // Tiered tapered capstone roof crowned with moss tuft
    drawOctaPad(g, vx, 21, 23, vz, 5.6, 5.6, P.ashlarTop, 'ashlar', 0.65);
    drawOctaPad(g, vx, 23, 25, vz, 3.8, 3.8, P.ashlarPale, 'ashlar', 0.65);
    boxSafe(g, vx - 1, 25, vz - 1, vx + 1, 27, vz + 1, P.mossBright, 'foliage');
    drawCap(g, vx, 26, vz, 2.2, P.moss, 'foliage');
  }

  // 5. Heroic elven runeblade planted vertically at glade center (slight lean!)
  const swX = cx;
  const swZ = cz;
  const bladeH = 44;
  for (let i = 0; i <= bladeH; i += 1) {
    const t = i / bladeH;
    const by = 14 + i;
    const bx = swX + t * 2.2;
    const halfW = t < 0.15 ? 2.4 + (t / 0.15) * 1.1 : (t < 0.8 ? 3.5 : 3.5 - ((t - 0.8) / 0.2) * 0.8);
    for (let u = -4; u <= 4; u += 1) {
      if (Math.abs(u) > halfW) continue;
      const isEdge = Math.abs(u) >= halfW - 0.9;
      const isRune = Math.abs(u) <= 0.8 && i >= 6 && i <= 36;
      const col = isRune ? P.jadeBright : (isEdge ? P.steelEdge : P.steel);
      const mat = isRune ? 'emissive_rune' : 'iron';
      // 2 voxels deep in Z so central luminous rune groove & steel edges survive LOD1!
      setSafe(g, bx + u, by, swZ, col, mat);
      setSafe(g, bx + u, by, swZ + 1, col, mat);
    }
  }
  // Sweeping gilded leaf-wing crossguard
  const gy = 14 + bladeH;
  const gx = swX + 2.2;
  drawBeam6(g, [gx - 11, gy + 4, swZ], [gx, gy - 1, swZ], 1.5, 2.0, P.brassBright, 'brass', { bendY: -2 });
  drawBeam6(g, [gx, gy - 1, swZ], [gx + 11, gy + 4, swZ], 2.0, 1.5, P.brassBright, 'brass', { bendY: -2 });
  boxSafe(g, gx - 2, gy - 2, swZ - 1, gx + 2, gy + 3, swZ + 2, P.brass, 'brass');
  boxSafe(g, gx - 1, gy, swZ - 2, gx + 1, gy + 2, swZ + 3, P.jadeGlow, 'emissive_rune');
  // Spiral silver-wrapped elven grip & crescent-jade pommel
  drawBeam6(g, [gx, gy + 2, swZ], [gx + 1, gy + 15, swZ], 1.5, 1.4, P.silverBark, 'timber');
  for (let k = 4; k <= 12; k += 4) {
    boxSafe(g, gx - 1, gy + k, swZ - 1, gx + 2, gy + k + 1, swZ + 2, P.brass, 'brass');
  }
  drawEllipsoid(g, gx + 1, gy + 18, swZ, 2.8, 3.0, 2.2, P.brassBright, 'brass');
  boxSafe(g, gx, gy + 17, swZ - 2, gx + 2, gy + 19, swZ + 2, P.jadeBright, 'emissive_rune');

  // 6. Silverwood roots & living vines helically cradling lower altar & blade base (leaving upper jade rune fuller clear!)
  for (let strand = 0; strand < 2; strand += 1) {
    const pts = [];
    for (let s = 0; s <= 14; s += 1) {
      const t = s / 14;
      const ang = strand * Math.PI + t * Math.PI * 1.9;
      const rad = 11.5 * (1 - t * 0.68) + (t > 0.72 ? 1.4 : 0);
      pts.push([
        cx + Math.cos(ang) * rad + (t * 1.1),
        6 + t * 28,
        cz + Math.sin(ang) * rad,
      ]);
    }
    for (let i = 0; i < pts.length - 1; i += 1) {
      drawBeam6(g, pts[i], pts[i + 1], 1.45 - i * 0.03, 1.35 - i * 0.03, (x, y) => ((y % 7) === 0 ? P.silverKnot : P.silverBark), 'timber');
      if (i % 4 === 2 && i > 2) {
        const [lx, ly, lz] = pts[i];
        boxSafe(g, lx - 1, ly, lz - 1, lx + 2, ly + 2, lz + 2, i % 8 === 2 ? P.blossomWhite : P.canopyLit, 'foliage');
      }
    }
  }

  // 7. Soaring arched flowering silverwood briar-and-branch canopy framing the glade!
  const leftTrunk = [
    [cx - 29, 2, cz - 14],
    [cx - 33, 28, cz - 15],
    [cx - 30, 56, cz - 12],
    [cx - 19, 79, cz - 8],
    [cx - 2, 91, cz - 5],
  ];
  const rightTrunk = [
    [cx + 30, 2, cz - 12],
    [cx + 34, 30, cz - 13],
    [cx + 29, 57, cz - 10],
    [cx + 18, 79, cz - 6],
    [cx + 2, 90, cz - 4],
  ];
  for (const trunk of [leftTrunk, rightTrunk]) {
    for (let i = 0; i < trunk.length - 1; i += 1) {
      const r0 = 5.4 - i * 0.82;
      const r1 = 5.0 - (i + 1) * 0.8;
      drawBeam6(g, trunk[i], trunk[i + 1], r0, Math.max(1.8, r1), (x, y) => ((y % 9) < 2 ? P.silverKnot : P.silverBark), 'timber');
    }
    // Spreading gnarled buttress roots grounded tightly into y = 0..4
    const rootBase = trunk[0];
    const side = rootBase[0] < cx ? -1 : 1;
    drawBeam6(g, [rootBase[0], 11, rootBase[2]], [rootBase[0] - side * 8, 2, rootBase[2] + 9], 2.9, 1.8, P.silverBark, 'timber');
    drawBeam6(g, [rootBase[0], 10, rootBase[2]], [rootBase[0] + side * 6, 2, rootBase[2] - 8], 2.7, 1.8, P.silverBark, 'timber');
  }
  // Forward curling briar branch spurs arching gently toward the viewer
  drawBeam6(g, [cx - 24, 67, cz - 10], [cx - 16, 77, cz + 10], 2.4, 1.5, P.silverBark, 'timber');
  drawBeam6(g, [cx + 23, 66, cz - 9], [cx + 15, 76, cz + 11], 2.4, 1.5, P.silverBark, 'timber');

  // Continuous overlapping cathedral woodland canopy cushions crowning the silverwood arch!
  const boughs = [
    [-27, 67, -11, 13, 8.0, 12],
    [-20, 77, -9, 14, 8.5, 12],
    [-10, 86, -6, 15, 9.0, 13],
    [0, 91, -4, 17, 9.5, 14],
    [10, 86, -5, 15, 9.0, 13],
    [20, 77, -8, 14, 8.5, 12],
    [26, 66, -9, 13, 8.0, 12],
    [-16, 77, 9, 11, 6.5, 10],
    [15, 76, 10, 11, 6.5, 10],
    [-4, 88, 7, 12, 6.5, 10],
    [5, 88, 6, 11, 6.5, 9],
  ];
  for (let bi = 0; bi < boughs.length; bi += 1) {
    const [ox, oy, oz, rx, ry, rz] = boughs[bi];
    const bcx = cx + ox;
    const bcy = oy;
    const bcz = cz + oz;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          const waveFuzz = 0.94 + 0.08 * Math.sin(dx * 0.6 + dz * 0.5 + bi) + 0.04 * Math.cos(dy * 0.7 - bi);
          if (nd > waveFuzz) continue;
          const blossomRoll = hash3(Math.floor((bcx + dx) / 2), Math.floor((bcy + dy) / 2), Math.floor((bcz + dz) / 2), 137);
          let col = dy < -2 ? P.canopyDeep : (dy > 2 ? P.canopyLit : P.canopyMid);
          if (dy > -1 && nd > 0.54 && blossomRoll > 0.82) {
            col = blossomRoll > 0.93 ? P.blossomRose : (blossomRoll > 0.88 ? P.blossomLilac : P.blossomWhite);
          }
          setSafe(g, bcx + dx, bcy + dy, bcz + dz, col, 'foliage');
        }
      }
    }
  }
  // Subtle trailing briar vines hanging symmetrically down the arch inner shoulders
  for (const [vx, vy, vz, len] of [
    [cx - 18, 73, cz - 1, 16],
    [cx + 17, 72, cz - 1, 15],
    [cx - 11, 80, cz + 7, 11],
    [cx + 11, 79, cz + 8, 12],
  ]) {
    for (let dy = 0; dy <= len; dy += 1) {
      const sway = Math.round(Math.sin(dy * 0.45) * 0.8);
      boxSafe(g, vx + sway, vy - dy, vz, vx + sway + 1, vy - dy, vz + 1, dy % 5 === 0 ? P.blossomWhite : P.vine, 'foliage');
    }
  }

  // 8. Six lush radial woodland fern tufts framing the glade stones
  const ferns = [
    [cx - 29, 2, cz + 14, 6, 10, 8],
    [cx + 28, 2, cz + 14, 6, 10, 8],
    [cx - 16, 2, cz + 29, 5, 9, 7],
    [cx + 16, 2, cz + 28, 5, 9, 7],
    [cx - 22, 2, cz - 24, 6, 11, 9],
    [cx + 21, 2, cz - 23, 6, 11, 9],
  ];
  for (let i = 0; i < ferns.length; i += 1) {
    const [fx, fy, fz, fronds, reach, height] = ferns[i];
    drawFernTuft(g, fx, fy, fz, P.fernDark, P.fernLight, fronds, reach, height, 61 + i * 11);
  }

  return finishRelic(id, g, ctx);
}

export const RELICS_B_BUILDERS = Object.freeze({
  prop_bfl_cinder_shattered_titan_gauntlet: buildCinderShatteredTitanGauntlet,
  prop_bfl_silverwoods_whispering_sword_glade: buildSilverwoodsWhisperingSwordGlade,
});
