/**
 * @file src/content/packs/props_wilds/monster_lairs_t1_t3/t3Strongholds.js
 * 5 Tier-3 Fortified Stronghold & Boss Den structures (imposing 5.6m-10.5m footprints).
 * Zero Three.js imports, zero matte_voxel, strictly grounded at y = 0.
 */

import {
  drawBanner,
  drawBasaltColumn,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawChain,
  drawFireBrazier,
  drawGroundPad,
  drawHangingLantern,
  drawIcicleCluster,
  drawRockMound,
  drawRopeLashing,
  drawSkull,
  drawWebStrand,
  finishLair,
  hash2,
  hash3,
  makeLairGrid,
  makePalettes,
  mixHex,
} from './lairBuilders.js';

/**
 * 12. `mlair_t3_orc_bone_bastion_gate`
 * Fortified Redfang stronghold gatehouse (~8.2m wide x 5.8m tall) with twin timber-and-iron
 * flank towers, spiked parapet catwalk, giant bone-arched portcullis frame, and flaming iron braziers.
 */
export function buildOrcBoneBastionGate(ctx = {}) {
  const id = 'mlair_t3_orc_bone_bastion_gate';
  const VS = 0.05;
  const g = makeLairGrid(176, 128, 96, VS, [
    'timber', 'endgrain', 'stone', 'ashlar', 'iron', 'forged_metal', 'brass', 'plaster', 'glaze', 'fabric', 'fur', 'thatch', 'soil', 'emissive_rune',
  ]);
  const P = makePalettes();
  const cx = 88;
  const cz = 48;

  // Wide compacted dirt & cobble war-gate apron
  drawGroundPad(g, cx, cz, 82, 42, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 301,
  });
  // Central cobblestone threshold roadway
  g.box(cx - 28, 0, cz - 26, cx + 28, 2, cz + 28, P.stoneXZ, 'stone');

  // Twin battered timber-and-iron flank watch towers
  for (const side of [-1, 1]) {
    const tx = cx + side * 56;
    // Heavy ashlar stone plinth base (y=0..18)
    g.box(tx - 21, 0, cz - 22, tx + 21, 8, cz + 22, P.stoneDark, 'stone');
    g.box(tx - 19, 9, cz - 20, tx + 19, 17, cz + 20, P.stoneXY, 'ashlar');
    // Battered timber-and-iron tower shaft (y=18..78)
    for (let y = 18; y <= 78; y += 1) {
      const t = (y - 18) / 60;
      const hw = Math.round(17 - t * 2.5);
      const isBand = y === 34 || y === 54 || y === 74;
      for (let z = cz - hw; z <= cz + hw; z += 1) {
        for (let x = tx - hw; x <= tx + hw; x += 1) {
          const isShell = Math.abs(x - tx) >= hw - 2 || Math.abs(z - cz) >= hw - 2;
          if (!isShell) continue;
          // Recessed arrow slit windows facing +Z front & outward flank
          const isFrontSlit = z >= cz + hw - 2 && Math.abs(x - tx) <= 1 && y >= 38 && y <= 50;
          const isSideSlit = Math.abs(x - (tx + side * hw)) <= 2 && Math.abs(z - cz) <= 1 && y >= 42 && y <= 52;
          if (isFrontSlit || isSideSlit) continue;
          const isCorner = Math.abs(x - tx) >= hw - 2 && Math.abs(z - cz) >= hw - 2;
          if (isCorner || isBand) {
            g.set(x, y, z, P.iron(x, y, z), 'iron');
          } else {
            g.set(x, y, z, Math.abs(x - tx) > Math.abs(z - cz) ? P.barkZY(x, y, z) : P.barkXY(x, y, z), 'timber');
          }
        }
      }
    }
    // Dark inner shadow backing behind arrow slits
    g.box(tx - 12, 34, cz - 12, tx + 12, 58, cz + 12, P.voidBlack, 'stone');
    // Overhanging wooden sentry hoarding / floor deck (y=79..82)
    g.box(tx - 20, 79, cz - 20, tx + 20, 82, cz + 20, P.plankXZ, 'timber');
    // Spiked wooden crenellations & iron-rimmed parapet
    for (let u = -18; u <= 18; u += 1) {
      for (const pz of [cz - 19, cz + 19]) {
        const isMerlon = Math.abs(u % 10) < 6;
        g.box(tx + u, 83, pz - 1, tx + u, isMerlon ? 94 : 88, pz + 1, P.barkDark, 'timber');
      }
      for (const px of [tx - 19, tx + 19]) {
        const isMerlon = Math.abs(u % 10) < 6;
        g.box(px - 1, 83, cz + u, px + 1, isMerlon ? 94 : 88, cz + u, P.barkZY, 'timber');
      }
    }
    // Towering spiked corner posts crowned with skulls & sharpened stakes
    for (const [ox, oz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) {
      const spH = oz > 0 ? 110 : 104;
      drawBeam(g, [tx + ox, 80, cz + oz], [tx + ox + Math.sign(ox) * 2, spH, cz + oz + Math.sign(oz) * 2], 1.8, 0.7, (x, y, z, t) => t > 0.78 ? P.endgrain(x, y, z) : P.barkDark(x, y, z), 'timber');
    }
    // Crimson-lacquered horn standard crowning front center of each tower
    drawBeam(g, [tx, 82, cz + 4], [tx, 118, cz + 4], 1.6, 1.2, P.crimsonLacquer, 'glaze');
    drawSkull(g, tx, 118, cz + 5, 1.25, P.bone, { warPaintHex: 0x8d2222 });
    drawBoneCurve(g, [[tx - 4, 119, cz + 4, 1.2], [tx - 11, 123, cz + 3, 0.8], [tx - 14, 119, cz + 1, 0.5]], P.boneAged, P.tuskIvory, 'plaster');
    drawBoneCurve(g, [[tx + 4, 119, cz + 4, 1.2], [tx + 11, 123, cz + 3, 0.8], [tx + 14, 119, cz + 1, 0.5]], P.boneAged, P.tuskIvory, 'plaster');

    // Large tattered Redfang clan banner draped down front tower wall (welded into tower shaft)
    drawBanner(g, tx, 76, cz + 20, 7, 38, P.clothRed, P.iron, {
      matKey: 'fabric',
      axis: 'x',
      mountBackZ: cz + 12,
      tattered: true,
      swallowTail: true,
      emblemFn: (u, v) => Math.abs(u) < 0.25 && v > 0.1 && v < 0.85,
      emblemColor: () => 0xe4dac2,
      emblemMat: 'plaster',
      seed: side + 40,
    });
  }

  // Elevated timber parapet catwalk bridging between twin flank towers (y=68..72)
  g.box(cx - 38, 66, cz - 14, cx + 38, 71, cz + 14, P.plankXZ, 'timber');
  g.box(cx - 38, 64, cz + 12, cx + 38, 66, cz + 15, P.iron, 'iron');
  g.box(cx - 38, 64, cz - 15, cx + 38, 66, cz - 12, P.iron, 'iron');
  // Spiked catwalk railings front & rear
  for (let x = cx - 36; x <= cx + 36; x += 6) {
    drawBeam(g, [x, 71, cz + 13], [x, 84 + (Math.abs(x - cx) % 4), cz + 16], 1.3, 0.55, (px, py, pz, t) => t > 0.72 ? P.endgrain(px, py, pz) : P.barkXY(px, py, pz), 'timber');
    g.box(x - 1, 71, cz - 14, x + 1, 82, cz - 12, P.barkDark, 'timber');
  }
  g.box(cx - 38, 78, cz + 12, cx + 38, 80, cz + 14, P.barkXY, 'timber');
  g.box(cx - 38, 78, cz - 14, cx + 38, 80, cz - 12, P.barkXY, 'timber');

  // Massive bone-arched portcullis gateway framing open 2.8m wide x 3.2m tall passage
  for (const side of [-1, 1]) {
    drawBoneCurve(g, [
      [cx + side * 34, 0, cz + 14, 4.5],
      [cx + side * 32, 34, cz + 15, 3.8],
      [cx + side * 20, 62, cz + 15, 3.0],
      [cx + side * 4, 72, cz + 15, 2.2],
    ], P.bone, P.tuskIvory, 'plaster');
    drawBoneCurve(g, [
      [cx + side * 34, 0, cz - 14, 4.0],
      [cx + side * 32, 34, cz - 14, 3.4],
      [cx + side * 20, 62, cz - 14, 2.8],
      [cx + side * 4, 70, cz - 14, 2.0],
    ], P.boneAged, P.tuskIvory, 'plaster');
  }
  // Colossal central horned war-skull keystone above portcullis arch
  drawSkull(g, cx, 79, cz + 17, 1.85, P.bone, { warPaintHex: 0x8d2222 });
  drawBoneCurve(g, [[cx - 7, 81, cz + 16, 1.8], [cx - 18, 92, cz + 18, 1.2], [cx - 24, 102, cz + 16, 0.7]], P.boneAged, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [[cx + 7, 81, cz + 16, 1.8], [cx + 18, 92, cz + 18, 1.2], [cx + 24, 102, cz + 16, 0.7]], P.boneAged, P.tuskIvory, 'plaster');

  // Raised spiked forged-iron portcullis grate hanging under catwalk
  for (let x = cx - 26; x <= cx + 26; x += 6) {
    g.box(x, 38, cz - 1, x + 1, 66, cz + 1, P.iron, 'forged_metal');
    // Sharp forged drop-spike tip
    g.box(x, 34, cz, x + 1, 38, cz, P.steel, 'forged_metal');
  }
  for (const hy of [44, 54, 63]) {
    g.box(cx - 28, hy, cz - 1, cx + 28, hy + 1, cz + 1, P.iron, 'forged_metal');
  }

  // Twin roaring flaming iron braziers flanking the gate mouth
  drawFireBrazier(g, cx - 34, 1, cz + 30, 6.2, P.iron, P.emberOrange, { height: 18, tripod: true });
  drawFireBrazier(g, cx + 34, 1, cz + 30, 6.2, P.iron, P.emberOrange, { height: 18, tripod: true });

  return finishLair(id, g, ctx);
}

