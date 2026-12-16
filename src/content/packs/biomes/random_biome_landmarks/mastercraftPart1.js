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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './fw_02_moss_hotspring_pool.js';
import * as _atFwMod1 from './fw_02_twin_falls_echo_pool.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_03_rotted_dam_waterwheel.js';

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

function calmPaint(kind, baseHex, qx = 6, qy = 4, qz = 6) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function fillCol(g, x, y0, y1, z, color, mat = 1) {
  if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, Math.round(y0));
  const hi = Math.min(g.dimY - 1, Math.round(y1));
  const isFn = typeof color === 'function';
  for (let y = lo; y <= hi; y += 1) {
    g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
      }
    }
  }
}

function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, color, mat = 1) {
  const ax = Math.max(0.55, rx);
  const ay = Math.max(0.55, ry);
  const az = Math.max(0.55, rz);
  const xLo = Math.max(0, Math.floor(cx - ax));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + ax));
  const yLo = Math.max(0, Math.floor(cy - ay));
  const yHi = Math.min(g.dimY - 1, Math.ceil(cy + ay));
  const zLo = Math.max(0, Math.floor(cz - az));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + az));
  const isFn = typeof color === 'function';
  for (let y = yLo; y <= yHi; y += 1) {
    const dy = (y - cy) / ay;
    const dy2 = dy * dy;
    if (dy2 > 1.0) continue;
    for (let z = zLo; z <= zHi; z += 1) {
      const dz = (z - cz) / az;
      const dyz = dy2 + dz * dz;
      if (dyz > 1.0) continue;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / ax;
        if (dyz + dx * dx <= 1.0) {
          g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
        }
      }
    }
  }
}

function fillStrand(g, points, color, r = 0, mat = 1) {
  let [x, y, z] = points[0].map(Math.round);
  const stamp = () => {
    if (r > 0) fillEllipsoid(g, x, y, z, r, r, r, color, mat);
    else setCell(g, x, y, z, color, mat);
  };
  stamp();
  for (const [a, b, c] of points.slice(1)) {
    const X = x;
    const Y = y;
    const Z = z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(a - X), Math.abs(b - Y), Math.abs(c - Z))));
    for (let i = 1; i <= n; i += 1) {
      const t = i / n;
      x = Math.round(X + (a - X) * t);
      stamp();
      y = Math.round(Y + (b - Y) * t);
      stamp();
      z = Math.round(Z + (c - Z) * t);
      stamp();
    }
  }
}

function fillSpine(g, nodes, colorFn, stepsPerSeg = 12, mat = 1) {
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const arx = a.rx ?? a.r ?? 1.5;
    const ary = a.ry ?? a.r ?? 1.5;
    const arz = a.rz ?? a.r ?? 1.5;
    const brx = b.rx ?? b.r ?? 1.5;
    const bry = b.ry ?? b.r ?? 1.5;
    const brz = b.rz ?? b.r ?? 1.5;
    for (let s = 0; s <= stepsPerSeg; s += 1) {
      const t = s / stepsPerSeg;
      fillEllipsoid(
        g,
        a.x + (b.x - a.x) * t,
        a.y + (b.y - a.y) * t,
        a.z + (b.z - a.z) * t,
        arx + (brx - arx) * t,
        ary + (bry - ary) * t,
        arz + (brz - arz) * t,
        colorFn,
        mat
      );
    }
  }
}

function fillLathe(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      fillEllipsoid(g, cx, y, cz, r, 0.65, r, color, mat);
    }
  }
}

function sculptSteppedSpurPlinth(g, opts) {
  const { cx, cz, rx, rz, baseH, stepH, bedrockPaint, soilPaint, topPaint, spurs } = opts;
  const xLo = Math.max(0, Math.floor(cx - rx - 6));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 6));
  const zLo = Math.max(0, Math.floor(cz - rz - 6));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 6));
  for (let z = zLo; z <= zHi; z += 1) {
    for (let x = xLo; x <= xHi; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      const nx = (qx - cx) / rx;
      const nz = (qz - cz) / rz;
      let best = 1 - (nx * nx + nz * nz) / 0.56;
      for (let s = 0; s < spurs.length; s += 1) {
        const [sx, sz, srx, srz] = spurs[s];
        const dx = (qx - sx) / srx;
        const dz = (qz - sz) / srz;
        const val = 1 - (dx * dx + dz * dz);
        if (val > best) best = val;
      }
      if (best <= 0) continue;
      const tier = Math.min(2, Math.floor(best * 3));
      const h = baseH + tier * stepH;
      const rockTop = Math.max(1, Math.floor(h * 0.45));
      fillCol(g, x, 0, rockTop, z, bedrockPaint);
      if (h - 2 >= rockTop + 1) {
        fillCol(g, x, rockTop + 1, h - 2, z, soilPaint);
      }
      fillCol(g, x, Math.max(1, h - 1), h, z, topPaint);
    }
  }
}

function fillBlockSpine(g, nodes, colorFn, stepsPerSeg = 8, mat = 1) {
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const ar = a.rx ?? a.r ?? 2;
    const br = b.rx ?? b.r ?? 2;
    for (let s = 0; s <= stepsPerSeg; s += 1) {
      const t = s / stepsPerSeg;
      const cx = Math.round((a.x + (b.x - a.x) * t) / 2) * 2;
      const cy = Math.round((a.y + (b.y - a.y) * t) / 2) * 2;
      const cz = Math.round((a.z + (b.z - a.z) * t) / 2) * 2;
      const r = Math.max(1, Math.round(ar + (br - ar) * t));
      fillBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, colorFn, mat);
    }
  }
}

function measureOccupiedGridBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[row + x] !== 0) {
          if (x < minVX) minVX = x;
          if (x > maxVX) maxVX = x;
          if (y < minVY) minVY = y;
          if (y > maxVY) maxVY = y;
          if (z < minVZ) minVZ = z;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, maxVX, minVY, maxVY, minVZ, maxVZ };
}

