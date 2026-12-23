/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_windmill_granary_estate.js
 * Session 4 - LA01 Batch 1 (Carbon-02): Windmill Granary Estate (c9_blp_windmill_granary_estate).
 *
 * Dedicated 1/16m (0.0625m) V3 Mastercraft architectural module featuring:
 *  - Cantilevered 2F sack-hoist loading platform with bumper curb, safety rails, overhead braced
 *    oak hoist beam, forged-iron pulley wheel/hook chain, and 1F worn stone receiving pallet stage.
 *  - Trestle-supported wood-and-iron sloped grain offloading chute with divider sluice gate and
 *    cut-stone sack-receiving stage linking the windmill tower to the rear granary service bay.
 *  - Deep-recessed (>= 3 cells) timber grain-drying louvers with projecting stone sills, rain
 *    drip-hoods, and stepped masonry buttresses across rear, west, east, and gable attic walls.
 *  - 14 through-wall open mullioned windows with real glassPanes (0 fake emissive_glass voxels)
 *    and isolated 'granary_rotor' 4-sail kinetic rotor with >0.85m clearance and 0 projection clip.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { drape, finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';
const MAT_ROTOR = 'granary_rotor';

const PLAN_BOUNDS = Object.freeze([14, 146, 28, 146]);
const PLATE_Y = 110;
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
    return (bandY % 5 === 0 ? pB : pA)(x & ~31, y & ~31, z & ~31);
  };
}

function timberBand(baseHex) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~31, y & ~31, z & ~31);
}

function roofBand(baseHex, altHex = null) {
  const pA = paint('tile', baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    return (course % 5 === 0 ? pB : pA)(x & ~31, y & ~31, z & ~31);
  };
}

function makePalette() {
  return {
    plinth: stoneBand(0x5a554d, 0x4b463f),
    wainscot: stoneBand(0x7c7366, 0x6b6357),
    quoin: stoneBand(0x9a8f7e, 0xa89d8b),
    trim: stoneBand(0xc8bba3, 0xb5a78e),
    wall: stoneBand(0xe6dcc6, 0xd8cdb5),
    wallAlt: stoneBand(0xd6cab2, 0xc4b79e),
    timber: timberBand(0x4e3522),
    timberDark: timberBand(0x3b2718),
    plank: timberBand(0x946b42),
    plankWear: timberBand(0xa88258),
    floor1: timberBand(0x7c5736),
    floor2: timberBand(0x88613d),
    roof: roofBand(0xa64e34, 0x873d27),
    roofAlt: roofBand(0x843b25, 0x6e301d),
    shutter: timberBand(0x395c4e),
    louver: timberBand(0x63452c),
    brick: stoneBand(0x8c4937, 0x753c2d),
    cobble: stoneBand(0x6b655c, 0x5c564e),
    cobbleWear: stoneBand(0x837b6f, 0x746c61),
    iron: timberBand(0x363c45),
    brass: timberBand(0xc69844),
    silkA: timberBand(0xb85233),
    silkB: timberBand(0xf0d699),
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

function sculptGableRoof(g, { x0, x1, z0, z1, plate, rise, over = 5, cover, wall, timber }) {
  const cz = (z0 + z1) * 0.5;
  const halfSpan = Math.max(1, z1 - cz);
  const at = (z) => {
    const v = Math.abs(z - cz) / halfSpan;
    return plate + 2 + Math.round(rise * Math.max(0, 1 - v));
  };

  // Solid gable masonry triangles on West (x0..x0+4) and East (x1-4..x1) walls
  for (let z = z0; z <= z1; z += 1) {
    const topY = at(z) - 1;
    for (let y = plate + 1; y <= topY; y += 1) {
      fillSpanX(g, x0, x0 + 4, y, z, wall);
      fillSpanX(g, x1 - 4, x1, y, z, wall);
    }
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = at(z);
    const low = Math.min(h - 2, at(z - 1), at(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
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
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      const isBarge = x <= x0 - over + 1 || x >= x1 + over - 1;
      const colFn = isBarge ? timber : cover;
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, colFn(x, y, z));
      }
    }
  }

  const ridgeZ = Math.round(cz);
  const ridgeTop = plate + 2 + rise;
  fillBox(g, x0 - over, ridgeTop - 1, ridgeZ - 1, x1 + over, ridgeTop + 1, ridgeZ + 1, timber);
}

function carveOpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, tint = 0xffe2a4) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zGlaze = zMullion - dirZ;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  const zHood = dirZ > 0 ? zWall + 3 : zWall - 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    if (dx > -halfW && dx < halfW) {
      fillBox(g, wx + dx, wy, zGlaze, wx + dx, topY - 1, zGlaze, 0xffd98a, MAT_RUNE);
    }
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      fillBox(g, wx + dx, y, Math.min(zWall, zHood), wx + dx, y, Math.max(zWall, zHood), m.trim);
    }
    if (dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, m.timber);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.timber);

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
    const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
    const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
    fillBox(g, sx0, wy, zFace, sx1, wy + height - 1, zFace + dirZ, m.shutter);
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.48,
    gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
    rot: [0, 0, 0],
    size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint,
  });
}

function carveOpenWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, tint = 0xffe2a4) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xGlaze = xMullion - dirX;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  const xHood = dirX > 0 ? xWall + 3 : xWall - 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    if (dz > -halfD && dz < halfD) {
      fillBox(g, xGlaze, wy, wz + dz, xGlaze, topY - 1, wz + dz, 0xffd98a, MAT_RUNE);
    }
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
    const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
    const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
    fillBox(g, xFace, wy, sz0, xFace + dirX, wy + height - 1, sz1, m.shutter);
  }

  panes.push({
    gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
    gy: wy + height * 0.48,
    gz: wz + 0.5,
    rot: [0, 1.570796, 0],
    size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint,
  });
}

// Deep-recessed (>= 3 cells) granary timber ventilation louver below plate via ArchitecturalRelief wallFrame
function stampGranaryLouver(stamp, g, face, plane, { center, y0, halfU = 6, height = 19 }, m, isDistant = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  if (side) {
    clearRegion(g, plane - sign * 2, y0, center - halfU, plane + sign * 2, y0 + height, center + halfU);
  } else {
    clearRegion(g, center - halfU, y0, plane - sign * 2, center + halfU, y0 + height, plane + sign * 2);
  }
  stamp(center - halfU, y0, -4, center + halfU, y0 + height, -3, m.timberDark);

  if (!isDistant) {
    for (let ly = y0 + 3; ly <= y0 + height - 3; ly += 5) {
      stamp(center - halfU, ly, -2, center + halfU, ly + 1, -2, m.louver);
    }
    stamp(center, y0, -2, center, y0 + height, -1, m.timber);
  }

  stamp(center - halfU - 2, y0, -1, center - halfU - 1, y0 + height, 2, m.quoin);
  stamp(center + halfU + 1, y0, -1, center + halfU + 2, y0 + height, 2, m.quoin);
  stamp(center - halfU - 3, y0 - 2, -1, center + halfU + 3, y0 - 1, 3, m.trim);
  stamp(center - halfU - 3, y0 + height + 1, 0, center + halfU + 3, y0 + height + 2, 4, m.timber);
  stamp(center - halfU - 3, y0 + height + 3, 0, center + halfU + 3, y0 + height + 3, 2, m.roofAlt);
}

