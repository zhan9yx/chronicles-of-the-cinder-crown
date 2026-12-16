/**
 * @file src/content/packs/biomes/random_biome_landmarks/mastercraftPart2.js
 * Voxel V3 Wave 11 Carbon-09 Mastercraft Builders (Part 2 of 2: Remaining 16 Entries -> 32/32 Full Pack)
 * - 15 Wilderness Antiquities, Megafauna Fossils, Hollow Camphor & Extreme Biome Landforms (rule[4] flora_and_landforms)
 * - 1 Ancient Battlefield Rotted Siege Mechanism Wreck (rule[6] vehicles_ships_and_mechanisms, vs <= 0.032m, <= 10 DC)
 *
 * Strict hygiene: zero middle-dot, zero emoji, zero smooth primitive tokens, single 6-connected component.
 */

import {
  grid,
  paint,
  strand,
  lathe,
  relief,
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

function calmPaint(kind, baseHex, qx = 7, qy = 5, qz = 7) {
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

function finalizeSubmergedFlora(id, g, ctx, vs, sinkCells, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  const yShift = -(sinkCells * vs);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const pos = h.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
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

function hexPrismY(g, cx, y0, y1, cz, radius, color, mat = 1) {
  const r = Math.max(1.2, radius);
  const xLo = Math.max(0, Math.floor(cx - r - 1));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + r + 1));
  const zLo = Math.max(0, Math.floor(cz - r - 1));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + r + 1));
  const isFn = typeof color === 'function';
  for (let z = zLo; z <= zHi; z += 1) {
    const dz = Math.abs(z - cz);
    for (let x = xLo; x <= xHi; x += 1) {
      const dx = Math.abs(x - cx);
      // Exact 6-sided basalt prism norm
      const hexDist = Math.max(dx * 0.866025 + dz * 0.5, dz);
      if (hexDist <= r * 0.866025) {
        g.box(x, y0, z, x, y1, z, isFn ? color : color, mat);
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
      const lobe = 1 + 0.07 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 5 - seed * 0.7);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const dome = Math.max(0, 1 - r2);
      const ridge = 1.8 * Math.sin(x * 0.07 + seed) * Math.cos(z * 0.07 - seed);
      const h = Math.max(4, Math.round(baseH + slopeH * Math.pow(dome, 0.74) + ridge * dome));
      const rockTop = Math.max(2, Math.floor(h * 0.46));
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
 * GROUP A: 15 Wilderness Antiquities, Fossils, Hollow Camphor & Biome Wonders
 * ========================================================================== */

/**
 * 1. c8_lnd_broken_pillar_altar_knoll (断柱祭坛丘)
 * Sunlit moorland grassy knoll topped by a stepped square carved-stone altar dais with a recessed
 * pine-needle offering basin, standing & snapped fluted temple pillars, toppled column drums on
 * the slopes, and a night-scout lee bivouac bedroll.
 */
function buildBrokenPillarAltarKnoll(id, ctx) {
  const vs = 0.038;
  const g = grid(186, 128, 174, vs);

  const bedrock = qPaint('ashlar', 0x4c4f57, 4, 2, 4);
  const moorLoam = qPaint('plaster', 0x6b5642, 4, 2, 4);
  const moorTurf = qPaint('thatch', 0x567843, 3, 2, 3);
  const mossCap = qPaint('thatch', 0x3f6934, 2, 2, 2);
  const altarStone = qPaint('ashlar', 0x9c988e, 2, 2, 2);
  const altarTrim = qPaint('ashlar', 0xbab5a8, 2, 2, 2);
  const stoneDark = qPaint('ashlar', 0x6c6a63, 2, 2, 2);
  const pineNeedles = qPaint('thatch', 0x9c6b3b, 2, 2, 2);
  const sunGold = paint('metal', 0xc99a42);
  const bedrollCloth = qPaint('silk', 0x7d4938, 2, 2, 2);

  sculptPlinthMound(g, {
    cx: 93,
    cz: 87,
    rx: 84,
    rz: 78,
    baseH: 10,
    slopeH: 18,
    bedrockPaint: bedrock,
    soilPaint: moorLoam,
    topPaint: moorTurf,
    seed: 1.7,
  });

  // 3-stepped square ashlar altar dais crowning the knoll center (93, 85), y=24..40
  g.box(55, 22, 49, 131, 29, 121, stoneDark);
  g.box(61, 30, 55, 125, 35, 115, altarStone);
  g.box(67, 36, 61, 119, 40, 109, altarTrim);
  // Worn stone stair flight ascending +Z front of dais
  for (let s = 0; s < 5; s += 1) {
    g.box(83, 22, 110 + s * 3, 103, 38 - s * 3, 113 + s * 3, altarTrim);
  }

  // Central carved sacrificial sun-altar pedestal with recessed basin filled with fallen pine needles
  g.box(81, 41, 75, 105, 50, 95, altarStone);
  g.box(79, 50, 73, 107, 53, 97, altarTrim);
  g.clearBox(83, 51, 77, 103, 54, 93);
  g.box(83, 50, 77, 103, 51, 93, pineNeedles);
  // Engraved bronze-gold sun-ray emblem inlaid on front altar face
  relief(g, 87, 43, 96, 12, 6, sunGold);

  // Helper for fluted cylindrical temple pillar with molded square plinth & diagonal weathered fracture
  function sculptFlutedPillar(px, pz, baseH, shaftH, leanX, slopeDir) {
    g.box(px - 8, baseH, pz - 8, px + 8, baseH + 4, pz + 8, stoneDark);
    g.box(px - 7, baseH + 5, pz - 7, px + 7, baseH + 7, pz + 7, altarTrim);
    for (let dy = 8; dy <= shaftH; dy += 1) {
      const cx = px + Math.round((leanX * (dy - 8)) / Math.max(1, shaftH));
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const r = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          // 8 carved vertical flutes around the column shaft
          const fluteR = 6.2 + 0.45 * Math.cos(ang * 8);
          if (r > fluteR) continue;
          const fractureCap = shaftH - Math.max(0, Math.round((dx * slopeDir + 6) * 0.85));
          if (dy > fractureCap) continue;
          const col =
            dy >= fractureCap - 1 && (dx + dz) % 3 === 0
              ? mossCap
              : Math.cos(ang * 8) < -0.4
                ? stoneDark
                : altarStone;
          setCell(g, cx + dx, baseH + dy, pz + dz, col);
        }
      }
    }
  }

  // Two tall asymmetrically fractured standing pillars + two shorter corner stumps
  sculptFlutedPillar(71, 65, 40, 78, -2, 1);   // NW tall hero broken pillar (reaches y=118)
  sculptFlutedPillar(115, 65, 40, 56, 2, -1);  // NE mid-height broken pillar (reaches y=96)
  sculptFlutedPillar(71, 105, 40, 32, -1, 1);  // SW low snapped column stump
  sculptFlutedPillar(115, 105, 40, 20, 0, -1); // SE basal plinth & drum remnant

  // Toppled segmented fluted column drums tumbled down the east & west grassy slopes
  const fallenDrums = [
    { x0: 34, y0: 23, z0: 84, dx: 20, dy: 5, dz: 6, r: 6.0 },
    { x0: 132, y0: 25, z0: 96, dx: 22, dy: -4, dz: 8, r: 6.0 },
    { x0: 126, y0: 26, z0: 54, dx: 16, dy: -3, dz: -6, r: 5.6 },
  ];
  for (const fd of fallenDrums) {
    g.sculptTaperedSpine([
      { x: fd.x0, y: fd.y0, z: fd.z0, r: fd.r },
      { x: fd.x0 + fd.dx, y: fd.y0 + fd.dy, z: fd.z0 + fd.dz, r: fd.r * 0.96 },
    ], { colorFn: altarStone, stepsPerSeg: 16 });
    g.ellipsoid(fd.x0 + fd.dx * 0.5, fd.y0 + fd.dy * 0.5 + fd.r * 0.8, fd.z0 + fd.dz * 0.5, 6, 2, 4, mossCap);
  }

  // Scout's sheltered lee-side wool bedroll & cold ash pit tucked behind the fallen west column drum
  for (let x = 40; x <= 55; x += 1) {
    columnY(g, x, 24, 29, 96, 3.2, 4.5, bedrollCloth);
  }
  g.ellipsoid(46, 24, 106, 4.5, 1.8, 4.5, stoneDark);

  for (const [tx, tz, th] of [
    [50, 52, 9],
    [138, 76, 10],
    [62, 128, 9],
    [122, 124, 9],
  ]) {
    stampGrassTuft(g, tx, 22, tz, th, moorTurf, mossCap);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 2. c8_lnd_collapsed_beacon_mound (坍塌烽火墩)
 * Frontier badland ridge bearing a battered rammed-earth & brick-faced watch-beacon mound with its
 * northeast corner collapsed into layered earth-and-brick talus, a lower brick barrel-vault shelter
 * alcove for travelers, and a blackened summit stone signal brazier holding charred pine-resin logs.
 */
function buildCollapsedBeaconMound(id, ctx) {
  const vs = 0.038;
  const g = grid(184, 142, 172, vs);

  const redBedrock = qPaint('ashlar', 0x633927, 4, 2, 4);
  const badlandSoil = qPaint('plaster', 0x825539, 4, 2, 4);
  const steppeGrass = qPaint('thatch', 0x758043, 3, 2, 3);
  const rammedEarthA = qPaint('plaster', 0xa67851, 3, 2, 3);
  const rammedEarthB = qPaint('plaster', 0x8c613e, 3, 2, 3);
  const facingBrick = qPaint('ashlar', 0x736960, 2, 2, 2);
  const brickTrim = qPaint('ashlar', 0x94897d, 2, 2, 2);
  const sootStone = qPaint('ashlar', 0x302e2c, 2, 2, 2);
  const charredPine = paint('timber', 0x29211c);
  const resinEmber = paint('glaze', 0xe06d24);

  sculptPlinthMound(g, {
    cx: 92,
    cz: 86,
    rx: 83,
    rz: 77,
    baseH: 10,
    slopeH: 15,
    bedrockPaint: redBedrock,
    soilPaint: badlandSoil,
    topPaint: steppeGrass,
    seed: 2.4,
  });

  // Battered square frustum beacon tower (center 88, 86; base halfW=38 at y=22 tapering to halfW=25 at y=112)
  // Northeast corner (+X, -Z) collapsed diagonally above y=36!
  const cx = 88;
  const cz = 86;
  for (let y = 20; y <= 112; y += 1) {
    const t = (y - 20) / 92;
    const hw = Math.round(38 - t * 13);
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // Northeast collapse plane: dx - dz > collapseLimit
        const collapseLim = 52 - Math.max(0, (y - 30) * 0.72) + Math.round(3 * Math.sin(y * 0.17 + (dx + dz) * 0.1));
        const inCollapse = dx > -4 && dz < 8 && (dx - dz) > collapseLim;
        if (inCollapse) continue;

        const isOuterBrick = Math.abs(dx) >= hw - 3 || Math.abs(dz) >= hw - 3;
        const nearCollapse = (dx - dz) > collapseLim - 4;
        // Crenellated surviving brick parapet on top (y > 104)
        if (y > 104) {
          if (!isOuterBrick) continue;
          const merlon = (Math.floor((dx + 40) / 7) + Math.floor((dz + 40) / 7)) % 2 === 0;
          if (y > 107 && !merlon) continue;
        }

        let col;
        if (isOuterBrick && !nearCollapse) {
          col = y === 68 || y === 104 ? brickTrim : facingBrick;
        } else {
          // Layered horizontal rammed-earth tamping courses exposed inside the collapsed corner
          col = Math.floor(y / 4) % 2 === 0 ? rammedEarthA : rammedEarthB;
        }
        setCell(g, cx + dx, y, cz + dz, col);
      }
    }
  }

  // Tumbled northeast scree apron of fallen bricks & rammed-earth clods spilling down (+X, -Z) slope
  for (let z = 34; z <= 88; z += 1) {
    for (let x = 94; x <= 148; x += 1) {
      const u = (x - 94) / 54;
      const v = (88 - z) / 54;
      const fan = Math.hypot(u, v);
      if (fan > 1.02) continue;
      const screeTop = Math.round(22 + 34 * Math.pow(1 - fan, 1.35) + 2 * Math.sin(x * 0.2 + z * 0.2));
      if (screeTop > 22) {
        g.box(x, 20, z, x, screeTop, z, (x + z) % 5 === 0 ? facingBrick : rammedEarthB);
      }
    }
  }

  // Barrel-vaulted ground-level traveler shelter archway carved into the intact +Z front face (x=76..98, z=84..126, y=24..50)
  for (let z = 82; z <= 127; z += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const archTop = 40 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.78);
      if (Math.abs(dx) <= 10) {
        g.clearBox(cx + dx, 24, z, cx + dx, archTop - 2, z);
      } else if (z >= 116 && z <= 125) {
        g.box(cx + dx, 24, z, cx + dx, archTop, z, brickTrim);
      }
    }
  }
  // Brick arch voussoir surround & paved shelter floor
  for (let dx = -12; dx <= 12; dx += 1) {
    const archTop = 40 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.78);
    g.box(cx + dx, archTop - 1, 120, cx + dx, archTop + 2, 124, brickTrim);
  }
  g.box(cx - 11, 22, 82, cx + 11, 23, 124, brickTrim);

  // Fire-blackened summit stone signal brazier basin & charred pine-resin log stack on intact SW summit (y=105..128)
  const bx = cx - 6;
  const bz = cz + 5;
  columnY(g, bx, 104, 113, bz, 12, 12, sootStone);
  columnY(g, bx, 113, 116, bz, 13.5, 13.5, brickTrim);
  columnY(g, bx, 112, 116, bz, 9.5, 9.5, sootStone);
  // Crisscrossed charred pine signal billets & warm glowing pine-resin residue
  strand(g, [[bx - 7, 116, bz - 5], [bx + 7, 123, bz + 5]], charredPine, 2.0);
  strand(g, [[bx + 7, 116, bz - 5], [bx - 6, 124, bz + 6]], charredPine, 2.0);
  strand(g, [[bx - 5, 117, bz + 6], [bx + 5, 126, bz - 4]], charredPine, 1.8);
  g.ellipsoid(bx, 117, bz, 4.8, 2.2, 4.8, resinEmber, 'emissive_ember');

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 3. c8_lnd_moss_stone_colossus (苔覆石巨像)
 * Ancient granite guardian colossus half-buried in deep-forest humus: reclined helm-crowned head,
 * broad moss-and-wildflower-blanketed shoulder pauldrons, weathered chest reliefs, and an outstretched
 * stone forearm whose upturned open granite palm holds a carved teal-gold waypoint cache.
 */