function finalizeSubmergedFlora(id, g, ctx, vs, sinkCells, extra = {}, kineticNodeNames = []) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  const yShift = -(sinkCells * vs);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  h.object3D.getObjectByName = (targetName) =>
    h.object3D.children?.find((ch) => ch.name === targetName) || null;
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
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
  const vs = 0.0080;
  const g = grid(84, 96, 80, vs);

  const redRock = calmPaint('ashlar', 0x6b4735, 8, 6, 8);
  const drySoil = calmPaint('plaster', 0x78563c, 8, 6, 8);
  const scrubGrass = calmPaint('thatch', 0x788043, 8, 4, 8);
  const bleachedBark = calmPaint('timber', 0xc8bfa8, 8, 8, 8);
  const darkHeartwood = calmPaint('timber', 0x6e5a45, 8, 8, 8);
  const nestTwig = calmPaint('thatch', 0x59432e, 6, 4, 6);
  const nestStraw = calmPaint('thatch', 0x8f754d, 6, 4, 6);
  const crowFeather = calmPaint('feather', 0x242830, 4, 4, 4);
  const crowSheen = calmPaint('feather', 0x3b4454, 4, 4, 4);
  const beakGrey = calmPaint('metal', 0x7a808a, 4, 4, 4);
  const silverGlint = calmPaint('metal', 0xdde6f0, 4, 4, 4);
  const crystalShard = calmPaint('glaze', 0x8ad4e6, 4, 4, 4);
  const signPlank = calmPaint('timber', 0x826243, 6, 4, 6);

  sculptSteppedSpurPlinth(g, {
    cx: 42,
    cz: 40,
    rx: 22,
    rz: 20,
    baseH: 4,
    stepH: 2,
    bedrockPaint: redRock,
    soilPaint: drySoil,
    topPaint: scrubGrass,
    spurs: [
      [28, 50, 10, 8],
      [56, 48, 10, 8],
      [28, 30, 10, 8],
      [56, 28, 10, 8],
    ],
  });

  // 4 block-faceted gnarled buttress roots gripping the rock spurs
  for (const pts of [
    [[40, 12, 40], [32, 9, 48], [26, 7, 52]],
    [[44, 12, 40], [52, 9, 48], [58, 7, 50]],
    [[40, 12, 38], [32, 9, 32], [26, 7, 28]],
    [[44, 12, 38], [52, 9, 30], [58, 7, 26]],
  ]) {
    fillBlockSpine(
      g,
      [
        { x: pts[0][0], y: pts[0][1], z: pts[0][2], r: 3 },
        { x: pts[1][0], y: pts[1][1], z: pts[1][2], r: 2 },
        { x: pts[2][0], y: pts[2][1], z: pts[2][2], r: 1 },
      ],
      bleachedBark,
      5
    );
  }

  // Main gnarled sun-bleached dead oak trunk (2-cell block-quantized timber facets)
  fillBlockSpine(
    g,
    [
      { x: 42, y: 8, z: 38, r: 5 },
      { x: 40, y: 26, z: 38, r: 4 },
      { x: 40, y: 44, z: 40, r: 4 },
      { x: 42, y: 60, z: 40, r: 3 },
      { x: 42, y: 74, z: 40, r: 2 },
    ],
    (x, y, z) =>
      (Math.floor(x / 6) + Math.floor(y / 10)) % 4 === 0
        ? darkHeartwood(x, y, z)
        : bleachedBark(x, y, z),
    8
  );

  // Carve basal root hollow facing +Z and place crow's shiny silver buckle & crystal shards inside
  g.clearBox(39, 10, 40, 45, 19, 46);
  fillBox(g, 38, 8, 39, 46, 10, 45, darkHeartwood);
  fillBox(g, 40, 11, 41, 41, 12, 42, silverGlint);
  fillBox(g, 42, 11, 41, 43, 14, 42, crystalShard, 'emissive_glint');

  // Asymmetric crooked dead boughs
  for (const pts of [
    [
      { x: 40, y: 50, z: 40, r: 3 },
      { x: 28, y: 60, z: 38, r: 2 },
      { x: 18, y: 70, z: 36, r: 1 },
    ],
    [
      { x: 42, y: 56, z: 40, r: 3 },
      { x: 54, y: 66, z: 44, r: 2 },
      { x: 66, y: 74, z: 46, r: 1 },
    ],
    [
      { x: 42, y: 72, z: 40, r: 2 },
      { x: 36, y: 82, z: 46, r: 1 },
    ],
    [
      { x: 40, y: 44, z: 38, r: 2 },
      { x: 48, y: 54, z: 26, r: 1 },
    ],
  ]) {
    fillBlockSpine(g, pts, bleachedBark, 6);
  }

  // Woven twig crow nest cups (2-cell quantized octagonal cups for clean LOD0/LOD1 silhouettes)
  function stampCrowNest(nx, ny, nz, nr) {
    fillBox(g, nx - nr, ny - 2, nz - nr, nx + nr, ny, nz + nr, nestTwig);
    fillBox(g, nx - nr - 1, ny, nz - nr, nx + nr + 1, ny + 2, nz + nr, nestStraw);
    fillBox(g, nx - nr, ny, nz - nr - 1, nx + nr, ny + 2, nz + nr + 1, nestTwig);
    g.clearBox(nx - (nr - 2), ny + 1, nz - (nr - 2), nx + (nr - 2), ny + 3, nz + (nr - 2));
    fillBox(g, nx - 1, ny + 1, nz, nx, ny + 1, nz + 1, silverGlint);
  }

  stampCrowNest(56, 68, 44, 5);
  stampCrowNest(40, 76, 42, 4);

  // Perched winter crow atop Nest 1 rim
  fillBox(g, 56, 71, 43, 60, 76, 48, crowFeather);
  fillBox(g, 55, 72, 42, 56, 75, 47, crowSheen);
  fillBox(g, 60, 72, 42, 61, 75, 47, crowSheen);
  fillBox(g, 57, 76, 46, 60, 79, 50, crowFeather);
  fillBox(g, 58, 77, 50, 59, 78, 53, beakGrey);
  fillBox(g, 57, 70, 39, 59, 72, 43, crowSheen);

  // Weathered crooked trail signpost planted in foreground root spur
  fillBox(g, 27, 8, 48, 28, 28, 49, darkHeartwood);
  fillBox(g, 21, 22, 49, 34, 26, 50, signPlank);
  fillBox(g, 35, 23, 49, 36, 25, 50, signPlank);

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
  const vs = 0.0080;
  const g = grid(84, 90, 80, vs);

  const limestoneDark = calmPaint('ashlar', 0x656c61, 8, 6, 8);
  const limestoneMid = calmPaint('ashlar', 0x8a9183, 8, 6, 8);
  const limestoneLight = calmPaint('plaster', 0xb0b5a5, 8, 6, 8);
  const moss = calmPaint('thatch', 0x45783b, 8, 4, 8);
  const waxGold = calmPaint('tile', 0xe0a634, 6, 4, 6);
  const waxPale = calmPaint('plaster', 0xf2ca68, 6, 4, 6);
  const honeyAmber = calmPaint('glaze', 0xc96e18, 6, 4, 6);
  const honeyGlow = calmPaint('glaze', 0xf59e24, 6, 4, 6);
  const oakWedge = calmPaint('timber', 0x69472b, 4, 4, 4);
  const hempRope = calmPaint('thatch', 0xc7ad79, 4, 4, 4);

  sculptSteppedSpurPlinth(g, {
    cx: 42,
    cz: 38,
    rx: 25,
    rz: 23,
    baseH: 4,
    stepH: 2,
    bedrockPaint: limestoneDark,
    soilPaint: limestoneMid,
    topPaint: moss,
    spurs: [
      [24, 48, 10, 9],
      [60, 46, 10, 9],
      [26, 22, 12, 9],
      [58, 22, 12, 9],
    ],
  });

  // 4-cell LOD1-aligned stratified limestone cliff wall curving into overhanging rock eave
  for (let y = 8; y <= 80; y += 1) {
    const yStep = Math.floor(y / 8) * 8;
    let jutZ = 28;
    if (yStep >= 40 && yStep <= 68) {
      jutZ = 28 + Math.round(24 * ((yStep - 36) / 32));
    } else if (yStep > 68) {
      jutZ = 46;
    }
    const halfW = yStep > 68 ? 20 : 24;
    for (let x = 42 - halfW; x <= 42 + halfW; x += 1) {
      const xStep = Math.floor(x / 8) * 8;
      const archTrim = Math.abs(xStep - 40) >= 16 ? 6 : 0;
      const zFront = jutZ - archTrim;
      const zBack = 14;
      if (zFront <= zBack) continue;
      const rockCol =
        y > 76
          ? moss
          : Math.floor(y / 12) % 3 === 0
            ? limestoneLight
            : Math.floor(y / 12) % 3 === 1
              ? limestoneMid
              : limestoneDark;
      fillBox(g, x, y, zBack, x, y, zFront, rockCol);
    }
  }

  // Mossy crown cushions & alpine cliff wildflowers atop crag overhang
  for (const [fx, fz, col] of [
    [32, 32, 0xe8c756],
    [42, 36, 0xde7c94],
    [52, 30, 0xe8c756],
  ]) {
    fillBox(g, fx - 2, 81, fz - 2, fx + 2, 82, fz + 2, moss);
    fillBox(g, fx, 83, fz, fx + 1, 83, fz + 1, col);
  }

  // 5 Tiered Hanging Wild Honeycomb Curtains (4-cell quantized stepped wax lobes)
  const combSpecs = [
    { cx: 42, cz: 44, topY: 64, dropH: 28, halfW: 10, thick: 2 },
    { cx: 42, cz: 38, topY: 60, dropH: 24, halfW: 8, thick: 2 },
    { cx: 44, cz: 49, topY: 66, dropH: 20, halfW: 7, thick: 2 },
    { cx: 31, cz: 42, topY: 60, dropH: 16, halfW: 5, thick: 1 },
    { cx: 53, cz: 42, topY: 60, dropH: 16, halfW: 5, thick: 1 },
  ];
  for (const c of combSpecs) {
    for (let dy = 0; dy <= c.dropH; dy += 1) {
      const dStep = Math.floor(dy / 4) * 4;
      const v = dStep / c.dropH;
      const curHalfW = Math.max(2, Math.round((c.halfW * Math.sqrt(Math.max(0.12, 1 - v * v))) / 2) * 2);
      const y = c.topY - dy;
      const col = v < 0.25 ? waxPale : v > 0.80 ? honeyGlow : dy % 6 < 2 ? honeyAmber : waxGold;
      const mat = v > 0.82 ? 'emissive_honey' : 1;
      fillBox(g, c.cx - curHalfW, y, c.cz - c.thick, c.cx + curHalfW, y, c.cz + c.thick, col, mat);
    }
  }

  // Amber honey trickle down the rock seam into a stone catch-basin at the cliff foot
  fillBox(g, 41, 10, 29, 43, 52, 30, honeyGlow, 'emissive_honey');
  fillBox(g, 38, 8, 34, 46, 10, 42, limestoneLight);
  fillBox(g, 39, 10, 35, 45, 11, 41, honeyAmber, 'emissive_honey');

  // Honey-hunter oak climbing wedges hammered into rock seams + coiled hemp rope at foot
  fillBox(g, 29, 20, 27, 31, 22, 36, oakWedge);
  fillBox(g, 33, 32, 27, 35, 34, 36, oakWedge);
  fillBox(g, 29, 10, 35, 30, 20, 36, hempRope);
  fillBox(g, 26, 9, 44, 34, 11, 51, hempRope);
  g.clearBox(28, 10, 46, 32, 12, 49);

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
  const vs = 0.0080;
  const g = grid(96, 70, 92, vs);

  const deepIce = calmPaint('glaze', 0x457fa6, 6, 4, 6);
  const midIce = calmPaint('glaze', 0x7cb5d6, 6, 4, 6);
  const frostIce = calmPaint('plaster', 0xbde0f2, 6, 4, 6);
  const snowCrust = calmPaint('plaster', 0xe4f0f7, 6, 4, 6);
  const tarnWater = calmPaint('glaze', 0x1d4e73, 5, 3, 5);
  const fishSilver = calmPaint('scale', 0x9ad0e8, 2, 2, 2);
  const stoolWood = calmPaint('timber', 0x6e4d32, 3, 3, 3);
  const canvasSeat = calmPaint('silk', 0x9c8259, 3, 3, 3);
  const willowBasket = calmPaint('thatch', 0x9e7944, 4, 3, 4);
  const basketDark = calmPaint('thatch', 0x70522b, 4, 3, 4);
  const spudIron = calmPaint('metal', 0x566270, 3, 3, 3);

  const cx = 48;
  const cz = 46;
  const holeX0 = 36;
  const holeX1 = 58;
  const holeZ0 = 35;
  const holeZ1 = 56;

  // Angular fractured alpine ice floe slab (quantized polygonal fracture notches so disk() iou < 0.80)
  for (let z = 6; z <= 86; z += 1) {
    for (let x = 6; x <= 90; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      const nx = (qx - cx) / 40;
      const nz = (qz - cz) / 38;
      const octMetric = Math.max(
        Math.abs(nx) + Math.abs(nz) * 0.42,
        Math.abs(nz) + Math.abs(nx) * 0.42
      );
      // Asymmetric fracture indentations on NW and SE floe corners
      const notchNW = qx < 24 && qz < 24 ? 0.22 : 0;
      const notchSE = qx > 72 && qz > 66 ? 0.24 : 0;
      const notchNE = qx > 74 && qz < 22 ? 0.18 : 0;
      if (octMetric + notchNW + notchSE + notchNE > 1.04) continue;

      const inHole = x >= holeX0 && x <= holeX1 && z >= holeZ0 && z <= holeZ1;
      if (inHole) {
        fillCol(g, x, 0, 3, z, deepIce);
        fillCol(g, x, 4, 12, z, tarnWater, 'translucent_water');
      } else {
        fillCol(g, x, 0, 5, z, deepIce);
        fillCol(g, x, 6, 11, z, midIce);
        fillCol(g, x, 12, 13, z, frostIce);
        const distHole = Math.max(holeX0 - x, x - holeX1, holeZ0 - z, z - holeZ1);
        setCell(g, x, 14, z, distHole <= 4 ? midIce : snowCrust);
        if (distHole >= 3 && distHole <= 5 && ((qx + qz) % 8 === 0)) {
          setCell(g, x, 15, z, frostIce);
        }
      }
    }
  }

  // Cold-scale fish silhouette swimming below the cut ice window (anchored to hole wall at x=58)
  fillSpine(
    g,
    [
      { x: 42, y: 10, z: 47, rx: 1.1, ry: 1.4, rz: 1.1 },
      { x: 47, y: 10, z: 45, rx: 2.1, ry: 2.3, rz: 1.9 },
      { x: 53, y: 10, z: 44, rx: 1.5, ry: 1.8, rz: 1.5 },
      { x: 58, y: 10, z: 45, rx: 1.0, ry: 2.1, rz: 1.0 },
    ],
    fishSilver,
    7
  );

  // Stacked square chipped ice blocks beside the fishing hole
  for (const [ix, iz, w, h, d] of [
    [63, 29, 8, 5, 7],
    [70, 34, 7, 5, 6],
    [61, 38, 6, 4, 5],
  ]) {
    fillBox(g, ix, 15, iz, ix + w, 14 + h, iz + d, midIce);
    fillBox(g, ix + 1, 15 + h, iz + 1, ix + w - 1, 15 + h, iz + d - 1, snowCrust);
  }

  // Folding wooden camp stool (小马扎) on the left of the hole
  const sx = 23;
  const sz = 48;
  fillStrand(g, [[sx - 5, 15, sz - 5], [sx + 5, 29, sz - 5]], stoolWood, 0.9);
  fillStrand(g, [[sx + 5, 15, sz - 5], [sx - 5, 29, sz - 5]], stoolWood, 0.9);
  fillStrand(g, [[sx - 5, 15, sz + 5], [sx + 5, 29, sz + 5]], stoolWood, 0.9);
  fillStrand(g, [[sx + 5, 15, sz + 5], [sx - 5, 29, sz + 5]], stoolWood, 0.9);
  fillBox(g, sx - 6, 29, sz - 6, sx - 5, 30, sz + 6, stoolWood);
  fillBox(g, sx + 5, 29, sz - 6, sx + 6, 30, sz + 6, stoolWood);
  fillBox(g, sx, 22, sz - 5, sx, 22, sz + 5, spudIron);
  for (let u = -5; u <= 5; u += 1) {
    const sag = u >= -2 && u <= 2 ? 1 : 0;
    fillBox(g, sx + u, 29 - sag, sz - 5, sx + u, 29 - sag, sz + 5, canvasSeat);
  }

  // Woven willow fish creel (鱼篓) on the right foreground
  const bx = 69;
  const bz = 58;
  for (let y = 15; y <= 35; y += 1) {
    const t = (y - 15) / 20;
    const r = t < 0.65 ? 6.2 + 2.2 * Math.sin((t / 0.65) * Math.PI * 0.85) : 6.8 - (t - 0.65) * 9.0;
    const inner = y > 17 && t < 0.86 ? Math.max(0, r - 1.8) : 0;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= inner) {
          const weave = (Math.floor(y / 3) + Math.floor((dx + 12) / 3) + Math.floor((dz + 12) / 3)) % 2 === 0
            ? basketDark
            : willowBasket;
          setCell(g, bx + dx, y, bz + dz, weave);
        }
      }
    }
  }
  fillStrand(g, [[bx - 4, 35, bz], [bx, 40, bz], [bx + 4, 35, bz]], canvasSeat, 0.9);

  // Iron-tipped wooden ice chisel (木柄冰镩) planted firmly in the ice beside the hole
  fillBox(g, 60, 13, 42, 62, 20, 44, spudIron);
  fillStrand(g, [[61, 20, 43], [65, 34, 41], [70, 56, 38]], stoolWood, 1.2);
  fillEllipsoid(g, 70, 57, 38, 1.8, 1.8, 1.8, stoolWood);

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
  const vs = 0.0080;
  const g = grid(88, 72, 84, vs);

  const bedrock = calmPaint('ashlar', 0x454f5c, 8, 6, 8);
  const pastureSoil = calmPaint('plaster', 0x615648, 8, 6, 8);
  const alpineTurf = calmPaint('thatch', 0x4e7544, 8, 4, 8);
  const drySlateA = calmPaint('ashlar', 0x6f7c8c, 8, 4, 8);
  const drySlateB = calmPaint('ashlar', 0x55606e, 8, 4, 8);
  const frostCoping = calmPaint('ashlar', 0x9aaaba, 8, 4, 8);
  const strawGold = calmPaint('thatch', 0xd6b05c, 6, 4, 6);
  const strawDeep = calmPaint('thatch', 0xa88339, 6, 4, 6);
  const woolBlanket = calmPaint('silk', 0x8f4334, 6, 4, 6);
  const shepherdTimber = calmPaint('timber', 0x664933, 4, 4, 4);
  const sootIron = calmPaint('metal', 0x34383f, 4, 4, 4);
  const glowingEmber = calmPaint('glaze', 0xf06d22, 4, 4, 4);

  // 4-cell LOD1-aligned multi-spur alpine slate pasture terrace
  sculptSteppedSpurPlinth(g, {
    cx: 44,
    cz: 42,
    rx: 30,
    rz: 28,
    baseH: 4,
    stepH: 2,
    bedrockPaint: bedrock,
    soilPaint: pastureSoil,
    topPaint: alpineTurf,
    spurs: [
      [24, 26, 12, 10],
      [64, 26, 12, 10],
      [24, 56, 12, 10],
      [64, 56, 12, 10],
    ],
  });

  // Sheltered flagstone & trampled earth fold courtyard
  for (let z = 24; z <= 56; z += 1) {
    for (let x = 24; x <= 64; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      if (Math.abs(qx - 44) <= 18 && Math.abs(qz - 40) <= 14) {
        const isSlab = (Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0;
        fillCol(g, x, 8, 9, z, isSlab ? drySlateB : pastureSoil);
      }
    }
  }

  // Faceted octagonal C-shaped dry-stone slate windbreak wall (4-cell aligned masonry segments!)
  const wallSegments = [
    // North back wall
    [26, 20, 62, 24, 36],
    // NW & NE chamfer wings
    [20, 24, 26, 32, 34],
    [62, 24, 68, 32, 34],
    // West & East flank walls
    [18, 32, 22, 50, 30],
    [66, 32, 70, 48, 30],
    // SW lee return spur
    [22, 50, 32, 54, 24],
  ];
  for (let si = 0; si < wallSegments.length; si += 1) {
    const [x0, z0, x1, z1, topY] = wallSegments[si];
    for (let y = 9; y <= topY; y += 1) {
      const course = Math.floor((y - 9) / 4);
      const col = y >= topY - 1 ? frostCoping : (course + si) % 2 === 0 ? drySlateA : drySlateB;
      fillBox(g, x0, y, z0, x1, y, z1, col);
    }
  }

  // Low timber hurdle gate rails across half of the lee entrance
  fillBox(g, 52, 9, 52, 54, 26, 54, shepherdTimber);
  fillBox(g, 64, 9, 52, 66, 26, 54, shepherdTimber);
  for (const ry of [15, 20, 24]) {
    fillBox(g, 52, ry, 52, 66, ry + 1, 54, shepherdTimber);
  }

  // Golden dry-straw sleeping pallet tucked into the northwest lee corner + rolled wool bolster
  fillBox(g, 25, 10, 26, 42, 12, 40, strawGold);
  fillBox(g, 27, 13, 28, 40, 13, 38, strawDeep);
  fillBox(g, 27, 13, 27, 39, 16, 31, woolBlanket);

  // Slab-stone corner hearth in the northeast corner with glowing embers & blackened iron kettle
  const hx = 54;
  const hz = 32;
  fillBox(g, hx - 5, 10, hz - 4, hx + 5, 11, hz + 4, drySlateB);
  fillBox(g, hx - 5, 12, hz - 4, hx + 5, 19, hz - 3, drySlateA);
  fillBox(g, hx - 5, 12, hz - 4, hx - 4, 18, hz + 3, drySlateA);
  fillBox(g, hx + 4, 12, hz - 4, hx + 5, 18, hz + 3, drySlateA);
  fillBox(g, hx - 3, 12, hz - 2, hx + 3, 13, hz + 2, sootIron);
  fillBox(g, hx - 2, 13, hz - 1, hx + 2, 14, hz + 1, glowingEmber, 'emissive_ember');
  fillBox(g, hx - 4, 18, hz - 1, hx + 4, 19, hz + 1, frostCoping);
  fillBox(g, hx - 3, 20, hz - 2, hx + 3, 25, hz + 2, sootIron);
  fillBox(g, hx - 2, 26, hz, hx + 2, 28, hz, sootIron);

  // Shepherd's curved wooden crook leaning against the inner north stone wall
  fillBox(g, 41, 10, 25, 42, 52, 26, shepherdTimber);
  fillBox(g, 42, 52, 25, 46, 55, 26, shepherdTimber);
  fillBox(g, 45, 49, 25, 46, 52, 26, shepherdTimber);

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
 * a mossy elevated wooden flume feeding an independent kinetic rotating square-paddle timber
 * waterwheel ('dam_waterwheel_rotor', >= 0.40m physical clearance in all 3 axes, 2 draw calls),
 * deep -0.44m submerged bedrock weir roots, and a creekside stone angler's platform with hearth.
 */
function buildRottedDamWaterwheel(id, ctx) {
  const vs = 0.040;
  const sinkCells = 11;
  const g = grid(172, 122, 152, vs);

  const creekRock = calmPaint('ashlar', 0x4a524e, 8, 5, 8);
  const stoneMasonry = calmPaint('ashlar', 0x737d78, 6, 4, 6);
  const stoneTrim = calmPaint('ashlar', 0x959e98, 6, 4, 6);
  const bankLoam = calmPaint('plaster', 0x614b37, 8, 4, 8);
  const forestTurf = calmPaint('thatch', 0x47753c, 7, 4, 7);
  const wheelMoss = calmPaint('thatch', 0x3b6e35, 5, 4, 5);
  const millTimber = calmPaint('timber', 0x694b33, 5, 4, 5);
  const rottedOak = calmPaint('timber', 0x45301f, 5, 4, 5);
  const ironHub = calmPaint('metal', 0x4d545c, 4, 4, 4);
  const pondWater = calmPaint('glaze', 0x36899e, 7, 4, 7);
  const deepWater = calmPaint('glaze', 0x266578, 7, 4, 7);
  const spillFoam = calmPaint('plaster', 0xdcf0f5, 5, 3, 5);
  const glowingCoal = calmPaint('glaze', 0xe86b25, 3, 3, 3);
  const reedRod = calmPaint('thatch', 0xa8924c, 3, 3, 3);

  // Non-elliptical cruciform gorge & bedrock weir footprint (y=0 is -0.44m <= -0.35m, disk() iou < 0.72)
  for (let z = 8; z <= 144; z += 1) {
    for (let x = 10; x <= 162; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      // Asymmetric gorge + dam abutment plan: wide across weir (x=14..82), narrow tailrace + angler spur downstream
      const inUpperGorge = qx >= 14 && qx <= 82 && qz >= 14 && qz <= 138 &&
        !(qx < 26 && (qz < 28 || qz > 124));
      const inTailrace = qx > 82 && qx <= 156 && qz >= 18 && qz <= 104 &&
        !(qx > 142 && qz < 28);
      const inAnglerSpur = qx >= 110 && qx <= 154 && qz > 98 && qz <= 136 &&
        Math.hypot((qx - 132) / 24, (qz - 116) / 22) <= 1.0;
      if (!inUpperGorge && !inTailrace && !inAnglerSpur) continue;

      const inWheelPit = x >= 83 && x <= 156 && z >= 26 && z <= 62;
      const bankNorth = z < 26 && !inWheelPit;
      const bankSouth = z > 106 && !inAnglerSpur;

      if (bankNorth || bankSouth) {
        const distOut = bankNorth ? 26 - qz : qz - 106;
        const stepRise = Math.min(22, Math.floor(distOut / 6) * 4);
        const baseH = qx <= 82 ? 42 : 22;
        const h = baseH + stepRise;
        fillCol(g, x, 0, h - 4, z, creekRock);
        fillCol(g, x, h - 3, h - 2, z, bankLoam);
        fillCol(g, x, h - 1, h, z, forestTurf);
      } else if (x < 68) {
        // Upper millpond (bed y=0..24, opaque emerald pond water y=25..40)
        fillCol(g, x, 0, 24, z, creekRock);
        fillCol(g, x, 25, 38, z, deepWater);
        fillCol(g, x, 39, 40, z, pondWater);
      } else if (x >= 68 && x <= 80) {
        // Timber-crib & fieldstone weir dam wall (x=68..80, keeping >= 13 cells = 0.52m clear of rotor x>=93!)
        const cribTimber = ((x - 68) % 6 < 2 || Math.floor(z / 2) % 6 === 0);
        fillCol(g, x, 0, 38, z, cribTimber ? rottedOak : stoneMasonry);
        if (z >= 66 && z <= 98) {
          // Spillway crest away from the wheel lane (z=66..98)
          fillCol(g, x, 39, 41, z, (Math.floor(x / 3) + Math.floor(z / 3)) % 2 === 0 ? spillFoam : pondWater);
        } else {
          fillCol(g, x, 39, 46, z, rottedOak);
          fillCol(g, x, 47, 48, z, wheelMoss);
        }
      } else if (inAnglerSpur && z > 102) {
        // Flat creekside stone angler's terrace (y=0..23)
        fillCol(g, x, 0, 13, z, creekRock);
        fillCol(g, x, 14, 22, z, stoneMasonry);
        setCell(g, x, 23, z, stoneTrim);
      } else {
        // Downstream tailrace & wheel raceway floor: strictly y <= 17 so wheel (lowest y = 29) has 12 cells = 0.48m clearance!
        fillCol(g, x, 0, 11, z, creekRock);
        const isFoam = x <= 96 && z >= 64 && z <= 100 && ((Math.floor(x / 3) + Math.floor(z / 3)) % 2 === 0);
        fillCol(g, x, 12, 16, z, isFoam ? spillFoam : pondWater);
      }
    }
  }

  // Stepped spillway cascade along x=81..90, z=68..96 (strictly z >= 68, well clear of wheel z=40..48!)
  for (let x = 81; x <= 90; x += 1) {
    const t = (x - 81) / 9;
    const topY = Math.round(40 - t * 22);
    for (let z = 68; z <= 96; z += 1) {
      fillCol(g, x, 12, Math.max(12, topY - 3), z, creekRock);
      fillCol(
        g,
        x,
        Math.max(13, topY - 2),
        topY,
        z,
        (Math.floor(x / 2) + Math.floor(z / 3)) % 2 === 0 ? spillFoam : pondWater
      );
    }
  }

  // Rear (-Z) & Front (+Z) stone axle bearing piers cradling the wheel shaft at (wx0=122, wy0=58)
  // Rear pier at z=18..28 (12 cells = 0.48m clear of wheel rim z=40!)
  fillBox(g, 112, 12, 18, 132, 61, 27, stoneMasonry);
  fillBox(g, 112, 62, 18, 132, 63, 27, stoneTrim);
  fillBox(g, 119, 55, 28, 125, 61, 28, ironHub);
  // Front pier at z=60..68 (12 cells = 0.48m clear of wheel rim z=48!)
  fillBox(g, 114, 12, 61, 130, 60, 68, stoneMasonry);
  fillBox(g, 114, 61, 61, 130, 62, 68, stoneTrim);
  fillBox(g, 119, 55, 60, 125, 61, 60, ironHub);

  // Elevated mossy wooden flume (posts at x=54 and x=76 <= 80; trough at y=99..106 >= 12 cells = 0.48m above wheel top y=87!)
  for (const tx of [54, 76]) {
    columnY(g, tx, 38, 99, 40, 2.2, 2.2, rottedOak);
    columnY(g, tx, 38, 99, 48, 2.2, 2.2, rottedOak);
    fillStrand(g, [[tx, 66, 40], [tx, 90, 48]], millTimber, 1.3);
  }
  // Diagonal timber brace from weir crest (x=79, y=48) supporting flume underside at (x=96, y=99) outside wheel radius!
  // Check distance from (122, 58): at (96, 99), hypot(96-122, 99-58) = hypot(-26, 41) = 48.5 >> 29+10!
  fillStrand(g, [[76, 48, 40], [84, 99, 40]], rottedOak, 1.6);
  fillStrand(g, [[76, 48, 48], [84, 99, 48]], rottedOak, 1.6);

  for (let x = 46; x <= 118; x += 1) {
    const fy = 100 - Math.floor((x - 46) / 24); // fy in 98..100 -> 11+ cells (0.44m+) above wheel top y=87!
    fillBox(g, x, fy, 40, x, fy + 1, 48, millTimber);
    fillBox(g, x, fy + 2, 40, x, fy + 6, 41, x % 10 < 3 ? wheelMoss : millTimber);
    fillBox(g, x, fy + 2, 47, x, fy + 6, 48, rottedOak);
    fillBox(g, x, fy + 2, 42, x, fy + 4, 46, x >= 114 ? spillFoam : pondWater);
  }

  // Independent kinetic rotating waterwheel submesh ('dam_waterwheel_rotor')
  // Center (wx0=122, wy0=58), rim & paddles at z=40..48, outer radius = 28 (swept r <= 29, >= 0.44m clearance everywhere!)
  const ROTOR = 'dam_waterwheel_rotor';
  const wx0 = 122;
  const wy0 = 58;
  const wheelR = 25;
  const innerRimR = 19;

  // Coaxial oak & iron-collared axle shaft (z=29..59, touches iron pillow blocks at z=28 & z=60 so grid is 100% 6-connected)
  for (let z = 29; z <= 59; z += 1) {
    fillEllipsoid(g, wx0, wy0, z, 2.8, 2.8, 1.0, z <= 33 || z >= 55 ? ironHub : rottedOak, ROTOR);
  }

  // Twin side wheel rims & 8 radial oak spokes at z=40 and z=48
  for (const sideZ of [40, 48]) {
    for (let sp = 0; sp < 8; sp += 1) {
      const ang = (sp / 8) * Math.PI * 2 + 0.16;
      fillStrand(
        g,
        [
          [wx0, wy0, sideZ],
          [Math.round(wx0 + Math.cos(ang) * wheelR), Math.round(wy0 + Math.sin(ang) * wheelR), sideZ],
        ],
        sp % 2 === 0 ? millTimber : rottedOak,
        1.3,
        ROTOR
      );
    }
    for (let s = 0; s < 112; s += 1) {
      // Missing weathered rim gap on front face ("水车缺了几块叶片")
      if (s >= 44 && s <= 48 && sideZ === 48) continue;
      const ang = (s / 112) * Math.PI * 2;
      for (const r of [innerRimR, wheelR]) {
        const px = Math.round(wx0 + Math.cos(ang) * r);
        const py = Math.round(wy0 + Math.sin(ang) * r);
        const mossy = py < wy0 - 8 && s % 3 === 0;
        fillEllipsoid(g, px, py, sideZ, 1.3, 1.3, 0.9, mossy ? wheelMoss : millTimber, ROTOR);
      }
    }
  }

  // 14 square timber buckets/paddles (with 2 missing rotted blades for authentic ruin silhouette)
  for (let p = 0; p < 16; p += 1) {
    if (p === 5 || p === 11) continue;
    const ang = (p / 16) * Math.PI * 2 + 0.08;
    const xIn = Math.round(wx0 + Math.cos(ang) * (innerRimR + 1));
    const yIn = Math.round(wy0 + Math.sin(ang) * (innerRimR + 1));
    const xOut = Math.round(wx0 + Math.cos(ang) * (wheelR + 1));
    const yOut = Math.round(wy0 + Math.sin(ang) * (wheelR + 1));
    for (let z = 40; z <= 48; z += 1) {
      fillStrand(
        g,
        [
          [xIn, yIn, z],
          [xOut, yOut, z],
        ],
        p % 4 === 0 ? wheelMoss : millTimber,
        0.8,
        ROTOR
      );
    }
  }

  // Angler's creekside hearth, skewed fish-roasting stick & leaned bamboo fishing rod on stone terrace
  fillEllipsoid(g, 134, 24, 118, 5.0, 1.6, 5.0, creekRock);
  fillEllipsoid(g, 134, 25, 118, 3.0, 1.2, 3.0, glowingCoal);
  fillStrand(g, [[130, 24, 115], [135, 30, 118]], millTimber, 0.8);
  fillStrand(
    g,
    [
      [124, 24, 110],
      [120, 34, 96],
      [116, 43, 84],
    ],
    reedRod,
    0.8
  );

  // Compute exact parent-local metre pivot for (wx0 + 0.5, wy0 + 0.5, 44.5) post-prune & post-sink
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = measureOccupiedGridBounds(g);
  const offX = -((occ.minVX + occ.maxVX + 1) * 0.5) * vs;
  const offZ = -((occ.minVZ + occ.maxVZ + 1) * 0.5) * vs;
  const pivotX = +((wx0 + 0.5) * vs + offX).toFixed(4);
  const pivotY = +((wy0 + 0.5 - occ.minVY - sinkCells) * vs).toFixed(4);
  const pivotZ = +((44.5) * vs + offZ).toFixed(4);
  const kineticParts = Object.freeze([
    Object.freeze({
      node: ROTOR,
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([pivotX, pivotY, pivotZ]),
      speed: -0.65,
      phase: 0,
    }),
  ]);

  return finalizeSubmergedFlora(id, g, ctx, vs, sinkCells, { kineticParts }, [ROTOR]);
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
    vs: 0.0080,
    span: [51, 84, 36],
    build: buildDeadtreeCrowRoost,
  },
  c8_lnd_cliff_wild_beehive: {
    vs: 0.0080,
    span: [56, 84, 46],
    build: buildCliffWildBeehive,
  },
  c8_lnd_snowridge_wayfinder_cairn: {
    vs: 0.0074,
    span: [117, 144, 110],
    build: buildSnowridgeWayfinderCairn,
  },
  c8_lnd_frozen_lake_ice_hole: {
    vs: 0.0080,
    span: [83, 59, 79],
    build: buildFrozenLakeIceHole,
  },
  c8_lnd_alpine_shepherd_fold: {
    vs: 0.0080,
    span: [60, 56, 48],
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
    vs: 0.040,
    span: [144, 107, 124],
    sinkCells: 11,
    hasKinetics: true,
    build: buildRottedDamWaterwheel,
  },
  c8_lnd_abandoned_quarry_pit: {
    vs: 0.038,
    span: [177, 129, 165],
    build: buildAbandonedQuarryPit,
  },
});

