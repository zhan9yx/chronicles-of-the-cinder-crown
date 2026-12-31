/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_cypress_sea_belvedere.js
 * Unified Single Gold Version (Batch L2-Arch #16) — Greyharbor Freeport Landmark:
 * `c9_fpt_cypress_sea_belvedere` (Terraced Cypress Sea Belvedere / 柏树观海阶台)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `tile`, `timber`, `foliage`, `soil`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal coursed limestone masonry (`xy`/`zy`/`xz`), carved terracotta window drip
 *   hoods, warm backlit recessed ground-arcade windows (`d = -5`), carved open cupola
 *   clerestory transoms, and zero occluded glass panes (`0/17`).
 * - Zero floating cloth parts (`0/6`, all 6 kept by `clothPlacementSanitizer`, iron rods
 *   stamped first + contrasting brass collars stamped last at `t = -0.4, 0, +0.4`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`belvedere_wind_vane`
 *   continuous `rotate` without `amplitude`, `belvedere_hanging_bell` oscillate,
 *   `belvedere_brass_telescope` oscillate).
 * - Full unified `interactionSockets` (6), `atomicSpec.ports` (6), reconciled
 *   `storageProfile` (`slots: 12`), zero static water voxels, and pure-data 10-field
 *   `frontageSpec` across all 5 descriptor & handle sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_cypress_sea_belvedere';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid coastal limestone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const WIND_VANE_NODE = 'belvedere_wind_vane';
const HANGING_BELL_NODE = 'belvedere_hanging_bell';
const TELESCOPE_NODE = 'belvedere_brass_telescope';

const PLAN_A = 20;
const PLAN_B = 168;
const PLAN_C = 22;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 94
const TERRACE_Y = 66; // 1F vaulted loggia clear height = 52 cells (3.25m)
const PLATE = 108; // Belvedere pavilion cornice plate
const TREADS = 16;

const r4 = (n) => Math.round(n * 10000) / 10000;
const STORY1_M = r4((TERRACE_Y - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - TERRACE_Y) * VS); // 2.625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.9375,
  depthM: 8.0,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'harbor_terraced_stair_portal', planeCoordM: 4.0, normal: Object.freeze([0, 0, 1]), spanM: 9.9375, flushFace: false, cornerType: 'twin_ceremonial_stairs' }),
    Object.freeze({ side: 'rear', kind: 'sea_view_arcade_wall', planeCoordM: -4.0, normal: Object.freeze([0, 0, -1]), spanM: 9.9375, flushFace: false, cornerType: 'pilastered_retaining_arcade' }),
    Object.freeze({ side: 'left', kind: 'garden_walk_arcade_flank', planeCoordM: -4.9688, normal: Object.freeze([-1, 0, 0]), spanM: 8.0, flushFace: false, cornerType: 'cypress_planter_corner' }),
    Object.freeze({ side: 'right', kind: 'garden_walk_arcade_flank', planeCoordM: 4.9688, normal: Object.freeze([1, 0, 0]), spanM: 8.0, flushFace: false, cornerType: 'cypress_planter_corner' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'grand_harbor_arch_portal', at: Object.freeze([0, 0, 3.85]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(42 * VS), clearHeightM: r4(52 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_cypress_sea_belvedere', minX: -4.9688, maxX: 4.9688, minZ: -4.0, maxZ: 4.0, baseY: ORIGIN_Y, topY: 0, profile: 'coastal_limestone_retaining_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'coastal_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, 0.5625]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'retaining_arcade_limestone', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.5625, STORY1_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_belvedere_wind_vane', kind: 'wind_vane', at: Object.freeze([0, 8.625, -0.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 8.625 }),
    Object.freeze({ id: 'fix_belvedere_watch_bell', kind: 'hanging_bell', at: Object.freeze([0, 5.5, -0.375]), normal: Object.freeze([0, -1, 0]), clearanceM: 5.5 }),
    Object.freeze({ id: 'fix_belvedere_telescope', kind: 'harbor_telescope', at: Object.freeze([0, 4.3125, 0.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.3125 }),
    Object.freeze({ id: 'fix_portal_lantern_west', kind: 'lantern', at: Object.freeze([-1.6875, 2.125, 3.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_portal_lantern_east', kind: 'lantern', at: Object.freeze([1.6875, 2.125, 3.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '柏树观海阶台',
  nameEn: 'Terraced Cypress Sea Belvedere',
  category: 'building',
  districtId: 'freeport_harbor_garden_walk',
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  terraceY: TERRACE_Y,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 162, 154]),
  minY: ORIGIN_Y,
  doorW: 42 * VS,
  doorH: 52 * VS,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, STORY1_M]),
  rooms: Object.freeze([
    'lower_vaulted_harbor_arcade_1f',
    'mid_cypress_balustrade_terrace_2f',
    'octagonal_terracotta_belvedere_pavilion_2f',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(42 * VS).toFixed(4),
    height: +(52 * VS).toFixed(4),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 10) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 10) * VS).toFixed(4),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthogonalAshlar(hex, plane = 'xy', courseH = 7, blockW = 16) {
  const base = paint('ashlar', hex);
  const mortar = shiftHex(hex, -18);
  const warm = shiftHex(hex, 8);
  const cool = shiftHex(hex, -9);
  return (x, y, z) => {
    if (plane === 'xz') {
      const r = Math.floor(z / 12);
      const u = x + (r & 1) * 6;
      if (z % 12 === 0 || u % 14 === 0) return mortar;
      return ((Math.floor(u / 14) + r) & 1) === 0 ? base(x, y, z) : cool;
    }
    const uCoord = plane === 'zy' ? z : x;
    const cy = Math.floor(y / courseH);
    const u = uCoord + (cy & 1) * (blockW >> 1);
    if (y % courseH === 0 || u % blockW === 0) return mortar;
    const h = ((Math.floor(u / blockW) * 5 + cy * 3) & 3);
    if (h === 0) return warm;
    if (h === 2) return cool;
    return base(x, y, z);
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x9a9386),
    limestoneXY: makeOrthogonalAshlar(0xe6dccb, 'xy', 7, 16),
    limestoneZY: makeOrthogonalAshlar(0xe6dccb, 'zy', 7, 16),
    limestone: paint('ashlar', 0xe6dccb),
    marble: paint('plaster', 0xf3eee4),
    ochreTrim: paint('ashlar', 0xd6b78a),
    paving: makeOrthogonalAshlar(0xdad1c1, 'xz', 7, 14),
    terracotta: paint('tile', 0xc75c36),
    terracottaDark: paint('tile', 0x9e3f21),
    cedar: paint('timber', 0x6d472a),
    soil: paint('plaster', 0x523c2c),
    cypress: paint('thatch', 0x28563c),
    cypressTip: paint('thatch', 0x3b7652),
    brass: paint('metal', 0xd4a442),
    brassDark: paint('metal', 0x9c7426),
    iron: paint('metal', 0x363d46),
    warmGlow: () => 0xffe4a0,
    seaGlow: () => 0x7ce0ff,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = MAT_ASHLAR) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function stampTerracottaHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.ochreTrim, MAT_ASHLAR);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.terracotta, MAT_TILE);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.terracottaDark, MAT_TILE);
}

function stampTerracottaHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.ochreTrim, MAT_ASHLAR);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.terracotta, MAT_TILE);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.terracottaDark, MAT_TILE);
}

