/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_redredged_canal_watermill.js
 * Session 4 LA01 Seat Carbon-08 Dedicated Large-Building Mastercraft Module:
 * c9_blp_redredged_canal_watermill (Redredged Canal Watermill)
 *
 * Hydraulic & architectural highlights at 1/16m (0.0625m), GRADE = 14 (minY = -0.875m):
 * 1. Full-Depth Grounded Underwater Foundations (gy = 0 / -0.875m): every canal embankment,
 *    upstream/downstream cutwater nose, sluice pier, gate sill, spillway weir, millhouse
 *    waterside wall foundation, and catwalk pier descends solidly and continuously to gy = 0.
 * 2. Staggered Old-vs-New Embankments: north battered dark-slate & mossy retreating quay steps
 *    interlock via a bold horizontal/vertical offset joint into newly raised pale cut-ashlar
 *    canal walls fitted with fresh white-oak fender strakes.
 * 3. Sluice Gate Grooves & Bypass Spillway: twin upstream ashlar sluice piers with 3-cell
 *    recessed vertical gate grooves, fresh oak gate leaf, and forged-iron screw-jack hoist,
 *    flanked on the outer west by a dedicated bypass spillway channel with an iron trash rack
 *    and stepped stone drop-weir.
 * 4. Waterside Maintenance Catwalk, Cross-Canal Footbridge & Spinning Waterwheel: diagonal-braced
 *    anti-slip timber catwalk and cross-canal footbridge linking the sluice gantry to the west
 *    millhouse bearing-inspection doorway, keeping >= 5-cell 360-degree clearance around the
 *    isolated 'canal_waterwheel' kinetic submesh.
 * 5. Four-Elevation High-Relief Millhouse: asymmetric front millstone monument vs grain-weighing
 *    dock, east 2F projecting sack-hoist lucarne & wagon dock, rear stone-arched gear-service
 *    portal & iron downspout, and 18 through-wall glazed windows with real glassPanes.
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 72;
const PLAN_B = 220;
const PLAN_C = 28;
const PLAN_D = 144;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 146
const TREADS = 17;
const PLATE = 112;
const RISE = 36;
const OVER = 5;

export const spec = Object.freeze({
  id: 'c9_blp_redredged_canal_watermill',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([6, 10]),
  span: Object.freeze([233, 165, 150]),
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

const PALETTE_MAT_KEY = new WeakMap();
function tagMat(fn, key) {
  if (typeof fn === 'function') PALETTE_MAT_KEY.set(fn, key);
  return fn;
}

function makeWatermillMaterials() {
  const oldStoneHex = 0x525c61;
  const mossStoneHex = 0x425b46;
  const newAshlarHex = 0xe0d9c8;
  const newCopingHex = 0xede6d6;
  const wallHex = 0xe2dacb;
  const wainscotHex = 0x677075;
  const quoinHex = 0x8a9194;
  const darkOakHex = 0x523824;
  const freshOakHex = 0xd2ae76;
  const plankHex = 0x886140;
  const roofHex = 0x384f61;
  const shutterHex = 0x355c57;

  return {
    canalBed: tagMat(stoneBand(0x3a4347, 0x2f373b), 'stone'),
    oldQuay: tagMat(stoneBand(oldStoneHex, shadeColorHex(oldStoneHex, 0.86)), 'stone'),
    mossQuay: tagMat(stoneBand(mossStoneHex, shadeColorHex(mossStoneHex, 0.88)), 'stone'),
    newAshlar: tagMat(stoneBand(newAshlarHex, shadeColorHex(newAshlarHex, 0.92)), 'ashlar'),
    newCoping: tagMat(stoneBand(newCopingHex, shadeColorHex(newCopingHex, 0.94)), 'ashlar'),
    plinth: tagMat(stoneBand(0x4d5559, 0x3f464a), 'ashlar'),
    wainscot: tagMat(stoneBand(wainscotHex, shadeColorHex(wainscotHex, 0.9)), 'ashlar'),
    quoin: tagMat(stoneBand(quoinHex, shadeColorHex(quoinHex, 1.07)), 'ashlar'),
    wall: tagMat(stoneBand(wallHex, shadeColorHex(wallHex, 0.93)), 'plaster'),
    timber: tagMat(timberBand(darkOakHex), 'timber'),
    freshOak: tagMat(timberBand(freshOakHex), 'timber'),
    plank: tagMat(timberBand(plankHex), 'timber'),
    floor1: tagMat(timberBand(0x755235), 'timber'),
    floor2: tagMat(timberBand(0x825c3c), 'timber'),
    roof: tagMat(roofBand(roofHex, shadeColorHex(roofHex, 0.85)), 'tile'),
    roofAlt: tagMat(roofBand(shadeColorHex(roofHex, 0.84), shadeColorHex(roofHex, 0.76)), 'tile'),
    shutter: tagMat(timberBand(shutterHex), 'timber'),
    cobble: tagMat(stoneBand(0x6e6960, 0x5e5951), 'stone'),
    granite: tagMat(stoneBand(0x9a958c, 0x827d75), 'stone'),
    iron: tagMat(timberBand(0x3a414a), 'iron'),
    brass: tagMat(timberBand(0xc79a44), 'brass'),
  };
}

function resolveFillMat(colFn, mat) {
  if (mat !== 1 && mat !== undefined && mat !== null) return mat;
  if (typeof colFn === 'function' && PALETTE_MAT_KEY.has(colFn)) return PALETTE_MAT_KEY.get(colFn);
  return 'stone';
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, Math.min(x0, x1));
  const hi = Math.min(g.dimX - 1, Math.max(x0, x1));
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const isFn = typeof colFn === 'function';
  const resolvedMat = resolveFillMat(colFn, mat);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, isFn ? colFn(x, y, z) : colFn, resolvedMat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const resolvedMat = resolveFillMat(colFn, mat);
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      fillSpanX(g, x0, x1, y, z, colFn, resolvedMat);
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

function sculptMillRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 3, cover, wall, over = 5 }) {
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
        const wallMat = resolveFillMat(wall, 1);
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall, wallMat);
        }
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      const coverMat = resolveFillMat(cover, 1);
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover, coverMat);
      }
    }
  }
}

function carveGlazedWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, tint = 0xd8eff7) {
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

function carveGlazedWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, tint = 0xd8eff7) {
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
    const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 6));
    const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 6));
    fillBox(g, Math.min(xOut1, xOut2), wy, sz0, Math.max(xOut1, xOut2), wy + height - 1, sz1, m.shutter);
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

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panes, tint = 0xd8eff7) {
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

function stampLantern(g, lx, ly, lz, m) {
  fillBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.iron, MAT_METAL);
  fillBox(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 5, lz + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, lx - 2, ly + 6, lz - 2, lx + 2, ly + 6, lz + 2, m.brass, MAT_METAL);
  fillBox(g, lx, ly + 7, lz, lx, ly + 8, lz, m.iron, MAT_METAL);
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

function _buildRoomKitBase(id = spec.id, ctx = {}) {
  const g = grid(248, 196, 180, VS);
  const m = makeWatermillMaterials();

  const a = PLAN_A; // 72
  const b = PLAN_B; // 220
  const c = PLAN_C; // 28
  const d = PLAN_D; // 144
  const mid = PLAN_MID; // 146

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 20;
  const floor2 = GRADE + TREADS * stairRise - 1; // 64
  const upperMeters = +((TREADS * stairRise) * VS).toFixed(4); // 3.1875m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];
  const glassTint = 0xd8eff7;

  /* ==========================================================================
   * 1. Grounded Millhouse Plinth & Full-Depth West Canal Hydraulic Foundations
   *    (100% of canal walls, piers, cutwaters, sills & waterside walls hit gy=0!)
   * ======================================================================== */
  // Main millhouse foundation plinth: keep western waterside strip x = a-4..a+12 100% SOLID to gy=0!
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  // Only hollow the dry landward interior east of x = a + 14 (never under the canal or waterside wall!)
  clearRegion(g, a + 14, 3, c + 10, b - 10, GRADE - 3, d - 10);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // Continuous redredged canal stone riverbed slab across x = 6..a-1, z = 10..158 at gy = 0..1
  fillBox(g, 6, 0, 10, a - 1, 1, 158, m.canalBed);

  // (A) Outer West Canal Embankment: Staggered Old Retreating Stone (North) vs Newly Raised Ashlar (South)
  // North Old Weathered & Moss-Banded Retreating Embankment (z = 10..85, stepped x = 6..15 -> 6..11, solid to gy=0!)
  fillBox(g, 6, 0, 10, 15, 5, 85, m.mossQuay);
  fillBox(g, 6, 6, 10, 14, 10, 85, m.oldQuay);
  fillBox(g, 6, 11, 10, 12, 16, 85, m.oldQuay);
  fillBox(g, 6, 17, 10, 10, 19, 85, m.mossQuay);
  // Old stone mooring bollard on north bank
  fillBox(g, 7, 20, 42, 9, 24, 44, m.oldQuay);

  // South Newly Raised Cut-Ashlar Embankment (z = 80..158, x = 8..17, solid gy = 0..25!)
  // Overlaps z = 80..85 with a bold 5-cell plan step (x=17 vs x=12) and 6-cell height step (gy=25 vs gy=19)!
  fillBox(g, 8, 0, 80, 17, 6, 158, m.oldQuay);
  fillBox(g, 8, 7, 80, 17, 23, 158, m.newAshlar);
  fillBox(g, 7, 24, 80, 18, 25, 158, m.newCoping);
  // Toothed ashlar bonding courses interlocking into the old north wall at z = 76..82
  fillBox(g, 7, 11, 76, 14, 15, 80, m.newAshlar);
  fillBox(g, 7, 17, 78, 13, 21, 82, m.newCoping);
  // Fresh white-oak timber fender strakes & grounded rubbing posts along the new ashlar water face (x = 18)
  for (const fz of [90, 110, 134, 150]) {
    fillBox(g, 18, 0, fz, 18, 23, fz + 2, m.freshOak);
  }
  fillBox(g, 18, 14, 88, 18, 15, 154, m.freshOak);
  fillBox(g, 18, 20, 88, 18, 21, 154, m.freshOak);

  // (B) Bypass Spillway Channel (旁通泄水渠, x = 16..28 north / x = 19..28 south, z = 12..156)
  // Upstream Forged-Iron Trash Rack (拦污铁栅) on grounded stone sill at z = 20..22
  fillBox(g, 16, 0, 20, 28, 4, 22, m.oldQuay);
  fillBox(g, 15, 17, 20, 29, 19, 22, m.newCoping);
  for (let tx = 17; tx <= 27; tx += 3) {
    fillBox(g, tx, 5, 21, tx, 16, 21, m.iron, MAT_METAL);
  }
  fillBox(g, 16, 11, 21, 28, 11, 21, m.iron, MAT_METAL);

  // Stepped Cut-Stone Bypass Spillway Weir (跌水石槛, z = 54..68, grounded solidly to gy = 0!)
  fillBox(g, 16, 0, 54, 28, 11, 58, m.newCoping);
  fillBox(g, 16, 0, 59, 28, 8, 62, m.newAshlar);
  fillBox(g, 16, 0, 63, 28, 5, 66, m.oldQuay);
  for (const bx of [18, 22, 26]) {
    fillBox(g, bx, 0, 68, bx + 1, 3, 69, m.oldQuay);
  }

  // (C) Central Masonry Divider Wall & Upstream/Downstream Pointed Cutwaters (分水尖墩, x = 29..36, solid to gy=0!)
  // Main divider body (z = 20..146, x = 29..36): old mossy lower courses + newly capped pale ashlar top!
  fillBox(g, 29, 0, 20, 36, 9, 146, m.mossQuay);
  fillBox(g, 29, 10, 20, 36, 23, 76, m.oldQuay);
  fillBox(g, 29, 10, 74, 36, 24, 146, m.newAshlar);
  fillBox(g, 28, 24, 20, 37, 25, 146, m.newCoping);
  // Upstream Triangular Cutwater Nose (北分水尖墩, z = 11..19, solid from gy = 0 to gy = 23!)
  for (let dz = 0; dz < 9; dz += 1) {
    const z = 11 + dz;
    const half = Math.floor(dz * 0.45);
    fillBox(g, 32 - half, 0, z, 33 + half, 9, z, m.mossQuay);
    fillBox(g, 32 - half, 10, z, 33 + half, 22, z, m.oldQuay);
    fillBox(g, 32 - half, 23, z, 33 + half, 23, z, m.newCoping);
  }
  // Downstream Triangular Cutwater Nose (南分水尖墩, z = 147..155, solid from gy = 0 to gy = 23!)
  for (let dz = 0; dz < 9; dz += 1) {
    const z = 155 - dz;
    const half = Math.floor(dz * 0.45);
    fillBox(g, 32 - half, 0, z, 33 + half, 8, z, m.oldQuay);
    fillBox(g, 32 - half, 9, z, 33 + half, 22, z, m.newAshlar);
    fillBox(g, 32 - half, 23, z, 33 + half, 23, z, m.newCoping);
  }

  // (D) Millhouse-Side Waterside Breast Wall (x = 63..71, z = 12..156, 100% solid down to gy = 0!)
  // North old mossy embankment section (z = 12..54) stepping up into new ashlar wheel-breast wall (z = 52..156)
  fillBox(g, 65, 0, 12, a - 1, 8, 54, m.mossQuay);
  fillBox(g, 65, 9, 12, a - 1, 18, 54, m.oldQuay);
  fillBox(g, 63, 0, 52, a - 1, 7, 156, m.mossQuay);
  fillBox(g, 63, 8, 52, a - 1, 24, 156, m.newAshlar);
  fillBox(g, 63, 25, 52, a - 1, 25, 156, m.newCoping);
  // Dredged stone wheel-pit sole plate at gy = 0..2 between x = 37..62 (7 cells below lowest wheel blade gy=10!)
  fillBox(g, 37, 0, 54, 62, 2, 114, m.canalBed);

  // (E) Upstream Twin Cut-Stone Sluice Piers, Vertical Recessed Sluice Grooves & Iron Screw-Jack Hoist (z = 24..38)
  // West Sluice Pier (x = 29..39, gy = 0..46) & East Sluice Pier (x = 61..71, gy = 0..46) — solid to gy = 0!
  fillBox(g, 29, 0, 24, 39, 45, 38, m.newAshlar);
  fillBox(g, 61, 0, 24, a - 1, 45, 38, m.newAshlar);
  fillBox(g, 28, 46, 23, 40, 47, 39, m.newCoping);
  fillBox(g, 60, 46, 23, a - 1, 47, 39, m.newCoping);
  // Carve crisp 3-cell-wide x 3-cell-deep vertical sluice gate grooves (石闸槽) at z = 30..32!
  clearRegion(g, 37, 5, 30, 39, 44, 32);
  clearRegion(g, 61, 5, 30, 63, 44, 32);
  // Grounded stone sluice bottom sill (闸门底槛, gy = 0..4, z = 29..33)
  fillBox(g, 37, 0, 29, 63, 4, 33, m.newCoping);
  // Fresh white-oak sluice gate leaf raised 4 cells above sill (gy = 9..28) + iron cross-straps
  fillBox(g, 38, 9, 31, 62, 28, 31, m.freshOak);
  fillBox(g, 38, 12, 30, 62, 13, 32, m.iron, MAT_METAL);
  fillBox(g, 38, 24, 30, 62, 25, 32, m.iron, MAT_METAL);
  // Sluice head-beam gantry & forged-iron screw-jack hoist (锻铁螺杆启闭机)
  fillBox(g, 29, 48, 28, a - 1, 50, 34, m.timber);
  fillBox(g, 48, 51, 29, 52, 53, 33, m.iron, MAT_METAL);
  fillBox(g, 49, 28, 30, 51, 59, 32, m.iron, MAT_METAL);
  fillBox(g, 45, 55, 31, 55, 55, 31, m.iron, MAT_METAL);
  fillBox(g, 50, 55, 26, 50, 55, 36, m.iron, MAT_METAL);

  // (F) Waterside Maintenance Catwalk & Cross-Canal Footbridges (all support piers grounded to gy = 0!)
  // 1) South Cross-Canal Footbridge (z = 118..130, x = 10..71, deck at gy = 26..27)
  // Bridge pier extensions on divider wall & millbank grounded continuously to gy = 0
  fillBox(g, 29, 0, 118, 37, 25, 130, m.newAshlar);
  fillBox(g, 62, 0, 118, a - 1, 25, 130, m.newAshlar);
  // Diagonal oak knee-braces supporting bridge spans over bypass & wheel-race channels
  for (const bz of [120, 128]) {
    strand(g, [[17, 17, bz], [23, 25, bz]], m.timber, 1, 'timber');
    strand(g, [[29, 17, bz], [23, 25, bz]], m.timber, 1, 'timber');
    strand(g, [[37, 15, bz], [46, 25, bz]], m.timber, 1, 'timber');
    strand(g, [[62, 15, bz], [53, 25, bz]], m.timber, 1, 'timber');
  }
  fillBox(g, 11, 26, 118, a - 1, 27, 130, m.freshOak);
  // Anti-slip transverse deck cleats
  for (let cx = 14; cx <= 68; cx += 6) {
    fillBox(g, cx, 28, 120, cx, 28, 128, m.timber);
  }
  // Footbridge timber handrails & posts (gy = 28..36)
  fillBox(g, 11, 35, 118, a - 1, 36, 119, m.timber);
  fillBox(g, 11, 35, 129, a - 1, 36, 130, m.timber);
  for (const px of [12, 28, 37, 50, 63]) {
    fillBox(g, px, 28, 118, px + 1, 36, 119, m.timber);
    fillBox(g, px, 28, 129, px + 1, 36, 130, m.timber);
  }

  // 2) Longitudinal Waterside Maintenance Catwalk along Divider Wall (x = 27..38, z = 38..118, deck gy = 26..27)
  // Cantilevered 2 cells west over bypass with diagonal oak knee-braces anchored into grounded divider wall
  for (let pz = 44; pz <= 112; pz += 17) {
    strand(g, [[29, 19, pz], [26, 25, pz]], m.timber, 1, 'timber');
    strand(g, [[36, 19, pz], [38, 25, pz]], m.timber, 1, 'timber');
  }
  fillBox(g, 26, 26, 36, 38, 27, 118, m.freshOak);
  for (let cz = 40; cz <= 114; cz += 7) {
    fillBox(g, 28, 28, cz, 36, 28, cz, m.timber);
  }
  // West & East safety guardrails along longitudinal catwalk (east rail at x = 38 keeps 6 cells clear of wheel x = 44!)
  fillBox(g, 26, 35, 36, 27, 36, 118, m.timber);
  fillBox(g, 37, 35, 46, 38, 36, 118, m.timber);
  for (let pz = 38; pz <= 114; pz += 19) {
    fillBox(g, 26, 28, pz, 27, 36, pz + 1, m.timber);
    if (pz >= 46) {
      fillBox(g, 37, 28, pz, 38, 36, pz + 1, m.timber);
    }
  }

  // 3) Upstream Sluice Maintenance Cross-Walk (z = 36..45, x = 28..64, north of wheel sweep z >= 59!)
  strand(g, [[39, 17, 40], [47, 25, 40]], m.timber, 1, 'timber');
  strand(g, [[61, 17, 40], [53, 25, 40]], m.timber, 1, 'timber');
  fillBox(g, 28, 26, 36, 64, 27, 45, m.freshOak);
  fillBox(g, 38, 35, 44, 63, 36, 45, m.timber);
  for (const px of [39, 50, 62]) {
    fillBox(g, px, 28, 44, px + 1, 36, 45, m.timber);
  }

  // (G) Stationary Cast-Iron Drive Axle & Rotating 'canal_waterwheel' Submesh (360-deg clearance >= 5 cells!)
  const wy = 35;
  const wz = 84;
  const wr = 25; // Paddle sweep: y = 10..60 (bed gy=2), z = 59..109 (bridges z<=45 & z>=118), x = 44..57 (rails x<=38, breast x>=63)

  // Dressed-stone pillow-block bearing corbel on millhouse west wall + stationary iron drive axle (x = 59..77)
  fillBox(g, 63, 25, wz - 5, a - 1, wy - 3, wz + 5, m.newCoping);
  fillBox(g, 59, wy - 2, wz - 2, a + 5, wy + 2, wz + 2, m.iron, MAT_METAL);

  // Isolated 'canal_waterwheel' submesh: hub at x = 43..58 (touches stationary axle ONLY at x = 58/59!)
  const wheelOx = 43;
  const wheelOy = wy - wr;
  const wheelOz = wz - wr;
  const wheelGrid = grid(16, wr * 2 + 2, wr * 2 + 2, VS);
  fillBox(wheelGrid, 43 - wheelOx, wy - 3 - wheelOy, wz - 3 - wheelOz, 58 - wheelOx, wy + 3 - wheelOy, wz + 3 - wheelOz, m.iron, 'iron');
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const dist = Math.hypot(dy, dz);
      // Shroud rings & refitted bright white-oak stepped paddle buckets (x = 44..57)
      if (dist >= wr - 4 && dist <= wr - 1.5) {
        fillSpanX(wheelGrid, 45 - wheelOx, 56 - wheelOx, wy + dy - wheelOy, wz + dz - wheelOz, m.timber, 'timber');
      }
      if (dist > wr - 1.5 && dist <= wr + 0.4) {
        const angIdx = Math.round(((Math.atan2(dy, dz) + Math.PI) * 10) / Math.PI);
        if (angIdx % 2 === 0) {
          fillSpanX(wheelGrid, 44 - wheelOx, 57 - wheelOx, wy + dy - wheelOy, wz + dz - wheelOz, m.freshOak, 'timber');
        }
      } else if (
        dist > 3.5 &&
        dist < wr - 4 &&
        (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)
      ) {
        fillSpanX(wheelGrid, 46 - wheelOx, 47 - wheelOx, wy + dy - wheelOy, wz + dz - wheelOz, m.timber, 'timber');
        fillSpanX(wheelGrid, 54 - wheelOx, 55 - wheelOx, wy + dy - wheelOy, wz + dz - wheelOz, m.timber, 'timber');
      }
    }
  }

  /* ==========================================================================
   * 2. Additional Grounded Service Plinths (Rear Gear Apron, Front Yard, East Dock)
   * ======================================================================== */
  // Rear stone gear-service apron (x = 118..172, z = 16..24, solid to gy = 0)
  fillBox(g, 118, 0, 16, 172, GRADE - 1, c - 4, m.cobble);
  // NW & Rear stepped stone buttress footings (solid to gy = 0)
  fillBox(g, a - 2, 0, c - 7, a + 10, GRADE - 1, c - 4, m.oldQuay);
  fillBox(g, 180, 0, c - 6, 188, GRADE - 1, c - 4, m.plinth);

  // Front master entrance apron (x = 122..170, z = 148..158) + Asymmetric East-Front Grain Weighing Platform
  fillBox(g, 122, 0, d + 1, 170, GRADE - 1, 158, m.cobble);
  fillBox(g, 174, 0, d + 1, 214, GRADE + 4, 158, m.newAshlar);
  clearRegion(g, 180, 3, d + 4, 208, GRADE - 2, 154);
  fillBox(g, 174, GRADE + 5, d + 1, 214, GRADE + 5, 158, m.freshOak);
  // Short steps climbing onto the east-front grain weighing platform + iron scale stanchion
  fillBox(g, 170, 0, 149, 173, GRADE + 2, 156, m.newCoping);
  fillBox(g, 194, GRADE + 6, 152, 195, GRADE + 20, 153, m.iron, MAT_METAL);
  fillBox(g, 190, GRADE + 19, 152, 199, GRADE + 19, 153, m.iron, MAT_METAL);

  // Asymmetric West-Front Retired Granite Millstone Monument on grounded stone cradle (z = 148..156, x = 86..104)
  fillBox(g, 84, 0, d + 1, 106, GRADE + 2, 156, m.oldQuay);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 7.2 && r >= 2.1) {
        fillBox(g, 95 + dx, GRADE + 9 + dy, 150, 95 + dx, GRADE + 9 + dy, 153, m.granite);
      }
    }
  }

  // East Grain-Wagon Loading Dock (x = 221..238, z = 64..108, grounded to gy = 0)
  fillBox(g, b + 1, 0, 64, 238, GRADE + 6, 108, m.plinth);
  clearRegion(g, b + 5, 3, 70, 233, GRADE + 1, 102);
  fillBox(g, b + 1, GRADE + 7, 64, 238, GRADE + 7, 108, m.plank);
  fillBox(g, 237, GRADE + 4, 64, 238, GRADE + 8, 108, m.freshOak);
  // Steps descending on south end of East loading dock (z = 109..116)
  fillBox(g, b + 2, 0, 109, 234, GRADE + 3, 112, m.quoin);
  fillBox(g, b + 2, 0, 113, 234, GRADE - 1, 116, m.quoin);

  /* ==========================================================================
   * 3. Two-Story Millhouse Structural Envelope & Four-Elevation Relief System
   * ======================================================================== */
  const buildWallPlane = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, PLATE, z1, m.wall);
  };
  buildWallPlane(a, c, b, c + 4);
  buildWallPlane(a, d - 4, b, d);
  buildWallPlane(a, c, a + 4, d);
  buildWallPlane(b - 4, c, b, d);

  // Postwar crisp pale-ashlar repair patches inlaid into lower wainscot & corners
  fillBox(g, a - 2, GRADE, c - 2, b + 2, GRADE + 4, c - 1, m.plinth);
  fillBox(g, a - 2, GRADE, d + 1, b + 2, GRADE + 4, d + 2, m.plinth);
  fillBox(g, b + 1, GRADE, c - 2, b + 2, GRADE + 4, d + 2, m.plinth);

  // Projecting stone wainscot drip-cap stringcourse (+2 cells proud at y = GRADE+15..GRADE+17)
  fillBox(g, a - 2, GRADE + 15, c - 2, b + 2, GRADE + 17, c - 1, m.quoin);
  fillBox(g, a - 2, GRADE + 15, d + 1, b + 2, GRADE + 17, d + 2, m.quoin);
  fillBox(g, a - 2, GRADE + 15, c - 2, a - 1, GRADE + 17, 50, m.quoin);
  fillBox(g, a - 2, GRADE + 15, 132, a - 1, GRADE + 17, d + 2, m.quoin);
  fillBox(g, b + 1, GRADE + 15, c - 2, b + 2, GRADE + 17, d + 2, m.quoin);

  // Layer-dividing >=2-cell corbelled oak joist belt course (y = floor2 - 5 .. floor2 + 1)
  fillBox(g, a - 2, floor2 - 2, c - 2, b + 2, floor2 + 1, c - 1, m.timber);
  fillBox(g, a - 2, floor2 - 2, d + 1, b + 2, floor2 + 1, d + 2, m.timber);
  fillBox(g, a - 3, floor2 - 2, c - 2, a - 1, floor2 + 1, d + 2, m.timber);
  fillBox(g, b + 1, floor2 - 2, c - 2, b + 2, floor2 + 1, d + 2, m.timber);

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

  // Eave wall-plate frieze (+2 cells proud) & stepped rafter corbels (+3 cells proud)
  fillBox(g, a - 2, PLATE - 7, c - 2, b + 2, PLATE - 4, c - 1, m.timber);
  fillBox(g, a - 2, PLATE - 7, d + 1, b + 2, PLATE - 4, d + 2, m.timber);
  fillBox(g, a - 2, PLATE - 7, c - 2, a - 1, PLATE - 4, d + 2, m.timber);
  fillBox(g, b + 1, PLATE - 7, c - 2, b + 2, PLATE - 4, d + 2, m.timber);
  for (let x = a + 10; x <= b - 10; x += 22) {
    fillBox(g, x - 1, PLATE - 4, c - 3, x + 1, PLATE - 1, c - 1, m.timber);
    fillBox(g, x - 1, PLATE - 4, d + 1, x + 1, PLATE - 1, d + 3, m.timber);
  }

  // Dressed pale-ashlar corner quoin piers (+2 cells proud on all 4 corners)
  for (const [xLo, xHi, zLo, zHi] of [
    [a - 2, a + 4, c - 2, c + 4],
    [b - 4, b + 2, c - 2, c + 4],
    [a - 2, a + 4, d - 4, d + 2],
    [b - 4, b + 2, d - 4, d + 2],
  ]) {
    fillBox(g, xLo, GRADE, zLo, xHi, PLATE - 4, zHi, m.newAshlar);
  }

  // Half-timber vertical bay posts (+2 cells proud) & diagonal knee-braces across all 4 walls
  for (const bx of [82, 114, 176, 210]) {
    fillBox(g, bx - 1, GRADE + 18, d + 1, bx + 1, PLATE - 4, d + 2, m.timber);
    strand(g, [[bx - 1, PLATE - 14, d + 2], [bx - 8, PLATE - 6, d + 2]], m.timber, 0, 'timber');
    strand(g, [[bx + 1, PLATE - 14, d + 2], [bx + 8, PLATE - 6, d + 2]], m.timber, 0, 'timber');
  }
  for (const bx of [84, 116, 174, 208]) {
    fillBox(g, bx - 1, floor2 + 2, c - 2, bx + 1, PLATE - 4, c - 1, m.timber);
    strand(g, [[bx, PLATE - 14, c - 2], [bx + (bx < mid ? 7 : -7), PLATE - 6, c - 2]], m.timber, 0, 'timber');
  }
  for (const bz of [36, 64, 104, 136]) {
    fillBox(g, a - 2, floor2 + 2, bz - 1, a - 1, PLATE - 4, bz + 1, m.timber);
    strand(g, [[a - 2, PLATE - 14, bz], [a - 2, PLATE - 6, bz + (bz < 86 ? 7 : -7)]], m.timber, 0, 'timber');
  }
  for (const bz of [34, 62, 108, 136]) {
    fillBox(g, b + 1, GRADE + 18, bz - 1, b + 2, PLATE - 4, bz + 1, m.timber);
  }

  /* ==========================================================================
   * 4. 2F Floor Slab, Walkable 17-Tread Staircase & Interior Gear Partition
   * ======================================================================== */
  fillBox(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, d - 5, m.floor2);

  const sx = a + 10; // 82..101
  const sz = d - 15; // 129
  const stairEndZ = sz - TREADS * stairRun; // 61
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads: TREADS,
    rise: stairRise,
    run: stairRun,
  };

  clearRegion(g, sx, floor2 - 3, stairEndZ + 1, sx + stairWidth - 1, floor2 + 2, sz + 1);
  fillBox(g, sx, GRADE, stairEndZ, sx + stairWidth - 1, floor2 - 1, stairEndZ + 2, m.timber);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    fillBox(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    fillBox(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
    fillBox(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
  }
  fillBox(g, sx + stairWidth, floor2 + 1, stairEndZ, sx + stairWidth, floor2 + 13, sz + 2, m.timber);

  // Structural interior millwright partition wall with wide walk-through arch
  const partX = mid + 22; // 168
  fillBox(g, partX, GRADE, c + 6, partX + 2, floor2 - 2, d - 32, m.wall);
  const intArchZ = Math.round((c + 6 + d - 32) * 0.5);
  clearRegion(g, partX, GRADE, intArchZ - 12, partX + 2, GRADE + 38, intArchZ + 12);
  fillBox(g, partX, GRADE + 39, intArchZ - 13, partX + 2, GRADE + 41, intArchZ + 13, m.timber);

  /* ==========================================================================
   * 5. Watertight Pitched Gable Roof, Vergeboard Brackets & Dormers
   * ======================================================================== */
  sculptMillRoof(g, {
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
  });
  const czMain = Math.round((c + d) * 0.5); // 86
  const ridgeTop = PLATE + 2 + RISE; // 150
  fillBox(g, a - OVER - 1, ridgeTop - 1, czMain - 1, b + OVER + 1, ridgeTop + 1, czMain + 1, m.timber);
  // Millwright brass weathervane finial on ridge
  fillBox(g, mid - 1, ridgeTop + 2, czMain - 1, mid + 1, ridgeTop + 14, czMain + 1, m.brass, MAT_METAL);
  fillBox(g, mid - 5, ridgeTop + 10, czMain, mid + 5, ridgeTop + 12, czMain, m.brass, MAT_METAL);

  // Gable Vergeboards & Stepped Timber Brackets on West & East gables
  for (const [gxEdge, dirX] of [
    [a, -1],
    [b, 1],
  ]) {
    for (let z = c - OVER; z <= d + OVER; z += 1) {
      const h = roofHeightAt(gxEdge, z, a, b, c, d, PLATE, RISE, false, 3);
      fillBox(g, gxEdge + dirX, h - 3, z, gxEdge + dirX * 4, h, z, m.timber);
    }
    for (const bz of [c + 2, 56, czMain, 116, d - 2]) {
      const h = Math.min(PLATE + 10, roofHeightAt(gxEdge, bz, a, b, c, d, PLATE, RISE, false, 3));
      const baseB = bz === czMain ? ridgeTop - 14 : PLATE - 10;
      const topB = bz === czMain ? ridgeTop - 3 : h - 3;
      fillBox(g, gxEdge + dirX, baseB, bz - 1, gxEdge + dirX * 2, topB, bz + 1, m.timber);
      fillBox(g, gxEdge + dirX * 3, baseB + 4, bz - 1, gxEdge + dirX * 4, topB, bz + 1, m.timber);
    }
  }

  // Two front pitched roof dormers with real glassPanes (#1, #2)
  stampDormerOpenZ(g, 108, PLATE, d, 1, m, rawPanes, glassTint);
  stampDormerOpenZ(g, 186, PLATE, d, 1, m, rawPanes, glassTint);

  /* ==========================================================================
   * 6. Front Elevation (z = d = 144): Stepped Piers, Gallows-Braced Canopy,
   *    New-Harvest Mill Plaque & 5 Glazed Casement Windows (#3..#7)
   * ======================================================================== */
  const _frontWallRaw = wallFrame(g, 'front', d);
  const frontWall = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _frontWallRaw(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(frontWall, { center: 124, base: GRADE, spring: 56, half: 3, stone: m.wainscot, trim: m.newAshlar });
  steppedPier(frontWall, { center: 168, base: GRADE, spring: 56, half: 3, stone: m.wainscot, trim: m.newAshlar });

  // Gallows-braced entrance hood above y = 58 + carved "新麦开磨" millstone wooden plaque
  for (const px of [124, 168]) {
    fillBox(g, px - 2, 59, d + 1, px + 2, 62, d + 13, m.timber);
    strand(g, [[px, 48, d + 2], [px, 59, d + 11]], m.timber, 1, 'timber');
  }
  fillBox(g, 121, 60, d + 1, 171, 62, d + 13, m.freshOak);
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, 120 + r * 2, 63 + r, d + 1, 172 - r * 2, 64 + r, d + 14, m.roofAlt);
  }
  fillBox(g, 138, 61, d + 14, 154, 66, d + 15, m.timber);
  fillBox(g, 140, 62, d + 15, 152, 65, d + 15, m.brass, MAT_METAL);

  // Asymmetric West-Front stone lantern pier beside entrance
  fillBox(g, 118, GRADE, 150, 122, GRADE + 14, 154, m.newAshlar);
  stampLantern(g, 120, GRADE + 15, 152, m);

  const y1Win = GRADE + 18; // 32
  const y2Win = floor2 + 10; // 74
  carveGlazedWindowZ(g, 98, y1Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 194, y1Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 96, y2Win, d, 1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 146, y2Win + 2, d, 1, 7, 15, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 196, y2Win, d, 1, 7, 16, m, rawPanes, glassTint);

  // Front forged-iron eave rain gutter
  fillBox(g, a - 3, PLATE - 3, d + 3, b + 3, PLATE - 2, d + 3, m.iron, MAT_METAL);

  /* ==========================================================================
   * 7. Rear Elevation (z = c = 28): Gear-Service Stone Archway, Stepped
   *    Buttresses, Iron Dust-Vent Grille, Downspout & 4 Glazed Windows (#8..#11)
   * ======================================================================== */
  const _rearWallRaw = wallFrame(g, 'rear', c);
  const rearWall = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rearWallRaw(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(rearWall, { center: 124, base: GRADE, spring: 38, half: 3, stone: m.wainscot, trim: m.newAshlar });
  steppedPier(rearWall, { center: 164, base: GRADE, spring: 38, half: 3, stone: m.wainscot, trim: m.newAshlar });

  for (let dx = -14; dx <= 14; dx += 1) {
    const archTop = 38 + Math.floor(Math.sqrt(Math.max(0, 15 * 15 - dx * dx)));
    clearRegion(g, 144 + dx, GRADE, c - 2, 144 + dx, archTop, c + 2);
    const doorCol = dx === 0 ? m.iron : m.plank;
    const doorMat = dx === 0 ? MAT_METAL : 'timber';
    fillBox(g, 144 + dx, GRADE, c + 2, 144 + dx, archTop, c + 3, doorCol, doorMat);
  }
  archRing(rearWall, {
    center: 144,
    spring: 38,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: m.wainscot,
    joint: m.plinth,
    key: m.newAshlar,
  });
  for (const hy of [20, 32]) {
    fillBox(g, 131, hy, c + 1, 142, hy + 1, c + 1, m.iron, MAT_METAL);
    fillBox(g, 146, hy, c + 1, 157, hy + 1, c + 1, m.iron, MAT_METAL);
  }

  // Heavy battered NW waterside buttress & East-Rear stepped buttress
  fillBox(g, a - 1, GRADE, c - 6, a + 8, GRADE + 26, c - 1, m.oldQuay);
  fillBox(g, a - 1, GRADE + 27, c - 5, a + 8, GRADE + 29, c - 1, m.newCoping);
  fillBox(g, a, GRADE + 30, c - 3, a + 6, floor2 - 3, c - 1, m.newAshlar);

  fillBox(g, 181, GRADE, c - 5, 186, GRADE + 26, c - 1, m.wainscot);
  fillBox(g, 181, GRADE + 27, c - 5, 186, GRADE + 28, c - 1, m.quoin);
  fillBox(g, 182, GRADE + 29, c - 3, 185, floor2 - 3, c - 1, m.wainscot);

  // Rear 1F & 2F windows (#8..#11) + 1F East forged-iron flour-dust ventilation grille
  carveGlazedWindowZ(g, 98, y1Win, c, -1, 7, 16, m, rawPanes, glassTint);
  carveIronGrilleVentZ(g, 200, GRADE + 23, c, -1, 6, 12, m);
  carveGlazedWindowZ(g, 98, y2Win, c, -1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 144, y2Win, c, -1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowZ(g, 198, y2Win, c, -1, 7, 16, m, rawPanes, glassTint);

  // Rear eave forged-iron gutter + vertical downspout at x = 114
  fillBox(g, a - 3, PLATE - 3, c - 3, b + 3, PLATE - 2, c - 3, m.iron, MAT_METAL);
  fillBox(g, 112, PLATE - 9, c - 4, 116, PLATE - 4, c - 2, m.iron, MAT_METAL);
  fillBox(g, 113, GRADE + 2, c - 3, 115, PLATE - 10, c - 2, m.iron, MAT_METAL);
  for (const cy of [30, 56, 82]) {
    fillBox(g, 112, cy, c - 3, 116, cy, c - 1, m.iron, MAT_METAL);
  }

  /* ==========================================================================
   * 8. West Waterside Elevation (x = a = 72): Bearing-Inspection Doorway,
   *    Wheel-Splash Pent-Hood, 1F Gear Vent & 3 Glazed 2F Windows (#12..#14)
   * ======================================================================== */
  // Elevated West Bearing-Inspection Doorway opening onto South Cross-Canal Footbridge (z = 120..128, gy = 28..56)
  clearRegion(g, a - 2, 28, 120, a + 5, 56, 128);
  fillBox(g, a - 2, 26, 119, a + 4, 27, 129, m.newCoping);
  fillBox(g, a - 3, 28, 118, a - 1, 57, 119, m.newAshlar);
  fillBox(g, a - 3, 28, 129, a - 1, 57, 130, m.newAshlar);
  fillBox(g, a - 4, 57, 117, a + 1, 60, 131, m.newCoping);
  // Recessed oak inspection door leaf ajar/framed + warm iron lantern beside footbridge landing
  stampLantern(g, a - 3, 46, 115, m);

  // 1F North gear-room iron-barred ventilation window above upstream sluice cross-walk
  carveIronGrilleVentX(g, a, 35, 48, -1, 5, 12, m);

  // Sloped timber-and-slate Wheel-Splash Deflector Hood above waterwheel (y = 63..67, x = 66..71, z = 64..104)
  fillBox(g, a - 6, floor2 - 1, 64, a - 1, floor2 + 1, 104, m.freshOak);
  fillBox(g, a - 5, floor2 + 2, 63, a - 1, floor2 + 3, 105, m.roofAlt);

  // Three 2F West glazed casement windows overlooking the canal & wheel (#12, #13, #14)
  carveGlazedWindowX(g, a, y2Win, 48, -1, 6, 15, m, rawPanes, glassTint);
  carveGlazedWindowX(g, a, y2Win, 84, -1, 7, 16, m, rawPanes, glassTint);
  carveGlazedWindowX(g, a, y2Win, 122, -1, 6, 15, m, rawPanes, glassTint);

  /* ==========================================================================
   * 9. East Grain-Yard Elevation (x = b = 220): Wagon Receiving Doorway,
   *    Projecting 2F Sack-Hoist Lucarne & 4 Glazed Windows (#15..#18)
   * ======================================================================== */
  // 1F Wide Stone-Linteled Grain Receiving Doorway opening onto East Loading Dock (z = 79..93, gy = 22..53)
  clearRegion(g, b - 5, GRADE + 8, 79, b + 2, GRADE + 39, 93);
  fillBox(g, b - 4, GRADE + 7, 78, b + 3, GRADE + 7, 94, m.quoin);
  fillBox(g, b + 1, GRADE + 8, 76, b + 3, GRADE + 40, 78, m.newAshlar);
  fillBox(g, b + 1, GRADE + 8, 94, b + 3, GRADE + 40, 96, m.newAshlar);
  fillBox(g, b - 4, GRADE + 40, 75, b + 4, GRADE + 43, 97, m.newCoping);
  // Recessed double-leaf oak receiving doors with forged-iron strap hinges
  fillBox(g, b - 2, GRADE + 8, 79, b - 1, GRADE + 39, 93, m.plank);
  fillBox(g, b, GRADE + 16, 80, b, GRADE + 17, 92, m.iron, MAT_METAL);
  fillBox(g, b, GRADE + 30, 80, b, GRADE + 31, 92, m.iron, MAT_METAL);

  // 2F Projecting Timber Sack-Hoist Lucarne Hood (挑出吊粮木阁, x = 221..231, z = 76..96, gy = 70..107)
  for (const cz of [78, 94]) {
    fillBox(g, b + 1, floor2 + 2, cz - 1, b + 6, floor2 + 5, cz + 1, m.timber);
    strand(g, [[b + 2, floor2 - 2, cz], [b + 9, floor2 + 6, cz]], m.timber, 1, 'timber');
  }
  fillBox(g, b + 1, floor2 + 6, 76, b + 10, floor2 + 8, 96, m.freshOak);
  fillBox(g, b + 1, floor2 + 9, 76, b + 10, floor2 + 31, 78, m.wall);
  fillBox(g, b + 1, floor2 + 9, 94, b + 10, floor2 + 31, 96, m.wall);
  fillBox(g, b + 9, floor2 + 9, 76, b + 10, floor2 + 31, 78, m.timber);
  fillBox(g, b + 9, floor2 + 9, 94, b + 10, floor2 + 31, 96, m.timber);
  // Recessed 2F loft double shutter doors inside lucarne
  fillBox(g, b + 2, floor2 + 9, 79, b + 3, floor2 + 30, 93, m.plank);
  fillBox(g, b + 4, floor2 + 15, 80, b + 4, floor2 + 15, 92, m.iron, MAT_METAL);
  fillBox(g, b + 4, floor2 + 25, 80, b + 4, floor2 + 25, 92, m.iron, MAT_METAL);
  // Projecting oak hoist beam & forged-iron pulley chain hook
  fillBox(g, b - 2, floor2 + 32, 85, b + 15, floor2 + 34, 87, m.timber);
  fillBox(g, b + 13, floor2 + 20, 86, b + 14, floor2 + 31, 86, m.iron, MAT_METAL);
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, b + 1, floor2 + 32 + r, 74 + r, b + 11, floor2 + 33 + r, 98 - r, m.roofAlt);
  }

  // East 1F & 2F flanking glazed casement windows (#15..#18)
  carveGlazedWindowX(g, b, y1Win, 46, 1, 6, 15, m, rawPanes, glassTint);
  carveGlazedWindowX(g, b, y1Win, 124, 1, 6, 15, m, rawPanes, glassTint);
  carveGlazedWindowX(g, b, y2Win, 46, 1, 6, 15, m, rawPanes, glassTint);
  carveGlazedWindowX(g, b, y2Win, 124, 1, 6, 15, m, rawPanes, glassTint);

  /* ==========================================================================
   * 10. Final Portal & Stairwell Locks, Connectivity Prune & Handle Assembly
   * ======================================================================== */
  fillBox(g, mid - 16, 0, d - 6, mid + 16, GRADE - 1, d + 5, m.cobble);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 5);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearRegion(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 34, tz);
  }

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
    hx: +(15.5 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const westBridgeDoorRect = Object.freeze({
    x: lx(a + 2),
    z: lz(124.5),
    hx: +(3 * VS).toFixed(4),
    hz: +(4.5 * VS).toFixed(4),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(98.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(194.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(98.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(46.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(124.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(96.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(146.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(196.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(98.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(144.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(198.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(48.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(84.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(122.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(46.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(124.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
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
        doors: Object.freeze([mainDoorRect, westBridgeDoorRect]),
        windows: winRects1F,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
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

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'canal_waterwheel',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([lx(50.5), ly(wy + 0.5), lz(wz + 0.5)]),
      speed: 0.72,
    }),
  ]);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: [
      { id: 'ground_hall', floor: 0, bounds: [a + 5, GRADE, c + 5, b - 5, floor2 - 3, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, floor2 + 1, c + 5, b - 5, PLATE - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: partX + 20, z: 68, tag: 'millstone_grinding_bed', reservedOnly: true },
      { floor: 0, x: a + 48, z: 82, tag: 'flour_sifting_troughs', reservedOnly: true },
      { floor: 1, x: partX + 18, z: 74, tag: 'grain_hopper_loft', reservedOnly: true },
    ],
    doorClearanceMeters: { width: 31 * VS, height: 45 * VS },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((PLATE - floor2 - 1) * VS).toFixed(4)],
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
    kineticParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }

  // Attach isolated 'canal_waterwheel' kinetic submesh at exact voxel offset
  ctx.inspectGrid?.(wheelGrid, 'canal_waterwheel', [wheelOx, wheelOy, wheelOz]);
  const wOcc = computeOccupiedBounds(wheelGrid);
  const wHandle = buildCraftAssetHandle(`${id}__canal_waterwheel`, wheelGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const shiftX = (wheelOx + wOcc.cx - occ.cx) * VS;
  const shiftY = (wheelOy + wOcc.minY - GRADE) * VS;
  const shiftZ = (wheelOz + wOcc.cz - occ.cz) * VS;
  for (const buf of wHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
  }
  const wheelGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: 'canal_waterwheel',
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: wHandle.object3D?.buffers ?? [],
    bounds: wHandle.bounds,
    children: wHandle.object3D?.children ?? [],
    userData: { kineticNode: 'canal_waterwheel', pivot: [lx(50.5), ly(wy + 0.5), lz(wz + 0.5)] },
    updateMatrix() {},
  };
  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(wheelGroup);
  ensureKineticNodeCompat(h.object3D, wheelGroup);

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
  h.clothParts = clothParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const entryId = 'c9_blp_redredged_canal_watermill';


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
    id: 'canal_watermill_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 5.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0, z: 5.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'canal_watermill',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'canal_watermill_station',
      kind: 'station',
      domain: 'mill',
      socket: 'canal_watermill_south_door',
      at: Object.freeze([1.0, 0, 3.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.57,9.44,9.38],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"mill_hall","x":0,"z":0,"hx":5,"hz":3.2}],"connectors":[],"targets":[{"id":"target_canal_watermill","kind":"mill","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"mill_hall","x":-2.2625,"z":0,"hx":2.7375,"hz":3.2},{"roomId":"ground_hall_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.8625,"z":0,"hx":2.1375,"hz":3.2}],"connectors":[{"id":"door_alt_ground_hall_alcove","kind":"doorway","from":"ground_hall","to":"ground_hall_alcove","points":[[-0.62,0,0],[1.58,0,0]]}],"targets":[{"id":"target_canal_watermill","kind":"mill","at":[-2.2625,0,0]},{"id":"ground_hall_alcove_target","kind":"room","at":[2.8625,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
