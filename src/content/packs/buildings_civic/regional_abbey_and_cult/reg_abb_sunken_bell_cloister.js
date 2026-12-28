/**
 * @file src/content/packs/buildings_civic/regional_abbey_and_cult/reg_abb_sunken_bell_cloister.js
 * Sunken Bell Abbey Cloister Ruin (`mistfen_willow_mire`).
 *
 * Sculpted at VS = 0.0625m (16 voxels per meter) for museum-grade Gothic masonry,
 * half-submerged flagstone plinth, leaning colonnade of pointed lancet stone arches
 * with broken tracery, tilted timber belfry frame cradling a massive cracked
 * verdigris-bronze abbey bell, thick hanging peat-moss and fen-vine drapes, and a
 * cold pale-teal spirit-lantern hanging inside the central vault.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_abb_sunken_bell_cloister';
export const VOXEL_SIZE_METERS = 0.0625;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'tile',
  'brass',
  'iron',
  'foliage',
  'soil',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 13) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * 6-connected line drawer ensuring thin chains, braces, and vines never break
 * under `pruneFloatingVoxels({ policy: 'ground' })`.
 */
function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0) {
      const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
      g.set(px, py, pz, col, matKey);
      return;
    }
    const r = Math.round(radius);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > radius * radius + 0.35) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(px + dx, py + dy, pz + dz) : colorOrFn;
          g.set(px + dx, py + dy, pz + dz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  let safety = 512;
  while ((ix !== tx || iy !== ty || iz !== tz) && safety > 0) {
    safety -= 1;
    const dx = tx - ix;
    const dy = ty - iy;
    const dz = tz - iz;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const adz = Math.abs(dz);
    if (ady >= adx && ady >= adz) {
      iy += Math.sign(dy);
    } else if (adx >= adz) {
      ix += Math.sign(dx);
    } else {
      iz += Math.sign(dz);
    }
    stamp(ix, iy, iz);
  }
}

/**
 * Stamps a tilted rectangular prism in 6-connected layers along Y.
 */
function stampTiltedBeam(g, p0, p1, halfThick, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(4, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.6));
  const r = Math.max(0.6, halfThick);
  let prevX = Math.round(p0[0]);
  let prevY = Math.round(p0[1]);
  let prevZ = Math.round(p0[2]);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const ir = Math.floor(r);
    const fr = Math.ceil(r);
    for (let oy = -ir; oy <= fr; oy += 1) {
      for (let oz = -ir; oz <= fr; oz += 1) {
        for (let ox = -ir; ox <= fr; ox += 1) {
          if (Math.abs(ox) <= r && Math.abs(oy) <= r && Math.abs(oz) <= r) {
            const x = cx + ox;
            const y = cy + oy;
            const z = cz + oz;
            g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, matKey);
          }
        }
      }
    }
    // 6-connected bridge to previous center
    if (i > 0 && (Math.abs(cx - prevX) + Math.abs(cy - prevY) + Math.abs(cz - prevZ) > 1)) {
      drawLine6(g, prevX, prevY, prevZ, cx, cy, cz, colorFn, matKey, Math.max(0, Math.floor(r - 0.2)));
    }
    prevX = cx;
    prevY = cy;
    prevZ = cz;
  }
}

