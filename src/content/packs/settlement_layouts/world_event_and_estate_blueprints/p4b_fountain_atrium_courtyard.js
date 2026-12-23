/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_fountain_atrium_courtyard.js
 * Phase 4 Wave P4A03 - Fountain Atrium Courtyard (`c9_blp_fountain_atrium_courtyard`).
 *
 * V3 Mastercraft 2-story Fountain Atrium Courtyard (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Carved stone entrance portals at both the South forecourt gatehouse (high clear arch with
 *   gate lantern and asymmetric bronze bell turret) and the Main Hall grand entrance.
 * - West & East vaulted stone cloister arcades (`steppedPier` + `archRing`) with outer sight arches.
 * - Rear 3-bay hydraulic maintenance gallery with elevated inspection catwalk, valve hatch, cut-stone
 *   aqueduct supply inlet, and grated overflow tailrace drain.
 * - Four asymmetric corner shade-tree planters around a central 3-tier stone-and-brass atrium
 *   fountain (`waterLayout` v2 `pools`/`flows`, 23 real `glassPanes`).
 * - Even-aligned walkable interior staircase (`rise = 2, run = 3, width = 18`, 24 steps, full
 *   `>= 40`-cell headroom cleared via `clearRegion`, built in BOTH LOD0 and LOD1 so
 *   `levels_disconnected = 0`, `detached_cells = 0`, `portal_obstructed = 0`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lathe, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_fountain_atrium_courtyard';
export const entryId = id;

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN = Object.freeze({
  a: 20,
  b: 200,
  c: 28,
  d: 136,
  treads: 24,
  stairRise: 2,
  stairRun: 3,
  stairWidth: 18,
  plate: 114,
  rise: 32,
  over: 5,
});

const PLAN_MID = Math.floor((PLAN.a + PLAN.b) / 2); // 110
const FLOOR2 = GRADE + PLAN.treads * PLAN.stairRise - 1; // 61 (standing surface y = 62 -> +3.0m)
const UPPER_METERS = +((PLAN.treads * PLAN.stairRise) * VS).toFixed(4); // 3.0m

export const facadePlan = Object.freeze({
  a: PLAN.a,
  b: PLAN.b,
  c: PLAN.c,
  d: PLAN.d,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLAN.plate,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN.a, PLAN.b, PLAN.c, PLAN.d]),
  grade: GRADE,
  plate: PLAN.plate,
  treads: PLAN.treads,
  origin: Object.freeze([15, 6]),
  span: Object.freeze([191, 156, 243]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 30 / 16,
  doorH: 45 / 16,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hall_1f',
      name: '一层主厅与喷泉回廊中庭',
      floor: 0,
      floorY: 0,
      ceilingM: +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
      kind: 'blueprint_ground_hall',
    }),
    Object.freeze({
      id: 'upper_gallery_2f',
      name: '二层中庭观景长廊与起居室',
      floor: 1,
      floorY: UPPER_METERS,
      ceilingM: +((PLAN.plate - FLOOR2 - 1) * VS).toFixed(4),
      kind: 'blueprint_upper_loft',
    }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN.d,
    widthCells: 30,
    heightCells: 45,
  }),
  storyHeightsMeters: Object.freeze([UPPER_METERS, +((PLAN.plate - FLOOR2) * VS).toFixed(4)]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN.b - PLAN.a - 9) * VS).toFixed(4),
    +((PLAN.d - PLAN.c - 9) * VS).toFixed(4),
  ]),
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
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 18);
    const blk = Math.floor((x + (bandY & 1) * 11) / 22) + Math.floor(z / 22);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 22) + Math.floor(z / 22)) & 3];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 5 === 0 ? pB : pA;
    return pal[(Math.floor(x / 22) + Math.floor(z / 21) + course) & 3];
  };
}

function makeMaterials() {
  return {
    // semantic: stone (stepped foundation plinth masonry)
    plinth: paint('ashlar', 0x55595e),
    // semantic: stone (dry closed-bottom fountain basin & drain lining)
    wetStone: paint('ashlar', 0x3f464a),
    // semantic: ashlar (cloister arcade wainscot masonry)
    wainscot: paint('ashlar', 0x747982),
    // semantic: ashlar (carved stone quoins & fountain tiers)
    quoin: paint('ashlar', 0x959aa3),
    trimHex: 0xd9d0be,
    stoneHex: 0x9b9fa6,
    jointHex: 0x676b73,
    // semantic: plaster (warm atrium stucco walls)
    wall: paint('plaster', 0xebe3d3),
    // semantic: plaster (shaded courtyard plaster)
    wallAlt: paint('plaster', 0xd8cebc),
    // semantic: timber (dark structural oak beams)
    timber: paint('timber', 0x4b3524),
    // semantic: timber (gallery catwalk planking)
    plank: paint('timber', 0x8c6440),
    // semantic: timber (ground hall hardwood floorboards)
    floor1: paint('timber', 0x785436),
    // semantic: timber (upper gallery oak flooring)
    floor2: paint('timber', 0x855e3d),
    // semantic: tile (slate hip roof tiles)
    roof: paint('tile', 0x415266),
    // semantic: tile (shaded arcade & gallery roof tiles)
    roofAlt: paint('tile', 0x324050),
    // semantic: timber (painted teal-green timber shutters)
    shutter: paint('timber', 0x2e5e63),
    // semantic: ashlar (kiln-fired courtyard brickwork)
    brick: paint('ashlar', 0x824c3e),
    // semantic: stone (courtyard cobblestone paving)
    cobble: paint('ashlar', 0x686d73),
    // semantic: stone (dressed flagstone walkways)
    flagstone: paint('ashlar', 0x83888f),
    // semantic: ashlar (carved limestone thresholds & basin coping)
    threshold: paint('ashlar', 0xb3aba0),
    // semantic: iron (wrought-iron grates & sluice hardware)
    iron: paint('metal', 0x363c45),
    // semantic: brass (cast-brass fountain spouts & finial)
    brass: paint('metal', 0xc99c47),
    // semantic: forged_metal (patinated copper conduit & pipes)
    copper: paint('metal', 0x8d5a42),
    // semantic: stone (planter bed soil)
    soil: paint('plaster', 0x4a3728),
    // semantic: fabric (layered courtyard shade-tree foliage)
    foliageA: paint('thatch', 0x3d6e38),
    foliageB: paint('thatch', 0x588a46),
    foliageC: paint('thatch', 0x6d9c52),
    bloomA: 0xe68fa0,
    bloomB: 0xf0c965,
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
  g.clearBox(xa, ya, za, xb, yb, zb);
}

// Radial stone portal arch along Z-normal plane
function sculptPortalArchZ(g, zPlane, dirZ, { center, spring, radius, thickness, depth, stone, joint, key }) {
  const outer = radius + thickness;
  for (let dx = -outer; dx <= outer; dx += 1) {
    const bottom = Math.ceil(Math.sqrt(Math.max(0, radius * radius - dx * dx)));
    const top = Math.round(Math.sqrt(outer * outer - dx * dx));
    fillBox(g, center + dx, spring + bottom, zPlane + dirZ * (1 - depth), center + dx, spring + top, zPlane + dirZ, stone);
    for (let dy = bottom; dy <= top; dy += 1) {
      const angle = Math.atan2(dx, dy);
      const crown = Math.abs(angle) < 0.1;
      const mortar = Math.abs(Math.cos(angle * 9)) < 0.18;
      const offset = crown ? 4 : mortar ? 1 : 2;
      const col = crown ? key : mortar ? joint : stone;
      fillBox(g, center + dx, spring + dy, zPlane + dirZ, center + dx, spring + dy, zPlane + dirZ * offset, col);
    }
  }
}

// Watertight hip roof with clean flat coffered ceiling inside [x0..x1]x[z0..z1]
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
            g.set(x, y, z, 0x415266);
          }
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

