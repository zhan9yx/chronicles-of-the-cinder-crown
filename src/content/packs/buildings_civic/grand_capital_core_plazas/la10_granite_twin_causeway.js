/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_granite_twin_causeway.js
 * Unified Single Gold Version (Batch L2-Arch #21) — Copperanvil Ironvein Capital Landmark:
 * `c9_cap_iv_granite_twin_causeway` (Twin-Bastion Granite Causeway Gate / 双塔关栈桥).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `iron`, `forged_metal`, `brass`, `timber`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Ironvein granite & basalt bastion masonry, battered
 *   lower skirts, copper-banded beltcourses, cantilevered machicolation corbels, crenellated
 *   battlements, summit mountain-vein beacon braziers, spanned cutwater caravan archway with
 *   retracted forged-iron portcullis, and elevated iron-ribbed glazed skybridge gallery with
 *   standing-seam verdigris-copper roof.
 * - Zero occluded glass panes: exterior bronze mullions flush at outer wall face `d = 0`,
 *   recessed `glassPanes` at `d = -3.2` strictly clear of belt courses & interior stairs,
 *   and solid-pier banners (`iron rod -> brass collars`, 0 floating cloth).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes: `causeway_west_beacon_vane`
 *   (continuous rotate Y, no amplitude) and `causeway_toll_signboard` (oscillate Z).
 * - Reconciled socket union & `atomicSpec.ports`, `storageProfile`, `roomKit`, and 10-field
 *   pure-data `frontageSpec` exposed on all 5 required sites.
 * - 100% dry architecture (`0` water voxels, `0` `waterFeatures`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_granite_twin_causeway';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite pier foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_TIMBER = 'timber';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const VANE_NODE = 'causeway_west_beacon_vane';
const SIGN_NODE = 'causeway_toll_signboard';

const PLAN_A = 18;
const PLAN_B = 178;
const PLAN_C = 22;
const PLAN_D = 118;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98

const WEST_X0 = PLAN_A; // 18
const WEST_X1 = 64;
const EAST_X0 = 132;
const EAST_X1 = PLAN_B; // 178
const BRIDGE_Z0 = 30;
const BRIDGE_Z1 = 110;

const FLOOR2 = 74; // 1F height = 60 cells (3.75m) -> 3.50m clear arch + vault crown
const PLATE = 120; // Skybridge eave plate; twin towers rise to TOWER_TOP = 142
const TOWER_TOP = 142;
const TREADS = 18;

const r4 = (n) => Math.round(n * 10000) / 10000;
const UPPER_M = r4((FLOOR2 - GRADE) * VS); // 3.75m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 2.875m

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
  frontageWidthM: 10.5625,
  depthM: 6.5625,
  storeyHeightsM: Object.freeze([UPPER_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_bastion_caravan_through_arch',
      planeCoordM: 3.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'battered_granite_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'twin_bastion_caravan_through_arch',
      planeCoordM: -3.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'battered_granite_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_bastion_lookout_flank',
      planeCoordM: -5.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.5625,
      flushFace: false,
      cornerType: 'battered_granite_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_bastion_lookout_flank',
      planeCoordM: 5.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.5625,
      flushFace: false,
      cornerType: 'battered_granite_bastion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'causeway_south_caravan_arch',
      at: Object.freeze([0, 0, 3.1313]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(48 * VS),
      clearHeightM: r4(56 * VS),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_causeway_north_portal',
      portId: 'causeway_north_portal',
      role: 'causeway_north_caravan_arch',
      at: Object.freeze([0, 0, -2.5]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4(48 * VS),
      clearHeightM: r4(56 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_granite_twin_causeway',
      minX: -5.2813,
      maxX: 5.2813,
      minZ: -3.2813,
      maxZ: 3.2813,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ironvein_causeway_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_basalt_bastion_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_granite_bastion_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_causeway_west_beacon_vane',
      kind: 'weathervane',
      at: Object.freeze([-4.9375, 8.5625, 2.9375]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.5625,
    }),
    Object.freeze({
      id: 'fix_causeway_toll_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([1.75, 2.6875, 3.0625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '双塔关栈桥',
  nameEn: 'Twin-Bastion Granite Causeway Gate',
  shortName: 'cap_iv_granite_twin_causeway',
  category: 'building',
  capitalKey: 'ironvein',
  throughPassage: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  towerTop: TOWER_TOP,
  treads: TREADS,
  span: Object.freeze([196, 172, 140]),
  minY: ORIGIN_Y,
  doorW: 48 * VS,
  doorH: 56 * VS,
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

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  throughPassage: true,
  floors: Object.freeze([0, UPPER_M]),
  rooms: Object.freeze([
    'central_caravan_causeway_arch_1f',
    'west_bastion_guardhouse_1f',
    'east_bastion_guardhouse_1f',
    'elevated_iron_rib_skybridge_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(48 * VS),
    height: r4(56 * VS),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -20);
  const damp = shiftHex(hex, -24);
  const hi = shiftHex(hex, 10);
  const lo = shiftHex(hex, -10);
  return (x, y, z) => {
    if (plane === 'xz') {
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      const cell = ((Math.floor(x / 10) * 3 + Math.floor(z / 10) * 5) & 3);
      return cell === 0 ? lo : cell === 3 ? hi : basePaint(x, y, z);
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    if (y <= GRADE + 4 && ((u * 7 + y * 11) & 7) === 0) return damp;
    const blk = Math.floor(uShift / blockW);
    const mod = ((blk * 5 + cy * 3) % 4 + 4) % 4;
    if (mod === 0) return lo;
    if (mod === 3) return hi;
    return basePaint(x, y, z);
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x3a3d45),
    graniteXY: makeOrthoAshlar(0x666b75, 'xy', 7, 16),
    graniteZY: makeOrthoAshlar(0x666b75, 'zy', 7, 16),
    granite: paint('ashlar', 0x646972),
    graniteLight: paint('ashlar', 0x8a8f98),
    trim: paint('ashlar', 0xa8acb4),
    basalt: paint('ashlar', 0x454952),
    roadCobble: makeOrthoAshlar(0x585c64, 'xz', 8, 12),
    floor2: makeOrthoAshlar(0x70757e, 'xz', 8, 12),
    timber: paint('timber', 0x4b3322),
    plank: paint('timber', 0x6b4a31),
    copper: paint('tile', 0x4a7d6d),
    copperDark: paint('tile', 0x355c50),
    copperMetal: paint('metal', 0x4a7d6d),
    bronze: paint('metal', 0xb87d3b),
    brass: paint('metal', 0xcf9b42),
    iron: paint('metal', 0x2b3038),
    ironLight: paint('metal', 0x424954),
    veinCyan: (x, y, z) => (((x + y + z) & 2) === 0 ? 0x6adcf2 : 0x8ee8fa),
    lanternGlow: (x, y, z) => (((x + y) & 1) === 0 ? 0xffbe55 : 0xffd578),
    flame: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff8a24 : 0xffa638),
    flameCore: (x, y, z) => (((x + z) & 1) === 0 ? 0xffda6b : 0xffec99),
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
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
  const lo = Math.max(0, Math.round(x0));
  const hi = Math.min(g.dimX - 1, Math.round(x1));
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: [...worldPos],
    pivot: [...worldPos],
    rotation: [0, 0, 0],
    buffers: bufs,
    children: [],
  };
}

function buildCausewayKineticSubmeshes(m, vanePos, signPos, finishOpts) {
  // 1. West Bastion Corner Garrison Wind Vane (continuous rotate Y, no amplitude)
  const vg = grid(13, 14, 13, VS);
  fillRegion(vg, 6, 0, 6, 6, 11, 6, m.iron, MAT_IRON);
  fillRegion(vg, 1, 7, 6, 11, 8, 6, m.brass, MAT_BRASS);
  fillRegion(vg, 9, 6, 6, 12, 9, 6, m.copperMetal, MAT_FORGED);
  fillRegion(vg, 0, 5, 6, 3, 10, 6, m.brass, MAT_BRASS);
  fillRegion(vg, 6, 7, 3, 6, 7, 9, m.ironLight, MAT_IRON);
  fillRegion(vg, 5, 11, 5, 7, 13, 7, m.brass, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 2. Hanging Ironvein Causeway Toll-Gate Signboard (oscillate Z)
  const sg = grid(13, 12, 3, VS);
  fillRegion(sg, 2, 10, 1, 3, 11, 1, m.iron, MAT_IRON);
  fillRegion(sg, 9, 10, 1, 10, 11, 1, m.iron, MAT_IRON);
  fillRegion(sg, 0, 0, 0, 12, 1, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 0, 9, 0, 12, 10, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 0, 1, 0, 1, 9, 2, m.iron, MAT_IRON);
  fillRegion(sg, 11, 1, 0, 12, 9, 2, m.iron, MAT_IRON);
  fillRegion(sg, 2, 2, 1, 10, 8, 1, m.ironLight, MAT_IRON);
  // Twin-bastion arch & cyan veinsilver toll rune on both faces
  fillRegion(sg, 3, 3, 0, 4, 7, 2, m.copperMetal, MAT_FORGED);
  fillRegion(sg, 8, 3, 0, 9, 7, 2, m.copperMetal, MAT_FORGED);
  fillRegion(sg, 4, 6, 0, 8, 7, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 6, 4, 0, 6, 5, 2, m.veinCyan, MAT_RUNE);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6.5, 11, 1.5], signPos, finishOpts);

  return [vaneChild, signChild];
}

function stampBastionButtressZ(g, cx, zWall, dirZ, yTop, m) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  fillRegion(g, cx - 4, 0, Math.min(z1, z4), cx + 4, GRADE + 12, Math.max(z1, z4), m.plinth, MAT_STONE);
  fillRegion(g, cx - 4, GRADE + 13, Math.min(z1, z4), cx + 4, GRADE + 14, Math.max(z1, z4), m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 3, GRADE + 15, Math.min(z1, z3), cx + 3, FLOOR2 - 2, Math.max(z1, z3), m.graniteLight, MAT_ASHLAR);
  fillRegion(g, cx - 4, FLOOR2 - 1, Math.min(z1, z4), cx + 4, FLOOR2 + 1, Math.max(z1, z4), m.bronze, MAT_BRASS);
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z2), cx + 3, yTop - 3, Math.max(z1, z2), m.graniteLight, MAT_ASHLAR);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z3), cx + 4, yTop, Math.max(z1, z3), m.trim, MAT_ASHLAR);
}

function stampBastionButtressX(g, xWall, cz, dirX, yTop, m) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), 0, cz - 4, Math.max(x1, x4), GRADE + 12, cz + 4, m.plinth, MAT_STONE);
  fillRegion(g, Math.min(x1, x4), GRADE + 13, cz - 4, Math.max(x1, x4), GRADE + 14, cz + 4, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x3), GRADE + 15, cz - 3, Math.max(x1, x3), FLOOR2 - 2, cz + 3, m.graniteLight, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x4), FLOOR2 - 1, cz - 4, Math.max(x1, x4), FLOOR2 + 1, cz + 4, m.bronze, MAT_BRASS);
  fillRegion(g, Math.min(x1, x2), FLOOR2 + 2, cz - 3, Math.max(x1, x2), yTop - 3, cz + 3, m.graniteLight, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x3), yTop - 2, cz - 4, Math.max(x1, x3), yTop, cz + 4, m.trim, MAT_ASHLAR);
}

function stampCopperHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.iron, MAT_IRON);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.copperMetal, MAT_FORGED);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.copperDark, MAT_FORGED);
}

function stampCopperHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.iron, MAT_IRON);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.copperMetal, MAT_FORGED);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.copperDark, MAT_FORGED);
}

// Zero-occlusion bastion window: clears past projecting belt courses, bronze mullions at outer plane, glass at d=-3.2
function carveBastionWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0xcfe8f0,
}) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zMullion = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.2 : zWall + 3.2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 2, wx + halfW, wy + height - 1, zOut + 3);
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.graniteLight, MAT_ASHLAR);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.bronze, MAT_BRASS);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zWall - dirZ, zSillOut), wx + halfW + 2, wy - 1, Math.max(zWall - dirZ, zSillOut), m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.graniteLight, MAT_ASHLAR);
  }

  if (!isFar) {
    fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.bronze, MAT_BRASS);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.bronze, MAT_BRASS);
  }

  if (hoodProj > 0) {
    stampCopperHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zGlass + 0.5,
      rot: [0, 0, 0],
      size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
      tint,
    });
  }
}

function carveBastionWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0xcfe8f0,
}) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xMullion = xWall;
  const xGlass = dirX > 0 ? xWall - 3.2 : xWall + 3.2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 2, wy, wz - halfD, xOut + 3, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.graniteLight, MAT_ASHLAR);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.bronze, MAT_BRASS);
  fillRegion(g, Math.min(xWall - dirX, xSillOut), wy - 2, wz - halfD - 2, Math.max(xWall - dirX, xSillOut), wy - 1, wz + halfD + 2, m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.graniteLight, MAT_ASHLAR);
  }

  if (!isFar) {
    fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.bronze, MAT_BRASS);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.bronze, MAT_BRASS);
  }

  if (hoodProj > 0) {
    stampCopperHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: xGlass + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [r4((halfD * 2 - 2) * VS), r4((height - 2) * VS)],
      tint,
    });
  }
}

function stampIronLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.iron, MAT_IRON);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.bronze, MAT_BRASS);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.lanternGlow, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.iron, MAT_IRON);
}

// Solid-pier banner bracket rod FIRST, contrasting brass collars LAST at t = -0.4, 0, +0.4
function stampBannerBracketZ(g, bx, topY, zWall, dirZ, m) {
  const zBar = zWall + dirZ * 5;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  fillRegion(g, bx - 1, topY, zLo, bx + 1, topY + 1, zHi, m.iron, MAT_IRON);
  fillRegion(g, bx - 4, topY, zBar, bx + 4, topY + 1, zBar, m.iron, MAT_IRON);
  for (const cx of [bx - 3, bx, bx + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.brass, MAT_BRASS);
  }
}

function stampTowerCrownAndBrazier(g, x0, x1, z0, z1, topY, m, isFar = false) {
  for (let x = x0 - 2; x <= x1 + 2; x += 6) {
    fillRegion(g, x, topY - 10, z0 - 3, x + 2, topY - 6, z0 - 1, m.trim, MAT_ASHLAR);
    fillRegion(g, x, topY - 10, z1 + 1, x + 2, topY - 6, z1 + 3, m.trim, MAT_ASHLAR);
  }
  for (let z = z0 - 2; z <= z1 + 2; z += 6) {
    fillRegion(g, x0 - 3, topY - 10, z, x0 - 1, topY - 6, z + 2, m.trim, MAT_ASHLAR);
    fillRegion(g, x1 + 1, topY - 10, z, x1 + 3, topY - 6, z + 2, m.trim, MAT_ASHLAR);
  }
  fillRegion(g, x0 - 3, topY - 5, z0 - 3, x1 + 3, topY - 2, z1 + 3, m.graniteLight, MAT_ASHLAR);
  fillRegion(g, x0 - 3, topY - 1, z0 - 3, x1 + 3, topY, z1 + 3, m.copperMetal, MAT_FORGED);
  clearRegion(g, x0 + 3, topY - 1, z0 + 3, x1 - 3, topY + 12, z1 - 3);
  fillRegion(g, x0 + 3, topY - 2, z0 + 3, x1 - 3, topY - 2, z1 - 3, m.roadCobble, MAT_ASHLAR);

  for (let x = x0 - 3; x <= x1 + 3; x += 9) {
    const mx1 = Math.min(x1 + 3, x + 5);
    fillRegion(g, x, topY + 1, z0 - 3, mx1, topY + 6, z0, m.graniteLight, MAT_ASHLAR);
    fillRegion(g, x, topY + 7, z0 - 3, mx1, topY + 8, z0, m.trim, MAT_ASHLAR);
    fillRegion(g, x, topY + 1, z1, mx1, topY + 6, z1 + 3, m.graniteLight, MAT_ASHLAR);
    fillRegion(g, x, topY + 7, z1, mx1, topY + 8, z1 + 3, m.trim, MAT_ASHLAR);
  }
  for (let z = z0 + 4; z <= z1 - 4; z += 10) {
    const mz1 = Math.min(z1 - 4, z + 5);
    fillRegion(g, x0 - 3, topY + 1, z, x0, topY + 6, mz1, m.graniteLight, MAT_ASHLAR);
    fillRegion(g, x0 - 3, topY + 7, z, x0, topY + 8, mz1, m.trim, MAT_ASHLAR);
    fillRegion(g, x1, topY + 1, z, x1 + 3, topY + 6, mz1, m.graniteLight, MAT_ASHLAR);
    fillRegion(g, x1, topY + 7, z, x1 + 3, topY + 8, mz1, m.trim, MAT_ASHLAR);
  }

  const cx = Math.round((x0 + x1) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  fillRegion(g, cx - 7, topY - 1, cz - 7, cx + 7, topY + 4, cz + 7, m.basalt, MAT_STONE);
  fillRegion(g, cx - 5, topY + 5, cz - 5, cx + 5, topY + 9, cz + 5, m.iron, MAT_IRON);
  fillRegion(g, cx - 6, topY + 10, cz - 6, cx + 6, topY + 12, cz + 6, m.bronze, MAT_BRASS);
  if (!isFar) {
    for (const s of [-1, 1]) {
      fillRegion(g, cx + s * 6, topY + 10, cz - 6, cx + s * 6, topY + 15, cz - 5, m.iron, MAT_IRON);
      fillRegion(g, cx + s * 6, topY + 10, cz + 5, cx + s * 6, topY + 15, cz + 6, m.iron, MAT_IRON);
    }
  }
  fillRegion(g, cx - 4, topY + 12, cz - 4, cx + 4, topY + 15, cz + 4, m.flame, MAT_LAMP);
  fillRegion(g, cx - 2, topY + 16, cz - 2, cx + 2, topY + 18, cz + 2, m.flameCore, MAT_LAMP);
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(196, 172, 140, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 18
  const b = PLAN_B; // 178
  const c = PLAN_C; // 22
  const d = PLAN_D; // 118
  const mid = PLAN_MID; // 98
  const floor2 = FLOOR2; // 74
  const plate = PLATE; // 120

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Granite Foundation Piers & Dry Caravan Roadbed
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE, d + 4, m.plinth, MAT_STONE);
  fillRegion(g, WEST_X1, GRADE, c - 4, EAST_X0, GRADE, d + 4, m.roadCobble, MAT_ASHLAR);

  // 2. Twin Battered Granite Bastion Towers (Orthogonal XY / ZY Ashlar)
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    fillRegion(g, tx0 - 1, GRADE + 1, c - 1, tx1 + 1, GRADE + 16, d + 1, m.plinth, MAT_STONE);
    fillRegion(g, tx0, GRADE + 1, c, tx1, TOWER_TOP, c + 4, m.graniteXY, MAT_ASHLAR);
    fillRegion(g, tx0, GRADE + 1, d - 4, tx1, TOWER_TOP, d, m.graniteXY, MAT_ASHLAR);
    fillRegion(g, tx0, GRADE + 1, c + 5, tx0 + 4, TOWER_TOP, d - 5, m.graniteZY, MAT_ASHLAR);
    fillRegion(g, tx1 - 4, GRADE + 1, c + 5, tx1, TOWER_TOP, d - 5, m.graniteZY, MAT_ASHLAR);

    fillRegion(g, tx0 + 5, GRADE, c + 5, tx1 - 5, GRADE, d - 5, m.roadCobble, MAT_ASHLAR);
    fillRegion(g, tx0 + 5, floor2 - 2, c + 5, tx1 - 5, floor2, d - 5, m.floor2, MAT_ASHLAR);

    // Belt courses cleanly positioned BETWEEN window tiers (zero window collision!)
    for (const bandY of [GRADE + 16, floor2 - 1, plate - 2]) {
      const isCopper = bandY === floor2 - 1 || bandY === plate - 2;
      const col = isCopper ? m.copperMetal : m.trim;
      const mat = isCopper ? MAT_FORGED : MAT_ASHLAR;
      fillRegion(g, tx0 - 2, bandY, c - 2, tx1 + 2, bandY + 2, c - 1, col, mat);
      fillRegion(g, tx0 - 2, bandY, d + 1, tx1 + 2, bandY + 2, d + 2, col, mat);
      fillRegion(g, tx0 - 2, bandY, c - 2, tx0 - 1, bandY + 2, d + 2, col, mat);
      fillRegion(g, tx1 + 1, bandY, c - 2, tx1 + 2, bandY + 2, d + 2, col, mat);
    }

    for (const bx of [tx0 + 2, Math.round((tx0 + tx1) * 0.5), tx1 - 2]) {
      stampBastionButtressZ(g, bx, d, 1, TOWER_TOP - 10, m);
      stampBastionButtressZ(g, bx, c, -1, TOWER_TOP - 10, m);
    }

    stampTowerCrownAndBrazier(g, tx0, tx1, c, d, TOWER_TOP, m, isFar);
  }

  // Outer West & East bastion flank buttresses & multi-tier windows
  for (const bz of [c + 2, 46, 70, 94, d - 2]) {
    stampBastionButtressX(g, a, bz, -1, TOWER_TOP - 10, m);
    stampBastionButtressX(g, b, bz, 1, TOWER_TOP - 10, m);
  }
  for (const wz of [35, 58, 82, 105]) {
    for (const wy of [GRADE + 22, floor2 + 10, 105]) {
      const hWin = wy === 105 ? 13 : 18;
      carveBastionWindowX(g, {
        xWall: a, wy, wz, dirX: -1, halfD: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowX(g, {
        xWall: b, wy, wz, dirX: 1, halfD: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
    }
  }

  // Bastion Front & Rear lookout windows + solid-pier bracketed war banners
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    const tcx = Math.round((tx0 + tx1) * 0.5);
    for (const wy of [GRADE + 22, floor2 + 12, 106]) {
      const hWin = wy === 106 ? 12 : 18;
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
    }
    stampBannerBracketZ(g, tcx, 110, d, 1, m);
    stampBannerBracketZ(g, tcx, 110, c, -1, m);
    clothRaw.push(
      {
        gx: tcx + 0.5,
        gy: 98.5,
        gz: d + 5.6,
        rot: [0, 0, 0],
        size: [0.5, 1.5],
        tint: 0x8e2824,
        pin: 'top',
        amplitude: 0.055,
      },
      {
        gx: tcx + 0.5,
        gy: 98.5,
        gz: c - 5.6,
        rot: [0, Math.PI, 0],
        size: [0.5, 1.5],
        tint: 0x2f5f57,
        pin: 'top',
        amplitude: 0.055,
      }
    );
  }

  // 3. Central Spanned Granite Causeway Arch & 2F Iron-Ribbed Glazed Skybridge Gallery
  fillRegion(g, WEST_X1 - 2, floor2 - 14, BRIDGE_Z0, EAST_X0 + 2, plate, BRIDGE_Z1, m.graniteXY, MAT_ASHLAR);
  clearRegion(g, WEST_X1 - 5, floor2 + 1, BRIDGE_Z0 + 5, EAST_X0 + 5, plate - 3, BRIDGE_Z1 - 5);
  fillRegion(g, WEST_X1 - 5, floor2 - 2, BRIDGE_Z0 + 4, EAST_X0 + 5, floor2, BRIDGE_Z1 - 4, m.floor2, MAT_ASHLAR);

  const archHalfW = 24;
  const archSpring = GRADE + 38; // 52
  const archCrown = GRADE + 56; // 70
  clearRegion(g, mid - archHalfW, GRADE + 1, BRIDGE_Z0 - 6, mid + archHalfW, archSpring, BRIDGE_Z1 + 6);
  for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
    const ry = archSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / archHalfW) ** 2)));
    clearRegion(g, mid + dx, archSpring, BRIDGE_Z0 - 6, mid + dx, Math.min(archCrown, ry), BRIDGE_Z1 + 6);
  }

  const bridgeFrontF = typedWallFrame(g, 'front', BRIDGE_Z1, MAT_ASHLAR);
  const bridgeRearF = typedWallFrame(g, 'rear', BRIDGE_Z0, MAT_ASHLAR);
  for (const bf of [bridgeFrontF, bridgeRearF]) {
    steppedPier(bf, {
      center: mid - archHalfW - 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: m.graniteLight,
      trim: m.trim,
    });
    steppedPier(bf, {
      center: mid + archHalfW + 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: m.graniteLight,
      trim: m.trim,
    });
    archRing(bf, {
      center: mid,
      spring: archSpring - 4,
      radius: 23,
      thickness: 4,
      depth: 5,
      stone: m.graniteLight,
      joint: m.basalt,
      key: m.bronze,
    });
    // Sculpted bronze & cyan veinsilver keystone boss crowning each causeway archway
    bf(mid - 3, archCrown + 1, 2, mid + 3, archCrown + 5, 5, m.bronze, MAT_BRASS);
    bf(mid - 1, archCrown + 2, 5, mid + 1, archCrown + 4, 5, m.veinCyan, MAT_RUNE);
    bf(WEST_X1 + 1, floor2 - 4, 1, EAST_X0 - 1, floor2 - 1, 3, m.trim, MAT_ASHLAR);
    bf(WEST_X1 + 1, plate - 3, 1, EAST_X0 - 1, plate, 3, m.copperMetal, MAT_FORGED);
    for (let ux = WEST_X1 + 5; ux <= EAST_X0 - 5; ux += 8) {
      bf(ux - 1, floor2 - 8, 1, ux + 1, floor2 - 5, 2, m.graniteLight, MAT_ASHLAR);
      bf(ux - 1, plate - 7, 1, ux + 1, plate - 4, 2, m.iron, MAT_IRON);
    }
  }

  // Hanging forged-iron toll-signboard bracket on Front-East archway pier (x = mid + archHalfW + 4 = 126)
  fillRegion(g, 125, archSpring + 4, BRIDGE_Z1 + 1, 127, archSpring + 6, BRIDGE_Z1 + 11, m.iron, MAT_IRON);
  fillRegion(g, 125, archSpring + 2, BRIDGE_Z1 + 3, 127, archSpring + 3, BRIDGE_Z1 + 6, m.brass, MAT_BRASS);

  // Retracted forged-iron portcullis teeth & flanking wall lanterns
  for (const pz of [BRIDGE_Z1 - 2, BRIDGE_Z0 + 2]) {
    const dirZ = pz > 70 ? 1 : -1;
    fillRegion(g, mid - archHalfW + 2, archCrown, pz, mid + archHalfW - 2, archCrown + 2, pz + dirZ, m.iron, MAT_IRON);
    if (!isFar) {
      for (let px = mid - 20; px <= mid + 20; px += 5) {
        fillRegion(g, px, archCrown - 3, pz, px + 1, archCrown, pz + dirZ, m.iron, MAT_IRON);
      }
      stampIronLantern(g, mid - archHalfW - 7, GRADE + 38, pz + dirZ * 5, mid - archHalfW - 7, pz + dirZ, m);
      stampIronLantern(g, mid + archHalfW + 7, GRADE + 38, pz + dirZ * 5, mid + archHalfW + 7, pz + dirZ, m);
    }
  }

  // 2F Skybridge Iron-Ribbed Lookout Windows
  for (const wx of [78, 98, 118]) {
    carveBastionWindowZ(g, {
      wx, wy: floor2 + 10, zWall: BRIDGE_Z1, dirZ: 1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
    carveBastionWindowZ(g, {
      wx, wy: floor2 + 10, zWall: BRIDGE_Z0, dirZ: -1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }
  for (const rx of [68, 88, 108, 128]) {
    fillRegion(g, rx - 1, floor2, BRIDGE_Z1 + 1, rx + 1, plate, BRIDGE_Z1 + 4, m.iron, MAT_IRON);
    fillRegion(g, rx - 1, floor2, BRIDGE_Z0 - 4, rx + 1, plate, BRIDGE_Z0 - 1, m.iron, MAT_IRON);
    if (!isFar) {
      for (let step = 0; step < 12; step += 1) {
        const ty = plate + step;
        const txL = WEST_X1 + 2 + step;
        const txR = EAST_X0 - 2 - step;
        fillRegion(g, txL, ty, BRIDGE_Z1 + 2, txL + 1, ty + 1, BRIDGE_Z1 + 3, m.ironLight, MAT_IRON);
        fillRegion(g, txR - 1, ty, BRIDGE_Z1 + 2, txR, ty + 1, BRIDGE_Z1 + 3, m.ironLight, MAT_IRON);
        fillRegion(g, txL, ty, BRIDGE_Z0 - 3, txL + 1, ty + 1, BRIDGE_Z0 - 2, m.ironLight, MAT_IRON);
        fillRegion(g, txR - 1, ty, BRIDGE_Z0 - 3, txR, ty + 1, BRIDGE_Z0 - 2, m.ironLight, MAT_IRON);
      }
    }
  }

  // Standing-seam Pitched Riveted-Copper Roof over the 2F Skybridge Gallery
  const bcz = (BRIDGE_Z0 + BRIDGE_Z1) * 0.5;
  for (let z = BRIDGE_Z0 - 4; z <= BRIDGE_Z1 + 4; z += 1) {
    const v = Math.abs(z - bcz) / ((BRIDGE_Z1 - BRIDGE_Z0) * 0.5 + 4);
    const ry = plate + 1 + Math.round(16 * Math.max(0, 1 - v));
    for (let x = WEST_X1 + 1; x <= EAST_X0 - 1; x += 1) {
      const isSeam = (x - WEST_X1) % 10 === 0;
      g.set(x, ry - 1, z, m.copperDark(x, ry - 1, z), MAT_TILE);
      g.set(x, ry, z, isSeam ? m.copperDark(x, ry, z) : m.copper(x, ry, z), isSeam ? MAT_FORGED : MAT_TILE);
    }
  }
  fillRegion(g, WEST_X1 + 1, plate + 17, Math.round(bcz) - 1, EAST_X0 - 1, plate + 19, Math.round(bcz) + 1, m.brass, MAT_BRASS);

  // 4. Interior Guardhouse Doorways & Twin Solid-Cribbed Bastion Staircases
  clearRegion(g, WEST_X1 - 6, GRADE + 1, 62, WEST_X1 + 2, GRADE + 34, 78);
  clearRegion(g, EAST_X0 - 2, GRADE + 1, 62, EAST_X0 + 6, GRADE + 34, 78);

  const riseCells = floor2 - GRADE; // 60
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairStartZ = c + 12;
  const stairEndZ = stairStartZ + TREADS * stepRun;

  // Recessed inward by >= 3 vox from outer window walls so zero 1F side glass panes are occluded!
  for (const [sx0, sx1, railX] of [
    [WEST_X0 + 8, WEST_X0 + 19, WEST_X0 + 20],
    [EAST_X1 - 19, EAST_X1 - 8, EAST_X1 - 20],
  ]) {
    clearRegion(g, sx0 - 1, floor2 - 3, stairStartZ - 2, sx1 + 1, floor2 + 2, stairEndZ + 4);
    for (let i = 0; i < TREADS; i += 1) {
      const ty = GRADE + Math.round((i + 1) * stepRise);
      const tz0 = stairStartZ + i * stepRun;
      const tz1 = tz0 + stepRun;
      fillRegion(g, sx0, GRADE + 1, tz0, sx1, ty - 1, tz1, m.basalt, MAT_ASHLAR);
      fillRegion(g, sx0, ty, tz0, sx1, ty, tz1, m.plank, MAT_TIMBER);
    }
    if (!isFar) {
      fillRegion(g, railX, floor2 + 1, stairStartZ, railX, floor2 + 10, stairStartZ + 1, m.iron, MAT_IRON);
      fillRegion(g, railX, floor2 + 1, stairEndZ - 1, railX, floor2 + 10, stairEndZ, m.iron, MAT_IRON);
      fillRegion(g, railX, floor2 + 9, stairStartZ, railX, floor2 + 10, stairEndZ, m.brass, MAT_BRASS);
    }
  }

  // Re-enforce central caravan archway walkthrough clearance
  clearRegion(g, mid - archHalfW, GRADE + 1, BRIDGE_Z0 - 6, mid + archHalfW, archSpring, BRIDGE_Z1 + 6);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const ceil1 = r4((floor2 - 3 - GRADE) * VS);
  const ceil2 = r4((plate - floor2) * VS);

  const westStairRect = Object.freeze({
    x: r4((((WEST_X0 + 13.5) - occ.cx) * VS)),
    z: r4((((stairStartZ + stairEndZ) * 0.5 - occ.cz) * VS)),
    hx: r4(5.5 * VS),
    hz: r4(((stairEndZ - stairStartZ) * 0.5) * VS),
  });
  const eastStairRect = Object.freeze({
    x: r4((((EAST_X1 - 13.5) - occ.cx) * VS)),
    z: r4((((stairStartZ + stairEndZ) * 0.5 - occ.cz) * VS)),
    hx: r4(5.5 * VS),
    hz: r4(((stairEndZ - stairStartZ) * 0.5) * VS),
  });

  const frontGateRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(BRIDGE_Z1),
    hx: r4(archHalfW * VS),
    hz: r4(3 * VS),
  });
  const rearGateRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(BRIDGE_Z0),
    hx: r4(archHalfW * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'central_caravan_causeway_arch_1f',
        kind: 'causeway_thoroughfare',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(3.5, ceil1),
        x: lx(mid),
        z: lz((c + d) * 0.5),
        hx: r4(archHalfW * VS),
        hz: r4(((BRIDGE_Z1 - BRIDGE_Z0) * 0.5) * VS),
        doors: Object.freeze([frontGateRect, rearGateRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'west_bastion_guardhouse_1f',
        kind: 'bastion_guardhouse',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: lx((WEST_X0 + WEST_X1) * 0.5),
        z: lz((c + d) * 0.5),
        hx: r4(((WEST_X1 - WEST_X0 - 10) * 0.5) * VS),
        hz: r4(((d - c - 10) * 0.5) * VS),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([westStairRect]),
      }),
      Object.freeze({
        id: 'east_bastion_guardhouse_1f',
        kind: 'bastion_guardhouse',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: lx((EAST_X0 + EAST_X1) * 0.5),
        z: lz((c + d) * 0.5),
        hx: r4(((EAST_X1 - EAST_X0 - 10) * 0.5) * VS),
        hz: r4(((d - c - 10) * 0.5) * VS),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([eastStairRect]),
      }),
      Object.freeze({
        id: 'elevated_iron_rib_skybridge_gallery_2f',
        kind: 'skybridge_gallery',
        floorId: 1,
        floorY: UPPER_M,
        ceiling: Math.max(2.7, ceil2),
        x: lx(mid),
        z: lz((BRIDGE_Z0 + BRIDGE_Z1) * 0.5),
        hx: r4(((EAST_X1 - WEST_X0 - 12) * 0.5) * VS),
        hz: r4(((BRIDGE_Z1 - BRIDGE_Z0 - 10) * 0.5) * VS),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([westStairRect, eastStairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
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
        tint: p.tint ?? 0xcfe8f0,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: r4(idx * 0.77),
      })
    )
  );

  const vaneWorldPos = Object.freeze([lx(WEST_X0), ly(TOWER_TOP + 9), lz(d + 1)]);
  const signWorldPos = Object.freeze([lx(126.5), ly(archSpring + 4), lz(BRIDGE_Z1 + 9.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.42,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.14,
      speed: 0.95,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwells: Object.freeze([
      Object.freeze({ side: 'west', x0: WEST_X0 + 8, x1: WEST_X0 + 19, z0: stairStartZ, z1: stairEndZ, treads: TREADS }),
      Object.freeze({ side: 'east', x0: EAST_X1 - 19, x1: EAST_X1 - 8, z0: stairStartZ, z1: stairEndZ, treads: TREADS }),
    ]),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: WEST_X0 + 24, z: 70, tag: 'west_guardhouse_toll_desk', reservedOnly: true }),
      Object.freeze({ floor: 0, x: EAST_X1 - 24, z: 70, tag: 'east_guardhouse_weapon_rack', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: 70, tag: 'skybridge_portcullis_winch_station', reservedOnly: true }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  const kineticChildren = buildCausewayKineticSubmeshes(m, vaneWorldPos, signWorldPos, finishOpts);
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
  h.groundOffsetY = 0;
  return h;
}

const PRIMARY_CAUSEWAY_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_causeway_north_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -3.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.5 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -3.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_skybridge_winch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_M, z: 0.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_M + 0.875, z: 0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_M, z: 0.875 }), yaw: 0 }),
  }),
]);

