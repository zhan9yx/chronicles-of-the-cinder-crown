/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_veinsilver_assay_vault.js
 * Unified Single Gold Version (Batch L2-Arch #21) — Copperanvil Ironvein Capital Landmark:
 * `c9_cap_iv_veinsilver_assay_vault` (Veinsilver Basalt Assay Vault / 青纹银验库).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `iron`, `forged_metal`, `brass`, `timber`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Ironvein basalt & fortified granite masonry, stepped
 *   ceremonial arrival stairs, blast-proof buttresses inlaid with luminous cyan Veinsilver
 *   ore veins (`emissive_rune`), riveted armored vault doors, balance-scale relief pediment,
 *   copper-ribbed barrel-vault roof, octagonal verdigris-copper assay dome, rear mine-cart
 *   ore spur, and East-rear cupellation assay furnace chimney with continuous hollow flue.
 * - Zero occluded glass panes: exterior forged-iron security bars at outer face `d = 0`,
 *   recessed `glassPanes` at `d = -3.2`, subtle interior assay glow at `d = -5`, and solid-pier
 *   banners (`iron rod -> brass collars`, 0 floating cloth).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes: `assay_vault_dome_vane`
 *   (continuous rotate Y, no amplitude) and `assay_guild_signboard` (oscillate Z).
 * - Reconciled socket union & `atomicSpec.ports`, `storageProfile`, `roomKit`, and 10-field
 *   pure-data `frontageSpec` exposed on all 5 required sites.
 * - 100% dry architecture (`0` water voxels, `0` `waterFeatures`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_veinsilver_assay_vault';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite-basalt foundation -> minY = -0.875m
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

const DOME_VANE_NODE = 'assay_vault_dome_vane';
const SIGN_NODE = 'assay_guild_signboard';

const PLAN_A = 22;
const PLAN_B = 166;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 94
const FLOOR2 = 66; // 1F height = 52 cells (3.25m)
const PLATE = 110; // 2F height = 44 cells (2.75m)
const TREADS = 16;

const r4 = (n) => Math.round(n * 10000) / 10000;
const UPPER_M = r4((FLOOR2 - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 2.75m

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
  frontageWidthM: 9.6875,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([UPPER_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'cast_iron_vault_arch_portal',
      planeCoordM: 4.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.6875,
      flushFace: false,
      cornerType: 'veinsilver_blast_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ore_cart_spur_and_cupellation_stack',
      planeCoordM: -4.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.6875,
      flushFace: false,
      cornerType: 'veinsilver_blast_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'fortified_barred_vault_flank',
      planeCoordM: -4.8438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'veinsilver_blast_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'fortified_barred_vault_flank',
      planeCoordM: 4.8438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'veinsilver_blast_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'veinsilver_vault_grand_portal',
      at: Object.freeze([0, 0, 4.0063]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(44 * VS),
      clearHeightM: r4(56 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_veinsilver_assay_vault',
      minX: -4.8438,
      maxX: 4.8438,
      minZ: -4.1563,
      maxZ: 4.1563,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ironvein_basalt_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_basalt_assay_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 6.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_assay_vault_dome_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 9.0, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.0,
    }),
    Object.freeze({
      id: 'fix_assay_guild_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([2.0, 3.1875, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_assay_portal_lantern_w',
      kind: 'lantern',
      at: Object.freeze([-1.875, 2.25, 3.5625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_assay_portal_lantern_e',
      kind: 'lantern',
      at: Object.freeze([1.875, 2.25, 3.5625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '青纹银验库',
  nameEn: 'Veinsilver Basalt Assay Vault',
  shortName: 'cap_iv_veinsilver_assay_vault',
  category: 'building',
  capitalKey: 'ironvein',
  stories: 2,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 166, 152]),
  minY: ORIGIN_Y,
  doorW: 44 * VS,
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
  floors: Object.freeze([0, UPPER_M]),
  rooms: Object.freeze([
    'veinsilver_assay_vestibule_1f',
    'fortified_main_treasury_vault_1f',
    'cupellation_assay_furnace_bay_1f',
    'assay_ledger_and_guard_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(44 * VS),
    height: r4(56 * VS),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 10) * VS),
    r4((PLAN_D - PLAN_C - 10) * VS),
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
  const soot = shiftHex(hex, -24);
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
    if (y <= GRADE + 4 && ((u * 7 + y * 11) & 7) === 0) return soot;
    const blk = Math.floor(uShift / blockW);
    const mod = ((blk * 5 + cy * 3) % 4 + 4) % 4;
    if (mod === 0) return lo;
    if (mod === 3) return hi;
    return basePaint(x, y, z);
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x31353e),
    basaltXY: makeOrthoAshlar(0x4b515e, 'xy', 7, 16),
    basaltZY: makeOrthoAshlar(0x4b515e, 'zy', 7, 16),
    basalt: paint('ashlar', 0x4a505c),
    granite: paint('ashlar', 0x6b7280),
    trim: paint('ashlar', 0x9ca4b0),
    silverStone: paint('ashlar', 0xb8c6d4),
    floor1: makeOrthoAshlar(0x505662, 'xz', 8, 12),
    floor2: makeOrthoAshlar(0x636975, 'xz', 8, 12),
    hearthBrick: paint('ashlar', 0x743a2c),
    soot: paint('ashlar', 0x211c1b),
    copper: paint('tile', 0x467a6c),
    copperDark: paint('tile', 0x325a50),
    copperMetal: paint('metal', 0x467a6c),
    bronze: paint('metal', 0xba8240),
    brass: paint('metal', 0xd19c46),
    iron: paint('metal', 0x292e36),
    ironLight: paint('metal', 0x434a56),
    veinCyan: (x, y, z) => (((x + y + z) & 2) === 0 ? 0x62d9f2 : 0x86e6fb),
    lanternCyan: (x, y, z) => (((x + y) & 1) === 0 ? 0x8ce8ff : 0xb2f2ff),
    furnaceGlow: (x, y, z) => (((x + z) & 1) === 0 ? 0xff8d2a : 0xffb344),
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

function buildAssayKineticSubmeshes(m, vanePos, signPos, finishOpts) {
  // 1. Assay Dome Balance-Compass Wind Vane (continuous rotate Y around base shaft [6.5, 0, 6.5])
  const vg = grid(13, 14, 13, VS);
  fillRegion(vg, 6, 0, 6, 6, 11, 6, m.iron, MAT_IRON);
  fillRegion(vg, 1, 7, 6, 11, 8, 6, m.brass, MAT_BRASS);
  fillRegion(vg, 9, 6, 6, 12, 9, 6, m.bronze, MAT_FORGED);
  fillRegion(vg, 0, 5, 6, 3, 10, 6, m.brass, MAT_BRASS);
  fillRegion(vg, 6, 7, 3, 6, 7, 9, m.ironLight, MAT_IRON);
  fillRegion(vg, 5, 11, 5, 7, 13, 7, m.veinCyan, MAT_RUNE);
  const vaneChild = buildCompactKineticChild(DOME_VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 2. Hanging Ironvein Assay Guild Signboard (oscillates around top mounting rings [6.5, 12, 1.5])
  const sg = grid(13, 13, 3, VS);
  fillRegion(sg, 2, 11, 1, 3, 12, 1, m.iron, MAT_IRON);
  fillRegion(sg, 9, 11, 1, 10, 12, 1, m.iron, MAT_IRON);
  fillRegion(sg, 0, 0, 0, 12, 1, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 0, 10, 0, 12, 11, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 0, 1, 0, 1, 10, 2, m.iron, MAT_IRON);
  fillRegion(sg, 11, 1, 0, 12, 10, 2, m.iron, MAT_IRON);
  fillRegion(sg, 2, 2, 1, 10, 9, 1, m.ironLight, MAT_IRON);
  // Sculpted bronze balance beam & cyan veinsilver pans on both faces
  fillRegion(sg, 6, 3, 0, 6, 8, 2, m.silverStone, MAT_ASHLAR);
  fillRegion(sg, 3, 7, 0, 9, 8, 2, m.brass, MAT_BRASS);
  fillRegion(sg, 3, 4, 0, 4, 5, 2, m.veinCyan, MAT_RUNE);
  fillRegion(sg, 8, 4, 0, 9, 5, 2, m.veinCyan, MAT_RUNE);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6.5, 12, 1.5], signPos, finishOpts);

  return [vaneChild, signChild];
}

function stampBlastButtressZ(g, cx, zWall, dirZ, yTop, m, withVein = false) {
  const z1 = zWall + dirZ;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  const z5 = zWall + dirZ * 5;
  fillRegion(g, cx - 5, 0, Math.min(z1, z5), cx + 5, GRADE + 12, Math.max(z1, z5), m.plinth, MAT_STONE);
  fillRegion(g, cx - 5, GRADE + 13, Math.min(z1, z5), cx + 5, GRADE + 14, Math.max(z1, z5), m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 4, GRADE + 15, Math.min(z1, z4), cx + 4, FLOOR2 - 2, Math.max(z1, z4), m.granite, MAT_ASHLAR);
  fillRegion(g, cx - 5, FLOOR2 - 1, Math.min(z1, z5), cx + 5, FLOOR2 + 1, Math.max(z1, z5), m.copperMetal, MAT_FORGED);
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z3), cx + 3, yTop - 3, Math.max(z1, z3), m.granite, MAT_ASHLAR);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z4), cx + 4, yTop, Math.max(z1, z4), m.trim, MAT_ASHLAR);
  if (withVein) {
    fillRegion(g, cx, GRADE + 20, z4, cx, FLOOR2 - 6, z4, m.veinCyan, MAT_RUNE);
    fillRegion(g, cx, FLOOR2 + 6, z3, cx, yTop - 8, z3, m.veinCyan, MAT_RUNE);
  }
}

function stampBlastButtressX(g, xWall, cz, dirX, yTop, m, withVein = false) {
  const x1 = xWall + dirX;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  const x5 = xWall + dirX * 5;
  fillRegion(g, Math.min(x1, x5), 0, cz - 5, Math.max(x1, x5), GRADE + 12, cz + 5, m.plinth, MAT_STONE);
  fillRegion(g, Math.min(x1, x5), GRADE + 13, cz - 5, Math.max(x1, x5), GRADE + 14, cz + 5, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x4), GRADE + 15, cz - 4, Math.max(x1, x4), FLOOR2 - 2, cz + 4, m.granite, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x5), FLOOR2 - 1, cz - 5, Math.max(x1, x5), FLOOR2 + 1, cz + 5, m.copperMetal, MAT_FORGED);
  fillRegion(g, Math.min(x1, x3), FLOOR2 + 2, cz - 3, Math.max(x1, x3), yTop - 3, cz + 3, m.granite, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x4), yTop - 2, cz - 4, Math.max(x1, x4), yTop, cz + 4, m.trim, MAT_ASHLAR);
  if (withVein) {
    fillRegion(g, x4, GRADE + 20, cz, x4, FLOOR2 - 6, cz, m.veinCyan, MAT_RUNE);
    fillRegion(g, x3, FLOOR2 + 6, cz, x3, yTop - 8, cz, m.veinCyan, MAT_RUNE);
  }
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

// Fortified iron-barred vault window (0 occlusion: bars flush at outer face, glass recessed at d=-3.2)
function carveVaultWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0xc9ecf5,
}) {
  const zIn = dirZ > 0 ? zWall - 6 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 6;
  const zBar = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.2 : zWall + 3.2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 2, wx + halfW, wy + height - 1, zOut + 2);
  fillRegion(g, wx - halfW - 2, wy + height, Math.min(zWall, zFace2), wx + halfW + 2, wy + height + 1, Math.max(zWall, zFace2), m.trim, MAT_ASHLAR);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.silverStone, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zBar, zSillOut), wx + halfW + 2, wy - 1, Math.max(zBar, zSillOut), m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.granite, MAT_ASHLAR);
  }

  if (!isFar) {
    for (let bx = wx - halfW + 2; bx <= wx + halfW - 2; bx += 3) {
      fillRegion(g, bx, wy, zBar, bx, wy + height - 1, zBar, m.iron, MAT_IRON);
    }
    const barY = wy + Math.floor(height * 0.5);
    fillRegion(g, wx - halfW, barY, zBar, wx + halfW, barY, zBar, m.iron, MAT_IRON);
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

function carveVaultWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0xc9ecf5,
}) {
  const xIn = dirX > 0 ? xWall - 6 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 6;
  const xBar = xWall;
  const xGlass = dirX > 0 ? xWall - 3.2 : xWall + 3.2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 2, wy, wz - halfD, xOut + 2, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 2, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 2, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.silverStone, MAT_ASHLAR);
  fillRegion(g, Math.min(xBar, xSillOut), wy - 2, wz - halfD - 2, Math.max(xBar, xSillOut), wy - 1, wz + halfD + 2, m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.granite, MAT_ASHLAR);
  }

  if (!isFar) {
    for (let bz = wz - halfD + 2; bz <= wz + halfD - 2; bz += 3) {
      fillRegion(g, xBar, wy, bz, xBar, wy + height - 1, bz, m.iron, MAT_IRON);
    }
    const barY = wy + Math.floor(height * 0.5);
    fillRegion(g, xBar, barY, wz - halfD, xBar, barY, wz + halfD, m.iron, MAT_IRON);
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
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.lanternCyan, MAT_LAMP);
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