// Gable attic louver (above plate): keeps roofSeams (d = -4..0) 100% watertight while projecting a 3-cell deep louver box outdoors!
function stampGableAtticLouver(stamp, { center, y0, halfU = 6, height = 13 }, m, isDistant = false) {
  stamp(center - halfU, y0, 0, center + halfU, y0 + height, 0, m.timberDark);
  if (!isDistant) {
    for (let ly = y0 + 2; ly <= y0 + height - 2; ly += 4) {
      stamp(center - halfU, ly, 1, center + halfU, ly, 1, m.louver);
    }
    stamp(center, y0, 1, center, y0 + height, 2, m.timber);
  }
  stamp(center - halfU - 2, y0, 0, center - halfU - 1, y0 + height, 3, m.quoin);
  stamp(center + halfU + 1, y0, 0, center + halfU + 2, y0 + height, 3, m.quoin);
  stamp(center - halfU - 3, y0 - 2, 0, center + halfU + 3, y0 - 1, 4, m.trim);
  stamp(center - halfU - 3, y0 + height + 1, 0, center + halfU + 3, y0 + height + 2, 4, m.timber);
}

// Keep zOut at zEdge - side * 6 so clearRegion (za-1 .. zb+1) stays strictly inside the 5-cell roofSeams perimeter!
function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panes, tint = 0xffe2a4) {
  const zIn = zEdge - side * 17;
  const zOut = zEdge - side * 6;
  const zGlaze = zOut - side;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 6, za, cx + 8, plate + 19, zb, m.wall);
  clearRegion(g, cx - 5, plate + 9, za - 1, cx + 5, plate + 17, zb + 1);
  fillBox(g, cx - 5, plate + 9, zGlaze, cx + 5, plate + 17, zGlaze, 0xffd98a, MAT_RUNE);
  fillBox(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber);
  fillBox(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber);
  fillBox(g, cx - 7, plate + 7, zOut, cx + 7, plate + 8, zOut + side, m.trim);
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 19 + r, za - 1, cx + 10 - r, plate + 20 + r, zb + 1, m.roofAlt);
  }
  panes.push({
    gx: cx + 0.5,
    gy: plate + 13.5,
    gz: zOut + (side > 0 ? -0.3 : 1.3),
    rot: [0, 0, 0],
    size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
    tint,
  });
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampWallLanternX(g, xWall, y, z, side, m) {
  const xArm = xWall + side * 3;
  fillBox(g, Math.min(xWall + side, xArm), y + 4, z, Math.max(xWall + side, xArm), y + 5, z, m.iron, MAT_METAL);
  strand(g, [[xWall + side, y + 7, z], [xArm, y + 5, z]], m.iron, 0, MAT_METAL);
  fillBox(g, xArm - 1, y + 3, z - 1, xArm + 1, y + 3, z + 1, m.brass, MAT_METAL);
  fillBox(g, xArm - 1, y, z - 1, xArm + 1, y + 2, z + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, xArm - 1, y - 1, z - 1, xArm + 1, y - 1, z + 1, m.iron, MAT_METAL);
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

function _buildRoomKitBase(id = 'c9_blp_windmill_granary_estate', ctx = {}) {
  const g = grid(252, 224, 184, VS);
  const m = makePalette();
  const isDistant = Number(ctx.lodLevel) >= 1;

  const [a, b, c, d] = PLAN_BOUNDS;
  const mid = Math.floor((a + b) / 2); // 80
  const plate = PLATE_Y; // 110
  const treads = TREADS; // 17
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = GRADE + treads * stairRise - 1; // 64
  const upperMeters = +((treads * stairRise) * VS).toFixed(4);
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rise = 34;
  const over = 5;
  const panes = [];

  // ==========================================================================
  // 1. Unified Grounded Stone Foundation Plinth (GRADE = 14 -> -0.875m)
  // ==========================================================================
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  clearRegion(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);
  // Forecourt entrance apron + West loading dock foundation (with worn cart ruts)
  fillBox(g, a + 10, 0, d + 1, b - 12, GRADE - 1, d + 16, m.cobble);
  clearRegion(g, a + 18, 4, d + 5, b - 20, GRADE - 4, d + 12);
  if (!isDistant) {
    for (const rz of [d + 8, d + 13]) {
      fillBox(g, a + 14, GRADE - 1, rz, mid + 18, GRADE - 1, rz + 1, m.plinth);
    }
  }
  // Rear chute & bagging stage foundation plinth (connected seamlessly to main plinth)
  fillBox(g, 80, 0, c - 15, b + 12, GRADE - 1, c - 1, m.plinth);
  // East windmill courtyard & offloading chute foundation plinth
  fillBox(g, b + 1, 0, c - 4, 234, GRADE - 1, 134, m.cobble);
  clearRegion(g, b + 10, 4, c + 6, 224, GRADE - 4, 124);

  // 1F walkable interior oak plank floor slab
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // ==========================================================================
  // 2. Main Granary 5-Cell Masonry & Half-Timber Exterior Shell + Floors/Stair
  // ==========================================================================
  const buildWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscot);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // Corner rusticated ashlar quoins protruding +2 cells on both axes
  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, plate - 3, qz + 6, m.quoin);
  }

  // 2F structural oak floor slab
  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // Walkable straight-flight staircase along West interior (x = 21..38, z = 128 -> 60)
  const sx = a + 7; // 21
  const sz = d - 18; // 128
  const stairEndZ = sz - treads * stairRun; // 60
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

  // Structural interior partition arch dividing millstone hall & grain sack vault
  const partX = mid + 22; // 102
  if (!isDistant) {
    fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    const partArchZ = Math.round((c + 5 + d - 34) * 0.5);
    clearRegion(g, partX, GRADE, partArchZ - 12, partX + 2, GRADE + 36, partArchZ + 12);
    fillBox(g, partX, GRADE + 37, partArchZ - 13, partX + 2, GRADE + 39, partArchZ + 13, m.timber);
  }

  // ==========================================================================
  // 3. Four-Face Architectural Relief Frames (wallFrame + steppedPier + Belts)
  // ==========================================================================
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  const leftFace = wallFrame(g, 'left', a);
  const rightFace = wallFrame(g, 'right', b);

  // Projecting (>= 2..3 cells) water-table drip course, inter-story jetty belt & eave frieze
  const stampFacadeBelts = (stamp, u0, u1) => {
    stamp(u0, GRADE + 15, 0, u1, GRADE + 16, 2, m.trim);
    stamp(u0, floor - 2, 0, u1, floor - 1, 2, m.timber);
    stamp(u0, floor, 0, u1, floor + 1, 3, m.trim);
    stamp(u0, plate - 6, 0, u1, plate - 5, 2, m.timber);
    stamp(u0, plate - 4, 0, u1, plate - 3, 3, m.trim);
  };
  stampFacadeBelts(frontFace, a + 2, b - 2);
  stampFacadeBelts(rearFace, a + 2, b - 2);
  stampFacadeBelts(leftFace, c + 2, d - 2);
  stampFacadeBelts(rightFace, c + 2, d - 2);

  // Stepped masonry buttress piers across all 4 walls
  for (const px of [20, 60, 100, 140]) {
    steppedPier(frontFace, { center: px, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(frontFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const px of [20, 48, 76, 104, 140]) {
    steppedPier(rearFace, { center: px, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(rearFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const pz of [34, 62, 90, 118, 140]) {
    steppedPier(leftFace, { center: pz, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(leftFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const pz of [34, 100, 122, 140]) {
    steppedPier(rightFace, { center: pz, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(rightFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  // ==========================================================================
  // 4. Watertight Pitched Granary Roof + East/West Gable Attic Louvers
  // ==========================================================================
  sculptGableRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    over,
    cover: m.roof,
    wall: m.wall,
    timber: m.timber,
  });

  // West & East gable half-timber collar beams + watertight projecting attic drying louvers (粮仓阁楼百叶)
  const gableMidZ = Math.round((c + d) * 0.5); // 87
  leftFace(c + 18, plate + 6, 0, d - 18, plate + 8, 2, m.timber);
  rightFace(c + 18, plate + 6, 0, d - 18, plate + 8, 2, m.timber);
  stampGableAtticLouver(leftFace, { center: gableMidZ, y0: plate + 10, halfU: 6, height: 13 }, m, isDistant);
  stampGableAtticLouver(rightFace, { center: gableMidZ, y0: plate + 10, halfU: 6, height: 13 }, m, isDistant);

  // Glazed roof dormers (2 on Front, 1 on Rear = 3 glassPanes, strictly inside 5-cell roofSeams!)
  stampDormerOpenZ(g, 84, plate, d, 1, m, panes);
  stampDormerOpenZ(g, 120, plate, d, 1, m, panes);
  stampDormerOpenZ(g, 90, plate, c, -1, m, panes);

  // ==========================================================================
  // 5. FRONT FACADE: Main Arch Portal, 2F Grain-Sack Hoist Platform & Boom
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
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 6);
  frontFace(mid - 21, doorTopY + 2, 0, mid + 21, doorTopY + 4, 9, m.timber);
  frontFace(mid - 22, doorTopY + 5, 0, mid + 22, doorTopY + 6, 10, m.roofAlt);
  for (const s of [-1, 1]) {
    const bx = mid + s * 18;
    frontFace(bx - 1, doorTopY - 4, 1, bx + 1, doorTopY + 1, 5, m.timberDark);
    frontFace(bx - 1, doorTopY - 1, 5, bx + 1, doorTopY + 1, 8, m.timberDark);
  }
  stampWallLanternZ(g, mid + doorHalf + 7, GRADE + 26, d + 2, 1, m);
  fillBox(g, mid - doorHalf - 8, GRADE + 34, d + 1, mid - doorHalf - 7, GRADE + 35, d + 11, m.iron, MAT_METAL);
  fillBox(g, mid - doorHalf - 8, GRADE + 25, d + 4, mid - doorHalf - 7, GRADE + 33, d + 10, m.plank);

  // West-Front Grain-Sack Hoist Bay (hx = 40)
  const hx = 40;
  fillBox(g, hx - 14, GRADE, d + 1, hx + 14, GRADE + 4, d + 11, m.quoin);
  fillBox(g, hx - 13, GRADE + 5, d + 1, hx + 13, GRADE + 5, d + 10, m.plankWear);
  fillBox(g, hx - 14, GRADE + 4, d + 11, hx + 14, GRADE + 5, d + 12, m.timberDark);
  fillBox(g, hx - 8, GRADE, d + 12, hx + 8, GRADE + 2, d + 14, m.cobbleWear);
  clearRegion(g, hx - 6, GRADE + 15, d - 2, hx + 6, GRADE + 33, d + 2);
  frontFace(hx - 6, GRADE + 15, -3, hx + 6, GRADE + 33, -3, m.plank);
  frontFace(hx - 9, GRADE + 34, 0, hx + 9, GRADE + 36, 3, m.trim);

  // 2F sack-loading doorway (x = 34..46, y = floor+1..floor+30) + folded heavy loading shutters
  clearRegion(g, hx - 6, floor + 1, d - 5, hx + 6, floor + 30, d + 2);
  frontFace(hx - 8, floor + 1, 0, hx - 7, floor + 31, 2, m.timber);
  frontFace(hx + 7, floor + 1, 0, hx + 8, floor + 31, 2, m.timber);
  frontFace(hx - 12, floor + 2, 1, hx - 9, floor + 29, 2, m.shutter);
  frontFace(hx + 9, floor + 2, 1, hx + 12, floor + 29, 2, m.shutter);
  frontFace(hx - 9, floor + 31, 0, hx + 9, floor + 33, 3, m.trim);

  // Cantilevered 2F Sack-Hoist Platform (粮袋吊台: z = d+1..d+12, y = floor-2..floor)
  frontFace(hx - 13, floor - 1, 1, hx + 13, floor, 11, m.plank);
  frontFace(hx - 14, floor - 2, 11, hx + 14, floor + 1, 12, m.timberDark);
  frontFace(hx - 14, floor - 2, 1, hx - 13, floor + 1, 12, m.timberDark);
  frontFace(hx + 13, floor - 2, 1, hx + 14, floor + 1, 12, m.timberDark);
  frontFace(hx - 14, floor - 1, 11, hx - 12, floor + 1, 12, m.iron, MAT_METAL);
  frontFace(hx + 12, floor - 1, 11, hx + 14, floor + 1, 12, m.iron, MAT_METAL);
  for (const jx of [hx - 11, hx, hx + 11]) {
    frontFace(jx - 1, floor - 3, 0, jx + 1, floor - 2, 11, m.timber);
    frontFace(jx - 1, floor - 9, 1, jx + 1, floor - 4, 4, m.timberDark);
    frontFace(jx - 1, floor - 6, 5, jx + 1, floor - 3, 9, m.timberDark);
  }
  for (const sxSide of [-13, 12]) {
    frontFace(hx + sxSide, floor + 1, 1, hx + sxSide + 1, floor + 12, 2, m.timber);
    frontFace(hx + sxSide, floor + 1, 10, hx + sxSide + 1, floor + 12, 11, m.timber);
    frontFace(hx + sxSide, floor + 11, 1, hx + sxSide + 1, floor + 12, 11, m.timber);
    frontFace(hx + sxSide, floor + 6, 1, hx + sxSide + 1, floor + 6, 11, m.plank);
  }
  for (const gxPost of [hx - 6, hx + 5]) {
    frontFace(gxPost, floor + 1, 10, gxPost + 1, floor + 12, 11, m.timber);
  }
  frontFace(hx - 13, floor + 11, 10, hx - 5, floor + 12, 11, m.timber);
  frontFace(hx + 5, floor + 11, 10, hx + 13, floor + 12, 11, m.timber);
  frontFace(hx - 5, floor + 9, 11, hx + 5, floor + 9, 11, m.iron, MAT_METAL);

  // High Hoist Gablet & Braced Oak Cantilever Hoist Boom (keeps z <= d roofSeams 100% solid!)
  fillBox(g, hx - 11, plate + 4, d - 14, hx + 11, plate + 20, d + 2, m.wall);
  for (let r = 0; r <= 11; r += 1) {
    fillBox(g, hx - 13 + r, plate + 20 + r, d - 15, hx + 13 - r, plate + 21 + r, d + 5, m.roofAlt);
  }
  fillBox(g, hx - 5, plate + 8, d + 1, hx + 5, plate + 17, d + 2, m.timberDark);
  if (!isDistant) {
    for (let ly = plate + 9; ly <= plate + 15; ly += 3) {
      fillBox(g, hx - 4, ly, d + 3, hx + 4, ly, d + 3, m.louver);
    }
  }
  fillBox(g, hx - 7, plate + 8, d + 2, hx - 6, plate + 17, d + 4, m.quoin);
  fillBox(g, hx + 6, plate + 8, d + 2, hx + 7, plate + 17, d + 4, m.quoin);
  // Heavy oak hoist beam (挑梁) projecting 17 cells forward + timber knee-brace
  fillBox(g, hx - 1, plate + 18, d - 8, hx + 1, plate + 21, d + 17, m.timber);
  strand(g, [[hx, plate + 8, d + 2], [hx, plate + 18, d + 13]], m.timberDark, 1);
  // Forged-iron pulley sheave, hoist chain, and cargo hook (铁滑轮钩索)
  fillBox(g, hx - 1, plate + 13, d + 14, hx + 1, plate + 17, d + 16, m.iron, MAT_METAL);
  fillBox(g, hx, floor + 18, d + 15, hx, plate + 13, d + 15, m.iron, MAT_METAL);
  fillBox(g, hx - 1, floor + 16, d + 15, hx + 1, floor + 18, d + 16, m.brass, MAT_METAL);

  // Front Real Glazed Windows (East 1F, Center 2F, East 2F = 3 glassPanes; +2 dormers = 5 on Front)
  const y1Win = GRADE + 17; // 31
  const y2Win = floor + 10; // 74
  carveOpenWindowZ(g, 120, y1Win, d, 1, 7, 16, m, panes);
  carveOpenWindowZ(g, mid, y2Win, d, 1, 7, 16, m, panes);
  carveOpenWindowZ(g, 120, y2Win, d, 1, 7, 16, m, panes);

  // ==========================================================================
  // 6. REAR FACADE: Hearth Chimney, Service Door, Louvers & Windows
  // ==========================================================================
  const hearthX = 62;
  fillBox(g, hearthX - 10, GRADE, c + 5, hearthX + 10, GRADE, c + 15, m.cobble);
  fillBox(g, hearthX - 8, GRADE, c - 4, hearthX + 8, floor - 1, c + 11, m.brick);
  clearRegion(g, hearthX - 4, GRADE + 2, c + 5, hearthX + 4, GRADE + 15, c + 11);
  fillBox(g, hearthX - 3, GRADE + 2, c + 6, hearthX + 3, GRADE + 4, c + 9, 0xff6424, MAT_LAMP);
  fillBox(g, hearthX - 9, GRADE + 16, c + 4, hearthX + 9, GRADE + 18, c + 12, m.timber);
  rearFace(hearthX - 9, GRADE, 0, hearthX + 9, GRADE + 26, 4, m.brick);
  rearFace(hearthX - 10, GRADE + 27, 0, hearthX + 10, GRADE + 28, 4, m.trim);
  rearFace(hearthX - 7, GRADE + 29, 0, hearthX + 7, plate, 3, m.brick);
  fillBox(g, hearthX - 6, floor, c - 3, hearthX + 6, plate + 36, c + 7, m.brick);
  fillBox(g, hearthX - 8, plate + 35, c - 5, hearthX + 8, plate + 37, c + 9, m.trim);
  fillBox(g, hearthX - 3, plate + 38, c - 1, hearthX + 3, plate + 42, c + 5, m.roofAlt);

  // Rear Service & Grain-Inspection Doorway at x = 90 (recessed 3 cells deep + threshold + hood)
  clearRegion(g, 84, GRADE, c - 2, 96, GRADE + 34, c + 2);
  rearFace(84, GRADE, -3, 96, GRADE + 34, -3, m.plank);
  rearFace(84, GRADE + 11, -2, 96, GRADE + 12, -2, m.iron, MAT_METAL);
  rearFace(84, GRADE + 25, -2, 96, GRADE + 26, -2, m.iron, MAT_METAL);
  rearFace(82, GRADE, -1, 83, GRADE + 35, 2, m.quoin);
  rearFace(97, GRADE, -1, 98, GRADE + 35, 2, m.quoin);
  rearFace(81, GRADE + 35, 0, 99, GRADE + 37, 4, m.trim);
  rearFace(81, GRADE + 38, 0, 99, GRADE + 39, 3, m.roofAlt);
  fillBox(g, 81, GRADE, c - 6, 99, GRADE + 2, c - 1, m.cobbleWear);
  stampWallLanternZ(g, 100, GRADE + 24, c - 1, -1, m);

  // Rear Glazed Windows (1F West-Rear x=34, 2F Center-East x=90 = 2 glassPanes; +1 dormer = 3)
  carveOpenWindowZ(g, 34, y1Win, c, -1, 6, 16, m, panes);
  carveOpenWindowZ(g, 90, y2Win, c, -1, 6, 16, m, panes);

  // Rear Deep-Recessed Granary Ventilation Louvers (2F x=34 & 2F x=122)
  stampGranaryLouver(rearFace, g, 'rear', c, { center: 34, y0: floor + 9, halfU: 6, height: 19 }, m, isDistant);
  stampGranaryLouver(rearFace, g, 'rear', c, { center: 122, y0: floor + 9, halfU: 7, height: 19 }, m, isDistant);

  // ==========================================================================
  // 7. LEFT (WEST) FACADE: Glazed Windows & Deep-Recessed Granary Louvers
  // ==========================================================================
  carveOpenWindowX(g, a, y1Win, 48, -1, 6, 16, m, panes);
  carveOpenWindowX(g, a, y2Win, 48, -1, 6, 16, m, panes);
  carveOpenWindowX(g, a, y2Win, 104, -1, 6, 16, m, panes);

  stampGranaryLouver(leftFace, g, 'left', a, { center: 76, y0: GRADE + 18, halfU: 6, height: 18 }, m, isDistant);
  stampGranaryLouver(leftFace, g, 'left', a, { center: 76, y0: floor + 9, halfU: 6, height: 19 }, m, isDistant);
  stampGranaryLouver(leftFace, g, 'left', a, { center: 104, y0: GRADE + 18, halfU: 6, height: 18 }, m, isDistant);
  stampGranaryLouver(leftFace, g, 'left', a, { center: 129, y0: GRADE + 18, halfU: 5, height: 18 }, m, isDistant);
  stampGranaryLouver(leftFace, g, 'left', a, { center: 129, y0: floor + 9, halfU: 5, height: 19 }, m, isDistant);
  leftFace(69, GRADE, 1, 83, GRADE + 6, 4, m.quoin);
  leftFace(68, GRADE + 7, 1, 84, GRADE + 8, 5, m.trim);

  // ==========================================================================
  // 8. EAST GRANARY WALL, SKYBRIDGE, WINDMILL TOWER & OFFLOADING GRAIN CHUTE
  // ==========================================================================
  // 8A. East Granary Wall South & North Bays
  stampGranaryLouver(rightFace, g, 'right', b, { center: 42, y0: floor + 9, halfU: 5, height: 19 }, m, isDistant);
  clearRegion(g, b - 2, GRADE, 106, b + 2, GRADE + 32, 116);
  rightFace(106, GRADE, -3, 116, GRADE + 32, -3, m.plank);
  rightFace(104, GRADE, -1, 105, GRADE + 33, 2, m.quoin);
  rightFace(117, GRADE, -1, 118, GRADE + 33, 2, m.quoin);
  rightFace(103, GRADE + 33, 0, 119, GRADE + 35, 5, m.timber);
  rightFace(103, GRADE + 36, 0, 119, GRADE + 37, 4, m.roofAlt);
  fillBox(g, b + 1, GRADE, 104, b + 7, GRADE + 2, 118, m.cobbleWear);
  stampWallLanternX(g, b + 1, GRADE + 22, 102, 1, m);
  carveOpenWindowX(g, b, y2Win, 111, 1, 5, 16, m, panes);
  stampGranaryLouver(rightFace, g, 'right', b, { center: 131, y0: GRADE + 18, halfU: 5, height: 18 }, m, isDistant);
  stampGranaryLouver(rightFace, g, 'right', b, { center: 131, y0: floor + 9, halfU: 5, height: 19 }, m, isDistant);

  // 8B. Covered 2F Grain-Conveyor Skybridge (x = b+1..182, z = 63..83, y = 62..95 < 113)
  clearRegion(g, b - 5, floor + 1, 69, b + 2, floor + 24, 77);
  fillBox(g, b + 1, floor - 2, 63, 182, floor, 83, m.timber);
  fillBox(g, b + 1, floor + 1, 63, 182, floor + 23, 65, m.plank);
  fillBox(g, b + 1, floor + 1, 81, 182, floor + 23, 83, m.plank);
  for (const sxRib of [156, 170]) {
    fillBox(g, sxRib, floor - 2, 61, sxRib + 2, floor + 24, 63, m.timberDark);
    fillBox(g, sxRib, floor - 2, 83, sxRib + 2, floor + 24, 85, m.timberDark);
  }
  for (let z = 60; z <= 86; z += 1) {
    const ry = floor + 24 + Math.round(6 * Math.max(0, 1 - Math.abs(z - 73) / 13));
    fillBox(g, b + 1, ry - 1, z, 182, ry, z, m.roofAlt);
  }
  for (const tx of [157, 170]) {
    for (const tz of [64, 80]) {
      fillBox(g, tx, GRADE, tz, tx + 3, floor - 3, tz + 3, m.timber);
      fillBox(g, tx - 1, GRADE, tz - 1, tx + 4, GRADE + 4, tz + 4, m.quoin);
    }
    fillBox(g, tx, floor - 7, 64, tx + 3, floor - 4, 83, m.timberDark);
  }

  // 8C. Tall Pilastered Chamfered Masonry Windmill Tower (tcx = 204, tcz = 72)
  // Hollow on 2F gear room (y = floor+1..95) behind glazed windows; solid core elsewhere to eliminate hidden mesh faces!
  const tcx = 204;
  const tcz = 72;
  const rBase = 24;
  for (let y = GRADE; y <= 156; y += 1) {
    const inset = y < 66 ? 0 : y < 110 ? 1 : 2;
    const r = rBase - inset;
    const octCut = Math.round(r * 1.46);
    const hollowGearRoom = y >= floor + 1 && y <= 95;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az <= octCut) {
          const outer = !hollowGearRoom || ax >= r - 3 || az >= r - 3 || ax + az >= octCut - 3;
          if (outer) {
            const colFn = y < GRADE + 18 ? m.wainscot : m.wallAlt;
            g.set(tcx + dx, y, tcz + dz, colFn(tcx + dx, y, tcz + dz));
          }
        }
      }
    }
  }
  clearRegion(g, tcx - rBase - 2, floor + 1, 69, tcx - rBase + 6, floor + 22, 77);

  // Lower & Middle Tower Relief (y = GRADE..106 < 113): stringcourses & corner pilasters
  for (const [by0, by1, br] of [
    [GRADE + 16, GRADE + 17, rBase + 2],
    [floor - 1, floor + 1, rBase + 2],
    [102, 104, rBase + 1],
  ]) {
    const octB = Math.round(br * 1.46);
    for (let y = by0; y <= by1; y += 1) {
      for (let dz = -br; dz <= br; dz += 1) {
        for (let dx = -br; dx <= br; dx += 1) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          if (ax + az <= octB && (ax >= br - 2 || az >= br - 2 || ax + az >= octB - 2)) {
            g.set(tcx + dx, y, tcz + dz, m.trim(tcx + dx, y, tcz + dz));
          }
        }
      }
    }
  }
  for (const dzP of [-11, 11]) {
    fillBox(g, tcx + rBase - 1, GRADE, tcz + dzP - 2, tcx + rBase + 3, 105, tcz + dzP + 2, m.quoin);
    fillBox(g, tcx + rBase, GRADE, tcz + dzP - 3, tcx + rBase + 4, GRADE + 4, tcz + dzP + 3, m.trim);
    fillBox(g, tcx + rBase, 103, tcz + dzP - 3, tcx + rBase + 4, 106, tcz + dzP + 3, m.trim);
  }
  for (const dxP of [-11, 11]) {
    fillBox(g, tcx + dxP - 2, GRADE, tcz - rBase - 3, tcx + dxP + 2, 105, tcz - rBase + 1, m.quoin);
    fillBox(g, tcx + dxP - 2, GRADE, tcz + rBase - 1, tcx + dxP + 2, 96, tcz + rBase + 2, m.quoin);
  }

  // East Tower Face: 1F Recessed Iron-Grille Gear-Inspection Niche & 2F Real Glazed Window
  clearRegion(g, tcx + rBase - 3, GRADE + 19, tcz - 5, tcx + rBase + 3, GRADE + 38, tcz + 5);
  fillBox(g, tcx + rBase - 4, GRADE + 19, tcz - 5, tcx + rBase - 4, GRADE + 38, tcz + 5, m.timberDark);
  for (const gzBar of [tcz - 3, tcz, tcz + 3]) {
    fillBox(g, tcx + rBase - 2, GRADE + 20, gzBar, tcx + rBase - 2, GRADE + 37, gzBar, m.iron, MAT_METAL);
  }
  fillBox(g, tcx + rBase - 2, GRADE + 17, tcz - 7, tcx + rBase + 3, GRADE + 18, tcz + 7, m.trim);
  fillBox(g, tcx + rBase - 2, GRADE + 39, tcz - 7, tcx + rBase + 3, GRADE + 41, tcz + 7, m.trim);
  carveOpenWindowX(g, tcx + rBase - 1, floor + 10, tcz, 1, 5, 15, m, panes);

  // South Tower Face: 1F Millwright Doorway + 2F Glazed Gear-Loft Window
  clearRegion(g, tcx - 5, GRADE, tcz + rBase - 3, tcx + 5, GRADE + 32, tcz + rBase + 3);
  fillBox(g, tcx - 5, GRADE, tcz + rBase - 3, tcx + 5, GRADE + 32, tcz + rBase - 3, m.plank);
  fillBox(g, tcx - 7, GRADE + 33, tcz + rBase - 2, tcx + 7, GRADE + 35, tcz + rBase + 3, m.trim);
  carveOpenWindowZ(g, tcx, floor + 10, tcz + rBase - 1, 1, 5, 14, m, panes);

  // Conical Octagonal Windmill Cap (y = 157..188, max radius 23 -> z <= 95, |dx| <= 23 < 26.6)
  for (let s = 0; s <= 31; s += 1) {
    const r = Math.max(2, Math.round(23 * (1 - s / 32)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const colFn = s % 6 === 0 ? m.timber : m.roof;
          g.set(tcx + dx, 157 + s, tcz + dz, colFn(tcx + dx, 157 + s, tcz + dz));
        }
      }
    }
  }

  // 8D. Orthogonal Two-Flight Sloped Wood-and-Iron Grain Offloading Chute (卸粮溜槽)
  fillBox(g, 181, 49, 42, 187, 58, 50, m.timber);
  fillBox(g, 180, 53, 41, 188, 54, 51, m.iron, MAT_METAL);
  for (let seg = 0; seg < 6; seg += 1) {
    const x0 = 148 + seg * 6;
    const x1 = x0 + 5;
    const cy = 40 + seg * 2;
    fillBox(g, x0, cy, 43, x1, cy + 1, 49, m.plank);
    fillBox(g, x0, cy + 2, 43, x1, cy + 5, 44, m.timber);
    fillBox(g, x0, cy + 2, 48, x1, cy + 5, 49, m.timber);
    if (seg % 2 === 1) {
      fillBox(g, x0 + 2, cy, 42, x0 + 3, cy + 6, 43, m.iron, MAT_METAL);
      fillBox(g, x0 + 2, cy, 49, x0 + 3, cy + 6, 50, m.iron, MAT_METAL);
    }
  }
  for (const [px, topY] of [
    [172, 48],
    [158, 43],
  ]) {
    fillBox(g, px, GRADE, 43, px + 2, topY, 44, m.timber);
    fillBox(g, px, GRADE, 48, px + 2, topY, 49, m.timber);
    fillBox(g, px - 1, GRADE, 42, px + 3, GRADE + 3, 50, m.quoin);
  }

  // North-East Transfer Hopper & Sloped North Chute Run (z = 49 -> 20 at x = 147..153, y = 39 -> 30)
  fillBox(g, 147, GRADE, 42, 153, 39, 50, m.timber);
  fillBox(g, 146, GRADE, 41, 154, GRADE + 3, 51, m.quoin);
  for (let seg = 0; seg < 4; seg += 1) {
    const z0 = 22 + seg * 5;
    const z1 = z0 + 4;
    const cy = 31 + seg * 2;
    fillBox(g, 147, cy, z0, 153, cy + 1, z1, m.plank);
    fillBox(g, 147, cy + 2, z0, 148, cy + 5, z1, m.timber);
    fillBox(g, 152, cy + 2, z0, 153, cy + 5, z1, m.timber);
  }
  fillBox(g, 147, GRADE, 31, 148, 34, 33, m.timber);
  fillBox(g, 152, GRADE, 31, 153, 34, 33, m.timber);

  // Rear Corner Hopper & Forged-Iron Divider Sluice Gate (分粮闸板: x = 145..154, z = 19..26, y = 29..38)
  fillBox(g, 146, GRADE, 19, 153, 30, 26, m.timber);
  fillBox(g, 145, GRADE, 18, 154, GRADE + 3, 27, m.quoin);
  fillBox(g, 145, 30, 18, 154, 37, 27, m.plank);
  clearRegion(g, 147, 32, 20, 152, 37, 25);
  fillBox(g, 145, 32, 21, 146, 44, 24, m.iron, MAT_METAL);
  fillBox(g, 144, 43, 20, 147, 44, 25, m.brass, MAT_METAL);

  // Flight 2 (Rear Sloped Bagging Chute: x = 144 -> 118, z = 19..25, y = 30 -> 20)
  for (let seg = 0; seg < 5; seg += 1) {
    const x0 = 119 + seg * 5;
    const x1 = x0 + 4;
    const cy = 21 + seg * 2;
    fillBox(g, x0, cy, 19, x1, cy + 1, 25, m.plank);
    fillBox(g, x0, cy + 2, 19, x1, cy + 5, 20, m.timber);
    fillBox(g, x0, cy + 2, 24, x1, cy + 5, 25, m.timber);
    if (seg % 2 === 1) {
      fillBox(g, x0 + 2, cy, 18, x0 + 3, cy + 6, 19, m.iron, MAT_METAL);
      fillBox(g, x0 + 2, cy, 25, x0 + 3, cy + 6, 26, m.iron, MAT_METAL);
    }
  }
  for (const [px, topY] of [
    [136, 27],
    [125, 23],
  ]) {
    fillBox(g, px, GRADE, 19, px + 1, topY, 20, m.timber);
    fillBox(g, px, GRADE, 24, px + 1, topY, 25, m.timber);
  }
  // Spout iron bagging gate + Cut-Stone Sack-Receiving Stage (接袋石台: x = 106..123, z = 15..27)
  fillBox(g, 117, 20, 18, 118, 28, 26, m.iron, MAT_METAL);
  fillBox(g, 106, GRADE, 15, 123, GRADE + 5, 27, m.quoin);
  fillBox(g, 105, GRADE + 5, 14, 124, GRADE + 6, 27, m.trim);
  fillBox(g, 108, GRADE + 7, 17, 115, GRADE + 12, 24, m.silkB);
  fillBox(g, 110, GRADE + 12, 19, 113, GRADE + 14, 22, m.plankWear);

  // SE Courtyard Plinth Cargo Dressing: wooden crates, coopered barrel & tied grain sacks
  if (!isDistant) {
    // Low plank pallet on inner SE courtyard corner (x = 157..185, z = 116..130)
    fillBox(g, 157, GRADE, 116, 185, GRADE + 1, 130, m.timberDark);
    // Large timber crate with iron corner straps
    fillBox(g, 158, GRADE + 2, 117, 169, GRADE + 11, 128, m.plank);
    fillBox(g, 158, GRADE + 2, 117, 169, GRADE + 3, 118, m.timberDark);
    fillBox(g, 158, GRADE + 10, 117, 169, GRADE + 11, 118, m.timberDark);
    fillBox(g, 158, GRADE + 2, 127, 169, GRADE + 3, 128, m.timberDark);
    fillBox(g, 158, GRADE + 10, 127, 169, GRADE + 11, 128, m.timberDark);
    fillBox(g, 158, GRADE + 2, 117, 159, GRADE + 11, 118, m.iron, MAT_METAL);
    fillBox(g, 168, GRADE + 2, 127, 169, GRADE + 11, 128, m.iron, MAT_METAL);
    // Smaller stacked crate slightly offset
    fillBox(g, 160, GRADE + 12, 119, 167, GRADE + 18, 126, m.plankWear);
    fillBox(g, 160, GRADE + 12, 119, 167, GRADE + 13, 120, m.timber);
    fillBox(g, 160, GRADE + 17, 125, 167, GRADE + 18, 126, m.timber);
    // Two plump tied grain sacks resting beside the crates
    fillBox(g, 171, GRADE + 2, 119, 177, GRADE + 8, 126, m.silkB);
    fillBox(g, 172, GRADE + 9, 120, 176, GRADE + 10, 125, m.plankWear);
    fillBox(g, 173, GRADE + 11, 121, 175, GRADE + 11, 124, m.timber);
    fillBox(g, 178, GRADE + 2, 121, 184, GRADE + 7, 128, m.silkB);
    fillBox(g, 179, GRADE + 8, 122, 183, GRADE + 8, 127, m.plankWear);
    // Coopered oak barrel with forged-iron hoops
    fillBox(g, 169, GRADE, 108, 174, GRADE + 9, 113, m.plank);
    fillBox(g, 169, GRADE + 2, 108, 174, GRADE + 2, 113, m.iron, MAT_METAL);
    fillBox(g, 169, GRADE + 7, 108, 174, GRADE + 7, 113, m.iron, MAT_METAL);
    fillBox(g, 170, GRADE + 10, 109, 173, GRADE + 10, 112, m.timberDark);

    // Outer SE corner grain-sack & crate pallet (x = 215..230, z = 114..129, clear of south tower door)
    fillBox(g, 215, GRADE, 115, 230, GRADE + 1, 129, m.timberDark);
    fillBox(g, 216, GRADE + 2, 117, 224, GRADE + 10, 125, m.plank);
    fillBox(g, 216, GRADE + 2, 117, 224, GRADE + 3, 125, m.timberDark);
    fillBox(g, 216, GRADE + 9, 117, 224, GRADE + 10, 125, m.timberDark);
    fillBox(g, 225, GRADE + 2, 117, 229, GRADE + 7, 123, m.silkB);
    fillBox(g, 226, GRADE + 8, 118, 228, GRADE + 8, 122, m.plankWear);
    fillBox(g, 218, GRADE + 2, 126, 225, GRADE + 6, 129, m.silkB);
    fillBox(g, 219, GRADE + 7, 126, 224, GRADE + 7, 128, m.plankWear);
  }

  // ==========================================================================
  // 9. Enforce Doorway & Stairwell Walkability Clearances BEFORE Rotor Drapes
  // ==========================================================================
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 6, m.cobbleWear);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 6);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearRegion(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  // ==========================================================================
  // 10. Windmill Rotor Shaft & Isolated 'granary_rotor' 4-Sail Submesh
  // ==========================================================================
  const axY = 156;
  const sailZ = 112;
  const sr = 38;
  fillBox(g, tcx - 1, axY - 1, 92, tcx + 1, axY + 1, sailZ - 1, m.timber);

  fillBox(g, tcx - 2, axY - 2, sailZ, tcx + 2, axY + 2, sailZ + 3, m.iron, MAT_ROTOR);
  fillBox(g, tcx - 1, axY - sr, sailZ, tcx + 1, axY + sr, sailZ + 1, m.timber, MAT_ROTOR);
  fillBox(g, tcx - sr, axY - 1, sailZ, tcx + sr, axY + 1, sailZ + 1, m.timber, MAT_ROTOR);
  drape(g, 10, 26, (u, v) => [tcx + 2 + u, axY + 8 + v, sailZ + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 10, 26, (u, v) => [tcx - 2 - u, axY - 8 - v, sailZ + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 26, 10, (u, v) => [tcx + 8 + u, axY - 2 - v, sailZ + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);
  drape(g, 26, 10, (u, v) => [tcx - 8 - u, axY + 2 + v, sailZ + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);

  // ==========================================================================
  // 11. Prune, Measure Local Anchors, Build ShellSpec / Channels & Shift Y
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
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(120.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(34.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(48.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: 'blueprint_ground_hall',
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
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperMeters,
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
        tint: p.tint ?? 0xd9eef5,
      })
    )
  );

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'granary_rotor',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([lx(tcx + 0.5), ly(axY + 0.5), lz(sailZ + 1)]),
      speed: 0.62,
    }),
  ]);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: ['millstone_grinding_hall', 'windmill_gear_tower', 'granary_ledger_loft'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: partX + 18, z: 66, tag: 'stone_quern_mill', reservedOnly: true },
      { floor: 0, x: partX + 14, z: 108, tag: 'flour_sack_pallets', reservedOnly: true },
      { floor: 1, x: partX + 16, z: 48, tag: 'grain_storage_bins', reservedOnly: true },
    ],
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };


  // Remap any default matte_voxel cells to canonical semantic material keys (zero matte_voxel)
  const _matteId = g?._matIndexByKey?.get('matte_voxel');
  if (_matteId && g?.cells) {
    const _getMat = (k) => {
      if (!g._matIndexByKey.has(k)) {
        g.materialKeys.push(k);
        g._matIndexByKey.set(k, g.materialKeys.length);
      }
      return g._matIndexByKey.get(k);
    };
    const _ashlarId = _getMat('ashlar');
    const _plasterId = _getMat('plaster');
    const _timberId = _getMat('timber');
    const _tileId = _getMat('tile');
    const _foliageId = _getMat('foliage');
    const _stoneId = _getMat('stone');
    for (let i = 0; i < g.cells.length; i += 1) {
      const cell = g.cells[i];
      if (!cell || ((cell >>> 24) & 0xff) !== _matteId) continue;
      const rgb = cell & 0xffffff;
      const r = (rgb >> 16) & 255;
      const gr = (rgb >> 8) & 255;
      const b = rgb & 255;
      let nextMat = _ashlarId;
      if (gr > r + 14 && gr > b + 10) nextMat = _foliageId;
      else if (r > 195 && gr > 180 && b > 150) nextMat = _plasterId;
      else if (r > gr + 24 && gr > b + 12) nextMat = _timberId;
      else if (r > gr + 28 && r > b + 28) nextMat = _tileId;
      else if (r < 115 && gr < 115 && b < 120) nextMat = _stoneId;
      g.cells[i] = ((nextMat << 24) | rgb) >>> 0;
    }
  }
  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    kineticParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.materialKey === MAT_ROTOR) {
      buf.name = 'granary_rotor';
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = 'granary_rotor';
        ensureKineticNodeCompat(h.object3D, h.object3D.children[bi]);
      }
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.clothParts = clothParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const entryId = 'c9_blp_windmill_granary_estate';


