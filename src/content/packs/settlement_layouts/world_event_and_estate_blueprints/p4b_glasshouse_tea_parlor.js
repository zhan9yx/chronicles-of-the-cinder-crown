/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_glasshouse_tea_parlor.js
 * Phase 4 Wave P4A03 - c9_blp_glasshouse_tea_parlor (玻璃花房茶叙馆, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft architectural module at 1/16m lattice (`groundOffsetY === 0`):
 * - Two-story cream-plaster & brick-wainscot main tea parlor with hipped teal-slate roof,
 *   copper tea-steam ridge monitor hood, 3 roof dormers, 2F front & west oriel windows,
 *   front porch with brass teapot signboard, and rear brick tea-roasting kiln chimney.
 * - Continuous, even-aligned 2-flight L-shaped solid oak staircase (`rise=2, run=4`, 14 voxels
 *   wide, 26.6 deg slope) ascending along the West bay to a spacious NW mid-landing and turning
 *   East along the North bay to 2F (`FLOOR2 = 60`), built identically at LOD0 and LOD1 with
 *   >= 44 voxels of clear headroom.
 * - Stepped two-tier wrought-iron & red-brick East conservatory (Tier 1 double-height gallery
 *   with 2F tasting mezzanine setback + Tier 2 lower botanical glasshouse bay), raised ridge
 *   ventilation lanterns, terraced brick camellia nursery benches, and 26 real `glassPanes`.
 * - Southeast forecourt shaded tea terrace pergola with stone balustrade, overhead lattice
 *   rafters, climbing vines, copper eave gutters, downspouts, and 2 coopered rainwater cisterns.
 */

import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_glasshouse_tea_parlor';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 244;
const DIM_Y = 176;
const DIM_Z = 172;

const PLAN_A = 18;
const PLAN_B = 162;
const PLAN_C = 28;
const PLAN_D = 146;
const PLAN_MID = 90;
const GRADE = 12; // 0.75m grounded stone plinth (minY === 0)
const FLOOR2 = 60; // 3.75m (48 voxels = 24 even steps of rise=2)
const PLATE = 112; // 7.00m
const DOOR_HALF = 15;
const DOOR_W = 30 * VS;
const DOOR_H = 44 * VS;

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2 - 2 - GRADE) * VS),
    r3((PLATE - FLOOR2) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tea_parlor_1f',
      name: '一楼茶叙大厅',
      floor: 1,
      floorY: r3(GRADE * VS),
      floorYMeters: r3(GRADE * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, y0: GRADE + 1, y1: FLOOR2 - 3, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'stepped_camellia_conservatory_1f',
      name: '东翼阶梯山茶玻璃花房',
      floor: 1,
      floorY: r3(GRADE * VS),
      floorYMeters: r3(GRADE * VS),
      boundsVoxels: Object.freeze({ x0: 163, x1: 228, y0: GRADE + 1, y1: 52, z0: 44, z1: 106 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_tasting_gallery_2f',
      name: '二楼品茗观景阁与花房挑台',
      floor: 2,
      floorY: r3(FLOOR2 * VS),
      floorYMeters: r3(FLOOR2 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: 178, y0: FLOOR2 + 1, y1: PLATE - 2, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west_l_turn',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 87, y0: GRADE, y1: FLOOR2, z0: 36, z1: 101 }),
      direction: 'north_then_east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_parlor_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(DOOR_W),
      clearHeightMeters: r3(DOOR_H),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - DOOR_HALF, x1: PLAN_MID + DOOR_HALF, y0: GRADE + 1, y1: GRADE + 44, z0: PLAN_D - 6, z1: PLAN_D + 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '玻璃花房茶叙馆',
  nameZh: '玻璃花房茶叙馆',
  nameEn: 'Glasshouse Tea Parlor',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
});

function fillBox(g, x0, y0, z0, x1, y1, z1, col, mat = 1) {
  const xLo = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xHi = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const yLo = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yHi = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const zLo = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zHi = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(xLo, yLo, zLo, xHi, yHi, zHi, col, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xLo = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xHi = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const yLo = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yHi = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const zLo = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zHi = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xLo, yLo, zLo, xHi, yHi, zHi);
}

function fillCylinderY(g, cx, cz, y0, y1, radius, col, mat = 1) {
  const rCeil = Math.ceil(radius);
  const r2 = radius * radius;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (dx * dx + dz * dz <= r2) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), col, mat);
        }
      }
    }
  }
}

function stampBracketLanternZ(g, x, y, zWall, dirZ, m) {
  const zArm = zWall + dirZ * 4;
  fillBox(g, x, y + 4, zWall, x, y + 5, zArm, m.iron, MAT_METAL);
  strand(g, [[x, y + 8, zWall], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd584, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampHangingLantern(g, cx, topY, cz, drop, m) {
  fillBox(g, cx, topY - drop + 3, cz, cx, topY, cz, m.iron, MAT_METAL);
  fillBox(g, cx - 1, topY - drop + 2, cz - 1, cx + 1, topY - drop + 2, cz + 1, m.brass, MAT_METAL);
  fillBox(g, cx - 1, topY - drop, cz - 1, cx + 1, topY - drop + 1, cz + 1, 0xffd788, MAT_LAMP);
  fillBox(g, cx, topY - drop - 1, cz, cx, topY - drop - 1, cz, m.iron, MAT_METAL);
}

function sculptHippedRoof(g, { x0, x1, z0, z1, plate, rise, kick = 4, over = 5, cover, coverAlt, wall }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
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
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        fillBox(g, x, Math.min(plate - 2, low), z, x, Math.max(plate + 1, low), z, wall);
      }
      const col = Math.floor((h - plate) / 6) % 2 === 0 ? cover : coverAlt;
      fillBox(g, x, low, z, x, h, z, col);
    }
  }
}

function carveMullionedWindowZ(g, {
  wx,
  wy,
  zWall,
  dirZ,
  halfW = 7,
  height = 17,
  m,
  panes,
  tint = 0xcff2ea,
  withHood = true,
  withPlanter = false,
  louvered = false,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;

  clearBox(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height, zOut + 1);
  fillBox(g, wx - halfW - 1, wy + height + 1, zWall, wx + halfW + 1, wy + height + 2, zFace, m.timber);
  fillBox(g, wx - halfW - 1, wy + height + 1, zFace2, wx + halfW + 1, wy + height + 2, zFace2, m.trimStone);

  if (louvered) {
    for (let y = wy + 2; y <= wy + height - 2; y += 4) {
      fillBox(g, wx - halfW, y, zMullion, wx + halfW, y, zMullion, m.cedar);
    }
  } else {
    fillBox(g, wx, wy, zMullion, wx, wy + height, zMullion, m.timber);
    const barY = wy + Math.floor(height * 0.54);
    fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.timber);
  }

  fillBox(g, wx - halfW - 3, wy - 2, zMullion, wx + halfW + 3, wy - 1, zFace3, m.trimStone);
  fillBox(g, wx - halfW - 2, wy - 3, zFace, wx + halfW + 2, wy - 3, zFace2, m.quoin);

  if (withPlanter) {
    const zBoxA = zWall + dirZ * 2;
    const zBoxB = zWall + dirZ * 4;
    fillBox(g, wx - halfW - 1, wy - 1, zBoxA, wx + halfW + 1, wy + 1, zBoxB, m.cedar);
    fillBox(g, wx - halfW - 1, wy, zBoxB, wx + halfW + 1, wy, zBoxB, m.iron, MAT_METAL);
    for (let dx = -halfW + 1; dx <= halfW - 1; dx += 4) {
      fillBox(g, wx + dx - 1, wy + 2, zBoxA, wx + dx + 1, wy + 3, zBoxB, dx % 2 === 0 ? m.foliageA : m.foliageB);
      g.set(wx + dx, wy + 4, zWall + dirZ * 3, dx % 8 === 0 ? m.bloomPink : m.bloomCream);
    }
  }

  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, zWall, jx, wy + height, zFace2, m.timber);
    const sx0 = wx + s * (halfW + 2);
    const sx1 = wx + s * (halfW + 5);
    fillBox(g, sx0, wy, zFace, sx1, wy + height - 1, zFace2, m.shutter);
  }

  if (withHood) {
    const hoodY = wy + height + 3;
    fillBox(g, wx - halfW - 4, hoodY, zFace, wx + halfW + 4, hoodY + 1, zWall + dirZ * 4, m.roofAlt);
    fillBox(g, wx - halfW - 3, hoodY + 2, zFace, wx + halfW + 3, hoodY + 3, zFace2, m.roof);
    for (const s of [-1, 1]) {
      const bx = wx + s * (halfW + 3);
      strand(g, [[bx, hoodY - 4, zFace], [bx, hoodY, zWall + dirZ * 3]], m.timber);
    }
  }

  if (panes && !louvered) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [r3(halfW * 2 * VS), r3((height - 1) * VS)],
      tint,
    });
  }
}

