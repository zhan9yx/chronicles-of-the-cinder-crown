/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/mastercraftPart1.js
 * Voxel V3 Wave 11 Carbon-06 Full-Pack Mastercraft Builders (24 / 24 Entries)
 * - Group A: 8 Signature Water-Body & Riverbed Micro-Landscapes (water_flow)
 * - Group B: 6 Cliff Waterfall, Thermal & Icicle Cascade Wonders (cascade_mist)
 * - Group C: 10 Four-Season Mist, Firefly, Blossom & Sunbeam Volumetric Dioramas (atmosphere_particle)
 *
 * All 24 entries conform to rule[4] flora_and_landforms:
 * - voxelSizeMeters in [0.028m, 0.034m] (<= 0.050m)
 * - Tight 3-axis voxel span >= 80 x 56 x 80 (Y >= 48, >> 24 x 22 x 20)
 * - Visible tones >= 12, LOD0 <= 400,000v, DrawCalls <= 4 DC
 * - Strict 6-connected single component (components === 1, 0 DISCONNECTED, 0 DRAPE_GAP)
 * - Strict hygiene: zero middle-dot, zero emoji, zero smooth primitive words.
 */

import {
  grid,
  paint,
  strand,
  drape,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

function qPaint(kind, baseHex, qx = 3, qy = 2, qz = 3) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function setCell(g, x, y, z, color, mat = 1) {
  g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
}

function columnY(g, cx, y0, y1, cz, rx, rz, color, mat = 1) {
  const ax = Math.max(0.6, rx);
  const az = Math.max(0.6, rz);
  const xLo = Math.max(0, Math.floor(cx - ax));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + ax));
  const zLo = Math.max(0, Math.floor(cz - az));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + az));
  const isFn = typeof color === 'function';
  for (let y = Math.max(0, Math.round(y0)); y <= Math.min(g.dimY - 1, Math.round(y1)); y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      const dz = (z - cz) / az;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / ax;
        if (dx * dx + dz * dz <= 1.0) {
          g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
        }
      }
    }
  }
}

function revolveY(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, mat);
    }
  }
}

function sculptDioramaBase(g, opts) {
  const {
    cx,
    cz,
    rx,
    rz,
    baseH,
    slopeH,
    bedrockPaint,
    subPaint,
    topPaint,
    seed = 1.0,
  } = opts;
  const xLo = Math.max(0, Math.floor(cx - rx - 2));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 2));
  const zLo = Math.max(0, Math.floor(cz - rz - 2));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 2));
  for (let z = zLo; z <= zHi; z += 1) {
    for (let x = xLo; x <= xHi; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + 0.07 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 5 - seed * 0.8);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const mound = Math.max(0, 1 - r2);
      const wave = 1.5 * Math.sin(x * 0.08 + seed) * Math.cos(z * 0.08 - seed);
      const h = Math.max(4, Math.round(baseH + slopeH * Math.pow(mound, 0.72) + wave * mound));
      const rockTop = Math.max(2, Math.floor(h * 0.45));
      g.box(x, 0, z, x, rockTop, z, bedrockPaint);
      if (h - 2 >= rockTop + 1) {
        g.box(x, rockTop + 1, z, x, h - 2, z, subPaint);
      }
      g.box(x, Math.max(1, h - 1), z, x, h, z, topPaint);
    }
  }
}

function stampGrassTuft(g, cx, y0, cz, h, colA, colB) {
  const offsets = [
    [0, 0, h],
    [-2, 1, Math.max(3, h - 2)],
    [2, -1, Math.max(3, h - 3)],
    [1, 2, Math.max(2, h - 4)],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oz, bh] = offsets[i];
    strand(
      g,
      [
        [cx, y0, cz],
        [cx + ox, y0 + Math.floor(bh * 0.55), cz + oz],
        [cx + Math.round(ox * 1.6), y0 + bh, cz + Math.round(oz * 1.6)],
      ],
      i % 2 === 0 ? colA : colB,
      0
    );
  }
}

/* ============================================================================
 * GROUP A: 8 Signature Water-Body & Riverbed Micro-Landscapes (water_flow)
 * ========================================================================== */

/**
 * 1. c7_atmo_water_rapid_channel (急流河道谱)
 * Mossy canyon boulder banks flanking a stepped 3-drop mountain rapid channel with mid-stream
 * riffle rocks and continuous churning white-foam wave chevrons.
 */
function buildWaterRapidChannel(id, ctx) {
  const vs = 0.030;
  const g = grid(116, 78, 112, vs);

  const gorgeRock = qPaint('ashlar', 0x454d52, 3, 2, 3);
  const wetCobble = qPaint('tile', 0x626e73, 3, 2, 3);
  const bankMoss = qPaint('thatch', 0x3f703a, 2, 2, 2);
  const brightMoss = qPaint('thatch', 0x61994e, 2, 2, 2);
  const deepRapid = qPaint('glaze', 0x1b5c75, 3, 2, 3);
  const shallowRapid = qPaint('glaze', 0x5bc2c9, 3, 2, 3);
  const rapidFoam = qPaint('plaster', 0xf0f8fa, 2, 2, 2);
  const pineStub = qPaint('timber', 0x5e412a, 2, 2, 2);

  for (let z = 8; z <= 104; z += 1) {
    const curve = 6 * Math.sin(z * 0.055);
    const stepDrop = z < 38 ? 10 : z < 70 ? 5 : 0;
    for (let x = 8; x <= 108; x += 1) {
      const nx = (x - 58) / 49;
      const nz = (z - 56) / 47;
      if (nx * nx + nz * nz > 1.03) continue;

      const chanDist = Math.abs(x - (58 + curve));
      if (chanDist > 21) {
        // Asymmetric high canyon rock banks rising up to y=66 on -X and y=52 on +X
        const bankFrac = Math.min(1, (chanDist - 21) / 26);
        const peakBias = x < 58 ? 46 : 32;
        const h = Math.round(16 + stepDrop + peakBias * Math.pow(bankFrac, 0.78) + 3 * Math.sin(z * 0.11));
        g.box(x, 0, z, x, h - 3, z, gorgeRock);
        g.box(x, h - 2, z, x, h, z, h > 30 ? bankMoss : wetCobble);
      } else {
        const bedY = 8 + stepDrop;
        const waterY = 15 + stepDrop;
        g.box(x, 0, z, x, bedY, z, wetCobble);
        const isRiffleLip = Math.abs(z - 38) <= 2 || Math.abs(z - 70) <= 2;
        const isShoreFoam = chanDist >= 18 && (x + z) % 3 !== 0;
        const col = isRiffleLip || isShoreFoam ? rapidFoam : chanDist < 10 ? deepRapid : shallowRapid;
        const mat = isRiffleLip || isShoreFoam ? 1 : 'translucent_water';
        g.box(x, bedY + 1, z, x, waterY, z, col, mat);
      }
    }
  }

  // Mid-stream wet boulders splitting the torrent & throwing continuous white-foam wake chevrons
  for (const [bx, by, bz, r] of [
    [56, 26, 28, 7],
    [62, 21, 54, 8],
    [53, 16, 84, 7],
  ]) {
    g.ellipsoid(bx, by, bz, r, r * 0.85, r * 1.1, gorgeRock);
    g.ellipsoid(bx, by + r * 0.65, bz - 1, r * 0.55, 2, r * 0.55, brightMoss);
    // Continuous V-shaped whitewater wake crests trailing downstream (+Z)
    strand(g, [[bx, by - 1, bz + r], [bx - 8, by - 3, bz + r + 10]], rapidFoam, 2.0);
    strand(g, [[bx, by - 1, bz + r], [bx + 8, by - 3, bz + r + 10]], rapidFoam, 2.0);
  }

  // Overhanging canyon driftwood snag anchored into high left crag (reaches y=72)
  g.sculptTaperedSpine([
    { x: 20, y: 54, z: 44, r: 4.0 },
    { x: 32, y: 65, z: 48, r: 2.8 },
    { x: 44, y: 71, z: 52, r: 1.6 },
  ], { colorFn: pineStub, stepsPerSeg: 12 });
  g.ellipsoid(22, 58, 44, 7, 3, 6, brightMoss);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 2. c7_atmo_water_still_deep_lake (静谧深湖谱)
 * Stepped alpine slate shoreline plunging into a tranquil deep sapphire-and-jade mirror lake
 * revealing a sunken driftwood trunk & swaying underwater macrophytes, anchored by a mossy crag & cedar stump.
 */
function buildWaterStillDeepLake(id, ctx) {
  const vs = 0.030;
  const g = grid(118, 76, 114, vs);

  const lakeSlate = qPaint('ashlar', 0x3e4a54, 3, 2, 3);
  const pebbleShelf = qPaint('tile', 0x76828a, 3, 2, 3);
  const shoreMoss = qPaint('thatch', 0x3b6e45, 2, 2, 2);
  const deepSapphire = qPaint('glaze', 0x143954, 4, 2, 4);
  const midTeal = qPaint('glaze', 0x296e80, 4, 2, 4);
  const shallowJade = qPaint('glaze', 0x62b8b5, 4, 2, 4);
  const rippleGlint = qPaint('plaster', 0xe6f2f5, 3, 1, 2);
  const sunkenWood = qPaint('timber', 0x4f3826, 2, 2, 2);
  const waterWeed = paint('thatch', 0x2c785c);

  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 110; x += 1) {
      const nx = (x - 59) / 50;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;

      // Shore bluff along -Z/-X corner stepping down into deep calm lake basin toward +Z/+X
      const shoreDist = (x - 24) * 0.62 + (z - 22) * 0.78;
      if (shoreDist < 34) {
        const bluffT = Math.max(0, (34 - shoreDist) / 34);
        const h = Math.round(24 + 34 * Math.pow(bluffT, 0.85) + 2 * Math.sin(x * 0.1 - z * 0.1));
        g.box(x, 0, z, x, h - 3, z, lakeSlate);
        g.box(x, h - 2, z, x, h, z, h > 30 ? shoreMoss : pebbleShelf);
      } else {
        // Stepped submerged lakebed shelves (y=6..18) filled up to mirror surface y=23!
        const depthStep = shoreDist < 48 ? 16 : shoreDist < 68 ? 10 : 5;
        g.box(x, 0, z, x, depthStep, z, shoreDist < 52 ? pebbleShelf : lakeSlate);
        const waterCol = shoreDist < 48 ? shallowJade : shoreDist < 70 ? midTeal : deepSapphire;
        // Subtle mirror scale-ripples across top water layer y=23
        const onRipple = ((z % 11 === 0) && (Math.floor((x + z) / 5) % 4 === 0));
        g.box(x, depthStep + 1, z, x, 22, z, waterCol, 'translucent_water');
        setCell(g, x, 23, z, onRipple ? rippleGlint : waterCol, onRipple ? 1 : 'translucent_water');
      }
    }
  }

  // Submerged driftwood log & underwater kelp/waterweeds visible on the lakebed below y=23
  g.sculptTaperedSpine([
    { x: 46, y: 15, z: 54, r: 3.2 },
    { x: 68, y: 11, z: 72, r: 2.6 },
    { x: 86, y: 8, z: 84, r: 1.8 },
  ], { colorFn: sunkenWood, stepsPerSeg: 14 });
  for (const [wx, wz, wh] of [
    [58, 66, 11],
    [64, 58, 10],
    [76, 78, 12],
    [82, 68, 11],
  ]) {
    strand(g, [[wx, 8, wz], [wx + 2, 8 + wh, wz + 1]], waterWeed, 1.1);
  }

  // Ancient mossy cedar stump & lakeside boulder crowning the northwest bluff (reaches y=70)
  g.sculptTaperedSpine([
    { x: 34, y: 46, z: 32, r: 7.5 },
    { x: 36, y: 60, z: 34, r: 5.5 },
    { x: 40, y: 70, z: 38, r: 3.2 },
  ], { colorFn: sunkenWood, stepsPerSeg: 12 });
  g.ellipsoid(46, 42, 28, 10, 8, 9, lakeSlate);
  g.ellipsoid(46, 48, 28, 7, 3, 6, shoreMoss);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 3. c7_atmo_water_humus_marsh (腐殖沼泽谱)
 * Peat-humus dark-amber wetland shallow pools covered in floating green duckweed & buff marsh-foam,
 * rising marsh gas bubble columns anchored to submerged roots, a tall hollow bog stump, and cattail reeds.
 */