// Recessed arcade window along Z: exterior mullions at d=-1, glass in open air at d=-3.0, warm backlit cove at d=-5
function carveArcadeWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0x8cdcf2,
}) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zMullion = zWall - dirZ * 1;
  const zPane = zWall - dirZ * 3.2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.marble, MAT_PLASTER);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.ochreTrim, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), m.marble, MAT_PLASTER);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.marble, MAT_PLASTER);
  }

  if (!isFar) {
    fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.cedar, MAT_TIMBER);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.cedar, MAT_TIMBER);
    // Warm recessed interior sconce strip at d = -5 above window head
    fillRegion(g, wx - 2, wy + height - 1, zWall - dirZ * 5, wx + 2, wy + height, zWall - dirZ * 5, m.warmGlow, MAT_LAMP);
  }

  if (hoodProj > 0) {
    stampTerracottaHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zPane + 0.5,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [+((halfW * 2 - 1.5) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function carveArcadeWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0x8cdcf2,
}) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xMullion = xWall - dirX * 1;
  const xPane = xWall - dirX * 3.2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.marble, MAT_PLASTER);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.ochreTrim, MAT_ASHLAR);
  fillRegion(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, m.marble, MAT_PLASTER);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.marble, MAT_PLASTER);
  }

  if (!isFar) {
    fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.cedar, MAT_TIMBER);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.cedar, MAT_TIMBER);
    fillRegion(g, xWall - dirX * 5, wy + height - 1, wz - 2, xWall - dirX * 5, wy + height, wz + 2, m.warmGlow, MAT_LAMP);
  }

  if (hoodProj > 0) {
    stampTerracottaHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: xPane + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((halfD * 2 - 1.5) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function stampSeaGlassLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.brass, MAT_BRASS);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.brass, MAT_BRASS);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.seaGlow, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.brass, MAT_BRASS);
}

