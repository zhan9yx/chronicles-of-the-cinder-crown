/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_vineyard_estate_manor.js
 * Session 4 LA01 Seat Carbon-01 Dedicated Large-Building Mastercraft Module:
 * c9_blp_vineyard_estate_manor (Vineyard Estate Manor)
 *
 * Architectural & functional highlights at 1/16m (0.0625m), GRADE = 14 (minY = -0.875m):
 * 1. East Grapevine Pergola Terrace: stepped 3-tier cut-stone column plinths, heavy oak posts,
 *    4-way load-bearing diagonal knee-braces mortised into longitudinal girders & transverse
 *    tie-beams, layered vine foliage canopy, and distinct hanging purple grape clusters.
 * 2. Winepress Unloading Hatch & Screw Press: dressed-stone lintel & corbel jambs, inclined
 *    oak slide-rail unloading chute with slotted timber baffle board, aligned with an outdoor
 *    fixed stone-pedestal iron-screw oak winepress and carved stone must-guiding trough.
 * 3. Rear Hillside Semi-Subterranean Cellar Portal & Dual Wagon Ruts: stepped stone buttress
 *    piers + radial stone archRing housing recessed iron-strapped double oak cellar doors,
 *    flanked by high forged-iron ventilation grilles, eave rain gutter + downspout into a
 *    stone catch-basin, and dual depressed stone wagon wheel ruts leading to the threshold.
 * 4. Separated Master Portico & Barrel-Rolling Stone Ramp: stately cut-stone 2-column front
 *    entrance portico with west pedestrian steps & estate lantern, clearly separated from an
 *    east-front gentle inclined stone barrel ramp with raised curbs and anti-slip transverse ribs.
 * 5. West Gable Elevation: protruding battered stone hearth & chimney flue buttress piercing
 *    the ridge, 2F cantilevered oriel bay window & slatted sun-hood louvers, >=2-cell corbelled
 *    inter-story oak joist belt course, and stepped gable vergeboard brackets.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 176;
const PLAN_C = 30;
const PLAN_D = 156;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const TREADS = 27;

export const id = 'c9_blp_vineyard_estate_manor';
const PLATE = 114;
const RISE = 34;
const OVER = 5;

export const spec = Object.freeze({
  id: 'c9_blp_vineyard_estate_manor',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([12, 8]),
  span: Object.freeze([233, 165, 177]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 45 / 16,
  groundOffsetY: 0,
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
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 14) + Math.floor(x / 18) + Math.floor(z / 18)) & 3];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 5 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 16) + course) & 3];
  };
}

function makeManorMaterials() {
  const wallHex = 0xe5dbc7;
  const plinthHex = 0x56514b;
  const wainscotHex = 0x787065;
  const quoinHex = 0x918778;
  const timberHex = 0x4b3322;
  const plankHex = 0x8a613d;
  const floor1Hex = 0x734e31;
  const roofHex = 0x3b4a5c;
  const shutterHex = 0x2e5747;
  const brickHex = 0x864737;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
  return {
    plinth: paint('ashlar', plinthHex), // stone_plinth_coarse
    rutStone: paint('ashlar', 0x3f3b37), // stone_rut_basalt
    wainscot: paint('ashlar', wainscotHex), // stone_ashlar_wainscot
    quoin: paint('ashlar', quoinHex), // stone_limestone_quoin
    wall: paint('plaster', wallHex), // plaster_lime_warm
    timber: paint('timber', timberHex), // wood_oak_beam
    plank: paint('timber', plankHex), // wood_oak_plank
    floor1: paint('timber', floor1Hex), // wood_floor_dark
    floor2: paint('timber', shadeColorHex(floor1Hex, 1.07)), // wood_floor_upper
    roof: paint('tile', roofHex), // roof_slate_estate
    roofAlt: paint('tile', shadeColorHex(roofHex, 0.84)), // roof_slate_ridge
    shutter: paint('timber', shutterHex), // wood_shutter_green
    brick: paint('ashlar', brickHex), // masonry_hearth_brick
    cobble: paint('ashlar', shadeColorHex(plinthHex, 1.15)), // stone_cobble_court
    iron: paint('metal', 0x353b44), // metal_iron_forged
    brass: paint('metal', 0xc79a45), // metal_brass_lantern
    foliageA: paint('thatch', 0x3c6f34), // organic_vine_canopy
    foliageB: paint('thatch', 0x5b8f46), // organic_vine_sunlit
    grapeDark: 0x58183a,
    grapeRuby: 0x7b2450,
    herbBloom: 0xd85d72,
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, Math.min(x0, x1));
  const hi = Math.min(g.dimX - 1, Math.max(x0, x1));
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
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      fillSpanX(g, x0, x1, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function roofHeightAt(x, z, x0, x1, z0, z1, plate, rise, hip = false, kick = 3) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
  const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
  const t = hip ? Math.max(u, v) : v;
  return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
}

function sculptManorRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 3, cover, wall, over = 5, recordSeams = true }) {
  const at = (x, z) => roofHeightAt(x, z, x0, x1, z0, z1, plate, rise, hip, kick);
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
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall);
        }
        if (recordSeams) {
          (g.roofSeams ??= []).push([x, z, plate, h]);
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

function carveGlazedWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, tint = 0xd6eef6) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.8));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, Math.min(zIn, zOut) - 1, wx + dx, topY, Math.max(zIn, zOut) + 1);
    fillBox(g, wx + dx, topY + 1, Math.min(zWall, zOut2), wx + dx, topY + 3, Math.max(zWall, zOut2), m.quoin);
    if (dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, m.timber);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.timber);

  // Projecting stone sill (+3 cells proud) with twin stone corbel blocks underneath
  fillBox(g, wx - halfW - 3, wy - 2, Math.min(zMullion, zOut3), wx + halfW + 3, wy - 1, Math.max(zMullion, zOut3), m.quoin);
  for (const s of [-1, 1]) {
    const cx = wx + s * (halfW - 1);
    fillBox(g, cx - 1, wy - 4, Math.min(zOut1, zOut2), cx + 1, wy - 3, Math.max(zOut1, zOut2), m.wainscot);
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zOut2), jx, wy + height, Math.max(zWall, zOut2), m.timber);
    const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 6));
    const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 6));
    fillBox(g, sx0, wy, Math.min(zOut1, zOut2), sx1, wy + height - 1, Math.max(zOut1, zOut2), m.shutter);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveGlazedWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, tint = 0xd6eef6, withShutters = true) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.8));
    const topY = wy + height - arch;
    clearRegion(g, Math.min(xIn, xOut) - 1, wy, wz + dz, Math.max(xIn, xOut) + 1, topY, wz + dz);
    fillBox(g, Math.min(xWall, xOut2), topY + 1, wz + dz, Math.max(xWall, xOut2), topY + 3, wz + dz, m.quoin);
    if (dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.timber);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.timber);

  fillBox(g, Math.min(xMullion, xOut3), wy - 2, wz - halfD - 3, Math.max(xMullion, xOut3), wy - 1, wz + halfD + 3, m.quoin);
  for (const s of [-1, 1]) {
    const cz = wz + s * (halfD - 1);
    fillBox(g, Math.min(xOut1, xOut2), wy - 4, cz - 1, Math.max(xOut1, xOut2), wy - 3, cz + 1, m.wainscot);
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xOut2), wy, jz, Math.max(xWall, xOut2), wy + height, jz, m.timber);
    if (withShutters) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 6));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 6));
      fillBox(g, Math.min(xOut1, xOut2), wy, sz0, Math.max(xOut1, xOut2), wy + height - 1, sz1, m.shutter);
    }
  }

  if (panes) {
    panes.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveIronGrilleVentZ(g, wx, wy, zWall, dirZ, halfW, height, m) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zGrille = dirZ > 0 ? zWall - 1 : zWall + 1;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, Math.min(zIn, zOut) - 1, wx + halfW, wy + height, Math.max(zIn, zOut) + 1);
  fillBox(g, wx - halfW - 2, wy - 2, Math.min(zWall, zOut3), wx + halfW + 2, wy - 1, Math.max(zWall, zOut3), m.quoin);
  fillBox(g, wx - halfW - 3, wy + height + 1, Math.min(zWall, zOut3), wx + halfW + 3, wy + height + 3, Math.max(zWall, zOut3), m.quoin);
  fillBox(g, wx - halfW - 2, wy, Math.min(zWall, zOut2), wx - halfW - 1, wy + height, Math.max(zWall, zOut2), m.wainscot);
  fillBox(g, wx + halfW + 1, wy, Math.min(zWall, zOut2), wx + halfW + 2, wy + height, Math.max(zWall, zOut2), m.wainscot);

  for (let dx = -halfW + 2; dx <= halfW - 2; dx += 4) {
    fillBox(g, wx + dx, wy, zGrille, wx + dx, wy + height, zGrille, m.iron, MAT_METAL);
  }
  const midBar = wy + Math.floor(height * 0.5);
  fillBox(g, wx - halfW, midBar, zGrille, wx + halfW, midBar, zGrille, m.iron, MAT_METAL);
}