/**
 * 13. `mlair_t3_troll_mammoth_rib_ice_cairn`
 * Colossal tundra boss-den arch (~8.6m x 6.8m x 5.4m tall) formed from towering curved
 * mammoth ribs anchored in frosted basalt boulders, draped with hanging icicles,
 * frozen pelts, and bone wind-chimes.
 */
export function buildTrollMammothRibIceCairn(ctx = {}) {
  const id = 'mlair_t3_troll_mammoth_rib_ice_cairn';
  const VS = 0.05;
  const g = makeLairGrid(186, 122, 148, VS, [
    'stone', 'plaster', 'ice', 'snow', 'fur', 'thatch', 'emissive_rune', 'soil', 'timber',
  ]);
  const P = makePalettes();
  const cx = 93;
  const cz = 74;

  // Snow-packed tundra basin apron grounded at y=0
  drawGroundPad(g, cx, cz, 86, 68, 2, P.snow, 'snow', {
    edgeColorFn: P.basaltXZ,
    edgeMatKey: 'stone',
    pebbleColorFn: P.ice,
    pebbleMatKey: 'ice',
    seed: 311,
  });

  // Towering semicircle ring of frosted dark-basalt boulders & jagged crags
  const boulderRing = [
    [cx - 66, cz + 26, 20, 26, 18], [cx + 66, cz + 26, 20, 24, 18],
    [cx - 72, cz - 14, 19, 34, 20], [cx + 72, cz - 14, 19, 32, 20],
    [cx - 48, cz - 46, 22, 42, 20], [cx + 48, cz - 46, 22, 40, 20],
    [cx, cz - 54, 34, 38, 18],
  ];
  for (let i = 0; i < boulderRing.length; i += 1) {
    const [bx, bz, rx, ry, rz] = boulderRing[i];
    drawRockMound(g, bx, 6, bz, rx, ry, rz, P.basaltXY, {
      topFn: P.snow,
      topMat: 'snow',
      topThreshold: 0.45,
      seed: 320 + i * 7,
    });
  }
  // Dark recessed cavern maw shadow deep behind arch
  g.ellipsoid(cx, 26, cz - 38, 36, 26, 12, P.voidBlack, 'stone');

  // 5 towering pairs of sweeping curved ivory mammoth ribs vaulting overhead (up to ~5.4m tall)
  const ribZOffsets = [38, 18, -2, -22, -40];
  const ribHeights = [98, 108, 102, 92, 78];
  const ribHalfWidths = [64, 68, 66, 58, 48];
  for (let i = 0; i < ribZOffsets.length; i += 1) {
    const rz = cz + ribZOffsets[i];
    const h = ribHeights[i];
    const hw = ribHalfWidths[i];
    for (const side of [-1, 1]) {
      const tipX = cx + side * (i === 0 ? 12 : 4);
      drawBoneCurve(g, [
        [cx + side * hw, 0, rz, 5.4],
        [cx + side * (hw * 0.96), h * 0.36, rz, 4.6],
        [cx + side * (hw * 0.72), h * 0.74, rz, 3.6],
        [cx + side * (hw * 0.36), h * 0.96, rz, 2.7],
        [tipX, h, rz, 2.0],
      ], i % 2 === 0 ? P.bone : P.boneAged, P.tuskIvory, 'plaster');
      // Snow cap clinging along upper rib curve
      if (i <= 2) {
        g.box(cx + side * Math.round(hw * 0.45) - 3, Math.round(h * 0.92), rz - 2, cx + side * Math.round(hw * 0.45) + 3, Math.round(h * 0.96), rz + 2, P.snow, 'snow');
      }
    }
    // Bridge crown ridge bone spine connecting rib pairs front-to-back
    if (i < ribZOffsets.length - 1) {
      drawBeam(g, [cx, h - 2, rz], [cx, ribHeights[i + 1] - 2, cz + ribZOffsets[i + 1]], 2.2, 2.0, P.boneAged, 'plaster');
    }
  }

  // Heavy frozen thick pelts draped solidly across mid-arch flanks (y=18..76, zero banding)
  for (const side of [-1, 1]) {
    for (let z = cz - 26; z <= cz + 26; z += 1) {
      const v = (z - (cz - 26)) / 52;
      if (v < 0.05 || v > 0.95) continue;
      for (let gy = 18; gy <= 76; gy += 1) {
        const t = (gy - 18) / 58;
        const rArch = 64 - t * 20;
        const droop = Math.sin(v * Math.PI * 3.0) * 3.0;
        const x = Math.round(cx + side * (rArch + droop * 0.35));
        const isFrost = t > 0.65 || hash3(x, gy, z, 349) > 0.72;
        g.set(x, gy, z, isFrost ? P.furFrost(x, gy, z) : P.furGrey(x, gy, z), 'fur');
        g.set(x + side, gy, z, isFrost ? P.snow(x, gy, z) : P.furDark(x, gy, z), isFrost ? 'snow' : 'fur');
        g.set(x + side * 2, gy, z, P.furGrey(x, gy, z), 'fur');
      }
    }
  }

  // Dense jagged clusters of translucent pale-blue icicles anchored directly inside rib arches
  const icicleSpots = [
    [cx - 34, 92, cz + 38, 18], [cx + 34, 92, cz + 38, 17],
    [cx - 18, 108, cz + 18, 22], [cx + 18, 108, cz + 18, 20],
    [cx - 46, 80, cz + 18, 16], [cx + 46, 80, cz + 18, 16],
    [cx, 102, cz - 2, 24], [cx - 30, 94, cz - 2, 18], [cx + 30, 94, cz - 2, 18],
  ];
  for (let i = 0; i < icicleSpots.length; i += 1) {
    const [ix, iy, iz, len] = icicleSpots[i];
    drawIcicleCluster(g, ix, iy, iz, 4, len, P.ice, 360 + i * 7);
    // Short ice weld bridge upward into the nearest rib arch core
    drawBeam(g, [ix, iy - 1, iz], [ix, Math.min(118, iy + 5), iz], 1.1, 1.1, P.ice, 'ice');
  }

  // Suspended bone wind-chimes hanging on hemp cords welded into front rib curve (cz+38)
  for (const wx of [cx - 18, cx - 2, cx + 18]) {
    const topY = Math.abs(wx - cx) <= 4 ? 98 : 95;
    // Short hemp suspension cord anchored straight up into rib arch
    drawBeam(g, [wx, topY + 7, cz + 38], [wx, topY - 12, cz + 38], 0.7, 0.7, P.rope, 'thatch');
    g.box(wx - 4, topY - 13, cz + 37, wx + 4, topY - 12, cz + 39, P.bone, 'plaster');
    for (const dx of [-3, 0, 3]) {
      const clen = 7 + ((dx + 3) * 2) % 5;
      drawBeam(g, [wx + dx, topY - 12, cz + 38], [wx + dx, topY - 12 - clen, cz + 38], 0.6, 0.6, P.tuskIvory, 'plaster');
    }
  }

  // Frosted pale-cyan glow crystal clusters tucked at base boulders
  for (const [kx, kz, kh] of [[cx - 44, cz + 26, 18], [cx + 46, cz + 28, 15], [cx - 38, cz - 28, 14]]) {
    drawBeam(g, [kx, 2, kz], [kx + 4, kh, kz + 3], 2.6, 0.6, P.spiritTeal, 'emissive_rune');
    drawBeam(g, [kx + 5, 2, kz - 2], [kx + 10, kh - 4, kz - 3], 2.0, 0.5, P.ice, 'ice');
  }

  // Giant scattered femur/skull trophies seated cleanly on snow apron
  drawSkull(g, cx + 48, 5, cz + 44, 1.5, P.boneAged);
  drawBoneCurve(g, [[cx - 52, 2, cz + 42, 2.8], [cx - 28, 3, cz + 48, 2.0], [cx - 18, 3, cz + 44, 2.6]], P.bone, null, 'plaster');

  return finishLair(id, g, ctx);
}