function carveMullionedWindowX(g, {
  xWall,
  wy,
  wz,
  dirX,
  halfD = 7,
  height = 17,
  m,
  panes,
  tint = 0xcff2ea,
  withSunHood = true,
  withPlanter = false,
  louvered = false,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;

  clearBox(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height, wz + halfD);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 1, xFace, wy + height + 2, wz + halfD + 1, m.timber);
  fillBox(g, xFace2, wy + height + 1, wz - halfD - 1, xFace2, wy + height + 2, wz + halfD + 1, m.trimStone);

  if (louvered) {
    for (let y = wy + 2; y <= wy + height - 2; y += 4) {
      fillBox(g, xMullion, y, wz - halfD, xMullion, y, wz + halfD, m.cedar);
    }
  } else {
    fillBox(g, xMullion, wy, wz, xMullion, wy + height, wz, m.timber);
    const barY = wy + Math.floor(height * 0.54);
    fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.timber);
  }

  fillBox(g, xMullion, wy - 2, wz - halfD - 3, xFace3, wy - 1, wz + halfD + 3, m.trimStone);
  fillBox(g, xFace, wy - 3, wz - halfD - 2, xFace2, wy - 3, wz + halfD + 2, m.quoin);

  if (withPlanter) {
    const xBoxA = xWall + dirX * 2;
    const xBoxB = xWall + dirX * 4;
    fillBox(g, xBoxA, wy - 1, wz - halfD - 1, xBoxB, wy + 1, wz + halfD + 1, m.cedar);
    fillBox(g, xBoxB, wy, wz - halfD - 1, xBoxB, wy, wz + halfD + 1, m.iron, MAT_METAL);
    for (let dz = -halfD + 1; dz <= halfD - 1; dz += 4) {
      fillBox(g, xBoxA, wy + 2, wz + dz - 1, xBoxB, wy + 3, wz + dz + 1, dz % 2 === 0 ? m.foliageA : m.foliageB);
      g.set(xWall + dirX * 3, wy + 4, wz + dz, dz % 8 === 0 ? m.bloomPink : m.bloomCream);
    }
  }

  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, xWall, wy, jz, xFace2, wy + height, jz, m.timber);
    const sz0 = wz + s * (halfD + 2);
    const sz1 = wz + s * (halfD + 5);
    fillBox(g, xFace, wy, sz0, xFace2, wy + height - 1, sz1, m.shutter);
  }

  if (withSunHood) {
    const hoodY = wy + height + 3;
    fillBox(g, xFace, hoodY + 2, wz - halfD - 4, xFace2, hoodY + 4, wz + halfD + 4, m.roof);
    fillBox(g, xFace2, hoodY + 1, wz - halfD - 4, xWall + dirX * 4, hoodY + 2, wz + halfD + 4, m.roofAlt);
    fillBox(g, xWall + dirX * 4, hoodY, wz - halfD - 4, xWall + dirX * 5, hoodY + 1, wz + halfD + 4, m.timber);
    for (const s of [-1, 1]) {
      const bz = wz + s * (halfD + 3);
      strand(g, [[xFace, hoodY - 5, bz], [xWall + dirX * 4, hoodY, bz]], m.timber);
    }
  }

  if (panes && !louvered) {
    panes.push({
      gx: xMullion + (dirX > 0 ? -0.3 : 1.3),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, r4(Math.PI * 0.5), 0],
      size: [r3(halfD * 2 * VS), r3((height - 1) * VS)],
      tint,
    });
  }
}

function stampRoofDormerZ(g, cx, plate, zEdge, dirZ, m, panes, louvered = false, tint = 0xcff2ea) {
  const zIn = zEdge - dirZ * 18;
  const zOut = zEdge - dirZ * 7;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 7, za, cx + 8, plate + 20, zb, m.wallWarm);
  fillBox(g, cx - 9, plate + 7, zOut, cx - 8, plate + 20, zOut, m.timber);
  fillBox(g, cx + 8, plate + 7, zOut, cx + 9, plate + 20, zOut, m.timber);
  clearBox(g, cx - 5, plate + 10, za - 1, cx + 5, plate + 18, zb + 1);
  if (louvered) {
    for (let y = plate + 11; y <= plate + 17; y += 3) {
      fillBox(g, cx - 5, y, zOut, cx + 5, y, zOut, m.copperAged, MAT_METAL);
    }
  } else {
    fillBox(g, cx, plate + 10, zOut, cx, plate + 18, zOut, m.timber);
    fillBox(g, cx - 5, plate + 14, zOut, cx + 5, plate + 14, zOut, m.timber);
  }
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 20 + r, za - 1, cx + 10 - r, plate + 21 + r, zb + 1, m.roof);
  }
  if (panes && !louvered) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.5,
      gz: zOut + (dirZ > 0 ? -0.25 : 1.25),
      rot: [0, 0, 0],
      size: [r3(10 * VS), r3(8 * VS)],
      tint,
    });
  }
}

function stampCamelliaCluster(g, cx, baseY, cz, m, idx = 0) {
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 2, cz + 2, m.brick);
  fillBox(g, cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 3, cz + 1, m.soil);
  fillBox(g, cx, baseY + 4, cz, cx, baseY + 5, cz, m.timber);
  g.ellipsoid(cx, baseY + 7, cz, 3, 2, 3, idx % 2 === 0 ? m.foliageA : m.foliageB);
  const bloom = idx % 3 === 0 ? m.bloomPink : idx % 3 === 1 ? m.bloomCream : m.bloomLilac;
  g.set(cx + 2, baseY + 8, cz, bloom);
  g.set(cx - 1, baseY + 9, cz + 1, bloom);
}