function stampBannerBracketX(g, xWall, topY, bz, dirX, m) {
  const xBar = xWall + dirX * 5;
  const xLo = Math.min(xWall + dirX, xBar);
  const xHi = Math.max(xWall + dirX, xBar);
  fillRegion(g, xLo, topY, bz - 1, xHi, topY + 1, bz + 1, m.iron, MAT_IRON);
  fillRegion(g, xBar, topY, bz - 4, xBar, topY + 1, bz + 4, m.iron, MAT_IRON);
  for (const cz of [bz - 3, bz, bz + 3]) {
    fillRegion(g, xBar, topY, cz, xBar, topY + 1, cz, m.brass, MAT_BRASS);
  }
}

// Sculpted Veinsilver Assay Balance-Scale Stone Relief Crest above the front vault portal
function stampAssayBalanceCrest(g, cx, baseY, zWall, m) {
  fillRegion(g, cx - 16, baseY, zWall + 1, cx + 16, baseY + 18, zWall + 2, m.granite, MAT_ASHLAR);
  fillRegion(g, cx - 17, baseY - 1, zWall + 1, cx + 17, baseY, zWall + 3, m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 17, baseY + 19, zWall + 1, cx + 17, baseY + 20, zWall + 3, m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 1, baseY + 2, zWall + 3, cx + 1, baseY + 15, zWall + 4, m.silverStone, MAT_ASHLAR);
  fillRegion(g, cx - 4, baseY + 2, zWall + 3, cx + 4, baseY + 3, zWall + 4, m.silverStone, MAT_ASHLAR);
  fillRegion(g, cx, baseY + 16, zWall + 4, cx, baseY + 17, zWall + 4, m.veinCyan, MAT_RUNE);
  fillRegion(g, cx - 12, baseY + 13, zWall + 3, cx + 12, baseY + 14, zWall + 4, m.bronze, MAT_BRASS);
  for (const s of [-1, 1]) {
    const px = cx + s * 10;
    fillRegion(g, px, baseY + 7, zWall + 3, px, baseY + 12, zWall + 3, m.iron, MAT_IRON);
    fillRegion(g, px - 3, baseY + 5, zWall + 3, px + 3, baseY + 6, zWall + 4, m.silverStone, MAT_ASHLAR);
    fillRegion(g, px - 2, baseY + 7, zWall + 4, px + 2, baseY + 7, zWall + 4, m.veinCyan, MAT_RUNE);
  }
}