function upgradeSubmergedLandmark(entry, cfg) {
  const { build, vs, span, sinkCells } = cfg;
  const yShift = -(sinkCells * vs);
  const w = +(span[0] * vs).toFixed(4);
  const h = +(span[1] * vs).toFixed(4);
  const d = +(span[2] * vs).toFixed(4);
  const shiftedBounds = Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: +yShift.toFixed(4), z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + yShift).toFixed(4), z: +(d / 2).toFixed(4) }),
  });
  let extra = {};
  if (cfg.hasKinetics) {
    const probe = build(entry.id, { lodLevel: 0 });
    if (probe.kineticParts) extra = { kineticParts: probe.kineticParts };
    probe.dispose?.();
  }
  const base = upgrade(entry, build, vs, span, extra);
  return Object.freeze({
    ...base,
    allowSubmergedBelowZero: true,
    bounds: shiftedBounds,
  });
}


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
  c8_lnd_moss_hotspring_pool: Object.freeze({ mod: _atFwMod0, vs: 0.05, span: Object.freeze([119, 59, 110]), bounds: Object.freeze({ min: Object.freeze({ x: -2.975, y: 0, z: -2.75 }), max: Object.freeze({ x: 2.975, y: 2.95, z: 2.75 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "moss_travertine_pool", outlineXZ: Object.freeze([Object.freeze([-0.543, -1.24]), Object.freeze([0.583, -1.24]), Object.freeze([1.38, -0.5602]), Object.freeze([1.38, 0.4002]), Object.freeze([0.583, 1.08]), Object.freeze([-0.543, 1.08]), Object.freeze([-1.34, 0.4002]), Object.freeze([-1.34, -0.5602])]), bottomY: 0.35, levelY: 0.8, rimY: 1, waveM: 0.014 })]), flows: Object.freeze([Object.freeze({ id: "spring_inflow_cascade", kind: "cascade", source: Object.freeze([0, 1.3, -1.15]), receiver: "moss_travertine_pool", landingXZ: Object.freeze([0, -0.95]), widthM: 0.2, spanXZ: Object.freeze([1, 0]) })]) }) }),
  c8_lnd_twin_falls_echo_pool: Object.freeze({ mod: _atFwMod1, vs: 0.05, span: Object.freeze([176, 128, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4, y: 0, z: -3 }), max: Object.freeze({ x: 4.4, y: 6.4, z: 3 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "echo_crescent_plunge_pool", outlineXZ: Object.freeze([Object.freeze([-2.75, -0.45]), Object.freeze([2.8, -0.45]), Object.freeze([2.8, 1.88]), Object.freeze([-2.75, 1.88])]), bottomY: 0.25, levelY: 0.61, rimY: 0.75, waveM: 0.025 })]), flows: Object.freeze([Object.freeze({ id: "west_waterfall_cascade", kind: "cascade", source: Object.freeze([-1.8, 5.1, -0.6]), receiver: "echo_crescent_plunge_pool", landingXZ: Object.freeze([-1.8, -0.1]), widthM: 0.52, spanXZ: Object.freeze([1, 0]) }), Object.freeze({ id: "east_waterfall_cascade", kind: "cascade", source: Object.freeze([1.8, 5.1, -0.6]), receiver: "echo_crescent_plunge_pool", landingXZ: Object.freeze([1.8, -0.1]), widthM: 0.52, spanXZ: Object.freeze([1, 0]) })]) }) }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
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
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c8_lnd_rotted_dam_waterwheel: Object.freeze({ mod: _wtHmMod0, vs: 0.04, span: Object.freeze([140, 89, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.08 }), max: Object.freeze({ x: 2.8, y: 3.56, z: 2.08 }) }) }),
});

export function upgradeLandmarkPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const cfg = PART1_LANDMARK_SPECS[entry.id];
  if (!cfg) return entry;
  if (cfg.sinkCells) return upgradeSubmergedLandmark(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}

void lerpColorHex;
void shadeColorHex;
