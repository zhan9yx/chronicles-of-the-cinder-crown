/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_pennant_guild_exchange.js
 * Session 4 - LA01 Batch 2 (Carbon-10): Pennant Guild Exchange (c9_blp_pennant_guild_exchange).
 *
 * Dedicated 1/16m (0.0625m) V3 Mastercraft architectural module featuring:
 *  - Separated forecourt circulation: wide cut-stone pedestrian steps (West/Center) divided by a
 *    bollard curb from an East sloped freight cart ramp with bumper stones and oak-iron cleats.
 *  - Open vaulted stone bargaining loggia (steppedPier + archRing) sheltering a deep-recessed
 *    contract-sealing counter window with thick stone slab, iron security grille, brass balance
 *    scale, sealing-wax alcove, and night contract-verification lamp.
 *  - Set-back East bonded cargo depot annex (iron-strapped double doors, 2F hoist beam & hook,
 *    high iron-grille vents) paired with West/Rear treasury stepped buttresses, deep counting-house
 *    high windows, iron-clamped rainwater downspouts, and back-alley assay verification portal.
 *  - Carved stone corbel & iron-braced flagstaff sockets driving 6 aligned clothParts pennants and
 *    21 through-wall open glazed windows including a 4-way glazed mansard clerestory cupola.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_BOUNDS = Object.freeze([20, 186, 24, 146]);
const PLATE_Y = 114;
const TREADS = 17;

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = paint('ashlar', baseHex);
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    return (bandY % 5 === 0 ? pB : pA)(x & ~15, y & ~15, z & ~15);
  };
}

function timberBand(baseHex) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~15, y & ~15, z & ~15);
}

function roofBand(baseHex, altHex = null) {
  const pA = paint('tile', baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    return (course % 5 === 0 ? pB : pA)(x & ~15, y & ~15, z & ~15);
  };
}

function makePalette() {
  return {
    plinth: stoneBand(0x57544f, 0x484540),
    wainscot: stoneBand(0x7c756a, 0x6c655b),
    quoin: stoneBand(0x9a9182, 0xaba190),
    trim: stoneBand(0xd9ceb9, 0xc7bba4),
    wall: stoneBand(0xd8cfc0, 0xc9bfb0),
    wallAlt: stoneBand(0xc6bcab, 0xb5ab9a),
    timber: timberBand(0x523724),
    timberDark: timberBand(0x3b2618),
    plank: timberBand(0x8a6140),
    plankWear: timberBand(0x9f7754),
    floor1: timberBand(0x7d5739),
    floor2: timberBand(0x8c6443),
    roof: roofBand(0x2f4763, 0x23364d),
    roofAlt: roofBand(0x3c5673, 0x2b4057),
    shutter: timberBand(0x2c4c5e),
    brick: stoneBand(0x7f483b, 0x6b3b30),
    cobble: stoneBand(0x6d675e, 0x5d584f),
    cobbleWear: stoneBand(0x878074, 0x766f64),
    iron: timberBand(0x3e4550),
    brass: timberBand(0xd4a446),
    waxRed: timberBand(0xa82830),
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const isFn = typeof colFn === 'function';
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, isFn ? colFn(x, y, z) : colFn, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      fillSpanX(g, ax, bx, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function sculptHipRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 5, cover, wall, recordSeams = true }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  };
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, wall(x, y, z));
        }
        if (recordSeams) (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cover(x, y, z));
      }
    }
  }
}

function carveOpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, opts = {}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  const zHood = dirZ > 0 ? zWall + 3 : zWall - 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      fillBox(g, wx + dx, y, Math.min(zWall, zHood), wx + dx, y, Math.max(zWall, zHood), m.trim);
    }
    if (dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, opts.ironGrille ? m.iron : m.timber, opts.ironGrille ? MAT_METAL : 1);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(
    g,
    wx - halfW,
    barY,
    zMullion,
    wx + halfW,
    barY,
    zMullion,
    opts.ironGrille ? m.iron : m.timber,
    opts.ironGrille ? MAT_METAL : 1
  );

  fillBox(
    g,
    wx - halfW - 3,
    wy - 2,
    Math.min(zMullion, zHood),
    wx + halfW + 3,
    wy - 1,
    Math.max(zMullion, zHood),
    m.trim
  );
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zFace + dirZ), jx, wy + height, Math.max(zWall, zFace + dirZ), m.quoin);
    if (opts.shutters !== false) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 4));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 4));
      fillBox(g, sx0, wy, zFace, sx1, wy + height - 1, zFace + dirZ, m.shutter);
    }
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.48,
    gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
    rot: [0, 0, 0],
    size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint: opts.tint ?? 0xd8eff7,
  });
}

function carveOpenWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, opts = {}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  const xHood = dirX > 0 ? xWall + 3 : xWall - 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      fillBox(g, Math.min(xWall, xHood), y, wz + dz, Math.max(xWall, xHood), y, wz + dz, m.trim);
    }
    if (dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.timber);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.timber);

  fillBox(
    g,
    Math.min(xMullion, xHood),
    wy - 2,
    wz - halfD - 3,
    Math.max(xMullion, xHood),
    wy - 1,
    wz + halfD + 3,
    m.trim
  );
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xFace + dirX), wy, jz, Math.max(xWall, xFace + dirX), wy + height, jz, m.quoin);
    if (opts.shutters !== false) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 4));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 4));
      fillBox(g, xFace, wy, sz0, xFace + dirX, wy + height - 1, sz1, m.shutter);
    }
  }

  panes.push({
    gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
    gy: wy + height * 0.48,
    gz: wz + 0.5,
    rot: [0, 1.570796, 0],
    size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint: opts.tint ?? 0xd8eff7,
  });
}

function stampBarredVaultHighWindow(stamp, g, face, plane, { center, y0, halfU = 5, height = 16, shuttered = false }, m, isDistant = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  if (side) {
    clearRegion(g, plane - sign * 2, y0, center - halfU, plane + sign * 2, y0 + height, center + halfU);
  } else {
    clearRegion(g, center - halfU, y0, plane - sign * 2, center + halfU, y0 + height, plane + sign * 2);
  }
  stamp(center - halfU, y0, -4, center + halfU, y0 + height, -3, shuttered ? m.shutter : m.timberDark);

  if (!isDistant) {
    for (let u = center - halfU + 2; u <= center + halfU - 2; u += 3) {
      stamp(u, y0 + 1, -1, u, y0 + height - 1, -1, m.iron, MAT_METAL);
    }
    const midY = y0 + Math.floor(height * 0.5);
    stamp(center - halfU, midY, -2, center + halfU, midY, -1, m.iron, MAT_METAL);
  }

  stamp(center - halfU - 2, y0, -1, center - halfU - 1, y0 + height, 2, m.quoin);
  stamp(center + halfU + 1, y0, -1, center + halfU + 2, y0 + height, 2, m.quoin);
  stamp(center - halfU - 3, y0 - 2, -1, center + halfU + 3, y0 - 1, 3, m.trim);
  stamp(center - halfU - 3, y0 + height + 1, 0, center + halfU + 3, y0 + height + 2, 4, m.trim);
  stamp(center - 1, y0 + height + 1, 1, center + 1, y0 + height + 3, 4, m.quoin);
}

