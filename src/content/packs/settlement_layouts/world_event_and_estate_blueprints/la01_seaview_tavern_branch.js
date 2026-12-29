/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_seaview_tavern_branch.js
 * Session 4 - LA01 Large Building Mastercraft (Carbon-04):
 * c9_blp_seaview_tavern_branch (Seaview Tavern Branch / 观海酒馆分号)
 *
 * Architectural highlights:
 * - Two-tier ocean-view stepped terraces on the east seaward facade (1F breakwater
 *   stone-pier pergola deck + 2F cantilevered belvedere setback terrace & arched portal).
 * - Heavy ship-timber raking wind-struts, knee braces, granite corbels, and forged-iron
 *   collar anchors engineered against onshore East-Southeast harbor gales.
 * - West ale-cask delivery stack portal with unloading platform, sloped barrel skid ramp,
 *   culvert-bridged open cut-stone perimeter drainage channel, rainwater barrel & NE outfall,
 *   plus rear back-street service stack door, hoist cathead, and external hearth chimney.
 * - 28 real through-wall glazed windows (zero emissive_glass voxels) and 6 wind-coordinated
 *   clothParts physically anchored to pergola rafters, window headers, outriggers, and mast.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 0.875m deepened coastal stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 12;
const PLAN_B = 192; // (192 - 12 - 9) * 0.0625 = 10.6875m >= 10.0m hall width requirement
const PLAN_C = 16;
const PLAN_D = 164; // (164 - 16 - 9) * 0.0625 = 8.6875m >= 8.0m hall depth requirement
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 102
const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 18;
const PLATE = 112;
const ROOF_RISE = 34;
const ROOF_OVER = 6;

// Measured occupied LOD0 bounds (verified exact 1:1 match against computeOccupiedBounds)
export const spec = Object.freeze({
  id: 'c9_blp_seaview_tavern_branch',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([3, 6]),
  span: Object.freeze([242, 156, 178]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 45 / 16,
});

// Shell-friendly micro-variants share 0xf8f8f8 upper bits so 12x distant shell proxies
// merge cleanly (< 5,200 verts) while LOD0 breaks coplanar quads <= 1.25m (zero FLAT_PATCH).
function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function stoneCourseBand(baseHex) {
  const fn = paint('ashlar', baseHex);
  return (x, y, z) => fn(x & ~15, y & ~15, z & ~15);
}

function plasterBand(baseHex, dampHex) {
  const pDry = paint('plaster', baseHex);
  const pDamp = paint('plaster', dampHex);
  return (x, y, z) => (y < GRADE + 19 ? pDamp : pDry)(x & ~15, y & ~15, z & ~15);
}

function timberBand(baseHex) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~15, y & ~15, z & ~15);
}

function slateRoofBand(baseHex) {
  const fn = paint('tile', baseHex);
  return (x, y, z) => fn(x & ~15, y & ~15, z & ~15);
}

function makeCoastalMaterials() {
  return {
    plinth: stoneCourseBand(0x4b535b),
    wetStone: timberBand(0x303840),
    wainscot: stoneCourseBand(0x68727b),
    quoin: timberBand(0x8a939c),
    corbel: timberBand(0x9aa2a8),
    wall: plasterBand(0xe6dcc6, 0xc8bca4),
    timber: timberBand(0x4a3220),
    shipTimber: timberBand(0x3d291b),
    plank: timberBand(0x8c633c),
    deckPlank: timberBand(0x7e5936),
    floor1: timberBand(0x735032),
    floor2: timberBand(0x825c3a),
    roof: slateRoofBand(0x2b5b76),
    roofAlt: timberBand(0x1f4358),
    shutter: timberBand(0x2b6978),
    cargoDoor: timberBand(0x5c3d26),
    brick: stoneCourseBand(0x864736),
    cobble: timberBand(0x616970),
    iron: timberBand(0x333a42),
    copper: timberBand(0x49736b),
    brass: timberBand(0xc79a46),
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 'ashlar') {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 'ashlar') {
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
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

function stampStoneArchZ(g, cx, springY, radius, thickness, zWall, dirZ, m) {
  const outer = radius + thickness;
  for (let dx = -outer; dx <= outer; dx += 1) {
    const bot = Math.ceil(Math.sqrt(Math.max(0, radius * radius - dx * dx)));
    const top = Math.round(Math.sqrt(outer * outer - dx * dx));
    const isKey = Math.abs(dx) <= 1;
    const depthOut = isKey ? 3 : 2;
    fillBox(
      g,
      cx + dx,
      springY + bot,
      Math.min(zWall, zWall + dirZ * depthOut),
      cx + dx,
      springY + top,
      Math.max(zWall, zWall + dirZ * depthOut),
      isKey ? m.corbel : m.quoin
    );
  }
}

function stampStoneArchX(g, xWall, springY, cz, radius, thickness, dirX, m) {
  const outer = radius + thickness;
  for (let dz = -outer; dz <= outer; dz += 1) {
    const bot = Math.ceil(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
    const top = Math.round(Math.sqrt(outer * outer - dz * dz));
    const isKey = Math.abs(dz) <= 1;
    const depthOut = isKey ? 3 : 2;
    fillBox(
      g,
      Math.min(xWall, xWall + dirX * depthOut),
      springY + bot,
      cz + dz,
      Math.max(xWall, xWall + dirX * depthOut),
      springY + top,
      cz + dz,
      isKey ? m.corbel : m.quoin
    );
  }
}

function stampRakingStrut(g, p0, p1, halfThickX, halfThickZ, m, withIronCollar = true) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const rawSpan = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(2, Math.ceil(rawSpan / 2));
  const midStep = Math.floor(steps * 0.5);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    const isCollar = withIronCollar && i === midStep;
    fillBox(
      g,
      cx - halfThickX,
      cy,
      cz - halfThickZ,
      cx + halfThickX,
      cy + 2,
      cz + halfThickZ,
      isCollar ? m.iron : m.shipTimber,
      isCollar ? MAT_METAL : 'timber'
    );
  }
}

function stampHarborLantern(g, ax, ay, az, dx, dz, m) {
  const lx = ax + dx * 3;
  const lz = az + dz * 3;
  fillBox(g, Math.min(ax, lx), ay + 4, Math.min(az, lz), Math.max(ax, lx), ay + 4, Math.max(az, lz), m.iron, MAT_METAL);
  strand(g, [[ax, ay + 7, az], [lx, ay + 4, lz]], m.iron, 0, MAT_METAL);
  fillBox(g, lx - 1, ay + 3, lz - 1, lx + 1, ay + 3, lz + 1, m.brass, MAT_METAL);
  fillBox(g, lx - 1, ay, lz - 1, lx + 1, ay + 2, lz + 1, 0xffcf74, MAT_LAMP);
  fillBox(g, lx, ay - 1, lz, lx, ay - 1, lz, m.iron, MAT_METAL);
}

function stampIronTieAnchorZ(g, x, y, zFace, m) {
  fillBox(g, x - 2, y, zFace, x + 2, y, zFace, m.iron, MAT_METAL);
  fillBox(g, x, y - 2, zFace, x, y + 2, zFace, m.iron, MAT_METAL);
}

function stampIronTieAnchorX(g, xFace, y, z, m) {
  fillBox(g, xFace, y, z - 2, xFace, y, z + 2, m.iron, MAT_METAL);
  fillBox(g, xFace, y - 2, z, xFace, y + 2, z, m.iron, MAT_METAL);
}

function carveCoastalWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panesList, opts = {}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zLintel = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;
  const zShutter = zWall + dirZ * 2;

  clearBox(g, wx - halfW, wy, Math.min(zIn - 1, zWall - 1), wx + halfW, wy + height, Math.max(zOut + 1, zWall + 1));
  fillBox(g, wx - halfW - 1, wy + height + 1, Math.min(zWall, zLintel), wx + halfW + 1, wy + height + 3, Math.max(zWall, zLintel), m.corbel);
  fillBox(g, wx, wy, zMullion, wx, wy + height, zMullion, m.shipTimber, 'timber');
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.shipTimber, 'timber');

  fillBox(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), m.corbel);
  for (const s of [-1, 1]) {
    const cx = wx + s * (halfW - 1);
    fillBox(g, cx - 1, wy - 4, Math.min(zWall, zWall + dirZ * 2), cx + 1, wy - 3, Math.max(zWall, zWall + dirZ * 2), m.quoin);
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zLintel), jx, wy + height + 1, Math.max(zWall, zLintel), m.shipTimber, 'timber');
    if (opts.shutters !== false) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
      fillBox(g, sx0, wy, Math.min(zWall + dirZ, zShutter), sx1, wy + height - 1, Math.max(zWall + dirZ, zShutter), m.shutter, 'timber');
      fillBox(g, sx0, wy + 2, zShutter, sx1, wy + 2, zShutter, m.iron, MAT_METAL);
    }
  }

  if (panesList) {
    panesList.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zMullion + (dirZ > 0 ? -0.25 : 1.25),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height) * VS).toFixed(3)],
      tint: opts.tint ?? 0xd4edf7,
    });
  }
}

function carveCoastalWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panesList, opts = {}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xLintel = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;
  const xShutter = xWall + dirX * 2;

  clearBox(g, Math.min(xIn - 1, xWall - 1), wy, wz - halfD, Math.max(xOut + 1, xWall + 1), wy + height, wz + halfD);
  fillBox(g, Math.min(xWall, xLintel), wy + height + 1, wz - halfD - 1, Math.max(xWall, xLintel), wy + height + 3, wz + halfD + 1, m.corbel);
  fillBox(g, xMullion, wy, wz, xMullion, wy + height, wz, m.shipTimber, 'timber');
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.shipTimber, 'timber');

  fillBox(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, m.corbel);
  for (const s of [-1, 1]) {
    const cz = wz + s * (halfD - 1);
    fillBox(g, Math.min(xWall, xWall + dirX * 2), wy - 4, cz - 1, Math.max(xWall, xWall + dirX * 2), wy - 3, cz + 1, m.quoin);
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xLintel), wy, jz, Math.max(xWall, xLintel), wy + height + 1, jz, m.shipTimber, 'timber');
    if (opts.shutters !== false) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
      fillBox(g, Math.min(xWall + dirX, xShutter), wy, sz0, Math.max(xWall + dirX, xShutter), wy + height - 1, sz1, m.shutter, 'timber');
      fillBox(g, xShutter, wy + 2, sz0, xShutter, wy + 2, sz1, m.iron, MAT_METAL);
    }
  }

  if (panesList) {
    panesList.push({
      gx: xMullion + (dirX > 0 ? -0.25 : 1.25),
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height) * VS).toFixed(3)],
      tint: opts.tint ?? 0xd4edf7,
    });
  }
}

// Recessed louvered cellar/loft vent niche (2-cell deep exterior relief without piercing distant shell cavity)
function stampLouveredVentNicheX(g, xWall, wy, wz, dirX, halfD, height, m) {
  const xRecess = xWall - dirX;
  const xFrame = xWall + dirX * 2;
  clearBox(g, Math.min(xWall, xWall + dirX), wy, wz - halfD, Math.max(xWall, xWall + dirX), wy + height, wz + halfD);
  fillBox(g, xRecess, wy, wz - halfD, xRecess, wy + height, wz + halfD, m.shutter, 'timber');
  fillBox(g, Math.min(xWall, xFrame), wy - 2, wz - halfD - 2, Math.max(xWall, xFrame), wy - 1, wz + halfD + 2, m.corbel);
  fillBox(g, Math.min(xWall, xFrame), wy + height + 1, wz - halfD - 1, Math.max(xWall, xFrame), wy + height + 2, wz + halfD + 1, m.shipTimber, 'timber');
  for (const s of [-1, 1]) {
    fillBox(g, Math.min(xWall, xFrame), wy, wz + s * (halfD + 1), Math.max(xWall, xFrame), wy + height, wz + s * (halfD + 1), m.shipTimber, 'timber');
  }
}

function stampLouveredVentNicheZ(g, wx, wy, zWall, dirZ, halfW, height, m) {
  const zRecess = zWall - dirZ;
  const zFrame = zWall + dirZ * 2;
  clearBox(g, wx - halfW, wy, Math.min(zWall, zWall + dirZ), wx + halfW, wy + height, Math.max(zWall, zWall + dirZ));
  fillBox(g, wx - halfW, wy, zRecess, wx + halfW, wy + height, zRecess, m.shutter, 'timber');
  fillBox(g, wx - halfW - 2, wy - 2, Math.min(zWall, zFrame), wx + halfW + 2, wy - 1, Math.max(zWall, zFrame), m.corbel);
  fillBox(g, wx - halfW - 1, wy + height + 1, Math.min(zWall, zFrame), wx + halfW + 1, wy + height + 2, Math.max(zWall, zFrame), m.shipTimber, 'timber');
  for (const s of [-1, 1]) {
    fillBox(g, wx + s * (halfW + 1), wy, Math.min(zWall, zFrame), wx + s * (halfW + 1), wy + height, Math.max(zWall, zFrame), m.shipTimber, 'timber');
  }
}

function uSpanRidge(x, cx, halfSpan) {
  return Math.abs(x - cx) / Math.max(1, halfSpan) <= 0.84;
}

function sculptCoastalRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 6, m }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const halfX = Math.max(1, x1 - cx);
  const halfZ = Math.max(1, z1 - cz);
  const ridgeInset = Math.min(halfX - 8, Math.round(halfZ * 0.6));
  const halfRidge = Math.max(0, halfX - ridgeInset);
  const hipRun = Math.max(1, ridgeInset);
  function at(x, z) {
    const u = Math.max(0, (Math.abs(x - cx) - halfRidge) / hipRun);
    const v = Math.abs(z - cz) / halfZ;
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(Math.min(1.15, t), 4));
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inFootprint = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const isPerimBand = inFootprint && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (isPerimBand) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, m.wall(x, y, z), 'plaster');
        }
      }
      for (let y = low; y <= h; y += 1) {
        const isRidge = Math.abs(z - cz) <= 1 && Math.abs(x - cx) <= halfRidge;
        const colFn = isRidge ? m.shipTimber : m.roof;
        g.set(x, y, z, colFn(x, y, z), isRidge ? 'timber' : 'tile');
      }
      if (isPerimBand) {
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
    }
  }
  const ridgeZ = Math.round(cz);
  const ridgeY = plate + 2 + rise;
  fillBox(g, x0 + ridgeInset, ridgeY, ridgeZ - 1, x1 - ridgeInset, ridgeY + 2, ridgeZ + 1, m.copper, MAT_METAL);
  for (const fx of [x0 + ridgeInset + 1, x1 - ridgeInset - 1]) {
    fillBox(g, fx - 1, ridgeY + 3, ridgeZ - 1, fx + 1, ridgeY + 7, ridgeZ + 1, m.copper, MAT_METAL);
  }
}

