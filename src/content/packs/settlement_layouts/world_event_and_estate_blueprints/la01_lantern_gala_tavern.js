/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_lantern_gala_tavern.js
 * Session 4 - LA01 Batch 2 (Carbon-09): Exclusive Architectural Mastercraft for
 * `c9_blp_lantern_gala_tavern` (Lantern Gala Tavern).
 *
 * Signature functional & structural upgrades:
 * - Hall-grade two-story half-timbered tavern envelope (10.44m x 8.31m clear interior >= 10m x 8m)
 *   with stepped first-floor massing setbacks (plan < 0.88) and four-sided structural relief.
 * - Carved diagonal-braced oak lantern beams (outrigger eave beams, 2F gala veranda beams,
 *   and side-alley guiding beam), forged-iron horn cleats & guide pulleys, and half-rolled
 *   furled curtain cylinders paired with 6 wind-driven `clothParts`.
 * - Exterior rear (North) timber-and-stone logistics staircase with cut-stone starter pier,
 *   braced oak stringers, non-slip treads, handrail, and 2F service/lantern-rigging doorway.
 * - West side-alley patron & service entrance with bracketed tile rain canopy, limestone steps,
 *   guiding gala lantern, and coopered ale-cask staging guardrail.
 * - Three-tier nighttime illumination hierarchy (rooftop octagonal lantern cupola -> 2F veranda
 *   lantern beams -> 1F portal & side-alley guiding lanterns) + 20 real through-wall `glassPanes`.
 */

import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN = Object.freeze({
  a: 28,
  b: 204,
  c: 30,
  d: 172,
  treads: 17,
  plate: 114,
  rise: 36,
  over: 5,
});

export const entryId = 'c9_blp_lantern_gala_tavern';

export const spec = Object.freeze({
  id: 'c9_blp_lantern_gala_tavern',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN.a, PLAN.b, PLAN.c, PLAN.d]),
  grade: GRADE,
  plate: PLAN.plate,
  treads: PLAN.treads,
  origin: Object.freeze([11, 10]),
  span: Object.freeze([202, 205, 188]),
  minY: ORIGIN_Y,
  doorW: 31 / 16,
  doorH: 45 / 16,
});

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
    return (bandY % 5 === 0 ? pB : pA)(x & ~7, y & ~7, z & ~7);
  };
}

function timberBand(baseHex) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~7, y & ~7, z & ~7);
}

function roofBand(baseHex, altHex = null) {
  const pA = paint('tile', baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    return (course % 5 === 0 ? pB : pA)(x & ~7, y & ~7, z & ~7);
  };
}