/**
 * 14. `mlair_t3_spider_canopy_web_arch`
 * Twisted ancient deadwood root-arch (~7.4m x 5.8m x 5.2m tall) spanning a dark lair mouth,
 * layered with sculpted translucent-sheen silk web sheets, radial guy strands, and
 * suspended silk-wrapped prey cocoons.
 */
export function buildSpiderCanopyWebArch(ctx = {}) {
  const id = 'mlair_t3_spider_canopy_web_arch';
  const VS = 0.05;
  const g = makeLairGrid(162, 118, 130, VS, [
    'timber', 'stone', 'foliage', 'silk', 'plaster', 'soil', 'emissive_rune', 'ice',
  ]);
  const P = makePalettes();
  const cx = 81;
  const cz = 65;

  drawGroundPad(g, cx, cz, 74, 58, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mossDark,
    edgeMatKey: 'foliage',
    pebbleColorFn: P.stoneDark,
    seed: 373,
  });

  // Mossy rock root-mounds anchoring both colossal twisted deadwood buttresses
  drawRockMound(g, cx - 50, 6, cz + 2, 24, 22, 26, P.stoneDark, { topFn: P.mossDark, topMat: 'foliage', topThreshold: 0.45, seed: 379 });
  drawRockMound(g, cx + 50, 6, cz + 2, 24, 22, 26, P.stoneDark, { topFn: P.mossDark, topMat: 'foliage', topThreshold: 0.45, seed: 383 });
  // Shadowed rear lair recess backdrop
  drawRockMound(g, cx, 14, cz - 36, 46, 36, 18, P.stoneDark, { topFn: P.mossDark, topMat: 'foliage', seed: 389 });
  g.ellipsoid(cx, 24, cz - 24, 28, 22, 10, P.voidBlack, 'stone');

  // Twisted multi-strand ancient deadwood roots arching high & braiding into canopy (~5.2m)
  for (const side of [-1, 1]) {
    const basePts = [
      [cx + side * 66, 0, cz + 38, 4.2],
      [cx + side * 68, 0, cz - 32, 4.0],
      [cx + side * 46, 0, cz + 46, 3.2],
    ];
    for (let b = 0; b < basePts.length; b += 1) {
      drawBeam(g, basePts[b].slice(0, 3), [cx + side * 48, 28, cz + (b - 1) * 8], basePts[b][3], 3.2, P.deadwood, 'timber', { bendX: side * 6, knotAmp: 0.9, seed: b * 7 });
    }
    // Primary soaring arch trunk
    drawBoneCurve(g, [
      [cx + side * 52, 0, cz + 4, 7.2],
      [cx + side * 54, 34, cz - 2, 5.8],
      [cx + side * 42, 68, cz + 2, 4.6],
      [cx + side * 18, 92, cz + 4, 3.6],
      [cx - side * 10, 98, cz + 2, 2.4],
      [cx - side * 34, 108, cz - 6, 1.3],
    ], P.deadwood, P.deadwoodDark, 'timber');
    // Secondary twisted braiding branch spanning rear arch
    drawBoneCurve(g, [
      [cx + side * 46, 26, cz - 14, 4.8],
      [cx + side * 34, 58, cz - 18, 3.6],
      [cx + side * 10, 84, cz - 14, 2.6],
      [cx - side * 18, 94, cz - 10, 1.5],
    ], P.deadwoodDark, P.deadwood, 'timber');
    // Jagged dead crown spikes jutting skyward
    drawBeam(g, [cx + side * 30, 80, cz + 6], [cx + side * 44, 112, cz + 14], 2.2, 0.7, P.deadwood, 'timber');
    drawBeam(g, [cx + side * 14, 92, cz - 8], [cx + side * 22, 114, cz - 16], 1.8, 0.6, P.deadwoodDark, 'timber');
  }

  // Sculpted radial silk guy strands & concentric catenary web rings across arch corners
  const hubL = [cx - 26, 62, cz + 4];
  const rimL = [
    [cx - 48, 42, cz + 4], [cx - 46, 70, cz + 4], [cx - 20, 90, cz + 4],
    [cx + 6, 94, cz + 4], [cx - 10, 56, cz + 4], [cx - 32, 32, cz + 4],
  ];
  for (let i = 0; i < rimL.length; i += 1) {
    drawWebStrand(g, hubL, rimL[i], 2, P.spiderSilk);
    drawWebStrand(g, rimL[i], rimL[(i + 1) % rimL.length], 4, P.spiderSilk);
    // Inner web ring
    const mA = [hubL[0] + (rimL[i][0] - hubL[0]) * 0.55, hubL[1] + (rimL[i][1] - hubL[1]) * 0.55, cz + 4];
    const mB = [hubL[0] + (rimL[(i + 1) % rimL.length][0] - hubL[0]) * 0.55, hubL[1] + (rimL[(i + 1) % rimL.length][1] - hubL[1]) * 0.55, cz + 4];
    drawWebStrand(g, mA, mB, 2, P.spiderSilk);
  }
  const hubR = [cx + 28, 60, cz + 4];
  const rimR = [
    [cx + 48, 40, cz + 4], [cx + 46, 70, cz + 4], [cx + 22, 88, cz + 4],
    [cx + 2, 92, cz + 4], [cx + 14, 54, cz + 4], [cx + 34, 30, cz + 4],
  ];
  for (let i = 0; i < rimR.length; i += 1) {
    drawWebStrand(g, hubR, rimR[i], 2, P.spiderSilk);
    drawWebStrand(g, rimR[i], rimR[(i + 1) % rimR.length], 4, P.spiderSilk);
    const mA = [hubR[0] + (rimR[i][0] - hubR[0]) * 0.55, hubR[1] + (rimR[i][1] - hubR[1]) * 0.55, cz + 4];
    const mB = [hubR[0] + (rimR[(i + 1) % rimR.length][0] - hubR[0]) * 0.55, hubR[1] + (rimR[(i + 1) % rimR.length][1] - hubR[1]) * 0.55, cz + 4];
    drawWebStrand(g, mA, mB, 2, P.spiderSilk);
  }
  // Overhead scalloped silk canopy veil stretched continuously between front & rear roots
  for (let x = cx - 42; x <= cx + 42; x += 4) {
    drawWebStrand(g, [x, 86 - Math.abs(x - cx) * 0.25, cz + 4], [x, 82 - Math.abs(x - cx) * 0.25, cz - 14], 5, P.spiderSilk);
  }
  // Cross-woven silk canopy ribbons connecting longitudinal strands (6-connected!)
  for (let z = cz - 12; z <= cz + 4; z += 4) {
    drawWebStrand(g, [cx - 42, 76, z], [cx + 42, 76, z], 4, P.spiderSilk);
  }

  // 4 suspended teardrop silk-wrapped prey cocoons hanging directly from root arch (6-connected!)
  const cocoons = [
    [cx - 24, 92, cz + 2, 26, 4.8, 9.5],
    [cx + 22, 92, cz + 4, 30, 4.4, 8.8],
    [cx - 6, 98, cz - 10, 22, 5.2, 10.2],
    [cx + 36, 78, cz - 8, 20, 4.0, 8.0],
  ];
  for (const [kx, topY, kz, drop, rx, ry] of cocoons) {
    const cy = topY - drop;
    // Anchor line straight up into thick arch trunk AND cross-tie laterally if needed
    drawWebStrand(g, [kx, topY + 6, kz], [kx, cy + ry - 2, kz], 0, P.spiderSilk);
    drawWebStrand(g, [kx, topY, kz], [kx, topY, cz + 2], 0, P.spiderSilk);
    g.ellipsoid(kx, cy, kz, rx, ry, rx, (x, y, z) => ((y >> 1) & 1) === 0 ? 0xdde4ea : 0xbec6ce, 'silk');
    // Subtle wrapped band rings
    g.ellipsoid(kx, cy + 2, kz, rx + 0.5, 1.0, rx + 0.5, () => 0xaeb6be, 'silk');
    g.ellipsoid(kx, cy - 3, kz, rx + 0.4, 1.0, rx + 0.4, () => 0xaeb6be, 'silk');
  }

  // Eerie pale venom-green glowing egg sacs & scattered bones tucked in root hollows
  for (const [ex, ez, er] of [[cx - 38, cz + 20, 4.2], [cx - 32, cz + 25, 3.0], [cx + 36, cz + 22, 3.8]]) {
    g.ellipsoid(ex, er * 0.8 + 1, ez, er, er * 1.15, er, P.venomGlow, 'emissive_rune');
  }
  drawSkull(g, cx + 18, 5, cz + 30, 1.05, P.boneAged);

  return finishLair(id, g, ctx);
}

