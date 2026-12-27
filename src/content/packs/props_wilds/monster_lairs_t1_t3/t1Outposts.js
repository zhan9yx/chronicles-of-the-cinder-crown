/**
 * @file src/content/packs/props_wilds/monster_lairs_t1_t3/t1Outposts.js
 * 5 Tier-1 Monster Lair Outpost structures (compact 2.2m-4.5m footprints).
 * Zero Three.js imports, zero matte_voxel, strictly grounded at y = 0.
 */

import {
  drawBanner,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawChain,
  drawGroundPad,
  drawHangingLantern,
  drawRockMound,
  drawRopeLashing,
  drawSkull,
  finishLair,
  hash2,
  hash3,
  makeLairGrid,
  makePalettes,
  mixHex,
} from './lairBuilders.js';

/**
 * 1. `mlair_t1_goblin_scrap_watchpost`
 * Skewed lashed-timber tripod sentry post (~4.2m tall) with patched plank platform,
 * knotted rope ladder, crooked bone awning, and dangling iron-kettle alarm bell.
 */
export function buildGoblinScrapWatchpost(ctx = {}) {
  const id = 'mlair_t1_goblin_scrap_watchpost';
  const VS = 0.03125;
  const g = makeLairGrid(98, 144, 98, VS, [
    'timber', 'endgrain', 'stone', 'thatch', 'fabric', 'fur', 'plaster', 'iron', 'brass', 'soil', 'emissive_rune',
  ]);
  const P = makePalettes();
  const cx = 49;
  const cz = 49;

  // Compact packed-dirt & scattered scrap-rock footing pad
  drawGroundPad(g, cx, cz, 40, 40, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mud,
    pebbleColorFn: P.stoneXY,
    seed: 13,
  });

  // Three splayed asymmetric tripod timber legs anchored with boulders
  const feet = [
    [cx - 32, 0, cz + 26],
    [cx + 31, 0, cz + 22],
    [cx + 2, 0, cz - 32],
  ];
  const apexes = [
    [cx + 4, 118, cz - 2],
    [cx - 5, 114, cz - 5],
    [cx + 1, 122, cz + 6],
  ];
  for (let i = 0; i < 3; i += 1) {
    drawRockMound(g, feet[i][0], 1, feet[i][2], 7.5, 5.5, 7.0, P.stoneDark, { seed: 20 + i * 7 });
    drawBeam(g, feet[i], apexes[i], 2.7, 1.9, i === 1 ? P.barkZY : P.barkXY, 'timber', {
      bendX: (i - 1) * 1.4,
      bendZ: i === 2 ? -1.2 : 1.0,
      knotAmp: 0.55,
      seed: i * 3,
    });
    // Endgrain top cut cap
    drawCap(g, apexes[i][0], apexes[i][1] + 1, apexes[i][2], 1.7, P.endgrain, 'endgrain');
  }

  // Helper to sample position along tripod leg i at height y
  const legAtY = (i, y) => {
    const t = Math.max(0, Math.min(1, y / apexes[i][1]));
    return [
      Math.round(feet[i][0] + (apexes[i][0] - feet[i][0]) * t),
      y,
      Math.round(feet[i][2] + (apexes[i][2] - feet[i][2]) * t),
    ];
  };

  // Lower & mid lashed horizontal braces + skewed X-struts
  for (const braceY of [28, 54, 76]) {
    for (let i = 0; i < 3; i += 1) {
      const a = legAtY(i, braceY);
      const b = legAtY((i + 1) % 3, braceY + (i === 0 ? 2 : -1));
      drawBeam(g, a, b, 1.45, 1.35, P.barkDark, 'timber');
      drawRopeLashing(g, a[0], a[1], a[2], 3.0, 3, P.rope, 'thatch');
    }
  }
  drawBeam(g, legAtY(0, 28), legAtY(1, 54), 1.05, 1.0, P.barkDark, 'timber');
  drawBeam(g, legAtY(1, 28), legAtY(0, 54), 1.05, 1.0, P.barkDark, 'timber');
  drawBeam(g, legAtY(1, 54), legAtY(2, 76), 1.05, 1.0, P.barkDark, 'timber');

  // Heavy rope binding at tripod crossing (y=98..108)
  drawRopeLashing(g, cx, 102, cz, 5.2, 5, P.rope, 'thatch');

  // Patched plank sentry platform at y=78..81
  const platY = 78;
  for (let px = -24; px <= 24; px += 5) {
    const overhang = (Math.abs(px) % 3 === 0) ? 2 : 0;
    const zLen = 22 + overhang + (hash2(px, 1, 7) > 0.5 ? 2 : -1);
    const pCol = (px & 4) === 0 ? P.plankXZ : P.barkXY;
    g.box(cx + px, platY, cz - zLen, cx + Math.min(25, px + 3), platY + 2, cz + zLen, pCol, 'timber');
  }
  // Sub-deck cross-joists
  g.box(cx - 24, platY - 3, cz - 14, cx + 24, platY - 1, cz - 11, P.barkDark, 'timber');
  g.box(cx - 24, platY - 3, cz + 11, cx + 24, platY - 1, cz + 14, P.barkDark, 'timber');
  // Patchwork scrap metal corner plate on platform edge
  g.box(cx + 12, platY + 3, cz + 10, cx + 22, platY + 3, cz + 20, P.ironRust, 'iron');

  // Crooked mismatched parapet rails around platform (leave front-left opening for rope ladder)
  const posts = [
    [cx - 22, cz - 20], [cx + 22, cz - 20], [cx + 22, cz + 20], [cx - 22, cz + 20],
    [cx, cz - 20],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 1, platY + 2, pz - 1, px + 1, platY + 20 + (px % 3), pz + 1, P.barkXY, 'timber');
    drawCap(g, px, platY + 21 + (px % 3), pz, 1.3, P.endgrain, 'endgrain');
  }
  drawBeam(g, [cx - 22, platY + 12, cz - 20], [cx + 22, platY + 13, cz - 20], 1.1, 1.0, P.plankXY, 'timber');
  drawBeam(g, [cx + 22, platY + 11, cz - 20], [cx + 22, platY + 14, cz + 20], 1.1, 1.0, P.plankXY, 'timber');
  drawBeam(g, [cx - 22, platY + 13, cz + 20], [cx - 22, platY + 12, cz - 20], 1.1, 1.0, P.plankXY, 'timber');
  // Front-right rail + warning shield board
  drawBeam(g, [cx + 2, platY + 12, cz + 20], [cx + 22, platY + 11, cz + 20], 1.2, 1.1, P.barkDark, 'timber');
  g.box(cx + 6, platY + 4, cz + 21, cx + 19, platY + 16, cz + 22, P.hideOchre, 'fur');
  g.box(cx + 11, platY + 6, cz + 23, cx + 14, platY + 14, cz + 23, P.bone, 'plaster');

  // Knotted rope ladder descending from platform front-left gap down to ground
  const ladX0 = cx - 15;
  const ladX1 = cx - 5;
  const ladTopZ = cz + 20;
  const ladBotZ = cz + 29;
  drawBeam(g, [ladX0, platY + 2, ladTopZ], [ladX0, 1, ladBotZ], 0.7, 0.7, P.rope, 'thatch', { bendZ: 1.5 });
  drawBeam(g, [ladX1, platY + 2, ladTopZ], [ladX1, 1, ladBotZ], 0.7, 0.7, P.rope, 'thatch', { bendZ: 1.5 });
  for (let ry = 8; ry <= platY - 4; ry += 9) {
    const t = 1 - (ry - 1) / (platY + 1);
    const rz = Math.round(ladTopZ + (ladBotZ - ladTopZ) * t + Math.sin((1 - t) * Math.PI) * 1.5);
    g.box(ladX0, ry, rz, ladX1, ry + 1, rz + 1, P.plankXY, 'timber');
    // Rope knots at rung ends
    g.set(ladX0 - 1, ry, rz, 0x8f7448, 'thatch');
    g.set(ladX1 + 1, ry, rz, 0x8f7448, 'thatch');
  }

  // Crooked bone-framed patched hide awning slanting overhead (y=114..134)
  drawBoneCurve(g, [
    [cx - 20, platY + 20, cz - 18, 1.4],
    [cx - 18, 118, cz - 10, 1.3],
    [cx - 14, 130, cz + 18, 1.0],
  ], P.bone, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [
    [cx + 20, platY + 20, cz - 18, 1.4],
    [cx + 20, 120, cz - 8, 1.3],
    [cx + 16, 128, cz + 18, 1.0],
  ], P.boneAged, P.tuskIvory, 'plaster');
  drawBeam(g, [cx - 18, 118, cz - 10], [cx + 20, 120, cz - 8], 1.2, 1.2, P.bone, 'plaster');
  drawBeam(g, [cx - 14, 130, cz + 18], [cx + 16, 128, cz + 18], 1.0, 1.0, P.boneAged, 'plaster');

  // Draped patched hide awning sheet with ragged drooping front fringe
  const patchCols = [P.hideBrown, P.hideDark, P.hideTan, P.hideOchre];
  for (let z = cz - 20; z <= cz + 22; z += 1) {
    const v = (z - (cz - 20)) / 42;
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      const u = (x - (cx - 22)) / 44;
      if (v > 0.92 + Math.sin(x * 0.45) * 0.08) continue;
      if (u < 0.04 + Math.cos(z * 0.35) * 0.04 || u > 0.96 - Math.sin(z * 0.32) * 0.04) continue;
      const baseY = 114 + v * 17 + (u - 0.5) * -2;
      const sag = Math.sin(u * Math.PI) * 3.2 + Math.sin(v * Math.PI) * 1.6;
      const droop = v > 0.84 ? Math.pow((v - 0.84) / 0.16, 1.5) * 7 : 0;
      const gy = Math.round(baseY - sag - droop);
      const pidx = Math.abs(Math.floor(u * 3) + Math.floor(v * 2) * 3) % patchCols.length;
      const isStitch = Math.abs(u * 3 - Math.round(u * 3)) < 0.05 && ((x + z) & 2) === 0;
      g.set(x, gy, z, isStitch ? 0xc2ab80 : patchCols[pidx](x, gy, z), isStitch ? 'thatch' : 'fur');
      g.set(x, gy - 1, z, patchCols[pidx](x, gy - 1, z), 'fur');
    }
  }

  // Crowning skull totem pole rising slightly above awning
  drawBeam(g, [cx + 2, 120, cz - 2], [cx + 2, 138, cz - 2], 1.3, 1.0, P.barkDark, 'timber');
  drawSkull(g, cx + 2, 137, cz - 2, 0.9, P.bone, { warPaintHex: 0x992622 });

  // Hanging iron-kettle alarm bell cantilevered from right arm
  const armEnd = [cx + 39, 98, cz + 4];
  drawBeam(g, [cx + 20, 98, cz + 4], armEnd, 1.4, 1.1, P.barkXY, 'timber');
  drawBeam(g, [cx + 20, 86, cz + 4], [cx + 33, 97, cz + 4], 1.0, 0.9, P.barkDark, 'timber');
  drawRopeLashing(g, cx + 22, 97, cz + 4, 2.2, 2, P.rope, 'thatch');
  drawChain(g, [armEnd[0] - 2, armEnd[1] - 1, armEnd[2]], [armEnd[0] - 2, 86, armEnd[2]], 0, P.iron, 'iron');
  // Iron kettle inverted as alarm bell
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const rr = 1.6 + Math.pow(t, 0.72) * 4.2;
    const y = 86 - dy;
    const ir = Math.ceil(rr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy <= 2 ? d <= rr : (d >= rr - 1.15 && d <= rr + 0.1)) {
          const isBand = dy === 6 || dy === 10;
          g.set(armEnd[0] - 2 + dx, y, armEnd[2] + dz, isBand ? P.brass(dx, y, dz) : P.ironRust(dx, y, dz), isBand ? 'brass' : 'iron');
        }
      }
    }
  }
  // Wooden alarm clapper connected down center inside bell
  drawBeam(g, [armEnd[0] - 2, 84, armEnd[2]], [armEnd[0] - 2, 74, armEnd[2]], 0.7, 1.2, P.boneAged, 'plaster');

  // Small warning ember pot on platform corner
  g.box(cx + 12, platY + 3, cz - 14, cx + 19, platY + 7, cz - 7, P.iron, 'iron');
  g.box(cx + 13, platY + 6, cz - 13, cx + 18, platY + 9, cz - 8, P.emberOrange, 'emissive_rune');
  g.set(cx + 15, platY + 10, cz - 10, 0xffe48c, 'emissive_rune');

  // Tattered red lookout pennant fluttering from left post
  drawBanner(g, cx - 22, platY + 20, cz + 21, 3, 16, P.clothRed, P.barkDark, {
    matKey: 'fabric',
    axis: 'x',
    mountBackZ: cz + 19,
    tattered: true,
    swallowTail: true,
    seed: 5,
  });

  return finishLair(id, g, ctx);
}

