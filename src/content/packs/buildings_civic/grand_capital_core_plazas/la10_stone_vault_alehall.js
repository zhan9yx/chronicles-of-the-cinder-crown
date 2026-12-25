/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_stone_vault_alehall.js
 * Unified Single Gold Version (Batch L2-Arch #21) — Copperanvil Ironvein Capital Landmark:
 * `c9_cap_iv_stone_vault_alehall` (Vaulted Granite Mountain Alehall / 石穹麦酒厅).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `iron`, `forged_metal`, `brass`, `timber`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Ironvein granite & basalt ashlar masonry, alternating
 *   quoins, cast-iron pier bands, hammered red-copper standing-seam ribbed barrel-vault roof
 *   with verdigris ridge cresting and brass finials, and projecting North hearth chimney with
 *   a true continuous hollow smoke flue.
 * - Zero occluded glass panes: exterior dark-oak mullions at `d = 0`, recessed `glassPanes`
 *   at `d = -3.2`, warm interior hearth-sill glow at `d = -5`, and solid-pier-backed banners
 *   (`iron rod -> brass collars`, 0 floating cloth).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes preserving `p4s2` contracts:
 *   `alehall_cask_hatch` (actuator rotate Y) and `alehall_barley_signboard` (oscillate Z).
 * - Union of `p4s2` + legacy `la10` interactionSockets & `atomicSpec.ports`, `storageProfile`
 *   (`ale_cask_rack`, 20 slots), `roomKit`, and 10-field pure-data `frontageSpec` on all 5 sites.
 * - 100% dry architecture (`0` water voxels, `0` `waterFeatures`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_stone_vault_alehall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const CASK_HATCH_NODE = 'alehall_cask_hatch';
const BARLEY_SIGN_NODE = 'alehall_barley_signboard';

const DIM_X = 184;
const DIM_Y = 160;
const DIM_Z = 152;

const PLAN_A = 22;
const PLAN_B = 162;
const PLAN_C = 22;
const PLAN_D = 128;
const MID_X = 92;
const MID_Z = 75;
const PLATE = 94;

const FLOOR_1_Y = 18; // 0.25m stepped hall threshold
const FLOOR_2_Y = 58; // 2F ringed oak-balustrade mezzanine gallery

const r4 = (n) => Math.round(n * 10000) / 10000;

const FLOOR1_M = r4((FLOOR_1_Y - GRADE) * VS); // 0.25m
const FLOOR2_M = r4((FLOOR_2_Y - GRADE) * VS); // 2.75m
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS); // 2.50m
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS); // 2.25m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.8125,
  depthM: 8.4375,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'cask_relief_arch_portal',
      planeCoordM: 4.2188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_banded_granite_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'projecting_hearth_chimney_elevation',
      planeCoordM: -4.2188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_banded_granite_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cask_unloading_porch_ramp',
      planeCoordM: -5.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'copper_canopy_service_porch',
    }),
    Object.freeze({
      side: 'right',
      kind: 'copper_brew_kettle_annex',
      planeCoordM: 5.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'condenser_vat_projection',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'alehall_grand_cask_portal',
      at: Object.freeze([0, 0, 4.0688]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.625,
      thresholdY: FLOOR1_M,
    }),
    Object.freeze({
      socketId: 'cask_hatch_socket',
      portId: 'cask_hatch_station',
      role: 'west_cask_unloading_hatch',
      at: Object.freeze([-4.375, 0.3125, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 1.375,
      clearHeightM: 2.0625,
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_stone_vault_alehall',
      minX: -5.4063,
      maxX: 5.4063,
      minZ: -4.2188,
      maxZ: 4.2188,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ironvein_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_granite_alehall_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, 5.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_alehall_barley_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([1.625, 2.25, 4.0625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_alehall_cask_hatch',
      kind: 'hatch_door',
      at: Object.freeze([-4.375, 0.3125, 0.6875]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_alehall_portal_lantern_w',
      kind: 'lantern',
      at: Object.freeze([-1.625, 2.0, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_alehall_portal_lantern_e',
      kind: 'lantern',
      at: Object.freeze([1.625, 2.0, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '石穹麦酒厅',
  nameEn: 'Vaulted Granite Mountain Alehall',
  shortName: 'cap_iv_stone_vault_alehall',
  category: 'building',
  capitalKey: 'ironvein',
  stories: 2,
  floors: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 42 / 16,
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
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'vaulted_granite_alehall_main_nave_1f',
    'copper_brewery_taproom_bar_bay_1f',
    'cask_unloading_vestibule_west_1f',
    'ringed_oak_mezzanine_feast_gallery_2f',
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: 46, z: 44, tag: 'copper_ale_taproom_bar_counter', reservedOnly: true }),
    Object.freeze({ floor: 0, x: 92, z: 82, tag: 'long_oak_feast_tables', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 42, z: 75, tag: 'mezzanine_booth_seating_west', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 142, z: 75, tag: 'mezzanine_booth_seating_east', reservedOnly: true }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 32 / 16, height: 42 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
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
    if (y <= FLOOR_1_Y + 4 && ((u * 7 + y * 11) & 7) === 0) return damp;
    const blk = Math.floor(uShift / blockW);
    const mod = ((blk * 5 + cy * 3) % 4 + 4) % 4;
    if (mod === 0) return lo;
    if (mod === 3) return hi;
    return basePaint(x, y, z);
  };
}

function makeCopperSeam(baseHex, seamHex) {
  const p = paint('tile', baseHex);
  return (x, y, z) => {
    if (((x % 12) + 12) % 12 === 0) return seamHex;
    return p(x, y, z);
  };
}

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2b292c),
    plinthMid: paint('ashlar', 0x3a373c),
    wallXY: makeOrthoAshlar(0x524d54, 'xy', 7, 16),
    wallZY: makeOrthoAshlar(0x524d54, 'zy', 7, 16),
    wallPrimary: paint('ashlar', 0x4f4a50),
    wallAccent: paint('ashlar', 0x645c63),
    quoin: paint('ashlar', 0x796e73),
    quoinLight: paint('ashlar', 0x8e8388),
    pilaster: paint('ashlar', 0x5c545a),
    flagstone: makeOrthoAshlar(0x47434a, 'xz', 8, 12),
    timberDark: paint('timber', 0x3d281e),
    oak: paint('timber', 0x63412f),
    oakWarm: paint('timber', 0x764f35),
    oakBarrel: paint('timber', 0x805534),
    copper: paint('metal', 0xb65e34),
    copperRoof: makeCopperSeam(0x92472b, 0x6f331d),
    copperAlt: paint('tile', 0xa95736),
    brass: paint('metal', 0xcf913d),
    brassLight: paint('metal', 0xe0a850),
    verdigris: paint('tile', 0x4f8e7a),
    ironDark: paint('metal', 0x2f343a),
    ironLight: paint('metal', 0x464d56),
    amberGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffa43c : 0xffbe5a),
    hearthGlow: (x, y, z) => (((x + z) & 1) === 0 ? 0xff5e1f : 0xff8c2b),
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

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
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

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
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
  const occ = computeOccupiedBoundsGrid(gPart);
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

function buildAlehallKineticSubmeshes(m, hatchPos, signPos, finishOpts) {
  // 1. Iron-strapped oak cask-unloading hatch (pivots around north-west vertical hinge [1.5, 0, 12.5])
  const hg = grid(4, 22, 13, VS);
  fillRegion(hg, 1, 0, 0, 2, 20, 12, m.oak, MAT_TIMBER);
  for (const hy of [3, 10, 17]) {
    fillRegion(hg, 0, hy, 0, 3, hy + 1, 12, m.ironDark, MAT_IRON);
  }
  fillRegion(hg, 0, 9, 2, 3, 11, 4, m.brass, MAT_BRASS);
  const hatchChild = buildCompactKineticChild(CASK_HATCH_NODE, hg, [1.5, 0, 12.5], hatchPos, finishOpts);

  // 2. Hanging Ironvein Barley-Sheaf tavern signboard (pivots around top suspension rings [2, 11, 5.5])
  const sg = grid(4, 12, 11, VS);
  fillRegion(sg, 1, 10, 2, 2, 11, 3, m.ironDark, MAT_IRON);
  fillRegion(sg, 1, 10, 7, 2, 11, 8, m.ironDark, MAT_IRON);
  fillRegion(sg, 1, 2, 1, 2, 9, 9, m.oak, MAT_TIMBER);
  fillRegion(sg, 0, 1, 0, 3, 2, 10, m.ironDark, MAT_IRON);
  fillRegion(sg, 0, 9, 0, 3, 10, 10, m.ironDark, MAT_IRON);
  // Embossed golden barley-sheaf crest on both faces + warm tavern lantern under-pendant
  fillRegion(sg, 0, 4, 3, 3, 7, 7, m.brassLight, MAT_BRASS);
  fillRegion(sg, 1, 0, 4, 2, 1, 6, m.amberGlow, MAT_LAMP);
  const signChild = buildCompactKineticChild(BARLEY_SIGN_NODE, sg, [2.0, 11.0, 5.5], signPos, finishOpts);

  return [hatchChild, signChild];
}

// Copper-hooped horizontal oak ale barrel grounded on stone chocks
function stampAleBarrel(g, cx, baseY, cz, alongX, m) {
  const rad = 5;
  const halfL = 6;
  fillRegion(g, cx - 4, baseY - 1, cz - 4, cx + 4, baseY, cz + 4, m.plinthMid, MAT_STONE);
  for (let l = -halfL; l <= halfL; l += 1) {
    const bulge = 1 - 0.16 * ((l / halfL) * (l / halfL));
    const r = rad * bulge;
    const isHoop = Math.abs(l) === 4 || Math.abs(l) === 2;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dt = -rad; dt <= rad; dt += 1) {
        if (dy * dy + dt * dt <= r * r) {
          const x = alongX ? cx + l : cx + dt;
          const y = baseY + rad + dy;
          const z = alongX ? cz + dt : cz + l;
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            g.set(
              x,
              y,
              z,
              isHoop ? m.copper(x, y, z) : m.oakBarrel(x, y, z),
              isHoop ? MAT_FORGED : MAT_TIMBER
            );
          }
        }
      }
    }
  }
}

// Wall-mounted forged-iron portal lantern strictly anchored to wall
function stampWallLanternZ(g, lx, ly, zWall, dirZ, m) {
  const zTip = zWall + dirZ * 5;
  fillRegion(g, lx - 1, ly + 4, Math.min(zWall, zTip), lx + 1, ly + 5, Math.max(zWall, zTip), m.ironDark, MAT_IRON);
  fillRegion(g, lx - 1, ly + 3, zTip - 1, lx + 1, ly + 3, zTip + 1, m.brass, MAT_BRASS);
  fillRegion(g, lx - 1, ly, zTip - 1, lx + 1, ly + 2, zTip + 1, m.amberGlow, MAT_LAMP);
  fillRegion(g, lx - 1, ly - 1, zTip - 1, lx + 1, ly - 1, zTip + 1, m.ironDark, MAT_IRON);
}

// Stamp solid-pier banner bracket rod FIRST, then contrasting brass suspension collars LAST at t = -0.4, 0, +0.4
function stampBannerBracketZ(g, bx, topY, zWall, dirZ, m) {
  const zBar = zWall + dirZ * 5;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  fillRegion(g, bx - 1, topY, zLo, bx + 1, topY + 1, zHi, m.ironDark, MAT_IRON);
  fillRegion(g, bx - 4, topY, zBar, bx + 4, topY + 1, zBar, m.ironDark, MAT_IRON);
  for (const cx of [bx - 3, bx, bx + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.brass, MAT_BRASS);
  }
}

// Deep-recessed amber tavern window (0 occlusion: mullions flush at outer face d=0, glassPane at d=-3.2)
function stampTavernWindow(g, stamp, toWorld, side, u, vBase, halfW, height, m, panes, isFar) {
  const a = toWorld(u - halfW, vBase, -7);
  const b = toWorld(u + halfW, vBase + height - 1, 3);
  stamp(u - halfW - 2, vBase - 2, 1, u + halfW + 2, vBase + height + 1, 3, m.quoin, MAT_ASHLAR);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  // Projecting stone sill + patinated copper anti-rain drip hood
  stamp(u - halfW - 3, vBase - 2, 1, u + halfW + 3, vBase - 1, 4, m.quoinLight, MAT_ASHLAR);
  stamp(u - halfW - 3, vBase + height + 1, 1, u + halfW + 3, vBase + height + 3, 4, m.copper, MAT_FORGED);
  if (!isFar) {
    // Exterior dark-oak cross mullions at outer wall plane d = 0 (cleanly in front of recessed glass)
    stamp(u, vBase, 0, u, vBase + height - 1, 0, m.timberDark, MAT_TIMBER);
    const barV = vBase + Math.floor(height * 0.52);
    stamp(u - halfW, barV, 0, u + halfW, barV, 0, m.timberDark, MAT_TIMBER);
    // Warm hearth-sill glow sconce deep inside at d = -5 (zero glass contact)
    stamp(u - 1, vBase + 1, -5, u + 1, vBase + 3, -5, m.amberGlow, MAT_LAMP);
  }
  const gp = toWorld(u + 0.5, vBase + height * 0.5, -3.2);
  panes.push({
    gx: gp[0],
    gy: gp[1],
    gz: gp[2],
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint: 0xffd28a,
  });
}

// Stamp front (+z) or rear (-z) wide facades
function stampLongFacade(g, face, plane, m, panes, clothRaw, isFar) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const sign = face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => [u, v, plane + sign * d];
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  // Stepped granite plinth socle & drip-ledge
  stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthMid, MAT_STONE);
  stamp(PLAN_A + 2, 20, -1, PLAN_B - 2, 21, 4, m.quoin, MAT_ASHLAR);

  // 4 Stepped granite bastion piers dividing the facade into 3 rich structural bays
  for (const pu of [PLAN_A + 6, 66, 118, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 4, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 92, half: 4, stone: m.wallAccent, trim: m.quoin });
    if (!isFar) {
      for (const ry of [34, 48, 76]) {
        stamp(pu - 4, ry, 2, pu + 4, ry + 1, 5, m.ironDark, MAT_IRON);
      }
    }
  }

  // Continuous mid-belt corbelled granite cornice & upper eave cornice
  stamp(PLAN_A + 1, 57, 1, PLAN_B - 1, 59, 4, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A + 1, 60, 1, PLAN_B - 1, 60, 4, m.copper, MAT_FORGED);
  stamp(PLAN_A + 1, 91, 1, PLAN_B - 1, 94, 5, m.quoinLight, MAT_ASHLAR);
  stamp(PLAN_A + 1, 95, 1, PLAN_B - 1, 95, 5, m.verdigris, MAT_TILE);
  for (let u = PLAN_A + 12; u <= PLAN_B - 12; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.pilaster, MAT_ASHLAR);
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster, MAT_ASHLAR);
  }

  if (face === 'front') {
    // Grand Walkable Copper-Hooped Oak Cask Relief Arch Portal
    clearLocal(MID_X - 16, FLOOR_1_Y + 1, -6, MID_X + 16, 44, 6);
    for (let du = -15; du <= 15; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 16 * 16 - du * du)));
      clearLocal(MID_X + du, 44, -6, MID_X + du, 44 + topArc, 6);
    }
    archRing(stamp, {
      center: MID_X,
      spring: 44,
      radius: 16,
      thickness: 5,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.brass,
    });
    // Sculpted relief oak ale-barrel & copper hoops crowning the portal lintel
    stamp(MID_X - 12, 66, 1, MID_X + 12, 82, 3, m.plinthMid, MAT_STONE);
    stamp(MID_X - 9, 69, 2, MID_X + 9, 79, 5, m.oakBarrel, MAT_TIMBER);
    for (const hu of [MID_X - 6, MID_X - 2, MID_X + 2, MID_X + 6]) {
      stamp(hu, 69, 3, hu, 79, 6, m.copper, MAT_FORGED);
    }
    stamp(MID_X - 1, 73, 6, MID_X + 1, 75, 6, m.brassLight, MAT_BRASS);
    stamp(MID_X - 13, 83, 1, MID_X + 13, 85, 5, m.copper, MAT_FORGED);

    // Cantilevered Forged-Iron Bracket beside portal for kinetic `alehall_barley_signboard`
    stamp(118, 50, 1, 118, 52, 15, m.ironDark, MAT_IRON);
    stamp(118, 46, 1, 118, 50, 5, m.ironDark, MAT_IRON);
    stamp(118, 50, 13, 118, 52, 15, m.brass, MAT_BRASS);

    // Flanking portal lanterns on solid masonry piers
    if (!isFar) {
      stampWallLanternZ(g, 66, 36, plane, 1, m);
      stampWallLanternZ(g, 118, 36, plane, 1, m);
    }

    // Flanking 1F & 2F deep-recessed amber tavern windows
    for (const wu of [44, 140]) {
      stampTavernWindow(g, stamp, toWorld, false, wu, 27, 8, 22, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, false, wu, 66, 7, 18, m, panes, isFar);
    }

    // Hanging Ironvein Alehall Banners (`rod -> brass collars`, 0 floating cloth)
    for (const [bu, tint] of [
      [66, 0x9e301f],
      [118, 0xd68938],
    ]) {
      stampBannerBracketZ(g, bu, 86, plane, 1, m);
      clothRaw.push({
        gx: bu + 0.5,
        gy: 75.5,
        gz: plane + 5.6,
        rot: [0, 0, 0],
        size: [0.5, 1.375],
        tint,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  } else {
    // Rear (-z) facade: flanking 1F & 2F amber windows around the great projecting chimney breast
    for (const wu of [44, 140]) {
      stampTavernWindow(g, stamp, toWorld, false, wu, 27, 8, 22, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, false, wu, 66, 7, 18, m, panes, isFar);
    }
    for (const bu of [66, 118]) {
      stampBannerBracketZ(g, bu, 86, plane, -1, m);
      clothRaw.push({
        gx: bu + 0.5,
        gy: 75.5,
        gz: plane - 5.6,
        rot: [0, Math.PI, 0],
        size: [0.5, 1.375],
        tint: 0x9e301f,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }
}

// Stamp left (-x) & right (+x) flank facades
function stampFlankFacade(g, face, plane, m, panes, isFar) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const sign = face === 'left' ? -1 : 1;
  const toWorld = (u, v, d) => [plane + sign * d, v, u];
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  stamp(PLAN_C + 2, 14, -1, PLAN_D - 2, 19, 3, m.plinthMid, MAT_STONE);
  stamp(PLAN_C + 2, 20, -1, PLAN_D - 2, 21, 4, m.quoin, MAT_ASHLAR);
  stamp(PLAN_C + 1, 57, 1, PLAN_D - 1, 59, 4, m.quoin, MAT_ASHLAR);
  stamp(PLAN_C + 1, 60, 1, PLAN_D - 1, 60, 4, m.copper, MAT_FORGED);
  stamp(PLAN_C + 1, 91, 1, PLAN_D - 1, 94, 5, m.quoinLight, MAT_ASHLAR);
  stamp(PLAN_C + 1, 95, 1, PLAN_D - 1, 95, 5, m.verdigris, MAT_TILE);

  for (const pu of [PLAN_C + 6, MID_Z - 18, MID_Z + 18, PLAN_D - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 4, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 92, half: 4, stone: m.wallAccent, trim: m.quoin });
  }
  for (let u = PLAN_C + 10; u <= PLAN_D - 10; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.pilaster, MAT_ASHLAR);
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster, MAT_ASHLAR);
  }

  if (face === 'left') {
    clearLocal(MID_Z - 11, FLOOR_1_Y + 1, -6, MID_Z + 11, 40, 6);
    for (let du = -10; du <= 10; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 11 * 11 - du * du)));
      clearLocal(MID_Z + du, 40, -6, MID_Z + du, 40 + topArc, 6);
    }
    archRing(stamp, {
      center: MID_Z,
      spring: 40,
      radius: 11,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.copper,
    });
    for (const wu of [42, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 27, 6, 20, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, true, wu, 66, 6, 18, m, panes, isFar);
    }
    stampTavernWindow(g, stamp, toWorld, true, MID_Z, 66, 7, 18, m, panes, isFar);
  } else {
    for (const wu of [42, MID_Z, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 66, 6, 18, m, panes, isFar);
    }
    for (const wu of [42, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 27, 6, 20, m, panes, isFar);
    }
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // 1. SOLID GROUNDED GRANITE PLINTH & CEREMONIAL +Z STEPS
  fillRegion(g, 12, 0, 14, 172, GRADE, 136, m.plinthDark, MAT_STONE);
  fillRegion(g, 16, GRADE, 18, 168, FLOOR_1_Y, 132, m.plinthMid, MAT_STONE);
  fillRegion(g, PLAN_A + 6, FLOOR_1_Y, PLAN_C + 6, PLAN_B - 6, FLOOR_1_Y, PLAN_D - 6, m.flagstone, MAT_ASHLAR);
  for (let st = 0; st < 2; st += 1) {
    const sy = GRADE + st * 2;
    const out = 10 - st * 5;
    fillRegion(g, MID_X - 18, sy, PLAN_D, MID_X + 18, sy + 1, PLAN_D + out, m.quoin, MAT_ASHLAR);
  }
  // Low stone cheek walls with hammered copper caps flanking ceremonial steps
  for (const sx of [MID_X - 21, MID_X + 18]) {
    fillRegion(g, sx, GRADE, PLAN_D + 1, sx + 3, FLOOR_1_Y + 4, PLAN_D + 10, m.plinthMid, MAT_STONE);
    fillRegion(g, sx, FLOOR_1_Y + 5, PLAN_D + 1, sx + 3, FLOOR_1_Y + 6, PLAN_D + 10, m.copper, MAT_FORGED);
  }

  // 2. TWO-STORY HOLLOW WALKABLE ALEHALL SHELL (ORTHOGONAL XY / ZY ASHLAR)
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C + 6, PLAN_A + 5, PLATE, PLAN_D - 6, m.wallZY, MAT_ASHLAR);
  fillRegion(g, PLAN_B - 5, FLOOR_1_Y, PLAN_C + 6, PLAN_B, PLATE, PLAN_D - 6, m.wallZY, MAT_ASHLAR);

  // 2F Ringed Oak-Balustrade Mezzanine Gallery
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.oak, MAT_TIMBER);
  clearRegion(g, 52, FLOOR_2_Y - 2, 38, 132, FLOOR_2_Y + 1, 106);
  // Oak mezzanine railing handrail + vertical balustrade posts
  fillRegion(g, 50, FLOOR_2_Y + 6, 36, 134, FLOOR_2_Y + 7, 108, m.timberDark, MAT_TIMBER);
  clearRegion(g, 52, FLOOR_2_Y + 1, 38, 132, FLOOR_2_Y + 8, 106);
  for (let bx = 50; bx <= 134; bx += 8) {
    fillRegion(g, bx, FLOOR_2_Y + 1, 36, bx + 1, FLOOR_2_Y + 6, 37, m.timberDark, MAT_TIMBER);
    fillRegion(g, bx, FLOOR_2_Y + 1, 107, bx + 1, FLOOR_2_Y + 6, 108, m.timberDark, MAT_TIMBER);
  }
  for (let bz = 36; bz <= 108; bz += 8) {
    fillRegion(g, 50, FLOOR_2_Y + 1, bz, 51, FLOOR_2_Y + 6, bz + 1, m.timberDark, MAT_TIMBER);
    fillRegion(g, 133, FLOOR_2_Y + 1, bz, 134, FLOOR_2_Y + 6, bz + 1, m.timberDark, MAT_TIMBER);
  }

  // Interior 1F copper mash-tuns & oak taproom bar tucked in NW bay (wide clear central nave)
  if (!isFar) {
    fillRegion(g, 34, FLOOR_1_Y + 1, 46, 56, FLOOR_1_Y + 10, 49, m.oak, MAT_TIMBER);
    fillRegion(g, 34, FLOOR_1_Y + 11, 45, 57, FLOOR_1_Y + 12, 50, m.copper, MAT_FORGED);
    for (const tx of [38, 50]) {
      fillRegion(g, tx - 3, FLOOR_1_Y + 1, 31, tx + 3, FLOOR_1_Y + 16, 37, m.copper, MAT_FORGED);
      fillRegion(g, tx - 3, FLOOR_1_Y + 6, 31, tx + 3, FLOOR_1_Y + 7, 37, m.brass, MAT_BRASS);
      fillRegion(g, tx - 3, FLOOR_1_Y + 14, 31, tx + 3, FLOOR_1_Y + 15, 37, m.brassLight, MAT_BRASS);
    }
    // 2F West oak cask storage rack
    fillRegion(g, 30, FLOOR_2_Y + 1, 60, 38, FLOOR_2_Y + 10, 88, m.timberDark, MAT_TIMBER);
    stampAleBarrel(g, 34, FLOOR_2_Y + 2, 68, true, m);
    stampAleBarrel(g, 34, FLOOR_2_Y + 2, 82, true, m);
  }

  // Solid Interior Granite-and-Oak Staircase tucked along Rear-East bay (clear of East wall windows!)
  for (let st = 0; st < 20; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 10 + st * 3;
    fillRegion(g, PLAN_B - 20, FLOOR_1_Y + 1, sz, PLAN_B - 9, sy, sz + 2, m.plinthMid, MAT_ASHLAR);
    fillRegion(g, PLAN_B - 20, sy, sz, PLAN_B - 9, sy + 1, sz + 3, m.oakWarm, MAT_TIMBER);
  }
  clearRegion(g, PLAN_B - 20, FLOOR_2_Y - 2, PLAN_C + 42, PLAN_B - 9, FLOOR_2_Y + 2, PLAN_C + 74);

  // 3. FOUR-SIDED ARCHITECTURAL RELIEF, WINDOWS & BANNERS
  stampLongFacade(g, 'front', PLAN_D, m, panes, clothRaw, isFar);
  stampLongFacade(g, 'rear', PLAN_C, m, panes, clothRaw, isFar);
  stampFlankFacade(g, 'left', PLAN_A, m, panes, isFar);
  stampFlankFacade(g, 'right', PLAN_B, m, panes, isFar);

  // 4. LEFT-FLANK OAK CASK UNLOADING PORCH & BARREL ROLL-RAMP
  for (let rx = 0; rx < 16; rx += 1) {
    const ry = FLOOR_1_Y - Math.floor(rx / 4);
    fillRegion(g, PLAN_A - 1 - rx, GRADE, MID_Z - 12, PLAN_A - 1 - rx, ry, MID_Z + 12, m.quoin, MAT_ASHLAR);
  }
  // Porch timber corner posts extending >= 3 vox solidly into copper rain canopy (prevents floating prune!)
  for (const pz of [MID_Z - 14, MID_Z + 14]) {
    fillRegion(g, 6, GRADE, pz - 2, 10, 54, pz + 2, m.timberDark, MAT_TIMBER);
    fillRegion(g, 6, 14, pz - 3, 10, 20, pz + 3, m.plinthDark, MAT_STONE);
  }
  for (let step = 0; step < 16; step += 1) {
    const cy = 58 - Math.floor(step * 0.45);
    fillRegion(g, PLAN_A - 1 - step, cy, MID_Z - 16, PLAN_A - 1 - step, cy + 2, MID_Z + 16, m.copperRoof, MAT_TILE);
  }
  stampAleBarrel(g, 13, FLOOR_1_Y + 1, MID_Z - 22, false, m);
  stampAleBarrel(g, 13, FLOOR_1_Y + 1, MID_Z + 22, false, m);

  // 5. RIGHT-FLANK COPPER BREW-KETTLE VAT & CONDENSER ANNEX
  fillRegion(g, PLAN_B + 1, 0, MID_Z - 12, PLAN_B + 14, 24, MID_Z + 12, m.plinthDark, MAT_STONE);
  fillRegion(g, PLAN_B + 12, 16, MID_Z - 3, PLAN_B + 14, 20, MID_Z + 3, m.hearthGlow, MAT_LAMP);
  for (let dy = 0; dy <= 24; dy += 1) {
    const r = dy > 16 ? Math.max(3, 8 - (dy - 16)) : 8;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isBand = dy === 6 || dy === 14;
          const x = PLAN_B + 8 + dx;
          const y = 24 + dy;
          const z = MID_Z + dz;
          g.set(x, y, z, isBand ? m.brass(x, y, z) : m.copper(x, y, z), isBand ? MAT_BRASS : MAT_FORGED);
        }
      }
    }
  }
  // Vertical steam condenser riser pipe braced back to East wall with cast-iron tie-straps
  fillRegion(g, PLAN_B + 6, 48, MID_Z - 2, PLAN_B + 10, 96, MID_Z + 2, m.copper, MAT_FORGED);
  fillRegion(g, PLAN_B + 5, 96, MID_Z - 3, PLAN_B + 11, 99, MID_Z + 3, m.brassLight, MAT_BRASS);
  for (const by of [62, 82]) {
    fillRegion(g, PLAN_B, by, MID_Z - 2, PLAN_B + 6, by + 2, MID_Z + 2, m.ironDark, MAT_IRON);
  }

  // 6. HEAVY RIBBED GRANITE & HAMMERED-COPPER BARREL-VAULTED ROOF
  const vaultR = Math.floor((PLAN_D - PLAN_C) * 0.5) + 4;
  for (let dy = 0; dy <= 42; dy += 1) {
    const t = dy / 42;
    const halfZ = Math.max(4, Math.round(vaultR * Math.cos(t * Math.PI * 0.48)));
    const y = PLATE + 1 + dy;
    const z0 = MID_Z - halfZ;
    const z1 = MID_Z + halfZ;
    const isVerdiRidge = dy >= 39;
    for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
      const isRib = (x - PLAN_A) % 24 <= 3 || x <= PLAN_A + 1 || x >= PLAN_B - 1;
      const col = isVerdiRidge ? m.verdigris : isRib ? m.quoin : dy % 4 === 0 ? m.copperAlt : m.copperRoof;
      const mat = isVerdiRidge ? MAT_TILE : isRib ? MAT_ASHLAR : MAT_TILE;
      const thick = isRib ? 5 : 3;
      fillRegion(g, x, y, z0, x, y, z0 + thick, col, mat);
      fillRegion(g, x, y, z1 - thick, x, y, z1, col, mat);
      if (x === PLAN_A || x === PLAN_A + 1 || x === PLAN_B - 1 || x === PLAN_B) {
        fillRegion(g, x, y, z0 + thick, x, y, z1 - thick, m.wallZY, MAT_ASHLAR);
      }
    }
  }
  // Carved timber attic louvre vents on West and East barrel-vault gable tympanums
  for (const [gx, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    fillRegion(g, gx + dir, 108, MID_Z - 9, gx + dir * 2, 124, MID_Z + 9, m.quoin, MAT_ASHLAR);
    fillRegion(g, gx + dir, 110, MID_Z - 7, gx + dir, 122, MID_Z + 7, m.timberDark, MAT_TIMBER);
    for (let ly = 112; ly <= 120; ly += 3) {
      fillRegion(g, gx + dir * 2, ly, MID_Z - 6, gx + dir * 2, ly, MID_Z + 6, m.copper, MAT_FORGED);
    }
  }
  // Verdigris copper ridge cap cresting & gilded brass finials
  fillRegion(g, PLAN_A - 4, 137, MID_Z - 4, PLAN_B + 4, 140, MID_Z + 4, m.verdigris, MAT_TILE);
  for (let fx = PLAN_A; fx <= PLAN_B; fx += 16) {
    fillRegion(g, fx - 1, 141, MID_Z - 1, fx + 1, 144, MID_Z + 1, m.brassLight, MAT_BRASS);
  }

  // 7. PROJECTING NORTH STONE HEARTH & GENUINE CONTINUOUS HOLLOW SMOKE FLUE
  fillRegion(g, MID_X - 14, 0, 10, MID_X + 14, 62, PLAN_C + 4, m.quoin, MAT_ASHLAR);
  fillRegion(g, MID_X - 10, 63, 12, MID_X + 10, 152, PLAN_C + 4, m.wallAccent, MAT_ASHLAR);
  fillRegion(g, MID_X - 12, 152, 10, MID_X + 12, 155, PLAN_C + 6, m.quoinLight, MAT_ASHLAR);
  for (const cy of [82, 106, 130, 148]) {
    fillRegion(g, MID_X - 11, cy, 11, MID_X + 11, cy + 1, PLAN_C + 5, m.ironDark, MAT_IRON);
  }
  clearRegion(g, MID_X - 8, FLOOR_1_Y + 1, 16, MID_X + 8, 36, PLAN_C + 6);
  fillRegion(g, MID_X - 6, FLOOR_1_Y + 1, 17, MID_X + 6, FLOOR_1_Y + 4, 22, m.hearthGlow, MAT_LAMP);
  clearRegion(g, MID_X - 4, 24, 15, MID_X + 4, 156, 21);

  // Re-enforce front portal walkthrough clearance
  clearRegion(g, MID_X - 16, FLOOR_1_Y + 1, PLAN_D - 6, MID_X + 16, 44, PLAN_D + 6);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // 8. POST-CARVE EXACT OCCUPIED BOUNDS & KINETIC/OVERLAY ALIGNMENT
  const occ = computeOccupiedBoundsGrid(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd28a,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: r4(idx * 0.85),
      })
    )
  );

  const hatchWorldPos = Object.freeze([lx(PLAN_A), ly(FLOOR_1_Y + 1), lz(MID_Z + 11)]);
  const signWorldPos = Object.freeze([lx(118.5), ly(50), lz(PLAN_D + 10)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: CASK_HATCH_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: hatchWorldPos,
      angleRad: 1.48,
      speed: 1.4,
    }),
    Object.freeze({
      node: BARLEY_SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.14,
      speed: 1.1,
    }),
  ]);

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

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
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

  const kineticChildren = buildAlehallKineticSubmeshes(m, hatchWorldPos, signWorldPos, finishOpts);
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