// Sculpted trimmed Mediterranean coastal cypress tree (`foliage` + `soil` + `timber`)
function stampCoastalCypressPlanter(g, cx, baseY, cz, m, isFar = false) {
  fillRegion(g, cx - 8, baseY, cz - 8, cx + 8, baseY + 6, cz + 8, m.marble, MAT_PLASTER);
  fillRegion(g, cx - 9, baseY + 7, cz - 9, cx + 9, baseY + 8, cz + 9, m.ochreTrim, MAT_ASHLAR);
  fillRegion(g, cx - 6, baseY + 6, cz - 6, cx + 6, baseY + 7, cz + 6, m.soil, MAT_SOIL);
  fillRegion(g, cx - 1, baseY + 7, cz - 1, cx + 1, baseY + 18, cz + 1, m.cedar, MAT_TIMBER);
  const hTree = isFar ? 30 : 36;
  for (let dy = 0; dy <= hTree; dy += 1) {
    const t = dy / hTree;
    const rad = Math.max(1, Math.round(6.8 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) + 0.8 * (1 - t)));
    const y = baseY + 13 + dy;
    const col = dy > hTree * 0.72 ? m.cypressTip : m.cypress;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad + 1) {
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_FOLIAGE);
        }
      }
    }
  }
}

function stampBalustradeX(g, x0, x1, baseY, z, m, isFar = false) {
  fillRegion(g, x0, baseY + 1, z - 1, x1, baseY + 2, z + 1, m.marble, MAT_PLASTER);
  fillRegion(g, x0, baseY + 11, z - 1, x1, baseY + 13, z + 1, m.marble, MAT_PLASTER);
  const step = isFar ? 6 : 4;
  for (let x = x0 + 2; x <= x1 - 2; x += step) {
    fillRegion(g, x, baseY + 3, z, x + 1, baseY + 10, z, m.marble, MAT_PLASTER);
  }
  for (const nx of [x0, x1]) {
    fillRegion(g, nx - 2, baseY + 1, z - 2, nx + 2, baseY + 14, z + 2, m.marble, MAT_PLASTER);
    fillRegion(g, nx - 1, baseY + 15, z - 1, nx + 1, baseY + 16, z + 1, m.ochreTrim, MAT_ASHLAR);
  }
}

function stampBalustradeZ(g, x, baseY, z0, z1, m, isFar = false) {
  fillRegion(g, x - 1, baseY + 1, z0, x + 1, baseY + 2, z1, m.marble, MAT_PLASTER);
  fillRegion(g, x - 1, baseY + 11, z0, x + 1, baseY + 13, z1, m.marble, MAT_PLASTER);
  const step = isFar ? 6 : 4;
  for (let z = z0 + 2; z <= z1 - 2; z += step) {
    fillRegion(g, x, baseY + 3, z, x, baseY + 10, z + 1, m.marble, MAT_PLASTER);
  }
  for (const nz of [z0, z1]) {
    fillRegion(g, x - 2, baseY + 1, nz - 2, x + 2, baseY + 14, nz + 2, m.marble, MAT_PLASTER);
    fillRegion(g, x - 1, baseY + 15, nz - 1, x + 1, baseY + 16, nz + 1, m.ochreTrim, MAT_ASHLAR);
  }
}