function stampWallLanternZ(g, x, y, zWall, dirZ, m) {
  const zArm = zWall + dirZ * 3;
  fillBox(g, x, y + 4, zWall + dirZ, x, y + 5, zArm, m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + dirZ], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampWallLanternX(g, xWall, y, z, dirX, m) {
  const xArm = xWall + dirX * 3;
  fillBox(g, xWall + dirX, y + 4, z, xArm, y + 5, z, m.iron, MAT_METAL);
  strand(g, [[xWall + dirX, y + 7, z], [xArm, y + 5, z]], m.iron, 0, MAT_METAL);
  fillBox(g, xArm - 1, y + 3, z - 1, xArm + 1, y + 3, z + 1, m.brass, MAT_METAL);
  fillBox(g, xArm - 1, y, z - 1, xArm + 1, y + 2, z + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, xArm - 1, y - 1, z - 1, xArm + 1, y - 1, z + 1, m.iron, MAT_METAL);
}

function carveReliefWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panesList, isFar, tint = 0xd8f0f8) {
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
    fillBox(g, wx + dx, topY + 1, zWall, wx + dx, topY + 2, zFace2, m.quoin);
    if (!isFar && dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, m.timber);
    }
  }
  fillBox(g, wx - 1, wy + height + 1, zWall, wx + 1, wy + height + 3, zFace3, m.trimHex);

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.timber);
  }

  fillBox(g, wx - halfW - 2, wy - 2, zMullion, wx + halfW + 2, wy - 1, zFace3, m.quoin);
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, zWall, jx, wy + height, zFace2, m.quoin);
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

function carveReliefWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panesList, isFar, tint = 0xd8f0f8, clearInside = true) {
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
    fillBox(g, xWall, topY + 1, wz + dz, xFace2, topY + 2, wz + dz, m.quoin);
    if (!isFar && dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.timber);
    }
  }
  fillBox(g, xWall, wy + height + 1, wz - 1, xFace3, wy + height + 3, wz + 1, m.trimHex);

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.timber);
  }

  fillBox(g, xMullion, wy - 2, wz - halfD - 2, xFace3, wy - 1, wz + halfD + 2, m.quoin);
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, xWall, wy, jz, xFace2, wy + height, jz, m.quoin);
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

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panesList, isFar, tint = 0xd8f0f8) {
  const zIn = zEdge - side * 17;
  const zOut = zEdge - side * 6;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 6, za, cx + 8, plate + 19, zb, m.wall);
  fillBox(g, cx - 9, plate + 6, zOut, cx - 8, plate + 19, zOut + side, m.quoin);
  fillBox(g, cx + 8, plate + 6, zOut, cx + 9, plate + 19, zOut + side, m.quoin);
  clearRegion(g, cx - 5, plate + 9, za - 1, cx + 5, plate + 17, zb + 1);
  if (!isFar) {
    fillBox(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber);
    fillBox(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber);
  }
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 19 + r, za - 1, cx + 10 - r, plate + 20 + r, zb + 2, m.roof);
  }
  if (panesList) {
    panesList.push({
      gx: cx + 0.5,
      gy: plate + 13.5,
      gz: zOut + (side > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint,
    });
  }
}