function ensureKineticNodeCompat(obj3d, child) {
  if (!child.position || typeof child.position.clone !== 'function') {
    const mkVec = (x = 0, y = 0, z = 0) => ({
      x, y, z,
      clone() { return mkVec(this.x, this.y, this.z); },
      copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
      sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
      add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
      addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
      applyQuaternion(q) {
        const ix = q.w * this.x + q.y * this.z - q.z * this.y;
        const iy = q.w * this.y + q.z * this.x - q.x * this.z;
        const iz = q.w * this.z + q.x * this.y - q.y * this.x;
        const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
        this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
        this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
        this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
        return this;
      },
      toArray() { return [this.x, this.y, this.z]; },
    });
    child.position = mkVec(child.position?.x || 0, child.position?.y || 0, child.position?.z || 0);
  }
  if (!child.quaternion || typeof child.quaternion.clone !== 'function') {
    const mkQuat = (x = 0, y = 0, z = 0, w = 1) => ({
      x, y, z, w,
      clone() { return mkQuat(this.x, this.y, this.z, this.w); },
      copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
      multiply(q) {
        const ax = this.x, ay = this.y, az = this.z, aw = this.w;
        this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
        this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
        this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
        this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
        return this;
      },
    });
    child.quaternion = mkQuat();
  }
  if (typeof child.updateMatrix !== 'function') child.updateMatrix = () => {};
  if (typeof obj3d.getObjectByName !== 'function') {
    obj3d.getObjectByName = (name) => (obj3d.children || []).find((c) => c && c.name === name) || null;
  }
}