function buildWaterHumusMarsh(id, ctx) {
  const vs = 0.030;
  const g = grid(114, 78, 110, vs);

  const peatDark = qPaint('plaster', 0x33291e, 3, 2, 3);
  const humusMud = qPaint('plaster', 0x52422d, 3, 2, 3);
  const duckweed = qPaint('thatch', 0x5e7d32, 2, 2, 2);
  const bogWater = qPaint('glaze', 0x454724, 3, 2, 3);
  const marshFoam = qPaint('plaster', 0xd4cfa9, 2, 1, 2);
  const rottedBogWood = qPaint('timber', 0x4a3726, 2, 2, 2);
  const reedStem = paint('thatch', 0x7d803e);
  const cattailHead = paint('timber', 0x54331d);

  for (let z = 8; z <= 102; z += 1) {
    for (let x = 8; x <= 106; x += 1) {
      const nx = (x - 57) / 48;
      const nz = (z - 55) / 46;
      if (nx * nx + nz * nz > 1.03) continue;

      const hummock = Math.sin(x * 0.08 + 0.5) * Math.cos(z * 0.08 - 0.3) + 0.4 * Math.cos((x - z) * 0.07);
      if (hummock > 0.25) {
        const h = Math.round(15 + 11 * (hummock - 0.25));
        g.box(x, 0, z, x, h - 2, z, peatDark);
        g.box(x, h - 1, z, x, h, z, h > 18 ? duckweed : humusMud);
      } else {
        g.box(x, 0, z, x, 8, z, peatDark);
        const patch = (Math.floor(x / 4) + Math.floor(z / 4)) % 6;
        g.box(x, 9, z, x, 14, z, bogWater, 'translucent_water');
        if (patch === 0) setCell(g, x, 15, z, duckweed);
        else if (patch === 3 && hummock > 0.05) setCell(g, x, 15, z, marshFoam);
      }
    }
  }

  // Gnarled hollow bog tree stump & arching exposed peat roots (y=14..70)
  g.sculptTaperedSpine([
    { x: 44, y: 15, z: 48, r: 10.5 },
    { x: 42, y: 42, z: 46, r: 7.8 },
    { x: 39, y: 68, z: 44, r: 4.5 },
  ], { colorFn: rottedBogWood, stepsPerSeg: 16 });
  g.clearBox(41, 24, 49, 47, 46, 56);
  for (const [rx, rz] of [
    [24, 62],
    [62, 64],
    [58, 30],
  ]) {
    strand(g, [[44, 22, 48], [rx, 14, rz]], rottedBogWood, 2.6);
  }

  // Connected marsh-gas bubble columns & surface foam rings rising from submerged bog floor
  for (const [bx, bz] of [
    [68, 66],
    [76, 52],
    [54, 78],
  ]) {
    strand(g, [[bx, 8, bz], [bx, 17, bz]], marshFoam, 1.2);
    g.ellipsoid(bx, 15, bz, 3.2, 1.2, 3.2, marshFoam);
  }

  // Tall wetland cattail reed clusters (rising to y=72)
  for (const [cx, cz, h] of [
    [82, 42, 52],
    [88, 52, 56],
    [78, 80, 48],
    [32, 76, 50],
  ]) {
    strand(g, [[cx, 13, cz], [cx + 3, 13 + h, cz + 2]], reedStem, 1.0);
    columnY(g, cx + 2, 13 + h - 12, 13 + h - 4, cz + 1, 1.8, 1.8, cattailHead);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 4. c7_atmo_water_sulfur_thermal (硫磺温泉谱)
 * Bright yellow sulfur-crusted travertine terraces holding milky jade-turquoise boiling thermal water,
 * backed by mineral boulders and a continuous swirling white steam plume rising from the spring eye.
 */
function buildWaterSulfurThermal(id, ctx) {
  const vs = 0.030;
  const g = grid(116, 86, 112, vs);

  const mineralRock = qPaint('ashlar', 0x5e5449, 3, 2, 3);
  const sinterCream = qPaint('plaster', 0xdcd4c0, 3, 2, 3);
  const sulfurYellow = qPaint('plaster', 0xebd038, 2, 2, 2);
  const sulfurGold = qPaint('tile', 0xc49b22, 2, 2, 2);
  const milkyThermal = qPaint('glaze', 0x7ad9d1, 3, 2, 3);
  const deepThermal = qPaint('glaze', 0x2d7d82, 3, 2, 3);
  const steamWhite = qPaint('plaster', 0xf2f6f7, 3, 3, 3);
  const steamSoft = qPaint('plaster', 0xd2dfe3, 3, 3, 3);

  sculptDioramaBase(g, {
    cx: 58,
    cz: 56,
    rx: 49,
    rz: 47,
    baseH: 9,
    slopeH: 9,
    bedrockPaint: mineralRock,
    subPaint: sinterCream,
    topPaint: sinterCream,
    seed: 2.1,
  });

  // Two stepped travertine thermal basins bordered by bright canary-yellow sulfur crystal rims
  const pools = [
    { cx: 68, cz: 66, rx: 30, rz: 26, floorY: 13, lipY: 20 },
    { cx: 48, cz: 46, rx: 25, rz: 22, floorY: 19, lipY: 27 },
  ];
  for (const p of pools) {
    for (let z = p.cz - p.rz - 4; z <= p.cz + p.rz + 4; z += 1) {
      for (let x = p.cx - p.rx - 4; x <= p.cx + p.rx + 4; x += 1) {
        const r = Math.hypot((x - p.cx) / p.rx, (z - p.cz) / p.rz);
        if (r > 1.12) continue;
        if (r <= 0.86) {
          g.box(x, 6, z, x, p.floorY, z, sinterCream);
          g.box(x, p.floorY + 1, z, x, p.lipY - 1, z, r < 0.36 ? milkyThermal : deepThermal, 'translucent_water');
        } else if (r <= 1.02) {
          g.box(x, 6, z, x, p.lipY, z, sinterCream);
          setCell(g, x, p.lipY + 1, z, (x + z) % 3 === 0 ? sulfurGold : sulfurYellow);
        } else {
          g.box(x, 6, z, x, p.lipY - 3, z, sinterCream);
        }
      }
    }
  }

  // Mineral-stained rear thermal crag outcrop (y=16..56)
  g.ellipsoid(34, 34, 32, 16, 22, 14, mineralRock);
  g.ellipsoid(38, 26, 36, 12, 8, 10, sulfurGold);

  // Continuous ascending white geothermal steam column anchored directly in the upper boiling pool center (48, 26, 46 -> y=80)
  for (let s = 0; s <= 10; s += 1) {
    const t = s / 10;
    const sx = Math.round(48 + 12 * Math.sin(t * 3.6) + t * 8);
    const sy = Math.round(25 + t * 52);
    const sz = Math.round(46 + 8 * Math.cos(t * 3.2));
    const sr = 5.2 + t * 5.8;
    g.ellipsoid(sx, sy, sz, sr * 1.1, sr * 0.8, sr, s % 2 === 0 ? steamWhite : steamSoft);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 5. c7_atmo_water_shoal_bay (浅滩海湾谱)
 * Sunlit cream-white coral sand beach washed by layered emerald-turquoise surf waves & lacy
 * white shore-foam lines, accented with coral heads, seashells, and a weathered coastal sea-stack rock.
 */
function buildWaterShoalBay(id, ctx) {
  const vs = 0.030;
  const g = grid(122, 74, 116, vs);

  const reefStone = qPaint('ashlar', 0x4f5e66, 3, 2, 3);
  const coralSand = qPaint('plaster', 0xe6d9bc, 4, 2, 4);
  const wetSand = qPaint('plaster', 0xc7b593, 4, 2, 4);
  const deepBay = qPaint('glaze', 0x165378, 4, 2, 4);
  const emeraldSurf = qPaint('glaze', 0x52ded4, 3, 2, 3);
  const surfFoam = qPaint('plaster', 0xf7fcff, 2, 1, 2);
  const coralPink = paint('tile', 0xd96c62);
  const coralGold = paint('tile', 0xd9a145);
  const seaKelp = qPaint('thatch', 0x3b7861, 2, 2, 2);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 114; x += 1) {
      const nx = (x - 61) / 52;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // Sloping sandy beach along -Z rising to y=24, shelving down toward +Z surf waters
      const surfLine = z + 7 * Math.sin(x * 0.06);
      const sandY = Math.max(6, Math.round(25 - ((surfLine - 16) / 92) * 19));
      g.box(x, 0, z, x, Math.max(3, sandY - 3), z, reefStone);
      g.box(x, Math.max(4, sandY - 2), z, x, sandY, z, sandY > 17 ? coralSand : wetSand);

      if (sandY < 16) {
        const waveCrest1 = Math.abs(surfLine - 58) < 2.6;
        const waveCrest2 = Math.abs(surfLine - 82) < 2.6;
        const swashFoam = sandY === 15;
        const isFoam = waveCrest1 || waveCrest2 || swashFoam;
        const waterTop = waveCrest1 || waveCrest2 ? 18 : 16;
        const wCol = isFoam ? surfFoam : sandY > 11 ? emeraldSurf : deepBay;
        g.box(x, sandY + 1, z, x, waterTop, z, wCol, isFoam ? 1 : 'translucent_water');
      }
    }
  }

  // Tall wave-undercut coastal sea-stack pinnacle on the west headland (x=28, z=40, y=14..68)
  for (let y = 14; y <= 68; y += 1) {
    const t = (y - 14) / 54;
    // Wave-cut notch waist around y=22..30
    const waist = 1 - 0.24 * Math.exp(-Math.pow((y - 24) / 6, 2));
    const r = (15 - t * 5.5) * waist;
    columnY(g, 30 + t * 4, y, y, 40, r * 1.15, r * 0.95, y > 63 ? seaKelp : reefStone);
  }

  // Branching coral clusters & pastel conch shells on the sunlit sandbar
  for (const [cx, cy, cz, col] of [
    [76, 15, 52, coralPink],
    [88, 13, 66, coralGold],
    [52, 18, 42, coralPink],
  ]) {
    strand(g, [[cx, cy, cz], [cx - 3, cy + 7, cz + 2]], col, 1.5);
    strand(g, [[cx, cy, cz], [cx + 3, cy + 6, cz - 2]], col, 1.4);
  }
  g.ellipsoid(82, 22, 32, 3.2, 2.2, 2.4, surfFoam);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 6. c7_atmo_water_subterranean_glow (暗河荧光谱)
 * Subterranean cavern river gorge with glowing cyan-teal bioluminescent algae veins beneath the
 * dark water, flanking crystal clusters, and a stalactite-to-stalagmite limestone cave pillar.
 */
function buildWaterSubterraneanGlow(id, ctx) {
  const vs = 0.030;
  const g = grid(116, 84, 112, vs);

  const cavernStone = qPaint('ashlar', 0x262936, 3, 2, 3);
  const karstGrey = qPaint('ashlar', 0x424759, 3, 2, 3);
  const darkRiver = qPaint('glaze', 0x10283b, 3, 2, 3);
  const biolumeCyan = qPaint('glaze', 0x3ed4c8, 2, 2, 2);
  const crystalGlow = paint('glaze', 0x80fff2);
  const caveCalcite = qPaint('plaster', 0x7c8294, 2, 2, 2);

  for (let z = 8; z <= 104; z += 1) {
    const bend = 7 * Math.sin(z * 0.05);
    for (let x = 8; x <= 108; x += 1) {
      const nx = (x - 58) / 49;
      const nz = (z - 56) / 47;
      if (nx * nx + nz * nz > 1.03) continue;

      const dChan = Math.abs(x - (58 + bend));
      if (dChan > 20) {
        const shelfH = Math.round(18 + Math.min(1, (dChan - 20) / 26) * 24 + 2 * Math.cos(z * 0.1));
        g.box(x, 0, z, x, shelfH - 2, z, cavernStone);
        g.box(x, shelfH - 1, z, x, shelfH, z, karstGrey);
      } else {
        g.box(x, 0, z, x, 8, z, cavernStone);
        // Bioluminescent moss-algae ribbons glowing along the submerged riverbed
        const algaeVein = Math.abs(dChan - 9) < 2.4 && (z % 4 !== 0);
        if (algaeVein) {
          setCell(g, x, 9, z, crystalGlow, 'emissive_biolume');
        }
        g.box(x, algaeVein ? 10 : 9, z, x, 16, z, dChan < 11 ? darkRiver : biolumeCyan, 'translucent_water');
      }
    }
  }

  // Overarching cavern roof brow & fused stalactite-stalagmite limestone column on -X/-Z (y=18..79)
  for (let y = 18; y <= 79; y += 1) {
    const t = (y - 18) / 61;
    // Hourglass cave column profile widest at base & ceiling crown, waisted mid-height
    const waist = 5.5 + 11 * Math.pow(Math.abs(t - 0.48) * 2, 1.7);
    columnY(g, 30, y, y, 44, waist, waist * 0.9, caveCalcite);
  }
  // Vaulted cave ceiling eave jutting out from the main column with hanging dripstone stalactites!
  g.ellipsoid(46, 74, 40, 24, 6, 16, cavernStone);
  for (const [sx, sz, drop] of [
    [46, 40, 18],
    [56, 38, 22],
    [38, 50, 15],
  ]) {
    g.sculptTaperedSpine([
      { x: sx, y: 72, z: sz, r: 3.2 },
      { x: sx, y: 72 - drop, z: sz, r: 0.9 },
    ], { colorFn: caveCalcite, stepsPerSeg: 10 });
  }

  // Glowing subterranean cyan crystal clusters sprouting along the right cavern bank
  for (const [cx, cy, cz, tx, ty, tz] of [
    [86, 22, 62, 92, 38, 64],
    [84, 22, 65, 79, 34, 68],
    [88, 22, 66, 94, 33, 70],
    [34, 24, 78, 29, 37, 81],
  ]) {
    g.sculptTaperedSpine([
      { x: cx, y: cy, z: cz, r: 2.6 },
      { x: tx, y: ty, z: tz, r: 0.9 },
    ], { colorFn: () => 0x66fff0, matKey: 'emissive_biolume', stepsPerSeg: 10 });
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 7. c7_atmo_water_frozen_rift (冰封裂隙谱)
 * Thick fractured blue-white glacier pack ice split open by an ink-blue freezing water lead,
 * bordered by frost foam and dramatic tilted pressure-ice thrust shards soaring skyward.
 */
function buildWaterFrozenRift(id, ctx) {
  const vs = 0.032;
  const g = grid(126, 94, 114, vs);

  const abyssWater = qPaint('glaze', 0x0f2740, 3, 2, 3);
  const glacialBlue = qPaint('glaze', 0x3b86b0, 3, 3, 3);
  const paleIce = qPaint('glaze', 0x80c7e3, 3, 3, 3);
  const frostSnow = qPaint('plaster', 0xeef8ff, 3, 2, 3);
  const darkRock = qPaint('ashlar', 0x2c3540, 4, 2, 4);

  for (let z = 8; z <= 106; z += 1) {
    const riftCenter = 60 + 10 * Math.sin(z * 0.045);
    const riftHalf = 10 + Math.round(3 * Math.cos(z * 0.07));
    for (let x = 8; x <= 112; x += 1) {
      const nx = (x - 60) / 51;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;

      const dRift = Math.abs(x - riftCenter);
      g.box(x, 0, z, x, 6, z, darkRock);
      if (dRift < riftHalf) {
        // Ink-blue freezing glacial water lead with crushed white brash-ice rim
        const brash = dRift >= riftHalf - 2 && ((x + z) % 3 !== 0);
        g.box(x, 7, z, x, 15, z, brash ? frostSnow : abyssWater, brash ? 1 : 'translucent_water');
      } else {
        // Multi-layered thick pack-ice floe shelves
        const iceTop = 21 + Math.round(3 * Math.sin(x * 0.08) * Math.cos(z * 0.08));
        g.box(x, 7, z, x, 13, z, glacialBlue);
        g.box(x, 14, z, x, iceTop - 2, z, paleIce);
        g.box(x, iceTop - 1, z, x, iceTop, z, dRift < riftHalf + 5 ? paleIce : frostSnow);
      }
    }
  }

  // Upthrust jagged pressure-ridge ice slabs tilted sharply along both margins of the glacial rift (reaching y=72!)
  const iceShards = [
    { x0: 36, z0: 46, tx: 11, tz: 4, h: 66, rx: 13, rz: 8 },
    { x0: 32, z0: 70, tx: 9, tz: -3, h: 38, rx: 10, rz: 6 },
    { x0: 86, z0: 54, tx: -11, tz: 4, h: 46, rx: 11, rz: 7 },
    { x0: 82, z0: 80, tx: -8, tz: -4, h: 34, rx: 9, rz: 6 },
  ];
  for (const sh of iceShards) {
    for (let dy = 0; dy <= sh.h; dy += 1) {
      const t = dy / sh.h;
      const cx = Math.round(sh.x0 + sh.tx * t);
      const cz = Math.round(sh.z0 + sh.tz * t);
      const wx = Math.max(1, Math.round(sh.rx * (1 - 0.78 * t)));
      const wz = Math.max(1, Math.round(sh.rz * (1 - 0.72 * t)));
      for (let dz = -wz; dz <= wz; dz += 1) {
        for (let dx = -wx; dx <= wx; dx += 1) {
          if (Math.abs(dx) / wx + Math.abs(dz) / wz > 1.08) continue;
          const col = dx === wx || dy > sh.h - 4 ? frostSnow : dx > 0 ? paleIce : glacialBlue;
          setCell(g, cx + dx, 19 + dy, cz + dz, col);
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 8. c7_atmo_water_brackish_estuary (河口咸淡谱)
 * Tidal delta mudbank where ochre-olive river water collides with deep blue-teal seawater along
 * a diagonal white-foam shear line, anchored by an overarching prop-root mangrove tree.
 */
function buildWaterBrackishEstuary(id, ctx) {
  const vs = 0.032;
  const g = grid(122, 82, 116, vs);

  const deltaSilt = qPaint('plaster', 0x594834, 4, 2, 4);
  const mudBank = qPaint('plaster', 0x735e44, 3, 2, 3);
  const siltyRiver = qPaint('glaze', 0x878c56, 3, 2, 3);
  const brackishMix = qPaint('glaze', 0x5c8578, 3, 2, 3);
  const oceanTide = qPaint('glaze', 0x225566, 3, 2, 3);
  const shearFoam = qPaint('plaster', 0xebe8dc, 2, 1, 2);
  const mangroveBark = qPaint('timber', 0x543a28, 2, 2, 2);
  const mangroveLeaf = qPaint('thatch', 0x3f783b, 3, 2, 3);
  const leafSun = qPaint('thatch', 0x69a34d, 3, 2, 3);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 114; x += 1) {
      const nx = (x - 61) / 52;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // Mudflat bank on -X/-Z corner; open two-tone tidal mixing channel across the rest
      const mudDist = Math.hypot((x - 32) / 30, (z - 36) / 28);
      if (mudDist < 0.95) {
        const h = Math.round(16 + 11 * (1 - mudDist));
        g.box(x, 0, z, x, h - 2, z, deltaSilt);
        g.box(x, h - 1, z, x, h, z, mudBank);
      } else {
        g.box(x, 0, z, x, 8, z, deltaSilt);
        // Sinuous brackish shear front separating ochre river flow from teal sea tide
        const shear = (x - 66) + (z - 62) * 0.65 + 7 * Math.sin(z * 0.07);
        const onFoamLine = Math.abs(shear) < 2.6;
        const wCol = onFoamLine
          ? shearFoam
          : shear < -6
            ? siltyRiver
            : shear < 6
              ? brackishMix
              : oceanTide;
        g.box(x, 9, z, x, onFoamLine ? 16 : 15, z, wCol, onFoamLine ? 1 : 'translucent_water');
      }
    }
  }

  // Arching stilt-rooted Mangrove Tree rising from the tidal mudbank & shallow water up to y=76
  const trunkBase = [38, 38, 40];
  for (let r = 0; r < 7; r += 1) {
    const a = (r / 7) * Math.PI * 2;
    const rx = Math.round(38 + Math.cos(a) * 18);
    const rz = Math.round(40 + Math.sin(a) * 17);
    strand(
      g,
      [
        trunkBase,
        [Math.round(38 + Math.cos(a) * 11), 28, Math.round(40 + Math.sin(a) * 11)],
        [rx, 13, rz],
      ],
      mangroveBark,
      1.9
    );
  }
  g.sculptTaperedSpine([
    { x: 38, y: 34, z: 40, r: 5.2 },
    { x: 42, y: 52, z: 44, r: 3.8 },
    { x: 48, y: 66, z: 48, r: 2.5 },
  ], { colorFn: mangroveBark, stepsPerSeg: 14 });
  for (const [bx, by, bz, cr] of [
    [48, 69, 48, 15],
    [34, 63, 38, 13],
    [58, 62, 38, 12],
    [44, 64, 60, 12],
  ]) {
    strand(g, [[43, 54, 44], [bx, by - 3, bz]], mangroveBark, 2.0);
    g.ellipsoid(bx, by, bz, cr, 6.5, cr * 0.9, (x, y, z) => (y > by ? leafSun(x, y, z) : mangroveLeaf(x, y, z)));
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 6 Cliff Waterfall, Thermal & Icicle Cascade Wonders (cascade_mist)
 * ========================================================================== */

/**
 * 9. c7_atmo_cascade_twin_whitewater (双叠白水瀑)
 * Two-stage stepped granite cliff split by a central divider crag into twin whitewater ribbons
 * dropping onto a mid-level rock shelf before plunging into a mist-wreathed turquoise pool.
 */
function buildCascadeTwinWhitewater(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 110, 114, vs);

  const cliffDark = qPaint('ashlar', 0x454a52, 3, 2, 3);
  const cliffMid = qPaint('ashlar', 0x626873, 3, 2, 3);
  const cliffMoss = qPaint('thatch', 0x42703b, 2, 2, 2);
  const plungeBlue = qPaint('glaze', 0x257891, 3, 2, 3);
  const cascadeAqua = qPaint('glaze', 0x5cc4d9, 2, 2, 2);
  const whiteFoam = qPaint('plaster', 0xf2faff, 2, 2, 2);
  const mistVeil = qPaint('plaster', 0xd7ebf2, 3, 3, 3);

  // Plunge pool basin & rocky gorge rim (y=0..18)
  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 110; x += 1) {
      const nx = (x - 59) / 50;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;
      const inPool = z > 46 && Math.hypot((x - 59) / 38, (z - 76) / 24) < 0.92;
      if (inPool) {
        g.box(x, 0, z, x, 7, z, cliffDark);
        g.box(x, 8, z, x, 16, z, plungeBlue, 'translucent_water');
      } else {
        const h = 17 + Math.round(5 * Math.abs(nx));
        g.box(x, 0, z, x, h - 2, z, cliffDark);
        g.box(x, h - 1, z, x, h, z, cliffMoss);
      }
    }
  }

  // Two-tier stepped cliff escarpment (-Z): upper cliff y=56..102 (z=14..40), mid shelf y=16..56 (z=14..58)
  for (let y = 16; y <= 102; y += 1) {
    const hw = Math.round(45 - Math.max(0, y - 64) * 0.25);
    const frontZ = y <= 54 ? 56 : 38;
    for (let x = 59 - hw; x <= 59 + hw; x += 1) {
      const inLeft = x >= 36 && x <= 50;
      const inRight = x >= 68 && x <= 82;
      if ((inLeft || inRight) && (y > 92 || (y > 48 && y <= 55))) continue;
      const jut = (x > 50 && x < 68) ? 5 : 0;
      const z1 = frontZ + jut - Math.round(Math.pow((x - 59) / 46, 2) * 10);
      g.box(x, y, 14, x, y, z1, y > 98 || y === 54 ? cliffMoss : y % 16 < 8 ? cliffMid : cliffDark);
    }
  }

  // Upper stream pool & mid-shelf pool + Twin 2-stage whitewater cascades
  g.box(34, 91, 18, 84, 94, 34, cascadeAqua, 'translucent_water');
  for (const cx of [43, 75]) {
    // Stage 1 upper drop (y=94 -> y=50 at z=38..46)
    for (let y = 50; y <= 94; y += 1) {
      const t = (94 - y) / 44;
      const wz = 37 + Math.round(8 * Math.pow(t, 0.7));
      g.box(cx - 6, y, wz - 1, cx + 6, y, wz + 1, (y % 4 === 0 || y < 56) ? whiteFoam : cascadeAqua, (y % 4 === 0 || y < 56) ? 1 : 'translucent_water');
    }
    // Mid-shelf splash terrace (y=49..52, z=42..56)
    g.box(cx - 7, 49, 40, cx + 7, 52, 56, whiteFoam);
    // Stage 2 lower plunge drop (y=51 -> y=16 at z=56..66)
    for (let y = 16; y <= 51; y += 1) {
      const t = (51 - y) / 35;
      const wz = 56 + Math.round(10 * Math.pow(t, 0.7));
      g.box(cx - 7, y, wz - 1, cx + 7, y, wz + 1, (y % 3 === 0 || y < 24) ? whiteFoam : cascadeAqua, (y % 3 === 0 || y < 24) ? 1 : 'translucent_water');
    }
    // Grounded plunge-foam & rising spray mist clouds hugging the pool impact!
    g.ellipsoid(cx, 18, 66, 11, 4, 9, whiteFoam);
    g.ellipsoid(cx + (cx < 59 ? -6 : 6), 23, 72, 8, 6, 8, mistVeil);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 10. c7_atmo_cascade_cliff_thunder (断崖轰鸣瀑)
 * Sheer towering dark-basalt escarpment unleashing a wide roaring cataract straight into a
 * boiling gorge basin enveloped by grounded, billowing white thunder-mist banks.
 */
function buildCascadeCliffThunder(id, ctx) {
  const vs = 0.034;
  const g = grid(122, 122, 116, vs);

  const basaltCliff = qPaint('ashlar', 0x333740, 3, 3, 3);
  const basaltLedge = qPaint('ashlar', 0x4b505c, 3, 3, 3);
  const cliffTurf = qPaint('thatch', 0x3b6338, 3, 2, 3);
  const gorgeWater = qPaint('glaze', 0x206080, 4, 2, 4);
  const torrentCyan = qPaint('glaze', 0x52b0cf, 2, 3, 2);
  const cataractWhite = qPaint('plaster', 0xf7fcff, 2, 3, 2);
  const thunderMist = qPaint('plaster', 0xdcebf2, 3, 3, 3);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 114; x += 1) {
      const nx = (x - 61) / 52;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;
      if (z > 44 && Math.hypot((x - 61) / 40, (z - 76) / 26) < 0.94) {
        g.box(x, 0, z, x, 7, z, basaltCliff);
        g.box(x, 8, z, x, 16, z, gorgeWater, 'translucent_water');
      } else {
        const h = 18 + Math.round(7 * Math.abs(nx));
        g.box(x, 0, z, x, h - 2, z, basaltCliff);
        g.box(x, h - 1, z, x, h, z, basaltLedge);
      }
    }
  }

  // Sheer 116-voxel high basalt cliff face (-Z, z=14..46) with deep torrent spillway notch at top
  for (let y = 16; y <= 116; y += 1) {
    const hw = Math.round(47 - Math.max(0, y - 80) * 0.22);
    for (let x = 61 - hw; x <= 61 + hw; x += 1) {
      if (x >= 41 && x <= 81 && y > 104) continue;
      const frontZ = 45 - Math.round(Math.pow((x - 61) / 48, 2) * 11) + (x < 40 || x > 82 ? 5 : 0);
      g.box(x, y, 14, x, y, frontZ, y > 112 ? cliffTurf : (Math.floor(x / 6) % 2 === 0 ? basaltCliff : basaltLedge));
    }
  }
  g.box(40, 103, 18, 82, 107, 43, torrentCyan, 'translucent_water');

  // Roaring wide single-drop whitewater cataract plunging unbroken from y=107 to y=16!
  for (let y = 16; y <= 107; y += 1) {
    const drop = (107 - y) / 91;
    const wz = 44 + Math.round(17 * Math.pow(drop, 0.68));
    for (let x = 41; x <= 81; x += 1) {
      const foamStreak = ((Math.floor(x / 3) + Math.floor(y / 5)) % 3 !== 0) || y < 34 || y > 100;
      g.box(
        x,
        y,
        wz - 2,
        x,
        y,
        wz + 2,
        foamStreak ? cataractWhite : torrentCyan,
        foamStreak ? 1 : 'translucent_water'
      );
    }
  }

  // Massive grounded billowing white thunder-mist clouds rolling out across the plunge pool (y=16..56, 100% connected!)
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [61, 22, 62, 24, 9, 12, cataractWhite],
    [44, 28, 68, 15, 13, 13, thunderMist],
    [78, 29, 68, 15, 14, 13, thunderMist],
    [61, 34, 73, 18, 14, 14, cataractWhite],
    [48, 43, 64, 11, 10, 10, thunderMist],
    [74, 44, 65, 11, 11, 10, thunderMist],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 11. c7_atmo_cascade_mossrock_rill (苔岩细流瀑)
 * Three-tiered lush emerald-moss-blanketed rounded boulder staircase down which delicate braided
 * jade-silver forest spring rills cascade into a fern-rimmed pool.
 */
function buildCascadeMossrockRill(id, ctx) {
  const vs = 0.030;
  const g = grid(116, 96, 114, vs);

  const forestStone = qPaint('ashlar', 0x465246, 3, 2, 3);
  const plushMoss = qPaint('thatch', 0x3f7838, 2, 2, 2);
  const brightMoss = qPaint('thatch', 0x68a653, 2, 2, 2);
  const clearRill = qPaint('glaze', 0x57c4b8, 2, 2, 2);
  const rillFoam = qPaint('plaster', 0xe8faf7, 2, 2, 2);
  const forestBark = qPaint('timber', 0x593d28, 2, 2, 2);

  sculptDioramaBase(g, {
    cx: 58,
    cz: 57,
    rx: 49,
    rz: 48,
    baseH: 9,
    slopeH: 8,
    bedrockPaint: forestStone,
    subPaint: forestStone,
    topPaint: plushMoss,
    seed: 3.5,
  });

  // 4 stepped rounded moss-blanketed boulder terraces descending from (-Z, y=82) to (+Z foreground pool, y=15)
  const boulderTiers = [
    { cx: 58, cy: 62, cz: 30, rx: 34, ry: 24, rz: 16 },
    { cx: 44, cy: 48, cz: 46, rx: 22, ry: 18, rz: 15 },
    { cx: 72, cy: 45, cz: 48, rx: 22, ry: 17, rz: 15 },
    { cx: 58, cy: 32, cz: 64, rx: 28, ry: 14, rz: 16 },
  ];
  for (const b of boulderTiers) {
    g.ellipsoid(b.cx, b.cy, b.cz, b.rx, b.ry, b.rz, forestStone);
    g.ellipsoid(b.cx, b.cy + b.ry * 0.52, b.cz, b.rx * 0.9, b.ry * 0.48, b.rz * 0.88, plushMoss);
    g.ellipsoid(b.cx - 3, b.cy + b.ry * 0.72, b.cz + 1, b.rx * 0.55, b.ry * 0.25, b.rz * 0.55, brightMoss);
  }

  // Clear spring pool at foreground toe (z=74..96)
  for (let z = 74; z <= 96; z += 1) {
    for (let x = 34; x <= 82; x += 1) {
      if (Math.hypot((x - 58) / 24, (z - 85) / 11) < 1.0) {
        g.box(x, 6, z, x, 11, z, forestStone);
        g.box(x, 12, z, x, 16, z, clearRill, 'translucent_water');
      }
    }
  }

  // Braided silver-jade spring rill threads cascading down the mossy boulder crevices!
  const rillPaths = [
    [[58, 84, 30], [50, 66, 42], [52, 46, 58], [54, 28, 72], [55, 16, 80]],
    [[60, 84, 30], [67, 63, 44], [64, 44, 60], [62, 27, 73], [61, 16, 80]],
    [[50, 65, 43], [38, 46, 54], [44, 24, 74], [48, 16, 82]],
  ];
  for (const pts of rillPaths) {
    strand(g, pts, clearRill, 2.4, 'translucent_water');
    strand(g, pts, rillFoam, 1.1);
  }

  // Small leaning mossy forest sapling limb at upper crest reaching y=91
  g.sculptTaperedSpine([
    { x: 34, y: 68, z: 26, r: 3.0 },
    { x: 40, y: 82, z: 30, r: 2.0 },
    { x: 48, y: 90, z: 34, r: 1.4 },
  ], { colorFn: forestBark, stepsPerSeg: 10 });
  g.ellipsoid(48, 90, 34, 9, 4.5, 8, brightMoss);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 12. c7_atmo_cascade_karst_darkriver (溶洞暗河瀑)
 * Underground karst limestone stalactite arch & cavern cliff out of whose rock fissure plunges
 * a dark subterranean river cascade into a glowing aqua-mist cavern pool.
 */
function buildCascadeKarstDarkriver(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 114, 114, vs);

  const karstDark = qPaint('ashlar', 0x2d2b36, 3, 3, 3);
  const karstCalcite = qPaint('ashlar', 0x575363, 3, 3, 3);
  const dripstone = qPaint('plaster', 0x857f91, 2, 3, 2);
  const darkWater = qPaint('glaze', 0x184b59, 3, 2, 3);
  const glowSpray = qPaint('glaze', 0x7ef7eb, 2, 2, 2);
  const sporeGlow = paint('glaze', 0xa6fff5);

  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 110; x += 1) {
      const nx = (x - 59) / 50;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;
      if (z > 44 && Math.hypot((x - 59) / 36, (z - 76) / 24) < 0.92) {
        g.box(x, 0, z, x, 7, z, karstDark);
        g.box(x, 8, z, x, 16, z, darkWater, 'translucent_water');
      } else {
        const h = 18 + Math.round(7 * Math.abs(nx));
        g.box(x, 0, z, x, h, z, karstDark);
      }
    }
  }

  // Karst cavern rear cliff + overarching limestone stalactite ceiling bridge (y=16..108, z=14..56)
  for (let y = 16; y <= 108; y += 1) {
    const hw = Math.round(46 - Math.max(0, y - 78) * 0.28);
    for (let x = 59 - hw; x <= 59 + hw; x += 1) {
      // Cavern portal opening carved through middle (x in 42..76, y in 42..78) while upper karst arch spans over y=79..108!
      const inFissureMouth = Math.abs(x - 59) < 16 && y >= 46 && y <= 80;
      const archFrontZ = y > 80 ? 58 : (Math.abs(x - 59) >= 18 ? 54 : 36);
      const z1 = archFrontZ - Math.round(Math.pow((x - 59) / 48, 2) * 10);
      if (inFissureMouth) {
        g.box(x, y, 14, x, y, 28, karstDark);
      } else if (z1 > 14) {
        g.box(x, y, 14, x, y, z1, y > 82 ? karstCalcite : karstDark);
      }
    }
  }

  // Hanging dripstone stalactites descending from the upper karst arch brow (z=50..56, y=82 down to y=60)
  for (const [sx, sz, len] of [
    [44, 52, 20],
    [52, 55, 16],
    [61, 56, 19],
    [70, 54, 15],
    [76, 51, 21],
  ]) {
    g.sculptTaperedSpine([
      { x: sx, y: 83, z: sz, r: 3.4 },
      { x: sx, y: 83 - len, z: sz, r: 0.9 },
    ], { colorFn: dripstone, stepsPerSeg: 10 });
  }

  // Subterranean dark-river waterfall bursting out of the karst fissure mouth at y=58 down into the cavern pool at y=16!
  g.box(46, 54, 24, 72, 58, 40, darkWater, 'translucent_water');
  for (let y = 16; y <= 57; y += 1) {
    const t = (57 - y) / 41;
    const wz = 39 + Math.round(18 * Math.pow(t, 0.72));
    for (let x = 48; x <= 70; x += 1) {
      const biolume = (x + y) % 5 === 0 || y < 23;
      g.box(
        x,
        y,
        wz - 1,
        x,
        y,
        wz + 2,
        biolume ? glowSpray : darkWater,
        biolume ? 'emissive_biolume' : 'translucent_water'
      );
    }
  }
  // Glowing cavern spray-mist & stalagmite bosses around the dark pool
  g.ellipsoid(59, 19, 58, 15, 5, 10, glowSpray, 'emissive_biolume');
  g.sculptTaperedSpine([
    { x: 32, y: 18, z: 72, r: 5.5 },
    { x: 32, y: 42, z: 72, r: 1.6 },
  ], { colorFn: dripstone, stepsPerSeg: 10 });
  g.box(84, 19, 76, 87, 25, 79, sporeGlow, 'emissive_biolume');

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 13. c7_atmo_cascade_thermal_steam (地热蒸汽瀑)
 * Rust-red mineral volcanic rock ledges spilling boiling turquoise thermal cascades into a hot pool,
 * feeding a towering continuous spiraling white-and-ivory steam column soaring above the cliff!
 */
function buildCascadeThermalSteam(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 116, 114, vs);

  const ironRock = qPaint('ashlar', 0x6e4230, 3, 2, 3);
  const rustOchre = qPaint('plaster', 0x9e5e3b, 3, 2, 3);
  const sulfurCrust = qPaint('plaster', 0xe3c246, 2, 2, 2);
  const hotAqua = qPaint('glaze', 0x5abfb8, 3, 2, 3);
  const boilFoam = qPaint('plaster', 0xfff5e8, 2, 2, 2);
  const steamIvory = qPaint('plaster', 0xf7f2eb, 3, 3, 3);
  const steamWarm = qPaint('plaster', 0xded6cc, 3, 3, 3);

  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 110; x += 1) {
      const nx = (x - 59) / 50;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;
      const inPool = z > 46 && Math.hypot((x - 59) / 36, (z - 76) / 23) < 0.92;
      if (inPool) {
        g.box(x, 0, z, x, 7, z, ironRock);
        g.box(x, 8, z, x, 16, z, hotAqua, 'translucent_water');
      } else {
        const h = 17 + Math.round(6 * Math.abs(nx));
        g.box(x, 0, z, x, h - 2, z, ironRock);
        g.box(x, h - 1, z, x, h, z, z > 50 && Math.abs(x - 59) < 40 ? sulfurCrust : rustOchre);
      }
    }
  }

  // Two-stepped rust-red geothermal cliff (y=16..82, z=14..50)
  for (let y = 16; y <= 82; y += 1) {
    const hw = Math.round(44 - Math.max(0, y - 50) * 0.25);
    const frontZ = y < 48 ? 50 : 35;
    for (let x = 59 - hw; x <= 59 + hw; x += 1) {
      if (x >= 46 && x <= 72 && (y > 74 || (y > 43 && y < 49))) continue;
      const z1 = frontZ - Math.round(Math.pow((x - 59) / 46, 2) * 9);
      g.box(x, y, 14, x, y, z1, y % 13 < 6 ? ironRock : rustOchre);
    }
  }

  // Boiling hot waterfall cascading down the two mineral steps into the thermal basin
  g.box(45, 73, 18, 73, 76, 34, hotAqua, 'translucent_water');
  for (let y = 16; y <= 76; y += 1) {
    const wz = y >= 46
      ? 34 + Math.round(((76 - y) / 30) * 10)
      : 48 + Math.round(((46 - y) / 30) * 12);
    for (let x = 47; x <= 71; x += 1) {
      const f = (x + y) % 3 === 0 || y < 24 || Math.abs(y - 46) < 4;
      g.box(x, y, wz - 1, x, y, wz + 1, f ? boilFoam : hotAqua, f ? 1 : 'translucent_water');
    }
  }

  // Towering Continuous Spiraling Steam Cloud Column rising from the boiling plunge zone up to y=111!
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const sx = Math.round(59 + 14 * Math.sin(t * 4.4));
    const sy = Math.round(19 + t * 88);
    const sz = Math.round(62 + 10 * Math.cos(t * 4.0));
    const sr = 8.5 + t * 5.5;
    g.ellipsoid(sx, sy, sz, sr * 1.15, sr * 0.78, sr, s % 2 === 0 ? steamIvory : steamWarm);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 14. c7_atmo_cascade_icicle_drape (冰凌垂挂瀑)
 * Frozen alpine cliff flanked by monumental curtains of blue-white organ-pipe icicles descending
 * into snowdrifts, framing a narrow thawed central ice-water cascade splashing into an icy tarn.
 */
function buildCascadeIcicleDrape(id, ctx) {
  const vs = 0.032;
  const g = grid(120, 114, 114, vs);

  const frostCliff = qPaint('ashlar', 0x526273, 3, 3, 3);
  const glacierBlue = qPaint('glaze', 0x5aa8cf, 3, 3, 3);
  const icicleWhite = qPaint('plaster', 0xebf7ff, 2, 3, 2);
  const snowBank = qPaint('plaster', 0xddecf7, 3, 2, 3);
  const meltStream = qPaint('glaze', 0x2a789e, 3, 2, 3);

  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 112; x += 1) {
      const nx = (x - 60) / 51;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;
      const inTarn = z > 46 && Math.hypot((x - 60) / 28, (z - 74) / 20) < 0.9;
      if (inTarn) {
        g.box(x, 0, z, x, 7, z, frostCliff);
        g.box(x, 8, z, x, 16, z, meltStream, 'translucent_water');
      } else {
        const h = 18 + Math.round(7 * Math.abs(nx));
        g.box(x, 0, z, x, h - 3, z, frostCliff);
        g.box(x, h - 2, z, x, h, z, snowBank);
      }
    }
  }

  // Frosted alpine cliff wall (-Z, y=16..106, z=14..46) with overhanging snow-ice cornice at y=94..106
  for (let y = 16; y <= 106; y += 1) {
    const hw = Math.round(46 - Math.max(0, y - 82) * 0.2);
    const cornice = y > 90 ? 6 : 0;
    for (let x = 60 - hw; x <= 60 + hw; x += 1) {
      if (x >= 51 && x <= 69 && y > 98) continue;
      const z1 = 44 + cornice - Math.round(Math.pow((x - 60) / 48, 2) * 10);
      g.box(x, y, 14, x, y, z1, y > 94 ? snowBank : frostCliff);
    }
  }

  // Monumental Organ-Pipe Blue-White Icicle Curtains flanking both left (x=24..50) and right (x=70..96) of the thawed center chute!
  for (let ix = 24; ix <= 96; ix += 5) {
    if (ix >= 51 && ix <= 69) continue;
    const distCenter = Math.abs(ix - 60);
    const len = 76 - Math.round((distCenter - 11) * 0.85) + ((ix * 7) % 11);
    const topZ = 48 - Math.round(Math.pow((ix - 60) / 48, 2) * 9);
    g.sculptTaperedSpine([
      { x: ix, y: 95, z: topZ, r: 3.8 },
      { x: ix, y: 95 - Math.floor(len * 0.55), z: topZ + 1, r: 2.3 },
      { x: ix, y: Math.max(18, 95 - len), z: topZ + 1, r: 0.8 },
    ], {
      colorFn: (x, y, z) => (y % 7 < 3 ? glacierBlue(x, y, z) : icicleWhite(x, y, z)),
      stepsPerSeg: 14,
    });
  }

  // Narrow central thawed meltwater cascade plunging between the giant icicle curtains into the ice tarn
  for (let y = 16; y <= 99; y += 1) {
    const t = (99 - y) / 83;
    const wz = 43 + Math.round(14 * Math.pow(t, 0.72));
    for (let x = 53; x <= 67; x += 1) {
      const iceSplash = Math.abs(x - 60) >= 5 || y < 26 || (y % 4 === 0);
      g.box(x, y, wz - 1, x, y, wz + 1, iceSplash ? icicleWhite : glacierBlue, iceSplash ? 1 : 'translucent_water');
    }
  }
  g.ellipsoid(60, 18, 58, 12, 4, 8, icicleWhite);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP C: 10 Four-Season Mountain Mist, Firefly, Blossom & Sunbeam Dioramas
 * ========================================================================== */

/**
 * 15. c7_atmo_fog_spring_valley_dawn (春谷晨雾谱)
 * Dewy spring valley streamlet, wildflower meadow boulders, and a budding spring willow tree
 * cradling two continuous undulating milky-white dawn mist ribbons anchored across the valley.
 */
function buildFogSpringValleyDawn(id, ctx) {
  const vs = 0.030;
  const g = grid(118, 84, 114, vs);

  const valleyStone = qPaint('ashlar', 0x576159, 3, 2, 3);
  const springLoam = qPaint('plaster', 0x664c36, 4, 2, 4);
  const tenderGrass = qPaint('thatch', 0x5a9447, 3, 2, 3);
  const willowBark = qPaint('timber', 0x5e4733, 2, 2, 2);
  const willowBud = qPaint('thatch', 0x84bd59, 2, 2, 2);
  const brookWater = qPaint('glaze', 0x58b8c4, 3, 2, 3);
  const dawnMistA = qPaint('plaster', 0xebf5f7, 3, 2, 3);
  const dawnMistB = qPaint('plaster', 0xcbe0e6, 3, 2, 3);

  sculptDioramaBase(g, {
    cx: 59,
    cz: 57,
    rx: 50,
    rz: 48,
    baseH: 9,
    slopeH: 10,
    bedrockPaint: valleyStone,
    subPaint: springLoam,
    topPaint: tenderGrass,
    seed: 1.3,
  });

  // Winding spring brook & mossy valley bank boulders
  for (let z = 14; z <= 98; z += 1) {
    const bx = 62 + Math.round(10 * Math.sin(z * 0.06));
    g.box(bx - 6, 8, z, bx + 6, 15, z, brookWater, 'translucent_water');
  }
  g.ellipsoid(88, 24, 62, 14, 12, 13, valleyStone);
  g.ellipsoid(88, 32, 62, 10, 4, 9, tenderGrass);

  // Budding spring valley tree on west knoll (x=34, z=48, rising to y=78)
  g.sculptTaperedSpine([
    { x: 34, y: 16, z: 48, r: 5.5 },
    { x: 36, y: 44, z: 50, r: 4.0 },
    { x: 42, y: 68, z: 52, r: 2.4 },
  ], { colorFn: willowBark, stepsPerSeg: 14 });
  g.ellipsoid(42, 71, 52, 16, 7, 15, willowBud);
  g.ellipsoid(30, 64, 44, 12, 6, 12, willowBud);

  // Spring wildflowers blooming across the dewy grass
  for (const [fx, fz, col] of [
    [48, 78, 0xf7d859],
    [76, 82, 0xf28ca6],
    [78, 36, 0xffffff],
    [44, 32, 0xf7d859],
  ]) {
    g.box(fx, 18, fz, fx + 1, 20, fz + 1, col);
  }

  // Two Continuous Waist-High Milky-White Dawn Mist Ribbons via drape() bridging tree trunk (x=35) to east crag boulder (x=89)!
  drape(
    g,
    54,
    10,
    (u, v) => {
      const s = u / 54;
      return [
        35 + u,
        25 + v + 4 * Math.sin(s * Math.PI * 2),
        50 + s * 12 + 7 * Math.sin(s * 4.2 + v * 0.12),
      ];
    },
    dawnMistA
  );
  drape(
    g,
    52,
    8,
    (u, v) => {
      const s = u / 52;
      return [
        36 + u,
        36 + v + 3 * Math.cos(s * Math.PI * 2),
        46 + s * 16 - 6 * Math.sin(s * 3.8),
      ];
    },
    dawnMistB
  );

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 16. c7_atmo_fog_summer_firefly_night (夏夜流萤谱)
 * Arched bluestone garden footbridge over a dark midsummer brook framed by tall sweet-flag iris
 * reeds, threaded by a continuous glowing chartreuse-green firefly light-trail ribbon.
 */
function buildFogSummerFireflyNight(id, ctx) {
  const vs = 0.030;
  const g = grid(118, 80, 114, vs);

  const nightStone = qPaint('ashlar', 0x38454f, 3, 2, 3);
  const bluestoneSlab = qPaint('ashlar', 0x5c6d7a, 2, 2, 2);
  const summerTurf = qPaint('thatch', 0x285436, 3, 2, 3);
  const irisBlade = paint('thatch', 0x3b7d4a);
  const nightBrook = qPaint('glaze', 0x18394a, 4, 2, 4);
  const duskMist = qPaint('glaze', 0x305954, 3, 2, 3);
  const fireflyGlow = paint('glaze', 0xc8ff66);

  sculptDioramaBase(g, {
    cx: 59,
    cz: 57,
    rx: 50,
    rz: 48,
    baseH: 9,
    slopeH: 8,
    bedrockPaint: nightStone,
    subPaint: nightStone,
    topPaint: summerTurf,
    seed: 2.6,
  });

  // Dark summer stream flowing along Z through center x=44..74
  for (let z = 12; z <= 102; z += 1) {
    for (let x = 44; x <= 74; x += 1) {
      if (Math.hypot((x - 59) / 50, (z - 57) / 48) > 0.96) continue;
      g.box(x, 6, z, x, 13, z, nightBrook, 'translucent_water');
    }
  }

  // Low single-arch bluestone footbridge spanning x=28..90 across the brook (z=46..68, crest y=34)
  for (let x = 28; x <= 90; x += 1) {
    const u = (x - 59) / 31;
    const archTop = Math.round(32 - 12 * u * u);
    const soffit = Math.abs(u) < 0.65 ? archTop - 5 : 14;
    g.box(x, soffit, 46, x, archTop, 68, bluestoneSlab);
    // Low stone curb & 4 carved bridge posts
    g.box(x, archTop + 1, 46, x, archTop + 3, 48, nightStone);
    g.box(x, archTop + 1, 66, x, archTop + 3, 68, nightStone);
  }
  for (const px of [36, 59, 82]) {
    g.box(px - 1, 30, 45, px + 2, 42, 48, bluestoneSlab);
    g.box(px - 1, 30, 66, px + 2, 42, 69, bluestoneSlab);
  }

  // Tall sweet-flag / iris reed clumps along the brook banks rising up to y=74!
  for (const [rx, rz, rh] of [
    [34, 80, 52],
    [40, 86, 56],
    [82, 34, 54],
    [88, 42, 50],
    [32, 34, 48],
  ]) {
    for (const [ox, oz] of [[0, 0], [3, -2], [-2, 3]]) {
      strand(g, [[rx, 14, rz], [rx + ox * 2, 14 + rh, rz + oz * 2]], irisBlade, 1.0);
    }
  }

  // Continuous undulating warm chartreuse-green Firefly Light-Trail & Dusk-Mist Ribbon anchored from west reeds -> bridge post -> east reeds!
  const trailPts = [
    [35, 48, 82],
    [46, 40, 72],
    [59, 43, 67],
    [70, 52, 54],
    [82, 58, 36],
  ];
  strand(g, trailPts, duskMist, 2.6, 'translucent_water');
  strand(g, trailPts, fireflyGlow, 1.1, 'emissive_firefly');
  // Brighter firefly lantern pulses embedded directly along the connected light-ribbon
  for (const [fx, fy, fz] of [
    [40, 44, 77],
    [53, 42, 69],
    [65, 48, 60],
    [76, 55, 45],
    [83, 61, 35],
  ]) {
    g.ellipsoid(fx, fy, fz, 2.4, 2.4, 2.4, fireflyGlow, 'emissive_firefly');
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 17. c7_atmo_fog_autumn_leaf_drift (秋林落叶谱)
 * Crimson-and-gold autumn maple tree atop a rocky woodland slope, spinning a continuous
 * wind-vortex ribbon of scarlet, burnt-orange, and golden autumn leaves down to the trail.
 */
function buildFogAutumnLeafDrift(id, ctx) {
  const vs = 0.032;
  const g = grid(120, 98, 116, vs);

  const cragStone = qPaint('ashlar', 0x544f4a, 3, 2, 3);
  const woodlandSoil = qPaint('plaster', 0x694c36, 4, 2, 4);
  const fallenCarpet = qPaint('tile', 0xc46229, 3, 2, 3);
  const mapleBark = qPaint('timber', 0x4d3527, 2, 2, 2);
  const mapleCrimson = qPaint('tile', 0xb83723, 3, 2, 3);
  const mapleOrange = qPaint('tile', 0xd9752e, 3, 2, 3);
  const mapleGold = qPaint('plaster', 0xe6b43c, 3, 2, 3);
  const mistGrey = qPaint('plaster', 0xc9bfb0, 3, 2, 3);

  sculptDioramaBase(g, {
    cx: 60,
    cz: 58,
    rx: 51,
    rz: 49,
    baseH: 9,
    slopeH: 12,
    bedrockPaint: cragStone,
    subPaint: woodlandSoil,
    topPaint: fallenCarpet,
    seed: 3.8,
  });

  // Mossy crag boulder on the hillside + gnarled autumn maple tree rising to y=93
  g.ellipsoid(40, 24, 44, 15, 11, 13, cragStone);
  g.sculptTaperedSpine([
    { x: 42, y: 18, z: 46, r: 6.5 },
    { x: 46, y: 48, z: 48, r: 4.8 },
    { x: 54, y: 74, z: 50, r: 3.0 },
  ], { colorFn: mapleBark, stepsPerSeg: 16 });
  for (const [bx, by, bz, r, col] of [
    [56, 82, 50, 17, mapleCrimson],
    [38, 74, 44, 14, mapleOrange],
    [68, 75, 42, 14, mapleGold],
    [50, 76, 66, 13, mapleOrange],
  ]) {
    strand(g, [[49, 58, 49], [bx, by - 3, bz]], mapleBark, 2.2);
    g.ellipsoid(bx, by, bz, r, 7, r * 0.9, col);
  }

  // Continuous helical Autumn Wind-Vortex Ribbon of golden/crimson leaves & pale autumn haze spiraling from canopy (64, 74, 46) down onto rocky trail (88, 19, 80)!
  const vortexPts = [];
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const ang = t * Math.PI * 2.4;
    const rad = 11 + t * 14;
    vortexPts.push([
      Math.round(62 + t * 18 + Math.cos(ang) * rad),
      Math.round(74 - t * 55),
      Math.round(52 + t * 20 + Math.sin(ang) * rad),
    ]);
  }
  strand(g, vortexPts, mistGrey, 2.2);
  for (let i = 0; i < vortexPts.length; i += 1) {
    const [lx, ly, lz] = vortexPts[i];
    const leafCol = i % 3 === 0 ? mapleGold : i % 3 === 1 ? mapleOrange : mapleCrimson;
    g.ellipsoid(lx, ly, lz, 3.4, 1.4, 2.6, leafCol);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 18. c7_atmo_fog_winter_ridge_spindrift (冬岭吹雪谱)
 * Snow-corniced alpine granite knife-ridge & wind-bent dwarf pine off whose windward crest
 * whips a continuous sweeping ice-blue & frost-white spindrift blizzard veil.
 */
function buildFogWinterRidgeSpindrift(id, ctx) {
  const vs = 0.032;
  const g = grid(122, 88, 114, vs);

  const alpineSlate = qPaint('ashlar', 0x3b4654, 3, 2, 3);
  const snowPack = qPaint('plaster', 0xf0f7fc, 3, 2, 3);
  const spindriftBlue = qPaint('glaze', 0xbde0f5, 3, 2, 3);
  const pineBark = qPaint('timber', 0x4f3828, 2, 2, 2);
  const frostNeedle = qPaint('thatch', 0x355c4d, 2, 2, 2);

  // Diagonal alpine knife-edge rock & snow ridge rising along X-Z diagonal up to y=56
  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 114; x += 1) {
      const nx = (x - 61) / 52;
      const nz = (z - 57) / 48;
      if (nx * nx + nz * nz > 1.03) continue;

      const ridgeDist = Math.abs((x - 54) * 0.55 - (z - 54) * 0.83);
      const ridgeCrest = Math.max(0, 1 - ridgeDist / 38);
      const h = Math.round(12 + 40 * Math.pow(ridgeCrest, 1.2) + 3 * Math.sin(x * 0.09));
      g.box(x, 0, z, x, Math.max(4, h - 4), z, alpineSlate);
      // Windward (-X) bare slate face vs leeward (+X) deep overhanging snowpack
      const isSnow = x >= 48 || h < 22;
      g.box(x, Math.max(5, h - 3), z, x, h, z, isSnow ? snowPack : alpineSlate);
    }
  }

  // Wind-flagged alpine krummholz snow-pine clinging to the ridge peak (reaches y=82)
  g.sculptTaperedSpine([
    { x: 46, y: 46, z: 48, r: 4.2 },
    { x: 52, y: 66, z: 50, r: 3.0 },
    { x: 64, y: 78, z: 54, r: 2.0 },
  ], { colorFn: pineBark, stepsPerSeg: 12 });
  g.ellipsoid(66, 79, 54, 14, 5, 10, frostNeedle);
  g.ellipsoid(67, 82, 54, 11, 2.5, 8, snowPack);

  // Continuous Whipping Ice-Blue & Frost-White Spindrift Snow-Veil via drape() tearing off the entire ridge crest toward +X!
  drape(
    g,
    46,
    22,
    (u, v) => {
      const s = u / 46; // 0 along ridge spine, 1 streaming downwind (+X) into lee slope
      const rZ = 28 + (v / 22) * 54;
      const rX = 36 + (rZ - 28) * 0.65;
      return [
        Math.min(110, rX + u * 1.15),
        Math.max(16, 50 + 14 * Math.sin(s * Math.PI * 0.85) - s * 16 + 3 * Math.sin(v * 0.4)),
        rZ + 4 * Math.sin(s * 3.5),
      ];
    },
    (x, y, z) => ((x + y) % 5 < 2 ? spindriftBlue(x, y, z) : snowPack(x, y, z))
  );

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 19. c7_atmo_fog_volcanic_float_ash (火山浮灰谱)
 * Charred black basalt lava-rift ridge glowing with molten magma seams, venting a continuous
 * spiraling ash-grey & ember-orange volcanic cinder-smoke vortex plume.
 */
function buildFogVolcanicFloatAsh(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 96, 114, vs);

  const charredBasalt = qPaint('ashlar', 0x222024, 3, 2, 3);
  const ashBlanket = qPaint('plaster', 0x6e6864, 3, 2, 3);
  const ashCloudLight = qPaint('plaster', 0x9e9792, 3, 3, 3);
  const ashCloudDark = qPaint('plaster', 0x574b47, 3, 3, 3);
  const moltenMagma = paint('glaze', 0xff621f);

  sculptDioramaBase(g, {
    cx: 59,
    cz: 57,
    rx: 50,
    rz: 48,
    baseH: 10,
    slopeH: 14,
    bedrockPaint: charredBasalt,
    subPaint: charredBasalt,
    topPaint: ashBlanket,
    seed: 4.9,
  });

  // Jagged cracked basalt volcanic vent mound & glowing magma fissure veins
  for (let z = 34; z <= 80; z += 1) {
    const fx = 56 + Math.round(6 * Math.sin(z * 0.09));
    g.box(fx - 12, 18, z, fx + 12, 32, z, charredBasalt);
    g.box(fx - 2, 18, z, fx + 2, 33, z, moltenMagma, 'emissive_magma');
  }
  g.sculptTaperedSpine([
    { x: 38, y: 20, z: 48, r: 10 },
    { x: 34, y: 52, z: 44, r: 4 },
  ], { colorFn: charredBasalt, stepsPerSeg: 12 });

  // Continuous Billowing Volcanic Float-Ash & Cinder-Spark Plume Vortex rising from magma vent (56, 31, 56 -> y=91)!
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const vx = Math.round(56 + 15 * Math.sin(t * 4.2) + t * 10);
    const vy = Math.round(30 + t * 56);
    const vz = Math.round(56 + 12 * Math.cos(t * 3.8));
    const vr = 7.5 + t * 6.0;
    g.ellipsoid(vx, vy, vz, vr * 1.15, vr * 0.8, vr, s % 2 === 0 ? ashCloudDark : ashCloudLight);
    // Embedded glowing cinder spark vein inside the connected ash column
    if (s % 3 === 1) {
      g.box(vx - 1, vy - 2, vz + Math.round(vr) - 1, vx + 1, vy, vz + Math.round(vr), moltenMagma, 'emissive_magma');
    }
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 20. c7_atmo_fog_sakura_petal_shower (落樱花瓣谱)
 * Mossy garden flagstone terrace with a lit carved granite stone lantern beneath an overarching
 * blooming sakura cherry bough, draped by a continuous swirling pink-and-white blossom petal curtain.
 */
function buildFogSakuraPetalShower(id, ctx) {
  const vs = 0.030;
  const g = grid(120, 98, 116, vs);

  const gardenStone = qPaint('ashlar', 0x6e7378, 3, 2, 3);
  const stoneTrim = qPaint('ashlar', 0x92979c, 2, 2, 2);
  const gardenMoss = qPaint('thatch', 0x45783d, 3, 2, 3);
  const cherryBark = qPaint('timber', 0x4a2c30, 2, 2, 2);
  const sakuraDeep = qPaint('plaster', 0xe37b96, 3, 2, 3);
  const sakuraSoft = qPaint('plaster', 0xf7bfd0, 3, 2, 3);
  const sakuraWhite = qPaint('plaster', 0xfff0f5, 3, 2, 3);
  const lanternLight = paint('glaze', 0xffcf70);

  sculptDioramaBase(g, {
    cx: 60,
    cz: 58,
    rx: 51,
    rz: 49,
    baseH: 9,
    slopeH: 9,
    bedrockPaint: gardenStone,
    subPaint: gardenStone,
    topPaint: gardenMoss,
    seed: 5.5,
  });

  // Petal-dusted garden stepping flagstones & Traditional Carved Mossy Stone Lantern (青苔石灯) at (78, 17, 66)
  for (const [fx, fz] of [[48, 80], [60, 74], [72, 68]]) {
    columnY(g, fx, 16, 18, fz, 7, 6, stoneTrim);
  }
  const lx = 80;
  const lz = 62;
  g.box(lx - 7, 17, lz - 7, lx + 7, 21, lz + 7, gardenStone);
  columnY(g, lx, 22, 36, lz, 3.4, 3.4, stoneTrim);
  g.box(lx - 6, 37, lz - 6, lx + 6, 39, lz + 6, stoneTrim);
  // Warm glowing paper-lattice firebox chamber
  g.box(lx - 4, 40, lz - 4, lx + 4, 47, lz + 4, lanternLight, 'emissive_lantern');
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.box(lx + ox, 40, lz + oz, lx + ox, 47, lz + oz, gardenStone);
  }
  // Curved pagoda stone roof & moss-dusted finial on lantern (reaches y=57)
  for (let ry = 0; ry < 7; ry += 1) {
    const rw = 9 - ry;
    g.box(lx - rw, 48 + ry, lz - rw, lx + rw, 48 + ry, lz + rw, ry === 2 ? gardenMoss : gardenStone);
  }
  g.box(lx - 1, 55, lz - 1, lx + 1, 57, lz + 1, stoneTrim);

  // Leaning gnarled Sakura Tree on (-X, -Z) extending blossom boughs over the stone lantern (reaches y=93!)
  g.sculptTaperedSpine([
    { x: 34, y: 16, z: 42, r: 6.5 },
    { x: 40, y: 46, z: 45, r: 4.8 },
    { x: 54, y: 74, z: 50, r: 3.2 },
  ], { colorFn: cherryBark, stepsPerSeg: 16 });
  for (const [bx, by, bz, r, col] of [
    [58, 84, 52, 18, sakuraSoft],
    [40, 78, 42, 15, sakuraDeep],
    [76, 80, 56, 15, sakuraWhite],
    [52, 78, 68, 14, sakuraSoft],
  ]) {
    strand(g, [[46, 58, 47], [bx, by - 3, bz]], cherryBark, 2.2);
    g.ellipsoid(bx, by, bz, r, 7, r * 0.9, col);
  }

  // Continuous Swirling Blush-Pink & White Sakura Petal-Shower Gauze Curtain via drape() anchored from blossom canopy (y=78) down onto lantern roof & mossy path (y=17)!
  drape(
    g,
    38,
    24,
    (u, v) => {
      const s = u / 38;
      const fall = v / 24;
      return [
        46 + u * 1.05 + 5 * Math.sin(fall * 4.2),
        Math.max(17, Math.round(79 - fall * 62)),
        48 + s * 22 + 7 * Math.cos(fall * 3.8 + s * 2.5),
      ];
    },
    (x, y, z) => ((x + y + z) % 5 === 0 ? sakuraDeep(x, y, z) : (y % 4 < 2 ? sakuraWhite(x, y, z) : sakuraSoft(x, y, z)))
  );

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 21. c7_atmo_fog_harbor_brine_mist (海港咸雾谱)
 * Wet granite harbor breakwater pier with dark sea swells, rope-wrapped mooring bollard, and
 * wrought-iron harbor beacon post enveloped by rolling pearl-grey coastal advection brine-fog banks.
 */
function buildFogHarborBrineMist(id, ctx) {
  const vs = 0.032;
  const g = grid(120, 86, 116, vs);

  const pierGranite = qPaint('ashlar', 0x555f68, 3, 2, 3);
  const pierTrim = qPaint('ashlar', 0x76828c, 2, 2, 2);
  const wetKelp = qPaint('thatch', 0x32594d, 2, 2, 2);
  const harborSea = qPaint('glaze', 0x205369, 4, 2, 4);
  const bollardOak = qPaint('timber', 0x573d29, 2, 2, 2);
  const hempHawser = paint('thatch', 0xc2ab7a);
  const beaconIron = paint('metal', 0x384047);
  const beaconAmber = paint('glaze', 0xffb642);
  const brineFogA = qPaint('plaster', 0xdbe8f0, 3, 3, 3);
  const brineFogB = qPaint('plaster', 0xaec4d1, 3, 3, 3);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 112; x += 1) {
      const nx = (x - 60) / 51;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // Coursed granite harbor pier terrace on -X (x < 62), open dark sea harbor basin on +X (x >= 62)
      if (x < 62 && z > 22 && z < 94) {
        g.box(x, 0, z, x, 24, z, pierGranite);
        g.box(x, 25, z, x, 26, z, x > 56 ? pierTrim : pierGranite);
        if (x >= 59) g.box(x, 12, z, x, 17, z, wetKelp);
      } else {
        g.box(x, 0, z, x, 7, z, pierGranite);
        g.box(x, 8, z, x, 16, z, harborSea, 'translucent_water');
      }
    }
  }

  // Slippery wet stone quay steps descending down the pier side + timber mooring bollard coiled with hawser rope
  for (let s = 0; s < 4; s += 1) {
    g.box(46, 16, 78 + s * 4, 61, 24 - s * 2, 82 + s * 4, pierTrim);
  }
  columnY(g, 50, 26, 40, 40, 4.2, 4.2, bollardOak);
  columnY(g, 50, 31, 36, 40, 5.2, 5.2, hempHawser);

  // Tall wrought-iron harbor pier beacon post & amber fog-lamp (rising to y=80 at x=36, z=56)
  columnY(g, 36, 26, 33, 56, 5.5, 5.5, pierTrim);
  columnY(g, 36, 33, 72, 56, 2.4, 2.4, beaconIron);
  g.box(32, 72, 52, 40, 78, 60, beaconAmber, 'emissive_beacon');
  g.box(31, 78, 51, 41, 80, 61, beaconIron);

  // Rolling Advection Brine-Mist Banks creeping continuously from the outer harbor water (+X) onto the stone quay & around the beacon post!
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [86, 21, 56, 20, 8, 22, brineFogB],
    [70, 26, 58, 18, 10, 20, brineFogA],
    [54, 31, 58, 17, 10, 18, brineFogB],
    [40, 38, 56, 14, 9, 15, brineFogA],
    [66, 38, 46, 15, 8, 14, brineFogA],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 22. c7_atmo_fog_pine_golden_haze (松林金霭谱)
 * Root-gripped mossy crag crowned by a tall ancient forest pine whose high emerald bough gaps
 * channel two continuous diagonal amber-gold Tyndall sunbeam & pine-pollen haze shafts to the ground.
 */
function buildFogPineGoldenHaze(id, ctx) {
  const vs = 0.032;
  const g = grid(120, 102, 116, vs);

  const cragRock = qPaint('ashlar', 0x4c544a, 3, 2, 3);
  const forestLoam = qPaint('plaster', 0x5e432c, 4, 2, 4);
  const mossFloor = qPaint('thatch', 0x3b6e34, 3, 2, 3);
  const pineBark = qPaint('timber', 0x573926, 2, 3, 2);
  const pineNeedleDark = qPaint('thatch', 0x244f28, 3, 2, 3);
  const pineNeedleSun = qPaint('thatch', 0x467d3b, 3, 2, 3);
  const goldenHaze = qPaint('glaze', 0xf5da82, 2, 2, 2);
  const sunCore = paint('glaze', 0xfff3c4);

  sculptDioramaBase(g, {
    cx: 60,
    cz: 58,
    rx: 51,
    rz: 49,
    baseH: 9,
    slopeH: 12,
    bedrockPaint: cragRock,
    subPaint: forestLoam,
    topPaint: mossFloor,
    seed: 6.2,
  });

  // Towering ancient red-bark pine on (-X, -Z) crag (x=40, z=44, rising to y=97!)
  g.ellipsoid(40, 22, 44, 16, 10, 14, cragRock);
  g.sculptTaperedSpine([
    { x: 40, y: 18, z: 44, r: 6.8 },
    { x: 42, y: 54, z: 46, r: 5.0 },
    { x: 46, y: 86, z: 48, r: 3.0 },
  ], { colorFn: pineBark, stepsPerSeg: 18 });
  for (const [bx, by, bz, rx, rz] of [
    [48, 91, 48, 22, 20],
    [32, 78, 42, 16, 15],
    [64, 80, 50, 18, 16],
    [48, 72, 66, 16, 15],
  ]) {
    strand(g, [[44, by - 10, 47], [bx, by - 2, bz]], pineBark, 2.2);
    g.ellipsoid(bx, by, bz, rx, 6, rz, (x, y, z) => (y > by ? pineNeedleSun(x, y, z) : pineNeedleDark(x, y, z)));
  }

  // Two Continuous Diagonal Amber-Gold Tyndall Sunbeam & Pine-Pollen Haze Shafts piercing from pine canopy (y=80) down onto sunlit mossy boulders (y=18)!
  g.sculptTaperedSpine([
    { x: 56, y: 80, z: 48, r: 4.0 },
    { x: 70, y: 48, z: 62, r: 5.8 },
    { x: 84, y: 18, z: 76, r: 7.5 },
  ], { colorFn: goldenHaze, matKey: 'emissive_sunbeam', stepsPerSeg: 18 });

  g.sculptTaperedSpine([
    { x: 48, y: 74, z: 60, r: 3.2 },
    { x: 60, y: 45, z: 74, r: 4.6 },
    { x: 72, y: 18, z: 86, r: 6.0 },
  ], { colorFn: sunCore, matKey: 'emissive_sunbeam', stepsPerSeg: 16 });

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 23. c7_atmo_fog_marsh_night_miasma (沼地夜瘴谱)
 * Fetid dark fen mudflat with a crooked dead bog-tree snag and bleached beast ribs, wrapped in
 * creeping ground-hugging tendrils and rising wisps of chartreuse-green & dusk-violet night miasma.
 */
function buildFogMarshNightMiasma(id, ctx) {
  const vs = 0.030;
  const g = grid(118, 82, 114, vs);

  const fenMud = qPaint('plaster', 0x2b2922, 4, 2, 4);
  const bogSlime = qPaint('glaze', 0x304529, 3, 2, 3);
  const deadSnag = qPaint('timber', 0x453930, 2, 2, 2);
  const bleachedBone = qPaint('plaster', 0xd6ceb8, 2, 2, 2);
  const miasmaGreen = qPaint('glaze', 0x6ead58, 3, 2, 3);
  const miasmaViolet = qPaint('plaster', 0x5c476e, 3, 2, 3);

  sculptDioramaBase(g, {
    cx: 59,
    cz: 57,
    rx: 50,
    rz: 48,
    baseH: 8,
    slopeH: 8,
    bedrockPaint: fenMud,
    subPaint: fenMud,
    topPaint: fenMud,
    seed: 7.4,
  });

  // Stagnant bog pools & 3 curved bleached beast rib bones sticking out of the mire
  g.ellipsoid(66, 13, 62, 24, 3, 20, bogSlime, 'translucent_water');
  for (let i = 0; i < 3; i += 1) {
    const rz = 56 + i * 9;
    strand(g, [[66, 14, rz], [74, 29 - i * 2, rz], [80, 22, rz + 2]], bleachedBone, 1.5);
  }

  // Crooked dead bog-tree snag rising to y=76 on (-X, -Z)
  g.sculptTaperedSpine([
    { x: 40, y: 14, z: 46, r: 6.2 },
    { x: 36, y: 44, z: 44, r: 4.2 },
    { x: 44, y: 74, z: 48, r: 2.2 },
  ], { colorFn: deadSnag, stepsPerSeg: 16 });
  strand(g, [[38, 50, 45], [56, 62, 52]], deadSnag, 2.0);

  // Creeping ground-hugging dusk-violet & chartreuse-green Night Miasma Blanket + rising spiral wisp coiled around the dead snag!
  for (const [mx, my, mz, rx, ry, rz, col, mat] of [
    [54, 19, 58, 22, 6, 18, miasmaViolet, 1],
    [70, 21, 66, 18, 6, 16, miasmaGreen, 'emissive_miasma'],
    [44, 26, 50, 14, 7, 13, miasmaViolet, 1],
    [42, 38, 47, 11, 8, 11, miasmaGreen, 'emissive_miasma'],
    [48, 52, 50, 9, 8, 9, miasmaViolet, 1],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col, mat);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 24. c7_atmo_fog_clear_sun_motes (晴空浮尘谱)
 * Sun-drenched mossy hollow forest stump & blooming meadow flowers beside a tall clear-sky sapling,
 * illuminated by a diagonal warm ivory-gold Tyndall sunbeam column sparkling with golden dust motes.
 */
function buildFogClearSunMotes(id, ctx) {
  const vs = 0.030;
  const g = grid(118, 94, 114, vs);

  const gladeStone = qPaint('ashlar', 0x5c635e, 3, 2, 3);
  const gladeLoam = qPaint('plaster', 0x6b4f37, 4, 2, 4);
  const brightTurf = qPaint('thatch', 0x548f42, 3, 2, 3);
  const oakStump = qPaint('timber', 0x63452d, 2, 2, 2);
  const heartwood = qPaint('endgrain', 0xb8925e, 2, 2, 2);
  const canopyLeaf = qPaint('thatch', 0x68ab4b, 3, 2, 3);
  const sunShaft = qPaint('glaze', 0xe8eff7, 3, 3, 3);
  const goldMote = paint('glaze', 0xfff4c2);

  sculptDioramaBase(g, {
    cx: 59,
    cz: 57,
    rx: 50,
    rz: 48,
    baseH: 9,
    slopeH: 10,
    bedrockPaint: gladeStone,
    subPaint: gladeLoam,
    topPaint: brightTurf,
    seed: 8.6,
  });

  // Large mossy cut oak stump & wildflower patches in the sunlit glade center (x=68, z=64, y=16..35)
  revolveY(g, 68, 64, [[16, 14], [24, 11], [34, 10]], oakStump);
  columnY(g, 68, 34, 35, 64, 8.5, 8.5, heartwood);
  g.ellipsoid(61, 35, 68, 5, 2.5, 4, brightTurf);
  for (const [fx, fz, col] of [
    [46, 74, 0xffd94a],
    [84, 76, 0xffffff],
    [78, 44, 0xf593b0],
    [52, 42, 0xffd94a],
  ]) {
    g.box(fx, 18, fz, fx + 2, 20, fz + 2, col);
  }

  // Tall sunlit glade sapling on (-X, -Z) rising to y=89 so the diagonal sunbeam anchors naturally into its high sunlit crown!
  g.sculptTaperedSpine([
    { x: 36, y: 16, z: 42, r: 4.8 },
    { x: 40, y: 50, z: 44, r: 3.4 },
    { x: 46, y: 78, z: 48, r: 2.2 },
  ], { colorFn: oakStump, stepsPerSeg: 16 });
  g.ellipsoid(46, 82, 48, 17, 7, 15, canopyLeaf);
  g.ellipsoid(34, 74, 40, 12, 6, 12, canopyLeaf);

  // Continuous Diagonal Fair-Sky Tyndall Sunbeam Column slanting from upper leaf crown (52, 78, 50) directly onto the mossy oak stump top (68, 34, 64)!
  g.sculptTaperedSpine([
    { x: 52, y: 78, z: 50, r: 4.5 },
    { x: 60, y: 56, z: 57, r: 6.2 },
    { x: 68, y: 34, z: 64, r: 8.0 },
  ], { colorFn: sunShaft, matKey: 'translucent_water', stepsPerSeg: 18 });

  // Sparkling golden floating dust motes embedded directly along the connected sunbeam shaft!
  for (const [mx, my, mz] of [
    [55, 71, 53],
    [59, 61, 56],
    [63, 51, 60],
    [66, 42, 62],
  ]) {
    g.box(mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, goldMote, 'emissive_sunbeam');
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * FULL-PACK 24 / 24 V3 UPGRADE REGISTRY
 * ========================================================================== */

export const WATER_CASCADE_V3_SPECS = Object.freeze({
  // Group A: 8 Water-Body & Riverbed Micro-Landscapes
  c7_atmo_water_rapid_channel: { vs: 0.030, span: [99, 73, 95], build: buildWaterRapidChannel },
  c7_atmo_water_still_deep_lake: { vs: 0.030, span: [101, 74, 97], build: buildWaterStillDeepLake },
  c7_atmo_water_humus_marsh: { vs: 0.030, span: [97, 73, 93], build: buildWaterHumusMarsh },
  c7_atmo_water_sulfur_thermal: { vs: 0.030, span: [98, 86, 96], build: buildWaterSulfurThermal },
  c7_atmo_water_shoal_bay: { vs: 0.030, span: [105, 69, 99], build: buildWaterShoalBay },
  c7_atmo_water_subterranean_glow: { vs: 0.030, span: [99, 81, 95], build: buildWaterSubterraneanGlow },
  c7_atmo_water_frozen_rift: { vs: 0.032, span: [103, 86, 97], build: buildWaterFrozenRift },
  c7_atmo_water_brackish_estuary: { vs: 0.032, span: [105, 76, 99], build: buildWaterBrackishEstuary },

  // Group B: 6 Cliff Waterfall & Plunge-Mist Wonders
  c7_atmo_cascade_twin_whitewater: { vs: 0.032, span: [101, 103, 97], build: buildCascadeTwinWhitewater },
  c7_atmo_cascade_cliff_thunder: { vs: 0.034, span: [105, 117, 99], build: buildCascadeCliffThunder },
  c7_atmo_cascade_mossrock_rill: { vs: 0.030, span: [99, 95, 96], build: buildCascadeMossrockRill },
  c7_atmo_cascade_karst_darkriver: { vs: 0.032, span: [101, 109, 97], build: buildCascadeKarstDarkriver },
  c7_atmo_cascade_thermal_steam: { vs: 0.032, span: [101, 116, 97], build: buildCascadeThermalSteam },
  c7_atmo_cascade_icicle_drape: { vs: 0.032, span: [103, 107, 97], build: buildCascadeIcicleDrape },

  // Group C: 10 Four-Season Mist, Firefly, Blossom & Sunbeam Dioramas
  c7_atmo_fog_spring_valley_dawn: { vs: 0.030, span: [101, 79, 97], build: buildFogSpringValleyDawn },
  c7_atmo_fog_summer_firefly_night: { vs: 0.030, span: [100, 72, 97], build: buildFogSummerFireflyNight },
  c7_atmo_fog_autumn_leaf_drift: { vs: 0.032, span: [103, 90, 98], build: buildFogAutumnLeafDrift },
  c7_atmo_fog_winter_ridge_spindrift: { vs: 0.032, span: [105, 85, 97], build: buildFogWinterRidgeSpindrift },
  c7_atmo_fog_volcanic_float_ash: { vs: 0.032, span: [99, 96, 97], build: buildFogVolcanicFloatAsh },
  c7_atmo_fog_sakura_petal_shower: { vs: 0.030, span: [102, 92, 98], build: buildFogSakuraPetalShower },
  c7_atmo_fog_harbor_brine_mist: { vs: 0.032, span: [103, 81, 99], build: buildFogHarborBrineMist },
  c7_atmo_fog_pine_golden_haze: { vs: 0.032, span: [102, 98, 97], build: buildFogPineGoldenHaze },
  c7_atmo_fog_marsh_night_miasma: { vs: 0.030, span: [99, 77, 96], build: buildFogMarshNightMiasma },
  c7_atmo_fog_clear_sun_motes: { vs: 0.030, span: [99, 90, 95], build: buildFogClearSunMotes },
});

export function upgradeWaterCascadeWeatherEntry(entry) {
  const cfg = WATER_CASCADE_V3_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