// Copper-ribbed barrel-vault roof + stepped octagonal assay crown dome
function stampCopperRibbedVaultRoof(g, { x0, x1, z0, z1, plate, rise, over = 5, m }) {
  const cz = (z0 + z1) * 0.5;
  const halfD = (z1 - z0) * 0.5;

  function vaultY(z) {
    const v = Math.min(1, Math.abs(z - cz) / Math.max(1, halfD));
    return plate + 2 + Math.round(rise * Math.sqrt(Math.max(0, 1 - v * v * 0.92)));
  }

  for (let z = z0; z <= z1; z += 1) {
    const h = vaultY(z);
    fillRegion(g, x0, plate, z, x0 + 5, h - 1, z, m.basaltZY, MAT_ASHLAR);
    fillRegion(g, x1 - 5, plate, z, x1, h - 1, z, m.basaltZY, MAT_ASHLAR);
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = vaultY(z);
    const low = Math.min(h - 2, vaultY(z - 1), vaultY(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const isRib = (x - x0) % 14 === 0 || x <= x0 - over + 2 || x >= x1 + over - 2;
      for (let y = low; y <= h + (isRib ? 1 : 0); y += 1) {
        g.set(
          x,
          y,
          z,
          isRib ? m.copperDark(x, y, z) : m.copper(x, y, z),
          isRib ? MAT_FORGED : MAT_TILE
        );
      }
    }
  }

  const ridgeY = vaultY(cz);
  fillRegion(g, x0 - over, ridgeY + 1, Math.round(cz) - 1, x1 + over, ridgeY + 3, Math.round(cz) + 1, m.bronze, MAT_BRASS);

  // Central Stepped Octagonal Verdigris-Copper Assay Lantern Dome (anchored solidly into ridge!)
  const cx = Math.round((x0 + x1) * 0.5);
  const czi = Math.round(cz);
  const drumBase = ridgeY - 4;
  const drumTop = ridgeY + 10;
  for (let y = drumBase; y <= drumTop + 2; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= 13 && oct >= 10) {
          const isCornice = y === drumTop;
          const isSlit = y >= ridgeY + 2 && y <= drumTop - 2 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          if (isSlit) {
            g.set(cx + dx, y, czi + dz, m.veinCyan(cx + dx, y, czi + dz), MAT_RUNE);
          } else if (isCornice) {
            g.set(cx + dx, y, czi + dz, m.brass(cx + dx, y, czi + dz), MAT_BRASS);
          } else {
            g.set(cx + dx, y, czi + dz, m.granite(cx + dx, y, czi + dz), MAT_ASHLAR);
          }
        }
      }
    }
  }
  for (let dy = 1; dy <= 12; dy += 1) {
    const rad = Math.max(1, Math.round(13 * Math.cos((dy / 12) * Math.PI * 0.48)));
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rad && oct >= Math.max(0, rad - 2)) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.set(
            cx + dx,
            drumTop + dy,
            czi + dz,
            isRib ? m.iron(cx + dx, drumTop + dy, czi + dz) : m.copper(cx + dx, drumTop + dy, czi + dz),
            isRib ? MAT_FORGED : MAT_TILE
          );
        }
      }
    }
  }
  fillRegion(g, cx - 2, drumTop + 11, czi - 2, cx + 2, drumTop + 13, czi + 2, m.brass, MAT_BRASS);
  return { domeTopY: drumTop + 13, cx, czi };
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(188, 166, 152, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 22
  const b = PLAN_B; // 166
  const c = PLAN_C; // 24
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 94
  const floor2 = FLOOR2; // 66
  const plate = PLATE; // 110

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Granite-Basalt Foundation Plinth & Stepped South Arrival Stairs
  fillRegion(g, a - 5, 0, c - 5, b + 5, GRADE, d + 5, m.plinth, MAT_STONE);
  // Stepped ceremonial arrival stairs ascending front apron
  fillRegion(g, mid - 30, 0, d + 5, mid + 30, GRADE - 4, d + 14, m.plinth, MAT_STONE);
  fillRegion(g, mid - 28, GRADE - 3, d + 5, mid + 28, GRADE - 2, d + 11, m.granite, MAT_ASHLAR);
  fillRegion(g, mid - 26, GRADE - 1, d + 5, mid + 26, GRADE, d + 8, m.trim, MAT_ASHLAR);
  for (const sx of [mid - 30, mid + 27]) {
    fillRegion(g, sx, GRADE - 3, d + 5, sx + 3, GRADE + 3, d + 14, m.plinth, MAT_STONE);
    fillRegion(g, sx, GRADE + 4, d + 5, sx + 3, GRADE + 5, d + 14, m.bronze, MAT_BRASS);
  }
  // Rear mine-cart ore spur terrace
  fillRegion(g, mid - 24, 0, c - 14, mid + 24, GRADE, c - 5, m.plinth, MAT_STONE);

  // 2. Heavy 6-Cell Thick Basalt Treasury Shell (Orthogonal XY / ZY Ashlar)
  fillRegion(g, a, GRADE + 1, c, b, plate, c + 5, m.basaltXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, d - 5, b, plate, d, m.basaltXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, c + 6, a + 5, plate, d - 6, m.basaltZY, MAT_ASHLAR);
  fillRegion(g, b - 5, GRADE + 1, c + 6, b, plate, d - 6, m.basaltZY, MAT_ASHLAR);

  fillRegion(g, a + 6, GRADE, c + 6, b - 6, GRADE, d - 6, m.floor1, MAT_ASHLAR);
  fillRegion(g, a + 6, floor2 - 2, c + 6, b - 6, floor2, d - 6, m.floor2, MAT_ASHLAR);

  // 1F Interior Treasury Partition Wall with Wide Open Arched Vault Passage
  fillRegion(g, a + 6, GRADE + 1, 78, b - 6, floor2 - 3, 82, m.granite, MAT_ASHLAR);
  clearRegion(g, mid - 18, GRADE + 1, 77, mid + 18, GRADE + 40, 83);
  if (!isFar) {
    fillRegion(g, mid - 19, GRADE + 1, 78, mid - 18, GRADE + 40, 82, m.iron, MAT_IRON);
    fillRegion(g, mid + 18, GRADE + 1, 78, mid + 19, GRADE + 40, 82, m.iron, MAT_IRON);
    fillRegion(g, mid - 19, GRADE + 40, 78, mid + 19, GRADE + 42, 82, m.iron, MAT_IRON);
  }

  // 3. Solid Stone-and-Iron Staircase (1F -> 2F Guard & Assay Accounting Gallery, along west bay)
  const stairX0 = a + 7;
  const stairX1 = a + 20;
  const stairStartZ = c + 12;
  const riseCells = floor2 - GRADE; // 52
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairEndZ = stairStartZ + TREADS * stepRun;
  clearRegion(g, stairX0 - 1, floor2 - 3, stairStartZ - 2, stairX1 + 2, floor2 + 2, stairEndZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + Math.round((i + 1) * stepRise);
    const tz0 = stairStartZ + i * stepRun;
    const tz1 = tz0 + stepRun;
    fillRegion(g, stairX0, GRADE + 1, tz0, stairX1, ty - 1, tz1, m.basalt, MAT_ASHLAR);
    fillRegion(g, stairX0, ty - 1, tz0, stairX1, ty, tz1, m.granite, MAT_ASHLAR);
    if (!isFar) {
      if (i % 4 === 0) {
        fillRegion(g, stairX1, ty + 1, tz0, stairX1, ty + 12, tz0 + 1, m.iron, MAT_IRON);
      }
      fillRegion(g, stairX1, ty + 11, tz0, stairX1, ty + 12, tz1, m.bronze, MAT_BRASS);
    }
  }

  // 4. Perimeter Battered Socle, Belt Courses & Machicolation Cornice on All 4 Facades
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
    fn(u0, GRADE + 1, 1, u1, GRADE + 10, 2, m.plinth, MAT_STONE);
    fn(u0, GRADE + 11, 1, u1, GRADE + 12, 3, m.trim, MAT_ASHLAR);
    fn(u0, floor2 - 2, 1, u1, floor2, 3, m.copperMetal, MAT_FORGED);
    fn(u0, floor2 + 1, 1, u1, floor2 + 2, 2, m.trim, MAT_ASHLAR);
    fn(u0, plate - 4, 1, u1, plate - 2, 3, m.trim, MAT_ASHLAR);
    for (let u = u0 + 8; u <= u1 - 8; u += 12) {
      fn(u - 1, plate - 9, 1, u + 1, plate - 5, 2, m.granite, MAT_ASHLAR);
      fn(u - 1, plate - 4, 1, u + 1, plate - 1, 4, m.trim, MAT_ASHLAR);
    }
    for (let u = u0 + 14; u <= u1 - 14; u += 22) {
      fn(u - 1, GRADE + 34, 1, u + 1, GRADE + 38, 2, m.iron, MAT_IRON);
    }
  }

  // 5. Heavy Stepped Blast-Proof Buttresses with Luminous Veinsilver Inlays
  for (const bx of [a + 2, 62, 126, b - 2]) {
    stampBlastButtressZ(g, bx, d, 1, plate, m, bx === 62 || bx === 126);
  }
  for (const bx of [a + 2, 56, 86, 114, b - 2]) {
    stampBlastButtressZ(g, bx, c, -1, plate, m, bx === 56 || bx === 114);
  }
  for (const bz of [c + 2, 50, 76, 102, d - 2]) {
    stampBlastButtressX(g, a, bz, -1, plate, m, bz === 50 || bz === 102);
    stampBlastButtressX(g, b, bz, 1, plate, m, bz === 50 || bz === 102);
  }

  // 6. FRONT FACADE (+z): Cast-Iron Vault Arch Portal + Balance-Scale Crest + Signboard Bracket
  const portalHalfW = 22;
  const portalSpring = GRADE + 38;
  const portalTop = GRADE + 56;
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 7, mid + portalHalfW, portalSpring, d + 7);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const ry = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 7, mid + dx, Math.min(portalTop, ry), d + 7);
  }

  steppedPier(frontF, {
    center: mid - portalHalfW - 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.granite,
    trim: m.trim,
  });
  steppedPier(frontF, {
    center: mid + portalHalfW + 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.granite,
    trim: m.trim,
  });
  archRing(frontF, {
    center: mid,
    spring: portalSpring - 4,
    radius: 21,
    thickness: 4,
    depth: 5,
    stone: m.granite,
    joint: m.basalt,
    key: m.silverStone,
  });

  // Swung-open armored cast-iron vault door leaves + flanking silver-blue lanterns
  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? mid - portalHalfW - 2 : mid + portalHalfW;
    const dx1 = s < 0 ? mid - portalHalfW : mid + portalHalfW + 2;
    fillRegion(g, dx0, GRADE + 2, d + 2, dx1, portalSpring - 2, d + 12, m.iron, MAT_IRON);
    if (!isFar) {
      for (const hy of [GRADE + 10, GRADE + 22, GRADE + 32]) {
        fillRegion(g, dx0, hy, d + 2, dx1, hy + 1, d + 12, m.bronze, MAT_BRASS);
      }
      stampIronLantern(g, mid + s * (portalHalfW + 8), GRADE + 36, d + 5, mid + s * (portalHalfW + 8), d + 1, m);
    }
  }

  // Hanging forged-iron signboard bracket on Front-East pier (x = 126, y = 65, clear of lantern below)
  fillRegion(g, 125, 65, d + 1, 127, 67, d + 11, m.iron, MAT_IRON);
  fillRegion(g, 125, 63, d + 3, 127, 64, d + 6, m.brass, MAT_BRASS);

  // Solid-pier-anchored Ironvein silver-blue guild banners on front piers (x = 62, 126)
  for (const bx of [62, 126]) {
    stampBannerBracketZ(g, bx, 100, d, 1, m);
    clothRaw.push({
      gx: bx + 0.5,
      gy: 88.5,
      gz: d + 5.6,
      rot: [0, 0, 0],
      size: [0.5, 1.45],
      tint: 0x3b6f94,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  stampAssayBalanceCrest(g, mid, floor2 + 8, d, m);

  // Front flanking bays: 1F & 2F iron-barred fortified windows
  for (const wx of [42, 146]) {
    carveVaultWindowZ(g, {
      wx, wy: GRADE + 22, zWall: d, dirZ: 1, halfW: 6, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowZ(g, {
      wx, wy: floor2 + 12, zWall: d, dirZ: 1, halfW: 6, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }

  // 7. LEFT (-x) & RIGHT (+x) FLANK FACADES: Iron-Barred High Vault Windows & Bracketed Banners
  for (const wz of [37, 63, 89, 114]) {
    carveVaultWindowX(g, {
      xWall: a, wy: GRADE + 22, wz, dirX: -1, halfD: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: a, wy: floor2 + 12, wz, dirX: -1, halfD: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: b, wy: GRADE + 22, wz, dirX: 1, halfD: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: b, wy: floor2 + 12, wz, dirX: 1, halfD: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }
  stampBannerBracketX(g, a, 100, 76, -1, m);
  stampBannerBracketX(g, b, 100, 76, 1, m);
  clothRaw.push(
    {
      gx: a - 5.6,
      gy: 89.5,
      gz: 76.5,
      rot: [0, -Math.PI * 0.5, 0],
      size: [0.5, 1.35],
      tint: 0x3b6f94,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      gx: b + 5.6,
      gy: 89.5,
      gz: 76.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [0.5, 1.35],
      tint: 0x3b6f94,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // 8. REAR FACADE (-z): Armored Ore-Cart Delivery Hatch, Mine-Cart Spur & High Barred Windows
  for (const wx of [39, 71, 100]) {
    carveVaultWindowZ(g, {
      wx, wy: GRADE + 22, zWall: c, dirZ: -1, halfW: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowZ(g, {
      wx, wy: floor2 + 12, zWall: c, dirZ: -1, halfW: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }
  fillRegion(g, mid - 8, GRADE + 1, c - 13, mid - 7, GRADE + 1, c, m.iron, MAT_IRON);
  fillRegion(g, mid + 7, GRADE + 1, c - 13, mid + 8, GRADE + 1, c, m.iron, MAT_IRON);
  if (!isFar) {
    for (let tz = c - 12; tz <= c - 2; tz += 3) {
      fillRegion(g, mid - 10, GRADE, tz, mid + 10, GRADE, tz, m.ironLight, MAT_IRON);
    }
  }
  fillRegion(g, mid - 11, GRADE + 1, c - 2, mid + 11, GRADE + 18, c - 1, m.iron, MAT_IRON);
  fillRegion(g, mid - 3, GRADE + 8, c - 3, mid + 3, GRADE + 11, c - 2, m.brass, MAT_BRASS);
  fillRegion(g, mid - 12, GRADE + 18, c - 3, mid + 12, GRADE + 20, c - 1, m.trim, MAT_ASHLAR);

  // 9. Copper-Ribbed Barrel-Vault Roof & Octagonal Verdigris-Copper Assay Dome
  const domeInfo = stampCopperRibbedVaultRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    over: 5,
    m,
  });

  // 10. ASSAY-FURNACE CHIMNEY WITH REAL UNOBSTRUCTED THROUGH-FLUE
  const chCx = 138;
  const chX0 = chCx - 10;
  const chX1 = chCx + 10;
  const chZ0 = c - 8;
  const chZ1 = c + 8;
  fillRegion(g, chX0, 0, chZ0, chX1, floor2 + 4, chZ1, m.hearthBrick, MAT_ASHLAR);
  fillRegion(g, chX0 - 1, GRADE + 11, chZ0 - 1, chX1 + 1, GRADE + 13, chZ0, m.trim, MAT_ASHLAR);
  fillRegion(g, chX0 - 1, floor2 - 1, chZ0 - 1, chX1 + 1, floor2 + 1, chZ0, m.copperMetal, MAT_FORGED);
  fillRegion(g, chCx - 8, floor2 + 5, chZ0 + 2, chCx + 8, 150, chZ1 - 2, m.granite, MAT_ASHLAR);
  // Riveted iron tension hoops around upper chimney stack
  for (const hy of [90, 114, 134]) {
    fillRegion(g, chCx - 9, hy, chZ0 + 1, chCx + 9, hy + 1, chZ1 - 1, m.iron, MAT_IRON);
  }
  fillRegion(g, chCx - 10, 147, chZ0, chCx + 10, 150, chZ1, m.trim, MAT_ASHLAR);
  // Extend 4 chimney corner piers >= 2 vox into copper crown cap so pruneFloatingVoxels preserves cap!
  for (const sx of [chCx - 8, chCx + 6]) {
    for (const sz of [chZ0 + 2, chZ1 - 4]) {
      fillRegion(g, sx, 149, sz, sx + 2, 156, sz + 2, m.granite, MAT_ASHLAR);
    }
  }
  fillRegion(g, chCx - 9, 155, chZ0 + 1, chCx + 9, 156, chZ1 - 1, m.copperMetal, MAT_FORGED);

  // Carve 1F Cupellation Assay Furnace Firebox & Hollow Vertical Through-Flue
  clearRegion(g, chCx - 6, GRADE + 3, chZ0 + 5, chCx + 6, GRADE + 20, chZ1 + 1);
  fillRegion(g, chCx - 6, GRADE + 3, chZ0 + 4, chCx + 6, GRADE + 20, chZ0 + 5, m.soot, MAT_STONE);
  fillRegion(g, chCx - 5, GRADE + 2, chZ0 + 6, chCx + 5, GRADE + 3, chZ1 - 2, m.furnaceGlow, MAT_LAMP);
  if (!isFar) {
    for (let gx = chCx - 4; gx <= chCx + 4; gx += 2) {
      fillRegion(g, gx, GRADE + 4, chZ1 - 1, gx, GRADE + 6, chZ1, m.iron, MAT_IRON);
    }
  }
  clearRegion(g, chCx - 3, GRADE + 18, chZ0 + 6, chCx + 3, 154, chZ1 - 6);
  fillRegion(g, chCx - 4, 150, chZ0 + 5, chCx + 4, 150, chZ0 + 5, m.soot, MAT_STONE);
  fillRegion(g, chCx - 4, 150, chZ1 - 5, chCx + 4, 150, chZ1 - 5, m.soot, MAT_STONE);

  // Re-enforce front portal clearance
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 6, mid + portalHalfW, portalSpring, d + 4);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const ceil1 = r4((floor2 - 3 - GRADE) * VS);
  const ceil2 = r4((plate - floor2) * VS);
  const rx0 = lx(a + 6);
  const rx1 = lx(b - 6);
  const rz0 = lz(c + 6);
  const rz1 = lz(d - 6);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((((stairX0 + stairX1) * 0.5) - occ.cx) * VS),
    z: r4((((stairStartZ + stairEndZ) * 0.5) - occ.cz) * VS),
    hx: r4(((stairX1 - stairX0) * 0.5) * VS),
    hz: r4(((stairEndZ - stairStartZ) * 0.5) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(portalHalfW * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'veinsilver_assay_vestibule_and_vault_1f',
        kind: 'assay_treasury_hall',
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
        id: 'assay_ledger_and_guard_gallery_2f',
        kind: 'assay_upper_gallery',
        floorId: 1,
        floorY: UPPER_M,
        ceiling: Math.max(2.65, ceil2),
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
        tint: p.tint ?? 0xc9ecf5,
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
        phase: r4(idx * 0.79),
      })
    )
  );

  const vaneWorldPos = Object.freeze([lx(domeInfo.cx + 0.5), ly(domeInfo.domeTopY), lz(domeInfo.czi + 0.5)]);
  const signWorldPos = Object.freeze([lx(126.5), ly(65), lz(d + 9.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: DOME_VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.45,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.14,
      speed: 0.9,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: Object.freeze({
      x0: stairX0,
      x1: stairX1,
      z0: stairStartZ,
      z1: stairEndZ,
      treads: TREADS,
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: d - 24, tag: 'veinsilver_assay_balance_counter', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 36, z: c + 24, tag: 'main_ingot_vault_bullion_racks', reservedOnly: true }),
      Object.freeze({ floor: 0, x: chCx, z: c + 20, tag: 'cupellation_crucible_hearth', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: 76, tag: 'assay_ledger_inspection_table', reservedOnly: true }),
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

  const kineticChildren = buildAssayKineticSubmeshes(m, vaneWorldPos, signWorldPos, finishOpts);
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

const PRIMARY_ASSAY_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_assay_balance_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.125 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.875 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ore_cart_hatch',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -4.125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -4.25 }), yaw: 3.1416 }),
  }),
]);

const LEGACY_VAULT_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9063 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0063 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9063 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8719, y: 0.9, z: 0.2012 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8719, y: 0.9, z: -0.4988 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8719, y: 0.9, z: 0.2012 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0172, y: 0, z: -0.0481 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0172, y: 0, z: -0.7481 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0172, y: 0, z: -0.0481 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_ASSAY_SOCKETS, ...LEGACY_VAULT_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'veinsilver_assay_vault',
  storageProfile: Object.freeze({ kind: 'veinsilver_bullion_chest', slots: 28 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'assay_balance_station', kind: 'station', domain: 'assay', socket: 'sock_assay_balance_station', at: Object.freeze([0, 0.9, 1.125]) }),
    Object.freeze({ id: 'ore_cart_delivery_hatch', kind: 'storage', socket: 'sock_ore_cart_hatch', at: Object.freeze([0, 0.625, -3.5]), accepts: Object.freeze(['ore', 'ingots']), slots: 16 }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.0063]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.8719, 0.9, -0.4988]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0172, 0, -0.7481]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: DOME_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.0, 0]), speed: 0.45 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([2.0, 3.1875, 3.8125]), amplitude: 0.14, speed: 0.9 }),
]);

const _S2W6_FLOORS = Object.freeze([0, UPPER_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.4876,11.175,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0615,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.767,"z":0,"hx":1.9143,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.9543,"z":0,"hx":1.727,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8098,0,0],[1.0908,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.767,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.9543,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.0615,"z":0,"hx":1.6198,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.6598,"z":0,"hx":2.0216,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.2516,0,0],[0.649,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.0615,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.6598,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