/**
 * 2. `mlair_t1_kobold_timber_mine_frame`
 * Heavy shored mine-adit portal frame (~3.0m wide x 2.8m tall) with timber cross-beams,
 * dripping tallow candles on brackets, rock-pile buttresses, and iron ore-chute trough.
 */
export function buildKoboldTimberMineFrame(ctx = {}) {
  const id = 'mlair_t1_kobold_timber_mine_frame';
  const VS = 0.025;
  const g = makeLairGrid(134, 120, 96, VS, [
    'timber', 'endgrain', 'stone', 'ashlar', 'iron', 'brass', 'soil', 'plaster', 'emissive_rune', 'thatch',
  ]);
  const P = makePalettes();
  const cx = 68;
  const cz = 46;

  drawGroundPad(g, cx, cz, 56, 38, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.terracottaXY,
    seed: 29,
  });

  // Back hillside rock shell & deep shadowed tunnel mouth
  for (let x = cx - 54; x <= cx + 54; x += 1) {
    const nx = (x - cx) / 56;
    const archH = Math.round(92 * Math.sqrt(Math.max(0.08, 1 - nx * nx * 0.85)) + Math.sin(x * 0.16) * 4);
    for (let z = 12; z <= cz - 6; z += 1) {
      const nz = (cz - 6 - z) / 28;
      const maxH = Math.min(108, Math.round(archH + nz * 14 + hash2(x, z, 31) * 2));
      for (let y = 0; y <= maxH; y += 1) {
        const isTunnelOpening = Math.abs(x - cx) <= 24 && y >= 2 && y <= 68 && z >= 22;
        if (isTunnelOpening) {
          if (z === 22) g.set(x, y, z, P.voidBlack(), 'stone');
          continue;
        }
        const oreVein = y < 56 && hash3(x >> 1, y >> 1, z >> 1, 77) > 0.94;
        if (oreVein) {
          g.set(x, y, z, P.brass(x, y, z), 'brass');
        } else {
          g.set(x, y, z, ((y >> 3) & 1) === 0 ? P.terracottaXY(x, y, z) : P.stoneDark(x, y, z), 'stone');
        }
      }
    }
  }
  // Ensure dark interior tunnel backing & floor timber ties
  g.box(cx - 24, 2, 22, cx + 24, 68, 24, P.voidBlack, 'stone');
  for (let tz = 26; tz <= 72; tz += 9) {
    g.box(cx - 24, 1, tz, cx + 24, 2, tz + 3, P.barkDark, 'timber');
  }
  // Narrow rusty iron mine cart rails emerging from tunnel
  g.box(cx - 12, 3, 25, cx - 10, 4, 76, P.ironRust, 'iron');
  g.box(cx + 10, 3, 25, cx + 12, 4, 76, P.ironRust, 'iron');

  // Flanking battered rock-pile buttresses anchoring portal sides
  drawRockMound(g, cx - 40, 6, cz + 4, 18, 24, 18, P.terracottaXY, { seed: 41 });
  drawRockMound(g, cx + 42, 6, cz + 2, 16, 20, 17, P.stoneDark, { seed: 43 });
  drawRockMound(g, cx + 38, 22, cz - 2, 11, 16, 12, P.terracottaXY, { seed: 47 });

  // Double-heavy shored mine-adit portal frames (inner & outer sets)
  for (const fz of [cz - 5, cz + 12]) {
    // Battered timber side jamb posts
    drawBeam(g, [cx - 32, 0, fz], [cx - 26, 76, fz], 4.2, 3.8, P.barkZY, 'timber');
    drawBeam(g, [cx + 32, 0, fz], [cx + 26, 76, fz], 4.2, 3.8, P.barkZY, 'timber');
    // Massive notched lintel cross-beam overhanging both sides
    g.box(cx - 42, 74, fz - 4, cx + 42, 83, fz + 4, P.barkXY, 'timber');
    drawCap(g, cx - 43, 78, fz, 3.5, P.endgrain, 'endgrain');
    drawCap(g, cx + 43, 78, fz, 3.5, P.endgrain, 'endgrain');
    // Diagonal timber knee braces
    drawBeam(g, [cx - 28, 56, fz], [cx - 12, 75, fz], 2.5, 2.3, P.barkDark, 'timber');
    drawBeam(g, [cx + 28, 56, fz], [cx + 12, 75, fz], 2.5, 2.3, P.barkDark, 'timber');
    // Iron bolt straps securing portal corners
    g.box(cx - 31, 72, fz - 5, cx - 22, 85, fz + 5, P.iron, 'iron');
    g.box(cx + 22, 72, fz - 5, cx + 31, 85, fz + 5, P.iron, 'iron');
    // Second upper cribbing shoring beam stack
    g.box(cx - 34, 84, fz - 3, cx + 34, 90, fz + 3, P.plankXY, 'timber');
  }
  // Longitudinal lag poles tying inner & outer portal frames across roof
  for (let lx = cx - 28; lx <= cx + 28; lx += 8) {
    g.box(lx - 2, 82, cz - 10, lx + 2, 86, cz + 18, P.barkDark, 'timber');
    g.box(lx - 2, 83, cz + 19, lx + 2, 85, cz + 19, P.endgrain, 'endgrain');
  }
  // Warning crossed timber wedges & hanging brass kobold chime on lintel
  drawChain(g, [cx, 74, cz + 14], [cx, 66, cz + 14], 0, P.iron, 'iron');
  g.box(cx - 3, 61, cz + 12, cx + 3, 66, cz + 16, P.brass, 'brass');
  g.box(cx - 2, 59, cz + 13, cx + 2, 60, cz + 15, P.ironRust, 'iron');

  // Dripping tallow candles on wrought-iron side brackets
  const candleSpots = [
    [cx - 28, 46, cz + 18],
    [cx + 28, 44, cz + 18],
    [cx - 20, 90, cz + 14],
    [cx + 16, 90, cz + 14],
  ];
  for (let i = 0; i < candleSpots.length; i += 1) {
    const [bx, by, bz] = candleSpots[i];
    // Iron bracket anchored back to portal frame
    const anchorZ = i < 2 ? cz + 12 : cz + 12;
    if (i < 2) {
      g.box(bx - 1, by, anchorZ, bx + 1, by + 1, bz + 2, P.iron, 'iron');
      g.box(bx - 2, by + 1, bz - 1, bx + 2, by + 2, bz + 3, P.iron, 'iron');
    }
    const baseY = i < 2 ? by + 3 : by;
    // Tall cream wax pillar + dripping wax runners
    const ch = 6 + (i % 2) * 3;
    g.box(bx - 1, baseY, bz, bx + 1, baseY + ch, bz + 2, () => 0xe6dcc0, 'plaster');
    g.set(bx - 1, baseY + 1, bz + 2, 0xf2ebd8, 'plaster');
    g.set(bx + 1, baseY + 2, bz + 2, 0xf2ebd8, 'plaster');
    // Glowing tallow flame directly atop wick
    g.set(bx, baseY + ch + 1, bz + 1, 0xffaa38, 'emissive_rune');
    g.set(bx, baseY + ch + 2, bz + 1, 0xffe896, 'emissive_rune');
  }

  // Sloping timber-and-iron ore-chute trough running out the left side
  const chStart = [cx - 32, 34, cz + 4];
  const chEnd = [14, 14, cz + 18];
  const steps = 40;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const tx = Math.round(chStart[0] + (chEnd[0] - chStart[0]) * t);
    const ty = Math.round(chStart[1] + (chEnd[1] - chStart[1]) * t);
    const tz = Math.round(chStart[2] + (chEnd[2] - chStart[2]) * t);
    g.box(tx - 1, ty, tz - 5, tx + 1, ty + 1, tz + 5, P.ironRust, 'iron');
    g.box(tx - 1, ty + 1, tz - 6, tx + 1, ty + 5, tz - 5, P.plankXY, 'timber');
    g.box(tx - 1, ty + 1, tz + 5, tx + 1, ty + 5, tz + 6, P.plankXY, 'timber');
    if (i === 14 || i === 32) {
      drawBeam(g, [tx, 0, tz - 5], [tx, ty, tz - 5], 1.5, 1.4, P.barkDark, 'timber');
      drawBeam(g, [tx, 0, tz + 5], [tx, ty, tz + 5], 1.5, 1.4, P.barkDark, 'timber');
    }
  }
  // Spilled copper & iron ore rubble mound directly beneath chute mouth
  drawRockMound(g, 13, 3, cz + 20, 11, 8, 10, P.stoneDark, {
    topFn: (x, y, z) => hash2(x, z, 99) > 0.65 ? P.brass(x, y, z) : P.stoneXY(x, y, z),
    topMat: 'brass',
    topThreshold: 0.45,
    seed: 53,
  });

  // Coiled hemp rope & wooden warning cross-plank at right edge
  drawRopeLashing(g, cx + 44, 2, cz + 22, 4.5, 3, P.rope, 'thatch');
  drawBeam(g, [cx + 38, 0, cz + 14], [cx + 41, 44, cz + 14], 1.4, 1.2, P.barkDark, 'timber');
  g.box(cx + 30, 32, cz + 16, cx + 50, 38, cz + 17, P.plankXY, 'timber');
  g.box(cx + 34, 34, cz + 18, cx + 46, 36, cz + 18, P.bone, 'plaster');

  return finishLair(id, g, ctx);
}