/**
 * 15. `mlair_t3_sunken_bell_ossuary_crypt`
 * Half-sunken mossy limestone abbey crypt entrance (~7.2m x 6.0m x 5.6m tall) featuring
 * a tilted cracked bronze bell suspended in a broken Gothic belfry arch, flanking skull
 * ossuary niches, and descending stone steps.
 */
export function buildSunkenBellOssuaryCrypt(ctx = {}) {
  const id = 'mlair_t3_sunken_bell_ossuary_crypt';
  const VS = 0.05;
  const g = makeLairGrid(156, 126, 132, VS, [
    'ashlar', 'stone', 'foliage', 'brass', 'iron', 'plaster', 'soil', 'emissive_rune',
  ]);
  const P = makePalettes();
  const cx = 78;
  const cz = 66;

  // Half-sunken mossy abbey flagstone terrace (y=0..16 surrounding lowered central stair well!)
  drawGroundPad(g, cx, cz, 72, 60, 1, P.stoneDark, 'stone', {
    edgeColorFn: P.mossDark,
    edgeMatKey: 'foliage',
    pebbleColorFn: P.limestoneXY,
    seed: 401,
  });

  // Elevated terrace flanks leaving wide central descending stair trench (x: cx-22..cx+22, z: cz+4..cz+46)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 18 : cx + 22;
    const x1 = side < 0 ? cx - 22 : 138;
    g.box(x0, 0, 18, x1, 16, cz + 44, P.limestoneDark, 'ashlar');
    // Mossy flagstone terrace cap
    g.box(x0 - 1, 15, 17, x1 + 1, 17, cz + 45, P.limestoneXY, 'ashlar');
    // Low broken Gothic balustrade along flank edges
    for (let z = cz + 6; z <= cz + 40; z += 8) {
      if (z > cz + 30 && side > 0) continue; // collapsed balustrade gap
      g.box(side < 0 ? x1 - 4 : x0, 18, z, side < 0 ? x1 : x0 + 4, 28, z + 4, P.limestoneXY, 'ashlar');
    }
    g.box(side < 0 ? x1 - 5 : x0 - 1, 28, cz + 4, side < 0 ? x1 + 1 : x0 + 5, 31, side < 0 ? cz + 44 : cz + 28, P.limestoneDark, 'ashlar');
  }
  // Walkable front steps descending inward cleanly from front approach curb into sunken crypt mouth
  for (let s = 0; s < 5; s += 1) {
    const sz0 = cz + 44 - s * 7;
    const sy = Math.max(1, 9 - s * 2);
    g.box(cx - 21, 0, sz0 - 6, cx + 21, sy, sz0, P.limestoneXY, 'ashlar');
  }
  // Low welcoming front entry step at y=0..4 bridging ground to terrace stair well
  g.box(cx - 20, 0, cz + 45, cx + 20, 3, cz + 50, P.limestoneDark, 'ashlar');
  // Deep dark crypt doorway chamber at back of terrace + rear Gothic buttresses & mossy mound roof
  g.box(cx - 52, 0, 14, cx + 52, 48, cz - 14, P.limestoneDark, 'ashlar');
  for (const bx of [cx - 42, cx - 18, cx + 18, cx + 42]) {
    g.box(bx - 5, 0, 6, bx + 5, 36, 15, P.limestoneXY, 'ashlar');
    g.box(bx - 4, 37, 9, bx + 4, 46, 15, P.limestoneDark, 'ashlar');
  }
  drawRockMound(g, cx, 46, 30, 48, 12, 22, P.limestoneDark, {
    topFn: P.mossDark,
    topMat: 'foliage',
    topThreshold: 0.25,
    seed: 419,
  });
  g.clearBox(cx - 18, 2, 22, cx + 18, 38, cz - 8);
  g.box(cx - 18, 2, 20, cx + 18, 38, 24, P.voidBlack, 'stone');

  // Towering flanking ossuary masonry piers packed with recessed skull niches
  for (const side of [-1, 1]) {
    const px = cx + side * 34;
    g.box(px - 15, 17, cz - 16, px + 15, 68, cz + 12, P.limestoneXY, 'ashlar');
    // Molded buttress ribs flanking pier
    g.box(px + side * 14, 17, cz - 14, px + side * 19, 54, cz + 10, P.limestoneDark, 'ashlar');
    // Recessed skull ossuary niche on +Z front face (y=26..52)
    g.clearBox(px - 8, 26, cz + 5, px + 8, 52, cz + 13);
    g.box(px - 8, 26, cz + 4, px + 8, 52, cz + 6, P.voidBlack, 'stone');
    // Stacked skulls & bone rows inside niche
    for (const ny of [30, 39, 47]) {
      for (const nx of [-4, 4]) {
        drawSkull(g, px + nx, ny, cz + 8, 0.72, P.boneAged);
      }
    }
    // Overhanging cornice molding
    g.box(px - 17, 66, cz - 18, px + 17, 70, cz + 14, P.limestoneDark, 'ashlar');
    // Jagged mossy ruin top on right vs taller gable pier on left
    const extraH = side < 0 ? 18 : 10;
    for (let y = 71; y <= 71 + extraH; y += 1) {
      if (side > 0 && y > 76 && (Math.abs(y) & 1) === 0) continue;
      g.box(px - 12, y, cz - 12, px + 12, y, cz + 8, P.limestoneXY, 'ashlar');
    }
  }

  // Broken Gothic pointed-arch belfry frame spanning over crypt mouth (y=58..116)
  for (const side of [-1, 1]) {
    const startX = cx + side * 28;
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // Leave jagged broken gap at top-right of arch for dramatic ruined silhouette
      if (side > 0 && t > 0.72) continue;
      const ax = startX - side * Math.pow(t, 0.85) * 28;
      const ay = 66 + Math.sin(t * Math.PI * 0.52) * 46;
      const thickness = 5.5 - t * 1.4;
      g.ellipsoid(ax, ay, cz - 2, thickness, thickness, 7.5, i % 3 === 0 ? P.limestoneDark : P.limestoneXY, 'ashlar');
    }
  }
  // Heavy rusted iron bell yoke & chains suspended diagonally inside broken arch
  drawBeam(g, [cx - 24, 92, cz - 2], [cx + 16, 86, cz - 2], 2.2, 2.0, P.ironRust, 'iron');
  drawChain(g, [cx - 6, 89, cz - 2], [cx - 6, 82, cz - 2], 0, P.ironRust, 'iron');

  // Massive tilted cracked bronze bell (patinated verdigris + bronze!) inside belfry
  const bellCX = cx - 4;
  const bellTopY = 82;
  const bellH = 28;
  for (let dy = 0; dy <= bellH; dy += 1) {
    const t = dy / bellH;
    const rr = 4.2 + Math.pow(t, 0.78) * 13.5;
    // Slight subsidence tilt toward left-front (+X offset along dy)
    const tiltX = bellCX + Math.round(t * 5.0);
    const tiltZ = cz - 2 + Math.round(t * 2.5);
    const y = bellTopY - dy;
    const ir = Math.ceil(rr + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Jagged crack split down front-right bell skirt
        if (t > 0.35 && dx > 3 && Math.abs(dz - rr * 0.6) < 2.2 && Math.abs(dx - (4 + t * 4)) < 1.3) continue;
        if (dy <= 3 ? d <= rr : (d >= rr - 2.3 && d <= rr + 0.1)) {
          const isVerdigris = hash3(tiltX + dx, y, tiltZ + dz, 421) > 0.56 || dy > bellH - 4;
          g.set(tiltX + dx, y, tiltZ + dz, isVerdigris ? P.verdigris(dx, y, dz) : P.bronze(dx, y, dz), 'brass');
        }
      }
    }
  }
  // Heavy rusted iron bell clapper hanging down center
  drawBeam(g, [bellCX, bellTopY - 2, cz - 2], [bellCX + 4, bellTopY - bellH - 3, cz + 1], 1.1, 2.2, P.ironRust, 'iron');

  // Lush moss drapes clinging along ruined cornice & steps
  for (const [mx, my, mz] of [[cx - 38, 69, cz + 10], [cx + 34, 68, cz + 10], [cx - 26, 20, cz + 38], [cx + 28, 18, cz + 36]]) {
    drawRockMound(g, mx, my, mz, 9, 5, 6, P.moss, { matKey: 'foliage', seed: mx + mz });
  }

  // Twin cold pale-teal spirit braziers flanking descending crypt stairs
  drawFireBrazier(g, cx - 30, 17, cz + 32, 5.2, P.ironRust, P.spiritTeal, { height: 14, tripod: false, pedestalFn: P.limestoneDark, pedestalMat: 'ashlar' });
  drawFireBrazier(g, cx + 30, 17, cz + 32, 5.2, P.ironRust, P.spiritTeal, { height: 14, tripod: false, pedestalFn: P.limestoneDark, pedestalMat: 'ashlar' });

  return finishLair(id, g, ctx);
}