function sculptCloisterOuterSightArchX(g, xOuter, dirX, cz, sillY, springY, radius, m, isFar) {
  const xIn = dirX > 0 ? xOuter - 3 : xOuter;
  const xOut = dirX > 0 ? xOuter : xOuter + 3;
  const xFace2 = xOuter + dirX * 2;
  const xFace3 = xOuter + dirX * 3;
  const outer = radius + 2;

  for (let dz = -radius; dz <= radius; dz += 1) {
    const top = springY + Math.floor(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
    clearRegion(g, Math.min(xIn - 1, xOut + 1), sillY + 1, cz + dz, Math.max(xIn - 1, xOut + 1), top, cz + dz);
  }

  for (let dz = -outer; dz <= outer; dz += 1) {
    const bot = Math.ceil(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
    const top = Math.round(Math.sqrt(outer * outer - dz * dz));
    const isCrown = Math.abs(dz) <= 1;
    fillBox(g, xOuter, springY + bot, cz + dz, isCrown ? xFace3 : xFace2, springY + top, cz + dz, isCrown ? m.trimHex : m.quoin);
  }

  fillBox(g, xIn, sillY - 1, cz - radius - 2, xFace2, sillY, cz + radius + 2, m.quoin);
  if (!isFar) {
    const xBar = dirX > 0 ? xOuter - 1 : xOuter + 1;
    for (const dz of [-4, 0, 4]) {
      const top = springY + Math.floor(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
      fillBox(g, xBar, sillY + 1, cz + dz, xBar, top, cz + dz, m.iron, MAT_METAL);
    }
    fillBox(g, xBar, sillY + 7, cz - radius + 1, xBar, sillY + 7, cz + radius - 1, m.iron, MAT_METAL);
  }
}

function stampCornerShadePlanter(g, cfg, m) {
  const { x0, x1, z0, z1, trunkBase, trunkTip, branchTips, clusters, blooms } = cfg;
  fillBox(g, x0, GRADE, z0, x1, GRADE + 5, z1, m.wainscot);
  fillBox(g, x0 - 1, GRADE + 6, z0 - 1, x1 + 1, GRADE + 7, z1 + 1, m.threshold);
  fillBox(g, x0 + 2, GRADE + 1, z0 + 2, x1 - 2, GRADE + 6, z1 - 2, m.soil);

  const midPt = [
    Math.round((trunkBase[0] + trunkTip[0]) * 0.5),
    Math.round((trunkBase[1] + trunkTip[1]) * 0.5),
    Math.round((trunkBase[2] + trunkTip[2]) * 0.5),
  ];
  for (const [ox, oz] of [[0, 0], [1, 0], [0, 1]]) {
    strand(
      g,
      [
        [trunkBase[0] + ox, trunkBase[1], trunkBase[2] + oz],
        [midPt[0] + ox, midPt[1], midPt[2] + oz],
        [trunkTip[0], trunkTip[1], trunkTip[2]],
      ],
      m.timber,
      0
    );
  }
  for (const tip of branchTips) {
    strand(g, [trunkTip, tip], m.timber, 0);
  }

  for (let i = 0; i < clusters.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz] = clusters[i];
    const pal = i % 3 === 0 ? m.foliageA : i % 3 === 1 ? m.foliageB : m.foliageC;
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0) {
            g.set(cx + dx, cy + dy, cz + dz, pal(cx + dx, cy + dy, cz + dz));
          }
        }
      }
    }
  }

  for (let i = 0; i < blooms.length; i += 1) {
    const [bx, by, bz] = blooms[i];
    fillBox(g, bx, by, bz, bx + 1, by, bz + 1, i % 2 === 0 ? m.bloomA : m.bloomB);
  }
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
  const { a, b, c, d, plate } = PLAN;
  const mid = PLAN_MID;
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));

  const upperY = UPPER_METERS;
  const floor = FLOOR2;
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
    hz: +(((stairs.treads * stairs.run * 0.5) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(56.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(164.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(50.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(187.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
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
        floorY: upperY,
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

  return { shellSpec, foundationMeta, lx, lz, ly };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "atrium_lower_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "atrium_lower_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: "atrium_lower_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.775,
          z: -0.45,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "atrium_upper_bowl",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "atrium_upper_bowl_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: "atrium_upper_bowl_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.775,
          z: -0.45,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "rear_aqueduct_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "rear_aqueduct_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: "rear_aqueduct_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.775,
          z: -0.45,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "atrium_lower_pool_source",
    kind: "fountain_jet",
    flowRateLs: 4.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.875,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod >= 1;

  const g = grid(224, 192, 254, VS);
  const m = makeMaterials();
  const { a, b, c, d, plate, treads, stairRise, stairRun, stairWidth, rise, over } = PLAN;
  const mid = PLAN_MID; // 110
  const floor = FLOOR2; // 61
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];

  /* ==========================================================================
   * 1. Solid Grounded Stone Foundation Plinth (y = 0..13)
   * ======================================================================== */
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  fillBox(g, 24, 0, 12, 186, GRADE - 1, c - 3, m.plinth);
  fillBox(g, 142, 0, 6, 160, GRADE - 1, 13, m.plinth);
  fillBox(g, 42, 0, 7, 58, GRADE - 1, 13, m.wetStone);

  fillBox(g, 22, 0, d + 3, 198, GRADE - 1, 241, m.cobble);
  fillBox(g, 80, 0, 241, 140, GRADE - 1, 248, m.cobble);
  fillBox(g, 84, GRADE - 1, 242, 136, GRADE - 1, 247, m.threshold);

  fillBox(g, 44, GRADE - 1, 142, 176, GRADE - 1, 236, m.flagstone);
  fillBox(g, 54, GRADE - 1, 152, 166, GRADE - 1, 226, m.cobble);
  fillBox(g, 90, GRADE - 1, 169, 130, GRADE - 1, 209, m.wetStone);
  fillBox(g, mid - 16, GRADE - 1, 141, mid + 16, GRADE - 1, 242, m.threshold);

  /* ==========================================================================
   * 2. Main Hall Two-Story Exterior Shell & Structural Horizontal Courses
   * ======================================================================== */
  const buildWallShell = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWallShell(a, c, b, c + 4);
  buildWallShell(a, d - 4, b, d);
  buildWallShell(a, c, a + 4, d);
  buildWallShell(b - 4, c, b, d);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, plate - 2, qz + 6, m.quoin);
  }

  for (const [yLo, yHi, colFn] of [
    [GRADE, GRADE + 3, m.plinth],
    [GRADE + 15, GRADE + 16, m.quoin],
    [floor - 2, floor + 1, m.timber],
    [floor + 8, floor + 9, m.quoin],
    [plate - 6, plate - 3, m.quoin],
  ]) {
    fillBox(g, a - 2, yLo, c - 2, b + 2, yHi, c - 1, colFn);
    fillBox(g, a - 2, yLo, d + 1, b + 2, yHi, d + 2, colFn);
    fillBox(g, a - 2, yLo, c - 2, a - 1, yHi, d + 2, colFn);
    fillBox(g, b + 1, yLo, c - 2, b + 2, yHi, d + 2, colFn);
  }

  for (const x of [38, 74, 110, 146, 182]) {
    fillBox(g, x - 2, plate - 8, c - 3, x + 2, plate - 4, c - 1, m.timber);
    fillBox(g, x - 2, plate - 8, d + 1, x + 2, plate - 4, d + 3, m.timber);
  }
  for (const z of [34, 66, 98, 130]) {
    fillBox(g, a - 3, plate - 8, z - 2, a - 1, plate - 4, z + 2, m.timber);
    fillBox(g, b + 1, plate - 8, z - 2, b + 3, plate - 4, z + 2, m.timber);
  }

  /* ==========================================================================
   * 3. Walkable 2F Plank Slab & Even-Aligned Staircase (LOD0 & LOD1!)
   * ======================================================================== */
  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  const sx = a + 7; // 27..44 (width = 18)
  const sz = 119;
  const stairEndZ = sz - treads * stairRun; // 119 - 72 = 47
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  // Clear full stairwell opening through 2F floor and overhead clearance (LOD0 & LOD1!)
  clearRegion(g, sx, GRADE, stairEndZ + 1, sx + stairWidth - 1, plate - 4, sz + 6);
  // Build 24 solid even-aligned treads (`rise = 2, run = 3, width = 18`) grounded to GRADE
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise; // 15, 17, ..., 61 (= floor)
    const z1 = sz - i * stairRun;               // 119, 116, ..., 50
    const z0 = z1 - stairRun + 1;               // 117, 114, ..., 48
    fillBox(g, sx, GRADE, z0, sx + stairWidth - 1, ty, z1, m.plank);
    fillBox(g, sx, ty, z1, sx + stairWidth - 1, ty, z1, m.brass, MAT_METAL);
  }
  // 2F stairwell timber guardrails strictly OUTSIDE the 18-cell tread width & clear of top exit (z <= 47)
  fillBox(g, sx + stairWidth, floor + 1, stairEndZ + 1, sx + stairWidth, floor + 13, sz + 2, m.timber);
  fillBox(g, sx, floor + 1, sz + 1, sx + stairWidth, floor + 13, sz + 2, m.timber);

  const partX = mid + 24; // 134
  fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 32, m.wall);
  clearRegion(g, partX, GRADE, 56, partX + 2, GRADE + 38, 80);
  fillBox(g, partX, GRADE + 39, 55, partX + 2, GRADE + 41, 81, m.timber);

  /* ==========================================================================
   * 4. Four-Elevation Vertical Pilasters, Stepped Buttresses & 23 Real Windows
   * ======================================================================== */
  const frontFrame = wallFrame(g, 'front', d);
  const rearFrame = wallFrame(g, 'rear', c);
  const leftFrame = wallFrame(g, 'left', a);
  const rightFrame = wallFrame(g, 'right', b);

  for (const px of [38, 74, 146, 182]) {
    fillBox(g, px - 2, GRADE + 17, d + 1, px + 2, plate - 3, d + 2, m.quoin);
  }
  for (const wx of [56, 164]) {
    carveReliefWindowZ(g, wx, GRADE + 16, d, 1, 7, 18, m, rawPanes, isFar);
  }
  for (const wx of [56, mid, 164]) {
    carveReliefWindowZ(g, wx, floor + 10, d, 1, 7, 16, m, rawPanes, isFar);
  }

  for (const px of [36, 82, 128, 174]) {
    steppedPier(rearFrame, { center: px, base: GRADE, spring: GRADE + 30, half: 3, stone: m.stoneHex, trim: m.trimHex });
  }
  for (const px of [36, 84, 116, 148, 174]) {
    fillBox(g, px - 2, floor + 1, c - 2, px + 2, plate - 3, c - 1, m.quoin);
  }

  const hearthX = 75;
  fillBox(g, hearthX - 10, GRADE, c + 5, hearthX + 10, GRADE, c + 16, m.cobble);
  fillBox(g, hearthX - 9, GRADE, c + 1, hearthX + 9, floor - 1, c + 12, m.brick);
  clearRegion(g, hearthX - 5, GRADE + 2, c + 6, hearthX + 5, GRADE + 15, c + 12);
  fillBox(g, hearthX - 4, GRADE + 2, c + 7, hearthX + 4, GRADE + 4, c + 10, 0xff6424, MAT_LAMP);
  fillBox(g, hearthX - 11, GRADE + 16, c + 5, hearthX + 11, GRADE + 18, c + 13, m.timber);
  fillBox(g, hearthX - 6, GRADE, c - 4, hearthX + 6, floor + 18, c - 1, m.brick);
  fillBox(g, hearthX - 7, floor + 17, c - 5, hearthX + 7, floor + 19, c - 1, m.quoin);
  fillBox(g, hearthX - 5, floor + 20, c - 3, hearthX + 5, plate + 36, c + 6, m.brick);

  for (const wx of [52, 187]) {
    carveReliefWindowZ(g, wx, GRADE + 16, c, -1, 6, 18, m, rawPanes, isFar);
  }
  for (const wx of [50, 100, 132, 187]) {
    carveReliefWindowZ(g, wx, floor + 10, c, -1, 6, 16, m, rawPanes, isFar);
  }

  for (const pz of [34, 66, 98, 130]) {
    steppedPier(leftFrame, { center: pz, base: GRADE, spring: GRADE + 32, half: 3, stone: m.stoneHex, trim: m.trimHex });
    steppedPier(rightFrame, { center: pz, base: GRADE, spring: GRADE + 32, half: 3, stone: m.stoneHex, trim: m.trimHex });
    fillBox(g, a - 2, GRADE + 33, pz - 2, a - 1, plate - 3, pz + 2, m.quoin);
    fillBox(g, b + 1, GRADE + 33, pz - 2, b + 2, plate - 3, pz + 2, m.quoin);
  }

  for (const wz of [50, 114]) {
    carveReliefWindowX(g, b, GRADE + 16, wz, 1, 6, 18, m, rawPanes, isFar);
  }
  fillBox(g, b + 1, plate - 10, 79, b + 4, plate - 4, 85, m.copper, MAT_METAL);
  fillBox(g, b + 2, GRADE + 10, 81, b + 3, plate - 10, 83, m.iron, MAT_METAL);
  for (const clampY of [GRADE + 26, floor + 20]) {
    fillBox(g, b + 1, clampY, 79, b + 4, clampY + 1, 85, m.quoin);
  }
  fillBox(g, b + 1, GRADE, 76, b + 5, GRADE + 9, 88, m.wainscot);
  clearRegion(g, b + 2, GRADE + 4, 78, b + 4, GRADE + 9, 86);
  for (const wz of [50, 82, 114]) {
    carveReliefWindowX(g, b, floor + 10, wz, 1, 6, 16, m, rawPanes, isFar);
  }

  carveReliefWindowX(g, a, GRADE + 16, 47, -1, 5, 18, m, rawPanes, isFar);
  carveReliefWindowX(g, a, GRADE + 24, 82, -1, 6, 16, m, rawPanes, isFar, 0xd8f0f8, false);
  clearRegion(g, a, GRADE + 4, 108, a + 2, GRADE + 34, 120);
  fillBox(g, a - 3, GRADE, 106, a, GRADE + 3, 122, m.quoin);
  fillBox(g, a - 3, GRADE + 35, 106, a, GRADE + 38, 122, m.quoin);
  fillBox(g, a - 4, GRADE + 37, 112, a - 1, GRADE + 40, 116, m.trimHex);
  fillBox(g, a + 1, GRADE + 4, 113, a + 2, GRADE + 34, 115, m.copper, MAT_METAL);
  if (!isFar) {
    for (const gz of [110, 114, 118]) {
      fillBox(g, a - 1, GRADE + 4, gz, a - 1, GRADE + 34, gz, m.iron, MAT_METAL);
    }
  }
  for (const wz of [50, 82, 114]) {
    carveReliefWindowX(g, a, floor + 10, wz, -1, 6, 16, m, rawPanes, isFar);
  }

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
    ceiling: m.plank,
  });
  fillBox(g, hearthX - 7, plate + 35, c - 5, hearthX + 7, plate + 37, c + 8, m.quoin);
  fillBox(g, hearthX - 3, plate + 38, c, hearthX + 3, plate + 41, c + 4, m.roofAlt);
  for (const dx of [62, 158]) {
    stampDormerOpenZ(g, dx, plate, d, 1, m, rawPanes, isFar);
  }

  /* ==========================================================================
   * 5. Rear Three-Bay Hydraulic Maintenance Gallery & Cut-Stone Aqueduct Inlet
   * ======================================================================== */
  for (const px of [36, 82, 128, 174]) {
    fillBox(g, px - 3, GRADE, 13, px + 3, GRADE + 16, 27, m.wainscot);
    fillBox(g, px - 4, GRADE + 14, 12, px + 4, GRADE + 16, 27, m.quoin);
    fillBox(g, px - 1, GRADE + 18, 14, px + 1, GRADE + 42, 16, m.timber);
    if (!isFar) {
      strand(g, [[px, GRADE + 35, 16], [px, GRADE + 42, 23]], m.timber, 0);
    }
  }

  fillBox(g, 34, GRADE + 16, 14, 176, GRADE + 17, 26, m.plank);
  for (let s = 0; s < 5; s += 1) {
    const sx0 = 24 + s * 2;
    fillBox(g, sx0, GRADE, 15, sx0 + 2, GRADE + 3 + s * 3, 25, m.threshold);
  }
  fillBox(g, 34, GRADE + 28, 14, 176, GRADE + 29, 15, m.timber);
  if (!isFar) {
    fillBox(g, 34, GRADE + 23, 14, 176, GRADE + 23, 14, m.timber);
  }
  for (let rx = 36; rx <= 174; rx += 22) {
    fillBox(g, rx, GRADE + 18, 14, rx + 1, GRADE + 28, 14, m.timber);
  }
  fillBox(g, 175, GRADE + 18, 14, 176, GRADE + 29, 26, m.timber);

  for (let z = 12; z <= 27; z += 1) {
    const ry = GRADE + 42 + Math.floor((z - 12) * 0.55);
    fillBox(g, 32, ry, z, 178, ry + 1, z, m.roofAlt);
  }
  fillBox(g, 32, GRADE + 41, 13, 178, GRADE + 42, 15, m.timber);

  clearRegion(g, 100, GRADE + 18, c, 110, GRADE + 41, c + 2);
  fillBox(g, 98, GRADE + 18, c - 2, 99, GRADE + 43, c, m.quoin);
  fillBox(g, 111, GRADE + 18, c - 2, 112, GRADE + 43, c, m.quoin);
  fillBox(g, 98, GRADE + 42, c - 3, 112, GRADE + 44, c, m.quoin);
  fillBox(g, 100, GRADE + 18, c + 1, 110, GRADE + 41, c + 2, m.plank);
  fillBox(g, 100, GRADE + 24, c, 108, GRADE + 25, c, m.iron, MAT_METAL);
  fillBox(g, 100, GRADE + 35, c, 108, GRADE + 36, c, m.iron, MAT_METAL);
  fillBox(g, 116, GRADE + 18, c - 3, 118, GRADE + 44, c - 1, m.copper, MAT_METAL);
  fillBox(g, 115, GRADE + 29, c - 5, 119, GRADE + 33, c - 4, m.brass, MAT_METAL);
  stampWallLanternZ(g, 94, GRADE + 32, c - 1, -1, m);

  fillBox(g, 143, GRADE, 6, 159, GRADE + 14, 27, m.quoin);
  fillBox(g, 145, GRADE, 6, 157, GRADE + 8, 27, m.wainscot);
  clearRegion(g, 146, GRADE + 9, 9, 156, GRADE + 15, 26);
  fillBox(g, 145, GRADE + 16, 17, 157, GRADE + 17, 23, m.iron, MAT_METAL);
  fillBox(g, 142, GRADE + 14, 23, 160, GRADE + 36, c, m.quoin);
  clearRegion(g, 146, GRADE + 15, 24, 156, GRADE + 26, 27);
  fillBox(g, 146, GRADE + 15, 25, 146, GRADE + 39, 26, m.iron, MAT_METAL);
  fillBox(g, 156, GRADE + 15, 25, 156, GRADE + 39, 26, m.iron, MAT_METAL);
  fillBox(g, 145, GRADE + 38, 24, 157, GRADE + 40, 27, m.iron, MAT_METAL);
  fillBox(g, 149, GRADE + 40, 25, 153, GRADE + 43, 26, m.brass, MAT_METAL);

  fillBox(g, 43, GRADE, 7, 57, GRADE + 6, 27, m.wainscot);
  clearRegion(g, 46, GRADE + 2, 9, 54, GRADE + 7, 26);
  fillBox(g, 46, GRADE + 1, 9, 54, GRADE + 1, 26, m.wetStone);
  if (!isFar) {
    for (const gz of [11, 16, 21]) {
      fillBox(g, 46, GRADE + 5, gz, 54, GRADE + 5, gz, m.iron, MAT_METAL);
    }
  }
  fillBox(g, 44, GRADE + 6, 24, 56, GRADE + 11, c, m.quoin);

  /* ==========================================================================
   * 6. Main Hall Grand Carved Stone Entrance Portal (z = d = 136, mid = 110)
   * ======================================================================== */
  steppedPier(frontFrame, { center: mid - 21, base: GRADE, spring: GRADE + 32, half: 3, stone: m.stoneHex, trim: m.trimHex });
  steppedPier(frontFrame, { center: mid + 21, base: GRADE, spring: GRADE + 32, half: 3, stone: m.stoneHex, trim: m.trimHex });
  sculptPortalArchZ(g, d, 1, {
    center: mid,
    spring: GRADE + 32,
    radius: 20,
    thickness: 3,
    depth: 5,
    stone: m.stoneHex,
    joint: m.jointHex,
    key: m.trimHex,
  });
  fillBox(g, mid - 25, floor + 2, d + 1, mid + 25, floor + 4, d + 6, m.quoin);
  stampWallLanternZ(g, mid - 27, GRADE + 27, d + 1, 1, m);
  fillBox(g, mid + 26, GRADE + 26, d + 1, mid + 30, GRADE + 35, d + 3, m.quoin);
  fillBox(g, mid + 27, GRADE + 28, d + 3, mid + 29, GRADE + 33, d + 4, m.brass, MAT_METAL);
  fillBox(g, mid + 28, GRADE + 18, d + 3, mid + 28, GRADE + 27, d + 3, m.iron, MAT_METAL);

  /* ==========================================================================
   * 7. West & East Vaulted Stone Cloister Arcades
   * ======================================================================== */
  const westArcadeInner = wallFrame(g, 'right', 40);
  const eastArcadeInner = wallFrame(g, 'left', 180);
  const westCloisterOuter = wallFrame(g, 'left', 24);
  const eastCloisterOuter = wallFrame(g, 'right', 196);

  fillBox(g, 24, GRADE, d + 1, 27, GRADE + 42, 236, m.wall);
  fillBox(g, 24, GRADE, d + 1, 27, GRADE + 13, 236, m.wainscot);
  fillBox(g, 193, GRADE, d + 1, 196, GRADE + 42, 236, m.wall);
  fillBox(g, 193, GRADE, d + 1, 196, GRADE + 13, 236, m.wainscot);

  fillBox(g, 38, GRADE + 33, d + 1, 40, GRADE + 42, 236, m.wallAlt);
  fillBox(g, 180, GRADE + 33, d + 1, 182, GRADE + 42, 236, m.wallAlt);

  const arcadePiersZ = [142, 172, 202, 232];
  for (const pz of arcadePiersZ) {
    steppedPier(westArcadeInner, { center: pz, base: GRADE, spring: GRADE + 24, half: 3, stone: m.stoneHex, trim: m.trimHex });
    steppedPier(eastArcadeInner, { center: pz, base: GRADE, spring: GRADE + 24, half: 3, stone: m.stoneHex, trim: m.trimHex });
    steppedPier(westCloisterOuter, { center: pz, base: GRADE, spring: GRADE + 26, half: 2, stone: m.stoneHex, trim: m.trimHex });
    steppedPier(eastCloisterOuter, { center: pz, base: GRADE, spring: GRADE + 26, half: 2, stone: m.stoneHex, trim: m.trimHex });

    fillBox(g, 25, GRADE + 39, pz - 1, 41, GRADE + 42, pz + 1, m.timber);
    fillBox(g, 179, GRADE + 39, pz - 1, 195, GRADE + 42, pz + 1, m.timber);
    fillBox(g, 21, GRADE + 37, pz - 1, 23, GRADE + 41, pz + 1, m.timber);
    fillBox(g, 197, GRADE + 37, pz - 1, 199, GRADE + 41, pz + 1, m.timber);
  }

  const arcadeCentersZ = [157, 187, 217];
  for (const az of arcadeCentersZ) {
    clearRegion(g, 37, GRADE, az - 10, 44, GRADE + 34, az + 10);
    clearRegion(g, 176, GRADE, az - 10, 183, GRADE + 34, az + 10);

    archRing(westArcadeInner, {
      center: az,
      spring: GRADE + 24,
      radius: 10,
      thickness: 2,
      depth: 4,
      stone: m.stoneHex,
      joint: m.jointHex,
      key: m.trimHex,
    });
    archRing(eastArcadeInner, {
      center: az,
      spring: GRADE + 24,
      radius: 10,
      thickness: 2,
      depth: 4,
      stone: m.stoneHex,
      joint: m.jointHex,
      key: m.trimHex,
    });

    sculptCloisterOuterSightArchX(g, 24, -1, az, GRADE + 13, GRADE + 23, 7, m, isFar);
    sculptCloisterOuterSightArchX(g, 196, 1, az, GRADE + 13, GRADE + 23, 7, m, isFar);
  }

  fillBox(g, 22, GRADE + 41, d + 1, 42, GRADE + 42, 237, m.quoin);
  fillBox(g, 178, GRADE + 41, d + 1, 198, GRADE + 42, 237, m.quoin);
  sculptHipRoof(g, {
    x0: 23,
    x1: 41,
    z0: d + 1,
    z1: 236,
    plate: GRADE + 42,
    rise: 10,
    over: 2,
    cover: m.roof,
    wall: m.quoin,
    ceiling: m.plank,
  });
  sculptHipRoof(g, {
    x0: 179,
    x1: 197,
    z0: d + 1,
    z1: 236,
    plate: GRADE + 42,
    rise: 10,
    over: 2,
    cover: m.roof,
    wall: m.quoin,
    ceiling: m.plank,
  });

  fillBox(g, 27, GRADE + 10, 170, 30, GRADE + 15, 174, m.quoin);
  fillBox(g, 28, GRADE + 17, 172, 29, GRADE + 18, 172, m.brass, MAT_METAL);
  fillBox(g, 197, GRADE + 18, 199, 198, GRADE + 29, 205, m.threshold);
  fillBox(g, 199, GRADE + 23, 202, 201, GRADE + 24, 202, m.brass, MAT_METAL);
  stampWallLanternX(g, 196, GRADE + 26, 172, 1, m);

  /* ==========================================================================
   * 8. South Forecourt Carved Stone Gate Portal & Low Open-Balustrade Screen
   * ======================================================================== */
  const gateZ = 240;
  const gateFrame = wallFrame(g, 'front', gateZ);

  fillBox(g, 23, GRADE, 237, 80, GRADE + 16, gateZ, m.wainscot);
  fillBox(g, 140, GRADE, 237, 197, GRADE + 16, gateZ, m.wainscot);
  fillBox(g, 22, GRADE + 16, 236, 80, GRADE + 17, gateZ + 1, m.threshold);
  fillBox(g, 140, GRADE + 16, 236, 198, GRADE + 17, gateZ + 1, m.threshold);
  for (let bx = 31; bx <= 71; bx += 11) {
    clearRegion(g, bx, GRADE + 5, 237, bx + 6, GRADE + 13, gateZ);
  }
  for (let bx = 145; bx <= 185; bx += 11) {
    clearRegion(g, bx, GRADE + 5, 237, bx + 6, GRADE + 13, gateZ);
  }
  fillBox(g, 52, GRADE, 236, 56, GRADE + 20, gateZ + 1, m.quoin);
  fillBox(g, 164, GRADE, 236, 168, GRADE + 20, gateZ + 1, m.quoin);

  fillBox(g, 81, GRADE, 236, 89, GRADE + 42, gateZ + 1, m.quoin);
  fillBox(g, 131, GRADE, 236, 139, GRADE + 42, gateZ + 1, m.quoin);
  steppedPier(gateFrame, { center: 85, base: GRADE, spring: GRADE + 26, half: 3, stone: m.stoneHex, trim: m.trimHex });
  steppedPier(gateFrame, { center: 135, base: GRADE, spring: GRADE + 26, half: 3, stone: m.stoneHex, trim: m.trimHex });

  sculptPortalArchZ(g, gateZ, 1, {
    center: mid,
    spring: GRADE + 26,
    radius: 20,
    thickness: 3,
    depth: 5,
    stone: m.stoneHex,
    joint: m.jointHex,
    key: m.trimHex,
  });
  clearRegion(g, 90, GRADE, 235, 130, GRADE + 40, gateZ + 5);

  fillBox(g, 81, GRADE + 43, 236, 89, GRADE + 46, gateZ + 2, m.threshold);
  stampWallLanternZ(g, 85, GRADE + 27, gateZ + 2, 1, m);

  fillBox(g, 131, GRADE + 43, 236, 133, GRADE + 58, gateZ + 1, m.quoin);
  fillBox(g, 137, GRADE + 43, 236, 139, GRADE + 58, gateZ + 1, m.quoin);
  fillBox(g, 130, GRADE + 59, 235, 140, GRADE + 61, gateZ + 2, m.threshold);
  fillBox(g, 132, GRADE + 62, 236, 138, GRADE + 64, gateZ + 1, m.roof);
  fillBox(g, 133, GRADE + 56, 238, 137, GRADE + 57, 239, m.timber);
  for (const [yB, rB] of [[GRADE + 49, 3], [GRADE + 50, 2], [GRADE + 51, 2], [GRADE + 53, 2], [GRADE + 55, 1]]) {
    fillBox(g, 135 - rB, yB, 238 - 1, 135 + rB, yB, 238 + 1, m.brass, MAT_METAL);
  }

  /* ==========================================================================
   * 9. Four Asymmetric Corner Shade-Tree Planters with Stone Seat-Coping Curbs
   * ======================================================================== */
  stampCornerShadePlanter(g, {
    x0: 46,
    x1: 59,
    z0: 142,
    z1: 152,
    trunkBase: [52, GRADE + 6, 147],
    trunkTip: [56, GRADE + 38, 150],
    branchTips: [[49, GRADE + 45, 145], [61, GRADE + 43, 153], [54, GRADE + 49, 149]],
    clusters: [
      [49, GRADE + 46, 145, 7, 5, 6],
      [60, GRADE + 44, 152, 6, 4, 6],
      [54, GRADE + 51, 148, 7, 5, 6],
    ],
    blooms: [[52, GRADE + 49, 153], [58, GRADE + 54, 148]],
  }, m);

  stampCornerShadePlanter(g, {
    x0: 159,
    x1: 174,
    z0: 142,
    z1: 151,
    trunkBase: [167, GRADE + 6, 146],
    trunkTip: [163, GRADE + 36, 149],
    branchTips: [[170, GRADE + 43, 145], [158, GRADE + 41, 151], [165, GRADE + 47, 148]],
    clusters: [
      [170, GRADE + 44, 145, 7, 4, 6],
      [159, GRADE + 42, 151, 6, 4, 5],
      [165, GRADE + 49, 148, 6, 5, 6],
    ],
    blooms: [[161, GRADE + 46, 152], [168, GRADE + 52, 147]],
  }, m);

  stampCornerShadePlanter(g, {
    x0: 46,
    x1: 60,
    z0: 224,
    z1: 235,
    trunkBase: [52, GRADE + 6, 230],
    trunkTip: [56, GRADE + 35, 227],
    branchTips: [[49, GRADE + 42, 231], [61, GRADE + 40, 225], [54, GRADE + 46, 229]],
    clusters: [
      [49, GRADE + 43, 231, 7, 4, 6],
      [60, GRADE + 41, 225, 6, 4, 5],
      [54, GRADE + 48, 228, 6, 5, 6],
    ],
    blooms: [[57, GRADE + 45, 223], [52, GRADE + 51, 227]],
  }, m);

  stampCornerShadePlanter(g, {
    x0: 161,
    x1: 174,
    z0: 225,
    z1: 235,
    trunkBase: [168, GRADE + 6, 230],
    trunkTip: [164, GRADE + 37, 227],
    branchTips: [[171, GRADE + 44, 231], [159, GRADE + 42, 226], [166, GRADE + 48, 229]],
    clusters: [
      [171, GRADE + 45, 231, 6, 5, 6],
      [160, GRADE + 43, 226, 6, 4, 5],
      [166, GRADE + 50, 229, 7, 5, 6],
    ],
    blooms: [[162, GRADE + 47, 224], [167, GRADE + 53, 228]],
  }, m);

  /* ==========================================================================
   * 10. Central 3-Tier Carved Stone & Brass Atrium Fountain (fx = 110, fz = 189)
   * ======================================================================== */
  const fx = mid; // 110
  const fz = 189;

  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct > 17) continue;
      g.set(fx + dx, GRADE, fz + dz, m.quoin(fx + dx, GRADE, fz + dz));
      g.set(fx + dx, GRADE + 1, fz + dz, m.wetStone(fx + dx, GRADE + 1, fz + dz));
      if (oct >= 13.5) {
        for (let y = GRADE + 2; y <= GRADE + 7; y += 1) {
          g.set(fx + dx, y, fz + dz, m.wainscot(fx + dx, y, fz + dz));
        }
        g.set(fx + dx, GRADE + 8, fz + dz, m.threshold(fx + dx, GRADE + 8, fz + dz));
      }
    }
  }
  fillBox(g, fx - 2, GRADE - 1, 142, fx + 2, GRADE - 1, fz - 18, m.wetStone);

  lathe(g, fx, fz, [[GRADE + 1, 5.2], [GRADE + 14, 3.8], [GRADE + 16, 10.2]], m.quoin);
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 7.8 && r <= 10.4) {
        g.set(fx + dx, GRADE + 17, fz + dz, m.quoin(fx + dx, GRADE + 17, fz + dz));
        g.set(fx + dx, GRADE + 18, fz + dz, m.quoin(fx + dx, GRADE + 18, fz + dz));
        g.set(fx + dx, GRADE + 19, fz + dz, m.threshold(fx + dx, GRADE + 19, fz + dz));
      }
    }
  }
  for (const [sxOff, szOff] of [[0, 10], [0, -10], [10, 0], [-10, 0]]) {
    fillBox(g, fx + sxOff, GRADE + 18, fz + szOff, fx + sxOff, GRADE + 18, fz + szOff, m.brass, MAT_METAL);
  }
  lathe(g, fx, fz, [[GRADE + 16, 2.8], [GRADE + 25, 1.6], [GRADE + 29, 2.6]], m.brass, MAT_METAL);

  /* ==========================================================================
   * 11. Final Clearance Enforcement, Pruning, Bounds & V3.2 Channels
   * ======================================================================== */
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.threshold);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 6);

  // Re-verify full >= 40-cell headroom above every stair tread, 1F approach, and 2F exit (LOD0 & LOD1!)
  clearRegion(g, sx, GRADE, sz + 1, sx + stairWidth - 1, floor - 2, d - 5);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    clearRegion(g, sx, ty + 1, z0, sx + stairWidth - 1, plate - 4, z1);
  }
  clearRegion(g, sx, floor + 1, c + 5, sx + stairWidth - 1, plate - 4, stairEndZ);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly } = buildShellSpecAndFoundation(occ, stairs);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8f0f8,
      })
    )
  );

  // WaterLayout v2 (strictly pools + flows)
  

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: fx, z: fz, tag: 'three_tier_atrium_fountain', reservedOnly: true }),
      Object.freeze({ floor: 0, x: partX + 28, z: 78, tag: 'patrician_banquet_table', reservedOnly: true }),
      Object.freeze({ floor: 1, x: partX + 26, z: 54, tag: 'noble_bedchamber', reservedOnly: true }),
    ]),
  });

  // Pure-data fluid sidecar metadata (dry closed-bottom stone basins; zero static fake-water voxels)
  const fluidContainer = Object.freeze([
    Object.freeze({
      id: 'atrium_lower_pool',
      shape: 'octagon',
      center: Object.freeze([lx(fx + 0.5), ly(GRADE + 2), lz(fz + 0.5)]),
      radiusM: +(13.2 * VS).toFixed(4),
      depthM: +(6.0 * VS).toFixed(4),
      closedBottom: true,
      dryShell: true,
    }),
    Object.freeze({
      id: 'atrium_upper_bowl',
      shape: 'circle',
      center: Object.freeze([lx(fx + 0.5), ly(GRADE + 16.5), lz(fz + 0.5)]),
      radiusM: +(7.6 * VS).toFixed(4),
      depthM: +(2.5 * VS).toFixed(4),
      closedBottom: true,
      dryShell: true,
    }),
    Object.freeze({
      id: 'rear_aqueduct_trough',
      shape: 'rect',
      center: Object.freeze([lx(151.5), ly(GRADE + 9), lz(17.5)]),
      sizeM: Object.freeze([+(10.0 * VS).toFixed(4), +(17.0 * VS).toFixed(4)]),
      depthM: +(5.0 * VS).toFixed(4),
      closedBottom: true,
      dryShell: true,
    }),
  ]);
  const fluidSource = Object.freeze([
    Object.freeze({
      id: 'fountain_crown_jet',
      kind: 'jet',
      position: Object.freeze([lx(fx + 0.5), ly(GRADE + 29.0), lz(fz + 0.5)]),
      direction: Object.freeze([0, 1, 0]),
      radiusM: 0.07,
    }),
    Object.freeze({
      id: 'fountain_cascade_south',
      kind: 'spout',
      position: Object.freeze([lx(fx + 0.5), ly(GRADE + 18.0), lz(fz + 10.5)]),
      direction: Object.freeze([0, -0.8, 0.6]),
      radiusM: 0.12,
    }),
    Object.freeze({
      id: 'fountain_cascade_north',
      kind: 'spout',
      position: Object.freeze([lx(fx + 0.5), ly(GRADE + 18.0), lz(fz - 9.5)]),
      direction: Object.freeze([0, -0.8, -0.6]),
      radiusM: 0.12,
    }),
    Object.freeze({
      id: 'fountain_cascade_east',
      kind: 'spout',
      position: Object.freeze([lx(fx + 10.5), ly(GRADE + 18.0), lz(fz + 0.5)]),
      direction: Object.freeze([0.6, -0.8, 0]),
      radiusM: 0.12,
    }),
    Object.freeze({
      id: 'fountain_cascade_west',
      kind: 'spout',
      position: Object.freeze([lx(fx - 9.5), ly(GRADE + 18.0), lz(fz + 0.5)]),
      direction: Object.freeze([-0.6, -0.8, 0]),
      radiusM: 0.12,
    }),
  ]);

  const h = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    fluidContainer,
    fluidSource,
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
  h.groundOffsetY = 0;
  return h;
}