function carveIronGrilleVentX(g, xWall, wy, wz, dirX, halfD, height, m) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xGrille = dirX > 0 ? xWall - 1 : xWall + 1;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  clearRegion(g, Math.min(xIn, xOut) - 1, wy, wz - halfD, Math.max(xIn, xOut) + 1, wy + height, wz + halfD);
  fillBox(g, Math.min(xWall, xOut3), wy - 2, wz - halfD - 2, Math.max(xWall, xOut3), wy - 1, wz + halfD + 2, m.quoin);
  fillBox(g, Math.min(xWall, xOut3), wy + height + 1, wz - halfD - 3, Math.max(xWall, xOut3), wy + height + 3, wz + halfD + 3, m.quoin);
  fillBox(g, Math.min(xWall, xOut2), wy, wz - halfD - 2, Math.max(xWall, xOut2), wy + height, wz - halfD - 1, m.wainscot);
  fillBox(g, Math.min(xWall, xOut2), wy, wz + halfD + 1, Math.max(xWall, xOut2), wy + height, wz + halfD + 2, m.wainscot);

  for (let dz = -halfD + 2; dz <= halfD - 2; dz += 4) {
    fillBox(g, xGrille, wy, wz + dz, xGrille, wy + height, wz + dz, m.iron, MAT_METAL);
  }
  const midBar = wy + Math.floor(height * 0.5);
  fillBox(g, xGrille, midBar, wz - halfD, xGrille, midBar, wz + halfD, m.iron, MAT_METAL);
}

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panes, tint = 0xd6eef6) {
  const zIn = zEdge - side * 18;
  const zOut = zEdge - side * 5;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 9, plate + 6, za, cx + 9, plate + 20, zb, m.wall);
  fillBox(g, cx - 10, plate + 6, zOut, cx - 8, plate + 19, zOut + side, m.timber);
  fillBox(g, cx + 8, plate + 6, zOut, cx + 10, plate + 19, zOut + side, m.timber);
  clearRegion(g, cx - 5, plate + 9, za - 1, cx + 5, plate + 17, zb + 1);
  fillBox(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber);
  fillBox(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber);
  for (let r = 0; r <= 7; r += 1) {
    fillBox(g, cx - 11 + r, plate + 20 + r, za - 1, cx + 11 - r, plate + 21 + r, zb + 2, m.roofAlt);
  }
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 13.5,
      gz: zOut + (side > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint,
    });
  }
}

function stampEstateLantern(g, lx, ly, lz, m) {
  fillBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.iron, MAT_METAL);
  fillBox(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 5, lz + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, lx - 2, ly + 6, lz - 2, lx + 2, ly + 6, lz + 2, m.brass, MAT_METAL);
  fillBox(g, lx, ly + 7, lz, lx, ly + 8, lz, m.iron, MAT_METAL);
}