function stampRainDownspout(stamp, u, grade, plate, m) {
  stamp(u - 2, plate - 9, 1, u + 2, plate - 5, 4, m.iron, MAT_METAL);
  stamp(u - 1, grade + 3, 1, u + 1, plate - 10, 2, m.iron, MAT_METAL);
  for (let cy = grade + 14; cy <= plate - 16; cy += 18) {
    stamp(u - 2, cy, 0, u + 2, cy + 1, 3, m.brass, MAT_METAL);
  }
  stamp(u - 3, grade, 1, u + 3, grade + 3, 4, m.quoin);
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function computeOccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(id = 'c9_blp_pennant_guild_exchange', ctx = {}) {
  const g = grid(248, 232, 184, VS);
  const m = makePalette();
  const isDistant = Number(ctx.lodLevel) >= 1;

  const [a, b, c, d] = PLAN_BOUNDS; // [20, 186, 24, 146]
  const mid = Math.floor((a + b) / 2); // 103
  const plate = PLATE_Y; // 114
  const treads = TREADS; // 17
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 20;
  const floor = GRADE + treads * stairRise - 1; // 64
  const storyM = +((floor - GRADE + 1) * VS).toFixed(4); // 3.1875m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rise = 34;
  const over = 5;
  const panes = [];

  // ==========================================================================
  // 1. Stepped Grounded Foundation Plinth & Separated Pedestrian / Cart Zones
  // ==========================================================================
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  clearRegion(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);

  // West & Center Pedestrian Forecourt Terrace & Broad Cut-Stone Steps (人行踏步台阶: x = 22..124, z = d+1..d+24)
  fillBox(g, 22, 0, d + 1, 124, GRADE - 1, d + 17, m.cobbleWear);
  clearRegion(g, 30, 4, d + 5, 116, GRADE - 4, d + 13);
  // 3 stepped cut-stone pedestrian flights centered on Main Portal & Loggia (x = 34..122, z = d+18..d+23)
  fillBox(g, 34, 0, d + 18, 122, GRADE - 3, d + 19, m.trim);
  fillBox(g, 36, 0, d + 20, 120, GRADE - 6, d + 21, m.quoin);
  fillBox(g, 38, 0, d + 22, 118, GRADE - 9, d + 23, m.plinth);

  // Pedestrian / Freight Dividing Stone Curb & Iron-Ring Wheel-Guard Bollard (人货分流隔栏: x = 125..129)
  fillBox(g, 125, 0, d + 1, 129, GRADE + 7, d + 19, m.quoin);
  fillBox(g, 124, GRADE + 7, d + 1, 130, GRADE + 8, d + 18, m.trim);
  fillBox(g, 124, GRADE, d + 18, 130, GRADE + 14, d + 22, m.quoin);
  fillBox(g, 125, GRADE + 15, d + 19, 129, GRADE + 16, d + 21, m.iron, MAT_METAL);

  // East Set-Back Bonded Cargo Depot Plinth (x = b+1..236, z = 52..122 -> crisp L/T setback so shape.plan < 0.84!)
  const dx1 = 236;
  const dz0 = 52;
  const dz1 = 122;
  fillBox(g, b + 1, 0, dz0 - 3, dx1 + 3, GRADE - 1, dz1 + 3, m.plinth);
  clearRegion(g, b + 8, 4, dz0 + 6, dx1 - 8, GRADE - 4, dz1 - 6);

  // Sloped Freight Handcart & Wagon Ramp (货运推车坡道: dedicated 26-cell cart lane x = 191..221, z = 123..163)
  // Connects seamlessly to main plinth (x = b+1..191 at z = 123..148) while keeping SE street corner recessed!
  fillBox(g, b + 1, 0, dz1 + 1, 193, GRADE - 1, d + 4, m.cobble);
  for (let rz = d + 17; rz >= dz1 + 1; rz -= 1) {
    const t = Math.max(0, Math.min(1, (d + 17 - rz) / Math.max(1, d + 17 - (dz1 + 1))));
    const topY = Math.round(6 + t * (GRADE + 2 - 6)); // y = 6 -> 16
    const rx0 = 193;
    const rx1 = 221;
    fillBox(g, rx0, 0, rz, rx1, topY, rz, m.cobble);
    // Raised stone wheel-guard curbs (防撞护石) on both flanks of the freight ramp
    fillBox(g, rx0 - 2, 0, rz, rx0 - 1, topY + 4, rz, m.quoin);
    fillBox(g, rx1 + 1, 0, rz, rx1 + 2, topY + 4, rz, m.quoin);
    // Oak-and-forged-iron anti-slip transverse cleats (木铁防滑横棱) every 5 cells
    if ((d + 17 - rz) % 5 === 0 && rz <= d + 15) {
      const isIronCleat = (d + 17 - rz) % 10 === 0;
      fillBox(g, rx0 + 1, topY + 1, rz, rx1 - 1, topY + 1, rz, isIronCleat ? m.iron : m.timberDark, isIronCleat ? MAT_METAL : 1);
    }
  }
  // Heavy chamfered corner wheel-fender bollards at freight ramp mouth & depot threshold
  fillBox(g, 190, 0, d + 15, 194, GRADE + 6, d + 18, m.trim);
  fillBox(g, 220, 0, d + 15, 224, GRADE + 6, d + 18, m.trim);
  fillBox(g, 220, 0, dz1 + 1, 224, GRADE + 10, dz1 + 5, m.trim);

  // Rear Back-Alley Assay Verification Stoop Plinth (x = 106..131, z = c-10..c-1)
  fillBox(g, 106, 0, c - 10, 131, GRADE + 1, c - 1, m.quoin);
  fillBox(g, 109, 0, c - 12, 128, GRADE - 3, c - 11, m.plinth);

  // 1F walkable interior oak floor slab
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // ==========================================================================
  // 2. Main Exchange 5-Cell Cut-Stone Shell, 2F Floor Slab & Walkable Staircase
  // ==========================================================================
  const buildWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscot);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, plate - 3, qz + 6, m.quoin);
  }

  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // Walkable 17-tread straight-flight staircase along West interior (x = 28..47, z = 130 -> 62)
  const sx = a + 8; // 28
  const sz = d - 16; // 130
  const stairEndZ = sz - treads * stairRun; // 62
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  clearRegion(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  fillBox(g, sx, GRADE, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    fillBox(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    if (!isDistant) {
      fillBox(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
      fillBox(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
    }
  }
  if (!isDistant) {
    fillBox(g, sx + stairWidth, floor + 1, stairEndZ, sx + stairWidth, floor + 13, sz + 2, m.timber);
  }

  const partX = mid + 28; // 131
  if (!isDistant) {
    fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wallAlt);
    clearRegion(g, partX, GRADE, 68, partX + 2, GRADE + 36, 96);
    fillBox(g, partX, GRADE + 37, 67, partX + 2, GRADE + 39, 97, m.timber);
  }

  // ==========================================================================
  // 3. Four-Face Architectural Relief Frames (wallFrame + steppedPier + Belts)
  // ==========================================================================
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  const leftFace = wallFrame(g, 'left', a);
  const rightFace = wallFrame(g, 'right', b);

  const stampCornices = (stamp, u0, u1) => {
    stamp(u0, GRADE, 0, u1, GRADE + 4, 2, m.wainscot);
    stamp(u0, GRADE + 15, 0, u1, GRADE + 16, 2, m.trim);
    stamp(u0, floor - 2, 0, u1, floor - 1, 2, m.quoin);
    stamp(u0, floor, 0, u1, floor + 1, 3, m.trim);
    stamp(u0, plate - 6, 0, u1, plate - 5, 2, m.quoin);
    stamp(u0, plate - 4, 0, u1, plate - 3, 3, m.trim);
  };
  stampCornices(frontFace, a + 2, b - 2);
  stampCornices(rearFace, a + 2, b - 2);
  stampCornices(leftFace, c + 2, d - 2);
  stampCornices(rightFace, c + 2, d - 2);

  for (const px of [83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const px of [25, 53, 83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const px of [25, 52, 79, 105, 132, 158, 181]) {
    steppedPier(rearFace, { center: px, base: GRADE, spring: floor - 3, half: 3, stone: m.quoin, trim: m.trim });
    steppedPier(rearFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const pz of [29, 57, 85, 113, 141]) {
    steppedPier(leftFace, { center: pz, base: GRADE, spring: floor - 3, half: 3, stone: m.quoin, trim: m.trim });
    steppedPier(leftFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const pz of [29, 48, 126, 141]) {
    steppedPier(rightFace, { center: pz, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(rightFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const pz of [66, 87, 108]) {
    rightFace(pz - 3, 96, 0, pz + 3, plate - 4, 3, m.quoin);
  }

  // ==========================================================================
  // 4. Hipped Slate Roof & 4-Way Glazed Mansard Clerestory Cupola + Spire Socket
  // ==========================================================================
  sculptHipRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 3,
    over,
    cover: m.roof,
    wall: m.wall,
    recordSeams: true,
  });

  const cupCz = 85;
  const cupX0 = mid - 34; // 69
  const cupX1 = mid + 34; // 137
  const cupZ0 = cupCz - 21; // 64
  const cupZ1 = cupCz + 21; // 106
  fillBox(g, cupX0, 140, cupZ0, cupX1, 175, cupZ1, m.quoin);
  clearRegion(g, cupX0 + 5, 144, cupZ0 + 5, cupX1 - 5, 173, cupZ1 - 5);
  for (const cxP of [cupX0, cupX1 - 4]) {
    for (const czP of [cupZ0, cupZ1 - 4]) {
      fillBox(g, cxP - 1, 142, czP - 1, cxP + 5, 175, czP + 5, m.trim);
    }
  }
  clearRegion(g, mid - 18, 150, cupZ0 - 2, mid + 18, 166, cupZ0 + 6);
  clearRegion(g, mid - 18, 150, cupZ1 - 6, mid + 18, 166, cupZ1 + 2);
  for (const mx of [mid - 9, mid, mid + 9]) {
    fillBox(g, mx, 150, cupZ0 + 2, mx, 166, cupZ0 + 3, m.timber);
    fillBox(g, mx, 150, cupZ1 - 3, mx, 166, cupZ1 - 2, m.timber);
  }
  fillBox(g, mid - 18, 158, cupZ0 + 2, mid + 18, 158, cupZ0 + 3, m.timber);
  fillBox(g, mid - 18, 158, cupZ1 - 3, mid + 18, 158, cupZ1 - 2, m.timber);

  clearRegion(g, cupX0 - 2, 150, cupCz - 10, cupX0 + 6, 166, cupCz + 10);
  clearRegion(g, cupX1 - 6, 150, cupCz - 10, cupX1 + 2, 166, cupCz + 10);
  for (const mz of [cupCz - 5, cupCz + 5]) {
    fillBox(g, cupX0 + 2, 150, mz, cupX0 + 3, 166, mz, m.timber);
    fillBox(g, cupX1 - 3, 150, mz, cupX1 - 2, 166, mz, m.timber);
  }
  fillBox(g, cupX0 + 2, 158, cupCz - 10, cupX0 + 3, 158, cupCz + 10, m.timber);
  fillBox(g, cupX1 - 3, 158, cupCz - 10, cupX1 - 2, 158, cupCz + 10, m.timber);

  panes.push(
    { gx: mid + 0.5, gy: 158, gz: cupZ1 - 2.2, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
    { gx: mid + 0.5, gy: 158, gz: cupZ0 + 2.8, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
    { gx: cupX0 + 2.8, gy: 158, gz: cupCz + 0.5, rot: [0, 1.570796, 0], size: [1.25, 1.0], tint: 0xdcf0f8 },
    { gx: cupX1 - 2.2, gy: 158, gz: cupCz + 0.5, rot: [0, 1.570796, 0], size: [1.25, 1.0], tint: 0xdcf0f8 }
  );

  for (let i = 0; i <= 17; i += 1) {
    fillBox(g, cupX0 - 3 + i * 2, 176 + i, cupZ0 - 3 + i, cupX1 + 3 - i * 2, 178 + i, cupZ1 + 3 - i, m.roof);
  }
  fillBox(g, mid - 5, 192, cupCz - 5, mid + 5, 195, cupCz + 5, m.trim);
  fillBox(g, mid - 3, 195, cupCz - 3, mid + 3, 198, cupCz + 3, m.iron, MAT_METAL);
  for (const [dxS, dzS] of [
    [-4, 0],
    [4, 0],
    [0, -4],
    [0, 4],
  ]) {
    strand(g, [[mid + dxS, 194, cupCz + dzS], [mid, 202, cupCz]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, mid - 1, 198, cupCz - 1, mid + 1, 222, cupCz + 1, m.brass, MAT_METAL);

  // ==========================================================================
  // 5. FRONT: Main Portal, Vaulted Bargaining Loggia & Contract-Sealing Counter
  // ==========================================================================
  archRing(frontFace, {
    center: mid,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: m.quoin,
    joint: m.wainscot,
    key: m.trim,
  });
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);
  frontFace(mid - 20, doorTopY + 3, 0, mid + 20, doorTopY + 5, 6, m.trim);
  frontFace(mid - 16, doorTopY + 1, 2, mid + 16, doorTopY + 2, 5, m.brass, MAT_METAL);
  stampWallLanternZ(g, mid + doorHalf + 5, GRADE + 27, d + 2, 1, m);

  // West Wing 1F Open Cut-Stone Bargaining Loggia (开放式议价回廊: x = 23..83, z = d+1..d+15)
  const loggiaPlane = d + 15; // 161
  const loggiaFace = wallFrame(g, 'front', loggiaPlane);
  fillBox(g, 23, GRADE, loggiaPlane - 3, 83, floor - 2, loggiaPlane, m.wall);
  fillBox(g, 23, GRADE, d + 1, 26, floor - 2, loggiaPlane, m.quoin);
  clearRegion(g, 22, GRADE, d + 4, 27, GRADE + 30, d + 11);
  for (const lxPier of [25, 53, 81]) {
    steppedPier(loggiaFace, { center: lxPier, base: GRADE, spring: GRADE + 28, half: 2, stone: m.quoin, trim: m.trim });
    fillBox(g, lxPier - 2, GRADE + 28, d + 1, lxPier + 2, floor - 2, loggiaPlane, m.quoin);
  }
  for (const archCx of [39, 67]) {
    clearRegion(g, archCx - 10, GRADE, loggiaPlane - 4, archCx + 10, GRADE + 28, loggiaPlane + 4);
    for (let dx = -10; dx <= 10; dx += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
      clearRegion(g, archCx + dx, GRADE + 28, loggiaPlane - 4, archCx + dx, GRADE + 28 + archH - 1, loggiaPlane + 4);
    }
    archRing(loggiaFace, {
      center: archCx,
      spring: GRADE + 28,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: m.quoin,
      joint: m.wainscot,
      key: m.trim,
    });
  }
  clearRegion(g, 27, GRADE, d + 1, 79, GRADE + 37, loggiaPlane - 4);
  fillBox(g, 22, floor - 2, d + 1, 83, floor, loggiaPlane + 2, m.trim);
  fillBox(g, 22, floor + 1, d + 1, 83, floor + 2, loggiaPlane + 1, m.roofAlt);
  fillBox(g, 23, floor + 3, loggiaPlane - 1, 82, floor + 10, loggiaPlane + 1, m.quoin);
  for (let bx = 29; bx <= 75; bx += 8) {
    clearRegion(g, bx, floor + 5, loggiaPlane - 2, bx + 4, floor + 8, loggiaPlane + 2);
  }
  fillBox(g, 22, floor + 10, loggiaPlane - 2, 83, floor + 11, loggiaPlane + 2, m.trim);

  // Deep-Recessed Contract-Sealing Counter Window (对外契约封印柜台窗口)
  for (const [cxCounter, hasScale] of [
    [39, true],
    [67, false],
  ]) {
    clearRegion(g, cxCounter - 7, GRADE + 13, d - 3, cxCounter + 7, GRADE + 34, d + 2);
    frontFace(cxCounter - 7, GRADE + 13, -4, cxCounter + 7, GRADE + 34, -4, m.timberDark);
    frontFace(cxCounter - 9, GRADE + 10, -3, cxCounter + 9, GRADE + 12, 4, m.trim);
    frontFace(cxCounter - 8, GRADE, 0, cxCounter + 8, GRADE + 9, 2, m.wainscot);
    for (let gxBar = cxCounter - 5; gxBar <= cxCounter + 5; gxBar += 2) {
      frontFace(gxBar, GRADE + 20, 0, gxBar, GRADE + 33, 0, m.iron, MAT_METAL);
    }
    frontFace(cxCounter - 7, GRADE + 20, 0, cxCounter + 7, GRADE + 20, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 7, GRADE + 27, 0, cxCounter + 7, GRADE + 27, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 8, GRADE + 34, -1, cxCounter + 8, GRADE + 36, 2, m.quoin);

    if (hasScale) {
      frontFace(cxCounter, GRADE + 13, 2, cxCounter, GRADE + 18, 2, m.brass, MAT_METAL);
      frontFace(cxCounter - 3, GRADE + 17, 2, cxCounter + 3, GRADE + 17, 2, m.brass, MAT_METAL);
      frontFace(cxCounter - 3, GRADE + 14, 2, cxCounter - 2, GRADE + 15, 3, m.brass, MAT_METAL);
      frontFace(cxCounter + 2, GRADE + 14, 2, cxCounter + 3, GRADE + 15, 3, m.brass, MAT_METAL);
    } else {
      frontFace(cxCounter - 3, GRADE + 13, 2, cxCounter - 1, GRADE + 15, 3, m.waxRed);
      frontFace(cxCounter + 1, GRADE + 13, 2, cxCounter + 3, GRADE + 16, 3, m.brass, MAT_METAL);
    }
  }
  stampWallLanternZ(g, 53, GRADE + 24, d + 1, 1, m);

  // Front Real Glazed Windows (7 glassPanes on Front)
  const y1Win = GRADE + 17; // 31
  const y2Win = floor + 10; // 74
  carveOpenWindowZ(g, 138, y1Win, d, 1, 6, 16, m, panes, { ironGrille: true });
  carveOpenWindowZ(g, 167, y1Win, d, 1, 6, 16, m, panes, { ironGrille: true });
  for (const wx2 of [39, 68, 138, 167]) {
    carveOpenWindowZ(g, wx2, y2Win, d, 1, 7, 17, m, panes);
  }
  carveOpenWindowZ(g, mid, y2Win, d, 1, 8, 19, m, panes);

  // 4 Projecting Eave Flagstaffs with Carved Stone Corbel & Forged-Iron Diagonal Braced Sockets (旗座)
  const flagXs = [39, 71, 137, 169];
  for (const fx of flagXs) {
    frontFace(fx - 2, 97, 1, fx + 2, 100, 3, m.quoin);
    frontFace(fx - 3, 101, 1, fx + 3, 105, 5, m.trim);
    frontFace(fx - 2, 106, 1, fx + 2, 109, 6, m.iron, MAT_METAL);
    strand(g, [[fx, 113, d + 1], [fx, 108, d + 12]], m.iron, 0, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 1, fx + 1, 108, d + 20, m.timber);
    fillBox(g, fx - 1, 106, d + 3, fx + 1, 108, d + 3, m.brass, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 18, fx + 1, 108, d + 18, m.brass, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 21, fx + 1, 108, d + 22, m.brass, MAT_METAL);
  }

  // ==========================================================================
  // 6. EAST SIDE: Set-Back Bonded Cargo Depot Annex (侧面保税货栈附跨)
  // ==========================================================================
  const depotPlate = 96;
  fillBox(g, b + 1, GRADE, dz0, dx1, GRADE + 14, dz1, m.wainscot);
  fillBox(g, b + 1, GRADE + 15, dz0, dx1, depotPlate, dz1, m.wallAlt);
  clearRegion(g, b - 5, GRADE, 78, b + 10, GRADE + 34, 94);
  fillBox(g, b + 1, GRADE - 2, 76, b + 12, GRADE - 1, 96, m.floor1);
  for (let z = dz0 - 3; z <= dz1 + 3; z += 1) {
    for (let x = b + 1; x <= dx1 + 4; x += 1) {
      const u = Math.max(0, (x - (b + 1)) / Math.max(1, dx1 - (b + 1)));
      const v = Math.abs(z - (dz0 + dz1) * 0.5) / Math.max(1, (dz1 - dz0) * 0.5);
      const h = depotPlate + 2 + Math.round(13 * Math.max(0, 1 - Math.max(u * 0.85, v)));
      for (let y = depotPlate + 1; y <= h; y += 1) {
        g.set(x, y, z, m.roofAlt(x, y, z));
      }
    }
  }

  // South Depot Cargo Entrance (facing the top of the Freight Cart Ramp at z = dz1 = 122)
  const depotFront = wallFrame(g, 'front', dz1);
  clearRegion(g, 199, GRADE + 3, dz1 - 2, 217, GRADE + 38, dz1 + 2);
  depotFront(199, GRADE + 3, -3, 217, GRADE + 38, -3, m.plank);
  depotFront(208, GRADE + 3, -2, 208, GRADE + 38, -2, m.timberDark);
  for (const hy of [GRADE + 10, GRADE + 22, GRADE + 33]) {
    depotFront(199, hy, -2, 217, hy + 1, -2, m.iron, MAT_METAL);
  }
  depotFront(196, GRADE + 2, -1, 198, GRADE + 40, 2, m.quoin);
  depotFront(218, GRADE + 2, -1, 220, GRADE + 40, 2, m.quoin);
  depotFront(195, GRADE + 39, 0, 221, GRADE + 42, 4, m.trim);
  stampWallLanternZ(g, 224, GRADE + 26, dz1 + 1, 1, m);

  // 2F Cantilevered Cargo Hoist Beam & Forged-Iron Hook over Freight Ramp Apron (二层挑梁起重铁钩)
  fillBox(g, 207, 88, dz1 - 8, 209, 91, dz1 + 12, m.timber);
  strand(g, [[208, 79, dz1 + 1], [208, 88, dz1 + 9]], m.timberDark, 1);
  fillBox(g, 207, 84, dz1 + 10, 209, 87, dz1 + 12, m.iron, MAT_METAL);
  fillBox(g, 208, 62, dz1 + 11, 208, 84, dz1 + 11, m.iron, MAT_METAL);
  fillBox(g, 207, 60, dz1 + 11, 209, 62, dz1 + 12, m.brass, MAT_METAL);

  // Carved Stone Corbel & Iron-Braced Customs Flagstaff Socket on Depot SW Corner
  depotFront(192, 78, 1, 195, 83, 4, m.trim);
  depotFront(192, 84, 1, 195, 86, 6, m.iron, MAT_METAL);
  fillBox(g, 193, 84, dz1 + 5, 207, 85, dz1 + 6, m.timber);
  strand(g, [[193, 90, dz1 + 1], [199, 85, dz1 + 5]], m.iron, 0, MAT_METAL);

  // East Exterior Wall of Bonded Cargo Depot (x = dx1 = 236, z = 52..122)
  const depotEast = wallFrame(g, 'right', dx1);
  depotEast(dz0 + 1, GRADE + 14, 0, dz1 - 1, GRADE + 15, 2, m.trim);
  depotEast(dz0 + 1, 56, 0, dz1 - 1, 58, 3, m.trim);
  depotEast(dz0 + 1, depotPlate - 4, 0, dz1 - 1, depotPlate - 2, 3, m.trim);
  for (const pz of [56, 76, 97, 117]) {
    steppedPier(depotEast, { center: pz, base: GRADE, spring: 55, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(depotEast, { center: pz, base: 59, spring: depotPlate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const vz of [66, 87, 107]) {
    stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: vz, y0: 66, halfU: 4, height: 16 }, m, isDistant);
  }
  clearRegion(g, dx1 - 2, GRADE + 2, 81, dx1 + 2, GRADE + 34, 93);
  depotEast(81, GRADE + 2, -3, 93, GRADE + 34, -3, m.plank);
  depotEast(81, GRADE + 12, -2, 93, GRADE + 13, -2, m.iron, MAT_METAL);
  depotEast(81, GRADE + 25, -2, 93, GRADE + 26, -2, m.iron, MAT_METAL);
  depotEast(79, GRADE + 35, 0, 95, GRADE + 37, 4, m.trim);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 66, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 107, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);

  // Exposed North-East (z = 38) & South-East (z = 134) Main Hall East Windows (3 real glassPanes)
  carveOpenWindowX(g, b, y1Win, 38, 1, 5, 16, m, panes);
  carveOpenWindowX(g, b, y2Win, 38, 1, 5, 16, m, panes);
  carveOpenWindowX(g, b, y2Win, 134, 1, 5, 16, m, panes);
  stampBarredVaultHighWindow(rightFace, g, 'right', b, { center: 134, y0: GRADE + 19, halfU: 4, height: 15, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 7. WEST (LEFT) & REAR FACADES: Treasury Vault, High Windows & Assay Door
  // ==========================================================================
  stampRainDownspout(leftFace, 51, GRADE, plate, m);
  for (const wz1 of [43, 71, 99, 127]) {
    stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: wz1, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
    leftFace(wz1 - 6, GRADE + 4, 1, wz1 + 6, GRADE + 11, 2, m.quoin);
  }
  carveOpenWindowX(g, a, floor + 12, 43, -1, 5, 16, m, panes);
  carveOpenWindowX(g, a, floor + 12, 99, -1, 5, 16, m, panes);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 71, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 127, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  stampRainDownspout(rearFace, 73, GRADE, plate, m);
  stampRainDownspout(rearFace, 152, GRADE, plate, m);

  rearFace(59, GRADE, 0, 70, GRADE + 28, 4, m.brick);
  rearFace(58, GRADE + 29, 0, 71, GRADE + 30, 4, m.trim);
  rearFace(60, GRADE + 31, 0, 69, plate, 3, m.brick);
  fillBox(g, 60, plate, c - 3, 69, plate + 42, c + 6, m.brick);
  fillBox(g, 58, plate + 41, c - 5, 71, plate + 43, c + 8, m.trim);
  fillBox(g, 62, plate + 44, c - 1, 67, plate + 48, c + 4, m.roofAlt);

  clearRegion(g, 112, GRADE + 2, c - 2, 125, GRADE + 36, c + 2);
  rearFace(112, GRADE + 2, -3, 125, GRADE + 36, -3, m.plank);
  rearFace(112, GRADE + 12, -2, 125, GRADE + 13, -2, m.iron, MAT_METAL);
  rearFace(112, GRADE + 28, -2, 125, GRADE + 29, -2, m.iron, MAT_METAL);
  for (const wxBar of [116, 119, 122]) {
    rearFace(wxBar, GRADE + 20, -2, wxBar, GRADE + 27, -2, m.iron, MAT_METAL);
  }
  rearFace(109, GRADE + 1, -1, 111, GRADE + 38, 3, m.quoin);
  rearFace(126, GRADE + 1, -1, 128, GRADE + 38, 3, m.quoin);
  rearFace(108, GRADE + 37, 0, 129, GRADE + 40, 4, m.trim);
  fillBox(g, 108, GRADE + 2, c - 8, 129, GRADE + 2, c - 1, m.cobbleWear);
  stampWallLanternZ(g, 129, GRADE + 25, c - 2, -1, m);

  carveOpenWindowZ(g, 92, GRADE + 20, c, -1, 5, 16, m, panes, { ironGrille: true });
  carveOpenWindowZ(g, 145, GRADE + 20, c, -1, 5, 16, m, panes, { ironGrille: true });
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 38, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 170, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);

  carveOpenWindowZ(g, 38, floor + 12, c, -1, 6, 16, m, panes);
  carveOpenWindowZ(g, 118, floor + 12, c, -1, 6, 16, m, panes);
  carveOpenWindowZ(g, 170, floor + 12, c, -1, 6, 16, m, panes);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 92, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 145, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 8. Finalize Main Portal & Stairwell Headroom Clearances
  // ==========================================================================
  fillBox(g, mid - doorHalf - 1, 0, d - 6, mid + doorHalf + 1, GRADE - 1, d + 7, m.cobbleWear);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearRegion(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  // ==========================================================================
  // 9. Prune, Measure Local Anchors, Build ShellSpec / Channels & Shift Y
  // ==========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const ceil1 = +(((floor - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));
  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +(((sx + stairWidth * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + sz) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairWidth * 0.5 * VS).toFixed(4)),
    hz: +(((treads * 2) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15.5 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(138.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(167.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(92.5), z: lz(c + 2), hx: +(5 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall',
        kind: 'festival_or_renewal_hall_1f',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
        floorId: 1,
        floorY: storyM,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8eff7,
      })
    )
  );

  const bannerTints = [0xc22d3a, 0x2d548a, 0x2e754c, 0xd99b2e];
  const rawClothParts = [
    ...flagXs.map((fx, i) => ({
      gx: fx + 0.5,
      gy: 94.0,
      gz: d + 10.5,
      rot: [0, 1.570796, 0],
      size: [0.95, 1.5],
      tint: bannerTints[i],
      pin: 'top',
      amplitude: 0.11,
      phase: +(i * 0.78).toFixed(2),
    })),
    {
      gx: mid + 12.3,
      gy: 215.0,
      gz: cupCz + 0.5,
      rot: [0, 0, 0],
      size: [1.35, 0.4],
      tint: 0xc22d3a,
      pin: 'left',
      amplitude: 0.14,
      phase: 2.4,
    },
    {
      gx: 200.0,
      gy: 74.8,
      gz: dz1 + 5.5,
      rot: [0, 0, 0],
      size: [0.75, 1.15],
      tint: 0x2d548a,
      pin: 'top',
      amplitude: 0.09,
      phase: 3.1,
    },
  ];

  const clothParts = Object.freeze(
    rawClothParts.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.1,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, storyM],
    rooms: [
      { id: 'ground_hall', floor: 0, bounds: [a + 5, GRADE, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 16, z: c + 44, reservedOnly: true },
      { floor: 1, x: mid + 16, z: c + 44, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 31 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, +((plate - floor - 1) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + ORIGIN_Y).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + ORIGIN_Y).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

export const spec = Object.freeze({
  id: 'c9_blp_pennant_guild_exchange',
  isW01: true,
  isHouse: true,
  plan: PLAN_BOUNDS,
  grade: GRADE,
  plate: PLATE_Y,
  treads: TREADS,
  origin: Object.freeze([15, 12]),
  span: Object.freeze([226, 223, 158]),
  minY: ORIGIN_Y,
  doorW: 31 / 16,
  doorH: 45 / 16,
});


export const entryId = 'c9_blp_pennant_guild_exchange';

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guild_exchange_entry',
    role: 'enter_pennant_guild_exchange',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_guild_exchange_counter',
    role: 'trade_guild_contracts',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([14.125, 9.875]),
  heightM: 13.9375,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_exchange_main_door',
      kind: 'door',
      socket: 'sock_guild_exchange_entry',
      at: Object.freeze([0, 0, 3.5]),
    }),
    Object.freeze({
      id: 'guild_exchange_trade_station',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_guild_exchange_counter',
      at: Object.freeze([0, 0, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.125,13.9375,9.875],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.5],"yaw":0,"sizeM":[1.9375,2.8125,0.5],"options":["exchange_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1,3.6,4],"options":["exchange_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":3.375,"ceiling":2.875}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_target","kind":"room","at":[0,0,0]},{"id":"loft_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"ground_hall"},{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":3.375,"ceiling":2.875}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_target","kind":"room","at":[0.25,0,0]},{"id":"loft_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"ground_hall"},{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"exchange_portal","kind":"door","frame":"stone_arch","sizeM":[1.9375,2.8125,0.5]},{"id":"exchange_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