// Eight-Column Round-Arch Belvedere Pavilion + Ribbed Terracotta Dome + Pedestal for Kinetic Telescope
function stampBelvederePavilion(g, cx, baseY, cz, plateY, m, panes, clothRaw, isFar = false) {
  const rad = 28;
  for (let step = 0; step < 4; step += 1) {
    const sr = rad + 6 - step;
    const y = baseY + 1 + step;
    for (let dz = -sr; dz <= sr; dz += 1) {
      for (let dx = -sr; dx <= sr; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= sr) {
          g.set(cx + dx, y, cz + dz, step === 3 ? m.paving(cx + dx, y, cz + dz) : m.marble(cx + dx, y, cz + dz), step === 3 ? MAT_ASHLAR : MAT_PLASTER);
        }
      }
    }
  }

  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = cx + Math.round(Math.cos(ang) * rad);
    const pz = cz + Math.round(Math.sin(ang) * rad);
    fillRegion(g, px - 3, baseY + 5, pz - 3, px + 3, baseY + 8, pz + 3, m.marble, MAT_PLASTER);
    fillRegion(g, px - 2, baseY + 9, pz - 2, px + 2, plateY - 5, pz + 2, m.limestone, MAT_ASHLAR);
    fillRegion(g, px - 3, plateY - 4, pz - 3, px + 3, plateY - 1, pz + 3, m.ochreTrim, MAT_ASHLAR);
  }

  for (let y = plateY - 6; y <= plateY + 2; y += 1) {
    for (let dz = -rad - 3; dz <= rad + 3; dz += 1) {
      for (let dx = -rad - 3; dx <= rad + 3; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rad + 2 && oct >= rad - 2) {
          const isCornice = y >= plateY;
          if (isCornice || oct >= rad - 1) {
            g.set(cx + dx, y, cz + dz, isCornice ? m.marble(cx + dx, y, cz + dz) : m.limestone(cx + dx, y, cz + dz), isCornice ? MAT_PLASTER : MAT_ASHLAR);
          }
        }
      }
    }
  }

  // Carve clean clerestory transom apertures on 4 cardinal faces + iron/brass banner rods (0 occluded glass, 0 floating cloth!)
  const bannerW = 10;
  const bannerH = 9;
  for (const [gx, gz, rotY, sx, sz] of [
    [cx, cz + rad, 0, 0, 1],
    [cx, cz - rad, Math.PI, 0, -1],
    [cx - rad, cz, -Math.PI * 0.5, -1, 0],
    [cx + rad, cz, Math.PI * 0.5, 1, 0],
  ]) {
    if (sz !== 0) {
      clearRegion(g, cx - 7, plateY - 6, gz - 3, cx + 7, plateY - 1, gz + 3);
      // Iron banner crossbar FIRST, brass collars LAST at t = -0.4, 0, +0.4
      const rodZ = gz + sz * 3;
      const rodY = plateY;
      fillRegion(g, cx - 5, rodY, Math.min(gz + sz * 2, rodZ), cx + 5, rodY, Math.max(gz + sz * 2, rodZ), m.iron, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const ux = Math.round(cx + t * bannerW);
        fillRegion(g, ux - 1, rodY - 1, rodZ, ux + 1, rodY + 1, rodZ, m.brass, MAT_BRASS);
      }
      clothRaw.push({
        gx: cx + 0.5,
        gy: rodY - bannerH * 0.5,
        gz: rodZ + sz * 0.6 + 0.5,
        rot: [0, rotY, 0],
        size: [+(bannerW * VS).toFixed(4), +(bannerH * VS).toFixed(4)],
        tint: 0x2f7ea6,
        pin: 'top',
        amplitude: 0.055,
      });
    } else {
      clearRegion(g, gx - 3, plateY - 6, cz - 7, gx + 3, plateY - 1, cz + 7);
      const rodX = gx + sx * 3;
      const rodY = plateY;
      fillRegion(g, Math.min(gx + sx * 2, rodX), rodY, cz - 5, Math.max(gx + sx * 2, rodX), rodY, cz + 5, m.iron, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const uz = Math.round(cz + t * bannerW);
        fillRegion(g, rodX, rodY - 1, uz - 1, rodX, rodY + 1, uz + 1, m.brass, MAT_BRASS);
      }
      clothRaw.push({
        gx: rodX + sx * 0.6 + 0.5,
        gy: rodY - bannerH * 0.5,
        gz: cz + 0.5,
        rot: [0, rotY, 0],
        size: [+(bannerW * VS).toFixed(4), +(bannerH * VS).toFixed(4)],
        tint: 0x2f7ea6,
        pin: 'top',
        amplitude: 0.055,
      });
    }
    if (!isFar) {
      stampSeaGlassLantern(g, gx - sx * 3, plateY - 11, gz - sz * 3, gx - sx * 2, gz - sz * 2, m);
    }
    panes.push({
      gx: gx + 0.5,
      gy: plateY - 3.5,
      gz: gz + 0.5,
      rot: [0, rotY, 0],
      size: [+(12 * VS).toFixed(4), +(4 * VS).toFixed(4)],
      tint: 0x7cd8f0,
    });
  }

  // Ribbed Mediterranean Terracotta Dome (`tile`)
  const domeH = 28;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const rOuter = Math.max(3, Math.round((rad + 4) * Math.cos((dy / domeH) * Math.PI * 0.47)));
    const y = plateY + 3 + dy;
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rOuter && oct >= Math.max(0, rOuter - 2)) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          g.set(cx + dx, y, cz + dz, isRib ? m.terracottaDark(cx + dx, y, cz + dz) : m.terracotta(cx + dx, y, cz + dz), MAT_TILE);
        }
      }
    }
  }

  // Crown cupola lantern & spire mast (supports rotating `belvedere_wind_vane`)
  const finialBase = plateY + 3 + domeH; // 139
  fillRegion(g, cx - 4, finialBase, cz - 4, cx + 4, finialBase + 5, cz + 4, m.marble, MAT_PLASTER);
  fillRegion(g, cx - 2, finialBase + 2, cz - 2, cx + 2, finialBase + 4, cz + 2, m.warmGlow, MAT_LAMP);
  fillRegion(g, cx - 5, finialBase + 6, cz - 5, cx + 5, finialBase + 7, cz + 5, m.terracotta, MAT_TILE);
  fillRegion(g, cx - 1, finialBase + 8, cz - 1, cx + 1, finialBase + 13, cz + 1, m.brass, MAT_BRASS);

  // Carved marble telescope pedestal & brass mount fork (supports kinetic `belvedere_brass_telescope`)
  const tx = cx;
  const tz = cz + 14;
  fillRegion(g, tx - 3, baseY + 5, tz - 3, tx + 3, baseY + 14, tz + 3, m.marble, MAT_PLASTER);
  fillRegion(g, tx - 1, baseY + 15, tz - 1, tx + 1, baseY + 18, tz + 1, m.brass, MAT_BRASS);

  // Timber bell beam across cupola interior supporting `belvedere_hanging_bell`
  fillRegion(g, cx - 10, plateY + 1, cz - 1, cx + 10, plateY + 2, cz + 1, m.cedar, MAT_TIMBER);
  fillRegion(g, cx - 1, plateY - 1, cz - 1, cx + 1, plateY + 1, cz + 1, m.iron, MAT_FORGED);

  return finialBase;
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildBelvedereKineticSubmeshes(m, vanePos, bellPos, telePos, lodLevel) {
  // 1. Rotating Brass Compass Wind-Vane (continuous rotate, no amplitude)
  const gVane = new VoxelCraftGrid(18, 10, 18, { voxelSizeMeters: VS });
  fillRegion(gVane, 8, 0, 8, 9, 8, 9, m.brass, MAT_BRASS);
  fillRegion(gVane, 2, 4, 8, 15, 5, 9, m.brass, MAT_BRASS);
  fillRegion(gVane, 8, 4, 2, 9, 5, 15, m.brass, MAT_BRASS);
  fillRegion(gVane, 13, 3, 8, 16, 6, 9, m.brassDark, MAT_BRASS);
  fillRegion(gVane, 1, 3, 8, 4, 7, 9, m.terracotta, MAT_TILE);
  const vaneChild = buildKineticChild(WIND_VANE_NODE, gVane, 9, 1, 9, vanePos, lodLevel);

  // 2. Swinging Cast-Brass Harbor Watch Bell under cupola dome
  const gBell = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  fillRegion(gBell, 4, 9, 4, 5, 13, 5, m.iron, MAT_FORGED);
  fillRegion(gBell, 3, 6, 3, 6, 8, 6, m.brassDark, MAT_BRASS);
  fillRegion(gBell, 2, 2, 2, 7, 5, 7, m.brass, MAT_BRASS);
  fillRegion(gBell, 1, 1, 1, 8, 2, 8, m.brass, MAT_BRASS);
  fillRegion(gBell, 4, 0, 4, 5, 2, 5, m.iron, MAT_IRON);
  const bellChild = buildKineticChild(HANGING_BELL_NODE, gBell, 5, 13, 5, bellPos, lodLevel);

  // 3. Gently Sweeping Brass Harbor Telescope Barrel
  const gTele = new VoxelCraftGrid(8, 10, 14, { voxelSizeMeters: VS });
  for (let step = 0; step < 10; step += 1) {
    const by = 2 + Math.floor(step * 0.35);
    fillRegion(gTele, 3, by, 2 + step, 4, by + 1, 3 + step, step >= 8 ? m.brassDark : m.brass, MAT_BRASS);
  }
  fillRegion(gTele, 2, 1, 5, 5, 3, 7, m.brassDark, MAT_BRASS);
  const teleChild = buildKineticChild(TELESCOPE_NODE, gTele, 4, 2, 6, telePos, lodLevel);

  return [vaneChild, bellChild, teleChild];
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const g = grid(188, 162, 154, VS);
  const m = makeMaterials();
  const lodLevel = ctx?.lodLevel ?? 0;
  const isFar = lodLevel >= 1;

  const a = PLAN_A; // 20
  const b = PLAN_B; // 168
  const c = PLAN_C; // 22
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 94
  const terraceY = TERRACE_Y; // 66
  const plate = PLATE; // 108

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Coastal Limestone Foundation Plinth (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 5, 0, c - 5, b + 5, GRADE, d + 5, m.plinth, MAT_STONE);
  fillRegion(g, a - 5, 0, d + 5, b + 5, GRADE, d + 16, m.plinth, MAT_STONE);

  // 2. Lower Story Vaulted Limestone Retaining Structure (orthogonal XY/ZY ashlar)
  fillRegion(g, a, GRADE + 1, c, b, terraceY, c + 5, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, d - 5, b, terraceY, d, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, c, a + 5, terraceY, d, m.limestoneZY, MAT_ASHLAR);
  fillRegion(g, b - 5, GRADE + 1, c, b, terraceY, d, m.limestoneZY, MAT_ASHLAR);
  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, m.paving, MAT_ASHLAR);
  fillRegion(g, a, terraceY - 2, c, b, terraceY, d, m.paving, MAT_ASHLAR);

  // 3. Walkable Interior Limestone Staircase (1F Loggia -> 2F Cypress Sea Terrace)
  const stairX0 = a + 7;
  const stairX1 = a + 19;
  const stairStartZ = c + 12;
  const riseCells = terraceY - GRADE; // 52
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairEndZ = stairStartZ + TREADS * stepRun;
  clearRegion(g, stairX0 - 1, terraceY - 3, stairStartZ - 2, stairX1 + 1, terraceY + 2, stairEndZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + Math.round((i + 1) * stepRise);
    const tz0 = stairStartZ + i * stepRun;
    const tz1 = tz0 + stepRun;
    fillRegion(g, stairX0, ty - 2, tz0, stairX1, ty, tz1, m.marble, MAT_PLASTER);
  }

  // 4. Lower Retaining Wall Architectural Relief on ALL 4 Facades (typedWallFrame -> 0 matte_voxel)
  const frontF = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearF = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftF = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightF = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [fn, u0, u1] of [
    [frontF, a, b],
    [rearF, a, b],
    [leftF, c, d],
    [rightF, c, d],
  ]) {
    fn(u0, GRADE + 1, 1, u1, GRADE + 9, 2, m.plinth, MAT_STONE);
    fn(u0, GRADE + 10, 1, u1, GRADE + 11, 3, m.ochreTrim, MAT_ASHLAR);
    fn(u0, terraceY - 3, 1, u1, terraceY, 3, m.marble, MAT_PLASTER);
    for (let u = u0 + 8; u <= u1 - 8; u += 10) {
      fn(u - 1, terraceY - 6, 1, u + 1, terraceY - 4, 2, m.ochreTrim, MAT_ASHLAR);
    }
  }

  for (const px of [a + 3, 46, 69, 119, 142, b - 3]) {
    steppedPier(frontF, { center: px, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }
  for (const px of [a + 3, 48, 76, 112, 140, b - 3]) {
    steppedPier(rearF, { center: px, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }
  for (const pz of [c + 3, 49, 75, 101, d - 3]) {
    steppedPier(leftF, { center: pz, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
    steppedPier(rightF, { center: pz, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }

  // 5. FRONT FACADE (+z): Grand Harbor Arch Portal (2.625m x 3.25m) + Twin Ceremonial Terrace Stairs
  const portalHalfW = 21;
  const portalSpring = GRADE + 34;
  const portalTop = GRADE + 52;
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 6, mid + portalHalfW, portalSpring, d + 6);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const ry = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 6, mid + dx, Math.min(portalTop, ry), d + 6);
  }
  archRing(frontF, {
    center: mid,
    spring: portalSpring - 4,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: m.marble,
    joint: m.limestone,
    key: m.ochreTrim,
  });

  if (!isFar) {
    stampSeaGlassLantern(g, mid - portalHalfW - 6, GRADE + 34, d + 5, mid - portalHalfW - 6, d + 1, m);
    stampSeaGlassLantern(g, mid + portalHalfW + 6, GRADE + 34, d + 5, mid + portalHalfW + 6, d + 1, m);
  }

  // Twin ceremonial stepped limestone flights climbing along front facade flanks
  for (const s of [-1, 1]) {
    const sxStart = s < 0 ? 58 : 130;
    for (let i = 0; i < 12; i += 1) {
      const sy = GRADE + Math.round((i + 1) * (riseCells / 12));
      const xA = sxStart + s * i * 3;
      const xB = xA + s * 3;
      const xa = Math.min(xA, xB);
      const xb = Math.max(xA, xB);
      fillRegion(g, xa, GRADE + 1, d + 2, xb, sy, d + 12, m.limestoneXY, MAT_ASHLAR);
      fillRegion(g, xa, sy, d + 2, xb, sy, d + 12, m.marble, MAT_PLASTER);
      fillRegion(g, xa, sy + 1, d + 11, xb, sy + 7, d + 12, m.marble, MAT_PLASTER);
    }
  }

  // Lower facade recessed sea-view arched windows on rear, left & right (0 occluded)
  for (const wx of [34, 62, 94, 126, 154]) {
    carveArcadeWindowZ(g, {
      wx, wy: GRADE + 18, zWall: c, dirZ: -1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }
  for (const wz of [36, 62, 88, 114]) {
    carveArcadeWindowX(g, {
      xWall: a, wy: GRADE + 18, wz, dirX: -1, halfD: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
    carveArcadeWindowX(g, {
      xWall: b, wy: GRADE + 18, wz, dirX: 1, halfD: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }

  // 6. UPPER TERRACE (y = terraceY = 66): Balustrades, 4 Cypress Planters & Shade Pergolas
  stampBalustradeX(g, a + 12, b - 12, terraceY, c + 2, m, isFar);
  stampBalustradeX(g, a + 22, b - 22, terraceY, d - 2, m, isFar);
  stampBalustradeZ(g, a + 2, terraceY, c + 12, d - 12, m, isFar);
  stampBalustradeZ(g, b - 2, terraceY, c + 12, d - 12, m, isFar);

  for (const [cx, cz] of [
    [a + 10, c + 10],
    [b - 10, c + 10],
    [a + 10, d - 10],
    [b - 10, d - 10],
  ]) {
    stampCoastalCypressPlanter(g, cx, terraceY + 1, cz, m, isFar);
  }

  // East & West Cedar Shade Pergola Trellises + Properly Anchored Awning Valances + Benches
  const valW = 12;
  const valH = 11;
  for (const s of [-1, 1]) {
    const px0 = s < 0 ? a + 5 : b - 25;
    const px1 = s < 0 ? a + 25 : b - 5;
    for (const px of [px0 + 2, px1 - 2]) {
      for (const pz of [52, 98]) {
        fillRegion(g, px - 1, terraceY + 1, pz - 1, px + 1, terraceY + 34, pz + 1, m.cedar, MAT_TIMBER);
      }
    }
    fillRegion(g, px0, terraceY + 33, 50, px1, terraceY + 35, 53, m.cedar, MAT_TIMBER);
    fillRegion(g, px0, terraceY + 33, 97, px1, terraceY + 35, 100, m.cedar, MAT_TIMBER);
    // Longitudinal fascia beam tying rafters along outer edge
    const fasciaX = s < 0 ? px0 : px1;
    fillRegion(g, fasciaX - 1, terraceY + 33, 50, fasciaX + 1, terraceY + 35, 100, m.cedar, MAT_TIMBER);
    for (let rz = 56; rz <= 94; rz += 6) {
      fillRegion(g, px0 - 1, terraceY + 35, rz, px1 + 1, terraceY + 36, rz + 1, m.cedar, MAT_TIMBER);
    }
    const bx = s < 0 ? px0 + 3 : px1 - 6;
    fillRegion(g, bx, terraceY + 1, 66, bx + 4, terraceY + 6, 84, m.marble, MAT_PLASTER);

    // Iron valence rod FIRST, contrasting brass collars LAST at t = -0.4, 0, +0.4
    const rodX = s < 0 ? fasciaX - 1 : fasciaX + 1;
    const rodY = terraceY + 34;
    fillRegion(g, rodX, rodY, 69, rodX, rodY, 81, m.iron, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const uz = Math.round(75 + t * valW);
      fillRegion(g, rodX, rodY - 1, uz - 1, rodX, rodY + 1, uz + 1, m.brass, MAT_BRASS);
    }
    clothRaw.push({
      gx: rodX + (s < 0 ? -0.6 : 0.6) + 0.5,
      gy: rodY - valH * 0.5,
      gz: 75.5,
      rot: [0, s < 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0],
      size: [+(valW * VS).toFixed(4), +(valH * VS).toFixed(4)],
      tint: s < 0 ? 0x2d7ba3 : 0xd8c8a8,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // 7. Central Eight-Column Round-Arch Terracotta Belvedere Pavilion
  const finialBase = stampBelvederePavilion(g, mid, terraceY, 75, plate, m, panes, clothRaw, isFar);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const upperMeters = STORY1_M;
  const ceil1 = +((terraceY - 3 - GRADE) * VS).toFixed(4);
  const ceil2 = STORY2_M;

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5) - occ.cx) * VS).toFixed(4),
    z: +((((stairStartZ + stairEndZ) * 0.5) - occ.cz) * VS).toFixed(4),
    hx: +(((stairX1 - stairX0) * 0.5) * VS).toFixed(4),
    hz: +(((stairEndZ - stairStartZ) * 0.5) * VS).toFixed(4),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(portalHalfW * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'lower_vaulted_harbor_arcade_1f',
        kind: 'belvedere_lower_arcade',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'mid_cypress_balustrade_terrace_2f',
        kind: 'open_sea_belvedere_terrace',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.6, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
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
        tint: p.tint ?? 0x8cdcf2,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.81).toFixed(2),
      })
    )
  );

  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(finialBase + 13), lz(75.5)]);
  const bellWorldPos = Object.freeze([lx(mid + 0.5), ly(plate), lz(75.5)]);
  const teleWorldPos = Object.freeze([lx(mid + 0.5), ly(terraceY + 18), lz(89.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: WIND_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vaneWorldPos, speed: 0.48 }),
    Object.freeze({ node: HANGING_BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: bellWorldPos, amplitude: 0.20, speed: 1.25 }),
    Object.freeze({ node: TELESCOPE_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: teleWorldPos, amplitude: 0.32, speed: 0.45 }),
  ]);

  const builtInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwell: {
      x0: stairX0,
      x1: stairX1,
      z0: stairStartZ,
      z1: stairEndZ,
      treads: TREADS,
    },
    furnitureZones: [
      { floor: 0, x: mid, z: 75, tag: 'lower_arcade_harbor_chart_table', reservedOnly: true },
      { floor: 1, x: mid, z: 89, tag: 'brass_harbor_telescope_overlook', reservedOnly: true },
      { floor: 1, x: a + 15, z: 75, tag: 'west_cypress_pergola_seating', reservedOnly: true },
      { floor: 1, x: b - 15, z: 75, tag: 'east_cypress_pergola_seating', reservedOnly: true },
    ],
  };

  const h = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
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

  const kineticChildren = buildBelvedereKineticSubmeshes(m, vaneWorldPos, bellWorldPos, teleWorldPos, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  return h;
}

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.85 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: 0.22 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: -0.48 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: 0.22 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.02 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.72 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.02 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const PRIMARY_BELVEDERE_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_belvedere_telescope', kind: 'control', part: TELESCOPE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M, z: -0.15 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M + 0.3, z: 0.4 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M, z: -0.45 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_belvedere_watch_bell', kind: 'control', part: HANGING_BELL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: STORY1_M, z: -0.375 }), yaw: -1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.2, y: STORY1_M + 1.2, z: -0.375 }), yaw: -1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: STORY1_M, z: -0.375 }), yaw: 1.5708 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_BELVEDERE_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'belvedere_chart_coffer', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'belvedere_telescope_overlook', kind: 'control', node: TELESCOPE_NODE, socket: 'sock_belvedere_telescope', at: Object.freeze([0, 4.375, 0.5]) }),
    Object.freeze({ id: 'belvedere_watch_bell_control', kind: 'control', node: HANGING_BELL_NODE, socket: 'sock_belvedere_watch_bell', at: Object.freeze([0, 5.5, -0.375]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.85]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.8944, 0.9, -0.48]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0434, 0, -0.72]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: WIND_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 8.625, -0.375]), speed: 0.48 }),
  Object.freeze({ node: HANGING_BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 5.875, -0.375]), amplitude: 0.20, speed: 1.25 }),
  Object.freeze({ node: TELESCOPE_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 4.375, 0.5]), amplitude: 0.32, speed: 0.45 }),
]);