/**
 * 16. `mlair_t3_drow_basalt_watch_spire`
 * Faceted Underdark dark-basalt outpost tower (~5.6m x 5.6m x 8.4m tall) with sharp angular
 * buttresses, silver-wrought spiderweb filigree balconies, luminous violet crystal way-lanterns,
 * and hanging dark-silk house banner.
 */
export function buildDrowBasaltWatchSpire(ctx = {}) {
  const id = 'mlair_t3_drow_basalt_watch_spire';
  const VS = 0.05;
  const g = makeLairGrid(128, 180, 128, VS, [
    'stone', 'ashlar', 'forged_metal', 'iron', 'silk', 'emissive_rune', 'glass', 'soil',
  ]);
  const P = makePalettes();
  const cx = 64;
  const cz = 64;

  // Dark basalt obsidian ground apron (compact octagonal spread)
  drawGroundPad(g, cx, cz, 54, 54, 1, P.basaltDark, 'stone', {
    edgeColorFn: P.basaltXZ,
    pebbleColorFn: P.violetGlow,
    pebbleMatKey: 'emissive_rune',
    seed: 431,
  });

  // Faceted hexagonal plinth cluster + 6 aggressive sharp angular buttress fins
  drawBasaltColumn(g, cx, cz, 0, 20, 28, P.basaltXY, 'stone');
  drawBasaltColumn(g, cx, cz, 20, 26, 23, P.basaltDark, 'ashlar');
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    const bx = Math.round(cx + Math.cos(a) * 44);
    const bz = Math.round(cz + Math.sin(a) * 44);
    drawBasaltColumn(g, bx, bz, 0, 28 + (k % 2) * 8, 7.5, P.basaltDark, 'stone', -Math.cos(a) * 8, -Math.sin(a) * 8);
    // Razor-sharp sweeping flying buttress fin gripping tower shaft
    drawBeam(g, [bx, 18, bz], [cx + Math.cos(a) * 14, 72, cz + Math.sin(a) * 14], 4.2, 2.2, P.basaltXY, 'stone');
    // Tiny jagged violet Underdark crystal sprouting firmly from buttress shoulder
    drawBeam(g, [bx, 18, bz], [bx + Math.cos(a) * 5, 36, bz + Math.sin(a) * 5], 2.0, 0.7, P.violetGlow, 'emissive_rune');
  }

  // Sleek tapering fluted dark-slate spire shaft (y=26..132)
  for (let y = 26; y <= 132; y += 1) {
    const t = (y - 26) / 106;
    const r = 18.5 - t * 6.5;
    const isBand = y === 58 || y === 94 || y === 128;
    const ir = Math.ceil(r + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = Math.cos(ang * 6) * 1.1;
        const d = Math.hypot(dx, dz) + flute;
        if (d <= r + (isBand ? 1.4 : 0)) {
          // Recessed glowing violet slit lancet windows along cardinal faces
          const isSlit = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d > r - 2.6 && ((y > 42 && y < 54) || (y > 70 && y < 86) || (y > 102 && y < 118));
          if (isSlit) {
            g.set(cx + dx, y, cz + dz, P.violetGlow(dx, y, dz), 'emissive_rune');
          } else {
            g.set(cx + dx, y, cz + dz, isBand ? P.silverWire(dx, y, dz) : (t > 0.5 ? P.basaltDark(dx, y, dz) : P.basaltXY(dx, y, dz)), isBand ? 'forged_metal' : 'stone');
          }
        }
      }
    }
  }

  // Two projecting upper lookout balconies with silver-wrought spiderweb filigree railings
  const balconies = [
    { y: 60, r: 24 },
    { y: 96, r: 22 },
  ];
  for (const { y, r } of balconies) {
    // Solid stone hexagonal deck plate
    drawBasaltColumn(g, cx, cz, y, y + 3, r, P.basaltXZ, 'ashlar');
    // Continuous silver filigree rim rings seated solidly on top of deck (`railR = r - 2.2`)
    const railR = r - 2.2;
    const segs = 48;
    for (let s = 0; s < segs; s += 1) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const x0 = Math.round(cx + Math.cos(a0) * railR);
      const z0 = Math.round(cz + Math.sin(a0) * railR);
      const x1 = Math.round(cx + Math.cos(a1) * railR);
      const z1 = Math.round(cz + Math.sin(a1) * railR);
      drawBeam(g, [x0, y + 4, z0], [x1, y + 4, z1], 0.55, 0.55, P.silverWire, 'forged_metal');
      drawBeam(g, [x0, y + 11, z0], [x1, y + 11, z1], 0.55, 0.55, P.silverWire, 'forged_metal');
      // Spiderweb vertical posts & delicate diagonal filigree braces
      if (s % 4 === 0) {
        drawBeam(g, [x0, y + 3, z0], [x0, y + 12, z0], 0.55, 0.55, P.silverWire, 'forged_metal');
      }
      if (s % 8 === 0) {
        // Underside filigree scroll bracket tying balcony back into shaft
        drawBeam(g, [x0, y + 1, z0], [Math.round(cx + Math.cos(a0) * 10), y - 10, Math.round(cz + Math.sin(a0) * 10)], 0.9, 0.8, P.silverWire, 'forged_metal');
      }
    }
  }

  // 4 cantilevered filigree way-lantern arms with luminous violet crystal lanterns (upper balcony y=96)
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const armStart = [Math.round(cx + Math.cos(a) * 10), 108, Math.round(cz + Math.sin(a) * 10)];
    const armEnd = [Math.round(cx + Math.cos(a) * 34), 112, Math.round(cz + Math.sin(a) * 34)];
    drawBeam(g, armStart, armEnd, 1.0, 0.85, P.silverWire, 'forged_metal', { bendY: 3 });
    drawChain(g, armEnd, [armEnd[0], 104, armEnd[2]], 0, P.silverWire, 'forged_metal');
    drawHangingLantern(g, armEnd[0], 104, armEnd[2], 12, 3.6, P.silverWire, P.violetGlow);
  }

  // Crown spire split into 4 curved obsidian-basalt needle prongs reaching ~8.4m (y=168)
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2;
    drawBoneCurve(g, [
      [cx + Math.cos(a) * 10, 128, cz + Math.sin(a) * 10, 3.8],
      [cx + Math.cos(a) * 17, 144, cz + Math.sin(a) * 17, 2.8],
      [cx + Math.cos(a) * 12, 158, cz + Math.sin(a) * 12, 1.7],
      [cx + Math.cos(a) * 4, 168, cz + Math.sin(a) * 4, 0.7],
    ], P.basaltDark, P.silverWire, 'stone');
  }
  // Tall luminous violet crystal beacon anchored atop pedestal inside prongs (6-connected!)
  drawBasaltColumn(g, cx, cz, 129, 136, 6.0, P.silverWire, 'forged_metal');
  for (let y = 136; y <= 158; y += 1) {
    const t = (y - 136) / 22;
    const rr = 5.6 * Math.sin(t * Math.PI);
    const ir = Math.ceil(rr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= rr + 0.4) {
          g.set(cx + dx, y, cz + dz, P.violetGlow(dx, y, dz), t > 0.25 && t < 0.75 ? 'emissive_rune' : 'glass');
        }
      }
    }
  }

  // Tall flowing dark-silk house banner hanging from front lower balcony (+Z face)
  drawBanner(g, cx, 96, cz + 25, 7, 46, P.silkDrow, P.silverWire, {
    matKey: 'silk',
    axis: 'x',
    mountBackZ: cz + 14,
    crossbarMat: 'forged_metal',
    crossbarFn: P.silverWire,
    brassFn: P.silverWire,
    swallowTail: true,
    tattered: false,
    emblemFn: (u, v) => (Math.abs(u) < 0.22 && v > 0.25 && v < 0.75) || (Math.abs(v - 0.5) < 0.08 && Math.abs(u) < 0.65) || (Math.abs(Math.abs(u) - 0.45) < 0.08 && v > 0.25 && v < 0.75),
    emblemColor: () => 0xcfd6e2,
    emblemMat: 'forged_metal',
    seed: 55,
  });
  // Silver strut mounting banner bar firmly into balcony deck & tower shaft
  drawBeam(g, [cx - 4, 96, cz + 14], [cx - 4, 96, cz + 25], 0.9, 0.9, P.silverWire, 'forged_metal');
  drawBeam(g, [cx + 4, 96, cz + 14], [cx + 4, 96, cz + 25], 0.9, 0.9, P.silverWire, 'forged_metal');

  return finishLair(id, g, ctx);
}

export const T3_STRONGHOLD_BUILDERS = Object.freeze({
  mlair_t3_orc_bone_bastion_gate: buildOrcBoneBastionGate,
  mlair_t3_troll_mammoth_rib_ice_cairn: buildTrollMammothRibIceCairn,
  mlair_t3_spider_canopy_web_arch: buildSpiderCanopyWebArch,
  mlair_t3_sunken_bell_ossuary_crypt: buildSunkenBellOssuaryCrypt,
  mlair_t3_drow_basalt_watch_spire: buildDrowBasaltWatchSpire,
});
