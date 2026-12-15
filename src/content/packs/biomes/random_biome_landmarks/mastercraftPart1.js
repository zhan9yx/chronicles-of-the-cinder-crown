/**
 * @file src/content/packs/biomes/random_biome_landmarks/mastercraftPart1.js
 * Voxel V3 Wave 10 Carbon-05 Mastercraft Builders (Part 1 of 2: 16 Entries)
 * - 7 Wilderness Micro-Vignette Relics & Wayfinders (rule[1] small_props_culinary_relics, vs <= 0.008m, max edge <= 1.20m)
 * - 9 Wilderness & Geomorphological Wonder Landforms (rule[4] flora_and_landforms, vs <= 0.050m)
 *
 * Strict hygiene: zero middle-dot, zero emoji, zero smooth primitive tokens, single 6-connected component.
 */

import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

function qPaint(kind, baseHex, qx = 2, qy = 2, qz = 2) {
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

function sculptPlinthMound(g, opts) {
  const {
    cx,
    cz,
    rx,
    rz,
    baseH,
    slopeH,
    bedrockPaint,
    soilPaint,
    topPaint,
    seed = 1,
  } = opts;
  const xLo = Math.max(0, Math.floor(cx - rx - 3));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 3));
  const zLo = Math.max(0, Math.floor(cz - rz - 3));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 3));
  for (let z = zLo; z <= zHi; z += 1) {
    for (let x = xLo; x <= xHi; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + 0.08 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 5 - seed * 0.7);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const dome = Math.max(0, 1 - r2);
      const ridge = 1.6 * Math.sin(x * 0.09 + seed) * Math.cos(z * 0.08 - seed);
      const h = Math.max(3, Math.round(baseH + slopeH * Math.pow(dome, 0.72) + ridge * dome));
      const rockTop = Math.max(1, Math.floor(h * 0.45));
      g.box(x, 0, z, x, rockTop, z, bedrockPaint);
      if (h - 2 >= rockTop + 1) {
        g.box(x, rockTop + 1, z, x, h - 2, z, soilPaint);
      }
      g.box(x, Math.max(1, h - 1), z, x, h, z, topPaint);
    }
  }
}

function stampGrassTuft(g, cx, y0, cz, h, turfA, turfB) {
  const blades = [
    [0, 0, h],
    [-2, 1, Math.max(3, h - 2)],
    [2, -1, Math.max(3, h - 3)],
    [1, 2, Math.max(2, h - 4)],
    [-1, -2, Math.max(2, h - 3)],
  ];
  for (let i = 0; i < blades.length; i += 1) {
    const [ox, oz, bh] = blades[i];
    strand(
      g,
      [
        [cx, y0, cz],
        [cx + ox, y0 + Math.floor(bh * 0.55), cz + oz],
        [cx + ox * 1.6, y0 + bh, cz + oz * 1.6],
      ],
      i % 2 === 0 ? turfA : turfB,
      0
    );
  }
}

/* ============================================================================
 * GROUP A: 7 Wilderness Micro-Vignette Relics & Wayfinders (rule[1], <= 1.20m)
 * ========================================================================== */

/**
 * 1. c8_lnd_battlefield_stele_grove (古战残碑林)
 * Tilted weatherworn sandstone victory steles with sword/arrow scars, golden-green lichen,
 * engraved epitaph grooves, and a broken verdigris bronze spearhead in the turf scree.
 */