// Reconciled socket union (p4s2 primary + legacy la10 sockets)
const PRIMARY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'cask_hatch_socket',
    kind: 'station',
    part: CASK_HATCH_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.125, y: FLOOR1_M, z: 0 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.375, y: FLOOR1_M + 0.75, z: 0 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: FLOOR1_M, z: 0 }), yaw: -1.5708 }),
  }),
  Object.freeze({
    id: 'taproom_bar_socket',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: FLOOR1_M, z: -1.125 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: FLOOR1_M + 0.625, z: -1.625 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: FLOOR1_M, z: -1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'north_hearth_socket',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: -2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M + 0.5, z: -3.0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: -2.125 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'mezzanine_cask_storage_socket',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: FLOOR2_M, z: 0 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5, y: FLOOR2_M + 0.5, z: 0 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: FLOOR2_M, z: 0 }), yaw: 1.5708 }),
  }),
]);

const LEGACY_LA10_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0688 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1353, y: 0, z: 0.1172 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1353, y: 0, z: -0.6328 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1353, y: 0, z: 0.1172 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: 1.1297 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: 0.3797 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: 1.1297 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.0594 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.7594 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.0594 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_P4S2_SOCKETS, ...LEGACY_LA10_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'mountain_alehall_tavern',
  storageProfile: Object.freeze({
    kind: 'ale_cask_rack',
    slots: 32,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'cask_hatch_station', kind: 'station', domain: 'trade', node: CASK_HATCH_NODE, socket: 'cask_hatch_socket', at: Object.freeze([-4.375, FLOOR1_M + 0.75, 0]) }),
    Object.freeze({ id: 'copper_brewery_taproom_station', kind: 'station', domain: 'cooking', socket: 'taproom_bar_socket', at: Object.freeze([-2.875, FLOOR1_M + 0.625, -1.625]) }),
    Object.freeze({ id: 'north_hearth_fire_light', kind: 'light', socket: 'north_hearth_socket', at: Object.freeze([0, FLOOR1_M + 0.5, -3.0]) }),
    Object.freeze({ id: 'mezzanine_ale_cask_storage', kind: 'storage', slots: 20, accepts: Object.freeze(['ale', 'barley', 'meat', 'bread']), socket: 'mezzanine_cask_storage_socket', at: Object.freeze([-3.5, FLOOR2_M + 0.5, 0]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.0688]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'cooking', socket: 'sock_primary_work_station', at: Object.freeze([-1.1353, 0, -0.6328]) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.1353, 0, 0.3797]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1353, 0, -0.7594]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CASK_HATCH_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-4.375, 0.3125, 0.6875]),
    angleRad: 1.48,
    speed: 1.4,
  }),
  Object.freeze({
    node: BARLEY_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.625, 2.25, 4.0625]),
    amplitude: 0.14,
    speed: 1.1,
  }),
]);

const _S2W6_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,10.55,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1766,"z":0,"hx":1.9322,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.8478,"z":0,"hx":2.2609,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