/**
 * 3. `mlair_t1_bandit_toll_barricade`
 * Sharpened log cheval-de-frise barricade (~3.6m wide) reinforced with stolen carriage wheel,
 * iron chain, hooded lantern pike, and nailed warning plank.
 */
export function buildBanditTollBarricade(ctx = {}) {
  const id = 'mlair_t1_bandit_toll_barricade';
  const VS = 0.025;
  const g = makeLairGrid(156, 104, 84, VS, [
    'timber', 'endgrain', 'stone', 'iron', 'brass', 'fabric', 'plaster', 'soil', 'emissive_rune', 'thatch',
  ]);
  const P = makePalettes();
  const cx = 78;
  const cz = 42;

  drawGroundPad(g, cx, cz, 66, 30, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mud,
    pebbleColorFn: P.stoneXY,
    seed: 61,
  });

  // Heavy horizontal notched spine beam braced by 4 ground-anchored stone cairns
  g.box(12, 16, cz - 4, 144, 25, cz + 4, P.barkXY, 'timber');
  drawCap(g, 11, 20, cz, 3.8, P.endgrain, 'endgrain');
  drawCap(g, 145, 20, cz, 3.8, P.endgrain, 'endgrain');
  // Iron reinforcement bands on spine beam
  for (const bx of [28, 62, 94, 128]) {
    g.box(bx - 1, 15, cz - 5, bx + 1, 26, cz + 5, P.iron, 'iron');
  }

  // Cheval-de-frise crossed sharpened stakes (9 X-pairs spanning full 3.5m width)
  for (let i = 0; i < 9; i += 1) {
    const sx = 18 + i * 14.8;
    const hVar = (hash2(i, 1, 67) - 0.5) * 6;
    const leanZ = 22 + (i % 2) * 3;
    // Front-low to back-high stake
    drawBeam(g, [sx, 0, cz + leanZ], [sx + (i % 2 ? 1.5 : -1.5), 44 + hVar, cz - leanZ], 2.2, 0.7, (x, y, z, t) => t > 0.76 ? P.endgrain(x, y, z) : P.barkZY(x, y, z), 'timber');
    // Back-low to front-high stake
    drawBeam(g, [sx + 1, 0, cz - leanZ], [sx - (i % 2 ? 1.5 : -1.5), 46 - hVar * 0.6, cz + leanZ], 2.2, 0.7, (x, y, z, t) => t > 0.76 ? P.endgrain(x, y, z) : P.barkXY(x, y, z), 'timber');
    // Sharp pale endgrain tips overlapped 2 voxels into stake shaft
    g.box(Math.round(sx - 1), Math.round(42 + hVar), cz - leanZ - 1, Math.round(sx + 1), Math.round(46 + hVar), cz - leanZ + 1, P.endgrain, 'endgrain');
    g.box(Math.round(sx - 1), Math.round(44 - hVar * 0.6), cz + leanZ - 1, Math.round(sx + 1), Math.round(48 - hVar * 0.6), cz + leanZ + 1, P.endgrain, 'endgrain');
    // Hemp lashing at each stake crossing
    drawRopeLashing(g, sx, 21, cz, 4.6, 2, P.rope, 'thatch');
  }

  // Earth-filled defensive sandbags anchoring center-front feet
  const bagSpots = [
    [48, 2, cz + 15], [64, 2, cz + 17], [80, 2, cz + 16], [96, 2, cz + 15],
    [56, 7, cz + 16], [72, 7, cz + 16], [88, 7, cz + 15],
  ];
  for (let i = 0; i < bagSpots.length; i += 1) {
    const [bx, by, bz] = bagSpots[i];
    g.ellipsoid(bx, by, bz, 7.5, 3.6, 4.5, () => i % 2 ? 0x9b8969 : 0x8a7757, 'fabric');
  }

  // Stolen wooden carriage wheel lashed upright onto right flank
  const wx = 124;
  const wy = 24;
  const wz = cz + 14;
  const wR = 20;
  // Iron hub & axle
  drawBeam(g, [wx, wy, cz + 4], [wx, wy, wz + 4], 2.8, 2.4, P.iron, 'iron');
  drawCap(g, wx, wy, wz + 3, 2.2, P.brass, 'brass');
  // 8 wooden spokes
  for (let s = 0; s < 8; s += 1) {
    const a = (s / 8) * Math.PI * 2;
    drawBeam(g, [wx, wy, wz], [wx + Math.cos(a) * (wR - 1), wy + Math.sin(a) * (wR - 1), wz], 1.2, 1.0, P.plankXY, 'timber');
  }
  // Wooden felloe rim wrapped with iron tire
  for (let s = 0; s < 72; s += 1) {
    const a = (s / 72) * Math.PI * 2;
    for (let dr = -2.2; dr <= 0.6; dr += 0.7) {
      const rx = Math.round(wx + Math.cos(a) * (wR + dr));
      const ry = Math.round(wy + Math.sin(a) * (wR + dr));
      const isTire = dr > -0.2;
      if (g.inBounds(rx, ry, wz)) {
        g.set(rx, ry, wz, isTire ? P.ironRust(rx, ry, wz) : P.barkXY(rx, ry, wz), isTire ? 'iron' : 'timber');
        g.set(rx, ry, wz + 1, isTire ? P.iron(rx, ry, wz) : P.barkXY(rx, ry, wz), isTire ? 'iron' : 'timber');
      }
    }
  }
  // Ensure wheel touches ground mound cleanly
  drawRockMound(g, wx, 2, wz, 11, 6, 8, P.stoneDark, { seed: 71 });

  // Heavy draped iron chain welded directly into front stake shoulders
  drawChain(g, [33, 28, cz + 10], [78, 26, cz + 15], 7, P.iron, 'iron');
  drawChain(g, [78, 26, cz + 15], [124, 30, cz + 12], 7, P.ironRust, 'iron');

  // Tall hooded lantern pike on left post
  const pikeX = 24;
  drawRockMound(g, pikeX, 2, cz - 2, 9, 6, 8, P.stoneXY, { seed: 73 });
  drawBeam(g, [pikeX, 0, cz], [pikeX, 92, cz], 2.0, 1.5, P.barkDark, 'timber');
  // Iron spear finial at pike peak
  g.box(pikeX - 1, 93, cz - 1, pikeX + 1, 98, cz + 1, P.iron, 'iron');
  g.set(pikeX, 99, cz, 0x9aa4b2, 'iron');
  // Crooked iron hook arm & hooded lantern
  drawBeam(g, [pikeX, 82, cz], [pikeX + 14, 84, cz + 8], 0.9, 0.85, P.iron, 'iron');
  drawChain(g, [pikeX + 14, 84, cz + 8], [pikeX + 14, 76, cz + 8], 0, P.iron, 'iron');
  drawHangingLantern(g, pikeX + 14, 76, cz + 8, 12, 4.2, P.ironRust, P.emberOrange);

  // Nailed weathered warning plank + tattered red bandit strip
  const signX = 76;
  drawBeam(g, [signX, 2, cz + 4], [signX, 68, cz + 4], 1.7, 1.5, P.barkDark, 'timber');
  g.box(signX - 20, 46, cz + 6, signX + 20, 62, cz + 8, P.plankXY, 'timber');
  // Painted skull & crimson X toll mark
  g.box(signX - 13, 52, cz + 9, signX - 3, 59, cz + 9, P.bone, 'plaster');
  g.box(signX - 12, 59, cz + 9, signX - 4, 60, cz + 9, P.bone, 'plaster');
  g.box(signX - 11, 49, cz + 9, signX - 5, 52, cz + 9, P.boneAged, 'plaster');
  g.box(signX - 11, 54, cz + 9, signX - 9, 56, cz + 9, () => 0x1b1615, 'stone');
  g.box(signX - 7, 54, cz + 9, signX - 5, 56, cz + 9, () => 0x1b1615, 'stone');
  g.set(signX - 8, 52, cz + 9, 0x1b1615, 'stone');
  g.set(signX - 9, 50, cz + 9, 0x3b302a, 'stone');
  g.set(signX - 7, 50, cz + 9, 0x3b302a, 'stone');
  drawBeam(g, [signX + 4, 49, cz + 9], [signX + 14, 59, cz + 9], 0.8, 0.8, P.clothRed, 'fabric');
  drawBeam(g, [signX + 14, 49, cz + 9], [signX + 4, 59, cz + 9], 0.8, 0.8, P.clothRed, 'fabric');
  // Iron nail heads
  g.set(signX - 18, 60, cz + 9, 0x3b4048, 'iron');
  g.set(signX + 18, 60, cz + 9, 0x3b4048, 'iron');

  // Tattered red rag tied to left pike below lantern hook
  drawBanner(g, pikeX - 2, 70, cz + 1, 3, 18, P.clothRed, P.hideDark, {
    matKey: 'fabric',
    axis: 'x',
    mountBackZ: cz,
    tattered: true,
    swallowTail: true,
    seed: 12,
  });

  return finishLair(id, g, ctx);
}