function buildMossStoneColossus(id, ctx) {
  const vs = 0.038;
  const g = grid(192, 134, 178, vs);

  const forestRock = qPaint('ashlar', 0x4c544b, 4, 2, 4);
  const forestHumus = qPaint('plaster', 0x5c412c, 4, 2, 4);
  const deepTurf = qPaint('thatch', 0x35612d, 3, 2, 3);
  const plushMoss = qPaint('thatch', 0x4b853f, 2, 2, 2);
  const brightMoss = qPaint('thatch', 0x6ca858, 2, 2, 2);
  const graniteDark = qPaint('ashlar', 0x616960, 2, 2, 2);
  const graniteLight = qPaint('ashlar', 0x869184, 2, 2, 2);
  const graniteTrim = qPaint('ashlar', 0xa6b0a3, 2, 2, 2);
  const waymarkGlow = paint('glaze', 0x5cd6b8);

  sculptPlinthMound(g, {
    cx: 96,
    cz: 89,
    rx: 86,
    rz: 80,
    baseH: 10,
    slopeH: 14,
    bedrockPaint: forestRock,
    soilPaint: forestHumus,
    topPaint: deepTurf,
    seed: 3.3,
  });

  // Half-buried tilted colossus upper torso emerging diagonally from humus (chest center ~ 86, 44, 72)
  g.sculptTaperedSpine([
    { x: 96, y: 20, z: 92, rx: 32, ry: 20, rz: 24 },
    { x: 88, y: 42, z: 74, rx: 36, ry: 24, rz: 24 },
    { x: 82, y: 64, z: 60, rx: 30, ry: 20, rz: 20 },
  ], { colorFn: graniteLight, stepsPerSeg: 18 });

  // Engraved ancient breastplate sternum crest & horizontal cuirass bands across chest
  strand(g, [[89, 34, 94], [83, 62, 74]], graniteTrim, 3.4);
  strand(g, [[66, 48, 82], [86, 52, 86], [108, 46, 78]], graniteTrim, 2.6);

  // Monumental left & right stepped guardian shoulder pauldrons draped in thick plush green moss & wildflowers
  for (const [px, py, pz, tilt] of [
    [48, 56, 66, -1],
    [118, 50, 68, 1],
  ]) {
    g.ellipsoid(px, py, pz, 22, 16, 19, graniteDark);
    g.ellipsoid(px + tilt * 3, py + 5, pz, 20, 12, 17, graniteLight);
    // Raised pauldron rim flange
    g.box(px - 16, py - 2, pz - 15, px + 16, py + 3, pz + 15, graniteTrim);
    // Thick lush green moss blanket capping upper pauldron dome
    g.ellipsoid(px, py + 11, pz + 1, 17, 6, 14, plushMoss);
    g.ellipsoid(px - tilt * 2, py + 14, pz, 11, 3.5, 9, brightMoss);
  }
  // Forest wildflowers blooming atop mossy shoulder pauldrons
  for (const [fx, fy, fz, col] of [
    [44, 71, 66, 0xf2d15b],
    [53, 70, 70, 0xe88ca5],
    [116, 65, 67, 0xf2d15b],
    [123, 64, 71, 0x99d6f2],
  ]) {
    g.box(fx, fy, fz, fx + 1, fy + 1, fz + 1, col);
  }

  // Reclined ancient guardian helmeted head rising to y=118 at (78, 92, 52), facing slightly +Z/+X
  const hx = 78;
  const hy = 90;
  const hz = 52;
  g.ellipsoid(hx, hy, hz, 18, 23, 19, graniteLight);
  // Angular carved brow ridge, deep recessed shadowed eye sockets, straight nose bridge & beard guard
  g.box(hx - 14, hy + 4, hz + 12, hx + 14, hy + 9, hz + 19, graniteTrim);
  g.clearBox(hx - 11, hy - 1, hz + 14, hx - 4, hy + 3, hz + 20);
  g.clearBox(hx + 4, hy - 1, hz + 14, hx + 11, hy + 3, hz + 20);
  // Subtle ancient rune-stone glint deep inside guardian eye slits & straight nose ridge
  g.box(hx - 3, hy - 7, hz + 15, hx + 3, hy + 5, hz + 20, graniteTrim);
  g.box(hx - 12, hy - 16, hz + 11, hx + 12, hy - 9, hz + 17, graniteDark);
  // Tall guardian helm crest ridge & moss crown
  g.box(hx - 4, hy + 10, hz - 12, hx + 4, hy + 28, hz + 14, graniteTrim);
  g.ellipsoid(hx - 3, hy + 21, hz - 2, 13, 6, 13, plushMoss);

  // Broken left upper arm disappearing into mossy forest soil (-X side)
  g.sculptTaperedSpine([
    { x: 42, y: 46, z: 68, r: 12 },
    { x: 28, y: 28, z: 82, r: 11 },
  ], { colorFn: graniteDark, stepsPerSeg: 12 });

  // Outstretched right stone arm & upturned open granite palm resting on foreground forest floor (+X/+Z)
  g.sculptTaperedSpine([
    { x: 120, y: 44, z: 72, r: 12 },
    { x: 132, y: 30, z: 98, r: 10.5 },
    { x: 124, y: 24, z: 122, r: 10 },
  ], { colorFn: graniteLight, stepsPerSeg: 16 });

  // Broad upturned open stone palm at (118, 24, 130) with 5 sculpted curled granite fingers & glowing waypoint glyph in palm hollow!
  const palmX = 118;
  const palmY = 23;
  const palmZ = 130;
  g.ellipsoid(palmX, palmY, palmZ, 15, 6, 14, graniteLight);
  g.ellipsoid(palmX, palmY + 3, palmZ, 10, 3, 9, graniteDark);
  // Engraved teal-emerald traveler waypoint cache symbol nestled in center of open palm
  g.box(palmX - 3, palmY + 5, palmZ - 3, palmX + 3, palmY + 6, palmZ + 3, waymarkGlow, 'emissive_glyph');
  // Thumb + 4 curled stone fingers framing the upturned palm
  const fingers = [
    [[palmX - 13, palmY + 3, palmZ - 2], [palmX - 19, palmY + 9, palmZ + 4]],
    [[palmX - 8, palmY + 3, palmZ + 12], [palmX - 10, palmY + 11, palmZ + 20]],
    [[palmX - 2, palmY + 3, palmZ + 13], [palmX - 2, palmY + 12, palmZ + 22]],
    [[palmX + 4, palmY + 3, palmZ + 13], [palmX + 5, palmY + 11, palmZ + 21]],
    [[palmX + 10, palmY + 3, palmZ + 11], [palmX + 12, palmY + 9, palmZ + 18]],
  ];
  for (const [f0, f1] of fingers) {
    g.sculptTaperedSpine([
      { x: f0[0], y: f0[1], z: f0[2], r: 2.8 },
      { x: f1[0], y: f1[1], z: f1[2], r: 2.2 },
    ], { colorFn: graniteTrim, stepsPerSeg: 8 });
  }

  // Trailing forest vines draping down chest & helm cheek
  strand(g, [[66, 94, 65], [64, 68, 74], [62, 42, 86]], plushMoss, 1.6);
  strand(g, [[106, 58, 82], [108, 34, 96]], plushMoss, 1.5);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 4. c8_lnd_overgrown_boundary_kiosk (荒草界碑亭)
 * Ancient four-post stone-roofed roadside boundary pavilion on a curbed stone terrace:
 * carved central shortcut-map stele, two merchant-polished stone rest benches, and fluffy
 * golden foxtail grass & vines sprouting through the weathered roof slab seams.
 */
function buildOvergrownBoundaryKiosk(id, ctx) {
  const vs = 0.036;
  const g = grid(182, 146, 170, vs);

  const bedrock = qPaint('ashlar', 0x4d5057, 4, 2, 4);
  const roadLoam = qPaint('plaster', 0x705a43, 4, 2, 4);
  const meadowTurf = qPaint('thatch', 0x557a42, 3, 2, 3);
  const vineMoss = qPaint('thatch', 0x3b6932, 2, 2, 2);
  const foxtailGold = paint('thatch', 0xc9ab59);
  const ashlarGrey = qPaint('ashlar', 0x85888f, 2, 2, 2);
  const ashlarLight = qPaint('ashlar', 0xa6a9b0, 2, 2, 2);
  const roofSlate = qPaint('tile', 0x616670, 2, 2, 2);
  const polishedStone = qPaint('glaze', 0x9da3ab, 2, 2, 2);
  const steleDark = qPaint('ashlar', 0x575a61, 2, 2, 2);

  sculptPlinthMound(g, {
    cx: 91,
    cz: 85,
    rx: 82,
    rz: 76,
    baseH: 9,
    slopeH: 11,
    bedrockPaint: bedrock,
    soilPaint: roadLoam,
    topPaint: meadowTurf,
    seed: 4.1,
  });

  // Old border trade-road cobble apron & raised square kiosk stone podium (x=53..129, z=49..121, y=18..30)
  g.box(46, 16, 118, 136, 20, 148, ashlarGrey);
  g.box(53, 18, 49, 129, 28, 121, steleDark);
  g.box(55, 29, 51, 127, 30, 119, ashlarLight);
  // Front & back stone entrance steps
  for (let s = 0; s < 4; s += 1) {
    g.box(79, 18, 121 + s * 3, 103, 28 - s * 2, 124 + s * 3, ashlarLight);
  }

  // Four sturdy square chamfered stone pavilion pillars with moulded bases & capitals (y=31..88)
  const postCoords = [
    [64, 60],
    [118, 60],
    [64, 110],
    [118, 110],
  ];
  for (const [px, pz] of postCoords) {
    g.box(px - 6, 31, pz - 6, px + 6, 36, pz + 6, steleDark);
    g.box(px - 4, 37, pz - 4, px + 4, 84, pz + 4, ashlarGrey);
    g.box(px - 6, 85, pz - 6, px + 6, 89, pz + 6, ashlarLight);
  }

  // Stone tie-beams & corbelled lintel band connecting all 4 pillars at y=89..95
  g.box(58, 90, 54, 124, 104, 65, ashlarGrey);
  g.box(58, 90, 105, 124, 104, 116, ashlarGrey);
  g.box(58, 90, 54, 69, 104, 116, ashlarGrey);
  g.box(113, 90, 54, 124, 104, 116, ashlarGrey);

  // Stepped pyramidal stone-slab pavilion roof with upturned eaves & weathered missing corner slab (y=96..130)
  for (let z = 46; z <= 124; z += 1) {
    for (let x = 50; x <= 132; x += 1) {
      // Weathered chipped notch on SE eave corner
      if (x > 127 && z > 118) continue;
      const ux = Math.abs(x - 91) / 41;
      const uz = Math.abs(z - 85) / 39;
      const t = Math.max(ux, uz);
      if (t > 1.0) continue;
      const kick = Math.pow(t, 3.5) * 4;
      const topY = Math.round(96 + 30 * (1 - t) + kick);
      const botY = Math.max(94, topY - 4);
      const isHipRidge = Math.abs(ux - uz) < 0.06;
      const isMossPatch = ((Math.floor(x / 5) + Math.floor(z / 5)) % 6 === 0) && t > 0.35;
      g.box(
        x,
        botY,
        z,
        x,
        topY + (isHipRidge ? 1 : 0),
        z,
        isMossPatch ? vineMoss : isHipRidge ? ashlarLight : roofSlate
      );
    }
  }
  // Carved lotus-bud stone finial crowning kiosk apex (y=127..138)
  lathe(g, 91, 85, [[126, 6], [130, 4.5], [134, 5.2], [138, 1.8]], ashlarLight);

  // Fluffy golden foxtail grass tufts sprouting out of the stone roof slab seams + hanging vine garland!
  for (const [gx, gy, gz] of [
    [74, 110, 68],
    [108, 108, 98],
    [66, 102, 96],
    [114, 104, 66],
  ]) {
    stampGrassTuft(g, gx, gy, gz, 11, meadowTurf, foxtailGold);
  }
  strand(g, [[60, 96, 60], [59, 72, 60], [61, 52, 61]], vineMoss, 1.8);

  // Central carved stone boundary stele (界碑) on tortoise/pedestal plinth with shortcut-map grooves on shaded face
  g.box(80, 31, 79, 102, 38, 91, steleDark);
  g.box(83, 39, 82, 99, 78, 88, ashlarLight);
  // Rounded stele crown cap & carved map lines
  columnY(g, 91, 76, 82, 85, 8, 3.2, ashlarLight);
  relief(g, 85, 45, 89, 12, 26, steleDark);
  relief(g, 85, 45, 81, 12, 26, steleDark);

  // Two glossy merchant-polished stone rest benches along left & right pavilion bays
  for (const bx of [68, 114]) {
    g.box(bx - 4, 31, 72, bx + 4, 39, 76, steleDark);
    g.box(bx - 4, 31, 94, bx + 4, 39, 98, steleDark);
    g.box(bx - 5, 40, 69, bx + 5, 42, 101, polishedStone);
  }

  // Tall roadside foxtail grass clumps around terrace corners
  for (const [tx, tz] of [
    [44, 62],
    [138, 58],
    [42, 114],
    [138, 118],
  ]) {
    stampGrassTuft(g, tx, 19, tz, 13, meadowTurf, foxtailGold);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 5. c8_lnd_windcarved_natural_arch (风蚀天生桥)
 * Monumental wind-eroded ochre-red cross-bedded sandstone natural arch spanning across a dry
 * desert canyon wash, with stratified yardang ledges, caravan rope-worn tether grooves & hitching
 * post in the cool shaded arch foot, and arid scrub.
 */
function buildWindcarvedNaturalArch(id, ctx) {
  const vs = 0.040;
  const g = grid(196, 144, 168, vs);

  const deepRedstone = qPaint('ashlar', 0x663724, 4, 2, 4);
  const ochreSandstone = qPaint('ashlar', 0xa65f3e, 3, 2, 3);
  const warmSandstone = qPaint('plaster', 0xc97f57, 3, 2, 3);
  const buffStrata = qPaint('plaster', 0xd9b384, 3, 2, 3);
  const canyonSand = qPaint('plaster', 0xc29b6b, 4, 2, 4);
  const desertScrub = qPaint('thatch', 0x7a8245, 2, 2, 2);
  const caravanTimber = paint('timber', 0x63452c);
  const hempTether = paint('thatch', 0xc9b17e);
  const waterJar = qPaint('tile', 0x9e5634, 2, 2, 2);

  // Stratified sandstone color sampler (wind-carved differential sedimentary layers!)
  const sandstoneStrata = (x, y, z) => {
    const waveY = y + Math.round(3 * Math.sin(x * 0.045) + 2 * Math.cos(z * 0.05));
    const band = ((waveY % 18) + 18) % 18;
    if (band < 3) return deepRedstone(x, y, z);
    if (band < 9) return ochreSandstone(x, y, z);
    if (band < 14) return warmSandstone(x, y, z);
    return buffStrata(x, y, z);
  };

  // Sculpt wind-rippled desert canyon wash floor (y=0..16) with flanking talus aprons on -X and +X
  for (let z = 8; z <= 160; z += 1) {
    for (let x = 6; x <= 190; x += 1) {
      const nx = (x - 98) / 91;
      const nz = (z - 84) / 75;
      if (nx * nx + nz * nz > 1.03) continue;

      const buttressRise = Math.pow(Math.min(1, Math.abs(x - 98) / 56), 1.6) * 18;
      const ripple = 1.5 * Math.sin((x + z * 0.6) * 0.14);
      const h = Math.max(8, Math.round(12 + buttressRise + ripple));
      g.box(x, 0, z, x, Math.max(4, h - 3), z, deepRedstone);
      g.box(x, Math.max(5, h - 2), z, x, h, z, h > 21 ? ochreSandstone : canyonSand);
    }
  }

  // Sculpt the soaring Wind-Carved Redstone Natural Arch spanning from left buttress (x=22..64) across to right buttress (x=132..174)
  for (let x = 18; x <= 178; x += 1) {
    const u = (x - 98) / 80; // -1 at left cliff toe, 0 at keystone center, +1 at right cliff toe
    // Arch extrados (top crest reaches y=134 near center-left for organic asymmetric desert silhouette!)
    const crestY = Math.round(134 - 28 * u * u - 6 * u + 4 * Math.sin(x * 0.09));
    // Arch intrados (clear open wind-tunnel passage spans x in 54..142, soaring up to y=96 at crown!)
    const inOpeningSpan = Math.abs(u) < 0.56;
    const soffitY = inOpeningSpan
      ? Math.round(22 + 74 * Math.pow(Math.max(0, 1 - Math.pow(u / 0.56, 2)), 0.68))
      : 10;

    // Arch rib thickness narrows gracefully over the span (waisted hourglass plan like Delicate/Landscape Arch)
    const centerZ = 84 + Math.round(7 * Math.sin(u * 2.1));
    const halfDepthZ = Math.round(15 + 24 * u * u);

    for (let y = Math.max(10, soffitY); y <= crestY; y += 1) {
      // Wind-eroded undercut ledges at sedimentary seam lines
      const windLedge = ((y % 18) < 2) ? -2 : 0;
      const yFade = y > crestY - 10 ? 1 - (y - (crestY - 10)) / 14 : 1;
      const zSpan = Math.max(4, Math.round(halfDepthZ * yFade) + windLedge);
      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        const z = centerZ + dz;
        if (z < 10 || z >= g.dimZ - 10) continue;
        setCell(g, x, y, z, sandstoneStrata(x, y, z));
      }
    }
  }

  // Caravan rope-worn tether grooves carved into the shaded left buttress foot + wooden hitching stake & water jars
  g.clearBox(51, 30, 74, 56, 32, 94);
  g.clearBox(50, 35, 76, 55, 37, 92);
  g.box(51, 30, 75, 53, 37, 93, hempTether);
  columnY(g, 62, 16, 36, 96, 2.2, 2.2, caravanTimber);
  strand(g, [[53, 33, 88], [62, 31, 96]], hempTether, 1.2);
  // Shaded traveler water-jar cache & stone fire-hearth under the cool arch overhang
  lathe(g, 66, 76, [[17, 3.5], [22, 5.5], [27, 4.8], [30, 3.2]], waterJar);
  g.ellipsoid(76, 17, 86, 6, 2, 6, deepRedstone);

  // Tough desert scrub bushes tucked into wind-sheltered rock pockets
  for (const [sx, sz] of [
    [36, 122],
    [154, 118],
    [142, 48],
    [48, 46],
  ]) {
    g.ellipsoid(sx, 24, sz, 7, 5, 7, desertScrub);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 6. c8_lnd_woodland_hunter_lean_to (林间猎人棚)
 * Sheltered forest slope lean-to built from forked pine poles and layered pale birch-bark sheets,
 * equipped with a hanging moisture-proof ceramic salt jar & iron fire-striker, stacked split firewood,
 * a timber pelt-drying frame, and a stone-rimmed hunter's campfire.
 */
function buildWoodlandHunterLeanTo(id, ctx) {
  const vs = 0.036;
  const g = grid(184, 124, 172, vs);

  const forestRock = qPaint('ashlar', 0x4c544a, 4, 2, 4);
  const forestLoam = qPaint('plaster', 0x634730, 4, 2, 4);
  const pineTurf = qPaint('thatch', 0x3b6e33, 3, 2, 3);
  const mossGreen = qPaint('thatch', 0x568f48, 2, 2, 2);
  const pineLog = qPaint('timber', 0x5c3e26, 2, 2, 2);
  const splitWood = qPaint('endgrain', 0xc9a36b, 2, 2, 2);
  const birchWhite = qPaint('plaster', 0xe3ddd0, 3, 2, 3);
  const birchLenticel = qPaint('ashlar', 0x6e685f, 2, 1, 2);
  const peltFur = qPaint('fur', 0x9c6b43, 2, 2, 2);
  const saltJar = paint('glaze', 0x7aa399);
  const strikerIron = paint('metal', 0x4c545e);
  const campEmber = paint('glaze', 0xeb6e24);

  sculptPlinthMound(g, {
    cx: 92,
    cz: 86,
    rx: 82,
    rz: 76,
    baseH: 9,
    slopeH: 13,
    bedrockPaint: forestRock,
    soilPaint: forestLoam,
    topPaint: pineTurf,
    seed: 5.2,
  });

  // Protective mossy forest boulder outcrop rising at the windward -Z back of the lean-to
  g.ellipsoid(86, 36, 40, 36, 22, 16, forestRock);
  g.ellipsoid(86, 51, 41, 28, 7, 12, mossGreen);

  // Two front forked pine upright Y-posts (x=54 and x=118 at z=94, rising to ridgepole at y=86)
  for (const px of [54, 118]) {
    columnY(g, px, 19, 84, 94, 3.0, 3.0, pineLog);
    // Y-fork branches cradling the front ridgepole
    strand(g, [[px, 78, 94], [px - 4, 88, 94]], pineLog, 2.0);
    strand(g, [[px, 78, 94], [px + 4, 88, 94]], pineLog, 2.0);
  }
  // Horizontal pine ridgepole spanning x=48..124 at (y=86, z=94)
  g.sculptTaperedSpine([
    { x: 46, y: 86, z: 94, r: 2.8 },
    { x: 126, y: 86, z: 94, r: 2.6 },
  ], { colorFn: pineLog, stepsPerSeg: 24 });

  // 7 inclined pine roof rafters sloping from front ridgepole (y=86, z=94) down to rear ground anchor sill (y=24, z=44)
  g.sculptTaperedSpine([
    { x: 48, y: 24, z: 44, r: 2.8 },
    { x: 124, y: 24, z: 44, r: 2.8 },
  ], { colorFn: pineLog, stepsPerSeg: 20 });
  for (let rx = 50; rx <= 122; rx += 12) {
    strand(g, [[rx, 87, 96], [rx, 24, 43]], pineLog, 1.8);
  }

  // Overlapping thick pale birch-bark roof sheets (厚桦树皮) with dark horizontal lenticel markings & tie-down poles
  for (let z = 44; z <= 98; z += 1) {
    const t = (z - 44) / 54; // 0 at rear ground sill, 1 at front eave overhang
    const roofY = Math.round(26 + t * 63);
    const shingleStep = Math.floor(z / 11) % 2;
    for (let x = 47; x <= 125; x += 1) {
      const lenticel = (z % 7 === 0) && ((Math.floor(x / 4) + z) % 4 === 0);
      const mossEdge = z < 54 && ((x + z) % 4 < 2);
      const col = mossEdge ? mossGreen : lenticel ? birchLenticel : birchWhite;
      g.box(x, roofY, z, x, roofY + 2 + shingleStep, z, col);
    }
  }
  // Top binder poles lashed over the birch-bark roof
  for (const rx of [58, 86, 114]) {
    strand(g, [[rx, 90, 97], [rx, 28, 45]], pineLog, 1.2);
  }

  // Sheltered dry plank/earth floor inside lean-to + neatly stacked emergency firewood cord (柴堆整齐, x=58..82, z=58..74)
  g.box(54, 19, 54, 116, 21, 92, forestLoam);
  for (let row = 0; row < 4; row += 1) {
    for (let lx = 60; lx <= 78; lx += 5) {
      const ly = 23 + row * 4;
      for (let z = 58; z <= 73; z += 1) {
        g.ellipsoid(lx + (row % 2) * 2, ly, z, 2.1, 2.0, 1.0, z === 58 || z === 73 ? splitWood : pineLog);
      }
    }
  }

  // Hanging moisture-proof glazed salt jar & wrought-iron fire-striker suspended from ridgepole hooks!
  strand(g, [[86, 85, 93], [86, 72, 93]], strikerIron, 0.7);
  lathe(g, 86, 93, [[63, 3.2], [67, 4.6], [71, 3.5], [72, 2.4]], saltJar);
  strand(g, [[98, 85, 93], [98, 74, 93]], strikerIron, 0.7);
  // C-shaped iron fire-striker (火镰)
  g.box(95, 69, 92, 101, 74, 94, strikerIron);
  g.clearBox(97, 70, 92, 101, 72, 94);

  // Side timber A-frame pelt-drying rack (x=130..152, z=66..98) with stretched tawny fur pelt
  strand(g, [[134, 20, 68], [134, 62, 74]], pineLog, 1.8);
  strand(g, [[148, 20, 96], [148, 62, 90]], pineLog, 1.8);
  strand(g, [[133, 58, 72], [149, 58, 92]], pineLog, 1.6);
  strand(g, [[133, 28, 70], [149, 28, 94]], pineLog, 1.4);
  for (let s = 0; s <= 16; s += 1) {
    const u = s / 16;
    const px = Math.round(135 + u * 12);
    const pz = Math.round(74 + u * 16);
    const trim = Math.round(3 * Math.sin(u * Math.PI));
    g.box(px, 32 + trim, pz, px + 1, 55 - trim, pz + 1, peltFur);
  }

  // Foreground stone-bordered hunter campfire hearth at (92, 120)
  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    g.ellipsoid(
      Math.round(92 + Math.cos(a) * 9),
      21,
      Math.round(120 + Math.sin(a) * 9),
      2.8,
      2.2,
      2.8,
      forestRock
    );
  }
  strand(g, [[87, 21, 117], [97, 25, 123]], pineLog, 1.5);
  strand(g, [[97, 21, 117], [87, 25, 123]], pineLog, 1.5);
  g.ellipsoid(92, 22, 120, 4.2, 2.0, 4.2, campEmber, 'emissive_ember');

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 7. c8_lnd_megabeast_rib_slope (巨兽白骨坡)
 * Wind-swept steppe-badland slope out of which arches a colonnade of 6 colossal sun-bleached
 * fossil megabeast ribs & half-buried vertebral spine, mottled with green moss blotches and
 * sheltering an herb-gatherer's cold ash pit & woven herb basket beneath the bone vault.
 */
function buildMegabeastRibSlope(id, ctx) {
  const vs = 0.038;
  const g = grid(192, 136, 176, vs);

  const redBedrock = qPaint('ashlar', 0x663b29, 4, 2, 4);
  const steppeLoam = qPaint('plaster', 0x825a3c, 4, 2, 4);
  const savannaGrass = qPaint('thatch', 0x7d8748, 3, 2, 3);
  const boneIvory = qPaint('plaster', 0xe3dac6, 3, 2, 3);
  const boneWeathered = qPaint('plaster', 0xc4b89f, 3, 2, 3);
  const boneMarrow = qPaint('ashlar', 0x8f826d, 2, 2, 2);
  const boneMoss = qPaint('thatch', 0x587d3e, 2, 2, 2);
  const coldAsh = paint('plaster', 0x8a8c88);
  const herbBasket = qPaint('thatch', 0x9c7440, 2, 2, 2);

  // Sloped steppe hillside rising toward -Z (rear ridge higher than +Z foreground trail)
  for (let z = 8; z <= 168; z += 1) {
    for (let x = 8; x <= 184; x += 1) {
      const nx = (x - 96) / 87;
      const nz = (z - 88) / 79;
      if (nx * nx + nz * nz > 1.02) continue;
      const dome = Math.max(0, 1 - (nx * nx + nz * nz));
      const slopeRise = Math.round(((168 - z) / 160) * 18 * Math.pow(dome, 0.45));
      const h = Math.max(8, Math.round(11 + 10 * Math.pow(dome, 0.7) + slopeRise));
      g.box(x, 0, z, x, Math.max(4, h - 4), z, redBedrock);
      g.box(x, Math.max(5, h - 3), z, x, h - 2, z, steppeLoam);
      g.box(x, h - 1, z, x, h, z, savannaGrass);
    }
  }

  // Half-buried colossal fossilized vertebral ridge spine running along the upper slope (z ~ 50, x=36..158)
  for (let v = 0; v < 7; v += 1) {
    const vx = 42 + v * 18;
    const vy = 30 - Math.abs(v - 3);
    const vz = 50 + Math.round(4 * Math.sin(v * 0.6));
    g.ellipsoid(vx, vy, vz, 8, 7, 8, boneWeathered);
    // Dorsal neural spine process jutting upward
    g.sculptTaperedSpine([
      { x: vx, y: vy + 4, z: vz, r: 4.2 },
      { x: vx - 2, y: vy + 17, z: vz - 4, r: 2.2 },
    ], { colorFn: boneIvory, stepsPerSeg: 8 });
  }

  // 6 Colossal Sun-Bleached Megabeast Ribs arching high from the rear vertebral spine over the shaded slope!
  for (let i = 0; i < 6; i += 1) {
    const baseX = 44 + i * 20;
    const baseZ = 52 + Math.round(4 * Math.sin(i * 0.6));
    const archPeakY = 104 + (i === 2 || i === 3 ? 16 : i === 1 || i === 4 ? 8 : -2);
    // Rib 4 is anciently fractured near the upper tip for dramatic silhouette variety!
    const maxStep = i === 4 ? 21 : 28;
    const leanX = (i - 2.5) * 3.2;

    const pts = [];
    for (let s = 0; s <= maxStep; s += 1) {
      const t = s / 28; // 0 = vertebral socket at z=52, 1 = distal rib tip planted in front slope at z=126 (or broken tip)
      const rx = baseX + leanX * Math.sin(t * Math.PI * 0.85);
      const rz = baseZ + t * 74;
      const ry = 28 + Math.sin(Math.pow(t, 0.82) * Math.PI) * (archPeakY - 26) - t * 8;
      const radius = t < 0.08 ? 6.2 : 5.4 - t * 2.5;
      pts.push({ x: rx, y: Math.max(18, ry), z: rz, rx: radius * 0.85, ry: radius * 1.15, rz: radius });
    }
    g.sculptTaperedSpine(pts, {
      colorFn: (x, y, z) => {
        const mossSpot = (Math.floor(x / 5) + Math.floor(z / 5)) % 7 === 0 && y > 45;
        if (mossSpot) return boneMoss(x, y, z);
        return y < 44 ? boneWeathered(x, y, z) : boneIvory(x, y, z);
      },
      stepsPerSeg: 4,
    });
    if (i === 4) {
      // Fallen distal rib tip half-buried in the foreground grass directly below Rib 4
      g.sculptTaperedSpine([
        { x: baseX + 4, y: 20, z: 112, r: 3.4 },
        { x: baseX + 9, y: 18, z: 132, r: 2.2 },
      ], { colorFn: boneMarrow, stepsPerSeg: 10 });
    }
  }

  // Herb-gatherer's shaded rest camp beneath the tallest central ribs (x=92, z=90): cold ash hearth & woven herb basket
  for (let k = 0; k < 9; k += 1) {
    const a = (k / 9) * Math.PI * 2;
    g.ellipsoid(
      Math.round(92 + Math.cos(a) * 7.5),
      25,
      Math.round(90 + Math.sin(a) * 7.5),
      2.4,
      2.0,
      2.4,
      redBedrock
    );
  }
  g.ellipsoid(92, 24, 90, 5.2, 1.8, 5.2, coldAsh);

  // Woven herb-gatherer pannier basket brimming with green medicinal herbs at (108, 25, 86)
  lathe(g, 108, 86, [[23, 4.5], [28, 6.2], [33, 5.8]], herbBasket);
  g.ellipsoid(108, 34, 86, 5.2, 2.8, 5.2, boneMoss);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 8. c8_lnd_lightning_hollow_camphor (雷劈空心樟)
 * Millennial ancient camphor tree split open by lightning to reveal a charred hollow trunk refuge
 * large enough for two travelers, anchored by deep -0.45m asymmetric radiating camphor buttress
 * roots (zero coaster disk), while crooked living boughs support an airy multi-tiered emerald canopy.
 */
function buildLightningHollowCamphor(id, ctx) {
  const vs = 0.045;
  const sinkCells = 10;
  const g = grid(156, 126, 152, vs);

  const forestRock = calmPaint('ashlar', 0x4a5248, 10, 6, 10);
  const richLoam = calmPaint('plaster', 0x5e422b, 10, 6, 10);
  const mossTurf = calmPaint('thatch', 0x34612c, 10, 6, 10);
  const camphorBark = calmPaint('timber', 0x5c4330, 8, 8, 8);
  const barkRidge = calmPaint('timber', 0x785a42, 8, 8, 8);
  const charredWood = calmPaint('ashlar', 0x242221, 8, 8, 8);
  const emberBorder = calmPaint('timber', 0x453227, 8, 8, 8);

  const cx0 = 78;
  const cz0 = 76;

  // Star-shaped 7-spur subterranean root & mossy forest-rock claw base (4-cell quantized, minY = -0.45m <= -0.35m)
  const rootAngles = [0.18, 0.82, 2.02, 2.68, 3.42, 4.35, 5.38];
  const rootReaches = [48, 42, 46, 52, 44, 50, 45];
  for (let z = 16; z <= 136; z += 1) {
    for (let x = 16; x <= 140; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      const dx = qx - cx0;
      const dz = qz - cz0;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      let spurScore = 1 - r / 24;
      for (let k = 0; k < rootAngles.length; k += 1) {
        const da = Math.abs(Math.atan2(Math.sin(ang - rootAngles[k]), Math.cos(ang - rootAngles[k])));
        if (da < 0.34) {
          const along = 1 - r / rootReaches[k];
          const across = 1 - da / 0.34;
          const sVal = Math.min(along, across * 0.95);
          if (sVal > spurScore) spurScore = sVal;
        }
      }
      if (spurScore <= 0) continue;
      const h = 5 + Math.min(2, Math.floor(spurScore * 3)) * 3;
      fillCol(g, x, 0, Math.max(2, h - 4), z, forestRock);
      fillCol(g, x, Math.max(3, h - 3), Math.max(3, h - 2), z, richLoam);
      fillCol(g, x, Math.max(4, h - 1), h, z, mossTurf);
    }
  }

  // 7 gnarled camphor buttress roots arching from subterranean spurs into the trunk wall
  for (let k = 0; k < rootAngles.length; k += 1) {
    const a = rootAngles[k];
    const reach = rootReaches[k] - 6;
    const p = (rad, y) => ({
      x: Math.round((cx0 + rad * Math.cos(a)) / 2) * 2,
      y,
      z: Math.round((cz0 + rad * Math.sin(a)) / 2) * 2,
    });
    fillSpine(
      g,
      [
        { ...p(reach, 4), rx: 3.0, ry: 4.0, rz: 3.0 },
        { ...p(reach * 0.60, 12), rx: 3.6, ry: 4.5, rz: 3.6 },
        { ...p(16, 20), rx: 4.2, ry: 5.0, rz: 4.2 },
      ],
      k % 2 === 0 ? camphorBark : barkRidge,
      7
    );
  }

  // Monumental ancient hollow camphor trunk (y=10..62, 2-cell quantized wall facets for crisp bark plates)
  for (let y = 10; y <= 62; y += 1) {
    const yBand = Math.floor(y / 6) * 6;
    const t = (yBand - 10) / 52;
    const outerR = 18.5 - t * 4.0;
    const innerR = y < 56 ? 10.2 - t * 2.0 : 0;
    for (let dz = -20; dz <= 20; dz += 1) {
      const qz = Math.floor(dz / 2) * 2;
      for (let dx = -20; dx <= 20; dx += 1) {
        const qx = Math.floor(dx / 2) * 2;
        const ang = Math.atan2(qz, qx);
        const r = Math.hypot(qx, qz);
        if (r > outerR || r < innerR) continue;

        // Wide diagonal lightning strike split opening along front (+Z/+X, ang ~ 1.30 rad)
        const cleftCenter = 1.30 - t * 0.28;
        const angDist = Math.abs(Math.atan2(Math.sin(ang - cleftCenter), Math.cos(ang - cleftCenter)));
        const cleftHalf = 0.56 - t * 0.12;
        if (y >= 13 && angDist < cleftHalf) continue;

        let col;
        if (r < innerR + 2.2 || angDist < cleftHalf + 0.16) {
          col = Math.floor(y / 8) % 3 === 0 ? emberBorder : charredWood;
        } else {
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          col = sector % 2 === 0 ? barkRidge : camphorBark;
        }
        setCell(g, cx0 + dx, y, cz0 + dz, col);
      }
    }
  }

  // Dry wood-chip refuge floor inside hollow trunk + jagged lightning-splintered deadwood spire
  columnY(g, cx0, 10, 12, cz0, 11, 11, emberBorder);
  fillSpine(
    g,
    [
      { x: cx0 + 11, y: 54, z: cz0 + 4, r: 3.4 },
      { x: cx0 + 15, y: 70, z: cz0 + 6, r: 2.2 },
      { x: cx0 + 18, y: 84, z: cz0 + 8, r: 1.2 },
    ],
    charredWood,
    8
  );

  // 4-cell LOD1-aligned emerald camphor canopy pads (12x6x12 macro-tone clusters)
  const leafPalette = [0x245224, 0x336e2f, 0x488c3d, 0x62ab4d, 0x82c763];
  const leafPainter = (tipY) => (u, v, w) => {
    const ku = Math.floor(u / 12);
    const kw = Math.floor(w / 12);
    const kv = Math.floor((v - tipY + 6) / 6);
    const idx = Math.min(4, Math.max(0, kv + ((ku + kw) & 1)));
    return leafPalette[idx];
  };

  function stampCanopyCloud(fx, fy, fz, rx, ry, rz, painter) {
    const cx = Math.round(fx / 2) * 2;
    const cy = Math.round(fy / 2) * 2;
    const cz = Math.round(fz / 2) * 2;
    for (let dy = -ry; dy <= ry; dy += 1) {
      const yStep = Math.floor((dy + ry) / 4) * 4 - ry;
      const ny = yStep / ry;
      const sliceScale = Math.sqrt(Math.max(0.18, 1 - ny * ny));
      const curRx = Math.max(4, Math.round((rx * sliceScale) / 4) * 4);
      const curRz = Math.max(4, Math.round((rz * sliceScale) / 4) * 4);
      for (let dz = -curRz; dz <= curRz; dz += 1) {
        const qz = Math.floor(dz / 4) * 4;
        for (let dx = -curRx; dx <= curRx; dx += 1) {
          const qx = Math.floor(dx / 4) * 4;
          if ((qx * qx) / (curRx * curRx + 1) + (qz * qz) / (curRz * curRz + 1) <= 1.0) {
            setCell(g, cx + dx, cy + dy, cz + dz, painter);
          }
        }
      }
    }
  }

  // 7 sweeping golden-angle living camphor boughs & airy multi-tiered emerald canopy pads
  for (let i = 0; i < 7; i += 1) {
    const a = i * 2.39996 + 0.25;
    const reach = 50 - (i % 2) * 4;
    const endY = 78 + i * 4;
    const pt = (rad, h, lat = 0) => [
      Math.round((cx0 + rad * Math.cos(a) - lat * Math.sin(a)) / 2) * 2,
      Math.round(h / 2) * 2,
      Math.round((cz0 + rad * Math.sin(a) + lat * Math.cos(a)) / 2) * 2,
    ];
    const rootY = 48 + (i % 3) * 3;
    const p0 = pt(11, rootY, 0);
    const p1 = pt(reach * 0.50, endY - 14, -4);
    const p2 = pt(reach * 0.82, endY - 6, 4);
    const p3 = pt(reach, endY, 0);
    fillSpine(
      g,
      [
        { x: p0[0], y: p0[1], z: p0[2], r: 3.0 },
        { x: p1[0], y: p1[1], z: p1[2], r: 2.5 },
        { x: p2[0], y: p2[1], z: p2[2], r: 2.0 },
        { x: p3[0], y: p3[1], z: p3[2], r: 1.5 },
      ],
      camphorBark,
      6
    );

    for (const s of [-1, 1]) {
      const tip = pt(reach + s * 4, endY + s * 2, s * 10);
      fillStrand(g, [p2, tip], barkRidge, 1.3);
      stampCanopyCloud(tip[0], Math.min(114, tip[1] + 2), tip[2], 13, 5, 12, leafPainter(tip[1]));
    }
  }

  // Upper asymmetric crown canopy pads with open lateral skylight breathing gaps
  for (let c = 0; c < 4; c += 1) {
    const ca = c * 1.57 + 0.4;
    const fx = Math.round(cx0 + Math.cos(ca) * 14);
    const fz = Math.round(cz0 + Math.sin(ca) * 14);
    stampCanopyCloud(fx, 110 + (c % 2) * 4, fz, 14, 5, 13, leafPainter(108));
  }

  return finalizeSubmergedFlora(id, g, ctx, vs, sinkCells);
}

/**
 * 9. c8_lnd_vine_hermit_grotto (藤蔓隐士洞)
 * Creek-gorge sandstone bluff carved with a dry shallow hermit grotto half-veiled by hanging
 * evergreen ivy vine curtains & a spring water trickle, furnished inside with a flat stone
 * alchemy bench holding a ceramic herb mortar & pestle, dried mushrooms, and a lit candle stub.
 */
function buildVineHermitGrotto(id, ctx) {
  const vs = 0.038;
  const g = grid(184, 138, 170, vs);

  const bluffDark = qPaint('ashlar', 0x4b5449, 4, 2, 4);
  const sandstoneMid = qPaint('ashlar', 0x7a8070, 3, 2, 3);
  const sandstoneWarm = qPaint('plaster', 0x9c9881, 3, 2, 3);
  const gorgeMoss = qPaint('thatch', 0x3b6e34, 3, 2, 3);
  const ivyBright = paint('thatch', 0x5c9e4a);
  const ivyDeep = paint('thatch', 0x2c5927);
  const springWater = qPaint('glaze', 0x4aa8b5, 3, 2, 3);
  const potteryMortar = paint('tile', 0x8f5b3c);
  const mushroomCap = paint('plaster', 0xb88b58);
  const candleWax = paint('plaster', 0xf0e6c8);
  const candleFlame = paint('glaze', 0xffb338);

  sculptPlinthMound(g, {
    cx: 92,
    cz: 85,
    rx: 83,
    rz: 76,
    baseH: 10,
    slopeH: 12,
    bedrockPaint: bluffDark,
    soilPaint: sandstoneMid,
    topPaint: gorgeMoss,
    seed: 7.2,
  });

  // Stratified sandstone gorge bluff rising across the rear two-thirds (z=14..108, y=16..132)
  for (let y = 16; y <= 132; y += 1) {
    const t = (y - 16) / 116;
    const halfW = Math.round(74 - t * 22);
    for (let x = 92 - halfW; x <= 92 + halfW; x += 1) {
      const browJut = y > 82 && y < 108 ? 8 : 0;
      const curveBack = Math.round(Math.pow((x - 92) / Math.max(1, halfW), 2) * 24);
      const frontZ = Math.min(116, 102 + browJut - Math.round(t * 18) - curveBack + Math.round(3 * Math.sin(x * 0.08 + Math.floor(y / 9))));
      const backZ = 16;
      if (frontZ <= backZ) continue;
      const col =
        y > 125
          ? gorgeMoss
          : Math.floor(y / 11) % 3 === 0
            ? sandstoneWarm
            : sandstoneMid;
      g.box(x, y, backZ, x, y, frontZ, col);
    }
  }

  // Carve the vaulted dry shallow hermit grotto chamber facing +Z (center x=88, z=50..108, y=22..84)
  for (let z = 48; z <= 114; z += 1) {
    const depthFrac = Math.max(0, (110 - z) / 62); // 0 at mouth, 1 at rear cave wall
    const archW = Math.round(34 * Math.sqrt(Math.max(0.15, 1 - depthFrac * 0.55)));
    const archH = Math.round(58 * Math.sqrt(Math.max(0.2, 1 - depthFrac * 0.48)));
    for (let dx = -archW; dx <= archW; dx += 1) {
      const domeTop = 22 + Math.round(archH * Math.sqrt(Math.max(0, 1 - (dx * dx) / (archW * archW + 1))));
      if (domeTop > 23) {
        g.clearBox(88 + dx, 23, z, 88 + dx, domeTop, z);
      }
    }
  }
  // Level swept sandstone grotto floor & entrance stepping stones
  g.box(56, 20, 50, 120, 22, 112, sandstoneWarm);
  g.box(74, 19, 113, 102, 21, 128, bluffDark);

  // Dressed sandstone hermit alchemy table inside grotto (x=74..102, z=62..76, y=23..39)
  g.box(76, 23, 64, 81, 36, 74, bluffDark);
  g.box(95, 23, 64, 100, 36, 74, bluffDark);
  g.box(73, 37, 61, 103, 40, 77, sandstoneWarm);

  // 1) Coarse ceramic herb mortar & angled pestle on left of stone bench
  lathe(g, 81, 69, [[41, 3.6], [44, 5.0], [47, 4.6]], potteryMortar);
  g.clearBox(79, 45, 67, 83, 48, 71);
  strand(g, [[81, 44, 69], [85, 51, 72]], sandstoneWarm, 1.0);

  // 2) Sun-dried medicinal forest mushrooms arranged on woven mat in center of stone bench
  for (const [mx, mz, r] of [
    [90, 67, 2.8],
    [94, 71, 2.4],
    [89, 73, 2.2],
  ]) {
    columnY(g, mx, 41, 43, mz, 1.0, 1.0, candleWax);
    g.ellipsoid(mx, 44, mz, r, 1.6, r, mushroomCap);
  }

  // 3) Half-burned beeswax candle stub & warm glowing flame on right corner of bench
  columnY(g, 99, 41, 47, 67, 1.8, 1.8, candleWax);
  g.box(99, 48, 67, 100, 51, 68, candleFlame, 'emissive_candle');

  // Evergreen ivy vine curtain strands hanging from the grotto brow overhang (leaving central view into the lit bench!)
  const vineDrops = [
    [58, 80, 104, 52],
    [64, 83, 106, 46],
    [70, 85, 107, 34],
    [76, 86, 108, 22],
    [102, 86, 107, 26],
    [108, 84, 106, 42],
    [114, 81, 104, 50],
  ];
  for (let vi = 0; vi < vineDrops.length; vi += 1) {
    const [vx, vy, vz, len] = vineDrops[vi];
    strand(
      g,
      [
        [vx, vy, vz],
        [vx + (vi % 2 === 0 ? 1 : -1), vy - Math.floor(len * 0.5), vz + 1],
        [vx, vy - len, vz + 1],
      ],
      vi % 2 === 0 ? ivyBright : ivyDeep,
      1.6
    );
  }

  // Thin mountain spring water thread trickling down the right rock wall into a mossy stone catch-basin
  strand(
    g,
    [
      [130, 96, 86],
      [131, 58, 92],
      [132, 23, 98],
    ],
    springWater,
    1.6,
    'translucent_water'
  );
  columnY(g, 132, 19, 25, 100, 11, 9, bluffDark);
  columnY(g, 132, 22, 25, 100, 8, 6.5, springWater, 'translucent_water');

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 10. c8_lnd_boulder_windbreak_hollow (乱石避风坳)
 * Four massive tumbled highland granite boulders wedged together into a natural windproof bivouac
 * rock hollow with deep -0.44m subterranean bedrock roots (fixing flora_slope_root_gap, zero coaster disk),
 * charcoal-drawn spring-water arrow glyph on the inner stone face, stacked firewood, hearth & pack.
 */
function buildBoulderWindbreakHollow(id, ctx) {
  const vs = 0.040;
  const sinkCells = 11;
  const g = grid(164, 118, 154, vs);

  const talusDark = calmPaint('ashlar', 0x4a4d54, 8, 5, 8);
  const graniteMid = calmPaint('ashlar', 0x6e727a, 7, 5, 7);
  const granitePale = calmPaint('ashlar', 0x91969e, 7, 5, 7);
  const highlandMoss = calmPaint('thatch', 0x4b6e3b, 7, 4, 7);
  const lichenGold = calmPaint('tile', 0x9ca64b, 5, 4, 5);
  const charcoalBlack = calmPaint('ashlar', 0x1f2024, 3, 3, 3);
  const campWood = calmPaint('timber', 0x63462d, 4, 3, 4);
  const packCanvas = calmPaint('silk', 0x8c6d46, 4, 3, 4);

  // 4-spur horseshoe granite bedrock root mass (y=0 is -0.44m <= -0.35m, deep lee concavity on +Z -> disk() iou < 0.68)
  const rockSpurs = [
    [82, 42, 34, 24], // North rear monolith bedrock root
    [44, 70, 26, 28], // West windward slab bedrock root
    [120, 68, 26, 28], // East windward slab bedrock root
    [54, 44, 22, 20], // NW wedge spur
    [82, 86, 24, 26], // Sheltered bivouac gravel floor apron
  ];
  for (let z = 14; z <= 136; z += 1) {
    for (let x = 14; x <= 150; x += 1) {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      let best = -1;
      for (let s = 0; s < rockSpurs.length; s += 1) {
        const [sx, sz, srx, srz] = rockSpurs[s];
        const dx = (qx - sx) / srx;
        const dz = (qz - sz) / srz;
        const val = 1 - (dx * dx + dz * dz);
        if (val > best) best = val;
      }
      if (best <= 0) continue;
      const tier = Math.min(3, Math.floor(best * 4));
      const h = 11 + tier * 3;
      fillCol(g, x, 0, h - 4, z, talusDark);
      fillCol(g, x, h - 3, h - 2, z, graniteMid);
      fillCol(g, x, h - 1, h, z, highlandMoss);
    }
  }

  // Angular block-stepped granite megaboulder builder (quantized 2x2x2 block facets for crisp boulder cleavage)
  function sculptFacetedMegaboulder({ x0, y0, z0, x1, y1, z1, r0, r1, colFn }) {
    const steps = 12;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = Math.round((x0 + (x1 - x0) * t) / 2) * 2;
      const cy = Math.round((y0 + (y1 - y0) * t) / 2) * 2;
      const cz = Math.round((z0 + (z1 - z0) * t) / 2) * 2;
      const r = r0 + (r1 - r0) * t;
      const rx = Math.max(4, Math.round(r * 1.08));
      const ry = Math.max(4, Math.round(r * 0.88));
      const rz = Math.max(4, Math.round(r * 0.96));
      for (let dy = -ry; dy <= ry; dy += 1) {
        const qy = Math.floor(dy / 2) * 2;
        for (let dz = -rz; dz <= rz; dz += 1) {
          const qz = Math.floor(dz / 2) * 2;
          for (let dx = -rx; dx <= rx; dx += 1) {
            const qx = Math.floor(dx / 2) * 2;
            const oct =
              (qx * qx) / (rx * rx) +
              (qy * qy) / (ry * ry) +
              (qz * qz) / (rz * rz);
            if (oct <= 1.0) {
              setCell(g, cx + dx, cy + dy, cz + dz, colFn);
            }
          }
        }
      }
    }
  }

  // 4 huge leaning granite megaboulders wedged into a windproof highland bivouac hollow
  sculptFacetedMegaboulder({ x0: 82, y0: 26, z0: 42, x1: 82, y1: 94, z1: 60, r0: 27, r1: 17, colFn: graniteMid });
  sculptFacetedMegaboulder({ x0: 44, y0: 24, z0: 70, x1: 66, y1: 88, z1: 64, r0: 24, r1: 15, colFn: granitePale });
  sculptFacetedMegaboulder({ x0: 120, y0: 24, z0: 68, x1: 98, y1: 86, z1: 64, r0: 24, r1: 15, colFn: granitePale });
  sculptFacetedMegaboulder({ x0: 52, y0: 22, z0: 44, x1: 68, y1: 76, z1: 52, r0: 19, r1: 13, colFn: talusDark });

  // Carve crisp sheltered flat-floored windbreak hollow inside (x=62..102, z=58..108, y=20..58)
  for (let z = 60; z <= 110; z += 1) {
    const t = Math.max(0, (104 - z) / 44);
    const hw = Math.round(20 - t * 4);
    const hh = Math.round(38 - t * 8);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const top = 19 + Math.round(hh * Math.sqrt(Math.max(0, 1 - (dx * dx) / (hw * hw + 1))));
      g.clearBox(82 + dx, 20, z, 82 + dx, top, z);
    }
  }

  // Smooth flat granite slab rear inner wall at z=57..59 for the charcoal water-source arrow glyph
  fillBox(g, 68, 19, 57, 96, 50, 59, granitePale);
  // Bold charcoal-drawn directional water arrow & wave lines on the inner boulder face
  fillBox(g, 74, 36, 60, 88, 38, 60, charcoalBlack);
  fillStrand(g, [[84, 42, 60], [90, 37, 60], [84, 32, 60]], charcoalBlack, 0.9);
  fillStrand(g, [[74, 30, 60], [78, 31, 60], [82, 29, 60]], charcoalBlack, 0);

  // Moss & golden alpine lichen caps on outer boulder crests + talus scree blocks anchored to bedrock
  fillEllipsoid(g, 82, 102, 58, 12, 3.5, 10, highlandMoss);
  fillEllipsoid(g, 63, 94, 64, 9.5, 3.0, 8.5, lichenGold);
  fillEllipsoid(g, 101, 92, 64, 9.5, 3.0, 8.5, highlandMoss);
  for (const [sx, sz, r] of [
    [28, 86, 8.5],
    [136, 84, 9.0],
    [126, 46, 8.0],
  ]) {
    fillEllipsoid(sx >= 0 ? g : g, sx, 16, sz, r * 1.15, r * 0.7, r, talusDark);
  }

  // Sheltered sandy gravel floor inside hollow + bivouac firewood bundle, cold stone hearth & canvas pack
  fillBox(g, 64, 17, 60, 100, 19, 104, talusDark);
  for (let lx = 67; lx <= 73; lx += 3) {
    fillStrand(g, [[lx, 20, 67], [lx, 20, 78]], campWood, 1.2);
    fillStrand(g, [[lx + 1, 22, 68], [lx + 1, 22, 77]], campWood, 1.1);
  }
  fillEllipsoid(g, 84, 20, 83, 5.5, 1.8, 5.5, graniteMid);
  fillEllipsoid(g, 84, 21, 83, 3.4, 1.3, 3.4, charcoalBlack);
  fillBox(g, 91, 20, 67, 98, 26, 76, packCanvas);

  return finalizeSubmergedFlora(id, g, ctx, vs, sinkCells);
}

/**
 * 11. c8_lnd_crevasse_blue_ice_cave (冰裂蓝雪洞)
 * Glacier compression crevasse opening into a stepped translucent sapphire-and-cyan blue-ice cavern
 * capped by thick wind-carved white snowdrifts, faceted ice ribs & icicles, with an expedition's
 * curved birchwood sled runner board and glowing storm oil-lantern left at the sheltered mouth.
 */
function buildCrevasseBlueIceCave(id, ctx) {
  const vs = 0.038;
  const g = grid(188, 138, 174, vs);

  const subGlacialRock = qPaint('ashlar', 0x343e4a, 4, 2, 4);
  const abyssBlueIce = qPaint('glaze', 0x1f5c87, 3, 3, 3);
  const sapphireIce = qPaint('glaze', 0x3c8ab8, 3, 3, 3);
  const cyanFrostIce = qPaint('glaze', 0x7bc7e8, 3, 3, 3);
  const snowPack = qPaint('plaster', 0xe3eff7, 4, 2, 4);
  const snowShade = qPaint('plaster', 0xb8d1e3, 4, 2, 4);
  const birchSled = qPaint('timber', 0xa87d51, 2, 2, 2);
  const lanternBrass = paint('metal', 0xc4953f);
  const lanternGlow = paint('glaze', 0xffb845);

  // Glacial apron & snow-packed moraine forecourt (y=0..22)
  sculptPlinthMound(g, {
    cx: 94,
    cz: 87,
    rx: 84,
    rz: 78,
    baseH: 10,
    slopeH: 11,
    bedrockPaint: subGlacialRock,
    soilPaint: sapphireIce,
    topPaint: snowPack,
    seed: 9.3,
  });

  // Stepped glacier compression massif rising across z=14..116 up to y=132 with oblique crevasse strata planes!
  for (let y = 16; y <= 132; y += 1) {
    const t = (y - 16) / 116;
    const halfW = Math.round(76 - t * 24);
    for (let x = 94 - halfW; x <= 94 + halfW; x += 1) {
      // Stepped glacial serac benches every 18 voxels in height
      const seracStep = Math.floor(y / 18) * 4;
      const wingCurve = Math.round(Math.pow((x - 94) / Math.max(1, halfW), 2) * 18);
      const frontZ = Math.min(118, 112 - seracStep - wingCurve + Math.round(3 * Math.sin(x * 0.07 + t * 4)));
      const backZ = 16;
      if (frontZ <= backZ) continue;

      // Thick insulating white snowdrift mantle on top 16 voxels of glacier & serac shelves, translucent blue ice below!
      const isSnowCap = y > 114 || (y % 18 >= 15 && frontZ - backZ > 10);
      const strataDiag = Math.floor((x * 0.6 + y) / 11) % 3;
      const col = isSnowCap
        ? (y % 2 === 0 ? snowPack : snowShade)
        : strataDiag === 0
          ? abyssBlueIce
          : strataDiag === 1
            ? sapphireIce
            : cyanFrostIce;
      const mat = isSnowCap ? 1 : 'translucent_water';
      g.box(x, y, backZ, x, y, frontZ, col, mat);
    }
  }

  // Carve the jagged arched crevasse blue-ice cave portal & stepped inner ice chamber (center x=94, z=40..120, y=21..88)
  for (let z = 38; z <= 120; z += 1) {
    const depthT = Math.max(0, (114 - z) / 76);
    // Crevasse leans slightly right toward apex like a true compression glacier fracture!
    const archHalfW = Math.round(28 * (1 - depthT * 0.48));
    const archH = Math.round(66 * (1 - depthT * 0.42));
    for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
      const leanShift = Math.round((dx / Math.max(1, archHalfW)) * 4);
      const gothicPeak = 21 + Math.round(archH * (1 - Math.pow(Math.abs(dx) / (archHalfW + 1), 1.35))) + leanShift;
      if (gothicPeak > 22) {
        g.clearBox(94 + dx, 22, z, 94 + dx, gothicPeak, z);
      }
    }
  }

  // Translucent cyan-blue stepped ice floor inside cavern + hanging blue icicle stalactites along portal brow!
  g.box(66, 18, 40, 122, 21, 114, cyanFrostIce, 'translucent_water');
  for (const [ix, iy, iz, drop] of [
    [76, 72, 104, 14],
    [84, 80, 106, 17],
    [94, 85, 107, 13],
    [104, 81, 106, 16],
    [112, 73, 104, 12],
  ]) {
    g.sculptTaperedSpine([
      { x: ix, y: iy, z: iz, r: 2.4 },
      { x: ix, y: iy - drop, z: iz, r: 0.8 },
    ], { colorFn: cyanFrostIce, matKey: 'translucent_water', stepsPerSeg: 8 });
  }

  // Expedition relics sheltered at the right portal ice wall (x=118..134, z=104..128):
  // 1) Curved birchwood sled runner board (桦木雪橇板) leaned upright against the glacier flank
  for (let sy = 21; sy <= 62; sy += 1) {
    const t = (sy - 21) / 41;
    const tipCurl = t > 0.78 ? Math.round(Math.pow((t - 0.78) / 0.22, 1.8) * 7) : 0;
    const sz = 114 - Math.round(t * 7) + tipCurl;
    g.box(122, sy, sz, 131, sy, sz + 2, birchSled);
  }
  // Sled cross-cleats
  g.box(122, 30, 112, 131, 32, 115, subGlacialRock);
  g.box(122, 46, 109, 131, 48, 112, subGlacialRock);

  // 2) Brass-framed storm oil lantern (防风油灯) glowing warmly on the snow ledge at (114, 21, 118)
  columnY(g, 114, 21, 24, 118, 3.8, 3.8, lanternBrass);
  columnY(g, 114, 24, 31, 118, 3.0, 3.0, lanternGlow, 'emissive_lantern');
  columnY(g, 114, 31, 34, 118, 4.0, 4.0, lanternBrass);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 12. c8_lnd_basalt_pillar_cluster (玄武石柱群)
 * Stepped interlocking hexagonal iron-black columnar basalt pillars rising from a steaming mossy
 * volcanic spring terrace, dusted with rime frost & rust-red alpine lichen on the flat column caps,
 * and topped by a mountain scout's brass spyglass on an oak tripod.
 */
function buildBasaltPillarCluster(id, ctx) {
  const vs = 0.038;
  const g = grid(186, 144, 176, vs);

  const basaltBlack = qPaint('ashlar', 0x23262c, 3, 3, 3);
  const basaltIron = qPaint('ashlar', 0x353942, 3, 3, 3);
  const basaltSlate = qPaint('ashlar', 0x4d525e, 3, 3, 3);
  const rimeFrost = qPaint('plaster', 0xcbd8e6, 3, 2, 3);
  const redLichen = qPaint('tile', 0x9c422d, 2, 2, 2);
  const springMoss = qPaint('thatch', 0x4f6e3b, 3, 2, 3);
  const mossPool = qPaint('glaze', 0x368594, 4, 2, 4);
  const tripodOak = paint('timber', 0x69482e);
  const spyglassBrass = paint('metal', 0xd4a43b);

  // Volcanic basalt shelf & foreground moss-rimmed spring pool (y=0..18)
  for (let z = 10; z <= 166; z += 1) {
    for (let x = 10; x <= 176; x += 1) {
      const nx = (x - 93) / 82;
      const nz = (z - 88) / 77;
      if (nx * nx + nz * nz > 1.02) continue;

      const inPool = Math.hypot((x - 114) / 36, (z - 122) / 24) < 1.0;
      if (inPool) {
        g.box(x, 0, z, x, 9, z, basaltBlack);
        g.box(x, 10, z, x, 16, z, mossPool, 'translucent_water');
      } else {
        const h = 16 + Math.round(5 * (1 - (nx * nx + nz * nz)) + 1.5 * Math.sin(x * 0.08 + z * 0.08));
        g.box(x, 0, z, x, h - 2, z, basaltBlack);
        g.box(x, h - 1, z, x, h, z, z > 102 ? springMoss : basaltIron);
      }
    }
  }

  // Honeycomb axial lattice of 27 interlocking hexagonal basalt columns stepping up to a high scout lookout table!
  const hexR = 12.5;
  const dxStep = hexR * 1.52;
  const dzStep = hexR * 1.74;
  for (let row = -2; row <= 2; row += 1) {
    for (let colIdx = -2; colIdx <= 2; colIdx += 1) {
      const cx = Math.round(86 + colIdx * dxStep);
      const cz = Math.round(78 + row * dzStep + ((colIdx & 1) ? dzStep * 0.5 : 0));
      // Skip foreground-right hexes where the mossy spring pool lies
      if (cx > 96 && cz > 100) continue;

      const distPeak = Math.hypot(colIdx + 0.4, row + 0.4);
      let topY;
      if (colIdx === 0 && row === 0) {
        topY = 122; // Broad flat lookout perch platform!
      } else if (colIdx === -1 && row === -1) {
        topY = 132; // Tallest flanking windbreak basalt pinnacle
      } else {
        topY = Math.max(
          26,
          Math.round(114 - distPeak * 28 + 11 * Math.sin(colIdx * 2.1 - row * 1.7))
        );
      }

      const bodyPaint =
        (colIdx + row * 2 + 10) % 3 === 0
          ? basaltBlack
          : (colIdx + row * 2 + 10) % 3 === 1
            ? basaltIron
            : basaltSlate;
      hexPrismY(g, cx, 12, topY - 2, cz, hexR - 0.5, bodyPaint);

      // Flat joint cap dusted with either pale rime frost, hardy rust-red alpine moss, or clean slate
      const capKind = (colIdx * 3 + row * 5 + 20) % 4;
      const capPaint =
        capKind === 0
          ? redLichen
          : capKind === 1 && topY > 75
            ? rimeFrost
            : topY < 45
              ? springMoss
              : basaltSlate;
      hexPrismY(g, cx, topY - 1, topY, cz, hexR - 1.0, capPaint);
    }
  }

  // Scout's oak tripod & brass spyglass telescope mounted atop the central flat lookout column (86, 122, 78)
  const lx = 86;
  const ly = 122;
  const lz = 78;
  strand(g, [[lx - 6, ly, lz - 5], [lx, ly + 13, lz]], tripodOak, 1.0);
  strand(g, [[lx + 6, ly, lz - 5], [lx, ly + 13, lz]], tripodOak, 1.0);
  strand(g, [[lx, ly, lz + 7], [lx, ly + 13, lz]], tripodOak, 1.0);
  // Brass spyglass barrel aimed toward the southern horizon (+Z/+X)
  g.sculptTaperedSpine([
    { x: lx - 2, y: ly + 13, z: lz - 6, r: 1.5 },
    { x: lx + 3, y: ly + 15, z: lz + 9, r: 2.3 },
  ], { colorFn: spyglassBrass, stepsPerSeg: 10 });

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 13. c8_lnd_sulfur_fumarole_vent (硫烟地热口)
 * Charred volcanic basalt fumarole fissures encrusted in bright canary-yellow & amber crystalline
 * brimstone shells, venting sculpted billowing white steam plumes, with a traveler's downwind
 * flat warming boulder, ration skewers, and frost-stiff leather boots drying nearby.
 */
function buildSulfurFumaroleVent(id, ctx) {
  const vs = 0.038;
  const g = grid(186, 124, 176, vs);

  const ashBasalt = qPaint('ashlar', 0x26282e, 4, 2, 4);
  const scoriaMid = qPaint('ashlar', 0x3d3b38, 3, 2, 3);
  const sulfurBright = qPaint('plaster', 0xebca28, 3, 2, 3);
  const sulfurGold = qPaint('tile', 0xc9961e, 2, 2, 2);
  const sulfurPale = qPaint('plaster', 0xf5e878, 2, 2, 2);
  const ventGlow = paint('glaze', 0xeb6520);
  const steamWhite = qPaint('plaster', 0xebf2f5, 3, 3, 3);
  const steamMist = qPaint('plaster', 0xcad6de, 3, 3, 3);
  const bootLeather = qPaint('silk', 0x6b442b, 2, 2, 2);
  const rationBread = paint('plaster', 0xc99b59);

  sculptPlinthMound(g, {
    cx: 93,
    cz: 88,
    rx: 84,
    rz: 78,
    baseH: 10,
    slopeH: 13,
    bedrockPaint: ashBasalt,
    soilPaint: scoriaMid,
    topPaint: ashBasalt,
    seed: 2.9,
  });

  // Helper to sculpt a sulfur-encrusted volcanic fumarole chimney mound & rising white steam plume connected directly out of vent throat!
  function sculptFumaroleCone({ cx, cz, rx, rz, h, steamTopY, driftX }) {
    for (let dy = 0; dy <= h; dy += 1) {
      const t = dy / h;
      const curRx = rx * (1 - 0.62 * Math.pow(t, 0.9));
      const curRz = rz * (1 - 0.62 * Math.pow(t, 0.9));
      const throatR = t > 0.45 ? curRx * 0.42 : 0;
      const y = 18 + dy;
      for (let dz = -Math.ceil(curRz) - 2; dz <= Math.ceil(curRz) + 2; dz += 1) {
        for (let dx = -Math.ceil(curRx) - 2; dx <= Math.ceil(curRx) + 2; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const crag = 1 + 0.1 * Math.sin(ang * 5 + dy * 0.15);
          const norm = Math.hypot(dx / curRx, dz / curRz) / crag;
          if (norm > 1.0) continue;
          const dist = Math.hypot(dx, dz);
          if (dist < throatR) continue;

          // Bright yellow crystalline sulfur needle crust encrusting upper crater & radial vent cracks
          const sulfurStreak = t > 0.58 || (t > 0.25 && Math.sin(ang * 6 + t * 3) > 0.45);
          const col =
            dist < throatR + 1.8 && t > 0.5
              ? sulfurPale
              : sulfurStreak
                ? (dy % 5 < 3 ? sulfurBright : sulfurGold)
                : scoriaMid;
          setCell(g, cx + dx, y, cz + dz, col);
        }
      }
    }
    // Deep geothermal heat glow at throat base + continuous billowing white geothermal steam column rising from throat!
    g.ellipsoid(cx, 18 + Math.floor(h * 0.52), cz, rx * 0.26, 3, rz * 0.26, ventGlow, 'emissive_vent');

    const puffs = 9;
    for (let p = 0; p < puffs; p += 1) {
      const pt = p / (puffs - 1);
      const px = Math.round(cx + driftX * Math.pow(pt, 1.2));
      const py = Math.round(18 + h - 6 + pt * (steamTopY - (18 + h - 6)));
      const pz = Math.round(cz + pt * 8);
      const pr = 6.5 + pt * 7.5;
      g.ellipsoid(px, py, pz, pr * 1.15, pr * 0.85, pr, p % 2 === 0 ? steamWhite : steamMist);
    }
  }

  // Primary main geothermal sulfur fumarole mound & secondary flanking vent fissure
  sculptFumaroleCone({ cx: 78, cz: 74, rx: 34, rz: 30, h: 42, steamTopY: 114, driftX: 16 });
  sculptFumaroleCone({ cx: 122, cz: 62, rx: 22, rz: 20, h: 28, steamTopY: 88, driftX: 10 });

  // Glowing yellow sulfur-crusted ground fissure linking the two geothermal vents
  strand(g, [[98, 22, 70], [110, 22, 66]], sulfurBright, 3.2);
  strand(g, [[98, 23, 70], [110, 23, 66]], ventGlow, 1.2, 'emissive_vent');

  // Downwind traveler warming spot three paces away on +Z/+X (x=104..138, z=108..136):
  // Flat basalt sitting stone, pair of leather travel boots propped toward the warm vent, & skewed ration flatbreads
  g.box(116, 19, 122, 136, 26, 134, scoriaMid);
  // Pair of traveler's tall leather boots drying upright beside a warm rock (x=104..113, z=110..116)
  for (const bx of [104, 111]) {
    g.box(bx, 20, 110, bx + 4, 30, 114, bootLeather);
    g.box(bx, 20, 107, bx + 4, 23, 114, bootLeather);
  }
  // Wooden sticks skewering golden flatbread rations leaned toward the geothermal heat
  strand(g, [[96, 20, 108], [94, 31, 102]], bootLeather, 0.8);
  g.ellipsoid(94, 31, 102, 3.0, 2.6, 1.6, rationBread);
  strand(g, [[101, 20, 110], [99, 30, 104]], bootLeather, 0.8);
  g.ellipsoid(99, 30, 104, 2.8, 2.5, 1.6, rationBread);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 14. c8_lnd_obsidian_scree_slope (黑曜碎石坡)
 * Steep volcanic caldera talus slope covered in sharp, faceted jet-black & cold-silver specular
 * conchoidal-fracture obsidian monolith blades and scree fans, with an arrowsmith's flat knapping
 * anvil boulder, percussion hammer, leather pad, and flaked obsidian arrowhead blanks at the toe.
 */
function buildObsidianScreeSlope(id, ctx) {
  const vs = 0.038;
  const g = grid(188, 134, 176, vs);

  const volcanicTuff = qPaint('ashlar', 0x3b3634, 4, 2, 4);
  const ashGravel = qPaint('plaster', 0x524a46, 4, 2, 4);
  const calderaScrub = qPaint('thatch', 0x6c7a46, 3, 2, 3);
  const obsidianJet = qPaint('glaze', 0x171a21, 3, 3, 3);
  const obsidianIndigo = qPaint('glaze', 0x283242, 3, 3, 3);
  const obsidianGlint = qPaint('metal', 0x8ca2b8, 2, 2, 2);
  const knapLeather = qPaint('silk', 0x8a5836, 2, 2, 2);
  const antlerHammer = paint('plaster', 0xd9cfb8);

  // Steep volcanic talus ramp rising dramatically from +Z toe (y=14) up to -Z caldera rim escarpment (y=88)
  for (let z = 10; z <= 166; z += 1) {
    for (let x = 10; x <= 178; x += 1) {
      const nx = (x - 94) / 83;
      const nz = (z - 88) / 77;
      if (nx * nx + nz * nz > 1.02) continue;

      const slopeFrac = Math.max(0, (158 - z) / 144);
      const centerRidge = 1 - 0.35 * nx * nx;
      const h = Math.max(10, Math.round(13 + 72 * Math.pow(slopeFrac, 1.25) * centerRidge + 2.5 * Math.sin(x * 0.09 + z * 0.08)));

      g.box(x, 0, z, x, Math.max(5, h - 5), z, volcanicTuff);
      // Central obsidian talus river fan vs dusty volcanic ash flanks
      const inScreeFan = Math.abs(x - 94 - 10 * Math.sin(z * 0.04)) < 54 + (z - 30) * 0.18;
      const surfCol = inScreeFan
        ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 5 === 0 ? obsidianIndigo : obsidianJet)
        : (h < 24 ? calderaScrub : ashGravel);
      g.box(x, Math.max(6, h - 4), z, x, h, z, surfCol);
    }
  }

  // Sculpt sharp faceted obsidian lava-glass spires & tilted blade slabs jutting down the caldera crest & scree fan!
  function sculptObsidianBlade({ cx, baseY, cz, rx, rz, h, tiltX, tiltZ }) {
    for (let dy = 0; dy <= h; dy += 1) {
      const t = dy / h;
      const ox = Math.round(cx + tiltX * t);
      const oz = Math.round(cz + tiltZ * t);
      const wX = Math.max(1, Math.round(rx * (1 - 0.78 * Math.pow(t, 1.1))));
      const wZ = Math.max(1, Math.round(rz * (1 - 0.75 * Math.pow(t, 1.1))));
      for (let dz = -wZ; dz <= wZ; dz += 1) {
        for (let dx = -wX; dx <= wX; dx += 1) {
          // Sharp diamond/rhomboid conchoidal cross-section (|dx|/wX + |dz|/wZ <= 1.08)
          if (Math.abs(dx) / wX + Math.abs(dz) / wZ > 1.08) continue;
          // Cold silver specular edge highlights along sharp sunlit fracture ridges!
          const isSharpArris = (dx === wX && dz >= 0) || (dz === wZ && dx >= 0) || dy >= h - 2;
          const col = isSharpArris
            ? obsidianGlint
            : (dx + dz > 0 ? obsidianIndigo : obsidianJet);
          setCell(g, ox + dx, baseY + dy, oz + dz, col);
        }
      }
    }
  }

  const blades = [
    // Towering shattered volcanic glass outcrop spires along upper -Z rim (reaching y=128!)
    { cx: 88, baseY: 74, cz: 32, rx: 16, rz: 12, h: 54, tiltX: 4, tiltZ: 10 },
    { cx: 64, baseY: 68, cz: 38, rx: 14, rz: 11, h: 44, tiltX: -5, tiltZ: 9 },
    { cx: 116, baseY: 70, cz: 36, rx: 15, rz: 11, h: 46, tiltX: 6, tiltZ: 9 },
    // Mid-slope tumbled razor-edged obsidian shards
    { cx: 78, baseY: 46, cz: 68, rx: 12, rz: 9, h: 30, tiltX: -4, tiltZ: 11 },
    { cx: 108, baseY: 44, cz: 72, rx: 13, rz: 9, h: 28, tiltX: 5, tiltZ: 10 },
    { cx: 56, baseY: 38, cz: 82, rx: 10, rz: 8, h: 22, tiltX: -6, tiltZ: 8 },
    { cx: 94, baseY: 30, cz: 98, rx: 11, rz: 8, h: 22, tiltX: 2, tiltZ: 9 },
    { cx: 126, baseY: 32, cz: 94, rx: 10, rz: 8, h: 20, tiltX: 6, tiltZ: 7 },
  ];
  for (const b of blades) {
    sculptObsidianBlade(b);
  }

  // Artisan arrow-knapper's flat tuff anvil stone at the lower toe (x=66..94, z=126..146, y=16..26)
  g.box(68, 14, 126, 92, 25, 144, volcanicTuff);
  // Leather leg/lap pad laid over anvil corner + antler billet knapping hammer + 3 flaked obsidian spear/arrow blanks
  g.box(70, 26, 130, 80, 27, 140, knapLeather);
  strand(g, [[73, 28, 133], [79, 28, 138]], antlerHammer, 1.2);
  for (const [ax, az] of [
    [83, 131],
    [87, 135],
    [84, 139],
  ]) {
    g.box(ax, 26, az, ax + 2, 27, az + 4, obsidianGlint);
    setCell(g, ax + 1, 26, az + 5, obsidianJet);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 15. c8_lnd_meteor_iron_scorched_pit (陨铁焦土坑)
 * Barren permafrost tundra scarred by a stepped shock-upturned charred impact crater with radial
 * glassy melt-ejecta rays and frost-rimmed outer strata, cradling a pitted dark-silver meteoric
 * star-iron core nodule with faint warm residual glow in its regmaglypt crevices.
 */
function buildMeteorIronScorchedPit(id, ctx) {
  const vs = 0.038;
  const g = grid(192, 108, 184, vs);

  const permafrostRock = qPaint('ashlar', 0x3b424d, 4, 2, 4);
  const tundraFrost = qPaint('plaster', 0xb8cad9, 4, 2, 4);
  const tundraTurf = qPaint('thatch', 0x5c6b45, 4, 2, 4);
  const scorchedEarth = qPaint('ashlar', 0x222021, 3, 2, 3);
  const vitrifiedMelt = qPaint('glaze', 0x3b3230, 3, 2, 3);
  const starIronDark = qPaint('metal', 0x4b535e, 2, 2, 2);
  const starIronSilver = qPaint('metal', 0x8e9bab, 2, 2, 2);
  const residualWarmth = paint('glaze', 0xd95f22);
  const toolHandle = paint('timber', 0x6e4c30);

  const cx = 96;
  const cz = 92;

  // Sculpt stepped overturned impact crater with radial ejecta rays across permafrost plain
  for (let z = 8; z <= 176; z += 1) {
    for (let x = 8; x <= 184; x += 1) {
      const nx = (x - cx) / 87;
      const nz = (z - cz) / 83;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + 0.05 * Math.sin(ang * 5 + 0.6);
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.02) continue;

      let h;
      let topCol;
      if (r < 0.48) {
        // Stepped inner bowl of the impact crater descending in 3 shock terraces down to y=13
        const stepR = Math.floor((r / 0.48) * 4);
        h = 12 + stepR * 5;
        const radialMelt = Math.sin(ang * 11) > 0.45;
        topCol = radialMelt ? vitrifiedMelt : scorchedEarth;
      } else if (r < 0.66) {
        // Shock-upturned jagged crater rim crest (peaks around y=42, breached lower on +Z entry path)
        const rimArc = 1 - Math.abs(r - 0.56) / 0.11;
        const entryDip = z > 118 && Math.abs(x - cx) < 22 ? 0.55 : 1.0;
        const crag = 4 * Math.sin(ang * 9) + 2 * Math.cos(ang * 14);
        h = Math.round((28 + 15 * Math.max(0, rimArc) + crag) * entryDip);
        topCol = r < 0.58 ? scorchedEarth : permafrostRock;
      } else {
        // Outer permafrost apron streaked with radial black scorched ejecta rays & patches of frost
        const falloff = (1.02 - r) / 0.36;
        h = Math.max(9, Math.round(11 + 15 * Math.pow(falloff, 1.15)));
        const ejectaRay = Math.sin(ang * 11 + r * 2) > 0.38 && r < 0.90;
        topCol = ejectaRay
          ? scorchedEarth
          : ((Math.floor(x / 6) + Math.floor(z / 6)) % 4 === 0 ? tundraFrost : tundraTurf);
      }

      g.box(x, 0, z, x, Math.max(4, h - 3), z, permafrostRock);
      g.box(x, Math.max(5, h - 2), z, x, h, z, topCol);
    }
  }

  // Upturned jagged shock-blocks ringing the crater lip (reaching up to y=64 on rear/flank rim!)
  const rimFangs = [
    { x0: 54, z0: 66, tx: -8, tz: -6, h: 24, r: 9 },
    { x0: 94, z0: 44, tx: 0, tz: -9, h: 26, r: 10 },
    { x0: 136, z0: 64, tx: 9, tz: -6, h: 25, r: 9 },
    { x0: 46, z0: 102, tx: -9, tz: 3, h: 21, r: 8 },
    { x0: 144, z0: 104, tx: 9, tz: 4, h: 22, r: 8 },
  ];
  for (const rf of rimFangs) {
    g.sculptTaperedSpine([
      { x: rf.x0, y: 34, z: rf.z0, r: rf.r },
      { x: rf.x0 + rf.tx, y: 34 + rf.h, z: rf.z0 + rf.tz, r: rf.r * 0.42 },
    ], { colorFn: (x, y, z) => (y > 50 ? tundraFrost(x, y, z) : scorchedEarth(x, y, z)), stepsPerSeg: 10 });
  }

  // Monumental Pitted Meteoric Star-Iron Core Nodule embedded at crater center (96, 26, 90, reaching y=52)
  // Regmaglypt thumbprint dimples & faint residual warm ember veins deep in its cooling fissures!
  const regmaglypts = [
    [90, 34, 98, 5.5],
    [103, 36, 96, 5.0],
    [96, 42, 86, 5.5],
    [86, 30, 84, 5.0],
    [106, 31, 85, 5.0],
    [97, 45, 95, 4.5],
  ];
  for (let y = 13; y <= 50; y += 1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const wx = cx + dx;
        const wz = 90 + dz;
        const nx = dx / 20;
        const ny = (y - 29) / 19;
        const nz = dz / 18;
        const lump = 1 + 0.1 * Math.sin(dx * 0.25 + y * 0.2) * Math.cos(dz * 0.25);
        if ((nx * nx + ny * ny + nz * nz) > lump * lump) continue;

        // Carve shallow regmaglypt thumbprint ablation pits on meteor surface
        let inPit = false;
        for (let p = 0; p < regmaglypts.length; p += 1) {
          const [px, py, pz, pr] = regmaglypts[p];
          if (Math.hypot(wx - px, y - py, wz - pz) < pr) {
            inPit = true;
            break;
          }
        }
        if (inPit) continue;

        // Subtle warm cooling-fissure vein running diagonally across the meteor core
        const onWarmFissure = Math.abs(dx * 0.7 - dz * 0.6 + (y - 30) * 0.35) < 1.3 && y > 20 && y < 44;
        if (onWarmFissure && (wx + y) % 3 === 0) {
          setCell(g, wx, y, wz, residualWarmth, 'emissive_ember');
        } else {
          const isCrest = y > 36 || (dx + dz) % 5 === 0;
          setCell(g, wx, y, wz, isCrest ? starIronSilver : starIronDark);
        }
      }
    }
  }

  // Prospector's heavy iron chisel & wooden mallet left beside the warm star-iron core
  strand(g, [[114, 17, 102], [108, 25, 98]], starIronSilver, 1.2);
  strand(g, [[118, 16, 108], [125, 19, 112]], toolHandle, 1.1);
  g.box(123, 17, 110, 127, 22, 115, starIronDark);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 1 Ancient Battlefield Siege Mechanism Wreck (rule[6], vs <= 0.032m)
 * ========================================================================== */

/**
 * 16. c8_lnd_rotted_siege_frame (朽木攻城车)
 * Rule[6] vehicles_ships_and_mechanisms: vs = 0.030m <= 0.032m, span >= [42, 36, 64],
 * longest edge >= 1.50m (~4.7m), tones >= 18, LOD0 <= 180,000v, DrawCalls <= 10 DC, 6-connected.
 * Half-sunken heavy oak siege trebuchet/ram war-engine frame on a muddy battlefield mire:
 * crossed oak sill beams with wrought-iron brackets, 4 mired iron-banded square-felloe wheels
 * (one shattered missing half its upper rim), braced A-frame trestle standards, diagonal fractured
 * throwing arm, rusted ratchet winch drum, spilled counterweight stone box, climbing vines, and
 * salvage pry-bar beneath the crossbeam.
 */
function buildRottedSiegeFrame(id, ctx) {
  const vs = 0.030;
  const g = grid(138, 128, 176, vs);

  const mireMud = qPaint('plaster', 0x4f3e2e, 4, 2, 4);
  const darkClay = qPaint('ashlar', 0x3b2f24, 4, 2, 4);
  const marshGrass = qPaint('thatch', 0x52733b, 3, 2, 3);
  const vineMoss = qPaint('thatch', 0x3b6930, 2, 2, 2);
  const heavyOak = qPaint('timber', 0x694a30, 2, 2, 3);
  const rottedTimber = qPaint('timber', 0x452f1e, 2, 2, 3);
  const oakEndgrain = qPaint('endgrain', 0x8f6b47, 2, 2, 2);
  const wroughtIron = qPaint('metal', 0x464e57, 2, 2, 2);
  const rustIron = qPaint('metal', 0x7a4832, 2, 2, 2);
  const ballastStone = qPaint('ashlar', 0x85888f, 2, 2, 2);
  const frayedHemp = qPaint('thatch', 0xc2a876, 2, 2, 2);
  const rutWater = qPaint('glaze', 0x386a78, 3, 2, 3);

  // Battlefield mud-mire plinth spanning ~122 x 162 voxels (3.66m x 4.86m) with deep wheel ruts
  sculptPlinthMound(g, {
    cx: 69,
    cz: 88,
    rx: 59,
    rz: 78,
    baseH: 7,
    slopeH: 8,
    bedrockPaint: darkClay,
    soilPaint: mireMud,
    topPaint: mireMud,
    seed: 4.7,
  });

  // Grassy battlefield tussocks around mire edges & muddy rainwater wheel-rut puddles
  for (let z = 18; z <= 158; z += 1) {
    for (let x = 16; x <= 122; x += 1) {
      const edge = Math.hypot((x - 69) / 56, (z - 88) / 74);
      if (edge > 0.72 && edge <= 0.96 && g.isSolid(x, 10, z)) {
        for (let y = 16; y >= 8; y -= 1) {
          if (g.isSolid(x, y, z)) {
            setCell(g, x, y, z, marshGrass);
            break;
          }
        }
      }
    }
  }
  g.box(30, 11, 42, 38, 13, 134, rutWater, 'translucent_water');
  g.box(100, 11, 44, 108, 13, 132, rutWater, 'translucent_water');

  // Heavy Crossed Oak Chassis Sill Frame (sunken at a slight battlefield list into the mud, y=13..22, z=32..146)
  // Left & right longitudinal main oak runner beams (x=40..47 and x=91..98)
  g.box(40, 13, 30, 47, 21, 146, heavyOak);
  g.box(91, 12, 32, 98, 20, 144, heavyOak);
  // Splintered front & rear endgrain faces + wrought-iron corner reinforcement plates
  for (const bz of [32, 62, 92, 122, 140]) {
    g.box(38, 13, bz, 100, 21, bz + 6, bz === 92 ? rottedTimber : heavyOak);
    g.box(39, 13, bz - 1, 48, 22, bz + 7, (bz % 20 === 0) ? rustIron : wroughtIron);
    g.box(90, 12, bz - 1, 99, 21, bz + 7, wroughtIron);
  }
  // Diagonal oak chassis X-braces inside frame bays
  strand(g, [[46, 16, 36], [92, 16, 62]], rottedTimber, 2.2);
  strand(g, [[92, 16, 36], [46, 16, 62]], rottedTimber, 2.2);

  // 4 Heavy Iron-Banded Square-Timber Siege Wheels half-sunken into mud ruts (radius R=16; front-right wheel shattered missing upper half!)
  function sculptSiegeWheel(wx, wy, wz, brokenUpperHalf) {
    // Projecting wooden axle hub & iron linchpin collar
    for (let dx = -4; dx <= 4; dx += 1) {
      columnY(g, wx + dx, wy - 4, wy + 4, wz, 1.2, 4.2, Math.abs(dx) >= 3 ? wroughtIron : oakEndgrain);
    }
    // 8 radial oak spokes
    const numSpokes = 8;
    for (let sp = 0; sp < numSpokes; sp += 1) {
      const ang = (sp / numSpokes) * Math.PI * 2 + 0.2;
      if (brokenUpperHalf && Math.sin(ang) > 0.15) {
        // Splintered short spoke stubs on the broken wheel!
        strand(
          g,
          [
            [wx, wy, wz],
            [wx, Math.round(wy + Math.sin(ang) * 7), Math.round(wz + Math.cos(ang) * 7)],
          ],
          rottedTimber,
          1.3
        );
        continue;
      }
      strand(
        g,
        [
          [wx, wy, wz],
          [wx, Math.round(wy + Math.sin(ang) * 15), Math.round(wz + Math.cos(ang) * 15)],
        ],
        heavyOak,
        1.4
      );
    }
    // Thick square-timber felloe segments rimmed with riveted wrought-iron tire strakes
    for (let s = 0; s < 64; s += 1) {
      const ang = (s / 64) * Math.PI * 2;
      if (brokenUpperHalf && Math.sin(ang) > 0.08) continue;
      const py = Math.round(wy + Math.sin(ang) * 15.5);
      const pz = Math.round(wz + Math.cos(ang) * 15.5);
      if (py < 9) continue;
      g.box(wx - 2, py - 1, pz - 1, wx + 2, py + 1, pz + 1, heavyOak);
      const tireY = Math.round(wy + Math.sin(ang) * 17.2);
      const tireZ = Math.round(wz + Math.cos(ang) * 17.2);
      if (tireY >= 9) {
        g.box(wx - 2, tireY, tireZ, wx + 2, tireY + 1, tireZ + 1, s % 7 === 0 ? rustIron : wroughtIron);
      }
    }
  }

  // Front-left, Rear-left, Shattered Front-right ("包铁方木轮缺了半边"), and Mired Rear-right wheels
  sculptSiegeWheel(34, 21, 122, false);
  sculptSiegeWheel(34, 20, 52, false);
  sculptSiegeWheel(104, 19, 122, true);
  sculptSiegeWheel(104, 18, 52, false);

  // Twin Braced Heavy Oak A-Frame Trestle Standards rising to the main iron trunnion axle at (y=78, z=88)
  for (const sx of [43, 94]) {
    // Vertical main king-post + fore & aft diagonal raking struts
    g.box(sx - 3, 20, 85, sx + 3, 82, 91, heavyOak);
    g.sculptTaperedSpine([
      { x: sx, y: 20, z: 46, r: 3.2 },
      { x: sx, y: 76, z: 86, r: 2.8 },
    ], { colorFn: heavyOak, stepsPerSeg: 18 });
    g.sculptTaperedSpine([
      { x: sx, y: 20, z: 132, r: 3.2 },
      { x: sx, y: 76, z: 90, r: 2.8 },
    ], { colorFn: rottedTimber, stepsPerSeg: 18 });
    // Iron trunnion pillow-block cap atop each standard
    g.box(sx - 4, 77, 84, sx + 4, 84, 92, rustIron);
  }
  // Heavy transverse iron-shod trunnion axle & lower shelter cross-beam ("悬梁下成了野兔与寻宝猎人翻找铁件的窝棚")
  g.sculptTaperedSpine([
    { x: 37, y: 80, z: 88, r: 2.8 },
    { x: 101, y: 79, z: 88, r: 2.8 },
  ], { colorFn: wroughtIron, stepsPerSeg: 18 });
  g.box(40, 48, 85, 98, 53, 91, rottedTimber);

  // Diagonal Fractured Heavy Oak Throwing / Siege-Ram Beam pivoting through trunnion (69, 80, 88):
  // Breech end lowered toward +Z counterweight crib (69, 44, 118), long throwing arm rising diagonally toward -Z up to splintered iron-bound tip at (67, 120, 22)!
  g.sculptTaperedSpine([
    { x: 70, y: 44, z: 120, r: 5.2 },
    { x: 69, y: 80, z: 88, r: 4.8 },
    { x: 68, y: 104, z: 50, r: 3.8 },
    { x: 67, y: 120, z: 22, r: 2.8 },
  ], {
    colorFn: (x, y, z) => (z % 18 < 3 ? wroughtIron(x, y, z) : heavyOak(x, y, z)),
    stepsPerSeg: 14,
  });
  // Jagged splintered timber spikes & hanging iron sling shackle at the upper broken arm tip
  strand(g, [[67, 120, 22], [65, 124, 16]], oakEndgrain, 1.2);
  strand(g, [[68, 118, 25], [68, 102, 24]], frayedHemp, 1.1);

  // Collapsed Counterweight Ballast Stone Box (散落配重石箱) suspended/grounded beneath the breech end (x=55..83, z=108..132, y=15..44)
  g.box(55, 15, 108, 83, 36, 132, rottedTimber);
  // Iron corner straps & hanger bars linking box to throwing arm breech
  for (const cx of [55, 82]) {
    g.box(cx, 15, 107, cx + 1, 37, 133, rustIron);
  }
  strand(g, [[63, 35, 118], [69, 45, 118]], wroughtIron, 1.6);
  strand(g, [[75, 35, 118], [71, 45, 118]], wroughtIron, 1.6);
  // Spilled dressed stone counterweight boulders inside & tumbling out of breached +Z box wall
  g.clearBox(62, 24, 130, 77, 37, 133);
  for (const [bx, by, bz, r] of [
    [63, 36, 116, 5.5],
    [74, 37, 120, 5.8],
    [68, 35, 126, 5.2],
    [70, 22, 136, 5.5],
    [79, 18, 141, 4.8],
  ]) {
    g.ellipsoid(bx, by, bz, r, r * 0.85, r, ballastStone);
  }

  // Rusted Ratchet Winch Windlass Drum & toothed gear wheel mounted across the rear (-Z) frame bay (z=42, y=27)
  for (let x = 46; x <= 92; x += 1) {
    const isRopeWrap = x >= 58 && x <= 80;
    columnY(g, x, 24, 30, 42, 1.2, isRopeWrap ? 4.2 : 3.2, isRopeWrap ? frayedHemp : heavyOak);
  }
  // Toothed iron ratchet gear wheel & pawl at x=49, z=42
  for (let a = 0; a < 12; a += 1) {
    const ang = (a / 12) * Math.PI * 2;
    g.box(
      48,
      Math.round(27 + Math.sin(ang) * 6),
      Math.round(42 + Math.cos(ang) * 6),
      50,
      Math.round(28 + Math.sin(ang) * 6),
      Math.round(43 + Math.cos(ang) * 6),
      rustIron
    );
  }
  strand(g, [[69, 30, 42], [68, 98, 56]], frayedHemp, 1.0);

  // Wild climbing ivy vines & plush green moss cushions overgrowing the rotted A-frame & chassis!
  strand(
    g,
    [
      [40, 15, 68],
      [42, 42, 78],
      [44, 72, 86],
      [58, 81, 88],
    ],
    vineMoss,
    2.0
  );
  strand(
    g,
    [
      [96, 16, 108],
      [95, 46, 98],
      [93, 74, 90],
    ],
    vineMoss,
    1.8
  );
  g.ellipsoid(69, 54, 88, 10, 2.5, 4, vineMoss);

  // Salvage hunter's wrought-iron pry-bar & canvas salvage sack resting under the sheltered crossbeam (x=64, z=84)
  g.box(58, 15, 78, 67, 21, 86, frayedHemp);
  strand(g, [[68, 15, 76], [76, 26, 86]], wroughtIron, 1.2);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 UPGRADE REGISTRY (Remaining 16 Entries -> Full Pack 32/32 V3!)
 * ========================================================================== */

export const PART2_LANDMARK_SPECS = Object.freeze({
  // Group A: 15 Wilderness Antiquities, Fossils, Hollow Camphor & Extreme Biome Landforms (rule[4])
  c8_lnd_broken_pillar_altar_knoll: {
    vs: 0.038,
    span: [167, 119, 158],
    build: buildBrokenPillarAltarKnoll,
  },
  c8_lnd_collapsed_beacon_mound: {
    vs: 0.038,
    span: [166, 128, 155],
    build: buildCollapsedBeaconMound,
  },
  c8_lnd_moss_stone_colossus: {
    vs: 0.038,
    span: [172, 119, 158],
    build: buildMossStoneColossus,
  },
  c8_lnd_overgrown_boundary_kiosk: {
    vs: 0.036,
    span: [163, 139, 152],
    build: buildOvergrownBoundaryKiosk,
  },
  c8_lnd_windcarved_natural_arch: {
    vs: 0.040,
    span: [185, 139, 153],
    build: buildWindcarvedNaturalArch,
  },
  c8_lnd_woodland_hunter_lean_to: {
    vs: 0.036,
    span: [161, 92, 151],
    build: buildWoodlandHunterLeanTo,
  },
  c8_lnd_megabeast_rib_slope: {
    vs: 0.038,
    span: [175, 124, 159],
    build: buildMegabeastRibSlope,
  },
  c8_lnd_lightning_hollow_camphor: {
    vs: 0.045,
    span: [123, 108, 123],
    sinkCells: 10,
    build: buildLightningHollowCamphor,
  },
  c8_lnd_vine_hermit_grotto: {
    vs: 0.038,
    span: [165, 133, 152],
    build: buildVineHermitGrotto,
  },
  c8_lnd_boulder_windbreak_hollow: {
    vs: 0.040,
    span: [130, 110, 96],
    sinkCells: 11,
    build: buildBoulderWindbreakHollow,
  },
  c8_lnd_crevasse_blue_ice_cave: {
    vs: 0.038,
    span: [171, 133, 156],
    build: buildCrevasseBlueIceCave,
  },
  c8_lnd_basalt_pillar_cluster: {
    vs: 0.038,
    span: [165, 140, 155],
    build: buildBasaltPillarCluster,
  },
  c8_lnd_sulfur_fumarole_vent: {
    vs: 0.038,
    span: [168, 124, 156],
    build: buildSulfurFumaroleVent,
  },
  c8_lnd_obsidian_scree_slope: {
    vs: 0.038,
    span: [167, 129, 155],
    build: buildObsidianScreeSlope,
  },
  c8_lnd_meteor_iron_scorched_pit: {
    vs: 0.038,
    span: [177, 65, 168],
    build: buildMeteorIronScorchedPit,
  },

  // Group B: 1 Ancient Battlefield Siege Mechanism Wreck (rule[6]: vs <= 0.032m, <= 10 DC)
  c8_lnd_rotted_siege_frame: {
    vs: 0.030,
    span: [117, 126, 156],
    build: buildRottedSiegeFrame,
  },
});

function upgradeSubmergedPart2Landmark(entry, cfg) {
  const { build, vs, span, sinkCells } = cfg;
  const yShift = -(sinkCells * vs);
  const w = +(span[0] * vs).toFixed(4);
  const h = +(span[1] * vs).toFixed(4);
  const d = +(span[2] * vs).toFixed(4);
  const shiftedBounds = Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: +yShift.toFixed(4), z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + yShift).toFixed(4), z: +(d / 2).toFixed(4) }),
  });
  const base = upgrade(entry, build, vs, span);
  return Object.freeze({
    ...base,
    allowSubmergedBelowZero: true,
    bounds: shiftedBounds,
  });
}

export function upgradeLandmarkPart2Entry(entry) {
  const cfg = PART2_LANDMARK_SPECS[entry.id];
  if (!cfg) return entry;
  if (cfg.sinkCells) return upgradeSubmergedPart2Landmark(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