function makeMaterials() {
  return {
    plinth: stoneBand(0x5a534c, 0x4b453f),
    wainscot: stoneBand(0x7c6f62, 0x6b5f54),
    quoin: stoneBand(0x988a7a, 0xaaa090),
    trimHex: 0xd8cab4,
    stoneHex: 0x928475,
    wall: stoneBand(0xe6d8c3, 0xd8c8b0),
    wallAlt: stoneBand(0xd5c4ac, 0xc4b39b),
    oak: timberBand(0x5c3421),
    plank: timberBand(0x8e5e3b),
    floor1: timberBand(0x7a4f31),
    floor2: timberBand(0x8a5b39),
    roof: roofBand(0x7d2c33, 0x632127),
    roofAlt: roofBand(0x5e2228, 0x4a1a1f),
    shutter: timberBand(0x732a2a),
    brick: stoneBand(0x854638, 0x6e392d),
    cobble: stoneBand(0x6e6860, 0x5d5851),
    threshold: stoneBand(0xb5a898, 0x9e9283),
    iron: timberBand(0x3a4048),
    brass: timberBand(0xd4a446),
    crimsonSilk: timberBand(0xb82937),
    goldSilk: timberBand(0xdfa83c),
    garland: timberBand(0x346b3b),
    caskOak: timberBand(0x75492b),
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function sculptHipRoof(g, { x0, x1, z0, z1, plate, rise, kick = 0, over = 5, cover, wall, ceiling }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const ceilCol = ceiling || wall;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inside = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      if (inside) {
        const edge = Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
        if (edge) {
          for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
            g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall);
          }
          (g.roofSeams ??= []).push([x, z, plate, h]);
        } else {
          g.set(x, plate, z, typeof ceilCol === 'function' ? ceilCol(x, plate, z) : ceilCol);
          for (let y = plate + 1; y < low; y += 1) {
            g.set(x, y, z, 0x632127);
          }
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

// Hanging festival lantern with iron chain, brass crown/tassel ring, and warm glowing core
function stampHangingGalaLantern(g, cx, topY, dropCells, cz, m, lampHex = 0xffca5c, bodyR = 2) {
  const capY = topY - dropCells;
  fillBox(g, cx, capY + 1, cz, cx, topY, cz, m.iron, MAT_METAL);
  fillBox(g, cx - bodyR, capY, cz - bodyR, cx + bodyR, capY, cz + bodyR, m.brass, MAT_METAL);
  fillBox(g, cx - bodyR, capY - 4, cz - bodyR, cx + bodyR, capY - 1, cz + bodyR, lampHex, MAT_LAMP);
  fillBox(g, cx - bodyR, capY - 5, cz - bodyR, cx + bodyR, capY - 5, cz + bodyR, m.brass, MAT_METAL);
  fillBox(g, cx, capY - 7, cz, cx, capY - 6, cz, m.crimsonSilk);
}

// Carved diagonal-braced outrigger oak lantern beam + guide pulley + waist-level forged-iron horn cleat
function stampLanternBeamZ(g, cx, beamY, zBase, dirZ, reach, dropCells, cleatY, m, isFar, lampHex = 0xffca5c) {
  const zTip = zBase + dirZ * reach;
  const zBrace = zBase + dirZ * Math.max(2, reach - 2);
  fillBox(g, cx - 1, beamY, zBase, cx + 1, beamY + 2, zTip, m.oak);
  strand(g, [[cx, beamY - 7, zBase + dirZ], [cx, beamY - 1, zBrace]], m.oak, 0);
  if (!isFar) {
    strand(g, [[cx - 1, beamY - 6, zBase + dirZ], [cx - 1, beamY - 1, zBrace - dirZ]], m.oak, 0);
  }
  fillBox(g, cx - 1, beamY - 1, zTip - dirZ, cx + 1, beamY, zTip, m.iron, MAT_METAL);
  stampHangingGalaLantern(g, cx, beamY - 1, dropCells, zTip - dirZ, m, lampHex, 2);
  if (cleatY !== null) {
    const zCleat = zBase + dirZ * 2;
    fillBox(g, cx, cleatY, zBase + dirZ, cx, cleatY + 1, zCleat, m.iron, MAT_METAL);
    fillBox(g, cx - 2, cleatY + 1, zCleat, cx + 2, cleatY + 1, zCleat, m.iron, MAT_METAL);
    fillBox(g, cx - 1, cleatY - 2, zBase + dirZ, cx + 1, cleatY - 1, zBase + dirZ, m.plank);
    if (!isFar) {
      strand(g, [[cx + 1, cleatY + 2, zBase + dirZ], [cx + 1, beamY - 1, zBase + dirZ * 2]], m.plank, 0);
    }
  }
}

function stampLanternBeamX(g, xBase, dirX, beamY, cz, reach, dropCells, cleatY, m, isFar, lampHex = 0xffca5c) {
  const xTip = xBase + dirX * reach;
  const xBrace = xBase + dirX * Math.max(2, reach - 2);
  fillBox(g, xBase, beamY, cz - 1, xTip, beamY + 2, cz + 1, m.oak);
  strand(g, [[xBase + dirX, beamY - 7, cz], [xBrace, beamY - 1, cz]], m.oak, 0);
  fillBox(g, xTip - dirX, beamY - 1, cz - 1, xTip, beamY, cz + 1, m.iron, MAT_METAL);
  stampHangingGalaLantern(g, xTip - dirX, beamY - 1, dropCells, cz, m, lampHex, 2);
  if (cleatY !== null) {
    const xCleat = xBase + dirX * 2;
    fillBox(g, xBase + dirX, cleatY, cz, xCleat, cleatY + 1, cz, m.iron, MAT_METAL);
    fillBox(g, xCleat, cleatY + 1, cz - 2, xCleat, cleatY + 1, cz + 2, m.iron, MAT_METAL);
    fillBox(g, xBase + dirX, cleatY - 2, cz - 1, xBase + dirX, cleatY - 1, cz + 1, m.plank);
    if (!isFar) {
      strand(g, [[xBase + dirX, cleatY + 2, cz + 1], [xBase + dirX * 2, beamY - 1, cz + 1]], m.plank, 0);
    }
  }
}

// Half-rolled furled fabric curtain roll strapped under an oak lintel beam
function stampFurledCurtainRollX(g, x0, x1, y, z, m, crimson = true) {
  const fabric = crimson ? m.crimsonSilk : m.goldSilk;
  fillBox(g, x0, y, z, x1, y + 2, z + 1, fabric);
  for (let sx = x0 + 4; sx <= x1 - 4; sx += 11) {
    fillBox(g, sx, y - 1, z, sx + 1, y + 2, z + 1, m.oak);
  }
}

function stampFurledCurtainRollZ(g, x, y, z0, z1, m, crimson = true) {
  const fabric = crimson ? m.crimsonSilk : m.goldSilk;
  fillBox(g, x, y, z0, x + 1, y + 2, z1, fabric);
  for (let sz = z0 + 4; sz <= z1 - 4; sz += 9) {
    fillBox(g, x, y - 1, sz, x + 1, y + 2, sz + 1, m.oak);
  }
}

function carveReliefWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panesList, isFar, tint = 0xdbeff7) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, Math.min(zIn - 1, zOut + 1), wx + dx, topY, Math.max(zIn - 1, zOut + 1));
    fillBox(g, wx + dx, topY + 1, zWall, wx + dx, topY + 2, zFace2, m.oak);
    if (!isFar && dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, m.oak);
    }
  }
  fillBox(g, wx - 1, wy + height + 1, zWall, wx + 1, wy + height + 3, zFace3, m.trimHex);

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.oak);
  }

  fillBox(g, wx - halfW - 2, wy - 2, zMullion, wx + halfW + 2, wy - 1, zFace3, m.quoin);
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, zWall, jx, wy + height, zFace2, m.oak);
    const sx0 = wx + s * (halfW + 2);
    const sx1 = wx + s * (halfW + 5);
    fillBox(g, sx0, wy, zFace1, sx1, wy + height - 1, zFace2, m.shutter);
  }

  if (panesList) {
    panesList.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveReliefWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panesList, isFar, tint = 0xdbeff7, clearInside = true) {
  const xIn = clearInside ? (dirX > 0 ? xWall - 4 : xWall) : (dirX > 0 ? xWall - 3 : xWall);
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.9));
    const topY = wy + height - arch;
    const cLo = clearInside ? Math.min(xIn - 1, xOut + 1) : Math.min(xIn, xOut + 1);
    const cHi = clearInside ? Math.max(xIn - 1, xOut + 1) : Math.max(xIn, xOut + 1);
    clearRegion(g, cLo, wy, wz + dz, cHi, topY, wz + dz);
    fillBox(g, xWall, topY + 1, wz + dz, xFace2, topY + 2, wz + dz, m.oak);
    if (!isFar && dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.oak);
    }
  }
  fillBox(g, xWall, wy + height + 1, wz - 1, xFace3, wy + height + 3, wz + 1, m.trimHex);

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.oak);
  }

  fillBox(g, xMullion, wy - 2, wz - halfD - 2, xFace3, wy - 1, wz + halfD + 2, m.quoin);
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, xWall, wy, jz, xFace2, wy + height, jz, m.oak);
    const sz0 = wz + s * (halfD + 2);
    const sz1 = wz + s * (halfD + 5);
    fillBox(g, xFace1, wy, sz0, xFace2, wy + height - 1, sz1, m.shutter);
  }

  if (panesList) {
    panesList.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function stampOctagonalLanternCupola(g, cx, cz, yBase, m) {
  const rBase = 16;
  const cutBase = Math.floor(rBase * 1.42);
  for (let y = yBase; y <= yBase + 7; y += 1) {
    const colFn = y >= yBase + 6 ? m.quoin : m.oak;
    for (let dz = -rBase; dz <= rBase; dz += 1) {
      for (let dx = -rBase; dx <= rBase; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cutBase) {
          g.set(cx + dx, y, cz + dz, colFn(cx + dx, y, cz + dz));
        }
      }
    }
  }

  const postOffsets = [
    [-13, -5], [-5, -13], [5, -13], [13, -5],
    [-13, 5], [-5, 13], [5, 13], [13, 5],
  ];
  for (const [px, pz] of postOffsets) {
    fillBox(g, cx + px - 1, yBase + 8, cz + pz - 1, cx + px + 1, yBase + 25, cz + pz + 1, m.oak);
  }
  fillBox(g, cx - 7, yBase + 10, cz - 7, cx + 7, yBase + 23, cz + 7, 0xffd46e, MAT_LAMP);
  for (const ringY of [yBase + 10, yBase + 16, yBase + 23]) {
    fillBox(g, cx - 8, ringY, cz - 8, cx + 8, ringY, cz + 8, m.brass, MAT_METAL);
  }

  for (let i = 0; i <= 21; i += 1) {
    const t = i / 21;
    const r = Math.max(2, Math.round(18 * (1 - t * 0.85)));
    const cut = Math.floor(r * 1.42);
    const fn = i % 6 === 0 ? m.brass : m.roof;
    const mat = i % 6 === 0 ? MAT_METAL : 1;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          g.set(cx + dx, yBase + 25 + i, cz + dz, fn(cx + dx, yBase + 25 + i, cz + dz), mat);
        }
      }
    }
  }
  for (const [lxOff, lzOff] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) {
    strand(g, [[cx + Math.sign(lxOff) * 11, yBase + 25, cz + Math.sign(lzOff) * 11], [cx + lxOff, yBase + 25, cz + lzOff]], m.oak, 0);
    stampHangingGalaLantern(g, cx + lxOff, yBase + 24, 2, cz + lzOff, m, 0xffbe4f, 1);
  }

  fillBox(g, cx - 1, yBase + 46, cz - 1, cx + 1, yBase + 58, cz + 1, m.brass, MAT_METAL);
}