function buildGrid() {
  const dimX = 160;
  const dimY = 128;
  const dimZ = 124;
  const cx = 80;
  const cz = 62;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven architectural painters
  const stoneXY = paint('ashlar', 0x868276, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.04 });
  const stoneZY = paint('ashlar', 0x7e7b70, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.04 });
  const floorXZ = paint('ashlar', 0x79766b, { plane: 'xz', blockW: 12, blockD: 12, mortar: true, variance: 0.04 });
  const dampStoneBase = paint('ashlar', 0x565c52, { plane: 'xy', courseH: 5, blockW: 11, mortar: true, variance: 0.035 });
  const timberGrain = paint('timber', 0x453528, { plane: 'xy', plankW: 3, plankLen: 22, variance: 0.045 });
  const slateTile = paint('tile', 0x3b484c, { plane: 'xz', courseH: 4, blockW: 5, variance: 0.04 });
  const peatSoil = paint('plaster', 0x382f24, { plane: 'xz', variance: 0.05 });

  // Progressive rightward sink: west stays high and proud, east sinks into the bog
  const sinkHeightAtX = (x) => {
    const t = clamp((x - 18) / 122, 0, 1);
    return Math.round(9 - t * 6.5);
  };

  // Subtle eastward lean for the ruined Gothic stone arcade (~3.0 deg)
  const stoneLeanX = (y) => (y - 9) * 0.052;
  // Slightly steeper lean for the rotting timber belfry above (~6.2 deg)
  const belfryLeanX = (y) => stoneLeanX(68) + (y - 68) * 0.105;

  const limestoneColor = (x, y, z, side = 'xy') => {
    const base = side === 'zy' ? stoneZY(x, y, z) : side === 'xz' ? floorXZ(x, y, z) : stoneXY(x, y, z);
    const wetLine = sinkHeightAtX(x) + 12;
    if (y <= wetLine) {
      const wt = clamp((wetLine - y) / 12, 0, 1);
      return lerpColorHex(base, dampStoneBase(x, y, z), wt * 0.65);
    }
    const mossWave = Math.sin(x * 0.11 + z * 0.09) + Math.cos(y * 0.15 - x * 0.07);
    if (mossWave > 1.35) {
      return lerpColorHex(base, 0x4d5d43, 0.38);
    }
    return base;
  };

  const mossHex = (x, y, z) => {
    const w = Math.sin(x * 0.19 + y * 0.11) + Math.cos(z * 0.17 - y * 0.13);
    if (w > 0.75) return 0x627c44;
    if (w > -0.25) return 0x446331;
    return 0x2c4523;
  };

  // ---------------------------------------------------------------------------
  // 1. Half-Submerged Flagstone Plinth & Irregular Peat Mire Skirt (y = 0..10)
  // ---------------------------------------------------------------------------
  for (let z = 5; z < dimZ - 5; z += 1) {
    for (let x = 3; x < dimX - 3; x += 1) {
      const nx = (x - cx) / 76;
      const nz = (z - cz) / 56;
      const ang = Math.atan2(nz, nx);
      const lobing = 0.06 * Math.sin(ang * 5 + 0.4) + 0.04 * Math.cos(ang * 9 - 0.8);
      const d = nx * nx + nz * nz;
      if (d > 1.0 + lobing) continue;

      const inCloisterRect = x >= 22 && x <= 136 && z >= 26 && z <= 98;
      const inStepApron = x >= 12 && x <= 146 && z >= 18 && z <= 106;

      if (inCloisterRect) {
        const deckY = sinkHeightAtX(x);
        // Irregular jagged sunken broken floor depression on drowned eastern bay
        const pitNoise = Math.sin(x * 0.27 + z * 0.19) * 3.2 + Math.cos(z * 0.31 - x * 0.17) * 2.4;
        const distPit = Math.hypot((x - 117) * 0.9, (z - 60) * 1.15) + pitNoise;
        const brokenPit = x > 103 && distPit < 11.5;
        const pitRim = x > 100 && distPit >= 11.5 && distPit < 14.2;
        for (let y = 0; y <= deckY; y += 1) {
          if (brokenPit && y >= deckY - 1) {
            if (y === deckY - 1) {
              g.set(x, y, z, shadeColorHex(peatSoil(x, y, z), 0.72), 'soil');
            }
          } else if (y === deckY) {
            const cracked = (hash3(x >> 2, y, z >> 2, 19) > 0.80 && x > 86) || (pitRim && hash3(x, y, z, 23) > 0.55);
            if (cracked) {
              g.set(x, y, z, mossHex(x, y, z), 'foliage');
            } else {
              const col = pitRim ? shadeColorHex(limestoneColor(x, y, z, 'xz'), 0.78) : limestoneColor(x, y, z, 'xz');
              g.set(x, y, z, col, 'ashlar');
            }
          } else {
            g.set(x, y, z, shadeColorHex(dampStoneBase(x, y, z), 0.8), 'stone');
          }
        }
        // Subtle raised stone cloister curb along western nave edge
        if (x === 22 && z >= 30 && z <= 94) {
          g.set(x, deckY + 1, z, limestoneColor(x, deckY + 1, z, 'zy'), 'ashlar');
          g.set(x - 1, deckY + 1, z, limestoneColor(x - 1, deckY + 1, z, 'zy'), 'ashlar');
        }
      } else if (inStepApron) {
        const deckY = Math.max(2, sinkHeightAtX(x) - 2);
        for (let y = 0; y <= deckY; y += 1) {
          const isOuter = x < 17 || x > 141 || z < 23 || z > 101;
          const mWave = Math.sin(x * 0.14 + z * 0.13) + Math.cos(z * 0.21 - x * 0.08);
          if (y === deckY && !isOuter && mWave > -0.35) {
            g.set(x, y, z, limestoneColor(x, y, z, 'xz'), 'ashlar');
          } else if (y === deckY && mWave > 0.45) {
            g.set(x, y, z, mossHex(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, shadeColorHex(peatSoil(x, y, z), y === 0 ? 0.72 : 0.9), 'soil');
          }
        }
      } else {
        // Low outer bog peat shelf connecting naturally into mire terrain
        const h = d < 0.78 ? 2 : 1;
        for (let y = 0; y < h; y += 1) {
          const isMossCap = y === h - 1 && (Math.sin(x * 0.18 + z * 0.15) > 0.12);
          g.set(x, y, z, isMossCap ? mossHex(x, y, z) : peatSoil(x, y, z), isMossCap ? 'foliage' : 'soil');
        }
      }
    }
  }

  // Western entrance broad stepped stone stair apron leading up to the cloister deck
  for (let step = 0; step < 3; step += 1) {
    const sx0 = 12 + step * 3;
    const sx1 = 21;
    const topY = 4 + step * 2;
    g.box(sx0, 0, cz - 14, sx1, topY, cz + 14, (x, y, z) => limestoneColor(x, y, z, 'xz'), 'ashlar');
  }
  // Front (+Z) broken pilgrim steps descending into peat
  for (let step = 0; step < 2; step += 1) {
    const sz1 = 104 - step * 3;
    const sz0 = 96;
    const topY = 3 + step * 2;
    g.box(cx - 18, 0, sz0, cx + 10, topY, sz1, (x, y, z) => limestoneColor(x, y, z, 'xz'), 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Leaning Gothic Colonnade Piers, Stepped Buttresses & Pointed Arches
  // ---------------------------------------------------------------------------
  const pierXs = [30, 62, 94, 126];
  const arcadeZs = [34, 90]; // Rear (-Z) and Front (+Z) arcades
  const pierCapY = 48;

  const stampClusteredPier = (baseX, baseZ, maxH, isCorner, intactTop = true) => {
    const baseY = sinkHeightAtX(baseX);
    for (let y = baseY - 2; y <= maxH; y += 1) {
      if (y < 0) continue;
      const lx = Math.round(baseX + stoneLeanX(y));
      // Molded octagonal plinth base (y <= baseY + 6)
      if (y <= baseY + 3) {
        g.box(lx - 5, y, baseZ - 5, lx + 5, y, baseZ + 5, (x, py, z) => limestoneColor(x, py, z, 'xy'), 'ashlar');
        continue;
      }
      if (y <= baseY + 6) {
        g.box(lx - 4, y, baseZ - 4, lx + 4, y, baseZ + 4, (x, py, z) => limestoneColor(x, py, z, 'xy'), 'ashlar');
        continue;
      }
      // Broken jagged top if eroded
      if (!intactTop && y > maxH - 7) {
        const notch = hash3(lx, y, baseZ, 31);
        if (notch > 0.55) continue;
      }
      // Flared Gothic capital moldings near pierCapY
      const isCap = intactTop && y >= pierCapY - 3 && y <= pierCapY + 1;
      const coreR = isCap ? (y >= pierCapY ? 5 : 4) : 3;
      g.box(lx - coreR, y, baseZ - coreR, lx + coreR, y, baseZ + coreR, (x, py, z) => limestoneColor(x, py, z, 'xy'), 'ashlar');
      // 4 cardinal Gothic attached colonnettes for crisp fluted shadow grooves
      if (!isCap) {
        g.box(lx - 1, y, baseZ - 4, lx + 1, y, baseZ + 4, (x, py, z) => shadeColorHex(limestoneColor(x, py, z, 'xy'), 1.04), 'ashlar');
        g.box(lx - 4, y, baseZ - 1, lx + 4, y, baseZ + 1, (x, py, z) => shadeColorHex(limestoneColor(x, py, z, 'zy'), 0.96), 'ashlar');
      }
      // Subtle weathered iron band collar midway up west piers
      if (isCorner && (y === 28 || y === 29) && intactTop) {
        g.box(lx - 4, y, baseZ - 4, lx + 4, y, baseZ + 4, 0x35393d, 'iron');
        g.box(lx - 2, y, baseZ - 2, lx + 2, y, baseZ + 2, (x, py, z) => limestoneColor(x, py, z, 'xy'), 'ashlar');
      }
    }
  };

  // Stamp all 8 arcade piers (eastmost front pier sheared jaggedly for ruin drama!)
  for (let zi = 0; zi < arcadeZs.length; zi += 1) {
    const pz = arcadeZs[zi];
    for (let xi = 0; xi < pierXs.length; xi += 1) {
      const px = pierXs[xi];
      const isCollapsed = (xi === 3 && zi === 1);
      const isHalfRuined = (xi === 3 && zi === 0);
      const topH = isCollapsed ? 33 : isHalfRuined ? 48 : pierCapY;
      stampClusteredPier(px, pz, topH, xi === 0 || xi === 2, !isCollapsed);
    }
  }

  // Stepped Gothic exterior buttresses with sloped weatherings
  const stampButtress = (baseX, baseZ, outZ, height, broken = false) => {
    const baseY = sinkHeightAtX(baseX);
    for (let y = baseY - 2; y <= height; y += 1) {
      if (y < 0) continue;
      const lx = Math.round(baseX + stoneLeanX(y));
      const t = (y - baseY) / Math.max(1, height - baseY);
      const depth = t < 0.25 ? 10 : t < 0.58 ? 8 : t < 0.85 ? 6 : 4;
      const z0 = outZ > 0 ? baseZ + 3 : baseZ - 3 - depth;
      const z1 = outZ > 0 ? baseZ + 3 + depth : baseZ - 3;
      if (broken && y > height - 6) {
        if ((Math.sin(y * 1.4 + baseX) > 0.2)) continue;
      }
      g.box(lx - 3, y, z0, lx + 3, y, z1, (x, py, z) => limestoneColor(x, py, z, 'zy'), 'ashlar');
      // Set-off weathering cap bevel
      if (y === Math.round(baseY + (height - baseY) * 0.25) || y === Math.round(baseY + (height - baseY) * 0.58)) {
        g.box(lx - 3, y + 1, outZ > 0 ? z1 - 1 : z0, lx + 3, y + 1, outZ > 0 ? z1 : z0 + 1, 0x456330, 'foliage');
      }
    }
    // Eroded gothic buttress pinnacle finial
    if (!broken) {
      for (let py = 0; py < 12; py += 1) {
        const y = height + py;
        const lx = Math.round(baseX + stoneLeanX(y));
        const r = Math.max(0, 2 - Math.floor(py / 4));
        const bz = baseZ + outZ * 5;
        g.box(lx - r, y, bz - r, lx + r, y, bz + r, (x, yy, z) => shadeColorHex(limestoneColor(x, yy, z, 'xy'), 1.03), 'ashlar');
      }
    }
  };

  stampButtress(pierXs[0], arcadeZs[0], -1, 66, false);
  stampButtress(pierXs[0], arcadeZs[1], 1, 68, false);
  stampButtress(pierXs[1], arcadeZs[0], -1, 64, false);
  stampButtress(pierXs[1], arcadeZs[1], 1, 64, false);
  stampButtress(pierXs[2], arcadeZs[0], -1, 62, false);
  stampButtress(pierXs[2], arcadeZs[1], 1, 56, true);
  stampButtress(pierXs[3], arcadeZs[0], -1, 44, true);
  stampButtress(pierXs[3], arcadeZs[1], 1, 26, true);

  // Two-centered pointed Gothic arch stamper (along X axis)
  const stampPointedArchX = (xLeft, xRight, pz, springY, apexY, halfThickZ, brokenSide = null, withTracery = true) => {
    const midX = (xLeft + xRight) * 0.5;
    const spanHalf = (xRight - xLeft) * 0.5;
    const rise = apexY - springY;
    // Lower arcade spandrel wall above arch extrados
    for (let x = xLeft; x <= xRight; x += 1) {
      const u = Math.abs(x - midX) / Math.max(1, spanHalf); // 0 at apex, 1 at springing
      const archCurve = Math.pow(clamp(1 - u, 0, 1), 0.72);
      const intradosY = Math.round(springY + rise * archCurve);
      const extradosY = intradosY + 5;
      const wallTopY = apexY + 8;

      for (let y = intradosY; y <= wallTopY; y += 1) {
        if (brokenSide === 'east' && x > midX + 2) {
          // Jagged collapsed east bay arch stub
          const limitY = springY + rise * 0.55 - (x - midX) * 0.8 + Math.sin(x * 0.6) * 2;
          if (y > limitY) continue;
        }
        if (brokenSide === 'partial_east' && x > midX + 7 && y > extradosY + 1) {
          continue;
        }
        const lx = Math.round(x + stoneLeanX(y));
        const isHood = y >= intradosY && y <= intradosY + 2;
        const isExtrados = y === extradosY || y === extradosY + 1;
        const zPad = isHood || isExtrados ? halfThickZ + 1 : halfThickZ;
        const shade = isHood ? 1.07 : isExtrados ? 0.90 : 1.0;

        for (let z = pz - zPad; z <= pz + zPad; z += 1) {
          // Carved voussoir joint grooves along the arch ring
          const joint = isHood && ((Math.round((x - midX) / 3)) % 2 === 0 && (y === intradosY + 2));
          const col = joint
            ? shadeColorHex(limestoneColor(lx, y, z, 'xy'), 0.74)
            : shadeColorHex(limestoneColor(lx, y, z, 'xy'), shade);
          g.set(lx, y, z, col, 'ashlar');
        }
      }

      // Vertical stone tracery lancet mullions (two crisp 2-vox ribs + broken tips)
      if (withTracery && (x === Math.round(midX - 5) || x === Math.round(midX + 5))) {
        const isBrokenMullion = brokenSide === 'east' || (brokenSide === 'partial_east' && x > midX);
        const topMullion = isBrokenMullion ? springY + 5 + Math.round(hash3(x, pz, 7) * 5) : intradosY - 1;
        for (let y = springY - 2; y <= topMullion; y += 1) {
          const lx = Math.round(x + stoneLeanX(y));
          if (!isBrokenMullion || y >= intradosY - 9) {
            g.box(lx, y, pz - 1, lx + 1, y, pz + 1, 0x767469, 'ashlar');
          }
        }
      }
    }

    // Horizontal stone transom & trefoil wheel tracery ring on intact bays
    if (withTracery && brokenSide !== 'east') {
      const wheelY = Math.round(springY + rise * 0.62);
      const wheelR = 5;
      // Tie bar bridging inner mullions to outer piers so wheel stays 6-connected!
      const tX0 = Math.round(midX - spanHalf + 1);
      const tX1 = brokenSide === 'partial_east' ? Math.round(midX + 1) : Math.round(midX + spanHalf - 1);
      for (let x = tX0; x <= tX1; x += 1) {
        const lx = Math.round(x + stoneLeanX(wheelY - wheelR));
        g.box(lx, wheelY - wheelR, pz - 1, lx, wheelY - wheelR + 1, pz + 1, 0x7d7a6f, 'ashlar');
      }
      // Circular stone oculus/rose ring inside Gothic arch head (crisp 2-vox thickness)
      for (let a = 0; a < 48; a += 1) {
        const theta = (a / 48) * Math.PI * 2;
        if (brokenSide === 'partial_east' && Math.cos(theta) > 0.25 && Math.sin(theta) > -0.2) continue;
        const wx = Math.round(midX + Math.cos(theta) * wheelR + stoneLeanX(wheelY + Math.sin(theta) * wheelR));
        const wy = Math.round(wheelY + Math.sin(theta) * wheelR);
        g.box(wx, wy, pz - 1, wx + 1, wy, pz + 1, 0x8d897c, 'ashlar');
      }
      // Central stone cusps inside intact wheel
      if (brokenSide === null) {
        const lxm = Math.round(midX + stoneLeanX(wheelY));
        drawLine6(g, lxm, wheelY - wheelR, pz, lxm, wheelY + wheelR, pz, 0x77756a, 'ashlar', 0.6);
        drawLine6(g, lxm - wheelR, wheelY, pz, lxm + wheelR, wheelY, pz, 0x77756a, 'ashlar', 0.6);
      }
    }
  };

  // Rear (-Z) Arcade bays
  stampPointedArchX(pierXs[0], pierXs[1], arcadeZs[0], 45, 65, 2, null, true);
  stampPointedArchX(pierXs[1], pierXs[2], arcadeZs[0], 45, 65, 2, null, true);
  stampPointedArchX(pierXs[2], pierXs[3], arcadeZs[0], 45, 63, 2, 'partial_east', true);

  // Front (+Z) Arcade bays
  stampPointedArchX(pierXs[0], pierXs[1], arcadeZs[1], 45, 65, 2, null, true);
  stampPointedArchX(pierXs[1], pierXs[2], arcadeZs[1], 45, 65, 2, null, true);
  stampPointedArchX(pierXs[2], pierXs[3], arcadeZs[1], 45, 62, 2, 'east', false);

  // Transverse pointed gable-end arches spanning rear-to-front along Z
  const stampPointedArchZ = (px, z0, z1, springY, apexY, halfThickX, broken = false) => {
    const midZ = (z0 + z1) * 0.5;
    const spanHalf = (z1 - z0) * 0.5;
    const rise = apexY - springY;
    for (let z = z0; z <= z1; z += 1) {
      const u = Math.abs(z - midZ) / Math.max(1, spanHalf);
      const archCurve = Math.pow(clamp(1 - u, 0, 1), 0.72);
      const intradosY = Math.round(springY + rise * archCurve);
      const extradosY = intradosY + 4;
      for (let y = intradosY; y <= extradosY; y += 1) {
        if (broken && z > midZ + 4) continue;
        const lx = Math.round(px + stoneLeanX(y));
        const col = y === intradosY ? shadeColorHex(limestoneColor(lx, y, z, 'zy'), 1.07) : limestoneColor(lx, y, z, 'zy');
        g.box(lx - halfThickX, y, z, lx + halfThickX, y, z, col, 'ashlar');
      }
    }
  };

  // West gable wall & dramatic central arch
  stampPointedArchZ(pierXs[0], arcadeZs[0], arcadeZs[1], 45, 68, 3, false);
  stampPointedArchZ(pierXs[1], arcadeZs[0], arcadeZs[1], 46, 68, 2, false);
  stampPointedArchZ(pierXs[2], arcadeZs[0], arcadeZs[1], 46, 66, 2, false);
  stampPointedArchZ(pierXs[3], arcadeZs[0], arcadeZs[1], 44, 61, 2, true);

  // Diagonal stone groin-vault ribs crossing inside West and Center bays
  const stampVaultRib = (x0, z0, x1, z1, springY, apexY) => {
    const steps = 42;
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const arch = Math.sin(t * Math.PI);
      const y = springY + (apexY - springY) * Math.pow(arch, 0.78);
      const x = x0 + (x1 - x0) * t + stoneLeanX(y);
      const z = z0 + (z1 - z0) * t;
      if (prev) {
        drawLine6(g, prev[0], prev[1], prev[2], x, y, z, (px, py, pz) => shadeColorHex(limestoneColor(px, py, pz, 'xy'), 0.96), 'ashlar', 1.2);
      }
      prev = [x, y, z];
    }
  };

  // West bay groin vault + stone ceiling boss
  stampVaultRib(pierXs[0], arcadeZs[0], pierXs[1], arcadeZs[1], 46, 70);
  stampVaultRib(pierXs[0], arcadeZs[1], pierXs[1], arcadeZs[0], 46, 70);
  const wbX = Math.round((pierXs[0] + pierXs[1]) * 0.5 + stoneLeanX(70));
  g.ellipsoid(wbX, 70, cz, 2.5, 2.0, 2.5, 0x5c7d6b, 'brass');

  // Center bay groin vault + brass boss (anchors the hanging spirit-lantern!)
  stampVaultRib(pierXs[1], arcadeZs[0], pierXs[2], arcadeZs[1], 46, 71);
  stampVaultRib(pierXs[1], arcadeZs[1], pierXs[2], arcadeZs[0], 46, 71);
  const cbX = Math.round((pierXs[1] + pierXs[2]) * 0.5 + stoneLeanX(71));
  g.ellipsoid(cbX, 71, cz, 2.8, 2.2, 2.8, 0x4b7766, 'brass');

  // Surviving pitched mossy slate cloister roof ONLY over West bay (exposing belfry cleanly!)
  for (let z = arcadeZs[0] - 4; z <= arcadeZs[1] + 4; z += 1) {
    const dist = Math.abs(z - cz);
    const roofY = Math.round(79 - dist * 0.42);
    for (let x = pierXs[0] - 3; x <= pierXs[1] + 4; x += 1) {
      // Jagged ruined eastern edge on the slate roof
      if (x > pierXs[1] - 4 && hash3(x >> 1, roofY, z >> 1, 51) > 0.45) continue;
      const lx = Math.round(x + stoneLeanX(roofY));
      const isRafter = (x % 8 === 0) || z === arcadeZs[0] - 4 || z === arcadeZs[1] + 4;
      if (isRafter) {
        g.box(lx, roofY - 2, z, lx, roofY - 1, z, timberGrain(lx, roofY - 1, z), 'timber');
      }
      g.box(lx, roofY, z, lx, roofY + 1, z, slateTile(lx, roofY, z), 'tile');
      // Thick peat-moss blankets along lower eaves and ridge
      const mossPatch = Math.sin(x * 0.16 + z * 0.12) + Math.cos(z * 0.22 - x * 0.09);
      if (mossPatch > 0.65 || dist > 26 && mossPatch > 0.15) {
        g.set(lx, roofY + 2, z, mossHex(lx, roofY + 2, z), 'foliage');
      }
    }
  }
  // West gable wall stone closure filling triangle under slate roof
  for (let z = arcadeZs[0] + 1; z <= arcadeZs[1] - 1; z += 1) {
    const dist = Math.abs(z - cz);
    const roofY = Math.round(78 - dist * 0.42);
    for (let y = 48; y <= roofY; y += 1) {
      const lx = Math.round(pierXs[0] + stoneLeanX(y));
      // Small arched lancet window punched through upper west gable!
      const inLancet = Math.abs(z - cz) <= 3 && y >= 55 && y <= 67 - Math.abs(z - cz);
      if (inLancet) continue;
      g.box(lx - 2, y, z, lx + 2, y, z, (px, py, pz) => limestoneColor(px, py, pz, 'zy'), 'ashlar');
    }
  }
  // Slender weathered parapet stones crowning rear/front walls over center bay
  for (let zOff of arcadeZs) {
    for (let x = pierXs[1] + 1; x <= pierXs[2] - 1; x += 1) {
      const crenel = ((x - pierXs[1]) % 9 < 5) && (x < pierXs[2] - 6 || zOff === arcadeZs[0]);
      const h = crenel ? 76 : 73;
      const lx = Math.round(x + stoneLeanX(73));
      g.box(lx, 71, zOff - 2, lx, h, zOff + 2, (px, py, pz) => limestoneColor(px, py, pz, 'xy'), 'ashlar');
      if (hash3(x >> 1, h, zOff, 77) > 0.42) {
        g.set(lx, h + 1, zOff + (zOff > cz ? 1 : -1), mossHex(lx, h + 1, zOff), 'foliage');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Tilted Timber Belfry Frame & Massive Cracked Verdigris-Bronze Abbey Bell
  // ---------------------------------------------------------------------------
  const bfCx = 82; // Centered over the center vaulted bay
  const bfHalfX = 16;
  const bfHalfZ = 16;
  const bfBaseY = 70;
  const bfTopY = 104;

  // Heavy oak sill beams bolted directly onto stone arcade parapet
  const sillCorners = [
    [bfCx - bfHalfX, cz - bfHalfZ],
    [bfCx + bfHalfX, cz - bfHalfZ],
    [bfCx + bfHalfX, cz + bfHalfZ],
    [bfCx - bfHalfX, cz + bfHalfZ],
  ];
  for (let i = 0; i < 4; i += 1) {
    const a = sillCorners[i];
    const b = sillCorners[(i + 1) % 4];
    stampTiltedBeam(g, [a[0] + stoneLeanX(bfBaseY), bfBaseY, a[1]], [b[0] + stoneLeanX(bfBaseY), bfBaseY, b[1]], 1.8, timberGrain, 'timber');
  }
  // Anchor sill beams solidly down onto vault masonry corners
  for (const [cx0, cz0] of sillCorners) {
    stampTiltedBeam(g, [cx0 + stoneLeanX(66), 66, cz0], [cx0 + stoneLeanX(bfBaseY), bfBaseY, cz0], 2.0, timberGrain, 'timber');
  }

  // 4 canted corner posts + diagonal knee braces leaning noticeably eastward
  const topCorners = sillCorners.map(([px, pz]) => [px + belfryLeanX(bfTopY), bfTopY, pz]);
  const botCorners = sillCorners.map(([px, pz]) => [px + stoneLeanX(bfBaseY), bfBaseY, pz]);
  for (let i = 0; i < 4; i += 1) {
    stampTiltedBeam(g, botCorners[i], topCorners[i], 1.7, timberGrain, 'timber');
    // Iron bolt bracket collars at sill & top
    const b = botCorners[i];
    const t = topCorners[i];
    g.box(Math.round(b[0]) - 2, bfBaseY + 1, b[2] - 2, Math.round(b[0]) + 2, bfBaseY + 3, b[2] + 2, 0x2f3338, 'iron');
    g.box(Math.round(t[0]) - 2, bfTopY - 3, t[2] - 2, Math.round(t[0]) + 2, bfTopY - 1, t[2] + 2, 0x2f3338, 'iron');
  }
  // Top tie-beams + dramatic X-bracing on left/right sides (leaving front/rear wide open to frame the bell!)
  for (let i = 0; i < 4; i += 1) {
    stampTiltedBeam(g, topCorners[i], topCorners[(i + 1) % 4], 1.7, timberGrain, 'timber');
  }
  // Diagonal braces on west (3->0) and east (1->2) faces
  for (const [iA, iB] of [[3, 0], [1, 2]]) {
    const midA = [
      (botCorners[iA][0] + topCorners[iA][0]) * 0.5,
      (bfBaseY + bfTopY) * 0.5,
      botCorners[iA][2],
    ];
    const midB = [
      (botCorners[iB][0] + topCorners[iB][0]) * 0.5,
      (bfBaseY + bfTopY) * 0.5,
      botCorners[iB][2],
    ];
    stampTiltedBeam(g, botCorners[iA], midB, 1.1, timberGrain, 'timber');
    stampTiltedBeam(g, botCorners[iB], midA, 1.1, timberGrain, 'timber');
    stampTiltedBeam(g, midA, topCorners[iB], 1.0, timberGrain, 'timber');
  }
  // Fixed corner knee braces framing the bell cleanly on front (+Z) and rear (-Z)
  for (const [iA, iB] of [[3, 2], [0, 1]]) {
    const lowA = [
      botCorners[iA][0] + (topCorners[iA][0] - botCorners[iA][0]) * 0.65,
      bfBaseY + (bfTopY - bfBaseY) * 0.65,
      botCorners[iA][2],
    ];
    const highMidA = [
      topCorners[iA][0] * 0.68 + topCorners[iB][0] * 0.32,
      bfTopY,
      topCorners[iA][2],
    ];
    stampTiltedBeam(g, lowA, highMidA, 1.0, timberGrain, 'timber');
    const lowB = [
      botCorners[iB][0] + (topCorners[iB][0] - botCorners[iB][0]) * 0.65,
      bfBaseY + (bfTopY - bfBaseY) * 0.65,
      botCorners[iB][2],
    ];
    const highMidB = [
      topCorners[iB][0] * 0.68 + topCorners[iA][0] * 0.32,
      bfTopY,
      topCorners[iB][2],
    ];
    stampTiltedBeam(g, lowB, highMidB, 1.0, timberGrain, 'timber');
  }

  // Heavy oak bell headstock spanning west-east across belfry crown
  const headY = 99;
  const headCx = Math.round(bfCx + belfryLeanX(headY));
  stampTiltedBeam(
    g,
    [bfCx - bfHalfX + belfryLeanX(headY), headY, cz],
    [bfCx + bfHalfX + belfryLeanX(headY), headY, cz],
    2.2,
    (x, y, z) => shadeColorHex(timberGrain(x, y, z), 0.85),
    'timber'
  );
  // Iron headstock straps & trunnion bearings
  g.box(headCx - 5, headY - 2, cz - 3, headCx - 4, headY + 2, cz + 3, 0x2b2f35, 'iron');
  g.box(headCx + 4, headY - 2, cz - 3, headCx + 5, headY + 2, cz + 3, 0x2b2f35, 'iron');

  // Lopsided pitched mossy slate belfry hood canopy connected with angled timber rafters!
  const hoodBaseY = bfTopY - 2; // Overlaps top tie-beams cleanly at y=102..104
  const hoodPeakY = 113;
  // Explicit 6-connected roof rafters tying eaves (cz±19) straight onto top beams (cz±16)!
  for (let rxOff = -bfHalfX; rxOff <= bfHalfX; rxOff += 8) {
    const lx0 = bfCx + rxOff + belfryLeanX(bfTopY);
    const lx1 = bfCx + rxOff + belfryLeanX(hoodPeakY);
    stampTiltedBeam(g, [lx0, hoodBaseY, cz - bfHalfZ - 3], [lx1, hoodPeakY - 1, cz], 1.1, timberGrain, 'timber');
    stampTiltedBeam(g, [lx0, hoodBaseY, cz + bfHalfZ + 3], [lx1, hoodPeakY - 1, cz], 1.1, timberGrain, 'timber');
  }
  for (let y = hoodBaseY; y <= hoodPeakY; y += 1) {
    const t = (y - hoodBaseY) / (hoodPeakY - hoodBaseY);
    const halfZ = Math.max(0, Math.round((bfHalfZ + 3) * (1 - t)));
    const leanX = belfryLeanX(y);
    const x0 = Math.round(bfCx - bfHalfX - 3 + leanX);
    const x1 = Math.round(bfCx + bfHalfX + 3 + leanX);
    for (let x = x0; x <= x1; x += 1) {
      // Subtle missing shingle notch near east edge for authentic ruin drama
      if (x > x1 - 6 && t > 0.25 && t < 0.72 && hash3(x >> 1, y, cz, 93) > 0.62) continue;
      const zL = cz - halfZ;
      const zR = cz + halfZ;
      g.box(x, y, zL, x, y, Math.min(zL + 1, zR), slateTile(x, y, zL), 'tile');
      g.box(x, y, Math.max(zR - 1, zL), x, y, zR, slateTile(x, y, zR), 'tile');
      // Oxidized bronze ridge cap & lush bog moss
      if (halfZ <= 1) {
        g.set(x, y + 1, cz, 0x457c6d, 'brass');
      } else if (hash3(x >> 1, y, zR, 97) > 0.60) {
        g.set(x, y + 1, zR, mossHex(x, y + 1, zR), 'foliage');
      } else if (hash3(x >> 1, y, zL, 99) > 0.64) {
        g.set(x, y + 1, zL, mossHex(x, y + 1, zL), 'foliage');
      }
    }
  }
  // Bent abbey wrought-iron cross finial rising cleanly from roof ridge (y=119 -> ~7.44m!)
  const finX = Math.round(bfCx + belfryLeanX(hoodPeakY));
  drawLine6(g, finX, hoodPeakY - 1, cz, finX + 2, 119, cz, 0x31363c, 'iron', 0.4);
  drawLine6(g, finX - 2, 116, cz, finX + 4, 117, cz, 0x31363c, 'iron', 0.4);

  // Massive Cracked Verdigris-Bronze Abbey Bell (hollow shell + clapper + bold split crack!)
  const bellBotY = 73;
  const bellTopY = 97;
  const bellH = bellTopY - bellBotY;
  // Iron suspension crown cannon attaching bell straight into oak headstock
  drawLine6(g, headCx, bellTopY - 1, cz, headCx, headY, cz, 0x34383d, 'iron', 2.0);

  const verdigrisBronzeColor = (x, y, z, t, isInner) => {
    if (isInner) return 0x333c36;
    const band = Math.sin(t * Math.PI * 10);
    const patinaWave = Math.sin(x * 0.24 + y * 0.14) + Math.cos(z * 0.22 - y * 0.18);
    // Sound-bow rim shows worn aged dark bronze beneath vivid turquoise verdigris streaks
    if (t < 0.12) {
      return patinaWave > 0.45 ? 0x458070 : 0x6f5f3f;
    }
    if (band > 0.72) {
      return 0x766444; // Raised cast bronze relief bands
    }
    if (patinaWave > 0.55) return 0x569682; // Bright drowned verdigris
    if (patinaWave > -0.25) return 0x3b7667; // Classic oxidized bronze-teal
    return 0x2b5349; // Deep shadowed patina
  };

  for (let y = bellBotY; y <= bellTopY; y += 1) {
    const t = (y - bellBotY) / bellH; // 0 = wide flaring rim, 1 = domed crown
    const bCx = bfCx + belfryLeanX(y) * 0.96;
    // Iconic medieval abbey bell profile: flared sound-bow, concave waist, domed shoulder
    const rOuter = t < 0.16
      ? 12.8 - t * 24
      : t < 0.74
        ? 9.0 - Math.sin(((t - 0.16) / 0.58) * Math.PI * 0.5) * 3.1
        : Math.max(2.0, 5.9 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.74) / 0.26, 2))));
    const wallT = t < 0.14 ? 2.4 : 1.7;
    const rInner = t > 0.88 ? 0 : Math.max(0, rOuter - wallT);

    // Jagged vertical fracture crack splitting the front (+Z) sound-bow skirt
    const crackCenterAngle = Math.PI * 0.5 + 0.16 + Math.sin(t * 14) * 0.08 + (t - 0.15) * 0.35;
    const crackHalfAng = t < 0.62 ? 0.19 * (1 - t * 1.25) : 0;

    const rMax = Math.ceil(rOuter);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;
        const ang = Math.atan2(dz, dx);
        const angDiff = Math.abs(Math.atan2(Math.sin(ang - crackCenterAngle), Math.cos(ang - crackCenterAngle)));
        if (crackHalfAng > 0.01 && angDiff < crackHalfAng) continue;
        const isInner = d < rInner + 0.9;
        const vx = Math.round(bCx + dx);
        const vz = cz + dz;
        g.set(vx, y, vz, verdigrisBronzeColor(vx, y, vz, t, isInner), 'brass');
      }
    }
  }
  // Heavy iron bell clapper hanging slightly askew inside hollow bell!
  const clapperTopX = Math.round(bfCx + belfryLeanX(94) * 0.96);
  const clapperBotX = Math.round(bfCx + belfryLeanX(71) * 0.96 + 2);
  drawLine6(g, clapperTopX, 95, cz, clapperBotX, 72, cz + 1, 0x2c3035, 'iron', 0.9);
  g.ellipsoid(clapperBotX, 71, cz + 1, 2.2, 2.4, 2.2, 0x35393f, 'iron');

  // ---------------------------------------------------------------------------
  // 4. Cold Pale-Teal Spirit-Lantern Hanging inside Central Vault
  // ---------------------------------------------------------------------------
  const lantX = Math.round(cbX - 1);
  const lantZ = cz + 6; // Forward enough to gleam unmistakably through the pointed arch!
  const lantTopY = 53;
  // 6-connected chain straight up to the central stone vault boss at y=71
  drawLine6(g, lantX, lantTopY + 3, lantZ, cbX, 70, cz, (x, y, z) => ((y % 3 === 0) ? 0x454a50 : 0x2b2f35), 'iron', 0);
  // Wrought-iron lantern cap & bottom finial
  g.box(lantX - 3, lantTopY + 1, lantZ - 3, lantX + 3, lantTopY + 1, lantZ + 3, 0x2d3238, 'iron');
  g.box(lantX - 2, lantTopY + 2, lantZ - 2, lantX + 2, lantTopY + 2, lantZ + 2, 0x383d44, 'iron');
  g.box(lantX - 1, lantTopY + 3, lantZ - 1, lantX + 1, lantTopY + 3, lantZ + 1, 0x2d3238, 'iron');
  // Bottom pan + finial
  const lantBotY = lantTopY - 8;
  g.box(lantX - 3, lantBotY, lantZ - 3, lantX + 3, lantBotY, lantZ + 3, 0x2d3238, 'iron');
  g.box(lantX - 1, lantBotY - 1, lantZ - 1, lantX + 1, lantBotY - 1, lantZ + 1, 0x3a4046, 'iron');
  g.set(lantX, lantBotY - 2, lantZ, 0x2d3238, 'iron');
  // Open corner iron ribs wrapping vivid pale-teal spirit core
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(lantX + sx, lantBotY + 1, lantZ + sz, lantX + sx, lantTopY, lantZ + sz, 0x2e3338, 'iron');
    }
  }
  g.box(lantX - 2, lantBotY + 1, lantZ - 2, lantX + 2, lantTopY, lantZ + 2, (x, y, z) => {
    const dy = Math.abs(y - (lantBotY + 4.5));
    const d = Math.hypot(x - lantX, z - lantZ) + dy * 0.45;
    if (d < 1.6) return 0xc7fff8; // White-cyan spectral heart
    if (d < 2.6) return 0x72f0e4; // Pale-teal glow
    return 0x38bdb4; // Cool spirit cyan edge
  }, 'emissive_rune');

  // Small votive spirit candle niche resting on the west pier plinth for scale
  const vnX = Math.round(pierXs[0] + stoneLeanX(19));
  const vnBaseY = sinkHeightAtX(pierXs[0]) + 4;
  g.box(vnX - 2, vnBaseY, arcadeZs[1] + 5, vnX + 2, vnBaseY + 1, arcadeZs[1] + 8, 0x5c5b52, 'stone');
  g.box(vnX - 1, vnBaseY + 2, arcadeZs[1] + 6, vnX + 1, vnBaseY + 4, arcadeZs[1] + 7, 0x62e8dc, 'emissive_rune');
  g.set(vnX, vnBaseY + 5, arcadeZs[1] + 6, 0xc7fff8, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Fallen Ruin Masonry, Thick Hanging Peat-Moss & Fen-Vine Drapes, Reeds
  // ---------------------------------------------------------------------------
  // Fallen broken fluted column drum resting on front-east apron
  const fdX = 114;
  const fdZ = 104;
  const fdBaseY = 2;
  for (let i = 0; i < 12; i += 1) {
    const cx0 = fdX + i;
    const cy0 = fdBaseY + 3;
    g.ellipsoid(cx0, cy0, fdZ + Math.round(i * 0.2), 1.4, 3.2, 3.2, (x, y, z) => limestoneColor(x, y, z, 'zy'), 'ashlar');
  }
  // Small pile of fallen arch voussoir blocks & moss near collapsed east pier
  const rubbleClusters = [
    [130, 88, 5, 4, 4],
    [138, 76, 4, 3, 5],
    [122, 100, 4, 3, 4],
    [44, 102, 5, 3, 3],
    [136, 42, 4, 3, 4],
  ];
  for (const [rx, rz, rw, rh, rd] of rubbleClusters) {
    const ry0 = Math.max(1, sinkHeightAtX(rx) - 1);
    g.box(rx - rw, ry0, rz - rd, rx + rw, ry0 + rh, rz + rd, (x, y, z) => limestoneColor(x, y, z, 'xz'), 'ashlar');
    g.box(rx - rw + 1, ry0 + rh + 1, rz - rd + 1, rx + rw - 1, ry0 + rh + 1, rz + rd - 1, mossHex, 'foliage');
  }

  // Thick peat-moss caps & hanging fen-vine drapes cascading from arches & parapet
  const hangVine = (vx, topY, vz, length, seed) => {
    let curX = vx;
    let curZ = vz;
    for (let dy = 0; dy < length; dy += 1) {
      const y = topY - dy;
      if (y <= 2) break;
      const sway = Math.round(Math.sin(dy * 0.28 + seed) * 0.65);
      const nx = clamp(vx + sway, 1, dimX - 2);
      const nz = clamp(vz + (dy % 5 === 0 ? (seed % 2 === 0 ? 1 : -1) : 0), 1, dimZ - 2);
      // Connect 6-connectedly back to previous voxel
      drawLine6(g, curX, y + 1, curZ, nx, y, nz, mossHex, 'foliage', 0);
      curX = nx;
      curZ = nz;
      if (dy % 4 === 1) {
        g.set(curX + 1, y, curZ, mossHex(curX + 1, y, curZ), 'foliage');
      }
      if (dy === 0 || dy === 1) {
        g.box(curX - 1, y, curZ - 1, curX + 1, y, curZ + 1, mossHex, 'foliage');
      }
    }
  };

  // Front (+Z) & Rear (-Z) arcade vine curtains
  const vineSpecs = [
    [39, 60, arcadeZs[1] + 3, 21, 1],
    [47, 65, arcadeZs[1] + 3, 15, 2],
    [55, 62, arcadeZs[1] + 3, 25, 3],
    [71, 61, arcadeZs[1] + 3, 18, 4],
    [82, 66, arcadeZs[1] + 3, 12, 5],
    [89, 60, arcadeZs[1] + 3, 23, 6],
    [103, 52, arcadeZs[1] + 3, 19, 7],
    [110, 46, arcadeZs[1] + 3, 14, 8],
    [43, 64, arcadeZs[0] - 3, 22, 9],
    [68, 63, arcadeZs[0] - 3, 18, 10],
    [85, 67, arcadeZs[0] - 3, 16, 11],
    [111, 56, arcadeZs[0] - 3, 24, 12],
    [122, 50, arcadeZs[0] - 3, 19, 13],
    // Belfry eave hanging vines anchored cleanly to hoodBaseY rafters!
    [bfCx - 12 + Math.round(belfryLeanX(102)), 102, cz + bfHalfZ + 3, 18, 14],
    [bfCx + 6 + Math.round(belfryLeanX(102)), 102, cz + bfHalfZ + 3, 22, 15],
    [bfCx + 15 + Math.round(belfryLeanX(102)), 102, cz - bfHalfZ - 3, 19, 16],
  ];
  for (const [vx, vy, vz, len, seed] of vineSpecs) {
    // Anchor top firmly into nearest solid stone/tile
    const anchorZ = vz > cz ? vz - 2 : vz + 2;
    drawLine6(g, vx, vy, anchorZ, vx, vy, vz, mossHex, 'foliage', 0);
    hangVine(vx, vy, vz, len, seed);
  }

  // Thick lush moss pads capping the tops of parapet walls & broken piers
  for (let x = pierXs[1]; x <= pierXs[2]; x += 1) {
    if (Math.sin(x * 0.25) > 0.1) {
      const lx = Math.round(x + stoneLeanX(74));
      g.box(lx, 74, arcadeZs[0] - 2, lx, 75, arcadeZs[0] + 2, mossHex, 'foliage');
      g.set(lx, 74, arcadeZs[1] + 2, mossHex(lx, 74, arcadeZs[1] + 2), 'foliage');
    }
  }
  // Marsh reed clusters sprouting around sunken peat skirt
  const reedClumps = [
    [16, 40], [18, 88], [32, 108], [58, 110], [92, 111],
    [128, 105], [142, 82], [146, 54], [140, 28], [108, 16], [52, 15], [22, 22],
  ];
  for (let ci = 0; ci < reedClumps.length; ci += 1) {
    const [rx, rz] = reedClumps[ci];
    for (let s = 0; s < 5; s += 1) {
      const ox = rx + Math.round((hash3(ci, s, 1, 201) - 0.5) * 6);
      const oz = rz + Math.round((hash3(ci, s, 2, 201) - 0.5) * 6);
      const h = 7 + Math.floor(hash3(ci, s, 3, 201) * 11);
      const tipX = ox + (s % 2 === 0 ? 1 : -1);
      const tipZ = oz + (s > 2 ? 1 : 0);
      drawLine6(g, ox, 1, oz, tipX, h, tipZ, (x, y) => (y > h - 3 ? 0x5d4a2d : lerpColorHex(0x2c4723, 0x56783d, y / h)), 'foliage', 0);
    }
  }

  // Ground-support connectivity prune: guarantees 0 floating voxels!
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = 'mistfen_willow_mire';
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '沉钟修道院回廊遗迹',
  nameEn: 'Sunken Bell Cloister Ruin',
  biomeId: 'mistfen_willow_mire',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