export default Object.freeze({
  id,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.75,15.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-3.664],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[0,0,-3.142],"yaw":0,"sizeM":[3.27,4.1,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.664],"yaw":0,"sizeM":[3.27,4.1,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.9,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.142,"hx":4.9,"hz":3.383,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.264,"z":3.403,"hx":2.636,"hz":3.122,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.656,"z":3.403,"hx":2.244,"hz":3.122,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.142,"hx":4.9,"hz":3.383,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":3.403,"hx":4.9,"hz":3.122,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.264,0,-1.1122],[-2.264,0,1.5298]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.6824,0,3.403],[1.3096,0,3.403]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.9,-1.1122],[0,3.9,1.5298]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.142]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.264,0,3.403]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.656,0,3.403]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.9,-3.142]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.9,3.403]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.9,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.664,"hx":4.9,"hz":2.861,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.656,"z":2.881,"hx":2.244,"hz":3.644,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.264,"z":2.881,"hx":2.636,"hz":3.644,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.664,"hx":4.9,"hz":2.861,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.881,"hx":4.9,"hz":3.644,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.656,0,-1.9474],[-2.656,0,0.6946]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.3096,0,2.881],[0.6824,0,2.881]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.9,-1.9474],[0,3.9,0.6946]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.664]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.656,0,2.881]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.264,0,2.881]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.9,-3.664]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.9,2.881]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":8.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":7.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":8.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2534,"y":0,"z":-0.3891},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2534,"y":0,"z":-1.1391},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2534,"y":0,"z":-0.3891},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2534,"y":0,"z":1.4334},"yaw":3.1416},"contactLocal":{"position":{"x":1.2534,"y":0,"z":0.6834},"yaw":3.1416},"exitLocal":{"position":{"x":1.2534,"y":0,"z":1.4334},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8953,"y":0.85,"z":-0.4391},"yaw":3.1416},"contactLocal":{"position":{"x":0.8953,"y":0.85,"z":-1.1391},"yaw":3.1416},"exitLocal":{"position":{"x":0.8953,"y":0.85,"z":-0.4391},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":7.2438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":6.3938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":7.2438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,7.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2534,0,-1.1391],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2534,0,0.6834]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8953,0.85,-1.1391]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,6.3938]}]});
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