function stampHarborDormerZ(g, cx, plate, zEdge, side, m, panesList) {
  const zIn = zEdge - side * 20;
  const zOut = zEdge - side * 7;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 9, plate + 7, za, cx + 9, plate + 21, zb, m.wall, 'plaster');
  fillBox(g, cx - 10, plate + 7, zOut, cx - 8, plate + 21, zOut + side, m.shipTimber, 'timber');
  fillBox(g, cx + 8, plate + 7, zOut, cx + 10, plate + 21, zOut + side, m.shipTimber, 'timber');
  clearBox(g, cx - 6, plate + 10, za - 1, cx + 6, plate + 18, zb + 1);
  fillBox(g, cx, plate + 10, zOut, cx, plate + 18, zOut, m.shipTimber, 'timber');
  fillBox(g, cx - 6, plate + 14, zOut, cx + 6, plate + 14, zOut, m.shipTimber, 'timber');
  fillBox(g, cx - 10, plate + 8, zOut, cx + 10, plate + 9, zOut + side * 2, m.corbel);
  for (let r = 0; r <= 7; r += 1) {
    fillBox(g, cx - 11 + r, plate + 21 + r, za - 1, cx + 11 - r, plate + 22 + r, zb + 2, m.roofAlt, 'tile');
  }
  if (panesList) {
    panesList.push({
      gx: cx + 0.5,
      gy: plate + 14.5,
      gz: zOut + (side > 0 ? -0.25 : 1.25),
      rot: [0, 0, 0],
      size: [+(12 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint: 0xd8eff8,
    });
  }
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

function buildShellSpecAndFoundation(occ) {
  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));

  const upperY = +((TREADS * STAIR_RISE) * VS).toFixed(4);
  const floor = GRADE + TREADS * STAIR_RISE - 1;
  const ceil1 = +(((floor - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((PLATE - floor - 1) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const sx = a + 8;
  const sz = d - 16;
  const sEndZ = sz - TREADS * STAIR_RUN;
  const stairRect = Object.freeze({
    x: +(((sx + STAIR_WIDTH * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + sz) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * 2) * VS).toFixed(4)),
  });

  const mainDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const eastDeckDoor1F = Object.freeze({
    x: lx(b - 1),
    z: lz(96),
    hx: +(3 * VS).toFixed(4),
    hz: +(9 * VS).toFixed(4),
  });
  const belvedereDoor2F = Object.freeze({
    x: lx(b - 1),
    z: lz(95),
    hx: +(3 * VS).toFixed(4),
    hz: +(8 * VS).toFixed(4),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(31.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(64.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(156.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(30.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(100.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(31.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(102.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(172.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(30.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(100.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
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
        doors: Object.freeze([mainDoorRect, eastDeckDoor1F]),
        windows: winRects1F,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperY,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([belvedereDoor2F]),
        windows: winRects2F,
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

  return {
    shellSpec,
    foundationMeta,
    lx,
    ly,
    lz,
    floor,
    upperY,
    stairs: { x: sx, z: sz, width: STAIR_WIDTH, treads: TREADS, rise: STAIR_RISE, run: STAIR_RUN },
  };
}

function _buildRoomKitBase(id = spec.id, ctx = {}) {
  const g = grid(252, 192, 192, VS);
  const m = makeCoastalMaterials();
  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const floor = GRADE + TREADS * STAIR_RISE - 1; // 67
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];

  /* ==========================================================================
   * 1. Deepened Coastal Plinth (-0.875m), Hollow Foundation Vault & Floor Slabs
   * ======================================================================== */
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth);
  clearBox(g, a + 8, 3, c + 8, b - 8, GRADE - 3, d - 8);

  // South harbor cobble threshold & asymmetric forecourt plinths (zero twins!)
  fillBox(g, mid - 26, 0, d, mid + 32, GRADE - 1, d + 15, m.cobble);
  fillBox(g, 56, 0, d + 1, 75, GRADE - 1, d + 9, m.plinth);

  // Walkable 1F & 2F interior floors
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, 'timber');
  fillBox(g, mid - 20, GRADE - 1, d - 16, mid + 20, GRADE - 1, d - 5, m.cobble);
  fillBox(g, b - 18, GRADE - 1, 82, b - 5, GRADE - 1, 110, m.cobble);
  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2, 'timber');

  /* ==========================================================================
   * 2. 5-Cell Coastal Masonry Wainscot & Limewashed Half-Timber Envelope Walls
   * ======================================================================== */
  const buildEnvelopeWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.wainscot);
    fillBox(g, x0, GRADE + 15, z0, x1, PLATE, z1, m.wall, 'plaster');
  };
  buildEnvelopeWall(a, c, b, c + 4);
  buildEnvelopeWall(a, d - 4, b, d);
  buildEnvelopeWall(a, c, a + 4, d);
  buildEnvelopeWall(b - 4, c, b, d);

  // Projecting 2-cell cut-stone water-table drip course around all 4 facades (y = GRADE+13..GRADE+15)
  fillBox(g, a - 2, GRADE + 13, c - 2, b + 2, GRADE + 15, c - 1, m.quoin);
  fillBox(g, a - 2, GRADE + 13, d + 1, b + 2, GRADE + 15, d + 2, m.quoin);
  fillBox(g, a - 2, GRADE + 13, c - 2, a - 1, GRADE + 15, d + 2, m.quoin);
  fillBox(g, b + 1, GRADE + 13, c - 2, b + 2, GRADE + 15, d + 2, m.quoin);

  // Projecting 2..3-cell 2F structural ship-timber jetty belt & stone stringcourse (y = floor-3..floor+2)
  fillBox(g, a - 2, floor - 3, c - 2, b + 2, floor - 2, c - 1, m.corbel);
  fillBox(g, a - 3, floor - 1, c - 3, b + 3, floor + 2, c - 1, m.shipTimber, 'timber');
  fillBox(g, a - 2, floor - 3, d + 1, b + 2, floor - 2, d + 2, m.corbel);
  fillBox(g, a - 3, floor - 1, d + 1, b + 3, floor + 2, d + 3, m.shipTimber, 'timber');
  fillBox(g, a - 2, floor - 3, c - 2, a - 1, floor - 2, d + 2, m.corbel);
  fillBox(g, a - 3, floor - 1, c - 3, a - 1, floor + 2, d + 3, m.shipTimber, 'timber');
  fillBox(g, b + 1, floor - 3, c - 2, b + 2, floor - 2, d + 2, m.corbel);
  fillBox(g, b + 1, floor - 1, c - 3, b + 3, floor + 2, d + 3, m.shipTimber, 'timber');

  // Battered coastal granite corner buttresses (4 corners, projecting 3..4 cells at 1F, 2 cells at 2F)
  for (const [cx0, cz0, sx, sz] of [
    [a, c, -1, -1],
    [b, c, 1, -1],
    [a, d, -1, 1],
    [b, d, 1, 1],
  ]) {
    fillBox(g, cx0 + sx * 4, 0, cz0 + sz * 4, cx0 + sx * -3, GRADE + 22, cz0 + sz * -3, m.plinth);
    fillBox(g, cx0 + sx * 3, GRADE + 23, cz0 + sz * 3, cx0 + sx * -3, floor - 2, cz0 + sz * -3, m.quoin);
    fillBox(g, cx0 + sx * 2, floor + 3, cz0 + sz * 2, cx0 + sx * -2, PLATE - 2, cz0 + sz * -2, m.quoin);
  }

  /* ==========================================================================
   * 3. Walkable Straight-Flight Staircase & Interior Ship-Timber Hall Framing
   * ======================================================================== */
  const sx = a + 8; // 20..37
  const sz = d - 16; // 148
  const stairEndZ = sz - TREADS * STAIR_RUN; // 76
  clearBox(g, sx, floor - 3, stairEndZ + 1, sx + STAIR_WIDTH - 1, floor + 2, sz + 1);
  fillBox(g, sx, GRADE, stairEndZ, sx + STAIR_WIDTH - 1, floor - 1, stairEndZ + 2, m.shipTimber, 'timber');

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz = sz - i * STAIR_RUN;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - STAIR_RISE - 2);
    fillBox(g, sx, botY, tz - STAIR_RUN, sx + STAIR_WIDTH - 1, ty, tz, m.plank, 'timber');
    fillBox(g, sx, botY, tz - STAIR_RUN, sx + 1, ty + 2, tz, m.shipTimber, 'timber');
    fillBox(g, sx + STAIR_WIDTH - 2, botY, tz - STAIR_RUN, sx + STAIR_WIDTH - 1, ty + 2, tz, m.shipTimber, 'timber');
  }
  fillBox(g, sx + STAIR_WIDTH, floor + 1, stairEndZ, sx + STAIR_WIDTH, floor + 13, sz + 2, m.shipTimber, 'timber');

  // Interior heavy ship-timber columns & ceiling summer beams (clear of doors, stairs & reserved zones)
  for (const px of [78, 132]) {
    fillBox(g, px - 1, floor - 4, c + 5, px + 1, floor - 2, d - 5, m.shipTimber, 'timber');
    for (const pz of [58, 122]) {
      fillBox(g, px - 1, GRADE, pz - 1, px + 1, GRADE + 3, pz + 1, m.quoin);
      fillBox(g, px - 1, GRADE + 4, pz - 1, px + 1, floor - 5, pz + 1, m.shipTimber, 'timber');
      stampRakingStrut(g, [px, floor - 12, pz], [px, floor - 4, pz - 7], 1, 0, m, false);
      stampRakingStrut(g, [px, floor - 12, pz], [px, floor - 4, pz + 7], 1, 0, m, false);
    }
  }
  stampHarborLantern(g, 78, GRADE + 28, 59, 0, 1, m);
  stampHarborLantern(g, 132, GRADE + 28, 121, 0, -1, m);

  /* ==========================================================================
   * 4. Clipped-Hip Maritime Slate Roof, Under-Eave Gutters & Harbor Dormers
   * ======================================================================== */
  sculptCoastalRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: PLATE,
    rise: ROOF_RISE,
    kick: 3,
    over: ROOF_OVER,
    m,
  });

  // Two South Harbor lookout dormers (2 panes)
  stampHarborDormerZ(g, 54, PLATE, d, 1, m, rawPanes);
  stampHarborDormerZ(g, 150, PLATE, d, 1, m, rawPanes);

  /* ==========================================================================
   * 5. FRONT FACADE (South Harbor Street, z = d = 164):
   *    Stepped Piers, Arched Portal, Cantilever Canopy, Raking Wind-Braces & Sign
   * ======================================================================== */
  const frontWall = ((s) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => s(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'front', d));
  for (const px of [48, 80, 124, 156]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: GRADE + 34, half: 2, stone: 0x7e8891, trim: 0x9ca5ad });
    fillBox(g, px - 2, GRADE + 35, d + 1, px + 2, floor - 4, d + 3, m.quoin);
    fillBox(g, px - 2, floor + 3, d + 1, px + 2, PLATE - 3, d + 3, m.shipTimber, 'timber');
    stampIronTieAnchorZ(g, px, floor, d + 4, m);
    fillBox(g, px - 2, PLATE - 15, d + 1, px + 2, PLATE - 13, d + 3, m.corbel);
    stampRakingStrut(g, [px, PLATE - 13, d + 2], [px, PLATE - 2, d + 6], 1, 0, m, true);
  }
  for (const cx of [a + 4, b - 4]) {
    fillBox(g, cx - 1, PLATE - 15, d + 1, cx + 1, PLATE - 13, d + 3, m.corbel);
    stampRakingStrut(g, [cx, PLATE - 13, d + 2], [cx, PLATE - 2, d + 6], 1, 0, m, true);
  }

  // 1F & 2F South Harbor through-wall windows (4 on 1F + 5 on 2F = 9 panes)
  for (const wx of [31, 64, 172]) {
    carveCoastalWindowZ(g, wx, GRADE + 16, d, 1, 7, 17, m, rawPanes);
  }
  carveCoastalWindowZ(g, 140, GRADE + 16, d, 1, 6, 17, m, rawPanes, { shutters: false });
  for (const wx of [31, 64, 102, 140, 172]) {
    carveCoastalWindowZ(g, wx, floor + 11, d, 1, wx === 102 ? 8 : 7, 16, m, rawPanes);
  }

  // West-bay 1F shared timber awning header bar & forged-iron stay brackets (anchors clothPart #4)
  fillBox(g, 21, GRADE + 38, d + 1, 75, GRADE + 40, d + 3, m.shipTimber, 'timber');
  for (const bx of [23, 48, 73]) {
    strand(g, [[bx, GRADE + 31, d + 1], [bx, GRADE + 35, d + 8]], m.iron, 0, MAT_METAL);
  }

  // Main Harbor Portal (x = mid±15 = 87..117, y = GRADE..GRADE+44 completely unobstructed!)
  archRing(frontWall, { center: mid, spring: GRADE + 39, radius: 16, thickness: 4, depth: 4, stone: 0x848e96, joint: 0x5c656e, key: 0xa8b0b8 });
  clearBox(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 5);
  for (const s of [-1, 1]) {
    const jx = mid + s * (doorHalf + 3);
    fillBox(g, jx - 2, GRADE, d - 4, jx + 2, doorTopY + 3, d + 4, m.quoin);
    fillBox(g, jx - 2, GRADE + 33, d + 3, jx + 2, GRADE + 36, d + 6, m.corbel);
    stampRakingStrut(g, [jx, GRADE + 36, d + 4], [jx, doorTopY + 3, d + 13], 1, 1, m, true);
  }
  for (let dz = 1; dz <= 14; dz += 1) {
    const hy = doorTopY + 8 - Math.floor(dz * 0.36);
    fillBox(g, mid - 24, hy, d + dz, mid + 24, hy + 1, d + dz, m.roofAlt, 'tile');
  }
  fillBox(g, mid - 23, doorTopY + 3, d + 1, mid + 23, doorTopY + 4, d + 13, m.shipTimber, 'timber');

  // Asymmetric South Forecourt Props:
  fillBox(g, 58, GRADE, d + 3, 61, GRADE + 7, d + 7, m.quoin);
  fillBox(g, 70, GRADE, d + 3, 73, GRADE + 7, d + 7, m.quoin);
  fillBox(g, 57, GRADE + 7, d + 2, 74, GRADE + 8, d + 8, m.plank, 'timber');
  stampHarborLantern(g, mid - doorHalf - 5, GRADE + 25, d + 3, 0, 1, m);

  fillBox(g, 128, GRADE, d + 5, 132, GRADE + 6, d + 9, m.quoin);
  fillBox(g, 129, GRADE + 7, d + 6, 131, GRADE + 48, d + 8, m.shipTimber, 'timber');
  stampRakingStrut(g, [130, GRADE + 34, d + 6], [130, GRADE + 44, d + 1], 1, 0, m, false);
  fillBox(g, 129, GRADE + 45, d + 6, 131, GRADE + 47, d + 19, m.iron, MAT_METAL);
  strand(g, [[130, GRADE + 51, d + 8], [130, GRADE + 46, d + 18]], m.iron, 0, MAT_METAL);
  fillBox(g, 130, GRADE + 32, d + 9, 130, GRADE + 43, d + 18, m.plank, 'timber');
  fillBox(g, 129, GRADE + 36, d + 12, 131, GRADE + 39, d + 15, m.brass, MAT_METAL);

  // SE Corner Forged-Iron Banner Outrigger Arm (anchors clothPart #5)
  fillBox(g, 182, floor + 27, d + 1, 184, floor + 28, d + 11, m.iron, MAT_METAL);
  strand(g, [[183, floor + 33, d + 1], [183, floor + 28, d + 10]], m.iron, 0, MAT_METAL);

  /* ==========================================================================
   * 6. REAR FACADE (North Back-Street, z = c = 16):
   *    Service Stack Door, Hoist Cathead, External Chimney, Downspout, Rain Barrel & Stone Gutter
   * ======================================================================== */
  const rearWall = ((s) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => s(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'rear', c));

  fillBox(g, 5, 0, 9, 202, GRADE - 1, c - 1, m.plinth);
  fillBox(g, 5, GRADE, 9, 202, GRADE + 1, 10, m.quoin);
  clearBox(g, 7, GRADE - 2, 11, 201, GRADE + 1, 13);
  fillBox(g, 7, GRADE - 3, 11, 201, GRADE - 3, 13, m.wetStone);
  for (let gx = 24; gx <= 188; gx += 32) {
    fillBox(g, gx, GRADE - 1, 11, gx + 1, GRADE - 1, 13, m.iron, MAT_METAL);
  }
  // NE Seaward Stone Drainage Outfall & Splash Sluice (x = 193..203, z = 9..16)
  fillBox(g, b + 1, 0, 9, 203, GRADE - 3, 16, m.plinth);
  fillBox(g, b + 1, GRADE - 2, 9, 203, GRADE + 2, 10, m.quoin);
  fillBox(g, b + 1, GRADE - 2, 14, 203, GRADE + 2, 15, m.quoin);
  fillBox(g, 198, GRADE - 4, 11, 204, GRADE - 3, 13, m.wetStone);

  for (const px of [46, 82, 116, 138, 170]) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: GRADE + 34, half: 2, stone: 0x7c868f, trim: 0x9aa3ab });
    fillBox(g, px - 2, GRADE + 35, c - 3, px + 2, floor - 4, c - 1, m.quoin);
    fillBox(g, px - 2, floor + 3, c - 3, px + 2, PLATE - 4, c - 1, m.shipTimber, 'timber');
    stampIronTieAnchorZ(g, px, floor, c - 4, m);
    fillBox(g, px - 2, PLATE - 15, c - 3, px + 2, PLATE - 13, c - 1, m.corbel);
    stampRakingStrut(g, [px, PLATE - 13, c - 2], [px, PLATE - 3, c - 6], 1, 0, m, true);
  }
  fillBox(g, a - 4, PLATE - 3, c - 5, b + 4, PLATE - 2, c - 4, m.copper, MAT_METAL);

  // Rear Back-Street Provision & Empty-Keg Service Stack Door (x = 52..76) + Stone Culvert Step & Bollards
  fillBox(g, 49, 0, 7, 79, GRADE - 3, 15, m.plinth);
  fillBox(g, 50, GRADE, 8, 78, GRADE + 2, 15, m.cobble);
  for (const bx of [47, 81]) {
    fillBox(g, bx - 1, 0, 7, bx + 1, GRADE + 9, 9, m.quoin);
    fillBox(g, bx - 1, GRADE + 8, 7, bx + 1, GRADE + 10, 9, m.iron, MAT_METAL);
  }
  stampStoneArchZ(g, 64, GRADE + 31, 11, 3, c - 1, -1, m);
  clearBox(g, 55, GRADE + 3, c - 1, 73, GRADE + 32, c + 2);
  fillBox(g, 55, GRADE + 3, c + 3, 73, GRADE + 34, c + 4, m.cargoDoor, 'timber');
  fillBox(g, 64, GRADE + 3, c + 2, 64, GRADE + 34, c + 3, m.shipTimber, 'timber');
  for (const hy of [GRADE + 9, GRADE + 20, GRADE + 29]) {
    fillBox(g, 56, hy, c + 2, 72, hy + 1, c + 2, m.iron, MAT_METAL);
  }
  stampHarborLantern(g, 50, GRADE + 26, c - 2, 0, -1, m);

  // 2F Rear Provision Hoist Cathead Beam & Pulley over x = 64 (1 pane)
  carveCoastalWindowZ(g, 64, floor + 10, c, -1, 6, 15, m, rawPanes);
  fillBox(g, 62, PLATE - 10, c - 9, 66, PLATE - 8, c, m.shipTimber, 'timber');
  stampRakingStrut(g, [64, PLATE - 18, c - 1], [64, PLATE - 10, c - 7], 1, 0, m, true);
  fillBox(g, 63, PLATE - 15, c - 8, 65, PLATE - 11, c - 7, m.iron, MAT_METAL);

  // Forged-Iron Downspout & Coopered Oak Rainwater Collection Barrel (x = 118..128, z = 6..15)
  fillBox(g, 118, 0, 6, 128, GRADE + 2, 14, m.quoin);
  for (let y = GRADE + 3; y <= GRADE + 17; y += 1) {
    for (let z = 6; z <= 14; z += 1) {
      for (let x = 119; x <= 127; x += 1) {
        const r = Math.hypot(x - 123, z - 10);
        if (r <= 4.3 && (y <= GRADE + 4 || r >= 2.8)) {
          const isHoop = y === GRADE + 6 || y === GRADE + 14;
          g.set(x, y, z, isHoop ? m.iron(x, y, z) : m.plank(x, y, z), isHoop ? MAT_METAL : 'timber');
        }
      }
    }
  }
  fillBox(g, 122, GRADE + 17, c - 4, 124, PLATE - 3, c - 3, m.iron, MAT_METAL);
  for (const cy of [GRADE + 30, GRADE + 58, GRADE + 86]) {
    fillBox(g, 121, cy, c - 5, 125, cy + 1, c - 1, m.iron, MAT_METAL);
  }
  fillBox(g, 122, GRADE + 6, 12, 124, GRADE + 7, 14, m.brass, MAT_METAL);

  // Stepped External & Internal Coastal Masonry Hearth & Chimney Stack (x = 142..166)
  fillBox(g, 142, 0, 10, 166, GRADE - 3, c + 10, m.plinth);
  clearBox(g, 141, GRADE - 2, 11, 167, GRADE - 1, 12);
  fillBox(g, 142, GRADE, 10, 166, floor - 3, c + 9, m.brick);
  fillBox(g, 142, GRADE, 10, 144, floor - 3, 12, m.quoin);
  fillBox(g, 164, GRADE, 10, 166, floor - 3, 12, m.quoin);
  fillBox(g, 143, floor - 2, 10, 165, floor, c + 8, m.corbel);
  fillBox(g, 145, floor + 1, 12, 163, PLATE + 26, c + 8, m.brick);
  fillBox(g, 143, PLATE + 25, 10, 165, PLATE + 28, c + 10, m.corbel);
  for (const px of [149, 159]) {
    fillBox(g, px - 2, PLATE + 29, 14, px + 2, PLATE + 35, 18, m.roofAlt, 'tile');
  }
  clearBox(g, 147, GRADE + 2, c + 4, 161, GRADE + 16, c + 10);
  fillBox(g, 144, GRADE, c + 5, 164, GRADE, c + 14, m.cobble);
  fillBox(g, 148, GRADE + 2, c + 5, 160, GRADE + 4, c + 8, 0xff6826, MAT_LAMP);
  fillBox(g, 144, GRADE + 17, c + 4, 164, GRADE + 19, c + 11, m.shipTimber, 'timber');

  // Rear 1F & 2F windows + cellar louver vent niche (5 panes on Bays 1, 3, 5)
  for (const wx of [30, 100]) {
    carveCoastalWindowZ(g, wx, GRADE + 16, c, -1, 7, 16, m, rawPanes);
    carveCoastalWindowZ(g, wx, floor + 11, c, -1, 7, 15, m, rawPanes);
  }
  stampLouveredVentNicheZ(g, 180, GRADE + 17, c, -1, 5, 14, m);
  carveCoastalWindowZ(g, 180, floor + 11, c, -1, 5, 15, m, rawPanes);

  /* ==========================================================================
   * 7. LEFT FACADE (West Service Alley, x = a = 12):
   *    Ale-Cask Delivery Stack Portal, Unloading Platform, Skid Ramp & Open Stone Gutter
   * ======================================================================== */
  const leftWall = ((s) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => s(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'left', a));

  fillBox(g, 5, 0, 9, a - 1, GRADE - 1, 160, m.plinth);
  fillBox(g, 5, GRADE, 9, 6, GRADE + 1, 160, m.quoin);
  clearBox(g, 7, GRADE - 2, 11, 9, GRADE + 1, 158);
  fillBox(g, 7, GRADE - 3, 11, 9, GRADE - 3, 158, m.wetStone);

  for (const pz of [39, 71, 103, 134]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: GRADE + 34, half: 2, stone: 0x7c868f, trim: 0x9aa3ab });
    fillBox(g, a - 3, GRADE + 35, pz - 2, a - 1, floor - 4, pz + 2, m.quoin);
    fillBox(g, a - 3, floor + 3, pz - 2, a - 1, PLATE - 4, pz + 2, m.shipTimber, 'timber');
    stampIronTieAnchorX(g, a - 4, floor, pz, m);
    fillBox(g, a - 3, PLATE - 15, pz - 2, a - 1, PLATE - 13, pz + 2, m.corbel);
    stampRakingStrut(g, [a - 2, PLATE - 13, pz], [a - 6, PLATE - 3, pz], 0, 1, m, true);
  }
  fillBox(g, a - 5, PLATE - 3, c - 4, a - 4, PLATE - 2, d + 4, m.copper, MAT_METAL);
  fillBox(g, a - 4, GRADE + 4, 129, a - 3, PLATE - 3, 130, m.iron, MAT_METAL);
  for (const cy of [GRADE + 26, GRADE + 56, GRADE + 86]) {
    fillBox(g, a - 5, cy, 128, a - 1, cy + 1, 131, m.iron, MAT_METAL);
  }
  fillBox(g, 8, GRADE + 2, 129, a - 3, GRADE + 4, 130, m.iron, MAT_METAL);

  // Elevated Cut-Stone Ale-Cask Delivery Platform (x = 3..11, z = 42..68, y = 0..GRADE+5)
  fillBox(g, 3, 0, 42, a - 1, GRADE + 5, 68, m.quoin);
  fillBox(g, 3, GRADE + 5, 42, a - 1, GRADE + 5, 68, m.cobble);
  clearBox(g, 7, GRADE - 2, 42, 9, GRADE + 1, 68);

  // Sloped Oak-and-Iron Barrel Skid Ramp (z = 69..85, descending GRADE+5 down to GRADE)
  for (let z = 69; z <= 85; z += 1) {
    const t = (z - 69) / 16;
    const ry = GRADE + Math.round(5 * (1 - t));
    fillBox(g, 4, 0, z, a - 1, GRADE - 3, z, m.plinth);
    fillBox(g, 4, GRADE, z, 6, ry, z, m.plank, 'timber');
    fillBox(g, 10, GRADE, z, a - 1, ry, z, m.plank, 'timber');
    if (ry >= GRADE + 2) {
      fillBox(g, 7, GRADE + 2, z, 9, ry, z, m.plank, 'timber');
    }
    g.set(5, ry + 1, z, m.iron(5, ry + 1, z), MAT_METAL);
    g.set(10, ry + 1, z, m.iron(10, ry + 1, z), MAT_METAL);
  }
  for (const bz of [38, 88]) {
    fillBox(g, 3, 0, bz - 1, 5, GRADE + 10, bz + 1, m.quoin);
    fillBox(g, 3, GRADE + 9, bz - 1, 5, GRADE + 11, bz + 1, m.iron, MAT_METAL);
  }

  // West Double-Leaf Iron-Strapped Ale-Cask Stack Portal (z = 45..65) + Transom Fanlight Window (1 pane)
  stampStoneArchX(g, a - 1, GRADE + 36, 55, 11, 3, -1, m);
  clearBox(g, a - 1, GRADE + 6, 46, a + 2, GRADE + 36, 64);
  fillBox(g, a + 3, GRADE + 6, 46, a + 4, GRADE + 36, 64, m.cargoDoor, 'timber');
  fillBox(g, a + 2, GRADE + 6, 55, a + 3, GRADE + 36, 55, m.shipTimber, 'timber');
  for (const hy of [GRADE + 11, GRADE + 21, GRADE + 31]) {
    fillBox(g, a + 2, hy, 47, a + 2, hy + 1, 63, m.iron, MAT_METAL);
  }
  clearBox(g, a - 1, GRADE + 38, 49, a + 5, GRADE + 44, 61);
  fillBox(g, a + 2, GRADE + 38, 55, a + 2, GRADE + 44, 55, m.shipTimber, 'timber');
  rawPanes.push({
    gx: a + 2.6,
    gy: GRADE + 41,
    gz: 55.5,
    rot: [0, 1.570796, 0],
    size: [+(12 * VS).toFixed(3), +(6 * VS).toFixed(3)],
    tint: 0xd4edf7,
  });

  // Cantilevered Slate-and-Timber Cask-Hoist Hood over West Delivery Dock
  for (let dx = 1; dx <= 9; dx += 1) {
    const hy = GRADE + 52 - Math.floor(dx * 0.45);
    fillBox(g, a - dx, hy, 42, a - dx, hy + 1, 68, m.roofAlt, 'tile');
  }
  stampRakingStrut(g, [a - 1, GRADE + 38, 43], [a - 8, GRADE + 48, 43], 0, 1, m, true);
  stampRakingStrut(g, [a - 1, GRADE + 38, 67], [a - 8, GRADE + 48, 67], 0, 1, m, true);
  stampHarborLantern(g, a - 1, GRADE + 30, 42, -1, 0, m);

  // West 1F & 2F windows + dry-store louver niches (2 on 1F + 3 on 2F = 5 panes, clear of stairs x=20..37)
  for (const wz of [27, 115]) {
    carveCoastalWindowX(g, a, GRADE + 18, wz, -1, 6, 15, m, rawPanes, { shutters: wz !== 115 });
  }
  for (const wz of [87, 148]) {
    stampLouveredVentNicheX(g, a, GRADE + 18, wz, -1, 5, 14, m);
  }
  for (const wz of [27, 87, 148]) {
    carveCoastalWindowX(g, a, floor + 11, wz, -1, 6, 15, m, rawPanes);
  }
  for (const wz of [55, 115]) {
    stampLouveredVentNicheX(g, a, floor + 11, wz, -1, 5, 14, m);
  }

  /* ==========================================================================
   * 8. RIGHT FACADE (East Seaward Facade, x = b = 192 .. 244):
   *    Two-Tier Ocean-View Stepped Terraces (1F Breakwater Deck + 2F Belvedere Setback)
   *    & Gale-Force Ship-Timber Raking Wind-Struts
   * ======================================================================== */
  const rightWall = ((s) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => s(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'right', b));

  stampLouveredVentNicheX(g, b, GRADE + 17, 27, 1, 5, 14, m);
  carveCoastalWindowX(g, b, floor + 11, 27, 1, 5, 15, m, rawPanes, { shutters: false });
  for (const pz of [38, 152]) {
    fillBox(g, b + 1, floor + 3, pz - 2, b + 3, PLATE - 3, pz + 2, m.shipTimber, 'timber');
    fillBox(g, b + 1, PLATE - 15, pz - 2, b + 3, PLATE - 13, pz + 2, m.corbel);
    stampRakingStrut(g, [b + 2, PLATE - 13, pz], [b + 6, PLATE - 3, pz], 0, 1, m, true);
  }

  // --- Tier 1: 1F Breakwater Stone-Pier Seaside Timber Deck (x = b+1..242, z = 38..152) ---
  fillBox(g, b + 1, 0, 38, 242, GRADE - 1, 152, m.plinth);
  clearBox(g, b + 6, 3, 44, 234, GRADE - 3, 146);
  for (const [za, zb] of [
    [46, 72],
    [82, 108],
    [118, 144],
  ]) {
    clearBox(g, 239, 3, za, 243, GRADE - 4, zb);
  }
  for (const pz of [41, 77, 113, 149]) {
    fillBox(g, 242, 4, pz - 2, 244, GRADE + 2, pz + 2, m.quoin);
    fillBox(g, 244, 7, pz - 1, 244, 9, pz + 1, m.iron, MAT_METAL);
  }
  fillBox(g, b + 1, GRADE, 38, 242, GRADE + 2, 152, m.deckPlank, 'timber');

  // 1F Slatted Breakwater Sea-Balustrade
  fillBox(g, b + 1, GRADE + 12, 38, 242, GRADE + 13, 40, m.shipTimber, 'timber');
  fillBox(g, b + 1, GRADE + 12, 150, 242, GRADE + 13, 152, m.shipTimber, 'timber');
  fillBox(g, 240, GRADE + 12, 38, 242, GRADE + 13, 152, m.shipTimber, 'timber');
  fillBox(g, 240, GRADE + 3, 38, 242, GRADE + 5, 152, m.wainscot);
  for (let bz = 46; bz <= 144; bz += 10) {
    fillBox(g, 240, GRADE + 6, bz, 241, GRADE + 11, bz + 2, m.shipTimber, 'timber');
  }
  for (let bx = b + 7; bx <= 234; bx += 11) {
    fillBox(g, bx, GRADE + 3, 38, bx + 2, GRADE + 11, 39, m.shipTimber, 'timber');
    fillBox(g, bx, GRADE + 3, 151, bx + 2, GRADE + 11, 152, m.shipTimber, 'timber');
  }

  // 4 Stout Ship-Timber Pergola Posts + Dual-Axis Raking Gale Struts & Rafters
  const pergOuterY = GRADE + 41; // 55
  const pergInnerY = GRADE + 46; // 60
  fillBox(g, 239, pergOuterY, 38, 241, pergOuterY + 2, 152, m.shipTimber, 'timber');
  fillBox(g, b + 1, pergInnerY, 38, b + 3, pergInnerY + 2, 152, m.shipTimber, 'timber');
  for (const pz of [40, 77, 113, 150]) {
    fillBox(g, 238, GRADE + 3, pz - 2, 242, GRADE + 8, pz + 2, m.quoin);
    fillBox(g, 239, GRADE + 9, pz - 1, 241, pergOuterY + 2, pz + 1, m.shipTimber, 'timber');
    if (pz > 42) stampRakingStrut(g, [240, pergOuterY - 10, pz], [240, pergOuterY, pz - 9], 1, 0, m, true);
    if (pz < 148) stampRakingStrut(g, [240, pergOuterY - 10, pz], [240, pergOuterY, pz + 9], 1, 0, m, true);
    stampRakingStrut(g, [239, pergOuterY - 10, pz], [228, pergOuterY + 1, pz], 0, 1, m, true);
    stampRakingStrut(g, [b + 2, pergInnerY, pz], [240, pergOuterY, pz], 0, 1, m, false);
  }
  stampHarborLantern(g, 239, GRADE + 28, 77, -1, 0, m);
  stampHarborLantern(g, 239, GRADE + 28, 113, -1, 0, m);

  // 1F Arched Seaside Terrace Portal (z = 87..105) & Flanking 1F Ocean-View Picture Windows (2 panes)
  archRing(rightWall, { center: 96, spring: GRADE + 31, radius: 10, thickness: 3, depth: 3, stone: 0x848e96, joint: 0x5c656e, key: 0xa8b0b8 });
  clearBox(g, b - 5, GRADE + 3, 87, b + 3, GRADE + 34, 105);
  fillBox(g, b - 5, GRADE, 86, b + 2, GRADE + 2, 106, m.cobble);
  carveCoastalWindowX(g, b, GRADE + 16, 58, 1, 8, 16, m, rawPanes);
  carveCoastalWindowX(g, b, GRADE + 16, 132, 1, 8, 16, m, rawPanes);

  // --- Tier 2: 2F Cantilevered Ocean-View Belvedere Setback Terrace (x = b+1..216, z = 48..142) ---
  for (const bz of [50, 79, 111, 140]) {
    fillBox(g, b + 1, floor - 20, bz - 2, b + 5, floor - 16, bz + 2, m.corbel);
    fillBox(g, b + 1, floor - 3, bz - 1, 217, floor - 1, bz + 1, m.shipTimber, 'timber');
    stampRakingStrut(g, [b + 3, floor - 17, bz], [214, floor - 2, bz], 0, 1, m, true);
  }
  fillBox(g, b + 1, floor, 48, 216, floor + 1, 142, m.deckPlank, 'timber');

  // Sea-Wind Wave-Guard Dwarf Parapet & Pegged Oak Balustrade (y = floor+2..floor+15) with scupper drain slots
  fillBox(g, 214, floor + 2, 48, 216, floor + 8, 142, m.wainscot);
  for (const sz of [64, 95, 126]) {
    clearBox(g, 213, floor + 2, sz - 4, 217, floor + 3, sz + 4);
  }
  fillBox(g, 214, floor + 13, 48, 216, floor + 15, 142, m.shipTimber, 'timber');
  fillBox(g, b + 1, floor + 2, 48, 216, floor + 8, 50, m.wainscot);
  fillBox(g, b + 1, floor + 13, 48, 216, floor + 15, 50, m.shipTimber, 'timber');
  fillBox(g, b + 1, floor + 2, 140, 216, floor + 8, 142, m.wainscot);
  fillBox(g, b + 1, floor + 13, 140, 216, floor + 15, 142, m.shipTimber, 'timber');
  for (let bz = 58; bz <= 132; bz += 10) {
    fillBox(g, 214, floor + 9, bz, 215, floor + 12, bz + 2, m.shipTimber, 'timber');
  }
  for (const pz of [50, 79, 111, 140]) {
    fillBox(g, 213, floor + 2, pz - 2, 217, floor + 17, pz + 2, m.quoin);
  }

  // 2F East Wall: Stepped Timber Pilasters, Eave Raking Wind-Braces, Arched Ocean-View Portal & 2F Windows (2 panes)
  for (const pz of [50, 79, 111, 140]) {
    fillBox(g, b + 1, floor + 2, pz - 2, b + 3, PLATE - 3, pz + 2, m.shipTimber, 'timber');
    fillBox(g, b + 1, PLATE - 15, pz - 2, b + 3, PLATE - 13, pz + 2, m.corbel);
    stampRakingStrut(g, [b + 2, PLATE - 13, pz], [b + 6, PLATE - 3, pz], 0, 1, m, true);
  }
  stampStoneArchX(g, b + 1, floor + 28, 95, 8, 3, 1, m);
  clearBox(g, b - 5, floor + 2, 88, b + 3, floor + 33, 102);
  stampHarborLantern(g, b + 2, floor + 24, 83, 1, 0, m);

  carveCoastalWindowX(g, b, floor + 12, 64, 1, 7, 15, m, rawPanes, { shutters: false });
  carveCoastalWindowX(g, b, floor + 12, 126, 1, 7, 15, m, rawPanes, { shutters: false });

  // Tall SE Harbour Signal & Wind-Pennant Mast rising from SE Breakwater Pier (x = 240, z = 150)
  fillBox(g, 239, pergOuterY + 3, 149, 241, GRADE + 88, 151, m.shipTimber, 'timber');
  fillBox(g, 239, GRADE + 88, 149, 241, GRADE + 91, 151, m.brass, MAT_METAL);
  fillBox(g, 239, GRADE + 76, 144, 241, GRADE + 77, 156, m.shipTimber, 'timber');
  strand(g, [[240, GRADE + 74, 149], [240, pergOuterY + 3, 136]], m.iron, 0, MAT_METAL);
  strand(g, [[240, GRADE + 74, 150], [224, pergOuterY + 2, 150]], m.iron, 0, MAT_METAL);

  /* ==========================================================================
   * 9. Final Pass: Enforce Unobstructed Main Portal, Stair Headroom & Prune
   * ======================================================================== */
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble);
  clearBox(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz = sz - i * STAIR_RUN;
    clearBox(g, sx + 2, ty + 1, tz - STAIR_RUN, sx + STAIR_WIDTH - 3, ty + 33, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const { shellSpec, foundationMeta, lx, ly, lz, upperY, stairs } = buildShellSpecAndFoundation(occ);

  /* ==========================================================================
   * 10. Real Through-Wall GlassPanes (28 >= 15) & Wind-Coordinated ClothParts (6 >= 5)
   *     Wind vector: Onshore East-Southeast harbor breeze streaming Westward (-X)
   * ======================================================================== */
  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd4edf7,
      })
    )
  );

  const sailRot = [1.570796, -0.1107, 1.570796];
  const sailCenterX = (b + 3 + 240) * 0.5;
  const sailCenterY = (pergInnerY + 1 + pergOuterY + 1) * 0.5;

  const rawClothParts = [
    { pos: [lx(sailCenterX), ly(sailCenterY), lz(58.5)], rot: sailRot, size: [2.15, 2.83], tint: 0xb53c2e, pin: 'top', amplitude: 0.07 },
    { pos: [lx(sailCenterX), ly(sailCenterY), lz(95.0)], rot: sailRot, size: [2.10, 2.83], tint: 0x2a5c78, pin: 'top', amplitude: 0.07 },
    { pos: [lx(sailCenterX), ly(sailCenterY), lz(131.5)], rot: sailRot, size: [2.15, 2.83], tint: 0xb53c2e, pin: 'top', amplitude: 0.07 },
    { pos: [lx(48.0), ly(GRADE + 36.2), lz(d + 5.8)], rot: [-0.82, 0, 0], size: [3.30, 0.52], tint: 0xb53c2e, pin: 'top', amplitude: 0.05 },
    { pos: [lx(183.0) - 0.08, ly(floor + 27.0) - 0.88, lz(d + 7.5)], rot: [0, 1.570796, -0.09], size: [0.52, 1.76], tint: 0x2a5c78, pin: 'top', amplitude: 0.08 },
    { pos: [lx(239.2) - 0.62, ly(GRADE + 83.5), lz(150.0)], rot: [0, 3.141593, 0], size: [1.24, 0.34], tint: 0xd8a848, pin: 'left', amplitude: 0.11 },
  ];

  const clothParts = Object.freeze(
    rawClothParts.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze(cp.pos),
        rotation: Object.freeze(cp.rot),
        size: Object.freeze(cp.size),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: +(idx * 0.73).toFixed(2),
      })
    )
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperY],
    rooms: ['seaview_harbor_taproom', 'pier_ale_terrace', 'mariner_upper_belvedere_loft'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: 148, z: 68, tag: 'tavern_oak_bar_counter', reservedOnly: true },
      { floor: 0, x: 66, z: 90, tag: 'taproom_dining_tables', reservedOnly: true },
      { floor: 1, x: 136, z: 46, tag: 'sailor_guest_bunks', reservedOnly: true },
    ],
    doorClearanceMeters: { width: spec.doorW, height: spec.doorH },
    doorBaseY: 0,
    storyHeightsMeters: [upperY, +((PLATE - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate: PLATE },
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
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const entryId = 'c9_blp_seaview_tavern_branch';

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_seaview_tavern_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_seaview_tavern_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seaview_tavern_branch_station',
      kind: 'station',
      domain: 'seaview_tavern',
      socket: 'sock_seaview_tavern_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"seaview_tavern_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"seaview_tavern_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"seaview_tavern_hall","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":3.6},{"roomId":"seaview_tavern_hall_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_seaview_tavern_hall_alcove","kind":"doorway","from":"seaview_tavern_hall","to":"seaview_tavern_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"seaview_tavern_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"seaview_tavern_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
