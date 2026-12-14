/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/conifersAndShrubs.js
 * 22 V2 VoxelCraftKernel subarctic alpine botanical sculptors and descriptors:
 * - Group 1 (10): Alpine Snowline Conifers & Wind-Sculpted Pines (`fam_c10_alpine_conifer`,
 *   `voxelSize: 0.048-0.050m`, curved tapered trunks, gripping roots, multi-tier snow-crowned boughs)
 * - Group 2 (12): Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers
 *   (`fam_c10_alpine_understory`, `voxelSize: 0.024-0.030m`, thin-membrane petals/blades & moss cushions)
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dot chars, zero Mithril, zero smooth primitives.
 */

import {
  polishAlpineCraftGrid,
  stampAlpineGroundPad,
  stampAlpineTrunk,
  stampSnowLayeredBough,
  stampWeatheredRockBlock,
  createAlpineFloraDescriptor,
} from './alpineVoxelEngine.js';

/* ============================================================================
 * Group 1: 10 Alpine Snowline Conifers & Wind-Sculpted Pines (0.048 - 0.050m)
 * Calibrated strictly inside LOD0 1,800 - 4,780v golden band
 * ========================================================================== */

function sculptHeavySnowTowerFir(vol, pal) {
  const cx = 16;
  const cz = 16;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 101);
  stampWeatheredRockBlock(vol, 7, 0, 8, 13, 4, 14, pal);
  stampAlpineTrunk(vol, cx, cz, 0, 44, 1.45, pal, { midCurveX: -1, leanX: 0 });
  for (const [vy, r] of [[10, 6], [18, 5], [26, 4], [34, 4], [41, 2]]) {
    stampSnowLayeredBough(vol, cx, vy, cz, r, pal, { snowHeavy: true });
  }
  vol.box(cx, 44, cz, cx, 47, cz, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptCliffWelcomePine(vol, pal) {
  stampAlpineGroundPad(vol, 16, 16, 10, 9, pal, 102);
  stampWeatheredRockBlock(vol, 5, 0, 10, 15, 10, 22, pal);
  stampAlpineTrunk(vol, 12, 16, 7, 36, 1.6, pal, {
    midCurveX: 4,
    midCurveZ: 1,
    leanX: 8,
    leanZ: 1,
  });
  vol.sculptTaperedSpine(
    [
      { x: 18, y: 27, z: 17, r: 1.25, color: pal.barkDark },
      { x: 25, y: 28, z: 17, r: 1.05, color: pal.barkMid },
    ],
    { stepsPerSeg: 12, matKey: 1 }
  );
  stampSnowLayeredBough(vol, 25, 28, 17, 5, pal, { snowHeavy: true, trunkX: 18, trunkZ: 17 });
  stampSnowLayeredBough(vol, 14, 21, 14, 4, pal, { snowHeavy: false, trunkX: 15, trunkZ: 16 });
  stampSnowLayeredBough(vol, 20, 36, 17, 5, pal, { snowHeavy: true });
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptRimeSilverSpruce(vol, pal) {
  const cx = 15;
  const cz = 15;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 103);
  stampAlpineTrunk(vol, cx, cz, 0, 44, 1.45, pal, { midCurveZ: 1 });
  for (const [vy, r] of [[11, 5], [20, 4], [29, 4], [37, 3], [42, 2]]) {
    stampSnowLayeredBough(vol, cx, vy, cz, r, pal, {
      leafDark: pal.needleMid,
      leafMid: pal.needleSpruce,
      leafLight: pal.needleBright,
      snowHeavy: true,
      icicles: true,
    });
  }
  vol.box(cx, 45, cz, cx, 47, cz, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptWindbentSlantLarch(vol, pal) {
  stampAlpineGroundPad(vol, 16, 15, 10, 9, pal, 104);
  stampWeatheredRockBlock(vol, 6, 0, 11, 12, 5, 18, pal);
  stampAlpineTrunk(vol, 11, 15, 0, 39, 1.55, pal, {
    midCurveX: 4,
    leanX: 9,
    leanZ: 1,
  });
  const boughs = [
    [15, 15, 15, 5, 13, 15],
    [18, 23, 16, 5, 16, 15],
    [20, 31, 16, 4, 18, 16],
    [21, 38, 16, 3, 20, 16],
  ];
  for (const [bx, vy, bz, r, tx, tz] of boughs) {
    stampSnowLayeredBough(vol, bx, vy, bz, r, pal, {
      leafDark: pal.larchGold,
      leafMid: pal.larchSunGold,
      leafLight: pal.larchSunGold,
      snowHeavy: true,
      trunkX: tx,
      trunkZ: tz,
    });
  }
  vol.box(20, 40, 15, 22, 42, 17, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptTwinTrunkBlackPine(vol, pal) {
  stampAlpineGroundPad(vol, 16, 15, 9, 8, pal, 105);
  stampAlpineTrunk(vol, 14, 15, 0, 37, 1.45, pal, {
    midCurveX: -2,
    leanX: -4,
    barkPrimary: pal.rockBasalt,
    barkSecondary: pal.barkDark,
  });
  stampAlpineTrunk(vol, 18, 15, 0, 33, 1.4, pal, {
    midCurveX: 2,
    leanX: 5,
    barkPrimary: pal.rockBasalt,
    barkSecondary: pal.barkDark,
  });
  stampSnowLayeredBough(vol, 10, 24, 15, 4, pal, { snowHeavy: true, trunkX: 12, trunkZ: 15 });
  stampSnowLayeredBough(vol, 10, 36, 15, 4, pal, { snowHeavy: true, trunkX: 10, trunkZ: 15 });
  stampSnowLayeredBough(vol, 23, 21, 15, 4, pal, { snowHeavy: true, trunkX: 21, trunkZ: 15 });
  stampSnowLayeredBough(vol, 23, 32, 15, 4, pal, { snowHeavy: true, trunkX: 23, trunkZ: 15 });
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptIcicleSnagOldFir(vol, pal) {
  const cx = 15;
  const cz = 15;
  stampAlpineGroundPad(vol, cx, cz, 9, 9, pal, 106);
  stampWeatheredRockBlock(vol, 17, 0, 10, 24, 6, 18, pal);
  stampAlpineTrunk(vol, cx, cz, 0, 42, 1.75, pal, { midCurveX: -1 });
  stampSnowLayeredBough(vol, cx, 12, cz, 6, pal, { snowHeavy: true, icicles: true });
  stampSnowLayeredBough(vol, cx - 1, 21, cz, 5, pal, { snowHeavy: true, icicles: true, trunkX: cx, trunkZ: cz });
  stampSnowLayeredBough(vol, cx + 1, 28, cz, 4, pal, { snowHeavy: true, icicles: true, trunkX: cx, trunkZ: cz });

  // Bare deadwood cross-boughs draped with snow caps & translucent blue icicles
  vol.box(cx - 7, 35, cz, cx + 7, 35, cz, pal.barkMid);
  vol.box(cx - 7, 36, cz, cx + 7, 36, cz, pal.snowFresh);
  for (const [ix, len] of [[cx - 7, 5], [cx - 4, 3], [cx + 4, 4], [cx + 7, 5]]) {
    vol.box(ix, 35 - len, cz, ix, 34, cz, (len & 1) === 0 ? pal.icePale : pal.iceDeepBlue);
  }
  vol.box(cx - 1, 41, cz - 1, cx + 1, 44, cz + 1, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptWindTwistedErmansBirch(vol, pal) {
  stampAlpineGroundPad(vol, 15, 15, 9, 9, pal, 107);
  stampWeatheredRockBlock(vol, 6, 0, 9, 13, 5, 16, pal);
  stampAlpineTrunk(vol, 13, 15, 0, 34, 1.5, pal, {
    midCurveX: 3,
    midCurveZ: 1,
    leanX: 7,
    leanZ: 2,
    barkPrimary: pal.birchWhite,
    barkSecondary: pal.barkMid,
  });
  vol.sculptTaperedSpine(
    [
      { x: 15, y: 14, z: 15, r: 1.25, color: pal.birchWhite },
      { x: 9, y: 22, z: 14, r: 1.05, color: pal.birchCream },
    ],
    { stepsPerSeg: 10, matKey: 1 }
  );
  stampSnowLayeredBough(vol, 9, 22, 14, 4, pal, {
    leafDark: pal.needleSpruce,
    leafMid: pal.larchSunGold,
    leafLight: pal.needleBright,
    snowHeavy: true,
  });
  stampSnowLayeredBough(vol, 18, 26, 17, 5, pal, {
    leafDark: pal.needleMid,
    leafMid: pal.needleSpruce,
    leafLight: pal.needleBright,
    snowHeavy: true,
    trunkX: 17,
    trunkZ: 16,
  });
  stampSnowLayeredBough(vol, 20, 34, 17, 4, pal, {
    leafDark: pal.needleSpruce,
    leafMid: pal.mossGreen,
    leafLight: pal.larchSunGold,
    snowHeavy: true,
  });
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptSnowcapIronthornCypress(vol, pal) {
  const cx = 14;
  const cz = 14;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 108);
  stampAlpineTrunk(vol, cx, cz, 0, 41, 1.45, pal, {
    barkPrimary: pal.mossRustRed,
    barkSecondary: pal.barkDark,
  });
  for (const [vy, r, heavy] of [[10, 4, false], [18, 5, false], [26, 4, true], [34, 4, true], [40, 3, true]]) {
    stampSnowLayeredBough(vol, cx, vy, cz, r, pal, {
      leafDark: pal.needleShadow,
      leafMid: pal.needleSpruce,
      leafLight: pal.mossGreen,
      snowHeavy: heavy,
    });
  }
  vol.box(cx, 42, cz, cx, 44, cz, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptHoarfrostJadeWhitePine(vol, pal) {
  const cx = 16;
  const cz = 16;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 109);
  stampAlpineTrunk(vol, cx, cz, 0, 37, 1.5, pal, {
    midCurveX: -1,
    leanX: 2,
    barkPrimary: pal.rockSlate,
    barkSecondary: pal.barkMid,
  });
  const clouds = [
    [16, 14, 16, 5, 16, 16],
    [12, 22, 17, 4, 15, 16],
    [20, 29, 15, 4, 17, 16],
    [18, 36, 16, 4, 18, 16],
  ];
  for (const [bx, vy, bz, r, tx, tz] of clouds) {
    stampSnowLayeredBough(vol, bx, vy, bz, r, pal, {
      leafDark: pal.needleMid,
      leafMid: pal.needleSpruce,
      leafLight: pal.needleBright,
      snowHeavy: true,
      icicles: true,
      trunkX: tx,
      trunkZ: tz,
    });
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptRidgeLightningPine(vol, pal) {
  stampAlpineGroundPad(vol, 16, 15, 10, 9, pal, 110);
  stampWeatheredRockBlock(vol, 7, 0, 9, 23, 6, 20, pal);
  stampAlpineTrunk(vol, 14, 15, 4, 38, 1.45, pal, {
    midCurveX: -2,
    leanX: -5,
    barkPrimary: pal.rockBasalt,
    barkSecondary: pal.barkDark,
  });
  vol.box(9, 37, 15, 10, 40, 15, pal.mossRustRed);
  stampAlpineTrunk(vol, 16, 15, 4, 35, 1.5, pal, {
    midCurveX: 3,
    leanX: 6,
    barkPrimary: pal.barkDark,
    barkSecondary: pal.barkMid,
  });
  stampSnowLayeredBough(vol, 21, 24, 15, 5, pal, { snowHeavy: true, trunkX: 19, trunkZ: 15 });
  stampSnowLayeredBough(vol, 22, 34, 15, 5, pal, { snowHeavy: true, trunkX: 22, trunkZ: 15 });
  vol.box(21, 36, 14, 23, 39, 16, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

/* ============================================================================
 * Group 2: 12 Cold-Heath Dwarf Shrubs, Mosses & Alpine Wildflowers (0.024 - 0.030m)
 * Strict flora vertex cap: 850 <= vertexCount <= 2400, drawCalls = 1
 * ========================================================================== */

function sculptSnowRedberryShrub(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 201);
  for (const [dx, dz, topY] of [[-3, -1, 7], [3, -1, 8], [0, 3, 7], [0, 0, 10]]) {
    vol.sculptTaperedSpine(
      [
        { x: cx, y: 1, z: cz, r: 1.15, color: pal.barkDark },
        { x: cx + dx, y: topY, z: cz + dz, r: 1.05, color: pal.barkMid },
      ],
      { stepsPerSeg: 10, matKey: 1 }
    );
    stampSnowLayeredBough(vol, cx + dx, topY, cz + dz, 3, pal, { snowHeavy: false });
  }
  for (const [bx, by, bz] of [[7, 7, 11], [17, 8, 11], [12, 7, 17], [10, 10, 10], [14, 10, 14], [12, 9, 8]]) {
    vol.set(bx, by, bz, pal.berryCrimson);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptHighlandRhododendron(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 202);
  const clusters = [
    [-3, -2, 6, pal.flowerViolet],
    [3, -1, 7, pal.berryCrimson],
    [0, 3, 6, pal.flowerViolet],
    [0, 0, 8, pal.berryCrimson],
  ];
  for (const [dx, dz, cy, bloomCol] of clusters) {
    vol.box(cx - 1, 1, cz - 1, cx + 1, cy, cz + 1, pal.barkMid);
    vol.ellipsoid(cx + dx, cy, cz + dz, 3.1, 1.6, 3.0, (_x, y) => (y > cy ? pal.needleBright : pal.needleMid), 1);
    vol.box(cx + dx - 1, cy + 1, cz + dz - 1, cx + dx + 1, cy + 2, cz + dz + 1, bloomCol);
    vol.set(cx + dx, cy + 2, cz + dz, pal.sulfurGold);
  }
  vol.box(8, 6, 9, 9, 6, 10, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptEdelweissTuft(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 203);
  stampWeatheredRockBlock(vol, 5, 0, 7, 10, 4, 13, pal);
  for (const [sx, sz, h] of [[12, 12, 12], [16, 10, 10], [11, 16, 9]]) {
    vol.box(sx, 1, sz, sx, h, sz, pal.sageFrost);
    vol.sculptThinMembrane(
      { x: sx, y: 2, z: sz },
      { x: sx + 2, y: 5, z: sz + 1 },
      { x: sx + 3, y: 4, z: sz + 1 },
      { color: pal.sageFrost, edgeColor: pal.frostRime, thickness: 1, steps: 6, matKey: 1 }
    );
    vol.box(sx - 2, h, sz, sx + 2, h, sz, pal.snowFresh);
    vol.box(sx, h, sz - 2, sx, h, sz + 2, pal.snowFresh);
    vol.set(sx - 1, h, sz - 1, pal.birchCream);
    vol.set(sx + 1, h, sz + 1, pal.birchCream);
    vol.set(sx, h + 1, sz, pal.sulfurGold);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptTundraPurpleHeather(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 204);
  const mounds = [
    [cx - 3, 2, cz - 2, 3.8, 2.0, 3.6, pal.flowerViolet],
    [cx + 3, 2, cz - 1, 3.6, 2.0, 3.4, pal.berryCrimson],
    [cx, 2, cz + 3, 3.8, 2.1, 3.6, pal.flowerViolet],
    [cx, 4, cz, 3.2, 2.0, 3.2, pal.flowerViolet],
  ];
  for (const [mx, my, mz, rx, ry, rz, topCol] of mounds) {
    vol.ellipsoid(mx, my, mz, rx, ry, rz, (_x, vy) => (vy <= 1 ? pal.needleMid : topCol), 1);
  }
  for (const [sx, sz, h] of [[10, 11, 7], [12, 12, 8], [15, 11, 7], [12, 15, 7]]) {
    vol.box(sx, 2, sz, sx, h, sz, pal.flowerViolet);
    vol.set(sx, h + 1, sz, pal.snowFresh);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptHighlandRedMossMeadow(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 9, 9, pal, 205);
  stampWeatheredRockBlock(vol, 5, 0, 6, 11, 4, 12, pal);
  const hummocks = [
    [cx + 2, 2, cz + 1, 4.4, 2.0, 4.2, pal.mossRustRed],
    [cx - 2, 2, cz + 3, 4.0, 1.8, 3.6, pal.mossTender],
    [cx + 3, 2, cz - 3, 3.8, 1.8, 3.6, pal.lichenOchre],
  ];
  for (const [hx, hy, hz, rx, ry, rz, cMain] of hummocks) {
    vol.ellipsoid(hx, hy, hz, rx, ry, rz, (_x, vy) => (vy >= hy ? cMain : pal.mossGreen), 1);
  }
  for (const [sx, sz, topY] of [[13, 13, 6], [15, 14, 5], [11, 15, 5]]) {
    vol.box(sx, 2, sz, sx, topY, sz, pal.lichenOchre);
    vol.set(sx, topY + 1, sz, pal.berryCrimson);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptHardyThornScrub(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 206);
  for (const [dx, dz, topY] of [[-4, -3, 7], [4, -2, 8], [-3, 4, 7], [4, 3, 7]]) {
    vol.sculptTaperedSpine(
      [
        { x: cx, y: 1, z: cz, r: 1.2, color: pal.barkDark },
        { x: cx + dx, y: topY, z: cz + dz, r: 1.0, color: pal.tussockStraw },
      ],
      { stepsPerSeg: 10, matKey: 1 }
    );
  }
  vol.box(cx - 4, 6, cz - 4, cx + 4, 7, cz + 4, pal.barkMid);
  vol.box(cx - 3, 8, cz - 3, cx + 3, 8, cz + 3, pal.snowPacked);
  vol.box(cx - 2, 9, cz - 2, cx + 2, 9, cz + 2, pal.snowFresh);
  for (const [bx, by, bz] of [[8, 7, 10], [16, 7, 11], [10, 7, 16], [15, 7, 15]]) {
    vol.set(bx, by, bz, pal.berryCrimson);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptIceedgeGlobeflower(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 207);
  vol.box(6, 1, 8, 10, 2, 13, pal.iceDeepBlue);
  vol.box(7, 3, 9, 9, 3, 12, pal.icePale);
  vol.ellipsoid(13, 2, 13, 3.8, 1.5, 3.6, pal.mossGreen, 1);
  for (const [fx, fz, h] of [[13, 13, 12], [16, 11, 10], [11, 16, 10]]) {
    vol.box(fx, 2, fz, fx, h - 1, fz, pal.mossTender);
    vol.box(fx - 1, h - 1, fz - 1, fx + 1, h + 1, fz + 1, pal.sulfurGold);
    vol.set(fx, h + 1, fz, pal.thermalGlow);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptCreviceSnowLotus(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 208);
  stampWeatheredRockBlock(vol, 4, 0, 7, 9, 7, 17, pal);
  stampWeatheredRockBlock(vol, 15, 0, 7, 20, 7, 17, pal);
  vol.box(cx - 2, 1, cz - 2, cx + 2, 3, cz + 2, pal.mossTender);
  for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
    vol.sculptThinMembrane(
      { x: cx, y: 2, z: cz },
      { x: cx + dx, y: 6, z: cz + dz },
      { x: cx + Math.sign(dx) * 2, y: 10, z: cz + Math.sign(dz) * 2 },
      { color: pal.birchCream, edgeColor: pal.mossTender, thickness: 1, steps: 8, matKey: 1 }
    );
  }
  vol.box(cx - 1, 4, cz - 1, cx + 1, 8, cz + 1, pal.flowerViolet);
  vol.set(cx, 9, cz, pal.barkLenticel);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptFrostleafLingonberry(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 209);
  const mats = [
    [cx - 2, 2, cz - 2, 3.8, 1.8, 3.6, pal.needleSpruce],
    [cx + 3, 2, cz + 1, 3.8, 1.8, 3.6, pal.mossRustRed],
    [cx, 2, cz + 3, 3.6, 1.8, 3.4, pal.needleMid],
  ];
  for (const [mx, my, mz, rx, ry, rz, leafCol] of mats) {
    vol.ellipsoid(mx, my, mz, rx, ry, rz, (_x, vy) => (vy <= 1 ? pal.barkDark : leafCol), 1);
  }
  for (const [bx, by, bz] of [[9, 4, 10], [15, 4, 13], [12, 4, 11], [11, 4, 15]]) {
    vol.box(bx, by, bz, bx + 1, by, bz, pal.berryCrimson);
  }
  vol.box(9, 4, 8, 11, 4, 9, pal.snowFresh);
  vol.set(14, 4, 15, pal.flowerViolet);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptCreepingAlpineJuniper(vol, pal) {
  stampAlpineGroundPad(vol, 13, 12, 9, 8, pal, 210);
  stampWeatheredRockBlock(vol, 4, 0, 7, 10, 6, 17, pal);
  vol.sculptTaperedSpine(
    [
      { x: 9, y: 3, z: 12, r: 1.25, color: pal.barkDark },
      { x: 19, y: 2, z: 12, r: 1.05, color: pal.barkMid },
    ],
    { stepsPerSeg: 12, matKey: 1 }
  );
  stampSnowLayeredBough(vol, 14, 4, 12, 4, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 19, 3, 12, 3, pal, { snowHeavy: true });
  for (const [bx, by, bz] of [[16, 4, 9], [20, 3, 10], [15, 4, 15]]) {
    vol.set(bx, by, bz, pal.flowerViolet);
    vol.set(bx, by + 1, bz, pal.iceDeepBlue);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptColdwindTussockGrass(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 8, 8, pal, 211);
  vol.ellipsoid(cx, 2, cz, 3.8, 1.8, 3.6, (_x, vy) => (vy <= 1 ? pal.barkDark : pal.larchGold), 1);
  const blades = [
    [-2, -2, 13, 5],
    [-1, 0, 15, 6],
    [-2, 2, 12, 5],
    [1, -2, 14, 5],
    [1, 2, 13, 5],
  ];
  for (let i = 0; i < blades.length; i += 1) {
    const [ox, oz, h, driftX] = blades[i];
    const colA = (i & 1) === 0 ? pal.tussockStraw : pal.larchGold;
    vol.sculptThinMembrane(
      { x: cx + ox, y: 2, z: cz + oz },
      { x: cx + ox + Math.round(driftX * 0.45), y: Math.round(h * 0.7), z: cz + oz },
      { x: cx + ox + driftX, y: h, z: cz + oz },
      { color: colA, edgeColor: pal.larchSunGold, thickness: 1, steps: 10, matKey: 1 }
    );
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptSnowmeltGreenMossPad(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 9, 9, pal, 212);
  vol.box(6, 1, 7, 10, 2, 11, pal.icePale);
  const cushions = [
    [cx + 1, 2, cz + 1, 4.6, 2.2, 4.4, pal.mossTender],
    [cx - 3, 2, cz + 3, 3.4, 1.8, 3.2, pal.mossGreen],
    [cx + 3, 2, cz - 3, 3.4, 1.8, 3.2, pal.sulfurGold],
  ];
  for (const [mx, my, mz, rx, ry, rz, cTop] of cushions) {
    vol.ellipsoid(mx, my, mz, rx, ry, rz, (_x, vy) => (vy >= my ? cTop : pal.mossGreen), 1);
  }
  for (const [sx, sz, h] of [[13, 13, 6], [15, 12, 5], [11, 14, 5]]) {
    vol.box(sx, 2, sz, sx, h, sz, pal.sulfurGold);
    vol.set(sx, h + 1, sz, pal.lichenOchre);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

/* ============================================================================
 * Exported 22 Descriptors (10 Conifers + 12 Shrubs/Mosses/Flowers)
 * ========================================================================== */

const CONIFER_AND_SHRUB_SPECS = [
  // --- Group 1: 10 Alpine Snowline Conifers & Wind-Sculpted Pines (voxelSize: 0.048-0.050m) ---
  {
    id: 'c10_alp_heavy_snow_tower_fir',
    name: '厚雪塔冷杉',
    nameEn: 'Heavy-Snow Tiered Alpine Fir',
    lore: '五层伞状枝叶上覆厚实白雪而下垂深绿松针，树根紧扣覆霜板岩，抵御铁荆山口彻骨北风。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 32, sy: 50, sz: 32,
    declaredPrimitives: 140,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'five_tier_white_snow_over_deep_fir_green',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'tower_fir', 'layered_snow'],
    sculptFn: sculptHeavySnowTowerFir,
  },
  {
    id: 'c10_alp_cliff_welcome_pine',
    name: '悬崖迎客松',
    nameEn: 'Crag-Cantilevered Highland Pine',
    lore: '虬曲灰褐主干自风化岩缝斜探而出，平展侧枝积满新雪，常为攀越陡崖的行商指引山道。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 34, sy: 42, sz: 32,
    declaredPrimitives: 120,
    declaredVertices: 4800,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'cliff_leaning_pine_flat_snow_boughs',
    interactionPurpose: 'cliff_trail_waymarker',
    tags: ['alpine_flora', 'snowline_conifer', 'cliff_pine', 'highland_crag'],
    sculptFn: sculptCliffWelcomePine,
  },
  {
    id: 'c10_alp_rime_silver_spruce',
    name: '霜挂银云杉',
    nameEn: 'Rime-Draped Silver Needle Spruce',
    lore: '挺拔树冠披挂晶莹白霜，上层积雪与下层灰绿银针分明交错，树皮皴裂间嵌有暗绿地衣。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 30, sy: 50, sz: 30,
    declaredPrimitives: 135,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'rime_icicle_silver_green_spruce_spire',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'silver_spruce', 'frost_rime'],
    sculptFn: sculptRimeSilverSpruce,
  },
  {
    id: 'c10_alp_windbent_slant_larch',
    name: '风折落叶松',
    nameEn: 'Wind-Bent Golden Highland Larch',
    lore: '顺应高原盛行寒风向一侧倾斜生长，金褐余针与枝头薄雪相映，裸露盘根牢锁冻土碎石。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 32, sy: 44, sz: 30,
    declaredPrimitives: 120,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'wind_swept_amber_larch_under_snow_cap',
    interactionPurpose: 'windward_ridge_flora',
    tags: ['alpine_flora', 'snowline_conifer', 'slant_larch', 'wind_sculpted'],
    sculptFn: sculptWindbentSlantLarch,
  },
  {
    id: 'c10_alp_twin_trunk_black_pine',
    name: '雪压双黑松',
    nameEn: 'Snow-Bowed Twin-Trunk Black Pine',
    lore: '同根并立的双株墨黑松干在厚雪重压下微弯相依，层叠针簇托着洁白雪帽与冰晶细挂。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 32, sy: 44, sz: 30,
    declaredPrimitives: 125,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'twin_dark_bark_trunks_snow_crowned',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'twin_black_pine', 'layered_snow'],
    sculptFn: sculptTwinTrunkBlackPine,
  },
  {
    id: 'c10_alp_icicle_snag_old_fir',
    name: '冰挂枯老杉',
    nameEn: 'Icicle-Hung Weathered Snag Fir',
    lore: '半枯沧桑老杉仅余下枝吐露墨绿寒针，高处横枝垂满剔透冰凌，树洞内积着松果与干苔。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 30, sy: 46, sz: 30,
    declaredPrimitives: 120,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'snag_fir_deadwood_icicles_lower_needles',
    interactionPurpose: 'subarctic_timber_snag',
    tags: ['alpine_flora', 'snowline_conifer', 'icicle_fir', 'old_growth'],
    sculptFn: sculptIcicleSnagOldFir,
  },
  {
    id: 'c10_alp_wind_twisted_ermans_birch',
    name: '矮曲寒岳桦',
    nameEn: 'Wind-Twisted Timberline White Birch',
    lore: '雪线边缘生长的浅白剥皮岳桦被狂风吹塑成低矮曲干，疏枝挂雪，根畔簇拥耐寒红褐苔藓。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.048,
    sx: 30, sy: 40, sz: 30,
    declaredPrimitives: 115,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'peeling_pale_bark_gnarled_timberline_birch',
    interactionPurpose: 'timberline_shelter_flora',
    tags: ['alpine_flora', 'timberline_birch', 'wind_twisted', 'red_moss'],
    sculptFn: sculptWindTwistedErmansBirch,
  },
  {
    id: 'c10_alp_snowcap_ironthorn_cypress',
    name: '雪顶铁荆柏',
    nameEn: 'Snow-Crowned Ironthorn Cypress',
    lore: '密实鳞叶凝聚成厚重深翠树冠，顶端覆着皑皑白雪，暗红树皮坚硬耐寒，常见于霜关古道。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 28, sy: 46, sz: 28,
    declaredPrimitives: 120,
    declaredVertices: 4800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'dense_columnar_cypress_snow_crest',
    interactionPurpose: 'frostgate_roadside_tree',
    tags: ['alpine_flora', 'snowline_conifer', 'ironthorn_cypress', 'frostgate'],
    sculptFn: sculptSnowcapIronthornCypress,
  },
  {
    id: 'c10_alp_hoarfrost_jade_white_pine',
    name: '雾凇玉白松',
    nameEn: 'Hoarfrost Rime White-Bark Pine',
    lore: '夜雾凝华在苍绿松枝表层结满洁白雾凇，朝霞映照下宛若琼枝玉叶，枝底仍露深翠针簇。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 32, sy: 42, sz: 32,
    declaredPrimitives: 130,
    declaredVertices: 4800,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'crystalline_hoarfrost_over_jade_pine_boughs',
    interactionPurpose: 'scenic_rime_canopy',
    tags: ['alpine_flora', 'snowline_conifer', 'hoarfrost_pine', 'crystalline_rime'],
    sculptFn: sculptHoarfrostJadeWhitePine,
  },
  {
    id: 'c10_alp_ridge_lightning_pine',
    name: '孤脊雷击松',
    nameEn: 'Lone-Ridge Lightning-Split Pine',
    lore: '矗立裸岩山脊的古松曾遭雷火劈裂焦黑半干，残存侧冠依旧顶雪苍翠，根底散落灰白碎石。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.05,
    sx: 32, sy: 44, sz: 30,
    declaredPrimitives: 120,
    declaredVertices: 4800,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'charred_split_trunk_with_snowladen_side_crown',
    interactionPurpose: 'ridge_orientation_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'lightning_pine', 'mountain_ridge'],
    sculptFn: sculptRidgeLightningPine,
  },

  // --- Group 2: 12 Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers (0.024-0.030m) ---
  {
    id: 'c10_alp_snow_redberry_shrub',
    name: '雪地红果灌',
    nameEn: 'Snow-Dusted Crimson Berry Shrub',
    lore: '低矮交错的暗褐枝条顶着零星白雪，深绿革质叶片间缀满鲜红浆果，是寒冬飞鸟的口粮。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 15, sz: 24,
    declaredPrimitives: 34,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'crimson_winter_berries_under_snow_tufts',
    interactionPurpose: 'forage_winter_berries',
    tags: ['alpine_flora', 'cold_shrub', 'redberry', 'winter_forage'],
    sculptFn: sculptSnowRedberryShrub,
  },
  {
    id: 'c10_alp_highland_rhododendron',
    name: '高山杜鹃丛',
    nameEn: 'Highland Snow-Edge Rhododendron',
    lore: '贴地丛生的厚实墨绿叶簇半掩于残雪之中，枝顶盛放粉紫与绯红花团，点亮荒凉碎石山坡。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 14, sz: 24,
    declaredPrimitives: 36,
    declaredVertices: 2400,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'violet_crimson_rhododendron_blooms_in_snow',
    interactionPurpose: 'alpine_nectar_botanical',
    tags: ['alpine_flora', 'alpine_flower', 'rhododendron', 'highland_slope'],
    sculptFn: sculptHighlandRhododendron,
  },
  {
    id: 'c10_alp_edelweiss_tuft',
    name: '雪绒白花簇',
    nameEn: 'Crag-Crest Woolly Edelweiss Tuft',
    lore: '覆满银白细绒的星状花瓣簇拥着鹅黄花蕊，扎根覆霜灰岩浅土，在凛冽高寒山风中挺立。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.024,
    sx: 24, sy: 16, sz: 24,
    declaredPrimitives: 32,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'star_shaped_white_petals_golden_stamens',
    interactionPurpose: 'rare_alpine_herb_gather',
    tags: ['alpine_flora', 'alpine_flower', 'edelweiss', 'crag_herb'],
    sculptFn: sculptEdelweissTuft,
  },
  {
    id: 'c10_alp_tundra_purple_heather',
    name: '冻原紫石楠',
    nameEn: 'Permafrost Violet Heather Cushion',
    lore: '细密紫红花穗铺满耐寒矮灌枝头，叶隙残留细碎霜粒，根部与灰绿冻土地衣紧密交织成片。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 12, sz: 24,
    declaredPrimitives: 34,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'purple_heather_carpet_with_frost_granules',
    interactionPurpose: 'tundra_groundcover_pollen',
    tags: ['alpine_flora', 'tundra_heather', 'purple_bloom', 'permafrost'],
    sculptFn: sculptTundraPurpleHeather,
  },
  {
    id: 'c10_alp_highland_red_moss_meadow',
    name: '高原红苔甸',
    nameEn: 'Highland Rust-Moss Permafrost Mat',
    lore: '湿冷融雪浸润出锈红与翠绿交错的厚实苔藓草甸，边缘散落浅灰砾石与零星未化的白雪斑。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.03,
    sx: 24, sy: 10, sz: 24,
    declaredPrimitives: 36,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'rust_red_and_emerald_moss_patchwork',
    interactionPurpose: 'highland_turf_cover',
    tags: ['alpine_flora', 'red_moss', 'tundra_meadow', 'snowmelt'],
    sculptFn: sculptHighlandRedMossMeadow,
  },
  {
    id: 'c10_alp_hardy_thorn_scrub',
    name: '耐寒棘刺丛',
    nameEn: 'Wind-Packed Hardy Thorn Scrub',
    lore: '灰褐硬刺密布的贴地灌木抱团抵御风雪，枝端残留暗红干果，顶面覆着一层被风吹平的硬雪。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 12, sz: 24,
    declaredPrimitives: 32,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'interlocked_brown_thorns_windpacked_snow_crust',
    interactionPurpose: 'highland_brush_cover',
    tags: ['alpine_flora', 'thorn_scrub', 'wind_crust', 'ironthorn'],
    sculptFn: sculptHardyThornScrub,
  },
  {
    id: 'c10_alp_iceedge_globeflower',
    name: '冰缘金莲丛',
    nameEn: 'Glacier-Edge Golden Globeflower',
    lore: '紧邻融冰水洼生长的翠绿掌状叶丛，托起明黄饱满的花朵，与周遭蓝白残冰形成鲜明冷暖对比。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.024,
    sx: 24, sy: 16, sz: 24,
    declaredPrimitives: 34,
    declaredVertices: 2400,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'bright_gold_blossoms_beside_blue_melt_ice',
    interactionPurpose: 'alchemy_blossom_forage',
    tags: ['alpine_flora', 'alpine_flower', 'globeflower', 'glacier_edge'],
    sculptFn: sculptIceedgeGlobeflower,
  },
  {
    id: 'c10_alp_crevice_snow_lotus',
    name: '岩缝雪莲株',
    nameEn: 'Basalt-Cleft Highland Snow Lotus',
    lore: '层叠半透淡绿苞叶自积雪玄武岩裂隙间舒展，包裹紫褐花心，周边岩石斑驳着霜白与黄绿地衣。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.024,
    sx: 24, sy: 14, sz: 24,
    declaredPrimitives: 36,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'pale_jade_bracts_violet_core_in_basalt_cleft',
    interactionPurpose: 'high_altitude_medicinal_herb',
    tags: ['alpine_flora', 'snow_lotus', 'rare_herb', 'rock_crevice'],
    sculptFn: sculptCreviceSnowLotus,
  },
  {
    id: 'c10_alp_frostleaf_lingonberry',
    name: '霜叶越橘丛',
    nameEn: 'Frost-Tinted Alpine Lingonberry Mat',
    lore: '经霜染成紫红与深绿的越橘矮丛伏地蔓延，薄雪缝隙里露出成串暗红酸果与潮湿腐殖黑土。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 10, sz: 24,
    declaredPrimitives: 34,
    declaredVertices: 2400,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'russet_purple_leaves_tart_red_lingonberries',
    interactionPurpose: 'forage_tart_lingonberries',
    tags: ['alpine_flora', 'lingonberry', 'frost_foliage', 'berry_mat'],
    sculptFn: sculptFrostleafLingonberry,
  },
  {
    id: 'c10_alp_creeping_alpine_juniper',
    name: '匍匐高山柏',
    nameEn: 'Prostrate Snow-Band Alpine Juniper',
    lore: '紧贴斜坡岩石横向匍匐生长的苍翠矮柏，上层针叶积着白雪条带，枝底隐现蓝紫粉霜球果。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 26, sy: 12, sz: 24,
    declaredPrimitives: 38,
    declaredVertices: 2400,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'prostrate_evergreen_mat_with_snow_ribbons',
    interactionPurpose: 'slope_stabilizing_shrub',
    tags: ['alpine_flora', 'creeping_juniper', 'snow_band', 'rock_slope'],
    sculptFn: sculptCreepingAlpineJuniper,
  },
  {
    id: 'c10_alp_coldwind_tussock_grass',
    name: '寒风枯茅草',
    nameEn: 'Wind-Combed Highland Tussock Grass',
    lore: '成簇枯黄与浅褐的高原茅草顺风倒伏在冻土小丘上，草根夹杂残雪与灰绿苔斑，野趣苍凉。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.026,
    sx: 24, sy: 18, sz: 24,
    declaredPrimitives: 30,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'golden_straw_tussock_blades_leaning_downwind',
    interactionPurpose: 'steppe_highland_groundcover',
    tags: ['alpine_flora', 'tussock_grass', 'wind_combed', 'highland_turf'],
    sculptFn: sculptColdwindTussockGrass,
  },
  {
    id: 'c10_alp_snowmelt_green_moss_pad',
    name: '融雪嫩苔垫',
    nameEn: 'Snowmelt Tender Cushion Moss Pad',
    lore: '向阳碎石间初融雪水滋养出绒毯般的嫩绿与金绿苔垫，边缘尚留白雪薄壳与湿润暗褐泥土。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.028,
    sx: 24, sy: 10, sz: 24,
    declaredPrimitives: 32,
    declaredVertices: 2400,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'velvety_lime_green_moss_cushion_in_meltwater',
    interactionPurpose: 'sunny_snowmelt_microflora',
    tags: ['alpine_flora', 'cushion_moss', 'snowmelt', 'highland_turf'],
    sculptFn: sculptSnowmeltGreenMossPad,
  },
];

export const CONIFER_AND_SHRUB_ENTRIES = Object.freeze(
  CONIFER_AND_SHRUB_SPECS.map((spec) => createAlpineFloraDescriptor(spec))
);