function stampHangingGrapeCluster(g, gx, topY, gz, drop, m, alt = false) {
  // Cohesive horizontal-course shading so greedy meshing merges tiers cleanly without 1x1 noise
  g.set(gx, topY + 1, gz, m.timber(gx, topY + 1, gz));
  const upperCol = alt ? m.grapeDark : m.grapeRuby;
  const lowerCol = alt ? m.grapeRuby : m.grapeDark;
  fillBox(g, gx - 1, topY - 1, gz - 1, gx + 1, topY, gz + 1, upperCol);
  fillBox(g, gx - 2, topY - 4, gz - 1, gx + 1, topY - 2, gz + 1, lowerCol);
  fillBox(g, gx - 1, topY - drop + 1, gz - 1, gx, topY - 5, gz, upperCol);
  g.set(gx, topY - drop, gz, lowerCol);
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? spec.id);
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx ?? {}) : (idOrCtx ?? {});
  const g = grid(254, 198, 200, VS);
  const m = makeManorMaterials();

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  const stairRise = 2;
  const stairRun = 4;
  const stairWidth = 16;
  const floor2 = GRADE - 1 + TREADS * stairRise; // 67 (rise = 54 = 27 * 2, clean parity at LOD0 & LOD1)
  const upperMeters = +((TREADS * stairRise) * VS).toFixed(4); // 3.375m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];
  const glassTint = 0xd7eef6;

  /* ==========================================================================
   * 1. Deepened Grounded Foundation Plinths (y = 0..13, minY = -0.875m)
   * ======================================================================== */
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  clearRegion(g, a + 8, 3, c + 8, b - 8, GRADE - 3, d - 8);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // West stone hearth buttress foundation pad
  fillBox(g, 12, 0, 76, a - 4, GRADE - 1, 108, m.plinth);

  // Rear hillside cellar apron & dual wagon-rut service lane (z = 8..26, stepped X = 38..164)
  fillBox(g, 38, 0, 8, 164, GRADE - 1, c - 4, m.cobble);
  clearRegion(g, 44, 3, 12, 96, GRADE - 5, c - 6);

  // East stepped grapevine pergola & winepress terrace foundation (x = 177..244, z = 46..152)
  fillBox(g, b + 1, 0, 46, 244, GRADE - 1, 152, m.cobble);
  clearRegion(g, b + 10, 3, 54, 236, GRADE - 3, 144);

  // Front master portico base & separated pedestrian stairs (x = 74..124, z = 160..184)
  fillBox(g, 74, 0, d + 1, 124, GRADE - 1, 174, m.cobble);
  clearRegion(g, 80, 3, d + 5, 118, GRADE - 3, 170);
  fillBox(g, 78, 0, 175, 116, 10, 177, m.quoin);
  fillBox(g, 78, 0, 178, 116, 7, 180, m.quoin);
  fillBox(g, 78, 0, 181, 116, 4, 184, m.quoin);
  fillBox(g, 74, 0, 174, 78, GRADE + 4, 182, m.wainscot);
  fillBox(g, 117, 0, 174, 121, GRADE + 2, 181, m.wainscot);

  // Separated East-Front Gentle Barrel-Rolling Stone Ramp (x = 126..196, z = 160..176 -> turns north to East Terrace!)
  for (let x = 126; x <= 196; x += 1) {
    const t = Math.max(0, Math.min(1, (x - 126) / 50));
    const surfY = Math.min(GRADE - 1, 4 + Math.round(t * (GRADE - 5)));
    fillBox(g, x, 0, d + 1, x, surfY, 176, m.cobble);
    if (surfY >= 8 && x >= 146 && x <= 190) {
      clearRegion(g, x, 3, d + 4, x, surfY - 3, 172);
    }
    if (x >= 128 && x <= 194) {
      fillBox(g, x, surfY + 1, 161, x, surfY + 3, 162, m.wainscot);
      fillBox(g, x, surfY + 1, 175, x, surfY + 3, 176, m.wainscot);
    }
    if (x >= 132 && x <= 176 && (x - 132) % 9 === 0) {
      fillBox(g, x, surfY + 1, 163, x + 1, surfY + 1, 174, m.timber);
    }
  }
  fillBox(g, b + 1, 0, 152, 198, GRADE - 1, 162, m.cobble);
  fillBox(g, 195, GRADE, 152, 198, GRADE + 4, 176, m.wainscot);
  fillBox(g, 125, 0, 174, 127, 13, 176, m.iron, MAT_METAL);

  /* ==========================================================================
   * 2. Main Two-Story Structural Envelope & Architectural Relief Skeleton
   * ======================================================================== */
  const buildWallPlane = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, PLATE, z1, m.wall);
  };
  buildWallPlane(a, c, b, c + 4);
  buildWallPlane(a, d - 4, b, d);
  buildWallPlane(a, c, a + 4, d);
  buildWallPlane(b - 4, c, b, d);

  // Projecting ground plinth water-table (+2 cells proud at y = GRADE..GRADE+4)
  fillBox(g, a - 2, GRADE, c - 2, b + 2, GRADE + 4, c - 1, m.plinth);
  fillBox(g, a - 2, GRADE, d + 1, b + 2, GRADE + 4, d + 2, m.plinth);
  fillBox(g, a - 2, GRADE, c - 2, a - 1, GRADE + 4, d + 2, m.plinth);
  fillBox(g, b + 1, GRADE, c - 2, b + 2, GRADE + 4, d + 2, m.plinth);

  // Projecting dressed-stone wainscot drip-cap stringcourse (+2 cells proud at y = GRADE+15..GRADE+17)
  fillBox(g, a - 2, GRADE + 15, c - 2, b + 2, GRADE + 17, c - 1, m.quoin);
  fillBox(g, a - 2, GRADE + 15, d + 1, b + 2, GRADE + 17, d + 2, m.quoin);
  fillBox(g, a - 2, GRADE + 15, c - 2, a - 1, GRADE + 17, d + 2, m.quoin);
  fillBox(g, b + 1, GRADE + 15, c - 2, b + 2, GRADE + 17, d + 2, m.quoin);

  // Layer-dividing >=2-cell corbelled oak joist belt course (y = floor2 - 5 .. floor2 + 1)
  fillBox(g, a - 2, floor2 - 2, c - 2, b + 2, floor2 + 1, c - 1, m.timber);
  fillBox(g, a - 2, floor2 - 2, d + 1, b + 2, floor2 + 1, d + 2, m.timber);
  fillBox(g, a - 3, floor2 - 2, c - 2, a - 1, floor2 + 1, d + 2, m.timber);
  fillBox(g, b + 1, floor2 - 2, c - 2, b + 2, floor2 + 1, d + 2, m.timber);

  // Projecting oak floor-joist heads & stepped corbel blocks (+3 to +4 cells proud!)
  for (let x = a + 10; x <= b - 10; x += 22) {
    fillBox(g, x - 1, floor2 - 5, c - 3, x + 1, floor2 - 2, c - 1, m.timber);
    if (Math.abs(x - mid) > 22) {
      fillBox(g, x - 1, floor2 - 5, d + 1, x + 1, floor2 - 2, d + 3, m.timber);
    }
  }
  for (let z = c + 10; z <= d - 10; z += 18) {
    fillBox(g, a - 4, floor2 - 5, z - 1, a - 1, floor2 - 2, z + 1, m.timber);
    fillBox(g, b + 1, floor2 - 5, z - 1, b + 3, floor2 - 2, z + 1, m.timber);
  }

  // Eave wall-plate frieze (+2 cells proud at y = PLATE-7..PLATE-4) & stepped rafter corbels (+3 cells proud)
  fillBox(g, a - 2, PLATE - 7, c - 2, b + 2, PLATE - 4, c - 1, m.timber);
  fillBox(g, a - 2, PLATE - 7, d + 1, b + 2, PLATE - 4, d + 2, m.timber);
  fillBox(g, a - 2, PLATE - 7, c - 2, a - 1, PLATE - 4, d + 2, m.timber);
  fillBox(g, b + 1, PLATE - 7, c - 2, b + 2, PLATE - 4, d + 2, m.timber);
  for (let x = a + 10; x <= b - 10; x += 22) {
    fillBox(g, x - 1, PLATE - 4, c - 3, x + 1, PLATE - 1, c - 1, m.timber);
    fillBox(g, x - 1, PLATE - 4, d + 1, x + 1, PLATE - 1, d + 3, m.timber);
  }

  // Clean dressed-stone corner quoin piers (+2 cells proud on all 4 corners)
  for (const [xLo, xHi, zLo, zHi] of [
    [a - 2, a + 4, c - 2, c + 4],
    [b - 4, b + 2, c - 2, c + 4],
    [a - 2, a + 4, d - 4, d + 2],
    [b - 4, b + 2, d - 4, d + 2],
  ]) {
    fillBox(g, xLo, GRADE, zLo, xHi, PLATE - 4, zHi, m.quoin);
  }

  // Structural half-timber bay posts (+2 cells proud) & upper diagonal braces across 1F/2F bays
  for (const bx of [36, 66, 134, 164]) {
    fillBox(g, bx - 1, GRADE + 18, d + 1, bx + 1, PLATE - 4, d + 2, m.timber);
    strand(g, [[bx - 1, PLATE - 14, d + 2], [bx - 8, PLATE - 6, d + 2]], m.timber);
    strand(g, [[bx + 1, PLATE - 14, d + 2], [bx + 8, PLATE - 6, d + 2]], m.timber);
  }
  for (const bx of [36, 66, 94, 146, 168]) {
    fillBox(g, bx - 1, floor2 + 2, c - 2, bx + 1, PLATE - 4, c - 1, m.timber);
  }
  for (const bz of [44, 72, 112, 142]) {
    fillBox(g, a - 2, GRADE + 18, bz - 1, a - 1, PLATE - 4, bz + 1, m.timber);
  }
  // East 2F structural bay posts (including z = 92 dividing z = 75..112 cleanly!)
  for (const bz of [48, 82, 96, 112, 144]) {
    fillBox(g, b + 1, floor2 + 2, bz - 1, b + 2, PLATE - 4, bz + 1, m.timber);
  }
  strand(g, [[b + 2, PLATE - 15, 83], [b + 2, PLATE - 7, 94]], m.timber);
  strand(g, [[b + 2, PLATE - 15, 111], [b + 2, PLATE - 7, 98]], m.timber);

  /* ==========================================================================
   * 3. 2F Floor Slab, Walkable Full-Flight Staircase & Interior Arch Partition
   * ======================================================================== */
  fillBox(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, d - 5, m.floor2);

  // L-Shaped Even-Aligned Solid Timber Staircase climbing from floor1 (13) -> floor2 (67)
  // Rise = 54 = 27 steps * 2; gentle slope rise=2, run=4 (26.6 deg), full 16-voxel (1.0m) width throughout -> unbroken at LOD0 & LOD1!
  const sx = a + 10; // 34..49 (width 16, cleanly east of west hearth at x <= 29)
  const sz = 123;    // Flight 1A bottom tread south edge (wide 27-voxel approach at z = 124..150)
  const midY = GRADE - 1 + 14 * stairRise; // 41
  const stairEndZ = 52;
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads: TREADS,
    rise: stairRise,
    run: stairRun,
  };

  // Flight 1A: x = 34..49 (width 16), ascending North (-Z) from z = 123 down to z = 68 (14 steps, y = 13 -> 41)
  for (let s = 0; s < 14; s += 1) {
    const syTop = GRADE - 1 + (s + 1) * stairRise; // 15, 17, ..., 41
    const sz1 = sz - s * stairRun;                 // 123, 119, ..., 71
    const sz0 = sz1 - (stairRun - 1);              // 120, 116, ..., 68
    fillBox(g, sx, GRADE, sz0, sx + stairWidth - 1, syTop, sz1, m.timber);
    fillBox(g, sx, syTop - 1, sz0, sx + stairWidth - 1, syTop, sz1, m.plank);
    clearRegion(g, sx, syTop + 1, sz0, sx + stairWidth - 1, Math.min(PLATE - 1, syTop + 46), sz1);
  }
  // Open 1F bottom approach landing (x = 34..70, z = 124..150)
  clearRegion(g, sx, GRADE, sz + 1, sx + 36, floor2 - 3, d - 6);

  // NW Mid-Landing: x = 34..51 (18 voxels), z = 52..67 (16 voxels), top at midY = 41
  // Shares FULL 16-voxel width with Flight 1A (x = 34..49) and Flight 1B (z = 52..67)
  fillBox(g, sx, GRADE, 52, sx + stairWidth + 1, midY, 67, m.timber);
  fillBox(g, sx, midY - 1, 52, sx + stairWidth + 1, midY, 67, m.plank);
  clearRegion(g, sx, midY + 1, 52, sx + stairWidth + 1, PLATE - 1, 67);

  // Flight 1B: z = 52..67 (width 16), ascending East (+X) from x = 52 to x = 103 (13 steps, y = 41 -> 67 = floor2)
  for (let s = 0; s < 13; s += 1) {
    const syTop = midY + (s + 1) * stairRise;       // 43, 45, ..., 67 (floor2)
    const sx0 = sx + stairWidth + 2 + s * stairRun; // 52, 56, ..., 100
    const sx1 = sx0 + (stairRun - 1);               // 55, 59, ..., 103
    fillBox(g, sx0, GRADE, 52, sx1, syTop, 67, m.timber);
    fillBox(g, sx0, syTop - 1, 52, sx1, syTop, 67, m.plank);
    clearRegion(g, sx0, syTop + 1, 52, sx1, PLATE - 1, 67);
  }
  // Clear wide 2F upper landing exit (x = 104..134, z = 48..72) completely unobstructed
  clearRegion(g, 104, floor2 + 1, 48, 134, PLATE - 1, 72);

  // Protective 2F oak stairwell guardrail along open edges (outside 16-voxel stairwell, stopping before upper landing at x = 104)
  fillBox(g, sx + stairWidth, floor2 + 1, 68, sx + stairWidth + 1, floor2 + 12, 114, m.timber);
  fillBox(g, sx + stairWidth, floor2 + 1, 68, 99, floor2 + 12, 69, m.timber);

  // Walk-through structural interior partition separating Dining Hall & Winery Press Room
  const partX = mid + 24; // 124
  fillBox(g, partX, GRADE, c + 6, partX + 2, floor2 - 2, d - 34, m.wall);
  const intArchZ = Math.round((c + 6 + d - 34) * 0.5);
  clearRegion(g, partX, GRADE, intArchZ - 12, partX + 2, GRADE + 38, intArchZ + 12);
  fillBox(g, partX, GRADE + 39, intArchZ - 13, partX + 2, GRADE + 41, intArchZ + 13, m.timber);

  /* ==========================================================================
   * 4. Watertight Pitched Gable Manor Roof (hip: false) + Gable Vergeboards
   * ======================================================================== */
  sculptManorRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: PLATE,
    rise: RISE,
    hip: false,
    kick: 3,
    cover: m.roof,
    wall: m.wall,
    over: OVER,
    recordSeams: true,
  });
  const czMain = Math.round((c + d) * 0.5); // 93
  const ridgeTop = PLATE + 2 + RISE; // 150
  fillBox(g, a - OVER - 1, ridgeTop - 1, czMain - 1, b + OVER + 1, ridgeTop + 1, czMain + 1, m.timber);

  // Two front pitched dormers with real glassPanes (#1, #2)
  stampDormerOpenZ(g, 60, PLATE, d, 1, m, rawPanes, glassTint);
  stampDormerOpenZ(g, 140, PLATE, d, 1, m, rawPanes, glassTint);

  /* ==========================================================================
   * 5. Front Facade (z = d = 156): Stately Master Stone-Column Portico
   *    (Asymmetric vs East-Front Barrel Ramp) & Glazed Manor Windows
   * ======================================================================== */
  const frontWall = wallFrame(g, 'front', d);
  steppedPier(frontWall, { center: 78, base: GRADE, spring: 56, half: 3, stone: m.wainscot, trim: m.quoin });
  steppedPier(frontWall, { center: 122, base: GRADE, spring: 56, half: 3, stone: m.wainscot, trim: m.quoin });

  for (const colX of [80, 120]) {
    fillBox(g, colX - 3, GRADE, 167, colX + 3, GRADE + 4, 173, m.quoin);
    fillBox(g, colX - 2, GRADE + 5, 168, colX + 2, 54, 172, m.wainscot);
    fillBox(g, colX - 3, 55, 167, colX + 3, 58, 173, m.quoin);
    fillBox(g, colX - 2, 59, d + 1, colX + 2, 62, 173, m.timber);
  }
  fillBox(g, 76, 59, d + 1, 124, 62, 173, m.quoin);
  for (let r = 0; r <= 9; r += 1) {
    fillBox(g, 75 + r * 2, 63 + r, d + 1, 125 - r * 2, 64 + r, 174, r === 0 ? m.timber : m.roofAlt);
  }
  fillBox(g, 97, 64, 174, 103, 69, 175, m.quoin);
  fillBox(g, 99, 65, 175, 101, 67, 176, m.grapeRuby);

  // Asymmetric West-Front porch stone lantern pier + wrought-iron manor signboard
  fillBox(g, 74, GRADE + 5, 174, 78, GRADE + 16, 178, m.quoin);
  stampEstateLantern(g, 76, GRADE + 17, 176, m);
  fillBox(g, 72, GRADE + 34, d + 1, 73, GRADE + 36, d + 12, m.iron, MAT_METAL);
  fillBox(g, 72, GRADE + 24, d + 4, 73, GRADE + 33, d + 11, m.plank);

  // Front 1F & 2F open casement windows with real glassPanes (#3..#7)
  const y1Win = GRADE + 19; // 33
  const y2Win = floor2 + 9; // 76
  carveGlazedWindowZ(g, 50, y1Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 150, y1Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 48, y2Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 100, y2Win + 1, d, 1, 8, 17, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 152, y2Win, d, 1, 7, 16, m, rawPanes, glassTint);

  // Forged-iron Juliette balcony railing outside the central 2F salon window
  fillBox(g, 88, 73, d + 1, 112, 74, d + 4, m.quoin);
  fillBox(g, 89, 81, d + 4, 111, 81, d + 4, m.iron, MAT_METAL);
  for (let rx = 89; rx <= 111; rx += 4) {
    fillBox(g, rx, 75, d + 4, rx, 81, d + 4, m.iron, MAT_METAL);
  }
  fillBox(g, 89, 75, d + 1, 89, 81, d + 4, m.iron, MAT_METAL);
  fillBox(g, 111, 75, d + 1, 111, 81, d + 4, m.iron, MAT_METAL);

  // Front eave forged-iron gutter & West-Front downspout (x = 31)
  fillBox(g, a - 3, PLATE - 3, d + 3, b + 3, PLATE - 2, d + 3, m.iron, MAT_METAL);
  fillBox(g, 30, GRADE + 2, d + 2, 31, PLATE - 3, d + 3, m.iron, MAT_METAL);

  /* ==========================================================================
   * 6. Rear Hillside Facade (z = c = 30): Semi-Subterranean Stone-Arch Cellar
   *    Double-Door Portal, Dual Wagon Wheel Ruts, Iron Vents & Downspout
   * ======================================================================== */
  const rearWall = wallFrame(g, 'rear', c);

  // Sunken semi-subterranean cellar approach ramp & threshold (x = 104..144, z = 12..29, sunken to y = 9)
  for (let z = 12; z <= c - 1; z += 1) {
    const drop = z < 20 ? Math.round(((z - 12) / 8) * 4) : 4;
    const topY = GRADE - 1 - drop;
    clearRegion(g, 104, topY + 1, z, 144, GRADE + 6, z);
    fillBox(g, 104, 8, z, 144, topY, z, m.quoin);
  }
  for (const wx of [100, 145]) {
    fillBox(g, wx, 9, 13, wx + 3, GRADE + 10, c - 1, m.wainscot);
    fillBox(g, wx - 1, GRADE + 11, 15, wx + 4, GRADE + 12, c - 1, m.quoin);
  }

  steppedPier(rearWall, { center: 102, base: 10, spring: 36, half: 4, stone: m.wainscot, trim: m.quoin });
  steppedPier(rearWall, { center: 146, base: 10, spring: 36, half: 4, stone: m.wainscot, trim: m.quoin });

  for (let dx = -16; dx <= 16; dx += 1) {
    const archTop = 36 + Math.floor(Math.sqrt(Math.max(0, 17 * 17 - dx * dx)));
    clearRegion(g, 124 + dx, 10, c - 3, 124 + dx, archTop, c + 2);
    const doorCol = dx === 0 ? m.iron : m.plank;
    const doorMat = dx === 0 ? MAT_METAL : 1;
    fillBox(g, 124 + dx, 10, c + 2, 124 + dx, archTop, c + 3, doorCol, doorMat);
  }
  archRing(rearWall, {
    center: 124,
    spring: 36,
    radius: 17,
    thickness: 5,
    depth: 5,
    stone: m.wainscot,
    joint: m.plinth,
    key: m.quoin,
  });

  for (const hy of [16, 27, 38]) {
    fillBox(g, 109, hy, c + 1, 122, hy + 1, c + 1, m.iron, MAT_METAL);
    fillBox(g, 126, hy, c + 1, 139, hy + 1, c + 1, m.iron, MAT_METAL);
  }
  fillBox(g, 121, 23, c, 121, 25, c + 1, m.brass, MAT_METAL);
  fillBox(g, 127, 23, c, 127, 25, c + 1, m.brass, MAT_METAL);
  for (let r = 0; r <= 4; r += 1) {
    fillBox(g, 100 + r * 3, 58 + r, c - 5 + r, 148 - r * 3, 59 + r, c - 1, m.quoin);
  }

  // Dual depressed stone wagon wheel ruts (z = 11..13 and z = 19..21) curving into cellar portal
  for (const rz of [11, 19]) {
    clearRegion(g, 42, GRADE - 2, rz, 116, GRADE, rz + 2);
    fillBox(g, 42, GRADE - 3, rz, 116, GRADE - 3, rz + 2, m.rutStone);
    fillBox(g, 42, GRADE, rz - 1, 116, GRADE, rz - 1, m.quoin);
    fillBox(g, 42, GRADE, rz + 3, 116, GRADE, rz + 3, m.quoin);
  }
  for (const rx of [113, 133]) {
    clearRegion(g, rx, GRADE - 2, 11, rx + 2, GRADE, 19);
    fillBox(g, rx, GRADE - 3, 11, rx + 2, GRADE - 3, 19, m.rutStone);
  }
  fillBox(g, 96, GRADE, 13, 98, GRADE + 8, 15, m.quoin);
  fillBox(g, 151, GRADE, 18, 160, GRADE + 3, 25, m.timber);

  // Stepped stone rear buttress at x = 64..68
  fillBox(g, 64, GRADE, c - 5, 68, GRADE + 26, c - 1, m.wainscot);
  fillBox(g, 64, GRADE + 27, c - 5, 68, GRADE + 28, c - 1, m.quoin);
  fillBox(g, 65, GRADE + 29, c - 3, 67, floor2 - 3, c - 1, m.wainscot);

  // Rear 1F glazed north dining window (#8) + two high forged-iron fermentation ventilation grilles
  carveGlazedWindowZ(g, 48, y1Win, c, -1, 7, 16, m, rawPanes, glassTint);
  carveIronGrilleVentZ(g, 80, GRADE + 26, c, -1, 6, 12, m);
  carveIronGrilleVentZ(g, 162, GRADE + 26, c, -1, 5, 12, m);

  // Rear 2F glazed casement windows (#9, #10) + shuttered winery loft vent bay at x = 160
  carveGlazedWindowZ(g, 48, y2Win, c, -1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 124, y2Win, c, -1, 7, 16, m, rawPanes, glassTint);
  fillBox(g, 153, y2Win - 2, c - 3, 167, y2Win - 1, c, m.quoin);
  fillBox(g, 153, y2Win + 16, c - 3, 167, y2Win + 18, c, m.quoin);
  fillBox(g, 154, y2Win, c - 2, 155, y2Win + 15, c - 1, m.timber);
  fillBox(g, 165, y2Win, c - 2, 166, y2Win + 15, c - 1, m.timber);
  for (let ly = y2Win + 2; ly <= y2Win + 14; ly += 4) {
    fillBox(g, 156, ly, c - 2, 164, ly, c - 1, m.shutter);
  }

  // Rear eave forged-iron gutter, collector hopper, vertical downspout & stone rainwater catch-basin
  fillBox(g, a - 3, PLATE - 3, c - 3, b + 3, PLATE - 2, c - 3, m.iron, MAT_METAL);
  fillBox(g, 90, PLATE - 9, c - 4, 94, PLATE - 4, c - 2, m.iron, MAT_METAL);
  fillBox(g, 91, GRADE + 3, c - 3, 93, PLATE - 10, c - 2, m.iron, MAT_METAL);
  for (const cy of [30, 56, 82]) {
    fillBox(g, 90, cy, c - 3, 94, cy, c - 1, m.iron, MAT_METAL);
  }
  fillBox(g, 91, GRADE + 2, c - 5, 93, GRADE + 4, c - 3, m.iron, MAT_METAL);
  fillBox(g, 88, GRADE, c - 9, 96, GRADE + 3, c - 2, m.quoin);
  clearRegion(g, 90, GRADE + 2, c - 7, 94, GRADE + 4, c - 4);
  fillBox(g, 90, GRADE + 1, c - 7, 94, GRADE + 1, c - 4, m.iron, MAT_METAL);

  /* ==========================================================================
   * 7. West Gable Elevation (x = a = 24): Protruding Stone Hearth Chimney
   *    Buttress, 2F Oriel Bay Window, Sun-Hood Louvers & Vergeboard Brackets
   * ======================================================================== */
  fillBox(g, 14, GRADE, 78, a - 1, GRADE + 28, 106, m.wainscot);
  fillBox(g, 14, GRADE + 29, 78, a - 1, GRADE + 31, 106, m.quoin);
  fillBox(g, 16, GRADE + 32, 80, a - 1, floor2 - 2, 104, m.brick);
  fillBox(g, 16, floor2 - 1, 80, a - 1, floor2 + 1, 104, m.quoin);
  fillBox(g, 18, floor2 + 2, 84, a + 1, ridgeTop + 10, 100, m.brick);
  fillBox(g, 18, floor2 + 2, 84, 20, ridgeTop + 8, 86, m.quoin);
  fillBox(g, 18, floor2 + 2, 98, 20, ridgeTop + 8, 100, m.quoin);
  fillBox(g, 16, ridgeTop + 9, 82, a + 2, ridgeTop + 11, 102, m.quoin);
  fillBox(g, 19, ridgeTop + 12, 87, 22, ridgeTop + 14, 90, m.roofAlt);
  fillBox(g, 19, ridgeTop + 12, 94, 22, ridgeTop + 14, 97, m.roofAlt);

  // Interior 1F hearth firebox recessed inside the thick West chimney wall (x <= 29 < sx = 32!)
  fillBox(g, a + 1, GRADE, 82, a + 4, GRADE + 22, 102, m.brick);
  clearRegion(g, a - 2, GRADE + 2, 86, a + 5, GRADE + 15, 98);
  fillBox(g, a - 1, GRADE + 2, 88, a + 1, GRADE + 4, 96, 0xff6826, MAT_LAMP);
  fillBox(g, a + 1, GRADE + 17, 81, a + 5, GRADE + 19, 103, m.timber);

  // West 1F South glazed dining window (#11) with herb planter box + 1F North hooded iron-grille vent
  carveGlazedWindowX(g, a, y1Win, 128, -1, 7, 16, m, rawPanes, glassTint);
  fillBox(g, a - 4, y1Win - 5, 119, a - 1, y1Win - 3, 137, m.plank);
  fillBox(g, a - 3, y1Win - 2, 120, a - 2, y1Win - 1, 136, m.foliageA);
  for (let hz = 122; hz <= 134; hz += 6) {
    fillBox(g, a - 3, y1Win, hz, a - 2, y1Win, hz + 1, m.herbBloom);
  }
  carveIronGrilleVentX(g, a, GRADE + 22, 56, -1, 6, 13, m);

  // West 2F North glazed casement (#12) with projecting angled timber sun-hood louvers
  carveGlazedWindowX(g, a, y2Win, 56, -1, 7, 16, m, rawPanes, glassTint);
  fillBox(g, a - 5, y2Win + 18, 44, a - 1, y2Win + 20, 68, m.timber);
  fillBox(g, a - 6, y2Win + 17, 43, a - 4, y2Win + 18, 69, m.roofAlt);
  for (const lz of [46, 66]) {
    strand(g, [[a - 1, y2Win + 12, lz], [a - 5, y2Win + 17, lz]], m.timber);
  }
  for (const ly of [y2Win + 13, y2Win + 15]) {
    fillBox(g, a - 4, ly, 46, a - 3, ly, 66, m.shutter);
  }

  // West 2F South Cantilevered Oriel Bay Window (x = 17..23, z = 116..140, glassPane #13)
  for (const cz of [118, 128, 138]) {
    fillBox(g, a - 4, floor2 - 1, cz - 1, a - 1, floor2 + 2, cz + 1, m.timber);
    fillBox(g, a - 7, floor2 + 2, cz - 1, a - 1, floor2 + 4, cz + 1, m.timber);
  }
  fillBox(g, 17, floor2 + 4, 116, a - 1, floor2 + 6, 140, m.quoin);
  fillBox(g, 17, floor2 + 7, 116, a - 1, floor2 + 29, 140, m.wall);
  fillBox(g, 17, floor2 + 7, 116, 18, floor2 + 29, 118, m.timber);
  fillBox(g, 17, floor2 + 7, 138, 18, floor2 + 29, 140, m.timber);
  clearRegion(g, 19, floor2 + 7, 119, a + 5, floor2 + 26, 137);
  clearRegion(g, 16, floor2 + 10, 121, 19, floor2 + 25, 135);
  fillBox(g, 16, floor2 + 8, 115, 19, floor2 + 9, 141, m.quoin);
  fillBox(g, 18, floor2 + 10, 128, 18, floor2 + 25, 128, m.timber);
  fillBox(g, 18, floor2 + 17, 121, 18, floor2 + 17, 135, m.timber);
  clearRegion(g, 20, floor2 + 12, 115, 21, floor2 + 23, 119);
  clearRegion(g, 20, floor2 + 12, 137, 21, floor2 + 23, 141);
  fillBox(g, 20, floor2 + 17, 116, 21, floor2 + 17, 118, m.timber);
  fillBox(g, 20, floor2 + 17, 138, 21, floor2 + 17, 140, m.timber);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, 16 + r, floor2 + 30 + r, 115 + r, a - 1, floor2 + 31 + r, 141 - r, m.roofAlt);
  }
  rawPanes.push({
    gx: 18.2,
    gy: floor2 + 17.5,
    gz: 128.5,
    rot: [0, 1.570796, 0],
    size: [+(14 * VS).toFixed(3), +(15 * VS).toFixed(3)],
    tint: glassTint,
  });

  // Gable Vergeboards & Stepped Timber Vergeboard Brackets on West & East gables
  for (const [gxEdge, dirX] of [
    [a, -1],
    [b, 1],
  ]) {
    for (let z = c - OVER; z <= d + OVER; z += 1) {
      const h = roofHeightAt(gxEdge, z, a, b, c, d, PLATE, RISE, false, 3);
      fillBox(g, gxEdge + dirX, h - 3, z, gxEdge + dirX * 4, h, z, m.timber);
    }
    for (const bz of [c + 2, 60, czMain, 126, d - 2]) {
      const h = Math.min(PLATE + 10, roofHeightAt(gxEdge, bz, a, b, c, d, PLATE, RISE, false, 3));
      const baseB = bz === czMain ? ridgeTop - 14 : PLATE - 10;
      const topB = bz === czMain ? ridgeTop - 3 : h - 3;
      fillBox(g, gxEdge + dirX, baseB, bz - 1, gxEdge + dirX * 2, topB, bz + 1, m.timber);
      fillBox(g, gxEdge + dirX * 3, baseB + 4, bz - 1, gxEdge + dirX * 4, topB, bz + 1, m.timber);
    }
  }

  /* ==========================================================================
   * 8. East Winery & Grapevine Pergola Elevation (x = b = 176):
   *    Stepped Plinth Columns + Diagonal Braces, Winepress Unloading Hatch,
   *    Fixed Stone-Pedestal Screw Press + Must Trough, & 2F Loft Hoist
   * ======================================================================== */
  fillBox(g, b + 1, GRADE, 46, 244, GRADE + 5, 48, m.wainscot);
  fillBox(g, 242, GRADE, 46, 244, GRADE + 5, 148, m.wainscot);
  fillBox(g, 241, GRADE + 6, 46, 244, GRADE + 6, 148, m.quoin);

  // North-East exposed bay (z = 30..45): stepped stone buttress & 1F cellar vent
  fillBox(g, b + 1, GRADE, 31, b + 5, GRADE + 28, 36, m.wainscot);
  fillBox(g, b + 1, GRADE + 29, 31, b + 5, GRADE + 30, 36, m.quoin);
  carveIronGrilleVentX(g, b, GRADE + 21, 41, 1, 3, 11, m);

  // Arched East Cellar-to-Terrace Walk-Through Doorway (z = 98..114, y = GRADE..GRADE+34)
  clearRegion(g, b - 5, GRADE, 98, b + 3, GRADE + 34, 114);
  fillBox(g, b - 4, GRADE - 1, 97, b + 4, GRADE - 1, 115, m.quoin);
  fillBox(g, b + 1, GRADE, 95, b + 3, GRADE + 35, 97, m.quoin);
  fillBox(g, b + 1, GRADE, 115, b + 3, GRADE + 35, 117, m.quoin);
  fillBox(g, b - 4, GRADE + 35, 94, b + 4, GRADE + 38, 118, m.quoin);

  // Winepress Unloading Hatch (压榨卸货口, x = 171..186, z = 58..76, y = GRADE+8..GRADE+33)
  clearRegion(g, b - 5, GRADE + 10, 61, b + 3, GRADE + 26, 73);
  fillBox(g, b + 1, GRADE + 6, 57, b + 4, GRADE + 28, 60, m.quoin);
  fillBox(g, b + 1, GRADE + 6, 74, b + 4, GRADE + 28, 77, m.quoin);
  fillBox(g, b - 4, GRADE + 27, 56, b + 5, GRADE + 31, 78, m.quoin);
  fillBox(g, b + 1, GRADE + 32, 57, b + 4, GRADE + 33, 77, m.roofAlt);
  for (let dx = -4; dx <= 10; dx += 1) {
    const chuteY = GRADE + 9 + Math.max(0, Math.round((dx + 4) * 0.45));
    fillBox(g, b + dx, chuteY, 61, b + dx, chuteY + 1, 73, m.plank);
    fillBox(g, b + dx, chuteY + 2, 60, b + dx, chuteY + 4, 61, m.timber);
    fillBox(g, b + dx, chuteY + 2, 73, b + dx, chuteY + 4, 74, m.timber);
  }
  fillBox(g, b + 5, GRADE + 16, 62, b + 5, GRADE + 24, 72, m.plank);
  fillBox(g, b + 5, GRADE + 18, 61, b + 6, GRADE + 18, 73, m.iron, MAT_METAL);
  fillBox(g, b + 5, GRADE + 23, 61, b + 6, GRADE + 23, 73, m.iron, MAT_METAL);

  // Outdoor Fixed Stone-Pedestal Oak Screw Winepress & Carved Stone Must-Guiding Trough
  fillBox(g, 196, GRADE, 56, 218, GRADE + 6, 78, m.quoin);
  clearRegion(g, 198, GRADE + 5, 58, 216, GRADE + 6, 76);
  fillBox(g, b + 1, GRADE, 80, 197, GRADE + 5, 86, m.quoin);
  clearRegion(g, b - 4, GRADE + 3, 82, 197, GRADE + 6, 84);
  fillBox(g, b - 4, GRADE + 2, 82, 197, GRADE + 2, 84, m.grapeDark);
  fillBox(g, 200, GRADE + 5, 60, 214, GRADE + 18, 74, m.plank);
  fillBox(g, 199, GRADE + 8, 59, 215, GRADE + 9, 75, m.iron, MAT_METAL);
  fillBox(g, 199, GRADE + 15, 59, 215, GRADE + 16, 75, m.iron, MAT_METAL);
  fillBox(g, 197, GRADE + 6, 65, 199, GRADE + 32, 69, m.timber);
  fillBox(g, 215, GRADE + 6, 65, 217, GRADE + 32, 69, m.timber);
  fillBox(g, 196, GRADE + 29, 64, 218, GRADE + 32, 70, m.timber);
  fillBox(g, 206, GRADE + 19, 66, 208, GRADE + 37, 68, m.iron, MAT_METAL);
  fillBox(g, 201, GRADE + 24, 66, 216, GRADE + 25, 68, m.timber);

  // Grapevine Pergola Columns with 3-Tier Stepped Stone Plinths & 4-Way Diagonal Timber Knee-Braces
  const pergolaXs = [208, 236];
  const pergolaZs = [49, 86, 118, 144];
  const beamY = GRADE + 41; // 55

  for (const pz of pergolaZs) {
    fillBox(g, b + 1, beamY - 12, pz - 1, b + 3, beamY - 9, pz + 4, m.quoin);
    strand(g, [[b + 2, beamY - 9, pz + 1], [b + 11, beamY, pz + 1]], m.timber, 1);
    fillBox(g, b + 1, beamY + 1, pz, 240, beamY + 3, pz + 3, m.timber);
  }

  for (const px of pergolaXs) {
    fillBox(g, px, beamY, 48, px + 3, beamY + 2, 148, m.timber);
    for (const postZ of pergolaZs) {
      fillBox(g, px - 3, GRADE, postZ - 3, px + 6, GRADE + 2, postZ + 6, m.quoin);
      fillBox(g, px - 2, GRADE + 3, postZ - 2, px + 5, GRADE + 6, postZ + 5, m.wainscot);
      fillBox(g, px - 1, GRADE + 7, postZ - 1, px + 4, GRADE + 8, postZ + 4, m.quoin);
      fillBox(g, px - 1, GRADE + 9, postZ - 1, px + 4, GRADE + 9, postZ + 4, m.iron, MAT_METAL);
      fillBox(g, px, GRADE + 10, postZ, px + 3, beamY, postZ + 3, m.timber);

      if (postZ > 52) {
        strand(g, [[px + 1, beamY - 10, postZ], [px + 1, beamY, postZ - 10]], m.timber, 1);
      }
      if (postZ < 140) {
        strand(g, [[px + 2, beamY - 10, postZ + 3], [px + 2, beamY, postZ + 13]], m.timber, 1);
      }
      strand(g, [[px, beamY - 10, postZ + 1], [px - 9, beamY + 1, postZ + 1]], m.timber, 1);
      if (px < 230) {
        strand(g, [[px + 3, beamY - 10, postZ + 2], [px + 12, beamY + 1, postZ + 2]], m.timber, 1);
      }
    }
  }

  // Pergola rafters, layered vine foliage canopy & cohesive hanging purple grape clusters
  for (let gz = 54; gz <= 144; gz += 12) {
    fillBox(g, b + 2, beamY + 4, gz, 240, beamY + 5, gz + 1, m.plank);
  }
  strand(g, [[235, GRADE + 9, 85], [236, GRADE + 24, 89], [239, beamY + 4, 87]], m.plank, 1);
  strand(g, [[207, GRADE + 9, 117], [208, GRADE + 25, 121], [211, beamY + 4, 119]], m.plank, 1);

  for (let vx = 188; vx <= 236; vx += 16) {
    for (let vz = 58; vz <= 138; vz += 20) {
      const waveH = ((vx + vz) % 3) + 2;
      const colLeaf = ((vx + vz) & 4) === 0 ? m.foliageA : m.foliageB;
      fillBox(g, vx - 6, beamY + 6, vz - 7, vx + 6, beamY + 6 + waveH, vz + 7, colLeaf);
      if (((vx + vz) % 8) === 0) {
        fillBox(g, vx - 3, beamY + 7 + waveH, vz - 3, vx + 3, beamY + 8 + waveH, vz + 3, m.foliageB);
      }
      const drop = 6 + ((vx + vz) % 2);
      stampHangingGrapeCluster(g, vx, beamY + 3, vz, drop, m, ((vx + vz) & 4) !== 0);
    }
  }

  // East 2F Facade: Glazed Manor Suite Window (#14), Loft Loading Doors + Hoist Jib, Crest Panel & North Louver
  carveGlazedWindowX(g, b, y2Win, 128, 1, 7, 16, m, rawPanes, glassTint);

  // Carved stone & timber vintner barrel-crest wall relief over East terrace arch (z = 100..109, y = 78..92)
  fillBox(g, b + 1, y2Win + 1, 100, b + 3, y2Win + 15, 109, m.quoin);
  fillBox(g, b + 2, y2Win + 3, 102, b + 3, y2Win + 13, 107, m.plank);
  fillBox(g, b + 3, y2Win + 5, 102, b + 3, y2Win + 5, 107, m.iron, MAT_METAL);
  fillBox(g, b + 3, y2Win + 11, 102, b + 3, y2Win + 11, 107, m.iron, MAT_METAL);

  // East 2F Press-Loft Loading Shutter Hatch (z = 61..73, y = 74..94) + Projecting Oak Hoist Jib Beam
  fillBox(g, b + 1, floor2 + 5, 59, b + 3, floor2 + 6, 75, m.quoin);
  fillBox(g, b + 1, floor2 + 7, 60, b + 2, floor2 + 25, 61, m.timber);
  fillBox(g, b + 1, floor2 + 7, 73, b + 2, floor2 + 25, 74, m.timber);
  fillBox(g, b + 1, floor2 + 7, 62, b + 1, floor2 + 24, 72, m.plank);
  fillBox(g, b + 2, floor2 + 11, 61, b + 2, floor2 + 11, 66, m.iron, MAT_METAL);
  fillBox(g, b + 2, floor2 + 20, 68, b + 2, floor2 + 20, 73, m.iron, MAT_METAL);
  fillBox(g, b - 2, floor2 + 27, 66, b + 10, floor2 + 29, 68, m.timber);
  strand(g, [[b + 2, floor2 + 22, 67], [b + 7, floor2 + 27, 67]], m.timber);
  fillBox(g, b + 9, floor2 + 19, 67, b + 9, floor2 + 27, 67, m.iron, MAT_METAL);

  // East 2F North louvered ventilation casement (z = 38, y = 77..91)
  fillBox(g, b + 1, y2Win - 1, 33, b + 3, y2Win, 43, m.quoin);
  fillBox(g, b + 1, y2Win + 14, 33, b + 3, y2Win + 15, 43, m.quoin);
  for (let ly = y2Win + 2; ly <= y2Win + 12; ly += 4) {
    fillBox(g, b + 1, ly, 35, b + 2, ly, 41, m.shutter);
  }

  /* ==========================================================================
   * 9. Final Door/Stairwell Clearance Locks, Connectivity Prune & Handle Build
   * ======================================================================== */
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let s = 0; s < 14; s += 1) {
    const syTop = GRADE - 1 + (s + 1) * stairRise;
    const sz1 = sz - s * stairRun;
    const sz0 = sz1 - (stairRun - 1);
    clearRegion(g, sx, syTop + 1, sz0, sx + stairWidth - 1, Math.min(PLATE - 1, syTop + 46), sz1);
  }
  clearRegion(g, sx, midY + 1, 52, sx + stairWidth + 1, PLATE - 1, 67);
  for (let s = 0; s < 13; s += 1) {
    const syTop = midY + (s + 1) * stairRise;
    const sx0 = sx + stairWidth + 2 + s * stairRun;
    const sx1 = sx0 + (stairRun - 1);
    clearRegion(g, sx0, syTop + 1, 52, sx1, PLATE - 1, 67);
  }
  clearRegion(g, 104, floor2 + 1, 48, 134, PLATE - 1, 72);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const ceil1 = +(((floor2 - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((PLATE - floor2 - 1) * VS).toFixed(4));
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
    hz: +(((TREADS * 2) * VS).toFixed(4)),
  });

  const mainDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const eastTerraceDoorRect = Object.freeze({
    x: lx(b - 1),
    z: lz(106),
    hx: +(3 * VS).toFixed(4),
    hz: +(8 * VS).toFixed(4),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(50.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(150.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(48.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(128.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(48.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(100.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(152.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(48.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(124.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(56.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a - 2), z: lz(128.5), hx: +(3.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(128.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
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
        doors: Object.freeze([mainDoorRect, eastTerraceDoorRect]),
        windows: winRects1F,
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

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? glassTint,
      })
    )
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: ['vintner_barrel_cellar_hall', 'manor_hearth_dining_room', 'patrician_vineyard_suite'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: partX + 20, z: 54, tag: 'wine_barrel_cellar', reservedOnly: true },
      { floor: 0, x: a + 52, z: 82, tag: 'manor_dining_hall', reservedOnly: true },
      { floor: 1, x: partX + 18, z: 56, tag: 'lord_canopy_bedchamber', reservedOnly: true },
    ],
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((PLATE - floor2) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate: PLATE },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(resolvedId, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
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
  return h;
}

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.625,10.375,11.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.489,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.992,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.489,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.992,"z":0,"hx":3.2205,"hz":4.4625,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.2405,"z":-2.0628,"hx":2.972,"hz":2.3998,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.2405,"z":2.4198,"hx":2.972,"hz":2.0428,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.992,"z":0,"hx":3.2205,"hz":4.4625,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.2405,"z":0,"hx":2.972,"hz":4.4625,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.0597,0,-2.0628],[1.4573,0,-2.0628]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.2405,0,-0.6229],[3.2405,0,1.1941]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.0597,4.15,0],[1.4573,4.15,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.992,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.2405,0,-2.0628]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.2405,0,2.4198]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.992,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.2405,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.489,"z":0,"hx":2.7235,"hz":4.4625,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.7435,"z":-2.4198,"hx":3.469,"hz":2.0428,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.7435,"z":2.0628,"hx":3.469,"hz":2.3998,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.489,"z":0,"hx":2.7235,"hz":4.4625,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.7435,"z":0,"hx":3.469,"hz":4.4625,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.8549,0,-2.4198],[0.6621,0,-2.4198]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.7435,0,-1.1941],[2.7435,0,0.6229]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.8549,4.15,0],[0.6621,4.15,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.489,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.7435,0,-2.4198]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.7435,0,2.0628]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.489,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.7435,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const entryId = "c9_blp_vineyard_estate_manor";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.2813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5291,"y":0,"z":-0.0797},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5291,"y":0,"z":-0.8297},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5291,"y":0,"z":-0.0797},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5291,"y":0,"z":1.2478},"yaw":3.1416},"contactLocal":{"position":{"x":1.5291,"y":0,"z":0.4978},"yaw":3.1416},"exitLocal":{"position":{"x":1.5291,"y":0,"z":1.2478},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5291,"y":0,"z":-0.2956},"yaw":3.1416},"contactLocal":{"position":{"x":1.5291,"y":0,"z":-0.9956},"yaw":3.1416},"exitLocal":{"position":{"x":1.5291,"y":0,"z":-0.2956},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.3813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5291,0,-0.8297],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.5291,0,0.4978]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.5291,0,-0.9956],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