export const clothParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'windmill_granary_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 5.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 5.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'windmill_granary_estate',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windmill_granary_station',
      kind: 'station',
      domain: 'mill',
      socket: 'windmill_granary_south_door',
      at: Object.freeze([1.0, 0, 3.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.63,11.32,9.44],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"millstone_grinding_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"mill_hall","x":0,"z":0,"hx":5,"hz":3.2}],"connectors":[],"targets":[{"id":"target_windmill_granary","kind":"mill","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"millstone_grinding_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"millstone_grinding_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"mill_hall","x":-2.2625,"z":0,"hx":2.7375,"hz":3.2},{"roomId":"millstone_grinding_hall_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.8625,"z":0,"hx":2.1375,"hz":3.2}],"connectors":[{"id":"door_alt_millstone_grinding_hall_alcove","kind":"doorway","from":"millstone_grinding_hall","to":"millstone_grinding_hall_alcove","points":[[-0.62,0,0],[1.58,0,0]]}],"targets":[{"id":"target_windmill_granary","kind":"mill","at":[-2.2625,0,0]},{"id":"millstone_grinding_hall_alcove_target","kind":"room","at":[2.8625,0,0]}],"parts":[{"id":"finish_trim","roomId":"millstone_grinding_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};


export const spec = Object.freeze({
  id: 'c9_blp_windmill_granary_estate',
  isW01: true,
  isHouse: true,
  plan: PLAN_BOUNDS,
  grade: GRADE,
  plate: PLATE_Y,
  treads: TREADS,
  origin: Object.freeze([9, 13]),
  span: Object.freeze([234, 195, 151]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 45 / 16,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