function computeOccupiedBoundsGrid(g) {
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

function buildShellSpecAndFoundation(occ, stairs) {
  const { a, b, c, d, plate, treads } = PLAN;
  const mid = Math.floor((a + b) / 2);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));

  const storyM = +((treads * 3) * VS).toFixed(4); // 51/16 = 3.1875m
  const floor = GRADE + treads * 3 - 1; // 64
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

  const sEndZ = stairs.z - stairs.treads * stairs.run;
  const stairRect = Object.freeze({
    x: +(((stairs.x + stairs.width * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + stairs.z) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairs.width * 0.5 * VS).toFixed(4)),
    hz: +(((stairs.treads * 2) * VS).toFixed(4)),
  });

  const mainDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const sideAlleyDoorRect = Object.freeze({
    x: lx(a + 2),
    z: lz(108.5),
    hx: +(2.5 * VS).toFixed(4),
    hz: +(7 * VS).toFixed(4),
  });
  const rearUpperServiceDoorRect = Object.freeze({
    x: lx(156.5),
    z: lz(c + 2),
    hx: +(6 * VS).toFixed(4),
    hz: +(2.5 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(64.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(168.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(52.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(182.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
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
        doors: Object.freeze([mainDoorRect, sideAlleyDoorRect]),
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
        doors: Object.freeze([rearUpperServiceDoorRect]),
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

  return { shellSpec, foundationMeta, lx, lz, ly, storyM };
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_gala_tavern_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gala_tavern_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'lantern_gala_tavern_station',
      at: Object.freeze([0, 0, 4.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,10.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"gala_tavern_stair","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"gallery","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":3.25,"ceiling":2.875}],"connectors":[{"id":"gala_tavern_stair","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_hall_focus","kind":"room","at":[0,0,0]},{"id":"upper_loft_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.0625,"hz":4.125,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"gallery","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":3.25,"ceiling":2.875}],"connectors":[{"id":"gala_tavern_stair","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_hall_focus","kind":"room","at":[0.25,0,0]},{"id":"upper_loft_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.5],[0,3.25,1.5]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = spec.id, ctx = {}) {
  const g = grid(224, 214, 206, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const { a, b, c, d, plate, treads, rise, over } = PLAN;
  const mid = Math.floor((a + b) / 2); // 116
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 20;
  const floor = GRADE + treads * stairRise - 1; // 64
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];

  /* ==========================================================================
   * 1. Stepped Solid Stone Foundations (plan < 0.88 & 0 underground cave faces)
   * ======================================================================== */
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth);
  fillBox(g, a + 4, GRADE - 2, c + 4, b - 4, GRADE - 1, d - 4, m.floor1);

  fillBox(g, 50, 0, d + 3, 182, GRADE - 1, 193, m.cobble);
  fillBox(g, mid - 18, GRADE - 1, d + 1, mid + 18, GRADE - 1, 193, m.threshold);

  fillBox(g, 96, 0, 10, 166, GRADE - 1, c - 3, m.plinth);
  fillBox(g, 40, 0, 19, 58, GRADE - 1, c - 3, m.plinth);

  fillBox(g, 12, 0, 88, a - 3, GRADE - 1, 134, m.cobble);
  fillBox(g, 13, GRADE - 1, 98, a - 1, GRADE - 1, 118, m.threshold);

  /* ==========================================================================
   * 2. Two-Story Half-Timbered Tavern Hall Envelope & Structural Courses
   * ======================================================================== */
  const buildWallShell = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWallShell(a, c, b, c + 4);
  buildWallShell(a, d - 4, b, d);
  buildWallShell(a, c, a + 4, d);
  buildWallShell(b - 4, c, b, d);

  // Fixed interior back-wall oak wainscot plate-rail & pilasters (breaks sightline through open main doorway)
  fillBox(g, 94, GRADE + 19, c + 5, 142, GRADE + 20, c + 6, m.oak);
  fillBox(g, 115, GRADE, c + 5, 117, floor - 2, c + 6, m.oak);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, GRADE + 16, qz + 6, m.quoin);
    fillBox(g, qx - 2, GRADE + 17, qz - 2, qx + 6, plate - 2, qz + 6, m.oak);
  }

  for (const [yLo, yHi, colFn] of [
    [GRADE, GRADE + 3, m.plinth],
    [GRADE + 15, GRADE + 16, m.quoin],
    [floor - 2, floor + 1, m.oak],
    [floor + 8, floor + 9, m.oak],
    [plate - 6, plate - 3, m.oak],
  ]) {
    fillBox(g, a - 2, yLo, c - 2, b + 2, yHi, c - 1, colFn);
    fillBox(g, a - 2, yLo, d + 1, b + 2, yHi, d + 2, colFn);
    fillBox(g, a - 2, yLo, c - 2, a - 1, yHi, d + 2, colFn);
    fillBox(g, b + 1, yLo, c - 2, b + 2, yHi, d + 2, colFn);
  }

  for (const x of [44, 82, 116, 150, 188]) {
    fillBox(g, x - 2, plate - 8, c - 3, x + 2, plate - 4, c - 1, m.oak);
    fillBox(g, x - 2, plate - 8, d + 1, x + 2, plate - 4, d + 3, m.oak);
  }
  for (const z of [38, 74, 108, 144, 166]) {
    fillBox(g, a - 3, plate - 8, z - 2, a - 1, plate - 4, z + 2, m.oak);
    fillBox(g, b + 1, plate - 8, z - 2, b + 3, plate - 4, z + 2, m.oak);
  }

  /* ==========================================================================
   * 3. 2F Floor Slab, East Interior Guest Staircase (>=2.0m Headroom) & Hearth
   * ======================================================================== */
  fillBox(g, a + 4, floor - 2, c + 4, b - 4, floor, d - 4, m.floor2);

  const stairs = {
    x: b - 7 - stairWidth, // 177..196
    z: d - 16, // 156
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };
  const stairEndZ = stairs.z - stairs.treads * stairs.run; // 88

  clearRegion(g, stairs.x, floor - 3, stairEndZ + 1, stairs.x + stairs.width - 1, floor + 2, stairs.z + 1);
  fillBox(g, stairs.x, GRADE, stairEndZ, stairs.x + stairs.width - 1, floor - 2, stairEndZ + 2, m.oak);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = stairs.z - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    fillBox(g, stairs.x, botY, tz - stairRun, stairs.x + stairs.width - 1, ty, tz, m.plank);
    if (!isFar) {
      fillBox(g, stairs.x, botY, tz - stairRun, stairs.x + 1, ty + 2, tz, m.oak);
      fillBox(g, stairs.x + stairs.width - 2, botY, tz - stairRun, stairs.x + stairs.width - 1, ty + 2, tz, m.oak);
    }
  }
  if (!isFar) {
    fillBox(g, stairs.x - 1, floor + 1, stairEndZ, stairs.x - 1, floor + 12, stairs.z + 1, m.oak);
  }

  const hearthX = 76;
  fillBox(g, hearthX - 11, GRADE, c + 5, hearthX + 11, GRADE, c + 16, m.cobble);
  fillBox(g, hearthX - 10, GRADE, c + 1, hearthX + 10, floor - 2, c + 12, m.brick);
  clearRegion(g, hearthX - 6, GRADE + 2, c + 6, hearthX + 6, GRADE + 15, c + 12);
  fillBox(g, hearthX - 5, GRADE + 2, c + 7, hearthX + 5, GRADE + 4, c + 10, 0xff6624, MAT_LAMP);
  fillBox(g, hearthX - 12, GRADE + 16, c + 5, hearthX + 12, GRADE + 18, c + 13, m.oak);
  fillBox(g, hearthX - 7, GRADE, c - 4, hearthX + 7, floor + 20, c - 1, m.brick);
  fillBox(g, hearthX - 8, floor + 19, c - 5, hearthX + 8, floor + 21, c - 1, m.quoin);
  fillBox(g, hearthX - 5, floor + 22, c - 3, hearthX + 5, plate + 40, c + 6, m.brick);

  /* ==========================================================================
   * 4. Four-Elevation Stepped Piers, Half-Timber Pilasters & 20 Real Windows
   * ======================================================================== */
  const frontFrame = wallFrame(g, 'front', d);
  const rearFrame = wallFrame(g, 'rear', c);
  const leftFrame = wallFrame(g, 'left', a);
  const rightFrame = wallFrame(g, 'right', b);

  for (const px of [46, 86, 146, 186]) {
    steppedPier(frontFrame, { center: px, base: GRADE, spring: GRADE + 30, half: 3, stone: m.stoneHex, trim: m.trimHex });
    fillBox(g, px - 2, floor + 1, d + 1, px + 2, plate - 3, d + 2, m.oak);
  }
  for (const wx of [64, 168]) {
    carveReliefWindowZ(g, wx, GRADE + 16, d, 1, 7, 18, m, rawPanes, isFar);
  }
  for (const wx of [64, mid, 168]) {
    carveReliefWindowZ(g, wx, floor + 10, d, 1, 7, 16, m, rawPanes, isFar);
  }

  for (const px of [36, 94, 136, 168, 196]) {
    steppedPier(rearFrame, { center: px, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stoneHex, trim: m.trimHex });
    fillBox(g, px - 2, floor + 1, c - 2, px + 2, plate - 3, c - 1, m.oak);
  }
  for (const wx of [52, 182]) {
    carveReliefWindowZ(g, wx, GRADE + 16, c, -1, 6, 18, m, rawPanes, isFar);
  }
  for (const wx of [52, 114, 182]) {
    carveReliefWindowZ(g, wx, floor + 10, c, -1, 6, 16, m, rawPanes, isFar);
  }

  for (const pz of [38, 76, 95, 121, 164]) {
    steppedPier(leftFrame, { center: pz, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stoneHex, trim: m.trimHex });
    fillBox(g, a - 2, floor + 1, pz - 2, a - 1, plate - 3, pz + 2, m.oak);
  }
  for (const wz of [56, 146]) {
    carveReliefWindowX(g, a, GRADE + 16, wz, -1, 6, 18, m, rawPanes, isFar);
  }
  for (const wz of [56, 108, 146]) {
    carveReliefWindowX(g, a, floor + 10, wz, -1, 6, 16, m, rawPanes, isFar);
  }

  for (const pz of [38, 76, 114, 152]) {
    steppedPier(rightFrame, { center: pz, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stoneHex, trim: m.trimHex });
    fillBox(g, b + 1, floor + 1, pz - 2, b + 2, plate - 3, pz + 2, m.oak);
  }
  carveReliefWindowX(g, b, GRADE + 16, 56, 1, 6, 18, m, rawPanes, isFar);
  carveReliefWindowX(g, b, GRADE + 24, 132, 1, 6, 16, m, rawPanes, isFar, 0xdbeff7, false);
  fillBox(g, b + 1, GRADE, 90, b + 4, GRADE + 24, 100, m.wainscot);
  fillBox(g, b + 1, GRADE + 25, 91, b + 3, GRADE + 27, 99, m.quoin);
  stampLanternBeamX(g, b, 1, floor - 1, 95, 7, 3, GRADE + 20, m, isFar, 0xffc456);
  for (const wz of [56, 95, 134]) {
    carveReliefWindowX(g, b, floor + 10, wz, 1, 6, 16, m, rawPanes, isFar);
  }

  /* ==========================================================================
   * 5. Main Hip Roof, High-Tier Octagonal Lantern Cupola & Corner Lantern Beams
   * ======================================================================== */
  sculptHipRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 4,
    over,
    cover: m.roof,
    wall: m.wall,
    ceiling: m.plank,
  });
  fillBox(g, hearthX - 7, plate + 39, c - 5, hearthX + 7, plate + 41, c + 8, m.quoin);
  fillBox(g, hearthX - 3, plate + 42, c, hearthX + 3, plate + 45, c + 4, m.roofAlt);

  stampOctagonalLanternCupola(g, mid, Math.round((c + d) * 0.5), 146, m);

  stampLanternBeamX(g, a, -1, plate - 6, d - 6, 8, 4, GRADE + 22, m, isFar, 0xffc85a);
  stampLanternBeamX(g, b, 1, plate - 6, d - 6, 7, 4, GRADE + 22, m, isFar, 0xffc85a);

  /* ==========================================================================
   * 6. South Two-Story Gala Lantern Veranda, Outrigger Lantern Beams, Cleats
   *    & Half-Rolled Furled Curtains (`clothParts` #1-#4)
   * ======================================================================== */
  const vz0 = d + 1; // 173
  const vz1 = 191;
  const vPostsX = [54, 92, 140, 178];

  for (const px of vPostsX) {
    fillBox(g, px - 3, GRADE, vz1 - 4, px + 3, GRADE + 6, vz1 + 1, m.quoin);
    fillBox(g, px - 2, GRADE + 7, vz1 - 3, px + 2, floor - 2, vz1, m.oak);
    fillBox(g, px - 2, floor + 1, vz1 - 3, px + 2, 104, vz1, m.oak);
    strand(g, [[px - 2, floor - 8, vz1 - 1], [px - 8, floor - 2, vz1 - 1]], m.oak, 0);
    strand(g, [[px + 2, floor - 8, vz1 - 1], [px + 8, floor - 2, vz1 - 1]], m.oak, 0);
  }

  fillBox(g, 50, floor - 1, vz0, 182, floor + 1, vz1, m.plank);
  fillBox(g, 50, floor + 2, vz1 - 1, 182, floor + 3, vz1, m.oak);
  fillBox(g, 50, floor + 11, vz1 - 1, 182, floor + 12, vz1 + 1, m.oak);
  for (let bx = 52; bx <= 180; bx += 8) {
    fillBox(g, bx, floor + 4, vz1 - 1, bx + 1, floor + 10, vz1, m.oak);
  }
  fillBox(g, 50, floor + 2, vz0, 51, floor + 12, vz1, m.oak);
  fillBox(g, 181, floor + 2, vz0, 182, floor + 12, vz1, m.oak);

  fillBox(g, 48, 102, vz1 - 2, 184, 105, vz1, m.oak);
  for (let z = vz0; z <= vz1 + 2; z += 1) {
    const ry = 105 + Math.floor((vz1 + 2 - z) * 0.36);
    fillBox(g, 48, ry, z, 184, ry + 1, z, m.roof);
  }

  const beamConfigs = [
    [54, 4, 0xffca5c, floor + 16],
    [73, 6, 0xffb347, null],
    [mid, 3, 0xffdf78, null],
    [159, 5, 0xffb347, null],
    [178, 4, 0xffca5c, floor + 16],
  ];
  for (const [bx, drop, hex, cleatY] of beamConfigs) {
    stampLanternBeamZ(g, bx, 103, vz1, 1, 5, drop, cleatY, m, isFar, hex);
  }

  fillBox(g, mid - 20, GRADE, d + 1, mid - 16, doorTopY + 3, d + 4, m.quoin);
  fillBox(g, mid + 16, GRADE, d + 1, mid + 20, doorTopY + 3, d + 4, m.quoin);
  fillBox(g, mid - 21, doorTopY + 1, d + 1, mid + 21, doorTopY + 4, d + 5, m.garland);
  fillBox(g, mid - 19, doorTopY + 4, d + 1, mid + 19, doorTopY + 6, d + 4, m.brass, MAT_METAL);
  stampHangingGalaLantern(g, 73, floor - 2, 3, vz1 - 2, m, 0xffc85a, 2);
  stampHangingGalaLantern(g, 159, floor - 2, 4, vz1 - 2, m, 0xffc85a, 2);
  for (const px of [92, 140]) {
    fillBox(g, px - 2, GRADE + 21, vz1 + 1, px + 2, GRADE + 21, vz1 + 2, m.iron, MAT_METAL);
    fillBox(g, px - 1, GRADE + 19, vz1 + 1, px + 1, GRADE + 20, vz1 + 1, m.plank);
  }

  stampFurledCurtainRollX(g, 56, 90, 99, vz1 - 1, m, true);
  stampFurledCurtainRollX(g, 142, 176, 99, vz1 - 1, m, false);
  stampFurledCurtainRollX(g, 56, 90, floor - 4, vz1 - 1, m, false);

  fillBox(g, 58, GRADE, 191, 63, GRADE + 15, 192, m.oak);
  fillBox(g, 59, GRADE + 4, 192, 62, GRADE + 13, 193, m.plinth);
  fillBox(g, 169, GRADE, 191, 170, GRADE + 22, 192, m.oak);
  fillBox(g, 176, GRADE, 191, 177, GRADE + 22, 192, m.oak);
  fillBox(g, 168, GRADE + 21, 191, 178, GRADE + 23, 192, m.oak);
  fillBox(g, 171, GRADE + 11, 191, 175, GRADE + 17, 192, m.brass, MAT_METAL);

  /* ==========================================================================
   * 7. Rear (North) Exterior Logistics Staircase & 2F Service/Rigging Entrance
   * ======================================================================== */
  fillBox(g, 98, GRADE, 13, 110, GRADE + 12, 25, m.quoin);
  for (let s = 0; s < 4; s += 1) {
    fillBox(g, 98 + s * 3, GRADE, 13, 100 + s * 3, GRADE + 3 + s * 3, 25, m.threshold);
  }

  for (const px of [122, 144, 164]) {
    fillBox(g, px - 2, GRADE, 12, px + 2, GRADE + 5, 16, m.quoin);
    fillBox(g, px - 2, GRADE, 23, px + 2, GRADE + 5, 27, m.quoin);
    const postTop = px === 122 ? GRADE + 28 : floor - 2;
    fillBox(g, px - 1, GRADE + 6, 13, px + 1, postTop, 15, m.oak);
    fillBox(g, px - 1, GRADE + 6, 24, px + 1, postTop, 26, m.oak);
  }
  strand(g, [[144, floor - 14, 14], [154, floor - 2, 14]], m.oak, 0);
  strand(g, [[144, floor - 14, 25], [154, floor - 2, 25]], m.oak, 0);

  for (let i = 0; i < 13; i += 1) {
    const tx0 = 110 + i * 3;
    const ty = GRADE + 15 + i * 3;
    fillBox(g, tx0, ty - 3, 14, tx0 + 3, ty, 25, m.plank);
    fillBox(g, tx0, ty, 14, tx0, ty + 1, 25, m.oak);
    if (i % 3 === 0) {
      fillBox(g, tx0, ty + 1, 13, tx0 + 1, ty + 12, 14, m.oak);
    }
  }
  strand(g, [[110, GRADE + 13, 14], [146, floor - 1, 14]], m.oak, 0);
  strand(g, [[110, GRADE + 26, 13], [146, floor + 11, 13]], m.oak, 0);

  fillBox(g, 146, floor - 1, 12, 165, floor, c - 1, m.plank);
  fillBox(g, 146, floor + 11, 12, 165, floor + 12, 13, m.oak);
  fillBox(g, 164, floor + 1, 12, 165, floor + 12, c - 1, m.oak);
  for (const rx of [147, 155, 164]) {
    fillBox(g, rx, floor + 1, 12, rx + 1, floor + 11, 13, m.oak);
  }

  clearRegion(g, 151, floor + 1, c, 161, floor + 34, c + 4);
  fillBox(g, 149, floor + 1, c - 2, 150, floor + 36, c + 1, m.oak);
  fillBox(g, 162, floor + 1, c - 2, 163, floor + 36, c + 1, m.oak);
  fillBox(g, 148, floor + 35, c - 4, 164, floor + 38, c + 1, m.roofAlt);
  stampLanternBeamZ(g, 156, floor + 41, c, -1, 7, 3, floor + 16, m, isFar, 0xffca5c);

  fillBox(g, 42, GRADE, 20, 56, GRADE + 6, c - 1, m.wainscot);
  for (let z = 21; z <= c - 1; z += 1) {
    const hy = GRADE + 6 + Math.floor((z - 21) * 0.65);
    fillBox(g, 43, hy, z, 55, hy + 1, z, m.plank);
  }
  fillBox(g, 44, GRADE + 8, 23, 54, GRADE + 8, 23, m.iron, MAT_METAL);

  /* ==========================================================================
   * 8. West Side-Alley Patron/Service Entrance, Guiding Lantern & Cask Staging
   * ======================================================================== */
  fillBox(g, 14, 0, 98, a + 4, GRADE - 1, 118, m.threshold);
  clearRegion(g, a - 2, GRADE, 101, a + 5, GRADE + 38, 115);
  fillBox(g, a - 2, GRADE, 99, a + 2, GRADE + 40, 100, m.quoin);
  fillBox(g, a - 2, GRADE, 116, a + 2, GRADE + 40, 117, m.quoin);
  fillBox(g, a - 2, GRADE + 39, 99, a + 4, GRADE + 41, 117, m.oak);

  for (const pz of [98, 118]) {
    fillBox(g, 14, GRADE, pz - 1, 17, GRADE + 5, pz + 1, m.quoin);
    fillBox(g, 15, GRADE + 6, pz - 1, 16, GRADE + 40, pz + 1, m.oak);
    strand(g, [[16, GRADE + 33, pz], [a - 1, GRADE + 40, pz]], m.oak, 0);
  }
  fillBox(g, 14, GRADE + 40, 96, a - 1, GRADE + 42, 120, m.oak);
  for (let x = 13; x <= a - 1; x += 1) {
    const ry = GRADE + 42 + Math.floor((x - 13) * 0.48);
    fillBox(g, x, ry, 95, x, ry + 1, 121, m.roof);
  }
  stampFurledCurtainRollZ(g, 14, GRADE + 38, 100, 116, m, true);
  stampLanternBeamX(g, a, -1, GRADE + 44, 93, 16, 4, GRADE + 19, m, isFar, 0xffca5c);

  fillBox(g, 13, GRADE, 121, a - 1, GRADE + 1, 133, m.plank);
  fillBox(g, 13, GRADE + 2, 132, 14, GRADE + 13, 133, m.oak);
  fillBox(g, 13, GRADE + 2, 125, 14, GRADE + 13, 126, m.oak);
  fillBox(g, 13, GRADE + 12, 119, 14, GRADE + 13, 133, m.oak);
  fillBox(g, 13, GRADE + 12, 132, a - 1, GRADE + 13, 133, m.oak);
  fillBox(g, 13, GRADE + 7, 119, 14, GRADE + 7, 133, m.oak);
  for (const [cx0, cz0] of [[17, 122], [17, 128]]) {
    fillBox(g, cx0, GRADE + 2, cz0, cx0 + 7, GRADE + 6, cz0 + 4, m.caskOak);
    fillBox(g, cx0 + 1, GRADE + 2, cz0, cx0 + 1, GRADE + 6, cz0 + 4, m.iron, MAT_METAL);
    fillBox(g, cx0 + 6, GRADE + 2, cz0, cx0 + 6, GRADE + 6, cz0 + 4, m.iron, MAT_METAL);
  }

  /* ==========================================================================
   * 9. Final Clearance Enforcement, Pruning, Bounds & V3.2 Channels
   * ======================================================================== */
  fillBox(g, mid - 16, 0, d - 6, mid + 16, GRADE - 1, d + 5, m.threshold);
  clearRegion(g, mid - 15, GRADE, d - 6, mid + 15, doorTopY, d + 6);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearRegion(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 34, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly, storyM } = buildShellSpecAndFoundation(occ, stairs);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdbeff7,
      })
    )
  );

  const rawCloth = [
    { gx: 73, gy: 91, gz: 191.6, rot: [0, 0, 0], size: [2.05, 0.95], tint: 0xc42b3b, pin: 'top', amplitude: 0.07 },
    { gx: 159, gy: 91, gz: 191.6, rot: [0, 0, 0], size: [2.05, 0.95], tint: 0xe2ae3b, pin: 'top', amplitude: 0.07 },
    { gx: 73, gy: 57, gz: 191.8, rot: [0, 0, 0], size: [1.95, 0.85], tint: 0xe2ae3b, pin: 'top', amplitude: 0.08 },
    { gx: 159, gy: 57, gz: 191.8, rot: [0, 0, 0], size: [1.95, 0.85], tint: 0xc42b3b, pin: 'top', amplitude: 0.08 },
    { gx: 13.8, gy: 46, gz: 108.5, rot: [0, 1.570796, 0], size: [0.96, 0.68], tint: 0xc42b3b, pin: 'top', amplitude: 0.06 },
    { gx: mid + 1.5, gy: 199, gz: 101.5, rot: [0, 0, 0], size: [1.18, 0.34], tint: 0xe2ae3b, pin: 'left', amplitude: 0.12 },
  ];

  const clothParts = Object.freeze(
    rawCloth.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: +(idx * 0.71).toFixed(2),
      })
    )
  );

  const tx = mid - 26;
  const tz = c + 54;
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
      { floor: 0, x: tx, z: tz, reservedOnly: true },
      { floor: 1, x: tx, z: tz, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 31 * VS, height: 45 * VS },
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
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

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