/**
 * 4. `mlair_t1_boarfolk_tusk_totem_post`
 * Mud-caked war-totem (~3.4m tall) bound with huge curved boar tusks, notched iron shield trophy,
 * hanging skull-rattles, and tattered ochre-red hide pennant.
 */
export function buildBoarfolkTuskTotemPost(ctx = {}) {
  const id = 'mlair_t1_boarfolk_tusk_totem_post';
  const VS = 0.025;
  const g = makeLairGrid(98, 144, 86, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'plaster', 'iron', 'glaze', 'fur', 'fabric', 'thatch', 'brass',
  ]);
  const P = makePalettes();
  const cx = 49;
  const cz = 43;

  // Mud-caked rock & timber-buttressed mound base
  drawGroundPad(g, cx, cz, 38, 34, 2, P.mud, 'soil', {
    edgeColorFn: P.soilDark,
    pebbleColorFn: P.stoneDark,
    seed: 83,
  });
  drawRockMound(g, cx, 4, cz, 22, 16, 18, P.stoneDark, {
    topFn: P.mud,
    topMat: 'soil',
    topThreshold: 0.35,
    seed: 89,
  });
  // Angled buttress logs jammed around totem foot
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + 0.65;
    drawBeam(g, [cx + Math.cos(a) * 26, 0, cz + Math.sin(a) * 22], [cx + Math.cos(a) * 7, 34, cz + Math.sin(a) * 7], 2.5, 2.0, P.barkDark, 'timber');
  }

  // Thick gnarled central totem trunk (y=0..124)
  drawBeam(g, [cx, 0, cz], [cx, 122, cz], 9.2, 6.2, P.barkXY, 'timber', { knotAmp: 0.7, bendX: 1.4, seed: 4 });
  // Carved stepped boar-mask relief bands & red war-paint chevrons
  g.box(cx - 10, 46, cz - 7, cx + 10, 52, cz + 10, P.barkDark, 'timber');
  g.box(cx - 9, 86, cz - 7, cx + 9, 98, cz + 11, P.barkXY, 'timber');
  g.box(cx - 5, 89, cz + 11, cx + 5, 93, cz + 14, P.hideOchre, 'fur');
  g.box(cx - 3, 91, cz + 15, cx - 2, 92, cz + 15, P.voidBlack, 'stone');
  g.box(cx + 2, 91, cz + 15, cx + 3, 92, cz + 15, P.voidBlack, 'stone');
  // Red ochre war-paint rings
  for (const ry of [28, 62, 102]) {
    drawRopeLashing(g, cx, ry, cz, 8.2, 2, P.rope, 'thatch');
  }

  // Lower pair of huge curved ivory boar tusks sweeping outward & upward
  for (const side of [-1, 1]) {
    drawBoneCurve(g, [
      [cx + side * 6, 48, cz + 5, 3.3],
      [cx + side * 19, 54, cz + 10, 2.9],
      [cx + side * 30, 68, cz + 12, 2.1],
      [cx + side * 34, 86, cz + 9, 1.3],
      [cx + side * 31, 98, cz + 5, 0.7],
    ], P.boneAged, P.tuskIvory, 'plaster');
    // Second smaller upper pair of jagged tusks below crown
    drawBoneCurve(g, [
      [cx + side * 5, 92, cz + 4, 2.5],
      [cx + side * 16, 98, cz + 8, 2.0],
      [cx + side * 24, 110, cz + 10, 1.3],
      [cx + side * 22, 120, cz + 7, 0.7],
    ], P.bone, P.tuskIvory, 'plaster');
  }

  // Notched battered iron round-shield trophy bolted on front torso face (y=60..84)
  const shY = 72;
  const shZ = cz + 11;
  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 12.2) continue;
      // Cut two battle notches on shield rim
      if (dx > 8 && Math.abs(dy - 4) < 3) continue;
      if (dx < -9 && Math.abs(dy + 3) < 2) continue;
      const isRim = d >= 10.2;
      const isBoss = d <= 3.5;
      const isCross = Math.abs(dx) < 2 || Math.abs(dy) < 2;
      if (isBoss) {
        g.set(cx + dx, shY + dy, shZ + 2, P.brass(dx, dy, shZ), 'brass');
        g.set(cx + dx, shY + dy, shZ + 1, P.brass(dx, dy, shZ), 'brass');
      } else if (isRim || isCross) {
        g.set(cx + dx, shY + dy, shZ + 1, P.ironRust(dx, dy, shZ), 'iron');
      } else {
        g.set(cx + dx, shY + dy, shZ, P.crimsonLacquer(dx, dy, shZ), 'glaze');
      }
      g.set(cx + dx, shY + dy, shZ - 1, P.barkDark(dx, dy, shZ), 'timber');
    }
  }
  // Connect shield solidly into totem trunk
  g.box(cx - 5, shY - 5, cz + 4, cx + 5, shY + 5, shZ, P.iron, 'iron');

  // Side cross-arm carrying hanging skull-rattles (welded deep into cranium & chin)
  drawBeam(g, [cx - 32, 108, cz], [cx + 32, 108, cz], 2.0, 1.8, P.barkDark, 'timber');
  for (const sx of [cx - 28, cx - 18, cx + 18, cx + 28]) {
    const sky = 93 - (sx % 4);
    drawChain(g, [sx, 108, cz], [sx, sky, cz], 0, P.rope, 'thatch');
    drawSkull(g, sx, sky, cz, 0.72, P.boneAged);
    // Tiny dangling bone chime pin welded directly up into lower jaw
    g.box(sx, sky - 7, cz, sx, sky - 1, cz, P.tuskIvory, 'plaster');
  }

  // Crowning giant horned boar skull finial
  drawSkull(g, cx, 127, cz + 2, 1.55, P.bone, { warPaintHex: 0x992622 });
  // Crown crest ridge
  g.box(cx - 2, 134, cz - 4, cx + 2, 139, cz + 5, P.tuskIvory, 'plaster');

  // Tattered ochre-red hide pennant fluttering from rear-upper lance bar (welded into trunk center)
  drawBeam(g, [cx, 114, cz], [cx - 10, 132, cz - 20], 1.2, 0.9, P.barkDark, 'timber');
  drawBanner(g, cx - 10, 130, cz - 20, 4, 24, P.clothOchre, P.hideDark, {
    matKey: 'fur',
    axis: 'x',
    tattered: true,
    swallowTail: true,
    emblemFn: (u, v) => Math.abs(u) < 0.25 || (v > 0.25 && v < 0.45),
    emblemColor: () => 0xd8cdb4,
    emblemMat: 'plaster',
    seed: 17,
  });

  return finishLair(id, g, ctx);
}