const LEGACY_CAUSEWAY_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0313 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1313 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0313 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9506, y: 0.9, z: 0.3062 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9506, y: 0.9, z: -0.3938 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9506, y: 0.9, z: 0.3062 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1091, y: 0, z: 0.1094 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1091, y: 0, z: -0.5906 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1091, y: 0, z: 0.1094 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_CAUSEWAY_SOCKETS, ...LEGACY_CAUSEWAY_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'twin_bastion_causeway_gate',
  storageProfile: Object.freeze({ kind: 'bastion_garrison_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'causeway_north_portal', kind: 'door', socket: 'sock_causeway_north_portal', at: Object.freeze([0, 0, -2.5]) }),
    Object.freeze({ id: 'skybridge_portcullis_winch', kind: 'control', socket: 'sock_skybridge_winch', at: Object.freeze([0, UPPER_M + 0.875, 0]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.1313]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9506, 0.9, -0.3938]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1091, 0, -0.5906]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-4.9375, 8.5625, 2.9375]), speed: 0.42 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([1.75, 2.6875, 3.0625]), amplitude: 0.14, speed: 0.95 }),
]);

const _S2W6_FLOORS = Object.freeze([0, UPPER_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,10.8625,7.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":2.4938,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":2.4938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":2.4938,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":2.4938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _s2w6BaseBuild(entryId, ctx) : _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