function stampCooperedRainCistern(g, { cx, cz, radius, plinthTopY, tankTopY, tapDirX, tapDirZ, m }) {
  fillBox(g, cx - radius - 2, 0, cz - radius - 2, cx + radius + 2, GRADE + 1, cz + radius + 2, m.plinthDark);
  fillBox(g, cx - radius - 1, GRADE + 2, cz - radius - 1, cx + radius + 1, plinthTopY, cz + radius + 1, m.trimStone);

  fillCylinderY(g, cx, cz, plinthTopY + 1, tankTopY, radius, m.cedar);
  const h1 = plinthTopY + 3;
  const h2 = Math.round((plinthTopY + tankTopY) * 0.5);
  const h3 = tankTopY - 2;
  for (const hy of [h1, h2, h3]) {
    fillCylinderY(g, cx, cz, hy, hy, radius + 0.65, m.copper, MAT_METAL);
  }
  fillCylinderY(g, cx, cz, tankTopY + 1, tankTopY + 1, radius - 0.5, m.copperAged, MAT_METAL);
  fillBox(g, cx - 2, tankTopY + 2, cz - 2, cx + 2, tankTopY + 3, cz + 2, m.brass, MAT_METAL);

  const tx = cx + tapDirX * (radius + 1);
  const tz = cz + tapDirZ * (radius + 1);
  const tapY = plinthTopY + 3;
  fillBox(g, cx + tapDirX * radius, tapY, cz + tapDirZ * radius, tx + tapDirX, tapY + 1, tz + tapDirZ, m.brass, MAT_METAL);
  g.set(tx + tapDirX, tapY + 2, tz + tapDirZ, m.brass, MAT_METAL);
  g.set(tx + tapDirX, tapY - 1, tz + tapDirZ, m.brass, MAT_METAL);

  const bx = cx + tapDirX * (radius + 3);
  const bz = cz + tapDirZ * (radius + 3);
  fillBox(g, bx - 3, 0, bz - 3, bx + 3, GRADE - 1, bz + 3, m.plinth);
  fillBox(g, bx - 3, GRADE, bz - 3, bx + 3, GRADE + 3, bz + 3, m.quoin);
  fillBox(g, bx - 2, GRADE + 1, bz - 2, bx + 2, GRADE + 2, bz + 2, m.wetStone);
  clearBox(g, bx - 2, GRADE + 3, bz - 2, bx + 2, GRADE + 3, bz + 2);
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // Immediately evaluate paint(...) helpers to integer hex colors for clean greedy meshing
  const plinthFn = paint('ashlar', 0x58635e);
  const wallFn = paint('plaster', 0xefe9da);
  const brickFn = paint('ashlar', 0x9b5240);
  const roofFn = paint('tile', 0x38756d);
  const plankFn = paint('timber', 0x9c754e);

  const m = {
    plinth: plinthFn(6, 6, 6),
    plinthDark: 0x434d49,
    wainscot: 0x915544,
    quoin: 0x88948d,
    trimStone: 0xd5ccb8,
    wall: wallFn(6, 10, 6),
    wallWarm: 0xe3dac6,
    brick: brickFn(6, 6, 6),
    brickDark: 0x783d2f,
    cobble: 0x707973,
    flagstone: 0x8d948c,
    wetStone: 0x3b4441,
    timber: 0x4d3829,
    timberDark: 0x3a291d,
    plank: plankFn(6, 6, 6),
    cedar: 0x855a3c,
    floor1: 0x8a6745,
    floor2: 0x987450,
    roof: roofFn(6, 6, 6),
    roofAlt: 0x2c5c55,
    shutter: 0x39746c,
    iron: 0x323941,
    copper: 0x528273,
    copperAged: 0x659987,
    brass: 0xc99b45,
    soil: 0x4b382a,
    foliageA: 0x3c6e35,
    foliageB: 0x588b44,
    vineLeaf: 0x487d3d,
    bloomPink: 0xe36681,
    bloomCream: 0xf2c957,
    bloomLilac: 0xc97ab8,
    ashlarRaw: 0x8c9790,
    trimRaw: 0xd6cdb9,
  };

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const floor = FLOOR2;
  const plate = PLATE;
  const doorTopY = GRADE + 44;
  const rawPanes = [];

  // =========================================================================
  // 1. MAIN TWO-STORY TEA PARLOR CORE & GROUNDED STONE PLINTH (y = 0..GRADE)
  // =========================================================================
  fillBox(g, a - 4, 0, c - 4, b + 3, GRADE, d + 4, m.plinth);
  fillBox(g, mid - 26, 0, d, mid + 28, GRADE, d + 10, m.cobble);
  // Gentle 2-voxel street entry steps leading cleanly from ground y = 0 up to GRADE = 12
  fillBox(g, mid - 18, 0, d + 10, mid + 18, 8, d + 13, m.cobble);
  fillBox(g, mid - 18, 0, d + 14, mid + 18, 4, d + 17, m.cobble);

  // Main exterior masonry shell (1F wainscot + plaster 1F/2F)
  const buildWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE + 1, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // Corner stone quoins
  for (const [qx, qz] of [[a, c], [b - 4, c], [a, d - 4], [b - 4, d - 4]]) {
    for (let y = GRADE + 1; y <= plate - 3; y += 14) {
      const proud = ((y - (GRADE + 1)) / 14) % 2 === 0 ? 2 : 1;
      fillBox(g, qx - proud, y, qz - proud, qx + 4 + proud, Math.min(plate - 3, y + 10), qz + 4 + proud, m.quoin);
    }
  }

  // Story 1 floor & Story 2 timber floor slab (y = floor - 2 .. floor)
  fillBox(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, m.floor1);
  fillBox(g, a + 5, floor - 2, c + 5, b - 5, floor, d - 5, m.floor2);

  // =========================================================================
  // 2. CONTINUOUS EVEN-ALIGNED 2-FLIGHT L-SHAPED OAK STAIRCASE (LOD0 & LOD1!)
  //    Flight 1: West bay ascending North (x = 24..37, z = 101..54, y = 14..36, rise=2, run=4)
  //    Mid-landing: NW corner (x = 24..39, z = 36..53, y = 36)
  //    Flight 2: North bay ascending East (x = 40..87, z = 36..49, y = 38..60, rise=2, run=4)
  // =========================================================================
  // Carve wide unobstructed stairwell opening through Story 2 floor slab
  clearBox(g, 24, floor - 2, 36, 39, plate - 2, 101);
  clearBox(g, 40, floor - 2, 36, 87, plate - 2, 49);

  // Flight 1 (12 steps, y = 14..36)
  for (let s = 0; s < 12; s += 1) {
    const syTop = GRADE + (s + 1) * 2; // 14..36
    const sz1 = 101 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 24, GRADE + 1, sz0, 37, syTop - 1, sz1, m.timber);
    fillBox(g, 24, syTop, sz0, 37, syTop, sz1, m.plank);
    clearBox(g, 24, syTop + 1, sz0, 37, Math.min(plate - 2, syTop + 44), sz1);
  }
  // Bottom approach landing on 1F
  clearBox(g, 24, GRADE + 1, 102, 56, floor - 3, 138);

  // Spacious NW mid-landing (y = 36, x = 24..39, z = 36..53)
  fillBox(g, 24, GRADE + 1, 36, 39, 35, 53, m.timber);
  fillBox(g, 24, 36, 36, 39, 36, 53, m.plank);
  clearBox(g, 24, 37, 36, 39, plate - 2, 53);

  // Flight 2 (12 steps, y = 38..60) — solid timber carriage grounded down to 1F
  for (let s = 0; s < 12; s += 1) {
    const syTop = 36 + (s + 1) * 2; // 38..60
    const sx0 = 40 + s * 4;
    const sx1 = sx0 + 3;
    fillBox(g, sx0, GRADE + 1, 36, sx1, syTop - 1, 49, m.timber);
    fillBox(g, sx0, syTop, 36, sx1, syTop, 49, m.plank);
    clearBox(g, sx0, syTop + 1, 36, sx1, plate - 2, 49);
  }
  // Top exit landing on 2F (x = 88..112, z = 36..64)
  clearBox(g, 88, floor + 1, 36, 112, plate - 2, 64);

  // 2F stairwell protective timber balustrades (strictly outside clear stair tread width)
  fillBox(g, 38, floor + 1, 50, 39, floor + 12, 101, m.timber);
  for (let z = 54; z <= 96; z += 8) {
    clearBox(g, 38, floor + 3, z, 39, floor + 10, z + 4);
  }
  fillBox(g, 38, floor + 1, 50, 87, floor + 12, 50, m.timber);
  for (let x = 44; x <= 82; x += 8) {
    clearBox(g, x, floor + 3, 50, x + 4, floor + 10, 50);
  }

  // Hipped teal-slate roof + main ridge tea-steam monitor hood + 3 dormers
  const rise = 30;
  sculptHippedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 4,
    over: 5,
    cover: m.roof,
    coverAlt: m.roofAlt,
    wall: m.wall,
  });

  const cz = Math.round((c + d) * 0.5); // 87
  const ridgeBaseY = plate + rise - 2; // 140
  fillBox(g, 79, ridgeBaseY - 3, cz - 5, 101, ridgeBaseY + 7, cz + 5, m.timberDark);
  for (let ly = ridgeBaseY + 1; ly <= ridgeBaseY + 6; ly += 2) {
    fillBox(g, 81, ly, cz - 6, 99, ly, cz - 5, m.copperAged, MAT_METAL);
    fillBox(g, 81, ly, cz + 5, 99, ly, cz + 6, m.copperAged, MAT_METAL);
  }
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, 77 + r, ridgeBaseY + 8 + r, cz - 7 + r, 103 - r, ridgeBaseY + 9 + r, cz + 7 - r, m.copper, MAT_METAL);
  }
  fillBox(g, 89, ridgeBaseY + 14, cz - 1, 91, ridgeBaseY + 18, cz + 1, m.brass, MAT_METAL);

  stampRoofDormerZ(g, 52, plate, d, 1, m, rawPanes, false);
  stampRoofDormerZ(g, 128, plate, d, 1, m, rawPanes, true);
  stampRoofDormerZ(g, 58, plate, c, -1, m, rawPanes, true);

  // =========================================================================
  // 3. FRONT (SOUTH) FACADE
  // =========================================================================
  const front = wallFrame(g, 'front', d);
  front(a + 2, GRADE + 1, 1, mid - DOOR_HALF - 4, GRADE + 7, 2, m.plinthDark);
  front(a + 2, GRADE + 14, 1, mid - DOOR_HALF - 4, GRADE + 16, 3, m.trimRaw);
  front(mid + DOOR_HALF + 4, GRADE + 1, 1, b - 2, GRADE + 7, 2, m.plinthDark);
  front(mid + DOOR_HALF + 4, GRADE + 14, 1, b - 2, GRADE + 16, 3, m.trimRaw);

  for (const px of [a + 7, mid - 21, mid + 21, b - 7]) {
    steppedPier(front, { center: px, base: GRADE + 1, spring: floor - 4, half: 3, stone: m.ashlarRaw, trim: m.trimRaw });
    front(px - 2, floor + 2, 1, px + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      front(px - 2, plate - 9 + k, 1, px + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }
  front(a + 1, floor - 2, 1, b - 1, floor + 1, 2, m.timber);
  for (let x = a + 16; x <= b - 16; x += 18) {
    if (Math.abs(x - mid) < 20) continue;
    front(x - 1, floor - 4, 1, x + 1, floor, 4, m.timberDark);
  }
  front(a + 1, plate - 5, 1, b - 1, plate - 3, 2, m.timber);
  for (let x = a + 20; x <= b - 20; x += 22) {
    front(x - 1, plate - 7, 1, x + 1, plate - 4, 4, m.timberDark);
  }

  for (const wx of [46, 134]) {
    carveMullionedWindowZ(g, { wx, wy: GRADE + 17, zWall: d, dirZ: 1, halfW: 8, height: 18, m, panes: rawPanes, withHood: true, withPlanter: true });
    carveMullionedWindowZ(g, { wx, wy: floor + 11, zWall: d, dirZ: 1, halfW: 8, height: 17, m, panes: rawPanes, withHood: true, withPlanter: false });
  }

  // Central 2F Tea-Master Projecting Oriel Window
  clearBox(g, mid - 9, floor + 11, d - 5, mid + 9, floor + 29, d + 1);
  fillBox(g, mid - 12, floor + 8, d + 1, mid + 12, floor + 10, d + 5, m.timber);
  for (const dx of [-9, 9]) {
    for (let k = 0; k < 4; k += 1) {
      fillBox(g, mid + dx - 1, floor + 4 + k, d + 1, mid + dx + 1, floor + 4 + k, d + 2 + k, m.timberDark);
    }
  }
  for (const dx of [-11, -5, 0, 5, 11]) {
    fillBox(g, mid + dx, floor + 11, d + 4, mid + dx, floor + 29, d + 5, m.timber);
  }
  for (const side of [-1, 1]) {
    fillBox(g, mid + side * 11, floor + 11, d + 1, mid + side * 11, floor + 29, d + 4, m.timber);
  }
  fillBox(g, mid - 11, floor + 20, d + 4, mid + 11, floor + 20, d + 5, m.timber);
  for (let r = 0; r <= 4; r += 1) {
    fillBox(g, mid - 13 + r, floor + 30 + r, d + 1, mid + 13 - r, floor + 31 + r, d + 6 - r, m.copper, MAT_METAL);
  }
  rawPanes.push({
    gx: mid + 0.5,
    gy: floor + 20,
    gz: d + 3.8,
    rot: [0, 0, 0],
    size: [r3(20 * VS), r3(18 * VS)],
    tint: 0xcff2ea,
  });

  // Main Entrance Portal (x = mid - 15 .. mid + 15 = 75..105 kept 100% clear!)
  clearBox(g, mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - DOOR_HALF - 4 : mid + DOOR_HALF + 1;
    const jx1 = s < 0 ? mid - DOOR_HALF - 1 : mid + DOOR_HALF + 4;
    fillBox(g, jx0, GRADE + 1, d - 4, jx1, doorTopY + 2, d + 3, m.quoin);
    const bx = mid + s * (DOOR_HALF + 3);
    fillBox(g, bx - 1, GRADE + 1, d + 8, bx + 1, doorTopY + 2, d + 10, m.timber);
    strand(g, [[bx, doorTopY - 9, d + 2], [bx, doorTopY + 1, d + 9]], m.timberDark);
  }
  fillBox(g, mid - DOOR_HALF - 6, doorTopY + 1, d + 1, mid + DOOR_HALF + 6, doorTopY + 2, d + 11, m.timber);
  fillBox(g, mid - DOOR_HALF - 7, doorTopY + 3, d + 1, mid + DOOR_HALF + 7, doorTopY + 4, d + 11, m.roof);
  fillBox(g, mid - DOOR_HALF - 7, doorTopY + 2, d + 11, mid + DOOR_HALF + 7, doorTopY + 3, d + 12, m.copper, MAT_METAL);

  stampBracketLanternZ(g, mid - DOOR_HALF - 8, GRADE + 26, d, 1, m);
  const signX = mid + DOOR_HALF + 9;
  fillBox(g, signX, GRADE + 38, d, signX + 1, GRADE + 39, d + 13, m.iron, MAT_METAL);
  strand(g, [[signX, GRADE + 44, d], [signX, GRADE + 39, d + 11]], m.iron, 0, MAT_METAL);
  fillBox(g, signX, GRADE + 36, d + 7, signX + 1, GRADE + 38, d + 9, m.copper, MAT_METAL);
  fillBox(g, signX, GRADE + 27, d + 5, signX + 1, GRADE + 35, d + 11, m.brass, MAT_METAL);
  strand(g, [[signX, GRADE + 30, d + 11], [signX, GRADE + 34, d + 13]], m.brass, 0, MAT_METAL);
  strand(g, [[signX, GRADE + 29, d + 5], [signX, GRADE + 34, d + 3], [signX, GRADE + 35, d + 5]], m.brass, 0, MAT_METAL);

  // =========================================================================
  // 4. REAR (NORTH) SERVICE FACADE, TEA-ROASTING KILN CHIMNEY & DELIVERY PORCH
  // =========================================================================
  const rear = wallFrame(g, 'rear', c);
  rear(a + 2, GRADE + 1, 1, b - 2, GRADE + 7, 2, m.plinthDark);
  rear(a + 2, GRADE + 14, 1, b - 2, GRADE + 16, 3, m.trimRaw);
  rear(a + 1, floor - 2, 1, b - 1, floor + 1, 2, m.timber);
  for (let x = a + 12; x <= b - 12; x += 18) {
    if (x >= 108 && x <= 138) continue;
    rear(x - 1, floor - 4, 1, x + 1, floor, 4, m.timberDark);
  }
  rear(a + 1, plate - 5, 1, b - 1, plate - 3, 2, m.timber);
  for (let x = a + 16; x <= b - 16; x += 20) {
    if (x >= 112 && x <= 134) continue;
    rear(x - 1, plate - 8, 1, x + 1, plate - 4, 4, m.timberDark);
  }

  for (const px of [37, 71, 155]) {
    steppedPier(rear, { center: px, base: GRADE + 1, spring: floor - 4, half: 3, stone: m.ashlarRaw, trim: m.trimRaw });
    rear(px - 2, floor + 2, 1, px + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      rear(px - 2, plate - 9 + k, 1, px + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }

  // Tea-Roasting Brick Kiln Buttress & Twin-Flue Chimney Stack (x = 112..136)
  const kx = 124;
  fillBox(g, kx - 13, 0, c - 10, kx + 13, GRADE, c - 1, m.plinthDark);
  fillBox(g, kx - 12, GRADE + 1, c - 9, kx + 12, GRADE + 34, c - 1, m.brick);
  fillBox(g, kx - 5, GRADE + 4, c - 10, kx + 5, GRADE + 15, c - 9, m.iron, MAT_METAL);
  fillBox(g, kx - 3, GRADE + 6, c - 10, kx + 3, GRADE + 7, c - 10, 0xff6a2a, MAT_LAMP);
  fillBox(g, kx - 13, GRADE + 35, c - 10, kx + 13, GRADE + 37, c - 1, m.trimStone);
  fillBox(g, kx - 10, GRADE + 38, c - 8, kx + 10, floor + 18, c - 1, m.brick);
  fillBox(g, kx - 11, floor + 19, c - 9, kx + 11, floor + 21, c - 1, m.trimStone);
  fillBox(g, kx - 8, floor + 22, c - 7, kx + 8, 150, c + 4, m.brick);
  fillBox(g, kx - 10, 149, c - 8, kx + 10, 152, c + 5, m.quoin);
  fillBox(g, kx - 5, 153, c - 3, kx - 2, 158, c, m.brickDark);
  fillBox(g, kx + 2, 153, c - 3, kx + 5, 158, c, m.brickDark);
  fillBox(g, kx - 6, 159, c - 4, kx - 1, 159, c + 1, m.copper, MAT_METAL);
  fillBox(g, kx + 1, 159, c - 4, kx + 6, 159, c + 1, m.copper, MAT_METAL);

  // Rear Service Tea-Leaf Delivery Porch & 2F Sack-Hoist Beam (x = 77..103)
  const px = 90;
  fillBox(g, px - 13, 0, c - 10, px + 13, GRADE, c - 1, m.plinth);
  fillBox(g, px - 12, GRADE + 1, c - 9, px + 12, GRADE + 2, c - 1, m.flagstone);
  fillBox(g, px - 10, 0, c - 12, px + 10, GRADE, c - 10, m.cobble);
  fillBox(g, px - 7, GRADE + 3, c, px + 7, GRADE + 34, c + 1, m.cedar);
  fillBox(g, px, GRADE + 3, c - 1, px, GRADE + 34, c, m.timberDark);
  for (const s of [-1, 1]) {
    fillBox(g, px + s * 8, GRADE + 3, c - 2, px + s * 9, GRADE + 36, c + 1, m.quoin);
    const postX = px + s * 11;
    fillBox(g, postX - 1, GRADE + 3, c - 8, postX, GRADE + 37, c - 7, m.timber);
    strand(g, [[postX, GRADE + 27, c - 1], [postX, GRADE + 36, c - 7]], m.timberDark);
  }
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, px - 13 + r, GRADE + 37 + r, c - 9 + Math.floor(r * 0.5), px + 13 - r, GRADE + 38 + r, c - 1, m.roofAlt);
  }
  stampBracketLanternZ(g, px - 12, GRADE + 24, c, -1, m);

  carveMullionedWindowZ(g, { wx: px, wy: floor + 11, zWall: c, dirZ: -1, halfW: 7, height: 16, m, panes: rawPanes, withHood: false });
  fillBox(g, px - 1, floor + 31, c - 9, px + 1, floor + 33, c + 2, m.timberDark);
  strand(g, [[px, floor + 27, c - 1], [px, floor + 31, c - 7]], m.timber);
  fillBox(g, px, floor + 26, c - 8, px, floor + 30, c - 8, m.iron, MAT_METAL);
  fillBox(g, px - 1, floor + 28, c - 9, px + 1, floor + 29, c - 7, m.brass, MAT_METAL);

  for (const [wx, isLouver] of [[53, false], [145, true]]) {
    carveMullionedWindowZ(g, { wx, wy: GRADE + 18, zWall: c, dirZ: -1, halfW: 6, height: 16, m, panes: rawPanes, withHood: true, louvered: isLouver });
    carveMullionedWindowZ(g, { wx, wy: floor + 11, zWall: c, dirZ: -1, halfW: 6, height: 16, m, panes: rawPanes, withHood: true, louvered: isLouver });
  }

  // =========================================================================
  // 5. WEST (LEFT) STREET FACADE
  // =========================================================================
  const left = wallFrame(g, 'left', a);
  left(c + 2, GRADE + 1, 1, d - 2, GRADE + 7, 3, m.plinthDark);
  left(c + 2, GRADE + 8, 1, d - 2, GRADE + 13, 2, m.ashlarRaw);
  left(c + 2, GRADE + 14, 1, d - 2, GRADE + 16, 3, m.trimRaw);

  for (const pz of [35, 70, 104, 139]) {
    steppedPier(left, { center: pz, base: GRADE + 1, spring: floor - 4, half: 3, stone: m.ashlarRaw, trim: m.trimRaw });
    left(pz - 2, floor + 2, 1, pz + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      left(pz - 2, plate - 9 + k, 1, pz + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }
  left(c + 1, floor - 2, 1, d - 1, floor + 1, 2, m.timber);
  for (let z = c + 10; z <= d - 10; z += 16) {
    left(z - 1, floor - 5, 1, z + 1, floor, 4, m.timberDark);
  }
  left(c + 1, plate - 5, 1, d - 1, plate - 3, 2, m.timber);
  for (let z = c + 14; z <= d - 14; z += 20) {
    left(z - 1, plate - 8, 1, z + 1, plate - 4, 4, m.timberDark);
  }

  for (const wz of [52, 122]) {
    carveMullionedWindowX(g, { xWall: a, wy: GRADE + 19, wz, dirX: -1, halfD: 7, height: 17, m, panes: rawPanes, withSunHood: true, withPlanter: true });
    carveMullionedWindowX(g, { xWall: a, wy: floor + 11, wz, dirX: -1, halfD: 7, height: 16, m, panes: rawPanes, withSunHood: true, louvered: wz === 52 });
  }

  // 1F Center Bay Tea-Spring Wall Niche & Botanical Plaque
  left(78, GRADE + 17, 1, 96, GRADE + 18, 4, m.trimRaw);
  left(78, GRADE + 19, 1, 79, GRADE + 38, 3, m.ashlarRaw);
  left(95, GRADE + 19, 1, 96, GRADE + 38, 3, m.ashlarRaw);
  for (let r = 0; r <= 3; r += 1) {
    left(77 + r, GRADE + 38 + r, 1, 97 - r, GRADE + 39 + r, 4 - r, m.roof);
  }
  fillBox(g, a, GRADE + 22, 83, a, GRADE + 34, 91, m.copperAged, MAT_METAL);
  fillBox(g, a - 1, GRADE + 25, 86, a, GRADE + 26, 88, m.brass, MAT_METAL);

  // 2F West Center Projecting Oriel Tea-Reading Bay
  const oz = 87;
  clearBox(g, a - 1, floor + 10, oz - 8, a + 5, floor + 28, oz + 8);
  fillBox(g, a - 5, floor + 7, oz - 10, a - 1, floor + 9, oz + 10, m.timber);
  for (const dz of [-8, 0, 8]) {
    for (let k = 0; k < 5; k += 1) {
      fillBox(g, a - 1 - k, floor + 2 + k, oz + dz - 1, a - 1, floor + 2 + k, oz + dz + 1, m.timberDark);
    }
  }
  for (const dz of [-9, -3, 3, 9]) {
    fillBox(g, a - 5, floor + 10, oz + dz, a - 4, floor + 28, oz + dz, m.timber);
  }
  for (const s of [-1, 1]) {
    fillBox(g, a - 4, floor + 10, oz + s * 9, a - 1, floor + 28, oz + s * 9, m.timber);
  }
  fillBox(g, a - 5, floor + 19, oz - 9, a - 4, floor + 19, oz + 9, m.timber);
  for (let r = 0; r <= 4; r += 1) {
    fillBox(g, a - 6 + r, floor + 29 + r, oz - 11 + r, a - 1, floor + 30 + r, oz + 11 - r, m.roofAlt);
  }
  rawPanes.push({
    gx: a - 3.8,
    gy: floor + 19,
    gz: oz + 0.5,
    rot: [0, r4(Math.PI * 0.5), 0],
    size: [r3(16 * VS), r3(18 * VS)],
    tint: 0xcff2ea,
  });

  // =========================================================================
  // 6. STEPPED TWO-TIER WROUGHT-IRON & BRICK CONSERVATORY (EAST WING)
  // =========================================================================
  const right = wallFrame(g, 'right', b);
  for (const pz of [33, 117, 141]) {
    steppedPier(right, { center: pz, base: GRADE + 1, spring: floor - 4, half: 2, stone: m.ashlarRaw, trim: m.trimRaw });
    right(pz - 2, floor + 2, 1, pz + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      right(pz - 2, plate - 9 + k, 1, pz + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }
  right(c + 1, floor - 2, 1, 38, floor + 1, 2, m.timber);
  right(113, floor - 2, 1, d - 1, floor + 1, 2, m.timber);
  right(c + 1, plate - 5, 1, d - 1, plate - 3, 2, m.timber);
  carveMullionedWindowX(g, { xWall: b, wy: floor + 11, wz: 129, dirX: 1, halfD: 6, height: 16, m, panes: rawPanes, withSunHood: true, louvered: true });

  // Open 1F & 2F Interior Archways linking Main Tea Parlor into Upper Conservatory
  const gcz = 75;
  clearBox(g, b - 5, GRADE + 1, 62, b + 1, GRADE + 38, 88);
  fillBox(g, b - 4, GRADE + 39, 61, b, GRADE + 41, 89, m.timber);
  clearBox(g, b - 5, floor + 1, 64, b + 1, floor + 36, 86);
  fillBox(g, b - 4, floor + 37, 63, b, floor + 39, 87, m.timber);

  // TIER 1: Upper Double-Height Conservatory Bay (x = 163..196, z = 38..112)
  const ux0 = b + 1;
  const ux1 = 196;
  const uz0 = 38;
  const uz1 = 112;
  const uEaveY = 88;
  const uRidgeY = 102;

  fillBox(g, ux0, 0, uz0 - 2, ux1 + 2, GRADE, uz1 + 2, m.plinth);
  fillBox(g, ux0, GRADE, uz0 + 3, ux1, GRADE, uz1 - 3, m.cobble);
  fillBox(g, ux0, GRADE + 1, uz0, ux1, GRADE + 12, uz0 + 2, m.brick);
  fillBox(g, ux0, GRADE + 1, uz1 - 2, ux1, GRADE + 12, uz1, m.brick);
  fillBox(g, ux0, GRADE + 13, uz0 - 1, ux1 + 1, GRADE + 14, uz0 + 3, m.trimStone);
  fillBox(g, ux0, GRADE + 13, uz1 - 3, ux1 + 1, GRADE + 14, uz1 + 1, m.trimStone);

  // South Garden Archway from Upper Conservatory into Shaded Tea Pergola
  clearBox(g, 174, GRADE + 1, uz1 - 3, 185, GRADE + 36, uz1 + 2);
  fillBox(g, 172, GRADE + 1, uz1 - 2, 173, GRADE + 37, uz1 + 1, m.iron, MAT_METAL);
  fillBox(g, 186, GRADE + 1, uz1 - 2, 187, GRADE + 37, uz1 + 1, m.iron, MAT_METAL);
  fillBox(g, 172, GRADE + 37, uz1 - 2, 187, GRADE + 38, uz1 + 1, m.iron, MAT_METAL);

  // 2F Conservatory Tasting Mezzanine Balcony
  fillBox(g, ux0, floor - 1, uz0 + 4, 178, floor, uz1 - 4, m.cedar);
  fillBox(g, 178, floor + 1, uz0 + 4, 178, floor + 11, uz1 - 4, m.iron, MAT_METAL);
  clearBox(g, 178, floor + 2, uz0 + 6, 178, floor + 9, uz1 - 6);
  for (let z = uz0 + 6; z <= uz1 - 6; z += 8) {
    fillBox(g, 178, floor + 2, z, 178, floor + 10, z, m.iron, MAT_METAL);
  }
  for (const sz of [52, 98]) {
    fillBox(g, 176, GRADE + 1, sz - 1, 178, floor - 2, sz + 1, m.iron, MAT_METAL);
  }

  for (const x of [ux0 + 1, 173, 185, ux1 - 1]) {
    fillBox(g, x, GRADE + 15, uz0 + 1, x + 1, uEaveY, uz0 + 2, m.iron, MAT_METAL);
    if (!(x >= 173 && x <= 186)) {
      fillBox(g, x, GRADE + 15, uz1 - 2, x + 1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
    } else {
      fillBox(g, x, GRADE + 38, uz1 - 2, x + 1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
    }
    strand(g, [[x, uEaveY, uz0 + 1], [x, uRidgeY, gcz], [x, uEaveY, uz1 - 1]], m.iron, 0, MAT_METAL);
  }
  for (const ty of [GRADE + 37, floor, uEaveY - 1]) {
    fillBox(g, ux0, ty, uz0 + 1, ux1, ty + 1, uz0 + 2, m.iron, MAT_METAL);
    fillBox(g, ux0, ty, uz1 - 2, ux1, ty + 1, uz1 - 1, m.iron, MAT_METAL);
  }
  fillBox(g, ux1 - 1, 54, uz0 + 1, ux1, uEaveY, uz0 + 6, m.iron, MAT_METAL);
  fillBox(g, ux1 - 1, 54, uz1 - 6, ux1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
  for (const z of [52, 63, 75, 87, 98]) {
    const roofAtZ = 54 + Math.round(14 * Math.max(0, 1 - Math.abs(z - gcz) / 30));
    const uRoofAtZ = uEaveY + Math.round(14 * Math.max(0, 1 - Math.abs(z - gcz) / 36));
    fillBox(g, ux1 - 1, roofAtZ, z, ux1, uRoofAtZ, z + 1, m.iron, MAT_METAL);
  }
  fillBox(g, ux1 - 1, uEaveY - 1, uz0 + 1, ux1, uEaveY, uz1 - 1, m.iron, MAT_METAL);

  // Upper Raised Ventilation Ridge Lantern
  const ulx0 = 167;
  const ulx1 = 193;
  fillBox(g, ux0, uRidgeY - 1, gcz - 1, ux1, uRidgeY, gcz + 1, m.iron, MAT_METAL);
  for (const lx of [ulx0, 176, 184, ulx1]) {
    fillBox(g, lx, uRidgeY - 2, gcz - 4, lx, uRidgeY + 7, gcz - 4, m.iron, MAT_METAL);
    fillBox(g, lx, uRidgeY - 2, gcz + 4, lx, uRidgeY + 7, gcz + 4, m.iron, MAT_METAL);
    strand(g, [[lx, uRidgeY + 7, gcz - 4], [lx, uRidgeY + 11, gcz], [lx, uRidgeY + 7, gcz + 4]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, ulx0, uRidgeY + 7, gcz - 4, ulx1, uRidgeY + 7, gcz - 4, m.iron, MAT_METAL);
  fillBox(g, ulx0, uRidgeY + 7, gcz + 4, ulx1, uRidgeY + 7, gcz + 4, m.iron, MAT_METAL);
  fillBox(g, ulx0 - 1, uRidgeY + 11, gcz, ulx1 + 1, uRidgeY + 12, gcz, m.copper, MAT_METAL);

  // TIER 2: Stepped Lower Projecting Conservatory Bay (x = 197..230, z = 44..106)
  const lx0 = ux1 + 1;
  const lx1 = 230;
  const lz0 = 44;
  const lz1 = 106;
  const lEaveY = 54;
  const lRidgeY = 68;

  fillBox(g, lx0, 0, lz0 - 2, lx1 + 3, GRADE, lz1 + 2, m.plinth);
  fillBox(g, lx0, GRADE, lz0 + 3, lx1 - 3, GRADE, lz1 - 3, m.cobble);
  fillBox(g, lx0, GRADE + 1, lz0, lx1, GRADE + 11, lz0 + 2, m.brick);
  fillBox(g, lx0, GRADE + 1, lz1 - 2, lx1, GRADE + 11, lz1, m.brick);
  fillBox(g, lx1 - 2, GRADE + 1, lz0, lx1, GRADE + 11, lz1, m.brick);
  fillBox(g, lx0, GRADE + 12, lz0 - 1, lx1 + 1, GRADE + 13, lz0 + 3, m.trimStone);
  fillBox(g, lx0, GRADE + 12, lz1 - 3, lx1 + 1, GRADE + 13, lz1 + 1, m.trimStone);
  fillBox(g, lx1 - 3, GRADE + 12, lz0 - 1, lx1 + 1, GRADE + 13, lz1 + 1, m.trimStone);

  for (const x of [lx0 + 1, 208, 219, lx1 - 2]) {
    fillBox(g, x, GRADE + 14, lz0 + 1, x + 1, lEaveY, lz0 + 2, m.iron, MAT_METAL);
    fillBox(g, x, GRADE + 14, lz1 - 2, x + 1, lEaveY, lz1 - 1, m.iron, MAT_METAL);
    strand(g, [[x, lEaveY, lz0 + 1], [x, lRidgeY, gcz], [x, lEaveY, lz1 - 1]], m.iron, 0, MAT_METAL);
  }
  for (const z of [lz0 + 1, 56, 68, 82, 94, lz1 - 2]) {
    fillBox(g, lx1 - 2, GRADE + 14, z, lx1 - 1, lEaveY, z + 1, m.iron, MAT_METAL);
  }
  for (const ty of [GRADE + 27, lEaveY - 1]) {
    fillBox(g, lx0, ty, lz0 + 1, lx1 - 1, ty + 1, lz0 + 2, m.iron, MAT_METAL);
    fillBox(g, lx0, ty, lz1 - 2, lx1 - 1, ty + 1, lz1 - 1, m.iron, MAT_METAL);
    fillBox(g, lx1 - 2, ty, lz0 + 1, lx1 - 1, ty + 1, lz1 - 1, m.iron, MAT_METAL);
  }

  // Lower Raised Ventilation Ridge Lantern
  const llx0 = 201;
  const llx1 = 225;
  fillBox(g, lx0, lRidgeY - 1, gcz - 1, lx1 - 1, lRidgeY, gcz + 1, m.iron, MAT_METAL);
  for (const lx of [llx0, 209, 217, llx1]) {
    fillBox(g, lx, lRidgeY - 2, gcz - 3, lx, lRidgeY + 5, gcz - 3, m.iron, MAT_METAL);
    fillBox(g, lx, lRidgeY - 2, gcz + 3, lx, lRidgeY + 5, gcz + 3, m.iron, MAT_METAL);
    strand(g, [[lx, lRidgeY + 5, gcz - 3], [lx, lRidgeY + 8, gcz], [lx, lRidgeY + 5, gcz + 3]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, llx0, lRidgeY + 5, gcz - 3, llx1, lRidgeY + 5, gcz - 3, m.iron, MAT_METAL);
  fillBox(g, llx0, lRidgeY + 5, gcz + 3, llx1, lRidgeY + 5, gcz + 3, m.iron, MAT_METAL);
  fillBox(g, llx0 - 1, lRidgeY + 8, gcz, llx1 + 1, lRidgeY + 9, gcz, m.copper, MAT_METAL);

  stampHangingLantern(g, 186, uRidgeY - 1, gcz, 11, m);
  stampHangingLantern(g, 213, lRidgeY - 1, gcz, 9, m);

  // Terraced Brick Camellia Nursery Benches
  fillBox(g, 169, GRADE + 1, 48, 221, GRADE + 10, 52, m.brick);
  fillBox(g, 169, GRADE + 11, 48, 221, GRADE + 11, 52, m.trimStone);
  fillBox(g, 169, GRADE + 1, 53, 221, GRADE + 6, 57, m.brickDark);
  fillBox(g, 169, GRADE + 7, 53, 221, GRADE + 7, 57, m.trimStone);
  for (let x = 175, idx = 0; x <= 215; x += 13, idx += 1) {
    stampCamelliaCluster(g, x, GRADE + 12, 50, m, idx);
  }

  fillBox(g, 190, GRADE + 1, 98, 221, GRADE + 9, 101, m.brick);
  fillBox(g, 190, GRADE + 10, 98, 221, GRADE + 10, 101, m.trimStone);
  fillBox(g, 190, GRADE + 1, 93, 221, GRADE + 5, 97, m.brickDark);
  fillBox(g, 190, GRADE + 6, 93, 221, GRADE + 6, 97, m.trimStone);
  for (let x = 196, idx = 1; x <= 218; x += 12, idx += 1) {
    stampCamelliaCluster(g, x, GRADE + 11, 99, m, idx);
  }

  fillBox(g, 205, GRADE + 1, 71, 213, GRADE + 7, 79, m.trimStone);
  fillBox(g, 206, GRADE + 8, 72, 212, GRADE + 8, 78, m.soil);
  stampCamelliaCluster(g, 209, GRADE + 8, 75, m, 0);

  // Real Conservatory Glass Panes (13 panes)
  const uSpanW = r3((ux1 - ux0 - 1) * VS);
  const uFullH = r3((uEaveY - (GRADE + 15)) * VS);
  const uClerestoryH = r3((uEaveY - (GRADE + 38)) * VS);
  const uSlopeLen = r3(Math.hypot(gcz - (uz0 + 1), uRidgeY - uEaveY) * VS);
  const uSlopeTilt = r4(Math.atan2(gcz - (uz0 + 1), uRidgeY - uEaveY));

  rawPanes.push(
    { gx: (ux0 + ux1) * 0.5, gy: (GRADE + 15 + uEaveY) * 0.5, gz: uz0 + 2.2, rot: [0, 0, 0], size: [uSpanW, uFullH], tint: 0xc4f0e6 },
    { gx: (ux0 + ux1) * 0.5, gy: (GRADE + 38 + uEaveY) * 0.5, gz: uz1 - 1.2, rot: [0, 0, 0], size: [uSpanW, uClerestoryH], tint: 0xcdf3ea },
    { gx: ux1 - 0.3, gy: 78, gz: gcz + 0.5, rot: [0, r4(Math.PI * 0.5), 0], size: [r3(58 * VS), r3(20 * VS)], tint: 0xcdf3ea },
    { gx: (ux0 + ux1) * 0.5, gy: (uEaveY + uRidgeY) * 0.5 - 0.2, gz: (uz0 + 1 + gcz) * 0.5, rot: [uSlopeTilt, 0, 0], size: [uSpanW, uSlopeLen], tint: 0xd6f6ef },
    { gx: (ux0 + ux1) * 0.5, gy: (uEaveY + uRidgeY) * 0.5 - 0.2, gz: (uz1 - 1 + gcz) * 0.5, rot: [-uSlopeTilt, 0, 0], size: [uSpanW, uSlopeLen], tint: 0xd6f6ef },
    { gx: (ulx0 + ulx1) * 0.5, gy: uRidgeY + 3.5, gz: gcz - 3.6, rot: [0, 0, 0], size: [r3((ulx1 - ulx0) * VS), r3(6 * VS)], tint: 0xdcf8f2 },
    { gx: (ulx0 + ulx1) * 0.5, gy: uRidgeY + 3.5, gz: gcz + 4.6, rot: [0, 0, 0], size: [r3((ulx1 - ulx0) * VS), r3(6 * VS)], tint: 0xdcf8f2 },
  );

  const lSpanW = r3((lx1 - 2 - lx0) * VS);
  const lWallH = r3((lEaveY - (GRADE + 14)) * VS);
  const lSpanD = r3((lz1 - 3 - (lz0 + 3)) * VS);
  const lSlopeLen = r3(Math.hypot(gcz - (lz0 + 1), lRidgeY - lEaveY) * VS);
  const lSlopeTilt = r4(Math.atan2(gcz - (lz0 + 1), lRidgeY - lEaveY));

  rawPanes.push(
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (GRADE + 14 + lEaveY) * 0.5, gz: lz0 + 2.2, rot: [0, 0, 0], size: [lSpanW, lWallH], tint: 0xc2efe4 },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (GRADE + 14 + lEaveY) * 0.5, gz: lz1 - 1.2, rot: [0, 0, 0], size: [lSpanW, lWallH], tint: 0xc2efe4 },
    { gx: lx1 - 1.2, gy: (GRADE + 14 + lEaveY) * 0.5, gz: gcz + 0.5, rot: [0, r4(Math.PI * 0.5), 0], size: [lSpanD, lWallH], tint: 0xc2efe4 },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (lEaveY + lRidgeY) * 0.5 - 0.2, gz: (lz0 + 1 + gcz) * 0.5, rot: [lSlopeTilt, 0, 0], size: [lSpanW, lSlopeLen], tint: 0xd6f6ef },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (lEaveY + lRidgeY) * 0.5 - 0.2, gz: (lz1 - 1 + gcz) * 0.5, rot: [-lSlopeTilt, 0, 0], size: [lSpanW, lSlopeLen], tint: 0xd6f6ef },
    { gx: (llx0 + llx1) * 0.5, gy: lRidgeY + 2.5, gz: gcz + 3.6, rot: [0, 0, 0], size: [r3((llx1 - llx0) * VS), r3(5 * VS)], tint: 0xdcf8f2 },
  );

  // =========================================================================
  // 7. SOUTHEAST FORECOURT SHADED TEA TERRACE PERGOLA
  // =========================================================================
  const px0 = b + 1;
  const px1 = 224;
  const pz0 = 113;
  const pz1 = d;
  fillBox(g, px0, 0, pz0, px1 + 2, GRADE, pz1 + 2, m.plinth);
  fillBox(g, px0, GRADE, pz0, px1, GRADE, pz1, m.flagstone);
  fillBox(g, 182, 0, pz1 + 1, 202, GRADE, pz1 + 5, m.cobble);
  fillBox(g, 184, 0, pz1 + 6, 200, 6, pz1 + 9, m.cobble);

  fillBox(g, px1 - 2, GRADE + 1, pz0 + 2, px1, GRADE + 7, pz1, m.quoin);
  fillBox(g, px1 - 3, GRADE + 8, pz0 + 2, px1 + 1, GRADE + 8, pz1 + 1, m.trimStone);
  for (let z = pz0 + 8; z <= pz1 - 8; z += 9) {
    clearBox(g, px1 - 2, GRADE + 3, z, px1, GRADE + 6, z + 3);
  }
  fillBox(g, px0 + 2, GRADE + 1, pz1 - 2, 181, GRADE + 7, pz1, m.quoin);
  fillBox(g, px0 + 2, GRADE + 8, pz1 - 3, 181, GRADE + 8, pz1 + 1, m.trimStone);
  fillBox(g, 203, GRADE + 1, pz1 - 2, px1, GRADE + 7, pz1, m.quoin);
  fillBox(g, 203, GRADE + 8, pz1 - 3, px1 + 1, GRADE + 8, pz1 + 1, m.trimStone);

  const pergolaY = GRADE + 36;
  const colXs = [168, 192, 221];
  const colZs = [116, 143];
  for (const cx of colXs) {
    for (const czCol of colZs) {
      fillBox(g, cx - 1, GRADE + 1, czCol - 1, cx + 1, GRADE + 8, czCol + 1, m.trimStone);
      fillBox(g, cx, GRADE + 9, czCol, cx + 1, pergolaY, czCol + 1, m.timberDark);
    }
  }
  for (const czCol of colZs) {
    fillBox(g, px0, pergolaY, czCol, px1, pergolaY + 1, czCol + 1, m.timber);
  }
  fillBox(g, px1 - 1, pergolaY, pz0, px1, pergolaY + 1, pz1, m.timber);
  for (let x = px0 + 4; x <= px1; x += 10) {
    fillBox(g, x, pergolaY + 2, pz0 - 1, x + 1, pergolaY + 2, pz1 + 2, m.cedar);
  }
  for (let z = pz0 + 4; z <= pz1; z += 10) {
    fillBox(g, px0, pergolaY + 3, z, px1 + 1, pergolaY + 3, z, m.iron, MAT_METAL);
  }
  for (let x = px0 + 6; x <= px1 - 4; x += 12) {
    for (let z = pz0 + 6; z <= pz1 - 4; z += 12) {
      if ((x + z) % 3 !== 0) {
        fillBox(g, x - 3, pergolaY + 3, z - 3, x + 3, pergolaY + 4, z + 3, m.vineLeaf);
      }
    }
  }
  stampHangingLantern(g, 195, pergolaY + 1, 129, 7, m);

  // =========================================================================
  // 8. COPPER EAVE GUTTERS, DOWNSPOUTS & TWO RAINWATER HARVESTING CISTERNS
  // =========================================================================
  const gY = plate + 1;
  fillBox(g, a - 6, gY - 1, c - 6, b + 6, gY, c - 5, m.copper, MAT_METAL);
  fillBox(g, a - 6, gY - 1, d + 5, b + 6, gY, d + 6, m.copper, MAT_METAL);
  fillBox(g, a - 6, gY - 1, c - 5, a - 5, gY, d + 5, m.copper, MAT_METAL);
  fillBox(g, b + 5, gY - 1, c - 5, b + 6, gY, d + 5, m.copper, MAT_METAL);

  fillBox(g, 163, 87, 36, 197, 88, 37, m.copper, MAT_METAL);
  fillBox(g, 163, 87, 113, 197, 88, 114, m.copper, MAT_METAL);
  fillBox(g, 197, 53, 42, 231, 54, 43, m.copper, MAT_METAL);
  fillBox(g, 197, 53, 107, 231, 54, 108, m.copper, MAT_METAL);

  // Northeast Conservatory Irrigation Rainwater Cistern (x = 204, z = 30)
  stampCooperedRainCistern(g, { cx: 204, cz: 30, radius: 7, plinthTopY: GRADE + 5, tankTopY: GRADE + 25, tapDirX: 1, tapDirZ: 0, m });
  fillBox(g, b + 3, plate - 3, c - 6, b + 6, gY, c - 3, m.brass, MAT_METAL);
  fillBox(g, b + 3, 56, c - 3, b + 4, plate - 3, c - 2, m.copper, MAT_METAL);
  for (let py = 62; py <= 104; py += 20) {
    fillBox(g, b, py, c - 2, b + 3, py + 1, c, m.iron, MAT_METAL);
  }
  strand(g, [[b + 4, 56, c - 2], [184, 48, 28], [203, 40, 30]], m.copper, 0, MAT_METAL);

  // Northwest Rear Tea-Garden Rainwater Cistern (x = 26, z = 20)
  stampCooperedRainCistern(g, { cx: 26, cz: 20, radius: 5, plinthTopY: GRADE + 4, tankTopY: GRADE + 22, tapDirX: 0, tapDirZ: -1, m });
  fillBox(g, a - 6, plate - 3, c - 6, a - 3, gY, c - 3, m.brass, MAT_METAL);
  fillBox(g, a + 2, 36, c - 3, a + 3, plate - 3, c - 2, m.copper, MAT_METAL);
  for (let py = 46; py <= 98; py += 24) {
    fillBox(g, a + 1, py, c - 3, a + 4, py + 1, c, m.iron, MAT_METAL);
  }

  // Re-assert clear front portal & prune any stray 1-voxel diagonal strand artifacts
  clearBox(g, mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorTopY, d + 4);
  g.pruneFloatingVoxels({ policy: 'ground' });

  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xcff2ea,
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMode: 'procedural',
    facadePlan,
    interiorMeta,
    glassPanes,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.875,10,9.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.55,"hz":3.9,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":5.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":4.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":5.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4569,"y":0.75,"z":0.0234},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4569,"y":0.75,"z":-0.7266},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4569,"y":0.75,"z":0.0234},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4569,"y":0.75,"z":-0.1719},"yaw":3.1416},"contactLocal":{"position":{"x":1.4569,"y":0.75,"z":-0.8719},"yaw":3.1416},"exitLocal":{"position":{"x":1.4569,"y":0.75,"z":-0.1719},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,4.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4569,0.75,-0.7266],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4569,0.75,-0.8719],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