function buildBattlefieldSteleGrove(id, ctx) {
  const vs = 0.0076;
  const g = grid(146, 134, 138, vs);

  const bedrock = qPaint('ashlar', 0x55524b, 4, 3, 4);
  const loam = qPaint('plaster', 0x69543e, 4, 3, 4);
  const turf = qPaint('thatch', 0x577540, 4, 2, 4);
  const dryGrass = qPaint('thatch', 0x878b4b, 3, 2, 3);
  const sandstone = qPaint('ashlar', 0x9c8e76, 4, 3, 4);
  const sandstoneDark = qPaint('ashlar', 0x786c58, 4, 3, 4);
  const lichen = qPaint('tile', 0x8fa34b, 3, 3, 3);
  const moss = qPaint('thatch', 0x456936, 3, 2, 3);
  const bronze = qPaint('metal', 0x4d8a74, 2, 2, 2);
  const bronzeCore = qPaint('metal', 0x8f7245, 2, 2, 2);
  const ashWood = qPaint('timber', 0x5c422c, 2, 2, 2);

  sculptPlinthMound(g, {
    cx: 73,
    cz: 69,
    rx: 56,
    rz: 52,
    baseH: 9,
    slopeH: 11,
    bedrockPaint: bedrock,
    soilPaint: loam,
    topPaint: turf,
    seed: 1.4,
  });

  // Dry grass patches & battlefield scree boulders
  for (const [bx, bz, rx, ry, rz] of [
    [46, 56, 10, 5, 8],
    [98, 80, 11, 5, 9],
    [68, 94, 9, 4, 8],
    [86, 46, 9, 4, 8],
  ]) {
    g.ellipsoid(bx, 18, bz, rx, ry, rz, sandstoneDark);
    g.ellipsoid(bx + 1, 21, bz - 1, rx * 0.55, 2, rz * 0.55, moss);
  }

  // Helper for tilted carved stele slab with diagonal battle-cleave top & epitaph grooves
  function sculptStele({ x0, z0, w, thick, h, leanX, leanZ, cleaveSlope, hasPanel }) {
    for (let sy = 0; sy <= h; sy += 1) {
      const t = sy / h;
      const cx = Math.round(x0 + Math.round((leanX * t) / 2) * 2);
      const cz = Math.round(z0 + Math.round((leanZ * t) / 2) * 2);
      const hw = Math.round((w * 0.5) * (1 - 0.06 * t));
      const ht = Math.round((thick * 0.5) * (1 - 0.06 * t));
      for (let u = -hw; u <= hw; u += 1) {
        const maxHAtU = h - Math.max(0, Math.round((u + hw) * cleaveSlope));
        if (sy > maxHAtU) continue;
        // Sword notch scars on stele edges
        if (Math.abs(u) >= hw - 1 && ((sy >= 40 && sy <= 45 && u > 0) || (sy >= 66 && sy <= 70 && u < 0))) {
          continue;
        }
        for (let v = -ht; v <= ht; v += 1) {
          const isFrontFace = v === ht;
          const inPanel = hasPanel && Math.abs(u) <= Math.floor(hw * 0.62) && sy >= 18 && sy <= Math.floor(h * 0.76);
          if (isFrontFace && inPanel) {
            // Recessed epitaph tablet with horizontal carved inscription bars every 6 rows
            const glyphBar = sy % 6 < 2 && Math.abs(u) % 6 !== 3;
            if (!glyphBar) continue;
          }
          const wx = cx + u;
          const wy = 16 + sy;
          const wz = cz + v;
          let col = sy < 12 ? sandstoneDark : sandstone;
          const bU = Math.floor((u + hw) / 4);
          const bY = Math.floor(sy / 5);
          if (v >= ht - 1 && ((bY + bU * 2) % 7 === 0) && sy > 24) {
            col = bY % 2 === 0 ? lichen : moss;
          }
          setCell(g, wx, wy, wz, col);
        }
      }
    }
    g.box(x0 - Math.floor(w * 0.56), 16, z0 - Math.floor(thick * 0.72), x0 + Math.floor(w * 0.56), 22, z0 + Math.floor(thick * 0.72), sandstoneDark);
  }

  // Primary tall hero stele
  sculptStele({
    x0: 72,
    z0: 63,
    w: 28,
    thick: 10,
    h: 106,
    leanX: 6,
    leanZ: -2,
    cleaveSlope: 0.7,
    hasPanel: true,
  });

  // Secondary flanking stele
  sculptStele({
    x0: 44,
    z0: 75,
    w: 20,
    thick: 8,
    h: 74,
    leanX: -6,
    leanZ: 4,
    cleaveSlope: 0.55,
    hasPanel: true,
  });

  // Third snapped stump stele + fallen upper fragment resting beside it
  sculptStele({
    x0: 100,
    z0: 58,
    w: 20,
    thick: 8,
    h: 48,
    leanX: 4,
    leanZ: 2,
    cleaveSlope: 0.85,
    hasPanel: false,
  });
  for (let s = 0; s <= 24; s += 2) {
    const fx = Math.round(104 + s * 0.55);
    const fy = Math.round(19 + (24 - s) * 0.32);
    const fz = Math.round(70 + s * 0.45);
    g.box(fx - 5, fy - 2, fz - 3, fx + 5, fy + 2, fz + 3, s % 6 === 0 ? lichen : sandstone);
  }

  // Broken verdigris bronze spearhead & splintered haft half-buried in foreground gravel
  strand(
    g,
    [
      [58, 19, 91],
      [70, 24, 86],
      [80, 28, 81],
    ],
    ashWood,
    1.5
  );
  for (let i = 0; i <= 15; i += 1) {
    const t = i / 15;
    const hw = Math.max(0.8, 3.4 * Math.sin(Math.PI * Math.pow(t, 0.72)));
    const sx = Math.round(80 + i * 0.82);
    const sy = Math.round(28 + i * 0.38);
    const sz = Math.round(81 - i * 0.34);
    g.ellipsoid(sx, sy, sz, hw, 1.1, hw * 0.7, i % 4 === 0 ? bronzeCore : bronze);
  }

  // Wild moor grass tufts
  for (const [tx, tz, th] of [
    [34, 62, 12],
    [56, 48, 11],
    [88, 92, 13],
    [64, 100, 11],
  ]) {
    stampGrassTuft(g, tx, 18, tz, th, turf, dryGrass);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 2. c8_lnd_half_buried_bronze_bell (半埋青铜钟)
 * Ancient monastic bronze bell half-sunken at an angle in mossy mountain scree, covered in
 * verdigris patina, cast relief studs & waist bands, dragon-arch crown yoke, cracked lip,
 * and an oilcloth-wrapped field journal tucked into the dry cavity under the bell mouth.
 */
function buildHalfBuriedBronzeBell(id, ctx) {
  const vs = 0.0080;
  const g = grid(116, 108, 114, vs);

  const slateRock = qPaint('ashlar', 0x52575e, 4, 3, 4);
  const loam = qPaint('plaster', 0x5e4a37, 4, 3, 4);
  const moss = qPaint('thatch', 0x456e3a, 4, 2, 4);
  const lightMoss = qPaint('thatch', 0x6a9652, 3, 2, 3);
  const darkBronze = qPaint('metal', 0x4f4332, 6, 5, 6);
  const warmBronze = qPaint('metal', 0x876c42, 6, 5, 6);
  const verdigris = qPaint('plaster', 0x4a8f7a, 6, 5, 6);
  const palePatina = qPaint('plaster', 0x74b59e, 6, 5, 6);
  const oilcloth = qPaint('silk', 0x9e7a48, 2, 2, 2);
  const hempTwine = paint('thatch', 0xc9b07d);

  sculptPlinthMound(g, {
    cx: 58,
    cz: 57,
    rx: 40,
    rz: 38,
    baseH: 7,
    slopeH: 9,
    bedrockPaint: slateRock,
    soilPaint: loam,
    topPaint: moss,
    seed: 2.3,
  });

  // Raised hillside bank on -X/-Z side where the bell shoulder is half-buried
  for (let z = 26; z <= 82; z += 1) {
    for (let x = 22; x <= 64; x += 1) {
      const dx = (x - 40) / 22;
      const dz = (z - 48) / 24;
      const d2 = dx * dx + dz * dz;
      if (d2 > 1) continue;
      const extra = Math.round(10 * Math.pow(1 - d2, 0.85));
      g.box(x, 13, z, x, 14 + extra, z, extra > 5 ? moss : loam);
    }
  }

  // Sculpt tilted bronze bell via pinhole-free inverse 3D voxel projection onto inclined axis
  const ux = -32 / 64;
  const uy = 50 / 64;
  const uz = -24 / 64;
  const alen = Math.hypot(ux, uy, uz);
  const ax = ux / alen;
  const ay = uy / alen;
  const az = uz / alen;
  const e1len = Math.hypot(-az, 0, ax);
  const e1x = -az / e1len;
  const e1y = 0;
  const e1z = ax / e1len;
  const e2x = ay * e1z - az * e1y;
  const e2y = az * e1x - ax * e1z;
  const e2z = ax * e1y - ay * e1x;

  const bellLen = 48;
  for (let wy = 12; wy <= 98; wy += 1) {
    for (let wz = 20; wz <= 98; wz += 1) {
      for (let wx = 20; wx <= 102; wx += 1) {
        const dx = wx - 70;
        const dy = wy - 27;
        const dz = wz - 67;
        const s = dx * ax + dy * ay + dz * az;
        if (s < 0 || s > bellLen) continue;
        const i = dx * e1x + dy * e1y + dz * e1z;
        const j = dx * e2x + dy * e2y + dz * e2z;
        const r = Math.hypot(i, j);
        const t = s / bellLen;
        const flare = Math.pow(Math.max(0, 1 - t / 0.24), 1.8) * 3.8;
        const bodyR = 16.5 * (1 - 0.32 * Math.pow(t, 1.35)) + flare;
        const innerR = t > 0.20 ? 0 : Math.max(0, bodyR - 4.2);
        const theta = Math.atan2(j, i);
        const isBand =
          Math.abs(t - 0.14) < 0.032 ||
          Math.abs(t - 0.44) < 0.030 ||
          Math.abs(t - 0.76) < 0.032;
        const studRow = Math.abs(t - 0.56) < 0.035 || Math.abs(t - 0.66) < 0.035;
        const studAng = Math.abs(Math.sin(theta * 2)) > 0.94;
        const isStud = studRow && studAng;
        const outerLim = bodyR + (isBand ? 1.4 : 0) + (isStud ? 2.0 : 0);
        if (r > outerLim || r < innerR) continue;

        const crackDiff = Math.abs(theta - 0.55 - 0.12 * Math.sin(s * 0.18));
        if (t < 0.20 && crackDiff < 0.09) continue;
        if (t >= 0.20 && t < 0.48 && crackDiff < 0.065 && r > bodyR - 2.6) continue;

        const qx = Math.floor(wx / 4);
        const qy = Math.floor(wy / 4);
        const qz = Math.floor(wz / 4);
        let col = warmBronze;
        if (isStud || isBand) {
          col = (qx + qy) % 2 === 0 ? warmBronze : verdigris;
        } else if (t <= 0.20 && r < innerR + 1.8) {
          col = darkBronze;
        } else {
          const patinaMask = Math.sin(qx * 0.65 + qz * 0.55) + 0.45 * Math.cos(qy * 0.7 - qx * 0.4);
          if (j > 3 && patinaMask > -0.1) {
            col = patinaMask > 0.6 ? palePatina : verdigris;
          } else if (patinaMask > 0.35) {
            col = verdigris;
          } else {
            col = warmBronze;
          }
        }
        setCell(g, wx, wy, wz, col);
      }
    }
  }

  // Cast twin-beast arched suspension crown yoke atop bell dome
  const crownX = Math.round(70 + ax * bellLen);
  const crownY = Math.round(27 + ay * bellLen);
  const crownZ = Math.round(67 + az * bellLen);
  for (let k = 0; k <= 16; k += 1) {
    const u = k / 16;
    const archH = Math.sin(Math.PI * u) * 9;
    const px = Math.round(crownX + e1x * (u - 0.5) * 14 + ax * archH);
    const py = Math.round(crownY + e1y * (u - 0.5) * 14 + ay * archH);
    const pz = Math.round(crownZ + e1z * (u - 0.5) * 14 + az * archH);
    g.ellipsoid(px, py, pz, 2.8, 2.8, 2.8, k % 4 === 0 ? warmBronze : verdigris);
  }
  g.ellipsoid(
    Math.round(crownX + ax * 10),
    Math.round(crownY + ay * 10),
    Math.round(crownZ + az * 10),
    3.4,
    3.4,
    3.4,
    palePatina
  );

  for (let bx = 63; bx <= 79; bx += 1) {
    for (let bz = 60; bz <= 73; bz += 1) {
      g.box(bx, 14, bz, bx, 19, bz, oilcloth);
      if (Math.abs(bx - 71) <= 1 || Math.abs(bz - 66) <= 1) {
        setCell(g, bx, 20, bz, hempTwine);
      }
    }
  }

  for (const [mx, my, mz, rx, ry, rz, col] of [
    [46, 19, 67, 9, 5, 8, slateRock],
    [49, 22, 65, 6, 2.5, 6, lightMoss],
    [82, 16, 55, 8, 4, 7, slateRock],
    [57, 17, 80, 7, 3.5, 6, slateRock],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col);
  }

  for (const [tx, tz, th] of [
    [34, 68, 9],
    [84, 68, 8],
  ]) {
    stampGrassTuft(g, tx, 14, tz, th, moss, lightMoss);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 3. c8_lnd_deadtree_crow_roost (枯树寒鸦巢)
 * Sun-bleached gnarled oak snag with basal root hollow glinting with silver trinkets & quartz,
 * crooked forked dead boughs, woven twig crow nests, a perched black crow, and trail signpost.
 */
function buildDeadtreeCrowRoost(id, ctx) {
  const vs = 0.0076;
  const g = grid(142, 150, 136, vs);

  const redRock = qPaint('ashlar', 0x6b4735, 4, 3, 4);
  const drySoil = qPaint('plaster', 0x78563c, 4, 3, 4);
  const scrubGrass = qPaint('thatch', 0x788043, 4, 2, 4);
  const bleachedBark = qPaint('timber', 0xc8bfa8, 5, 4, 5);
  const darkHeartwood = qPaint('timber', 0x6e5a45, 5, 4, 5);
  const nestTwig = qPaint('thatch', 0x59432e, 4, 3, 4);
  const nestStraw = qPaint('thatch', 0x8f754d, 4, 3, 4);
  const crowFeather = qPaint('feather', 0x242830, 2, 2, 2);
  const crowSheen = qPaint('feather', 0x3b4454, 2, 2, 2);
  const beakGrey = paint('metal', 0x7a808a);
  const silverGlint = paint('metal', 0xdde6f0);
  const crystalShard = paint('glaze', 0x8ad4e6);
  const signPlank = qPaint('timber', 0x826243, 2, 2, 2);

  sculptPlinthMound(g, {
    cx: 71,
    cz: 68,
    rx: 41,
    rz: 39,
    baseH: 7,
    slopeH: 9,
    bedrockPaint: redRock,
    soilPaint: drySoil,
    topPaint: scrubGrass,
    seed: 3.1,
  });

  // Flared gnarled buttress roots gripping the mound
  const rootSpurs = [
    [[68, 25, 66], [54, 20, 82], [42, 15, 92]],
    [[74, 25, 66], [90, 20, 80], [102, 15, 90]],
    [[67, 25, 62], [48, 20, 52], [38, 15, 43]],
    [[75, 25, 63], [92, 19, 50], [104, 15, 41]],
  ];
  for (const pts of rootSpurs) {
    g.sculptTaperedSpine([
      { x: pts[0][0], y: pts[0][1], z: pts[0][2], r: 6.8 },
      { x: pts[1][0], y: pts[1][1], z: pts[1][2], r: 4.2 },
      { x: pts[2][0], y: pts[2][1], z: pts[2][2], r: 2.2 },
    ], { colorFn: bleachedBark, stepsPerSeg: 12 });
  }

  // Main gnarled sun-bleached dead oak trunk
  g.sculptTaperedSpine([
    { x: 70, y: 16, z: 65, rx: 11, ry: 8, rz: 10.5 },
    { x: 67, y: 42, z: 63, rx: 9.0, ry: 7.5, rz: 8.8 },
    { x: 64, y: 68, z: 65, rx: 7.5, ry: 6.5, rz: 7.2 },
    { x: 68, y: 94, z: 67, rx: 6.0, ry: 5.5, rz: 6.0 },
    { x: 66, y: 116, z: 65, rx: 4.2, ry: 4.0, rz: 4.2 },
  ], {
    colorFn: (x, y, z) =>
      ((Math.floor(x / 3) + Math.floor(z / 3) + Math.floor(y / 6)) % 5 === 0
        ? darkHeartwood(x, y, z)
        : bleachedBark(x, y, z)),
    stepsPerSeg: 16,
  });

  // Carve basal root hollow facing +Z and place crow's shiny silver buckle & crystal shards inside
  g.clearBox(65, 20, 69, 75, 33, 79);
  g.box(64, 18, 67, 76, 20, 77, darkHeartwood);
  g.box(67, 21, 70, 70, 23, 73, silverGlint);
  g.box(71, 21, 71, 73, 25, 73, crystalShard, 'emissive_glint');
  g.box(68, 21, 74, 69, 23, 75, crystalShard, 'emissive_glint');

  // Four asymmetric twisted dead boughs
  const boughs = [
    [
      { x: 65, y: 84, z: 66, r: 5.6 },
      { x: 48, y: 98, z: 62, r: 4.2 },
      { x: 34, y: 112, z: 58, r: 2.8 },
      { x: 24, y: 122, z: 55, r: 1.6 },
    ],
    [
      { x: 68, y: 92, z: 67, r: 5.6 },
      { x: 88, y: 104, z: 72, r: 4.4 },
      { x: 106, y: 114, z: 76, r: 3.0 },
      { x: 116, y: 122, z: 78, r: 1.6 },
    ],
    [
      { x: 66, y: 114, z: 65, r: 4.4 },
      { x: 58, y: 128, z: 78, r: 3.0 },
      { x: 53, y: 139, z: 86, r: 1.6 },
    ],
    [
      { x: 66, y: 74, z: 64, r: 4.6 },
      { x: 76, y: 86, z: 46, r: 3.2 },
      { x: 83, y: 96, z: 34, r: 1.7 },
    ],
  ];
  for (const pts of boughs) {
    g.sculptTaperedSpine(pts, { colorFn: bleachedBark, stepsPerSeg: 14 });
  }

  // Helper to sculpt woven twig crow nest cup with 2x2 block twig texture
  function stampCrowNest(nx, ny, nz, nr) {
    for (let y = -4; y <= 4; y += 1) {
      for (let dz = -nr; dz <= nr; dz += 1) {
        for (let dx = -nr; dx <= nr; dx += 1) {
          const d = Math.hypot(dx, dz);
          const outer = nr - (y < 0 ? (-y) * 0.8 : 0.3 * y);
          const inner = y >= 2 ? nr * 0.56 : 0;
          if (d <= outer && d >= inner) {
            const c = (Math.floor(dx / 3) + Math.floor(dz / 3) + Math.floor(y / 2)) % 2 === 0 ? nestStraw : nestTwig;
            setCell(g, nx + dx, ny + y, nz + dz, c);
          }
        }
      }
    }
    g.box(nx - 1, ny + 2, nz, nx + 1, ny + 3, nz + 1, silverGlint);
  }

  stampCrowNest(94, 108, 73, 10);
  stampCrowNest(63, 118, 69, 8);

  // Perched winter crow atop Nest 1 rim
  g.ellipsoid(97, 115, 74, 4.4, 5.0, 6.5, crowFeather);
  g.ellipsoid(93, 115, 73, 1.8, 3.6, 6.0, crowSheen);
  g.ellipsoid(101, 115, 73, 1.8, 3.6, 6.0, crowSheen);
  g.ellipsoid(98, 121, 79, 3.3, 3.3, 3.5, crowFeather);
  strand(g, [[98, 121, 82], [99, 120, 87]], beakGrey, 1.1);
  strand(g, [[96, 113, 68], [94, 110, 60]], crowSheen, 1.7);

  // Weathered crooked trail signpost planted in foreground mound
  strand(g, [[43, 17, 83], [41, 49, 85]], darkHeartwood, 2.0);
  for (let px = 31; px <= 55; px += 1) {
    const tip = px > 50 ? Math.floor((px - 50) * 0.8) : 0;
    const tiltY = Math.round((px - 41) * -0.1);
    if (4 + tiltY - tip >= -2 + tiltY + tip) {
      g.box(px, 41 + tiltY + tip, 84, px, 47 + tiltY - tip, 86, signPlank);
    }
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 4. c8_lnd_cliff_wild_beehive (悬崖野蜂窠)
 * Limestone crag wall with sheltered overhanging rock eave, 5 tiered golden-amber beeswax
 * honeycomb curtains with stepped wax ribs, honey drips into a rock niche, and
 * honey-hunter oak climbing wedges with coiled hemp rope at the cliff foot.
 */
function buildCliffWildBeehive(id, ctx) {
  const vs = 0.0074;
  const g = grid(132, 136, 124, vs);

  const limestoneDark = qPaint('ashlar', 0x656c61, 4, 3, 4);
  const limestoneMid = qPaint('ashlar', 0x8a9183, 4, 3, 4);
  const limestoneLight = qPaint('plaster', 0xb0b5a5, 4, 3, 4);
  const moss = qPaint('thatch', 0x45783b, 4, 2, 4);
  const waxGold = qPaint('tile', 0xe0a634, 4, 4, 4);
  const waxPale = qPaint('plaster', 0xf2ca68, 4, 4, 4);
  const honeyAmber = qPaint('glaze', 0xc96e18, 2, 2, 2);
  const honeyGlow = qPaint('glaze', 0xf59e24, 2, 2, 2);
  const oakWedge = qPaint('timber', 0x69472b, 2, 2, 2);
  const hempRope = qPaint('thatch', 0xc7ad79, 2, 2, 2);

  sculptPlinthMound(g, {
    cx: 66,
    cz: 62,
    rx: 50,
    rz: 46,
    baseH: 9,
    slopeH: 10,
    bedrockPaint: limestoneDark,
    soilPaint: limestoneMid,
    topPaint: moss,
    seed: 4.2,
  });

  // Stratified limestone cliff wall with quantized rock benches curving into a protective overhang eave
  for (let y = 13; y <= 128; y += 1) {
    const yStep = Math.floor(y / 4) * 4;
    let jutZ = 46;
    if (yStep > 66 && yStep <= 111) {
      jutZ = 46 + Math.round(42 * Math.pow((yStep - 66) / 45, 0.85));
    } else if (yStep > 111) {
      jutZ = 88 - Math.round(22 * ((yStep - 111) / 17));
    }
    const halfW = 43 - Math.round(Math.max(0, yStep - 106) * 0.65);
    for (let x = 66 - halfW; x <= 66 + halfW; x += 1) {
      const xStep = Math.floor(x / 4) * 4;
      const strataOffset = Math.round(3 * Math.sin(xStep * 0.08 + Math.floor(yStep / 12)));
      const zFront = Math.min(104, jutZ + strataOffset - Math.round(Math.pow((xStep - 66) / 42, 2) * 12));
      const zBack = 18;
      if (zFront <= zBack) continue;
      const rockCol =
        y > 121 ? moss : Math.floor(y / 14) % 3 === 0 ? limestoneLight : limestoneMid;
      g.box(x, y, zBack, x, y, zFront, rockCol);
    }
  }

  // Mossy crown tufts & wild cliff flowers on top of crag overhang
  for (const [fx, fz, col] of [
    [50, 54, 0xe8c756],
    [66, 60, 0xde7c94],
    [80, 52, 0xe8c756],
  ]) {
    g.ellipsoid(fx, 129, fz, 5, 2.5, 5, moss);
    g.box(fx, 131, fz, fx + 1, 131, fz + 1, col);
  }

  // 5 Tiered Hanging Wild Honeycomb Curtains suspended directly from the rock eave underside
  const combSpecs = [
    { cx: 66, cz: 72, topY: 100, dropH: 46, halfW: 19, thick: 4 },
    { cx: 64, cz: 63, topY: 96, dropH: 41, halfW: 16, thick: 3.6 },
    { cx: 69, cz: 80, topY: 103, dropH: 38, halfW: 14, thick: 3.4 },
    { cx: 48, cz: 68, topY: 95, dropH: 30, halfW: 10, thick: 3.2 },
    { cx: 83, cz: 69, topY: 97, dropH: 32, halfW: 11, thick: 3.2 },
  ];
  for (const c of combSpecs) {
    for (let dy = 0; dy <= c.dropH; dy += 1) {
      const v = dy / c.dropH;
      const curHalfW = Math.round(c.halfW * Math.sqrt(Math.max(0.06, 1 - Math.pow(v, 1.85))));
      const y = c.topY - dy;
      const tHalf = Math.max(1, Math.round(c.thick * Math.sqrt(Math.max(0.2, 1 - v * 0.45))));
      for (let dx = -curHalfW; dx <= curHalfW; dx += 1) {
        const xRatio = Math.abs(dx) / Math.max(1, curHalfW);
        const zSpan = Math.max(1, Math.round(tHalf * Math.sqrt(Math.max(0.1, 1 - xRatio * xRatio * 0.65))));
        for (let dz = -zSpan; dz <= zSpan; dz += 1) {
          const cellBand = (Math.floor((dx + 30) / 4) + Math.floor(y / 4)) % 3 === 0;
          let col = v < 0.22 ? waxPale : waxGold;
          if (Math.abs(dz) === zSpan && cellBand) col = honeyAmber;
          else if (v > 0.82) col = honeyGlow;
          setCell(g, c.cx + dx, y, c.cz + dz, col, v > 0.86 ? 'emissive_honey' : 1);
        }
      }
    }
  }

  // Glistening amber honey stream trickling down the cliff crevice into a rock basin at foot
  strand(
    g,
    [
      [65, 84, 50],
      [64, 60, 48],
      [66, 36, 51],
      [67, 20, 56],
    ],
    honeyGlow,
    1.7,
    'emissive_honey'
  );
  g.ellipsoid(68, 19, 63, 10, 2.5, 8, limestoneLight);
  g.ellipsoid(68, 20, 63, 7.5, 1.6, 6, honeyAmber, 'emissive_honey');

  // Honey-harvester oak climbing wedges hammered into rock seams + coiled hemp climbing rope at foot
  strand(g, [[44, 32, 44], [44, 35, 58]], oakWedge, 2.0);
  strand(g, [[51, 50, 45], [51, 53, 59]], oakWedge, 2.0);
  strand(
    g,
    [
      [44, 34, 55],
      [42, 25, 64],
      [45, 19, 73],
    ],
    hempRope,
    1.1
  );
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    g.ellipsoid(
      Math.round(46 + Math.cos(ang) * 6.5),
      19,
      Math.round(77 + Math.sin(ang) * 5.5),
      1.8,
      1.6,
      1.8,
      hempRope
    );
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 5. c8_lnd_snowridge_wayfinder_cairn (雪岭指路堆)
 * High-pass blue-grey alpine schist stacked wayfinder stone cairn dusted with blizzard snow,
 * topped by a weathered larch pole flying faded-red drape prayer pennants and a bronze wind bell.
 */
function buildSnowridgeWayfinderCairn(id, ctx) {
  const vs = 0.0074;
  const g = grid(136, 148, 130, vs);

  const darkSchist = qPaint('ashlar', 0x3b4654, 2, 2, 2);
  const blueSchist = qPaint('ashlar', 0x5c6b7d, 2, 2, 2);
  const frostSlate = paint('ashlar', 0x7e8fa3);
  const snowPack = qPaint('plaster', 0xddeaf5, 3, 2, 3);
  const snowShadow = qPaint('plaster', 0xaec6db, 3, 2, 3);
  const larchPole = paint('timber', 0x63452d);
  const redCloth = paint('silk', 0xb33b2e);
  const fadedOchre = paint('silk', 0xc99242);
  const hempCord = paint('thatch', 0xc9b386);
  const bronzeBell = paint('metal', 0xb88b3c);

  sculptPlinthMound(g, {
    cx: 68,
    cz: 65,
    rx: 59,
    rz: 55,
    baseH: 10,
    slopeH: 13,
    bedrockPaint: darkSchist,
    soilPaint: snowShadow,
    topPaint: snowPack,
    seed: 5.1,
  });

  const tiers = [
    { cx: 66, cz: 65, y0: 19, y1: 29, rx: 36, rz: 33, yaw: 0.1 },
    { cx: 67, cz: 64, y0: 29, y1: 39, rx: 31, rz: 28, yaw: 0.45 },
    { cx: 65, cz: 66, y0: 39, y1: 48, rx: 27, rz: 24, yaw: -0.25 },
    { cx: 66, cz: 65, y0: 48, y1: 57, rx: 23, rz: 21, yaw: 0.32 },
    { cx: 67, cz: 64, y0: 57, y1: 65, rx: 19, rz: 17, yaw: -0.4 },
    { cx: 66, cz: 65, y0: 65, y1: 73, rx: 16, rz: 14, yaw: 0.2 },
    { cx: 66, cz: 65, y0: 73, y1: 81, rx: 13, rz: 11.5, yaw: -0.18 },
    { cx: 66, cz: 65, y0: 81, y1: 89, rx: 9.5, rz: 8.5, yaw: 0.35 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    const cosA = Math.cos(t.yaw);
    const sinA = Math.sin(t.yaw);
    for (let y = t.y0; y <= t.y1; y += 1) {
      const bevel = (y === t.y0 || y === t.y1) ? 0.91 : 1.0;
      for (let dz = -t.rz - 2; dz <= t.rz + 2; dz += 1) {
        for (let dx = -t.rx - 2; dx <= t.rx + 2; dx += 1) {
          const ux = (dx * cosA - dz * sinA) / (t.rx * bevel);
          const uz = (dx * sinA + dz * cosA) / (t.rz * bevel);
          const metric = Math.pow(Math.abs(ux), 2.5) + Math.pow(Math.abs(uz), 2.5);
          if (metric > 1.0) continue;
          const isSnowRim = y === t.y1 && dx < t.rx * 0.45 && metric > 0.42;
          const col = isSnowRim
            ? snowPack
            : ti % 3 === 0
              ? blueSchist
              : ti % 3 === 1
                ? darkSchist
                : frostSlate;
          setCell(g, Math.round(t.cx + dx), y, Math.round(t.cz + dz), col);
        }
      }
    }
  }

  strand(g, [[66, 53, 65], [90, 53, 74]], frostSlate, 2.8);

  for (const [ox, oz, w, h] of [
    [34, 74, 11, 15],
    [94, 80, 10, 14],
  ]) {
    g.box(ox - Math.floor(w / 2), 20, oz - 2, ox + Math.floor(w / 2), 20 + h, oz + 2, frostSlate);
    relief(g, ox - 3, 23, oz + 2, 6, h - 6, redCloth);
  }

  columnY(g, 66, 65, 143, 65, 2.4, 2.4, larchPole);
  columnY(g, 66, 90, 95, 65, 3.3, 3.3, hempCord);
  strand(g, [[56, 128, 65], [76, 128, 65]], larchPole, 1.6);
  columnY(g, 66, 126, 130, 65, 3.0, 3.0, hempCord);

  strand(g, [[58, 127, 65], [58, 121, 65]], hempCord, 0);
  lathe(g, 58, 65, [[115, 3.2], [118, 2.5], [121, 1.4]], bronzeBell);

  drape(
    g,
    36,
    12,
    (u, v) => {
      const s = u / 36;
      const taperV = (v / 12) * (1 - 0.52 * s);
      return [
        67 + u,
        139 - taperV * 13 - s * 5 + 2.2 * Math.sin(s * 5.2),
        65 + 4.5 * Math.sin(s * 4.4 + v * 0.08),
      ];
    },
    redCloth
  );

  drape(
    g,
    28,
    9,
    (u, v) => {
      const s = u / 28;
      const taperV = (v / 9) * (1 - 0.48 * s);
      return [
        67 + u,
        121 - taperV * 10 - s * 6 + 1.8 * Math.cos(s * 4.8),
        66 - 3.8 * Math.sin(s * 4.1),
      ];
    },
    fadedOchre
  );

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 6. c8_lnd_frozen_lake_ice_hole (冻湖破冰口)
 * Thick translucent blue-white frozen alpine tarn ice slab with a square-cut ice-fishing hole,
 * deep ink-blue water with a cold-scale fish silhouette below, chipped ice blocks,
 * folding wooden stool (小马扎), woven willow fish creel (鱼篓), and iron-tipped ice chisel (木柄冰镩).
 */
function buildFrozenLakeIceHole(id, ctx) {
  const vs = 0.0076;
  const g = grid(148, 96, 144, vs);

  const deepIce = qPaint('glaze', 0x457fa6, 3, 2, 3);
  const midIce = qPaint('glaze', 0x7cb5d6, 3, 2, 3);
  const frostIce = qPaint('plaster', 0xbde0f2, 3, 2, 3);
  const snowCrust = qPaint('plaster', 0xe4f0f7, 3, 2, 3);
  const tarnWater = qPaint('glaze', 0x1d4e73, 2, 2, 2);
  const fishSilver = paint('scale', 0x9ad0e8);
  const stoolWood = paint('timber', 0x6e4d32);
  const canvasSeat = paint('silk', 0x9c8259);
  const willowBasket = paint('thatch', 0x9e7944);
  const basketDark = paint('thatch', 0x70522b);
  const spudIron = paint('metal', 0x566270);

  const cx = 74;
  const cz = 72;
  const holeX0 = 54;
  const holeX1 = 88;
  const holeZ0 = 54;
  const holeZ1 = 86;

  for (let z = 10; z <= 134; z += 1) {
    for (let x = 8; x <= 140; x += 1) {
      const nx = (x - cx) / 64;
      const nz = (z - cz) / 60;
      const ang = Math.atan2(nz, nx);
      const edgeJut = 1 + 0.07 * Math.cos(ang * 4 + 0.8) + 0.05 * Math.sin(ang * 7 - 0.5);
      const r2 = (nx * nx + nz * nz) / (edgeJut * edgeJut);
      if (r2 > 1.0) continue;

      const inHole = x >= holeX0 && x <= holeX1 && z >= holeZ0 && z <= holeZ1;
      if (inHole) {
        g.box(x, 0, z, x, 5, z, deepIce);
        g.box(x, 6, z, x, 19, z, tarnWater, 'translucent_water');
      } else {
        const topY = 23 + Math.round(2 * Math.sin(x * 0.06) * Math.cos(z * 0.06));
        g.box(x, 0, z, x, 9, z, deepIce);
        g.box(x, 10, z, x, 18, z, midIce);
        g.box(x, 19, z, x, topY - 1, z, frostIce);
        const distHole = Math.max(
          holeX0 - x,
          x - holeX1,
          holeZ0 - z,
          z - holeZ1
        );
        setCell(g, x, topY, z, distHole < 7 ? midIce : snowCrust);
        if (distHole >= 4 && distHole <= 8 && (x + z) % 3 !== 0) {
          g.box(x, topY + 1, z, x, topY + 2, z, frostIce);
        }
      }
    }
  }

  g.sculptTaperedSpine([
    { x: 63, y: 15, z: 73, rx: 1.4, ry: 1.8, rz: 1.4 },
    { x: 70, y: 15, z: 70, rx: 2.8, ry: 3.2, rz: 2.6 },
    { x: 77, y: 15, z: 68, rx: 2.0, ry: 2.4, rz: 2.0 },
    { x: 82, y: 15, z: 69, rx: 1.0, ry: 2.8, rz: 1.0 },
  ], { colorFn: fishSilver, stepsPerSeg: 10 });

  for (const [ix, iz, w, h, d] of [
    [98, 46, 11, 8, 9],
    [108, 53, 9, 7, 8],
    [95, 57, 8, 6, 7],
  ]) {
    g.box(ix, 23, iz, ix + w, 23 + h, iz + d, midIce);
    g.box(ix + 1, 23 + h, iz + 1, ix + w - 1, 24 + h, iz + d - 1, snowCrust);
  }

  const sx = 34;
  const sz = 76;
  strand(g, [[sx - 8, 23, sz - 7], [sx + 8, 45, sz - 7]], stoolWood, 1.3);
  strand(g, [[sx + 8, 23, sz - 7], [sx - 8, 45, sz - 7]], stoolWood, 1.3);
  strand(g, [[sx - 8, 23, sz + 7], [sx + 8, 45, sz + 7]], stoolWood, 1.3);
  strand(g, [[sx + 8, 23, sz + 7], [sx - 8, 45, sz + 7]], stoolWood, 1.3);
  strand(g, [[sx - 9, 45, sz - 8], [sx - 9, 45, sz + 8]], stoolWood, 1.5);
  strand(g, [[sx + 9, 45, sz - 8], [sx + 9, 45, sz + 8]], stoolWood, 1.5);
  strand(g, [[sx - 1, 34, sz - 7], [sx - 1, 34, sz + 7]], spudIron, 1.0);
  for (let u = -8; u <= 8; u += 1) {
    const sag = Math.round(2.2 * (1 - (u * u) / 64));
    g.box(sx + u, 45 - sag, sz - 7, sx + u, 46 - sag, sz + 7, canvasSeat);
  }

  const bx = 106;
  const bz = 88;
  for (let y = 23; y <= 55; y += 1) {
    const t = (y - 23) / 32;
    const r = t < 0.65
      ? 9.5 + 3.5 * Math.sin((t / 0.65) * Math.PI * 0.85)
      : 10.5 - (t - 0.65) * 14;
    const inner = y > 26 && t < 0.88 ? Math.max(0, r - 2.4) : 0;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= inner) {
          const weave = (Math.floor(y / 2) + dx + dz) % 3 === 0 ? basketDark : willowBasket;
          setCell(g, bx + dx, y, bz + dz, weave);
        }
      }
    }
  }
  for (let k = 0; k <= 16; k += 1) {
    const u = k / 16;
    g.ellipsoid(
      Math.round(bx + (u - 0.5) * 12),
      Math.round(55 + Math.sin(Math.PI * u) * 7),
      bz,
      1.3,
      1.3,
      1.3,
      canvasSeat
    );
  }

  strand(
    g,
    [
      [93, 21, 64],
      [97, 36, 62],
    ],
    spudIron,
    1.8
  );
  g.box(91, 20, 63, 95, 29, 65, spudIron);
  strand(
    g,
    [
      [97, 36, 62],
      [108, 86, 56],
    ],
    stoolWood,
    1.7
  );
  g.ellipsoid(108, 87, 56, 2.6, 2.4, 2.6, stoolWood);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 7. c8_lnd_alpine_shepherd_fold (高山牧人圈)
 * Curved dry-laid flat mountain-slate half-height shepherd windbreak wall on an alpine meadow
 * terrace, sheltering a slab-stone hearth with glowing embers & blackened kettle, a golden
 * dry-straw sleeping bed, and a leaned wooden shepherd crook.
 */
function buildAlpineShepherdFold(id, ctx) {
  const vs = 0.0078;
  const g = grid(148, 108, 142, vs);

  const bedrock = qPaint('ashlar', 0x454f5c, 4, 3, 4);
  const pastureSoil = qPaint('plaster', 0x615648, 4, 3, 4);
  const alpineTurf = qPaint('thatch', 0x4e7544, 4, 2, 4);
  const drySlateA = qPaint('ashlar', 0x6f7c8c, 4, 3, 4);
  const drySlateB = qPaint('ashlar', 0x55606e, 4, 3, 4);
  const frostCoping = qPaint('ashlar', 0x9aaaba, 4, 3, 4);
  const strawGold = qPaint('thatch', 0xd6b05c, 4, 2, 4);
  const strawDeep = qPaint('thatch', 0xa88339, 4, 2, 4);
  const shepherdTimber = qPaint('timber', 0x664933, 2, 2, 2);
  const sootIron = qPaint('metal', 0x34383f, 2, 2, 2);
  const glowingEmber = paint('glaze', 0xf06d22);

  sculptPlinthMound(g, {
    cx: 74,
    cz: 71,
    rx: 56,
    rz: 53,
    baseH: 8,
    slopeH: 10,
    bedrockPaint: bedrock,
    soilPaint: pastureSoil,
    topPaint: alpineTurf,
    seed: 6.4,
  });

  // Trampled earth & flagstones inside the sheltered fold courtyard
  for (let z = 44; z <= 94; z += 1) {
    for (let x = 44; x <= 102; x += 1) {
      const d = Math.hypot((x - 74) / 32, (z - 70) / 27);
      if (d <= 0.96) {
        const isSlab = (Math.floor(x / 6) + Math.floor(z / 6)) % 4 === 0;
        g.box(x, 16, z, x, 18, z, isSlab ? drySlateB : pastureSoil);
      }
    }
  }

  // Curved C-shaped dry-stone windbreak wall with quantized coursed slate blocks
  const wallCenter = [74, 72];
  for (let z = 28; z <= 96; z += 1) {
    for (let x = 26; x <= 122; x += 1) {
      const dx = (x - wallCenter[0]) / 41;
      const dz = (z - wallCenter[1]) / 35;
      const r = Math.hypot(dx, dz);
      if (r < 0.85 || r > 1.13) continue;
      let deg = (Math.atan2(dz, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      // Wall spans from deg=155 through 270 (north) around to 360 and +25 (385)
      const inArc = deg >= 155 || deg <= 25;
      if (!inArc) continue;
      const arcPos = deg >= 155 ? deg : deg + 360;
      const endFade = Math.min(1, Math.min(arcPos - 155, 385 - arcPos) / 35);
      const wallTop = Math.round(33 + 31 * endFade + 2.5 * Math.sin(Math.floor(arcPos / 8)));
      for (let y = 16; y <= wallTop; y += 1) {
        const course = Math.floor((y - 16) / 4);
        const col =
          y >= wallTop - 2
            ? frostCoping
            : (course + Math.floor(arcPos / 16)) % 2 === 0
              ? drySlateA
              : drySlateB;
        setCell(g, x, y, z, col);
      }
    }
  }

  // Low timber hurdle gate rails across half of the lee entrance
  for (const px of [94, 110]) {
    columnY(g, px, 17, 48, 92, 2.2, 2.2, shepherdTimber);
  }
  for (const ry of [27, 37, 45]) {
    strand(g, [[93, ry, 92], [111, ry, 92]], shepherdTimber, 1.3);
  }

  // Golden dry-straw sleeping pallet tucked into the northwest lee corner inside the stone wall
  for (let z = 45; z <= 69; z += 1) {
    for (let x = 44; x <= 73; x += 1) {
      const dx = (x - 58) / 16;
      const dz = (z - 57) / 13;
      if (dx * dx + dz * dz > 1.0) continue;
      const loft = Math.round(5 * (1 - 0.5 * (dx * dx + dz * dz)));
      const isDeep = (Math.floor(x / 4) + Math.floor(z / 4)) % 3 === 0;
      g.box(x, 18, z, x, 18 + loft, z, isDeep ? strawDeep : strawGold);
    }
  }
  // Rolled wool travel blanket bolster at head of straw bed
  const woolBlanket = qPaint('silk', 0x8f4334, 3, 2, 3);
  for (let x = 47; x <= 66; x += 1) {
    columnY(g, x, 22, 27, 49, 2.8, 3.0, woolBlanket);
  }

  // Slab-stone corner hearth in the northeast corner with glowing embers & blackened iron kettle
  const hx = 86;
  const hz = 56;
  g.box(hx - 9, 18, hz - 8, hx + 9, 21, hz + 8, drySlateB);
  g.box(hx - 9, 21, hz - 8, hx + 9, 34, hz - 5, drySlateA);
  g.box(hx - 9, 21, hz - 8, hx - 6, 33, hz + 6, drySlateA);
  g.box(hx + 6, 21, hz - 8, hx + 9, 33, hz + 6, drySlateA);
  g.ellipsoid(hx, 22, hz, 5.5, 2.2, 5.0, sootIron);
  g.ellipsoid(hx, 23, hz, 4.2, 1.8, 4.0, glowingEmber, 'emissive_ember');
  g.box(hx - 8, 32, hz - 3, hx + 8, 34, hz + 2, frostCoping);
  lathe(g, hx, hz - 1, [[34, 4.0], [38, 5.4], [42, 4.6], [44, 3.0]], sootIron);
  for (let k = 0; k <= 12; k += 1) {
    const u = k / 12;
    setCell(g, 
      Math.round(hx + (u - 0.5) * 8),
      Math.round(44 + Math.sin(Math.PI * u) * 4),
      hz - 1,
      sootIron
    );
  }

  // Shepherd's curved wooden crook leaning against the inner stone wall
  strand(
    g,
    [
      [68, 19, 48],
      [65, 60, 44],
      [63, 90, 42],
    ],
    shepherdTimber,
    1.5
  );
  for (let k = 0; k <= 14; k += 1) {
    const a = (k / 14) * Math.PI * 1.25;
    g.ellipsoid(
      Math.round(63 + 4.5 - Math.cos(a) * 4.5),
      Math.round(90 + Math.sin(a) * 5.0),
      42,
      1.4,
      1.4,
      1.4,
      shepherdTimber
    );
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 9 Wilderness & Geomorphological Wonder Landforms (rule[4], vs <= 0.05m)
 * ========================================================================== */

/**
 * 8. c8_lnd_broken_bridge_ford (断桥古渡口)
 * Flood-shattered bluestone voussoir arch bridge jutting from a high mossy river abutment over
 * a clear turquoise shallow ford with flat stepping boulders, fallen masonry blocks in the stream,
 * timber mooring post coiled with hemp rope, and a cold riverside campfire hearth.
 */
function buildBrokenBridgeFord(id, ctx) {
  const vs = 0.038;
  const g = grid(192, 122, 168, vs);

  const bedrock = qPaint('ashlar', 0x474f4c, 4, 2, 4);
  const cobbleBed = qPaint('tile', 0x626b66, 3, 2, 3);
  const bankLoam = qPaint('plaster', 0x68513c, 4, 2, 4);
  const riverTurf = qPaint('thatch', 0x4c783f, 3, 2, 3);
  const wetMoss = qPaint('thatch', 0x3b6634, 2, 2, 2);
  const bluestone = qPaint('ashlar', 0x7a8580, 2, 2, 2);
  const bluestoneTrim = paint('ashlar', 0x9aa6a0);
  const streamWater = qPaint('glaze', 0x388ca6, 4, 2, 4);
  const whiteFoam = qPaint('plaster', 0xd8eef5, 2, 1, 2);
  const oakPost = paint('timber', 0x5c4028);
  const hempRope = paint('thatch', 0xc7ae7a);
  const coldAsh = paint('plaster', 0x8a8c88);

  for (let z = 8; z <= 160; z += 1) {
    const meander = 9 * Math.sin(z * 0.036);
    const chanCenter = 100 + meander;
    for (let x = 6; x <= 186; x += 1) {
      const nx = (x - 96) / 90;
      const nz = (z - 84) / 76;
      if (nx * nx + nz * nz > 1.04) continue;

      const distChan = x - chanCenter;
      let terrainH = 12;
      if (distChan < -24) {
        const rise = Math.min(1, (-distChan - 24) / 34);
        terrainH = 14 + Math.round(28 * Math.pow(rise, 0.8));
      } else if (distChan > 24) {
        const rise = Math.min(1, (distChan - 24) / 38);
        terrainH = 13 + Math.round(17 * Math.pow(rise, 0.85));
      } else {
        terrainH = 8 + Math.round(3 * Math.pow(Math.abs(distChan) / 24, 1.6));
      }

      g.box(x, 0, z, x, Math.max(4, terrainH - 5), z, bedrock);
      if (terrainH <= 14) {
        g.box(x, Math.max(4, terrainH - 4), z, x, terrainH, z, cobbleBed);
        if (terrainH < 14) {
          const isFoam = terrainH === 13 && (x + z) % 5 < 2;
          g.box(
            x,
            terrainH + 1,
            z,
            x,
            14,
            z,
            isFoam ? whiteFoam : streamWater,
            isFoam ? 1 : 'translucent_water'
          );
        }
      } else {
        g.box(x, terrainH - 4, z, x, terrainH - 2, z, bankLoam);
        g.box(x, terrainH - 1, z, x, terrainH, z, terrainH < 19 ? wetMoss : riverTurf);
      }
    }
  }

  g.box(16, 12, 58, 64, 62, 110, bluestone);
  g.box(14, 12, 52, 54, 52, 58, bedrock);
  g.box(14, 12, 110, 54, 52, 116, bedrock);
  g.box(58, 10, 55, 68, 44, 113, bluestone);
  for (let dx = 0; dx <= 10; dx += 1) {
    const spanZ = 24 - dx * 2;
    g.box(64 + dx, 8, 84 - spanZ, 64 + dx, 46, 84 + spanZ, dx % 3 === 0 ? wetMoss : bluestone);
  }

  for (let x = 62; x <= 114; x += 1) {
    const u = (x - 62) / 56;
    const archSoffit = Math.round(34 + 34 * Math.sin(u * Math.PI * 0.56));
    const deckY = 74 + Math.round(5 * Math.sin(u * Math.PI * 0.5));
    for (let z = 62; z <= 106; z += 1) {
      const breakX = 101 + Math.round(9 * Math.sin(z * 0.14) + (z - 62) * 0.16);
      if (x > breakX) continue;
      const isArchBand = z <= 65 || z >= 103;
      for (let y = archSoffit; y <= deckY; y += 1) {
        let col = bluestone;
        if (y <= archSoffit + 4 && isArchBand) col = bluestoneTrim;
        else if (y === deckY) col = (x + z) % 7 === 0 ? wetMoss : cobbleBed;
        else if (x > breakX - 3 && (y + z) % 3 === 0) col = bedrock;
        setCell(g, x, y, z, col);
      }
    }
  }

  g.box(16, 63, 60, 63, 74, 108, bluestone);
  g.box(16, 75, 62, 63, 75, 106, cobbleBed);
  for (const sideZ of [61, 107]) {
    const maxParapetX = sideZ === 61 ? 94 : 99;
    g.box(18, 75, sideZ - 1, maxParapetX, 81, sideZ + 1, bluestoneTrim);
    for (let px = 22; px <= maxParapetX - 4; px += 18) {
      const postTop = px > 74 ? 86 : 93;
      g.box(px - 2, 81, sideZ - 2, px + 2, postTop, sideZ + 2, bluestoneTrim);
      if (px <= 74) g.box(px - 3, postTop + 1, sideZ - 3, px + 3, postTop + 3, wetMoss);
    }
  }
  for (const [vx, vz, drop] of [
    [72, 107, 24],
    [84, 107, 20],
    [68, 61, 22],
    [95, 106, 16],
  ]) {
    strand(g, [[vx, 74, vz], [vx + 1, 74 - drop, vz]], wetMoss, 1.8);
  }

  for (const [bx, bz, rx, ry, rz, col] of [
    [108, 76, 8, 6, 7, bluestone],
    [118, 92, 9, 5, 7, bluestoneTrim],
    [98, 118, 7, 4, 6, cobbleBed],
    [84, 42, 7, 4, 6, bluestone],
    [102, 46, 8, 4, 6, cobbleBed],
    [118, 44, 7, 4, 6, bluestone],
  ]) {
    g.ellipsoid(bx, 14, bz, rx, ry, rz, col);
    g.ellipsoid(bx, 17, bz, rx * 0.55, 1.8, rz * 0.55, wetMoss);
  }

  g.box(148, 16, 70, 176, 36, 98, bluestone);
  g.box(150, 37, 72, 172, 38, 96, wetMoss);
  columnY(g, 134, 14, 48, 114, 3.2, 3.2, oakPost);
  columnY(g, 134, 33, 40, 114, 4.2, 4.2, hempRope);
  strand(
    g,
    [
      [134, 35, 114],
      [138, 22, 120],
      [144, 21, 126],
    ],
    hempRope,
    1.4
  );

  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    g.ellipsoid(
      Math.round(148 + Math.cos(a) * 8),
      25,
      Math.round(124 + Math.sin(a) * 8),
      2.6,
      2.2,
      2.6,
      cobbleBed
    );
  }
  g.ellipsoid(148, 24, 124, 5.5, 1.8, 5.5, coldAsh);
  strand(g, [[144, 25, 122], [152, 26, 126]], oakPost, 1.1);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 9. c8_lnd_shipwreck_reef_cove (沉船暗礁湾)
 * Jagged dark coastal basalt reef fangs & turquoise tidal cove pools holding a fractured,
 * listing two-masted oak merchant shipwreck: curved keel, exposed hull ribs, barnacle crust,
 * broken masts & bowsprit with rigging, and a brass-strapped cargo chest inside the split hold.
 */
function buildShipwreckReefCove(id, ctx) {
  const vs = 0.038;
  const g = grid(190, 134, 174, vs);

  const reefBasalt = qPaint('ashlar', 0x374247, 3, 2, 3);
  const reefMid = qPaint('ashlar', 0x516068, 3, 2, 3);
  const wetSand = qPaint('plaster', 0xa89876, 4, 2, 4);
  const seaKelp = qPaint('thatch', 0x345e4e, 2, 2, 2);
  const barnacleCrust = paint('plaster', 0xbac4c2);
  const coralAmber = paint('tile', 0xc96e4b);
  const seaWater = qPaint('glaze', 0x297891, 4, 2, 4);
  const surfFoam = qPaint('plaster', 0xdbf0f5, 2, 1, 2);
  const hullOak = paint('timber', 0x5e422b);
  const darkKeel = paint('timber', 0x3b2819);
  const bleachedDeck = paint('timber', 0x876a4c);
  const riggingRope = paint('thatch', 0xbda577);
  const brassStrap = paint('metal', 0xc4953f);

  for (let z = 8; z <= 166; z += 1) {
    for (let x = 8; x <= 182; x += 1) {
      const nx = (x - 95) / 86;
      const nz = (z - 87) / 78;
      const lobe = 1 + 0.08 * Math.sin(Math.atan2(nz, nx) * 4 + 0.6);
      if ((nx * nx + nz * nz) / (lobe * lobe) > 1.0) continue;

      const reefWave =
        Math.sin(x * 0.055 + 0.4) * Math.cos(z * 0.052 - 0.3) +
        0.5 * Math.sin((x + z) * 0.04);
      const baseH = Math.max(6, Math.round(11 + 8 * reefWave));
      g.box(x, 0, z, x, Math.min(baseH, 9), z, reefBasalt);
      if (baseH > 9) {
        g.box(x, 10, z, x, baseH, z, baseH > 15 ? reefMid : wetSand);
      }
      if (baseH < 14) {
        const foam = baseH >= 12 && (x * 3 + z * 5) % 7 < 2;
        g.box(
          x,
          baseH + 1,
          z,
          x,
          14,
          z,
          foam ? surfFoam : seaWater,
          foam ? 1 : 'translucent_water'
        );
      }
    }
  }

  const reefSpires = [
    { cx: 56, cz: 72, rx: 22, rz: 18, h: 52 },
    { cx: 128, cz: 104, rx: 24, rz: 20, h: 48 },
    { cx: 82, cz: 124, rx: 18, rz: 15, h: 34 },
    { cx: 142, cz: 58, rx: 17, rz: 15, h: 32 },
    { cx: 40, cz: 108, rx: 16, rz: 14, h: 29 },
  ];
  for (const sp of reefSpires) {
    for (let y = 10; y <= sp.h; y += 1) {
      const t = (y - 10) / (sp.h - 10);
      const crag = 1 - 0.72 * Math.pow(t, 1.15);
      const leanX = sp.cx + t * (sp.cx < 95 ? 7 : -6);
      const leanZ = sp.cz + t * 4;
      const col = y < 20 ? barnacleCrust : y % 7 === 0 ? seaKelp : reefBasalt;
      columnY(g, leanX, y, y, leanZ, sp.rx * crag, sp.rz * crag, col);
    }
  }

  for (const [cx, cz, col] of [
    [66, 112, coralAmber],
    [114, 54, coralAmber],
    [48, 88, seaKelp],
    [138, 84, seaKelp],
  ]) {
    g.ellipsoid(cx, 16, cz, 6, 3.5, 6, col);
  }

  const hullLen = 106;
  for (let s = 0; s <= hullLen; s += 1) {
    const u = s / hullLen;
    const inBreach = u > 0.44 && u < 0.54;
    const kx = 44 + u * 102;
    const kz = 98 - u * 32;
    const ky = 17 + u * 15 + (u > 0.75 ? Math.pow((u - 0.75) / 0.25, 1.6) * 10 : 0);

    const halfBeam = 21 * Math.sin(Math.PI * Math.pow(u, 0.72) * 0.92 + 0.14);
    const hullDepth = 20 + 6 * (u < 0.2 ? 1 - u * 4 : u > 0.8 ? (u - 0.8) * 4 : 0);

    g.ellipsoid(kx, ky, kz, 2.8, 3.0, 2.8, darkKeel);

    const isRibStation = s % 8 <= 1;
    const listAngle = 0.36;
    const dirX = 102 / hullLen;
    const dirZ = -32 / hullLen;
    const perpX = -dirZ;
    const perpZ = dirX;

    for (const side of [-1, 1]) {
      for (let hStep = 0; hStep <= hullDepth; hStep += 1) {
        const v = hStep / hullDepth;
        const lat = side * halfBeam * Math.pow(v, 0.58);
        const rise = hStep;
        const rolledLat = lat * Math.cos(listAngle) - rise * Math.sin(listAngle);
        const rolledRise = lat * Math.sin(listAngle) + rise * Math.cos(listAngle);

        const wx = Math.round(kx + perpX * rolledLat);
        const wy = Math.round(ky + rolledRise);
        const wz = Math.round(kz + perpZ * rolledLat);

        const plankMissing =
          (inBreach && v > 0.32) ||
          (!isRibStation && v > 0.48 && ((s + hStep) % 13 < 3) && side === 1);
        if (plankMissing && !isRibStation) continue;

        let col = isRibStation ? darkKeel : hullOak;
        if (wy < 23 && (wx + wz) % 3 === 0) col = barnacleCrust;
        else if (v > 0.88) col = bleachedDeck;
        g.ellipsoid(wx, wy, wz, 1.3, 1.3, 1.3, col);
      }
    }

    if ((u < 0.32 || u > 0.68) && s % 2 === 0) {
      for (let b = -Math.floor(halfBeam * 0.82); b <= Math.floor(halfBeam * 0.82); b += 1) {
        const rolledLat = b * Math.cos(listAngle) - (hullDepth - 3) * Math.sin(listAngle);
        const rolledRise = b * Math.sin(listAngle) + (hullDepth - 3) * Math.cos(listAngle);
        setCell(g, 
          Math.round(kx + perpX * rolledLat),
          Math.round(ky + rolledRise),
          Math.round(kz + perpZ * rolledLat),
          bleachedDeck
        );
      }
    }
  }

  g.sculptTaperedSpine([
    { x: 140, y: 48, z: 68, r: 3.0 },
    { x: 162, y: 58, z: 60, r: 2.2 },
    { x: 178, y: 66, z: 54, r: 1.3 },
  ], { colorFn: hullOak, stepsPerSeg: 14 });

  g.sculptTaperedSpine([
    { x: 116, y: 29, z: 76, r: 3.8 },
    { x: 112, y: 74, z: 86, r: 3.0 },
    { x: 109, y: 108, z: 93, r: 2.1 },
  ], { colorFn: darkKeel, stepsPerSeg: 18 });

  g.sculptTaperedSpine([
    { x: 74, y: 23, z: 89, r: 4.0 },
    { x: 70, y: 68, z: 99, r: 3.2 },
    { x: 67, y: 96, z: 105, r: 2.2 },
  ], { colorFn: darkKeel, stepsPerSeg: 18 });

  strand(g, [[104, 88, 76], [116, 94, 108]], hullOak, 1.8);
  strand(g, [[110, 98, 91], [134, 48, 78]], riggingRope, 0.9);
  strand(g, [[110, 98, 91], [68, 88, 103]], riggingRope, 0.9);
  strand(g, [[68, 86, 103], [52, 40, 104]], riggingRope, 0.9);

  g.box(88, 22, 79, 100, 31, 89, hullOak);
  for (const cx of [90, 98]) {
    g.box(cx, 22, 78, cx + 1, 32, 90, brassStrap);
  }
  g.box(93, 27, 78, 95, 29, 78, brassStrap);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 10. c8_lnd_moss_hotspring_pool (苔石温泉池)
 * Multi-tiered pale-cream travertine sinter terraces cradling warm jade-turquoise geothermal pools,
 * lush emerald moss cushions, sulfur-gold mineral rims, steaming boulder headwall, and a flat
 * bathside stone holding a carved wooden scoop ladle & folded linen towel.
 */
function buildMossHotspringPool(id, ctx) {
  const vs = 0.036;
  const g = grid(184, 106, 176, vs);

  const bedrock = qPaint('ashlar', 0x666257, 4, 2, 4);
  const travertineMid = qPaint('plaster', 0xb8b1a0, 3, 2, 3);
  const travertineWhite = qPaint('plaster', 0xe0dacb, 2, 2, 2);
  const sulfurRim = paint('plaster', 0xd6ae4b);
  const velvetMoss = qPaint('thatch', 0x457d3e, 2, 2, 2);
  const brightMoss = paint('thatch', 0x6da856);
  const jadeThermal = qPaint('glaze', 0x42b5ad, 4, 2, 4);
  const springGlow = qPaint('glaze', 0x7be0d6, 2, 2, 2);
  const ladleWood = paint('timber', 0x7d5a3c);
  const linenTowel = paint('silk', 0xf0eadc);
  const towelStripe = paint('silk', 0x4d7fa1);

  sculptPlinthMound(g, {
    cx: 92,
    cz: 88,
    rx: 84,
    rz: 79,
    baseH: 10,
    slopeH: 11,
    bedrockPaint: bedrock,
    soilPaint: travertineMid,
    topPaint: velvetMoss,
    seed: 1.9,
  });

  function sculptTravertinePool({ cx, cz, rx, rz, floorY, lipY, rimMossRatio }) {
    for (let z = Math.max(4, Math.floor(cz - rz - 8)); z <= Math.min(g.dimZ - 5, Math.ceil(cz + rz + 8)); z += 1) {
      for (let x = Math.max(4, Math.floor(cx - rx - 8)); x <= Math.min(g.dimX - 5, Math.ceil(cx + rx + 8)); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const ang = Math.atan2(nz, nx);
        const scallop = 1 + 0.08 * Math.sin(ang * 5 + 0.7) + 0.05 * Math.cos(ang * 3 - 0.4);
        const r = Math.hypot(nx, nz) / scallop;
        if (r > 1.18) continue;

        if (r <= 0.86) {
          g.box(x, 6, z, x, floorY, z, travertineMid);
          g.box(x, floorY + 1, z, x, lipY - 1, z, r < 0.25 ? springGlow : jadeThermal, 'translucent_water');
        } else if (r <= 1.02) {
          const isMossCap = Math.sin(ang * 4 + cx * 0.1) > rimMossRatio;
          g.box(x, 6, z, x, lipY - 2, z, travertineMid);
          g.box(x, lipY - 1, z, x, lipY, z, travertineWhite);
          if (isMossCap) {
            g.box(x, lipY + 1, z, x, lipY + 2, z, (x + z) % 3 === 0 ? brightMoss : velvetMoss);
          } else if (r < 0.90 && (x + z) % 4 === 0) {
            setCell(g, x, lipY, z, sulfurRim);
          }
        } else {
          const skirtY = Math.max(12, Math.round(lipY - (r - 1.02) * 58));
          g.box(x, 6, z, x, skirtY, z, (skirtY % 4 === 0) ? travertineWhite : travertineMid);
        }
      }
    }
  }

  sculptTravertinePool({ cx: 118, cz: 112, rx: 42, rz: 34, floorY: 16, lipY: 24, rimMossRatio: 0.25 });
  sculptTravertinePool({ cx: 88, cz: 86, rx: 52, rz: 44, floorY: 22, lipY: 33, rimMossRatio: 0.15 });
  sculptTravertinePool({ cx: 62, cz: 54, rx: 34, rz: 28, floorY: 32, lipY: 43, rimMossRatio: 0.35 });

  strand(g, [[76, 42, 68], [80, 34, 74]], springGlow, 3.0, 'translucent_water');
  strand(g, [[108, 32, 100], [112, 25, 105]], springGlow, 3.2, 'translucent_water');

  const boulders = [
    { cx: 48, cy: 48, cz: 32, rx: 22, ry: 34, rz: 18 },
    { cx: 78, cy: 44, cz: 28, rx: 20, ry: 28, rz: 16 },
    { cx: 30, cy: 38, cz: 54, rx: 16, ry: 22, rz: 18 },
    { cx: 138, cy: 30, cz: 66, rx: 16, ry: 16, rz: 15 },
  ];
  for (const b of boulders) {
    g.ellipsoid(b.cx, b.cy, b.cz, b.rx, b.ry, b.rz, bedrock);
    g.ellipsoid(b.cx, b.cy + b.ry * 0.48, b.cz + 1, b.rx * 0.84, b.ry * 0.42, b.rz * 0.82, velvetMoss);
    g.ellipsoid(b.cx - 2, b.cy + b.ry * 0.65, b.cz, b.rx * 0.5, b.ry * 0.22, b.rz * 0.5, brightMoss);
  }
  strand(
    g,
    [
      [56, 56, 38],
      [58, 49, 43],
      [60, 43, 47],
    ],
    springGlow,
    2.4,
    'translucent_water'
  );

  for (let z = 104; z <= 126; z += 1) {
    for (let x = 40; x <= 68; x += 1) {
      const d = Math.hypot((x - 54) / 14, (z - 115) / 11);
      if (d <= 1.0) {
        g.box(x, 18, z, x, 33, z, d > 0.82 ? bedrock : travertineMid);
      }
    }
  }
  g.box(45, 34, 110, 54, 36, 120, linenTowel);
  g.box(45, 36, 112, 54, 36, 113, towelStripe);
  g.box(45, 36, 118, 54, 36, 118, towelStripe);

  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.2) {
        setCell(g, 60 + dx, 34, 113 + dz, ladleWood);
        if (d >= 2.8) {
          g.box(60 + dx, 35, 113 + dz, 60 + dx, 37, 113 + dz, ladleWood);
        } else {
          setCell(g, 60 + dx, 35, 113 + dz, jadeThermal, 'translucent_water');
        }
      }
    }
  }
  strand(g, [[60, 36, 117], [63, 38, 125]], ladleWood, 1.1);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 11. c8_lnd_reed_stranded_shoal (芦苇搁浅滩)
 * Crescent estuary silt-and-cobble shoal encircled by shallow marsh channels, dense swaying
 * golden-autumn reed stands with feathery seed plumes, a half-sunken planked fishing skiff
 * with broken hull ribs, a breached willow fish basket, and glinting antique copper coins.
 */
function buildReedStrandedShoal(id, ctx) {
  const vs = 0.036;
  const g = grid(188, 104, 172, vs);

  const riverSilt = qPaint('plaster', 0x5c4a38, 4, 2, 4);
  const wetMud = qPaint('plaster', 0x47392b, 3, 2, 3);
  const shoalCobble = qPaint('tile', 0x7d8278, 3, 2, 3);
  const marshTurf = qPaint('thatch', 0x56753f, 3, 2, 3);
  const estuaryWater = qPaint('glaze', 0x347c91, 4, 2, 4);
  const reedStalk = paint('thatch', 0x8f8a45);
  const reedGold = paint('thatch', 0xc9a959);
  const reedPlume = paint('silk', 0xe6d6ad);
  const skiffPlank = paint('timber', 0x6b4d34);
  const skiffRib = paint('timber', 0x45301f);
  const brokenCreel = paint('thatch', 0x8c683a);
  const copperCoin = paint('metal', 0xd69e42);

  for (let z = 8; z <= 164; z += 1) {
    for (let x = 8; x <= 180; x += 1) {
      const nx = (x - 94) / 85;
      const nz = (z - 86) / 77;
      if (nx * nx + nz * nz > 1.02) continue;

      const shoalDist = Math.hypot((x - 94 - 14 * Math.sin(z * 0.035)) / 56, (z - 86) / 48);
      let mudH = 8;
      if (shoalDist < 1.05) {
        mudH = 11 + Math.round(13 * Math.pow(Math.max(0, 1.05 - shoalDist), 0.78));
      }
      g.box(x, 0, z, x, Math.max(4, mudH - 3), z, riverSilt);
      if (mudH <= 13) {
        g.box(x, Math.max(4, mudH - 2), z, x, mudH, z, wetMud);
        if (mudH < 13) {
          g.box(x, mudH + 1, z, x, 13, z, estuaryWater, 'translucent_water');
        }
      } else {
        const topSurf =
          mudH > 19
            ? marshTurf
            : (x * 3 + z * 5) % 7 < 3
              ? shoalCobble
              : riverSilt;
        g.box(x, mudH - 2, z, x, mudH, z, topSurf);
      }
    }
  }

  const skiffLen = 68;
  for (let s = 0; s <= skiffLen; s += 1) {
    const u = s / skiffLen;
    const bx = 66 + u * 68;
    const bz = 96 - u * 24;
    const by = 14 + u * 6 + Math.pow(Math.abs(u - 0.45) * 1.4, 2) * 5;
    const halfW = Math.max(1.5, 13.5 * Math.sin(Math.PI * Math.pow(u, 0.78)));
    const depth = 10;
    const roll = -0.26;
    const perpX = 24 / skiffLen;
    const perpZ = 68 / skiffLen;

    const isFrame = s % 7 === 0;
    const bottomRotted = u > 0.34 && u < 0.56;

    for (let b = -Math.ceil(halfW); b <= Math.ceil(halfW); b += 1) {
      const latFrac = Math.abs(b) / Math.max(1, halfW);
      const hullRise = Math.pow(latFrac, 1.75) * depth;
      if (bottomRotted && latFrac < 0.52 && !isFrame) continue;

      const rLat = b * Math.cos(roll) - hullRise * Math.sin(roll);
      const rY = b * Math.sin(roll) + hullRise * Math.cos(roll);
      const wx = Math.round(bx + perpX * rLat);
      const wy = Math.round(by + rY);
      const wz = Math.round(bz + perpZ * rLat);

      const col = isFrame || latFrac > 0.9 ? skiffRib : skiffPlank;
      g.box(wx, Math.min(wy, wy - 1), wz, wx, wy + (latFrac > 0.88 ? 2 : 0), wz, col);
    }

    if (Math.abs(u - 0.30) < 0.02 || Math.abs(u - 0.70) < 0.02) {
      for (let b = -Math.floor(halfW * 0.88); b <= Math.floor(halfW * 0.88); b += 1) {
        const rLat = b * Math.cos(roll) - (depth * 0.72) * Math.sin(roll);
        const rY = b * Math.sin(roll) + (depth * 0.72) * Math.cos(roll);
        g.ellipsoid(
          Math.round(bx + perpX * rLat),
          Math.round(by + rY),
          Math.round(bz + perpZ * rLat),
          1.2,
          1.1,
          1.2,
          skiffPlank
        );
      }
    }
  }

  columnY(g, 140, 14, 42, 68, 2.0, 2.0, skiffRib);
  strand(g, [[112, 23, 94], [134, 19, 108]], skiffPlank, 1.3);
  g.box(131, 18, 106, 138, 20, 111, skiffPlank);

  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const r = 6.8 * Math.sin(Math.PI * (0.18 + t * 0.72));
    for (let a = 0; a < 18; a += 1) {
      if (t > 0.35 && t < 0.78 && a >= 2 && a <= 6) continue;
      const ang = (a / 18) * Math.PI * 2;
      const wx = Math.round(82 + s * 0.85 + Math.cos(ang) * 0.3);
      const wy = Math.round(23 + Math.sin(ang) * r);
      const wz = Math.round(112 + Math.cos(ang) * r);
      if (wy >= 18) setCell(g, wx, wy, wz, (s + a) % 2 === 0 ? brokenCreel : reedGold);
    }
  }

  for (const [cx, cz] of [
    [96, 104],
    [102, 108],
    [107, 103],
    [92, 109],
    [111, 106],
  ]) {
    g.box(cx, 21, cz, cx + 1, 22, cz + 1, copperCoin, 'emissive_coin');
  }

  const reedClusters = [
    [48, 72, 68],
    [54, 88, 74],
    [44, 102, 62],
    [62, 56, 70],
    [76, 48, 76],
    [94, 46, 72],
    [118, 48, 66],
    [136, 98, 74],
    [126, 114, 70],
    [144, 84, 64],
    [66, 120, 62],
  ];
  for (let ci = 0; ci < reedClusters.length; ci += 1) {
    const [rcx, rcz, maxH] = reedClusters[ci];
    const stalks = [
      [0, 0, maxH],
      [-4, 3, maxH - 8],
      [4, -3, maxH - 5],
      [3, 4, maxH - 11],
      [-3, -4, maxH - 7],
    ];
    for (let si = 0; si < stalks.length; si += 1) {
      const [ox, oz, sh] = stalks[si];
      const sx = rcx + ox;
      const sz = rcz + oz;
      const swayX = 5 + ((ci + si) % 4) * 2;
      const swayZ = 2 - (si % 3) * 2;
      strand(
        g,
        [
          [sx, 13, sz],
          [sx + Math.round(swayX * 0.4), 13 + Math.round(sh * 0.52), sz + Math.round(swayZ * 0.4)],
          [sx + swayX, 13 + sh, sz + swayZ],
        ],
        si % 2 === 0 ? reedGold : reedStalk,
        0.9
      );
      strand(
        g,
        [
          [sx + Math.round(swayX * 0.35), 13 + Math.round(sh * 0.45), sz],
          [sx + swayX + 5, 13 + Math.round(sh * 0.56), sz + 4],
        ],
        marshTurf,
        0
      );
      g.ellipsoid(
        sx + swayX + 1,
        13 + sh + 2,
        sz + swayZ,
        1.8,
        5.5,
        1.8,
        reedPlume
      );
    }
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 12. c8_lnd_twin_falls_echo_pool (双瀑回音潭)
 * Stepped dark bluestone-basalt gorge escarpment split by a moss-capped central rock spire
 * so twin white-water cascades plunge side-by-side into a deep jade echo plunge pool,
 * hiding a dry sheltered rock alcove recessed behind the falling water curtains.
 */
function buildTwinFallsEchoPool(id, ctx) {
  const vs = 0.038;
  const g = grid(184, 152, 172, vs);

  const gorgeDark = qPaint('ashlar', 0x3e4644, 4, 2, 4);
  const gorgeSlate = qPaint('ashlar', 0x596360, 3, 2, 3);
  const gorgeLight = qPaint('ashlar', 0x77827e, 3, 2, 3);
  const cliffMoss = qPaint('thatch', 0x3d6b35, 2, 2, 2);
  const fernGreen = paint('thatch', 0x5e944b);
  const plungeWater = qPaint('glaze', 0x267582, 4, 2, 4);
  const cascadeCyan = qPaint('glaze', 0x6ac7d6, 2, 2, 2);
  const cascadeFoam = qPaint('plaster', 0xe3f4f7, 2, 2, 2);
  const alcoveStone = qPaint('plaster', 0x6e6558, 2, 2, 2);

  for (let z = 10; z <= 164; z += 1) {
    for (let x = 8; x <= 176; x += 1) {
      const nx = (x - 92) / 83;
      const nz = (z - 87) / 76;
      if (nx * nx + nz * nz > 1.03) continue;

      const poolR = Math.hypot((x - 92) / 56, (z - 106) / 42);
      if (poolR < 0.88 && z > 58) {
        g.box(x, 0, z, x, 7, z, gorgeDark);
        g.box(x, 8, z, x, 18, z, plungeWater, 'translucent_water');
      } else {
        const bankH = 19 + Math.round(7 * Math.min(1.2, Math.max(0, poolR - 0.85)) + 2 * Math.sin(x * 0.08 + z * 0.07));
        g.box(x, 0, z, x, bankH - 3, z, gorgeDark);
        g.box(x, bankH - 2, z, x, bankH, z, bankH > 22 ? cliffMoss : gorgeSlate);
      }
    }
  }

  for (let y = 14; y <= 146; y += 1) {
    const bench = Math.floor(y / 22);
    const stepBack = bench * 5;
    const halfW = 78 - Math.round(Math.max(0, y - 96) * 0.42);
    for (let x = 92 - halfW; x <= 92 + halfW; x += 1) {
      const inLeftChute = x >= 54 && x <= 76;
      const inRightChute = x >= 108 && x <= 130;
      if ((inLeftChute || inRightChute) && y > 128) continue;

      let frontZ = 76 - stepBack + Math.round(4 * Math.sin(x * 0.07 + bench));
      if (x >= 77 && x <= 107) {
        const buttress = Math.round(12 * (1 - Math.pow((x - 92) / 16, 2)));
        frontZ += buttress;
      }
      const backZ = 14 + Math.round(3 * Math.cos(x * 0.06 + y * 0.04));
      if (frontZ <= backZ) continue;

      const col =
        y >= 142 || (y % 22 === 21 && !inLeftChute && !inRightChute)
          ? cliffMoss
          : bench % 2 === 0
            ? gorgeSlate
            : gorgeLight;
      g.box(x, y, backZ, x, y, frontZ, col);
    }
  }

  g.clearBox(60, 22, 44, 82, 48, 66);
  g.clearBox(102, 22, 44, 124, 48, 66);
  g.box(58, 19, 42, 126, 21, 62, alcoveStone);

  g.box(52, 129, 20, 132, 132, 50, cascadeCyan, 'translucent_water');

  for (const chuteCenter of [65, 119]) {
    for (let y = 18; y <= 131; y += 1) {
      const dropFrac = (131 - y) / 113;
      const wzCenter = 51 + Math.round(25 * Math.pow(dropFrac, 0.68));
      const bounce = Math.abs(y - 74) < 5 ? 3 : 0;
      const halfSpanX = 10 + Math.round(2.5 * dropFrac);
      for (let dx = -halfSpanX; dx <= halfSpanX; dx += 1) {
        const edge = Math.abs(dx) / halfSpanX;
        const thickZ = edge > 0.75 ? 2 : 3;
        const wz = wzCenter + bounce - Math.round(edge * 2);
        const isFoam =
          y < 30 ||
          Math.abs(y - 74) < 5 ||
          y > 125 ||
          ((dx + Math.floor(y / 3)) % 3 === 0);
        g.box(
          chuteCenter + dx,
          y,
          wz - 1,
          chuteCenter + dx,
          y,
          wz + thickZ - 1,
          isFoam ? cascadeFoam : cascadeCyan,
          isFoam ? 1 : 'translucent_water'
        );
      }
    }

    for (let dz = -14; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx / 16, dz / 14);
        if (d <= 0.55) {
          g.box(chuteCenter + dx, 18, 76 + dz, chuteCenter + dx, 21, 76 + dz, cascadeFoam);
        } else if (Math.abs(d - 0.85) < 0.12) {
          setCell(g, chuteCenter + dx, 19, 76 + dz, cascadeFoam);
        }
      }
    }
  }

  for (const [fx, fy, fz] of [
    [36, 26, 94],
    [44, 52, 76],
    [92, 88, 76],
    [142, 48, 74],
    [148, 25, 102],
  ]) {
    stampGrassTuft(g, fx, fy, fz, 10, cliffMoss, fernGreen);
  }
  for (const [bx, bz, rx, ry, rz] of [
    [46, 134, 12, 7, 10],
    [136, 132, 13, 8, 11],
    [92, 146, 9, 4, 7],
  ]) {
    g.ellipsoid(bx, 22, bz, rx, ry, rz, gorgeSlate);
    g.ellipsoid(bx, 27, bz, rx * 0.6, 2.5, rz * 0.6, cliffMoss);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 13. c8_lnd_saltcrust_dry_pan (盐晶干涸洼)
 * Sun-baked arid basin with polygonal desiccation-cracked snow-white salt crust, raised crystalline
 * salt ridges, pale brine pools, wind-eroded clay & tamarisk root hummocks, plus salt-harvester
 * relics: woven straw mat, wooden salt scraper, and terracotta jars heaped with rock salt.
 */
function buildSaltcrustDryPan(id, ctx) {
  const vs = 0.036;
  const g = grid(188, 92, 178, vs);

  const aridClay = qPaint('plaster', 0x7a6248, 4, 2, 4);
  const sunLoam = qPaint('plaster', 0x9c8062, 4, 2, 4);
  const steppeScrub = qPaint('thatch', 0x7b874e, 2, 2, 2);
  const saltPure = qPaint('plaster', 0xedeae0, 3, 2, 3);
  const saltBuff = qPaint('plaster', 0xd6cfc0, 3, 2, 3);
  const crackMud = paint('plaster', 0x6e5a45);
  const brinePool = qPaint('glaze', 0x74b5bf, 3, 2, 3);
  const tamariskWood = paint('timber', 0x6b4530);
  const strawMat = paint('thatch', 0xcfb26b);
  const terracotta = paint('tile', 0xb56539);
  const terracottaDark = paint('tile', 0x8a4826);

  const cellSeeds = [];
  for (let gy = 0; gy < 6; gy += 1) {
    for (let gx = 0; gx < 6; gx += 1) {
      const jx = 24 + gx * 28 + Math.round(9 * Math.sin(gx * 2.3 + gy * 1.7));
      const jz = 22 + gy * 26 + Math.round(9 * Math.cos(gx * 1.9 - gy * 2.5));
      cellSeeds.push([jx, jz]);
    }
  }

  for (let z = 8; z <= 170; z += 1) {
    for (let x = 8; x <= 180; x += 1) {
      const nx = (x - 94) / 85;
      const nz = (z - 89) / 80;
      const lobe = 1 + 0.06 * Math.sin(Math.atan2(nz, nx) * 4 + 1.1);
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.02) continue;

      if (r < 0.72) {
        let d1 = 1e9;
        let d2 = 1e9;
        for (let i = 0; i < cellSeeds.length; i += 1) {
          const d = Math.hypot(x - cellSeeds[i][0], z - cellSeeds[i][1]);
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) {
            d2 = d;
          }
        }
        const edgeGap = d2 - d1;
        const inBrine = Math.hypot((x - 76) / 22, (z - 82) / 16) < 1.0;

        g.box(x, 0, z, x, 9, z, aridClay);
        if (inBrine) {
          g.box(x, 10, z, x, 12, z, saltBuff);
          g.box(x, 13, z, x, 14, z, brinePool, 'translucent_water');
        } else if (edgeGap < 1.4) {
          const isThrustRidge = ((x + z) % 5) !== 0;
          g.box(x, 10, z, x, isThrustRidge ? 16 : 13, z, isThrustRidge ? saltPure : crackMud);
        } else {
          g.box(x, 10, z, x, 14, z, d1 < 8 ? saltBuff : saltPure);
        }
      } else {
        const bankRise = Math.round(22 * Math.pow((r - 0.72) / 0.30, 0.85) + 2.5 * Math.sin(x * 0.08 - z * 0.07));
        const topY = 14 + bankRise;
        g.box(x, 0, z, x, topY - 3, z, aridClay);
        g.box(x, topY - 2, z, x, topY, z, r < 0.79 ? saltBuff : sunLoam);
      }
    }
  }

  for (const [hx, hz, rx, ry, rz] of [
    [42, 48, 16, 18, 14],
    [146, 54, 18, 22, 15],
    [36, 118, 15, 16, 14],
  ]) {
    g.ellipsoid(hx, 26, hz, rx, ry, rz, aridClay);
    for (let y = 22; y <= 26 + ry; y += 5) {
      columnY(g, hx, y, y + 1, hz, rx * 0.92, rz * 0.92, sunLoam);
    }
    g.sculptTaperedSpine([
      { x: hx, y: 24 + ry * 0.6, z: hz, r: 3.5 },
      { x: hx + 5, y: 34 + ry * 0.8, z: hz + 3, r: 2.2 },
      { x: hx + 11, y: 42 + ry * 0.8, z: hz + 6, r: 1.2 },
    ], { colorFn: tamariskWood, stepsPerSeg: 10 });
    g.sculptTaperedSpine([
      { x: hx + 1, y: 28 + ry * 0.6, z: hz, r: 2.8 },
      { x: hx - 7, y: 38 + ry * 0.75, z: hz - 4, r: 1.5 },
    ], { colorFn: tamariskWood, stepsPerSeg: 10 });
    g.ellipsoid(hx + 4, 38 + ry * 0.75, hz + 2, 7, 4, 6, steppeScrub);
  }

  sculptPlinthMound(g, {
    cx: 112,
    cz: 94,
    rx: 13,
    rz: 11,
    baseH: 14,
    slopeH: 11,
    bedrockPaint: saltBuff,
    soilPaint: saltPure,
    topPaint: saltPure,
    seed: 7.7,
  });

  for (let z = 110; z <= 128; z += 1) {
    for (let x = 118; x <= 142; x += 1) {
      if ((x > 139 && (z % 3 === 0)) || (z > 125 && (x % 4 === 0))) continue;
      const baseH = g.isSolid(x, 17, z) ? 18 : g.isSolid(x, 15, z) ? 16 : 15;
      g.box(x, baseH - 1, z, x, baseH, z, strawMat);
    }
  }

  g.box(104, 15, 105, 118, 19, 107, tamariskWood);
  strand(g, [[111, 17, 106], [129, 26, 122]], tamariskWood, 1.3);

  for (const [jx, jz, scale] of [
    [136, 116, 1.0],
    [148, 108, 0.85],
  ]) {
    const y0 = 16;
    lathe(
      g,
      jx,
      jz,
      [
        [y0, 4.5 * scale],
        [y0 + 6, 7.2 * scale],
        [y0 + 13, 6.8 * scale],
        [y0 + 17, 4.8 * scale],
        [y0 + 19, 5.6 * scale],
      ],
      (x, y, z) => (y >= y0 + 17 ? terracottaDark(x, y, z) : terracotta(x, y, z))
    );
    g.ellipsoid(jx, y0 + 20, jz, 4.6 * scale, 3.2 * scale, 4.6 * scale, saltPure);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 14. c8_lnd_ruined_tower_headland (残塔海角崖)
 * Craggy granite sea headland jutting into crashing teal ocean swells & kelp-covered wave-cut steps,
 * crowned by a half-collapsed coursed-granite watchtower & old lighthouse whose breached wall
 * reveals an interior spiral stone staircase, rusted iron signal brazier, and sea-chart strongbox.
 */
function buildRuinedTowerHeadland(id, ctx) {
  const vs = 0.040;
  const g = grid(186, 156, 176, vs);

  const seaGraniteDark = qPaint('ashlar', 0x3a434a, 4, 2, 4);
  const seaGraniteMid = qPaint('ashlar', 0x57646e, 3, 2, 3);
  const graniteAshlar = qPaint('ashlar', 0x7c8a94, 2, 2, 2);
  const graniteTrim = paint('ashlar', 0xa2b0b8);
  const headlandTurf = qPaint('thatch', 0x48735f, 3, 2, 3);
  const seaKelp = paint('thatch', 0x2c5749);
  const stormSea = qPaint('glaze', 0x236880, 4, 2, 4);
  const breakerFoam = qPaint('plaster', 0xdcf0f5, 2, 1, 2);
  const rustedIron = paint('metal', 0x6e4736);
  const ironBand = paint('metal', 0x454d54);
  const weatheredOak = paint('timber', 0x5e442f);

  for (let z = 8; z <= 168; z += 1) {
    for (let x = 8; x <= 178; x += 1) {
      const nx = (x - 93) / 84;
      const nz = (z - 88) / 79;
      if (nx * nx + nz * nz > 1.03) continue;

      const hd = Math.hypot((x - 78) / 62, (z - 74) / 56);
      const cragJut = 0.12 * Math.sin(Math.atan2(z - 74, x - 78) * 5 + 0.4);
      const eff = hd - cragJut;

      if (eff > 0.96) {
        const reefFloor = 6 + Math.round(3 * Math.sin(x * 0.09 + z * 0.08));
        g.box(x, 0, z, x, reefFloor, z, seaGraniteDark);
        const isBreaker = eff < 1.08 && ((x * 2 + z * 3) % 5 < 2);
        g.box(
          x,
          reefFloor + 1,
          z,
          x,
          14,
          z,
          isBreaker ? breakerFoam : stormSea,
          isBreaker ? 1 : 'translucent_water'
        );
      } else {
        let cliffH;
        if (eff < 0.56) {
          cliffH = 54 + Math.round(2 * Math.sin(x * 0.08) * Math.cos(z * 0.08));
        } else {
          const dropT = (eff - 0.56) / 0.40;
          const rawH = 54 * (1 - Math.pow(dropT, 0.78));
          cliffH = Math.max(11, Math.round(rawH / 7) * 7 + Math.round(2 * Math.sin(x * 0.12 + z * 0.1)));
        }
        g.box(x, 0, z, x, Math.min(cliffH, 20), z, seaGraniteDark);
        if (cliffH > 20) {
          g.box(x, 21, z, x, cliffH - 2, z, seaGraniteMid);
        }
        const capCol =
          cliffH <= 18
            ? seaKelp
            : cliffH >= 50
              ? headlandTurf
              : seaGraniteMid;
        g.box(x, Math.max(1, cliffH - 1), z, x, cliffH, z, capCol);
      }
    }
  }

  for (let s = 0; s < 8; s += 1) {
    const sx = 28 + s * 4;
    const sy = 32 + s * 3;
    g.box(sx, 14, 70, sx + 4, sy, 86, graniteAshlar);
  }

  const tx = 78;
  const tz = 72;
  const baseY = 52;
  const towerH = 96;
  for (let y = baseY; y <= baseY + 12; y += 1) {
    const r = 31 - (y - baseY) * 0.3;
    columnY(g, tx, y, y, tz, r, r, y === baseY + 12 ? graniteTrim : graniteAshlar);
  }
  for (let dy = 12; dy <= towerH; dy += 1) {
    const y = baseY + dy;
    const outerR = 26.5 - (dy / towerH) * 4.2 + (dy > 82 ? 1.8 : 0);
    const innerR = 16.0;
    for (let dz = -29; dz <= 29; dz += 1) {
      for (let dx = -29; dx <= 29; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;
        const ang = Math.atan2(dz, dx);
        const angDist = Math.abs(Math.atan2(Math.sin(ang - 0.65), Math.cos(ang - 0.65)));
        const breachWidth = Math.max(0, ((dy - 14) / 76) * 1.45 + 0.08 * Math.sin(dy * 0.25));
        if (angDist < breachWidth) continue;
        if (Math.abs(ang - Math.PI) < 0.11 && dy >= 36 && dy <= 54) continue;
        if (dy > 88 && Math.sin(ang * 5) < 0) continue;

        const col =
          dy === 83 || dy === 84 || dy >= 93
            ? graniteTrim
            : (Math.floor(dy / 5) + Math.floor((ang + Math.PI) * 4)) % 5 === 0
              ? seaGraniteMid
              : graniteAshlar;
        setCell(g, tx + dx, y, tz + dz, col);
      }
    }
  }

  columnY(g, tx, baseY + 11, baseY + 13, tz, 16.5, 16.5, seaGraniteMid);
  columnY(g, tx, baseY + 13, baseY + 62, tz, 4.2, 4.2, graniteTrim);
  for (let step = 0; step < 26; step += 1) {
    const stepY = baseY + 15 + step * 2.5;
    const a0 = -0.8 + step * 0.21;
    for (let rad = 4; rad <= 16.5; rad += 0.8) {
      for (let da = -0.11; da <= 0.11; da += 0.05) {
        const sx = Math.round(tx + Math.cos(a0 + da) * rad);
        const sz = Math.round(tz + Math.sin(a0 + da) * rad);
        g.box(sx, Math.round(stepY) - 1, sz, sx, Math.round(stepY), sz, graniteTrim);
      }
    }
  }

  const bx = tx - 14;
  const bz = tz - 13;
  const by = baseY + 86;
  columnY(g, bx, by, by + 3, bz, 5.5, 5.5, ironBand);
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    strand(
      g,
      [
        [Math.round(bx + Math.cos(a) * 4.5), by + 3, Math.round(bz + Math.sin(a) * 4.5)],
        [Math.round(bx + Math.cos(a) * 5.8), by + 11, Math.round(bz + Math.sin(a) * 5.8)],
      ],
      rustedIron,
      0.9
    );
  }

  g.box(tx + 2, baseY + 14, tz + 3, tx + 11, baseY + 20, tz + 10, weatheredOak);
  g.box(tx + 3, baseY + 14, tz + 2, tx + 4, baseY + 21, tz + 11, rustedIron);
  g.box(tx + 9, baseY + 14, tz + 2, tx + 10, baseY + 21, tz + 11, rustedIron);

  for (const [rx, ry, rz, s] of [
    [104, 54, 88, 6],
    [114, 47, 96, 5],
    [98, 54, 100, 5],
  ]) {
    g.box(rx - s, ry, rz - s, rx + s, ry + s + 2, rz + s, graniteAshlar);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 15. c8_lnd_rotted_dam_waterwheel (朽坝旧水车)
 * Mountain creek timber-crib & fieldstone weir dam holding back an upper emerald millpond,
 * a mossy elevated wooden flume leaking thin water threads onto a large weathered square-paddle
 * timber waterwheel, and a flat creekside stone angler's platform with fish-roasting hearth.
 */
function buildRottedDamWaterwheel(id, ctx) {
  const vs = 0.038;
  const g = grid(188, 138, 170, vs);

  const creekRock = qPaint('ashlar', 0x4a524e, 4, 2, 4);
  const stoneMasonry = qPaint('ashlar', 0x737d78, 2, 2, 2);
  const stoneTrim = paint('ashlar', 0x959e98);
  const bankLoam = qPaint('plaster', 0x614b37, 4, 2, 4);
  const forestTurf = qPaint('thatch', 0x47753c, 3, 2, 3);
  const wheelMoss = paint('thatch', 0x3b6e35);
  const millTimber = paint('timber', 0x694b33);
  const rottedOak = paint('timber', 0x45301f);
  const ironHub = paint('metal', 0x4d545c);
  const pondWater = qPaint('glaze', 0x36899e, 4, 2, 4);
  const spillFoam = qPaint('plaster', 0xdcf0f5, 2, 1, 2);
  const glowingCoal = paint('glaze', 0xe86b25);

  for (let z = 8; z <= 162; z += 1) {
    for (let x = 8; x <= 180; x += 1) {
      const nx = (x - 94) / 85;
      const nz = (z - 85) / 76;
      if (nx * nx + nz * nz > 1.03) continue;

      const bankDist = Math.abs(z - 84);
      const isUpper = x < 84;

      if (bankDist > 42) {
        const sideRise = Math.round(((bankDist - 42) / 34) * 28);
        const baseBank = isUpper ? 44 : 20;
        const h = baseBank + sideRise;
        g.box(x, 0, z, x, h - 4, z, creekRock);
        g.box(x, h - 3, z, x, h - 2, z, bankLoam);
        g.box(x, h - 1, z, x, h, z, forestTurf);
      } else if (x < 78) {
        g.box(x, 0, z, x, 26, z, creekRock);
        g.box(x, 27, z, x, 42, z, pondWater, 'translucent_water');
      } else if (x >= 78 && x <= 94) {
        const cribTimber = ((x - 78) % 6 < 2 || z % 12 < 2);
        g.box(x, 0, z, x, 39, z, cribTimber ? rottedOak : stoneMasonry);
        if (z >= 64 && z <= 100) {
          g.box(x, 40, z, x, 42, z, spillFoam);
        } else {
          g.box(x, 40, z, x, 47, z, rottedOak);
          g.box(x, 48, z, x, 49, z, wheelMoss);
        }
      } else {
        g.box(x, 0, z, x, 9, z, creekRock);
        const isSplash = x < 108 && z >= 60 && z <= 104 && (x + z) % 3 === 0;
        g.box(
          x,
          10,
          z,
          x,
          15,
          z,
          isSplash ? spillFoam : pondWater,
          isSplash ? 1 : 'translucent_water'
        );
      }
    }
  }

  for (let x = 94; x <= 104; x += 1) {
    const t = (x - 94) / 10;
    const topY = Math.round(42 - t * 26);
    for (let z = 64; z <= 100; z += 1) {
      g.box(x, 10, z, x, Math.max(11, topY - 3), z, creekRock);
      g.box(
        x,
        Math.max(12, topY - 2),
        z,
        x,
        topY,
        z,
        (x + z) % 2 === 0 ? spillFoam : pondWater,
        (x + z) % 2 === 0 ? 1 : 'translucent_water'
      );
    }
  }

  g.box(96, 12, 26, 146, 56, 36, stoneMasonry);
  g.box(96, 57, 26, 146, 58, 36, stoneTrim);
  g.box(102, 12, 54, 140, 48, 61, stoneMasonry);

  for (const tx of [68, 90, 108]) {
    columnY(g, tx, 38, 96, 39, 2.2, 2.2, rottedOak);
    columnY(g, tx, 38, 96, 49, 2.2, 2.2, rottedOak);
    strand(g, [[tx, 64, 39], [tx, 88, 49]], millTimber, 1.3);
  }
  for (let x = 56; x <= 122; x += 1) {
    const drop = Math.round(((x - 56) / 66) * 4);
    const fy = 98 - drop;
    g.box(x, fy, 39, x, fy + 1, 49, millTimber);
    if (!(x >= 98 && x <= 101)) {
      g.box(x, fy + 2, 39, x, fy + 7, 40, (x % 9 === 0) ? wheelMoss : millTimber);
    }
    g.box(x, fy + 2, 48, x, fy + 7, 49, rottedOak);
    g.box(x, fy + 2, 41, x, fy + 5, 47, pondWater, 'translucent_water');
  }
  strand(g, [[100, 95, 39], [100, 56, 38]], spillFoam, 1.1);
  strand(g, [[122, 95, 44], [128, 86, 44], [134, 68, 44]], spillFoam, 2.0);

  const wx0 = 121;
  const wy0 = 56;
  for (let z = 30; z <= 59; z += 1) {
    g.ellipsoid(wx0, wy0, z, 3.8, 3.8, 1.2, z <= 36 || z >= 54 ? ironHub : rottedOak);
  }

  const wheelR = 35;
  const innerRimR = 28;
  for (const sideZ of [39, 50]) {
    for (let sp = 0; sp < 8; sp += 1) {
      const ang = (sp / 8) * Math.PI * 2 + 0.18;
      strand(
        g,
        [
          [wx0, wy0, sideZ],
          [Math.round(wx0 + Math.cos(ang) * wheelR), Math.round(wy0 + Math.sin(ang) * wheelR), sideZ],
        ],
        sp % 2 === 0 ? millTimber : rottedOak,
        1.5
      );
    }
    for (let s = 0; s < 140; s += 1) {
      const ang = (s / 140) * Math.PI * 2;
      if (s >= 56 && s <= 60 && sideZ === 50) continue;
      for (const r of [innerRimR, wheelR]) {
        const px = Math.round(wx0 + Math.cos(ang) * r);
        const py = Math.round(wy0 + Math.sin(ang) * r);
        const mossy = py < wy0 - 6 || (s % 11 < 3);
        g.ellipsoid(px, py, sideZ, 1.4, 1.4, 1.1, mossy ? wheelMoss : millTimber);
      }
    }
  }

  for (let p = 0; p < 16; p += 1) {
    if (p === 6 || p === 11) continue;
    const ang = (p / 16) * Math.PI * 2 + 0.09;
    const xIn = Math.round(wx0 + Math.cos(ang) * (innerRimR + 1));
    const yIn = Math.round(wy0 + Math.sin(ang) * (innerRimR + 1));
    const xOut = Math.round(wx0 + Math.cos(ang) * (wheelR + 1));
    const yOut = Math.round(wy0 + Math.sin(ang) * (wheelR + 1));
    for (let z = 39; z <= 50; z += 1) {
      strand(
        g,
        [
          [xIn, yIn, z],
          [xOut, yOut, z],
        ],
        (p + z) % 5 === 0 ? wheelMoss : millTimber,
        0.9
      );
    }
  }

  for (let z = 108; z <= 138; z += 1) {
    for (let x = 122; x <= 162; x += 1) {
      if (Math.hypot((x - 142) / 20, (z - 123) / 15) <= 1.0) {
        g.box(x, 14, z, x, 22, z, stoneMasonry);
        setCell(g, x, 23, z, stoneTrim);
      }
    }
  }
  g.ellipsoid(144, 24, 124, 5.5, 1.8, 5.5, creekRock);
  g.ellipsoid(144, 25, 124, 3.5, 1.5, 3.5, glowingCoal, 'emissive_ember');
  strand(g, [[140, 24, 121], [145, 31, 124]], millTimber, 0.8);
  strand(
    g,
    [
      [134, 24, 114],
      [129, 36, 98],
      [124, 46, 84],
    ],
    paint('thatch', 0xa8924c),
    0.9
  );

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 16. c8_lnd_abandoned_quarry_pit (采石废弃坑)
 * Stepped white-granite & limestone quarry amphitheater with 4 excavated rock benches,
 * vertical wedge-chisel drill scars, half-split dressed stone blocks, a clear rainwater sump pool
 * at the pit bottom, and a weathered A-frame timber derrick crane with pulley, iron crowbar & canteen.
 */
function buildAbandonedQuarryPit(id, ctx) {
  const vs = 0.038;
  const g = grid(192, 136, 180, vs);

  const deepLimestone = qPaint('ashlar', 0x61656e, 4, 2, 4);
  const quarryWhite = qPaint('ashlar', 0xb8b5aa, 3, 2, 3);
  const quarryCream = qPaint('plaster', 0xd6d1c4, 3, 2, 3);
  const chiselShadow = paint('ashlar', 0x525459);
  const hillLoam = qPaint('plaster', 0x6b5642, 4, 2, 4);
  const hillTurf = qPaint('thatch', 0x547842, 3, 2, 3);
  const sumpWater = qPaint('glaze', 0x388e9c, 4, 2, 4);
  const derrickOak = paint('timber', 0x694a31);
  const darkTimber = paint('timber', 0x452f1e);
  const hempCable = paint('thatch', 0xc9b07d);
  const ironTool = paint('metal', 0x4f5863);
  const leatherFlask = paint('silk', 0x8c5332);

  const sumpX = 108;
  const sumpZ = 100;
  for (let z = 8; z <= 172; z += 1) {
    for (let x = 8; x <= 184; x += 1) {
      const nx = (x - 96) / 87;
      const nz = (z - 90) / 81;
      if (nx * nx + nz * nz > 1.03) continue;

      const qx = (x - sumpX) / 68;
      const qz = (z - sumpZ) / 62;
      const boxDist = 0.65 * Math.max(Math.abs(qx), Math.abs(qz)) + 0.35 * Math.hypot(qx, qz);
      const rimBias = (-qx * 0.28 - qz * 0.28);
      const metric = boxDist + rimBias;

      if (boxDist < 0.36) {
        g.box(x, 0, z, x, 8, z, deepLimestone);
        g.box(x, 9, z, x, 16, z, sumpWater, 'translucent_water');
      } else {
        let benchH = 20;
        if (metric > 1.02) benchH = 80 + Math.round(4 * Math.sin(x * 0.06 + z * 0.06));
        else if (metric > 0.80) benchH = 70;
        else if (metric > 0.58) benchH = 52;
        else if (metric > 0.38) benchH = 35;
        else benchH = 20;

        g.box(x, 0, z, x, Math.min(20, benchH - 4), z, deepLimestone);
        if (benchH <= 72) {
          const onScar = (x % 8 === 0 || z % 8 === 0) && benchH >= 35;
          g.box(
            x,
            17,
            z,
            x,
            benchH,
            z,
            onScar ? chiselShadow : benchH === 52 ? quarryCream : quarryWhite
          );
        } else {
          g.box(x, 18, z, x, benchH - 5, z, quarryWhite);
          g.box(x, benchH - 4, z, x, benchH - 2, z, hillLoam);
          g.box(x, benchH - 1, z, x, benchH, z, hillTurf);
        }
      }
    }
  }

  for (const [bx, by, bz, w, h, d] of [
    [66, 35, 96, 16, 11, 12],
    [86, 20, 68, 15, 10, 11],
    [136, 20, 126, 14, 9, 11],
    [54, 52, 74, 17, 11, 13],
  ]) {
    g.box(bx, by + 1, bz, bx + w, by + h, bz + d, quarryCream);
    for (let wx = bx + 3; wx <= bx + w - 3; wx += 4) {
      g.box(wx, by + h, bz + Math.floor(d / 2), wx + 1, by + h, bz + Math.floor(d / 2) + 1, chiselShadow);
    }
  }

  g.box(50, 52, 42, 90, 55, 46, darkTimber);
  g.box(50, 52, 42, 54, 55, 72, darkTimber);
  g.box(68, 52, 42, 73, 56, 68, darkTimber);

  g.sculptTaperedSpine([
    { x: 54, y: 54, z: 45, r: 2.8 },
    { x: 70, y: 114, z: 58, r: 2.2 },
  ], { colorFn: derrickOak, stepsPerSeg: 22 });
  g.sculptTaperedSpine([
    { x: 86, y: 54, z: 45, r: 2.8 },
    { x: 70, y: 114, z: 58, r: 2.2 },
  ], { colorFn: derrickOak, stepsPerSeg: 22 });
  g.sculptTaperedSpine([
    { x: 52, y: 70, z: 26, r: 2.6 },
    { x: 70, y: 114, z: 58, r: 2.1 },
  ], { colorFn: darkTimber, stepsPerSeg: 22 });
  strand(g, [[59, 76, 49], [81, 76, 49]], darkTimber, 1.7);
  for (let x = 60; x <= 80; x += 1) {
    g.ellipsoid(x, 62, 46, 1.2, 3.4, 3.4, x % 3 === 0 ? hempCable : derrickOak);
  }

  g.sculptTaperedSpine([
    { x: 70, y: 56, z: 56, r: 2.8 },
    { x: 88, y: 92, z: 74, r: 2.4 },
    { x: 104, y: 126, z: 92, r: 2.0 },
  ], { colorFn: derrickOak, stepsPerSeg: 20 });

  strand(g, [[70, 114, 58], [104, 126, 92]], hempCable, 1.1);

  g.ellipsoid(104, 121, 92, 3.2, 3.8, 2.2, ironTool);
  strand(g, [[104, 118, 92], [104, 44, 92]], hempCable, 1.1);
  g.box(97, 30, 86, 111, 41, 98, quarryCream);
  g.box(97, 30, 91, 111, 42, 93, hempCable);
  g.box(103, 30, 86, 105, 42, 98, hempCable);
  g.box(96, 16, 85, 102, 30, 96, quarryWhite);

  strand(g, [[76, 53, 64], [86, 65, 68]], ironTool, 1.3);
  g.ellipsoid(61, 56, 62, 4.5, 3.6, 3.2, leatherFlask);
  g.box(60, 59, 61, 62, 61, 63, derrickOak);
  strand(g, [[57, 56, 62], [64, 54, 67]], hempCable, 0.8);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 UPGRADE REGISTRY (Exact 16 Assigned Entries Only)
 * ========================================================================== */

export const PART1_LANDMARK_SPECS = Object.freeze({
  // Group A: 7 Wilderness Micro-Vignette Props & Wayfinders (rule[1]: vs <= 0.008m, longest edge <= 1.20m)
  c8_lnd_battlefield_stele_grove: {
    vs: 0.0076,
    span: [113, 123, 105],
    build: buildBattlefieldSteleGrove,
  },
  c8_lnd_half_buried_bronze_bell: {
    vs: 0.0080,
    span: [80, 76, 79],
    build: buildHalfBuriedBronzeBell,
  },
  c8_lnd_deadtree_crow_roost: {
    vs: 0.0076,
    span: [95, 141, 79],
    build: buildDeadtreeCrowRoost,
  },
  c8_lnd_cliff_wild_beehive: {
    vs: 0.0074,
    span: [101, 132, 93],
    build: buildCliffWildBeehive,
  },
  c8_lnd_snowridge_wayfinder_cairn: {
    vs: 0.0074,
    span: [117, 144, 110],
    build: buildSnowridgeWayfinderCairn,
  },
  c8_lnd_frozen_lake_ice_hole: {
    vs: 0.0076,
    span: [132, 90, 125],
    build: buildFrozenLakeIceHole,
  },
  c8_lnd_alpine_shepherd_fold: {
    vs: 0.0078,
    span: [112, 97, 106],
    build: buildAlpineShepherdFold,
  },

  // Group B: 9 Wilderness & Geomorphological Wonder Landforms (rule[4]: vs <= 0.050m)
  c8_lnd_broken_bridge_ford: {
    vs: 0.038,
    span: [181, 94, 153],
    build: buildBrokenBridgeFord,
  },
  c8_lnd_shipwreck_reef_cove: {
    vs: 0.038,
    span: [175, 111, 159],
    build: buildShipwreckReefCove,
  },
  c8_lnd_moss_hotspring_pool: {
    vs: 0.036,
    span: [166, 83, 160],
    build: buildMossHotspringPool,
  },
  c8_lnd_reed_stranded_shoal: {
    vs: 0.036,
    span: [171, 97, 155],
    build: buildReedStrandedShoal,
  },
  c8_lnd_twin_falls_echo_pool: {
    vs: 0.038,
    span: [169, 147, 155],
    build: buildTwinFallsEchoPool,
  },
  c8_lnd_saltcrust_dry_pan: {
    vs: 0.036,
    span: [173, 61, 163],
    build: buildSaltcrustDryPan,
  },
  c8_lnd_ruined_tower_headland: {
    vs: 0.040,
    span: [171, 150, 161],
    build: buildRuinedTowerHeadland,
  },
  c8_lnd_rotted_dam_waterwheel: {
    vs: 0.038,
    span: [173, 106, 155],
    build: buildRottedDamWaterwheel,
  },
  c8_lnd_abandoned_quarry_pit: {
    vs: 0.038,
    span: [177, 129, 165],
    build: buildAbandonedQuarryPit,
  },
});

export function upgradeLandmarkPart1Entry(entry) {
  const cfg = PART1_LANDMARK_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}

void lerpColorHex;
void shadeColorHex;