/**
 * 5. `mlair_t1_skeleton_mossy_crypt_marker`
 * Weathered Bell-Abbey boundary obelisk (~3.2m tall) cracked with moss crevices,
 * draped verdigris chain, and rusted wrought-iron fire-cage emitting cold pale-teal ember glow.
 */
export function buildSkeletonMossyCryptMarker(ctx = {}) {
  const id = 'mlair_t1_skeleton_mossy_crypt_marker';
  const VS = 0.025;
  const g = makeLairGrid(96, 140, 96, VS, [
    'ashlar', 'stone', 'foliage', 'brass', 'iron', 'emissive_rune', 'plaster', 'soil',
  ]);
  const P = makePalettes();
  const cx = 48;
  const cz = 48;

  // Overgrown mossy limestone graveyard footing
  drawGroundPad(g, cx, cz, 38, 38, 1, P.stoneDark, 'stone', {
    edgeColorFn: P.mossDark,
    edgeMatKey: 'foliage',
    pebbleColorFn: P.limestoneXY,
    seed: 97,
  });

  // 2-tier stepped cracked Bell-Abbey boundary plinth
  g.box(cx - 24, 0, cz - 24, cx + 24, 9, cz + 24, P.limestoneDark, 'ashlar');
  g.box(cx - 20, 10, cz - 20, cx + 20, 18, cz + 20, P.limestoneXY, 'ashlar');
  // Molded cornice collar
  g.box(cx - 22, 19, cz - 22, cx + 22, 22, cz + 22, P.limestoneXY, 'ashlar');
  // Moss cushions draping plinth corners
  for (const [mx, mz] of [[cx - 21, cz + 19], [cx + 20, cz + 18], [cx - 19, cz - 20], [cx + 18, cz - 21]]) {
    drawRockMound(g, mx, 10, mz, 7, 5, 7, P.moss, { matKey: 'foliage', seed: mx + mz });
  }

  // Tapered Gothic obelisk shaft (y=23..108) with recessed trefoil/arch niches
  for (let y = 23; y <= 108; y += 1) {
    const t = (y - 23) / 85;
    const h = Math.round(13 - t * 4.5);
    const isBand = y === 46 || y === 78 || y === 104;
    const ext = isBand ? 1 : 0;
    for (let z = cz - h - ext; z <= cz + h + ext; z += 1) {
      for (let x = cx - h - ext; x <= cx + h + ext; x += 1) {
        // Chamfered corner facets for Gothic obelisk crispness
        if (Math.abs(x - cx) + Math.abs(z - cz) > (h + ext) * 1.55) continue;
        // Diagonal carved crack filled with moss
        const crack = Math.abs((x - cx) + Math.sin(y * 0.14) * 3.5) < 1.2 && y > 32 && y < 74 && z > cz;
        const isEdgeMoss = Math.abs(x - cx) >= h - 1 && y < 60 && hash3(x, y, z, 109) > 0.78;
        if (crack || isEdgeMoss) {
          g.set(x, y, z, P.moss(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, isBand ? P.limestoneDark(x, y, z) : P.limestoneXY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Recessed Gothic arch plaque on front face (y=52..76) with weathered bronze bell relief
  g.clearBox(cx - 5, 52, cz + 7, cx + 5, 72, cz + 14);
  g.box(cx - 4, 52, cz + 6, cx + 4, 71, cz + 8, P.verdigris, 'brass');
  // Raised bell silhouette inside niche
  g.box(cx - 2, 57, cz + 9, cx + 2, 65, cz + 9, P.bronze, 'brass');
  g.box(cx - 3, 55, cz + 9, cx + 3, 57, cz + 9, P.bronze, 'brass');
  g.set(cx, 66, cz + 9, 0x8b7042, 'brass');
  // Small skull tucked at base of niche
  drawSkull(g, cx, 50, cz + 11, 0.72, P.boneAged);

  // Pyramidion Gothic capstone (y=109..126) slightly chipped
  for (let y = 109; y <= 126; y += 1) {
    const t = (y - 109) / 17;
    const h = Math.max(0, Math.round(9 * (1 - t)));
    for (let z = cz - h; z <= cz + h; z += 1) {
      for (let x = cx - h; x <= cx + h; x += 1) {
        if (x > cx + 2 && y > 120) continue; // chipped apex corner
        g.set(x, y, z, P.limestoneDark(x, y, z), 'ashlar');
      }
    }
  }

  // Four corner wrought-iron bollards with draped verdigris copper chains
  const bollards = [
    [cx - 30, cz + 30], [cx + 30, cz + 30], [cx + 30, cz - 30], [cx - 30, cz - 30],
  ];
  for (const [bx, bz] of bollards) {
    g.box(bx - 3, 0, bz - 3, bx + 3, 4, bz + 3, P.limestoneDark, 'stone');
    g.box(bx - 2, 5, bz - 2, bx + 2, 26, bz + 2, P.ironRust, 'iron');
    g.ellipsoid(bx, 27, bz, 2.5, 2.5, 2.5, P.verdigris, 'brass');
  }
  drawChain(g, [cx - 30, 22, cz + 30], [cx + 30, 22, cz + 30], 8, P.verdigris, 'brass');
  drawChain(g, [cx + 30, 22, cz + 30], [cx + 30, 22, cz - 30], 7, P.verdigris, 'brass');
  drawChain(g, [cx - 30, 22, cz - 30], [cx - 30, 22, cz + 30], 7, P.verdigris, 'brass');
  drawChain(g, [cx - 30, 22, cz - 30], [cx + 30, 22, cz - 30], 6, P.verdigris, 'brass');

  // Rusted wrought-iron crook arm jutting from upper right side holding pale-teal fire cage
  drawBeam(g, [cx + 8, 92, cz], [cx + 28, 96, cz + 12], 1.3, 1.0, P.ironRust, 'iron', { bendY: 6 });
  drawBeam(g, [cx + 9, 80, cz], [cx + 22, 92, cz + 8], 1.0, 0.9, P.ironRust, 'iron');
  drawChain(g, [cx + 28, 96, cz + 12], [cx + 28, 86, cz + 12], 0, P.ironRust, 'iron');
  drawHangingLantern(g, cx + 28, 86, cz + 12, 16, 5.2, P.ironRust, P.spiritTeal);

  // Fallen moss-draped stone shard near left front bollard
  drawRockMound(g, cx - 16, 2, cz + 26, 7, 5, 5, P.limestoneXY, {
    topFn: P.moss,
    topMat: 'foliage',
    topThreshold: 0.4,
    seed: 127,
  });

  return finishLair(id, g, ctx);
}

export const T1_OUTPOST_BUILDERS = Object.freeze({
  mlair_t1_goblin_scrap_watchpost: buildGoblinScrapWatchpost,
  mlair_t1_kobold_timber_mine_frame: buildKoboldTimberMineFrame,
  mlair_t1_bandit_toll_barricade: buildBanditTollBarricade,
  mlair_t1_boarfolk_tusk_totem_post: buildBoarfolkTuskTotemPost,
  mlair_t1_skeleton_mossy_crypt_marker: buildSkeletonMossyCryptMarker,
});