const _S2W6_FLOORS = Object.freeze([0, STORY1_M]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_cypress_sea_belvedere_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_cypress_sea_belvedere",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9688, y: -0.875, z: -4 }),
      max: Object.freeze({ x: 4.9688, y: -0.0625, z: 4 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_cypress_sea_belvedere_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_cypress_sea_belvedere",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9688, y: 7.6875, z: -4 }),
      max: Object.freeze({ x: 4.9688, y: 8.6875, z: 4 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, 0.0625, 3.96875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([3.875, 3.3125, 1.40625]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([1.875, 0.0625, 3.71875]) }),
    Object.freeze({ id: "decor_lod1_2", kind: "decorative", at: Object.freeze([3.8125, 3.375, 1.375]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.5, 0.25, 3.59375]),
            Object.freeze([4.5, 0.25, 3.59375]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.5, 0.25, -3.90625]),
            Object.freeze([4.75, 0.25, -3.65625]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        9.9376,
        9.5625,
        8
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        0,
        0.0625,
        -0.0313
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "belvedere_vaulted_loggia",
          "floorId": 0,
          "kind": "hall",
          "x": 0,
          "z": -0.0313,
          "hx": 1.5,
          "hz": 1.5,
          "floorY": 0.0625,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_cypress_sea_belvedere_0",
          "kind": "room",
          "at": [
            0,
            0.0625,
            -0.03125
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "belvedere_vaulted_loggia"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
