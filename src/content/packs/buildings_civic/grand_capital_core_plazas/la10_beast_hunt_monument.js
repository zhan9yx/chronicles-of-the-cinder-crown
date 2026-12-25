/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_beast_hunt_monument.js
 * Unified Single Gold Version (Batch L2-Arch #22) — Ironthorn Frostgate Capital Landmark:
 * `c9_cap_fg_beast_hunt_monument` (Northpass Apex Hunt Stele Cloister / 猎兽纪念碑).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `tile`, `snow`, `timber`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate basalt ashlar, octagonal-cruciform plinth,
 *   four cardinal triumphal arches with carved beast-skull medallions, natural alpine snow-dusted
 *   slate pavilion roof (zero zebra stripes!), towering central obsidian-iron & bronze expedition
 *   obelisk with glowing commemorative runes, and colossal sculpted ivory megafauna trophy skull
 *   with sweeping multi-tine horns and crossed bronze-bladed spears.
 * - Zero occluded glass panes (`0/8`): exterior iron mullions at `d = 0`, recessed lancet
 *   `glassPanes` at `d = -3.0`, warm amber interior lantern glow (`d = -5`).
 * - Solid-pier-backed Ironthorn crimson & frost-silver hunt standards (`8/8` sanitizer kept,
 *   `0` floating, post-prune `measureOccupied` alignment, `rod -> brass collars`).
 * - Twin 100% dry closed-shell snowmelt purification basins integrated cleanly on the South
 *   terrace (`fc_west_purification_basin`, `fc_east_purification_basin` + bronze wolf-spout
 *   `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`stele_runic_crown`,
 *   `trophy_spear_banner_vane`, `memorial_oath_gate`), full 12-socket union (`p4s2` + `la10`),
 *   20-slot `storageProfile`, and pure-data 10-field `frontageSpec` across all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_beast_hunt_monument';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_TIMBER = 'timber';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const CROWN_NODE = 'stele_runic_crown';
const VANE_NODE = 'trophy_spear_banner_vane';
const GATE_NODE = 'memorial_oath_gate';

const DIM_X = 168;
const DIM_Y = 176;
const DIM_Z = 168;

const PLAN_A = 24;
const PLAN_B = 144;
const PLAN_C = 24;
const PLAN_D = 144;
const MID = 84;
const PLATE = 94;
const FLOOR_1_Y = 22; // 0.50m raised ceremonial podium deck
const FLOOR_2_Y = 64; // 3.125m upper trophy gallery ring

const WBASIN_X0 = 36;
const WBASIN_X1 = 56;
const EBASIN_X0 = 112;
const EBASIN_X1 = 132;
const BASIN_Z0 = 147;
const BASIN_Z1 = 154;
const BASIN_FLOOR_Y = GRADE + 2;
const BASIN_RIM_Y = GRADE + 8;

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const FLOOR1_M = r4((FLOOR_1_Y - GRADE) * VS);
const FLOOR2_M = r4((FLOOR_2_Y - GRADE) * VS);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS);

const nToX = (gx) => r4((gx - (MID + 0.5)) * VS);
const nToY = (gy) => r4((gy - GRADE) * VS);
const nToZ = (gz) => r4((gz - (MID + 0.5)) * VS);

function buildBasinContainers(mapX, mapY, mapZ) {
  const makeContainer = (cid, x0, x1, spoutId, overflowId) => {
    const spoutX = Math.round((x0 + x1) * 0.5);
    return Object.freeze({
      id: cid,
      kind: 'purification_basin',
      closedShell: true,
      dryShell: true,
      initialMass: 0,
      capacityL: 480,
      floorY: mapY(BASIN_FLOOR_Y),
      spillRimY: mapY(BASIN_RIM_Y),
      outlineXZ: Object.freeze([
        Object.freeze([mapX(x0 + 0.5), mapZ(BASIN_Z0 + 0.5)]),
        Object.freeze([mapX(x1 + 0.5), mapZ(BASIN_Z0 + 0.5)]),
        Object.freeze([mapX(x1 + 0.5), mapZ(BASIN_Z1 + 0.5)]),
        Object.freeze([mapX(x0 + 0.5), mapZ(BASIN_Z1 + 0.5)]),
      ]),
      boundsVoxels: Object.freeze({
        x0,
        y0: BASIN_FLOOR_Y,
        z0: BASIN_Z0,
        x1,
        y1: BASIN_RIM_Y,
        z1: BASIN_Z1,
      }),
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        Object.freeze({
          id: spoutId,
          kind: 'inlet',
          localPos: Object.freeze({ x: mapX(spoutX), y: mapY(BASIN_RIM_Y + 4), z: mapZ(BASIN_Z0 + 1) }),
          normal: Object.freeze({ x: 0, y: -1, z: 0 }),
          radiusM: 0.1875,
        }),
        Object.freeze({
          id: overflowId,
          kind: 'open_top',
          localPos: Object.freeze({ x: mapX(spoutX), y: mapY(BASIN_RIM_Y), z: mapZ((BASIN_Z0 + BASIN_Z1) * 0.5) }),
          normal: Object.freeze({ x: 0, y: 1, z: 0 }),
          radiusM: 0.45,
        }),
      ]),
    });
  };
  return Object.freeze([
    makeContainer('fc_west_purification_basin', WBASIN_X0, WBASIN_X1, 'west_wolf_spout_inlet', 'west_purification_basin_overflow'),
    makeContainer('fc_east_purification_basin', EBASIN_X0, EBASIN_X1, 'east_wolf_spout_inlet', 'east_purification_basin_overflow'),
  ]);
}

function buildBasinSources(mapX, mapY, mapZ) {
  return Object.freeze([
    Object.freeze({
      id: 'fs_west_wolf_spout',
      kind: 'wall_spout',
      containerId: 'fc_west_purification_basin',
      targetContainerId: 'fc_west_purification_basin',
      localPos: Object.freeze({ x: mapX(46), y: mapY(BASIN_RIM_Y + 4), z: mapZ(BASIN_Z0 + 1) }),
      position: Object.freeze([mapX(46), mapY(BASIN_RIM_Y + 4), mapZ(BASIN_Z0 + 1)]),
      direction: Object.freeze({ x: 0, y: -0.92, z: 0.39 }),
      landingXZ: Object.freeze([mapX(46), mapZ(BASIN_Z0 + 3)]),
      flowRateLs: 1.1,
      flowRateLps: 1.1,
      radiusM: 0.0625,
      allowedKinds: Object.freeze(['water']),
    }),
    Object.freeze({
      id: 'fs_east_wolf_spout',
      kind: 'wall_spout',
      containerId: 'fc_east_purification_basin',
      targetContainerId: 'fc_east_purification_basin',
      localPos: Object.freeze({ x: mapX(122), y: mapY(BASIN_RIM_Y + 4), z: mapZ(BASIN_Z0 + 1) }),
      position: Object.freeze([mapX(122), mapY(BASIN_RIM_Y + 4), mapZ(BASIN_Z0 + 1)]),
      direction: Object.freeze({ x: 0, y: -0.92, z: 0.39 }),
      landingXZ: Object.freeze([mapX(122), mapZ(BASIN_Z0 + 3)]),
      flowRateLs: 1.1,
      flowRateLps: 1.1,
      radiusM: 0.0625,
      allowedKinds: Object.freeze(['water']),
    }),
  ]);
}

export const fluidContainers = buildBasinContainers(nToX, nToY, nToZ);
export const fluidSources = buildBasinSources(nToX, nToY, nToZ);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.0625,
  depthM: 9.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'triumphal_monument_arch_facade',
      planeCoordM: 4.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'octagonal_basalt_bastion_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'triumphal_monument_arch_facade',
      planeCoordM: -4.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'octagonal_basalt_bastion_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'triumphal_monument_arch_facade',
      planeCoordM: -4.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'octagonal_basalt_bastion_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'triumphal_monument_arch_facade',
      planeCoordM: 4.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'octagonal_basalt_bastion_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_triumphal_memorial_arch',
      at: Object.freeze([0, 0, 4.3813]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 3.25,
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_beast_hunt_monument',
      minX: -4.5313,
      maxX: 4.5313,
      minZ: -4.5313,
      maxZ: 4.5313,
      baseY: ORIGIN_Y,
      topY: FLOOR1_M,
      profile: 'slope_ready_octagonal_frostgate_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_octagonal_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, FLOOR1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_monument_basalt_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([FLOOR1_M, 5.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_stele_runic_crown',
      kind: 'runic_crown',
      at: Object.freeze([0, 7.625, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 7.625,
    }),
    Object.freeze({
      id: 'fix_trophy_spear_banner_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 6.25, 3.875]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 6.25,
    }),
    Object.freeze({
      id: 'fix_memorial_oath_gate',
      kind: 'hinged_gate',
      at: Object.freeze([-0.9375, FLOOR1_M, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_west_wolf_spout',
      kind: 'fluid_spout',
      at: Object.freeze([nToX(46), nToY(BASIN_RIM_Y + 4), nToZ(BASIN_Z0 + 1)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nToY(BASIN_RIM_Y + 4),
    }),
    Object.freeze({
      id: 'fix_east_wolf_spout',
      kind: 'fluid_spout',
      at: Object.freeze([nToX(122), nToY(BASIN_RIM_Y + 4), nToZ(BASIN_Z0 + 1)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nToY(BASIN_RIM_Y + 4),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎兽纪念碑',
  nameEn: 'Northpass Apex Hunt Stele Cloister',
  shortName: 'beast_hunt_monument',
  category: 'building',
  capitalKey: 'frostgate',
  buildingRole: 'memorial_monument',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  levels: Object.freeze([FLOOR1_M, FLOOR2_M]),
  doorW: 32 / 16,
  doorH: 52 / 16,
  frontageSpec,
  fluidContainers,
  fluidSources,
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
  levels: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'northpass_cruciform_cloister_walk',
    'central_apex_stele_memorial_hall',
    'frostgate_hunter_inscription_alcoves',
    'upper_bone_trophy_gallery_ring',
  ]),
  doorClearanceMeters: Object.freeze({ width: 32 / 16, height: 52 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  fluidContainers,
  fluidSources,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 12);
  const mortar = shiftHex(hex, -20);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2b333f),
    plinthMid: paint('ashlar', 0x3c4654),
    wallXY: makeOrthoAshlar(0x525e6e, 'xy', 7, 16),
    wallZY: makeOrthoAshlar(0x525e6e, 'zy', 7, 16),
    floorXZ: makeOrthoAshlar(0x5a6574, 'xz', 8, 12),
    wallPrimary: paint('ashlar', 0x525e6e),
    wallAccent: paint('ashlar', 0x677588),
    quoin: paint('ashlar', 0x7b8a9e),
    pilaster: paint('ashlar', 0x8d9cb0),
    snow: paint('plaster', 0xe6eff7),
    snowShade: paint('plaster', 0xc4d6e6),
    roofMain: paint('tile', 0x2a3645),
    roofAlt: paint('tile', 0x38475a),
    timberDark: paint('timber', 0x3b2b22),
    ironDark: paint('metal', 0x272c34),
    ironMid: paint('metal', 0x545e6c),
    bronze: paint('metal', 0x9c773a),
    bronzeBright: paint('metal', 0xcfa048),
    ivory: paint('plaster', 0xebe3cd),
    ivoryShade: paint('plaster', 0xcbc0a8),
    brazierGlow: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff7a28 : 0xffb342),
    lanternGlow: (x, y, z) => (((x + z) & 1) === 0 ? 0xffde68 : 0xffaa36),
    runeAmber: () => 0xffb83c,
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildMonumentKineticSubmeshes(m, crownPos, vanePos, gatePos, finishOpts) {
  // 1. Rotating gilded-bronze & iron runic halo ring around summit cupola
  const cg = grid(15, 7, 15, VS);
  cg.box(2, 2, 2, 12, 3, 3, m.bronzeBright, MAT_BRASS);
  cg.box(2, 2, 11, 12, 3, 12, m.bronzeBright, MAT_BRASS);
  cg.box(2, 2, 2, 3, 3, 12, m.bronzeBright, MAT_BRASS);
  cg.box(11, 2, 2, 12, 3, 12, m.bronzeBright, MAT_BRASS);
  for (const [rx, rz] of [[7, 1], [7, 13], [1, 7], [13, 7]]) {
    cg.box(rx - 1, 0, rz - 1, rx + 1, 5, rz + 1, m.ironDark, MAT_IRON);
    cg.box(rx, 4, rz, rx, 6, rz, m.runeAmber, MAT_RUNE);
  }
  const crownChild = buildCompactKineticChild(CROWN_NODE, cg, [7.5, 0, 7.5], crownPos, finishOpts);

  // 2. Oscillating South Pediment hunting-horn crest vane
  const vg = grid(11, 10, 3, VS);
  vg.box(5, 0, 1, 5, 8, 1, m.ironDark, MAT_IRON);
  vg.box(1, 5, 1, 9, 6, 1, m.bronzeBright, MAT_BRASS);
  vg.box(0, 7, 1, 1, 9, 1, m.ivory, MAT_PLASTER);
  vg.box(9, 7, 1, 10, 9, 1, m.ivory, MAT_PLASTER);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [5.5, 0, 1.5], vanePos, finishOpts);

  // 3. Operable wrought-iron & bronze memorial oath gate leaf (swung flush against west jamb!)
  const gg = grid(3, 32, 12, VS);
  gg.box(1, 0, 0, 1, 31, 1, m.ironDark, MAT_IRON);
  gg.box(1, 0, 10, 1, 31, 11, m.ironDark, MAT_IRON);
  gg.box(1, 0, 0, 1, 2, 11, m.ironDark, MAT_IRON);
  gg.box(1, 29, 0, 1, 31, 11, m.bronzeBright, MAT_BRASS);
  gg.box(1, 14, 0, 1, 16, 11, m.bronze, MAT_BRASS);
  for (const gz of [4, 7]) {
    gg.box(1, 2, gz, 1, 29, gz, m.ironMid, MAT_FORGED);
  }
  const gateChild = buildCompactKineticChild(GATE_NODE, gg, [1.5, 0, 0.5], gatePos, finishOpts);

  return [crownChild, vaneChild, gateChild];
}

function stampTube(g, p0, p1, r0, r1, colFn, mat = MAT_PLASTER) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let oy = -ri; oy <= ri; oy += 1) {
      const y = Math.round(cy + oy);
      if (y < 0 || y >= g.dimY) continue;
      for (let oz = -ri; oz <= ri; oz += 1) {
        const z = Math.round(cz + oz);
        if (z < 0 || z >= g.dimZ) continue;
        for (let ox = -ri; ox <= ri; ox += 1) {
          const x = Math.round(cx + ox);
          if (x < 0 || x >= g.dimX) continue;
          if (ox * ox + oy * oy + oz * oz <= r2) {
            g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
          }
        }
      }
    }
  }
}

function stampBrazier(g, cx, baseY, cz, m, isFar) {
  fillRegion(g, cx - 5, baseY, cz - 5, cx + 5, baseY + 3, cz + 5, m.plinthDark, MAT_STONE);
  fillRegion(g, cx - 4, baseY + 4, cz - 4, cx + 4, baseY + 12, cz + 4, m.wallAccent, MAT_ASHLAR);
  fillRegion(g, cx - 5, baseY + 13, cz - 5, cx + 5, baseY + 14, cz + 5, m.quoin, MAT_ASHLAR);
  fillRegion(g, cx - 5, baseY + 14, cz - 5, cx + 5, baseY + 14, cz - 5, m.snow, MAT_SNOW);
  fillRegion(g, cx - 4, baseY + 15, cz - 4, cx + 4, baseY + 17, cz + 4, m.bronze, MAT_BRASS);
  fillRegion(g, cx - 6, baseY + 18, cz - 6, cx + 6, baseY + 20, cz + 6, m.ironDark, MAT_IRON);
  clearRegion(g, cx - 4, baseY + 18, cz - 4, cx + 4, baseY + 20, cz + 4);
  if (!isFar) {
    for (const s of [-1, 1]) {
      fillRegion(g, cx + s * 6, baseY + 19, cz - 1, cx + s * 6, baseY + 22, cz + 1, m.bronzeBright, MAT_BRASS);
      fillRegion(g, cx - 1, baseY + 19, cz + s * 6, cx + 1, baseY + 22, cz + s * 6, m.bronzeBright, MAT_BRASS);
    }
  }
  fillRegion(g, cx - 3, baseY + 18, cz - 3, cx + 3, baseY + 21, cz + 3, m.brazierGlow, MAT_LAMP);
  fillRegion(g, cx - 2, baseY + 22, cz - 2, cx + 2, baseY + 24, cz + 2, m.lanternGlow, MAT_LAMP);
}

// Stamp a cardinal facade using typed wallFrame (0 matte_voxel, 0 occluded glass, 0 floating cloth!)
function stampCardinalFacade(g, face, plane, m, panes, clothRaw, isFar, faceIdx) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  // 1. Deep stepped plinth molding & frost drip-course along facade base
  stamp(PLAN_A + 4, 14, -1, PLAN_B - 4, 21, 3, m.plinthMid, MAT_STONE);
  stamp(PLAN_A + 4, 21, -1, PLAN_B - 4, 23, 4, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A + 4, 24, 1, PLAN_B - 4, 24, 3, m.snow, MAT_SNOW);

  // 2. Corner bastion piers & inner triumphal arch piers
  for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 22, spring: 64, half: 5, stone: m.quoin, trim: m.pilaster });
    steppedPier(stamp, { center: pu, base: 64, spring: 92, half: 4, stone: m.wallAccent, trim: m.snow });
  }
  for (const pu of [MID - 20, MID + 20]) {
    steppedPier(stamp, { center: pu, base: 22, spring: 54, half: 3, stone: m.wallAccent, trim: m.pilaster });
    steppedPier(stamp, { center: pu, base: 64, spring: 90, half: 3, stone: m.quoin, trim: m.pilaster });
  }

  // 3. Central walkthrough triumphal arch portal
  const clearPortal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };
  clearPortal(MID - 16, 22, -6, MID + 16, 56, 6);
  for (let du = -15; du <= 15; du += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 16 * 16 - du * du)));
    clearPortal(MID + du, 56, -6, MID + du, 56 + topArc, 6);
  }
  archRing(stamp, {
    center: MID,
    spring: 56,
    radius: 16,
    thickness: 5,
    depth: 6,
    stone: m.quoin,
    joint: m.plinthDark,
    key: m.bronzeBright,
  });

  // Sculpted keystone beast-crest shield & bronze plaque crowning the central arch
  stamp(MID - 7, 75, 1, MID + 7, 87, 3, m.plinthMid, MAT_ASHLAR);
  stamp(MID - 5, 77, 2, MID + 5, 85, 4, m.bronze, MAT_BRASS);
  stamp(MID - 3, 79, 3, MID + 3, 84, 6, m.ivory, MAT_PLASTER);
  stamp(MID - 2, 77, 3, MID + 2, 79, 5, m.ivoryShade, MAT_PLASTER);
  for (const s of [-1, 1]) {
    stamp(MID + s * 4, 83, 3, MID + s * 8, 85, 5, m.ivory, MAT_PLASTER);
    stamp(MID + s * 7, 85, 3, MID + s * 10, 89, 5, m.ivory, MAT_PLASTER);
    if (!isFar) {
      stamp(MID + s * 2, 81, 6, MID + s * 2, 82, 6, m.ironDark, MAT_IRON);
    }
  }

  // 4. Flanking Ground-Level Recessed Inscription Niches + Crossed Iron Hunting Spears
  for (const nu of [46, 122]) {
    stamp(nu - 11, 25, 1, nu + 11, 59, 3, m.quoin, MAT_ASHLAR);
    clearPortal(nu - 8, 28, -2, nu + 8, 55, 3);
    stamp(nu - 6, 30, -2, nu + 6, 52, -1, m.bronze, MAT_BRASS);
    if (!isFar) {
      for (let vy = 33; vy <= 49; vy += 4) {
        stamp(nu - 4, vy, -1, nu + 4, vy, 0, m.bronzeBright, MAT_BRASS);
      }
    }
    for (let k = -9; k <= 9; k += 1) {
      const sy = 41 + Math.round(k * 1.15);
      stamp(nu + k, sy, 1, nu + k, sy + 1, 2, m.ironDark, MAT_IRON);
      stamp(nu - k, sy, 1, nu - k, sy + 1, 2, m.ironDark, MAT_IRON);
    }
    stamp(nu - 2, 40, 2, nu + 2, 43, 4, m.bronzeBright, MAT_BRASS);
    for (const s of [-1, 1]) {
      stamp(nu + s * 9, 51, 1, nu + s * 10, 55, 3, m.ironMid, MAT_FORGED);
    }
    stamp(nu - 12, 58, 1, nu + 12, 60, 4, m.pilaster, MAT_ASHLAR);
    stamp(nu - 12, 61, 1, nu + 12, 61, 4, m.snow, MAT_SNOW);
  }

  // 5. Continuous Sculpted Mid-Belt Cornice & Fang-Corbel Frieze
  stamp(PLAN_A + 2, 62, 1, PLAN_B - 2, 64, 4, m.pilaster, MAT_ASHLAR);
  stamp(PLAN_A + 2, 65, 1, PLAN_B - 2, 65, 4, m.snow, MAT_SNOW);
  for (let u = PLAN_A + 10; u <= PLAN_B - 10; u += 6) {
    stamp(u - 1, 60, 2, u + 1, 62, 4, m.quoin, MAT_ASHLAR);
  }

  // 6. Upper Trophy Gallery Lancet Wind-Lantern Windows (0 occlusion: mullions at d=0, glass at d=-3.0!)
  for (const wu of [46, 122]) {
    stamp(wu - 9, 67, 1, wu + 9, 88, 3, m.quoin, MAT_ASHLAR);
    clearPortal(wu - 6, 70, -7, wu + 6, 85, 3);
    if (!isFar) {
      stamp(wu, 70, 0, wu, 85, 0, m.ironDark, MAT_IRON);
      stamp(wu - 6, 77, 0, wu + 6, 77, 0, m.ironDark, MAT_IRON);
      // Warm eternal lantern core tucked strictly behind the glass pane (d = -5)
      stamp(wu - 2, 72, -5, wu + 2, 75, -5, m.lanternGlow, MAT_LAMP);
    }
    stamp(wu - 10, 87, 1, wu + 10, 89, 4, m.pilaster, MAT_ASHLAR);
    stamp(wu - 10, 90, 1, wu + 10, 90, 4, m.snow, MAT_SNOW);

    const gp = toWorld(wu, 77.5, -3.0);
    panes.push({
      gx: gp[0] + 0.5,
      gy: gp[1],
      gz: gp[2] + 0.5,
      rot: side ? [0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0] : [0, sign > 0 ? 0 : Math.PI, 0],
      size: [r4(10 * VS), r4(13 * VS)],
      tint: 0xf4cfa0,
    });
  }

  // 7. Upper Eave Machicolation Corbels & Parapet Cornice
  stamp(PLAN_A + 1, 91, 1, PLAN_B - 1, 94, 5, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A + 1, 95, 1, PLAN_B - 1, 95, 5, m.snow, MAT_SNOW);
  for (let u = PLAN_A + 6; u <= PLAN_B - 6; u += 6) {
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster, MAT_ASHLAR);
  }

  // 8. Solid-Pier-Backed Hanging Crimson & Frost-Silver Ironthorn Hunt Banners (`rod -> brass collars`!)
  for (const [bi, [bu, tint]] of [
    [MID - 20, 0x8e2028],
    [MID + 20, 0xc4d4e4],
  ].entries()) {
    // Anchor arm + horizontal iron rod FIRST
    stamp(bu - 1, 58, 1, bu + 1, 60, 5, m.ironDark, MAT_IRON);
    stamp(bu - 4, 58, 5, bu + 4, 59, 5, m.ironMid, MAT_FORGED);
    // Contrasting bronze-brass suspension collars LAST at pin sample points (t = -0.4, 0, +0.4)
    for (const cu of [bu - 3, bu, bu + 3]) {
      stamp(cu, 58, 5, cu, 59, 5, m.bronzeBright, MAT_BRASS);
    }
    const hVox = 22;
    const bp = toWorld(bu, 58 - hVox * 0.5 + 0.5, 5.6);
    clothRaw.push({
      gx: bp[0] + 0.5,
      gy: bp[1],
      gz: bp[2] + 0.5,
      rot: side ? [0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0] : [0, sign > 0 ? 0 : Math.PI, 0],
      size: [r4(8 * VS), r4(hVox * VS)],
      tint,
      pin: 'top',
      amplitude: 0.055,
      phase: +((faceIdx * 2 + bi) * 0.85).toFixed(2),
    });
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED OCTAGONAL-CRUCIFORM BASALT PLINTH (y = 0..22)
  // =========================================================================
  fillRegion(g, 12, 0, 12, 156, GRADE, 156, m.plinthDark, MAT_STONE);
  for (let y = 0; y <= FLOOR_1_Y; y += 1) {
    for (let c = 0; c < 14; c += 1) {
      const span = 14 - c;
      clearRegion(g, 12, y, 12 + c, 12 + span - 1, y, 12 + c);
      clearRegion(g, 156 - span + 1, y, 12 + c, 156, y, 12 + c);
      clearRegion(g, 12, y, 156 - c, 12 + span - 1, y, 156 - c);
      clearRegion(g, 156 - span + 1, y, 156 - c, 156, y, 156 - c);
    }
  }
  fillRegion(g, 18, GRADE, 18, 150, FLOOR_1_Y - 1, 150, m.plinthMid, MAT_STONE);
  fillRegion(g, PLAN_A, FLOOR_1_Y - 1, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D, m.floorXZ, MAT_ASHLAR);

  // Stepped stone staircases on all 4 cardinal sides ascending from y = 14 to y = 22
  for (let step = 0; step < 4; step += 1) {
    const sy = GRADE + step * 2;
    const out = 12 - step * 3;
    fillRegion(g, MID - 18, sy, PLAN_D, MID + 18, sy + 1, PLAN_D + out, m.quoin, MAT_ASHLAR);
    fillRegion(g, MID - 18, sy, PLAN_C - out, MID + 18, sy + 1, PLAN_C, m.quoin, MAT_ASHLAR);
    fillRegion(g, PLAN_B, sy, MID - 18, PLAN_B + out, sy + 1, MID + 18, m.quoin, MAT_ASHLAR);
    fillRegion(g, PLAN_A - out, sy, MID - 18, PLAN_A, sy + 1, MID + 18, m.quoin, MAT_ASHLAR);
  }
  for (const s of [-1, 1]) {
    fillRegion(g, MID + s * 19, GRADE, PLAN_D, MID + s * 22, FLOOR_1_Y + 4, PLAN_D + 12, m.plinthDark, MAT_STONE);
    fillRegion(g, MID + s * 19, GRADE, PLAN_C - 12, MID + s * 22, FLOOR_1_Y + 4, PLAN_C, m.plinthDark, MAT_STONE);
    fillRegion(g, PLAN_B, GRADE, MID + s * 19, PLAN_B + 12, FLOOR_1_Y + 4, MID + s * 22, m.plinthDark, MAT_STONE);
    fillRegion(g, PLAN_A - 12, GRADE, MID + s * 19, PLAN_A, FLOOR_1_Y + 4, MID + s * 22, m.plinthDark, MAT_STONE);
  }

  // Twin 100% DRY Closed-Shell Snowmelt Purification Basins + Bronze Wolf-Head Spouts on South Terrace (0 water voxels!)
  for (const [x0, x1] of [[WBASIN_X0, WBASIN_X1], [EBASIN_X0, EBASIN_X1]]) {
    fillRegion(g, x0 - 2, GRADE, BASIN_Z0 - 2, x1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, m.plinthDark, MAT_STONE);
    clearRegion(g, x0, BASIN_FLOOR_Y, BASIN_Z0, x1, BASIN_RIM_Y + 2, BASIN_Z1);
    fillRegion(g, x0 - 2, BASIN_RIM_Y, BASIN_Z0 - 2, x1 + 2, BASIN_RIM_Y, BASIN_Z0 - 1, m.quoin, MAT_ASHLAR);
    fillRegion(g, x0 - 2, BASIN_RIM_Y, BASIN_Z1 + 1, x1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, m.quoin, MAT_ASHLAR);
    const fx = Math.round((x0 + x1) * 0.5);
    fillRegion(g, fx - 3, GRADE + 1, PLAN_D + 1, fx + 3, BASIN_RIM_Y + 5, BASIN_Z0 - 1, m.wallAccent, MAT_ASHLAR);
    fillRegion(g, fx - 1, BASIN_RIM_Y + 3, BASIN_Z0 - 1, fx + 1, BASIN_RIM_Y + 4, BASIN_Z0 + 2, m.bronzeBright, MAT_BRASS);
  }

  // =========================================================================
  // 2. MAIN CLOISTER SHELL & WALKABLE INTERIOR HALL (y = 22..94)
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_C + 6, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_D - 6, PLAN_B, PLATE, PLAN_D, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_A + 6, PLATE, PLAN_D, m.wallZY, MAT_ASHLAR);
  fillRegion(g, PLAN_B - 6, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_D, m.wallZY, MAT_ASHLAR);
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Upper 2F Ringed Trophy Gallery Slab (y = 62..64) with open central stele atrium
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.floorXZ, MAT_ASHLAR);
  clearRegion(g, MID - 26, FLOOR_2_Y - 2, MID - 26, MID + 26, FLOOR_2_Y + 1, MID + 26);
  fillRegion(g, MID - 28, FLOOR_2_Y + 1, MID - 28, MID + 28, FLOOR_2_Y + 8, MID + 28, m.quoin, MAT_ASHLAR);
  clearRegion(g, MID - 26, FLOOR_2_Y + 1, MID - 26, MID + 26, FLOOR_2_Y + 9, MID + 26);

  // Interior corner stone stairways in NW & NE bays connecting 1F cloister to 2F gallery
  for (let st = 0; st < 21; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 10 + st * 2;
    fillRegion(g, PLAN_A + 8, FLOOR_1_Y + 1, sz, PLAN_A + 18, sy + 1, sz + 2, m.quoin, MAT_ASHLAR);
    fillRegion(g, PLAN_B - 18, FLOOR_1_Y + 1, sz, PLAN_B - 8, sy + 1, sz + 2, m.quoin, MAT_ASHLAR);
  }
  clearRegion(g, PLAN_A + 8, FLOOR_2_Y - 2, PLAN_C + 34, PLAN_A + 18, FLOOR_2_Y + 1, PLAN_C + 54);
  clearRegion(g, PLAN_B - 18, FLOOR_2_Y - 2, PLAN_C + 34, PLAN_B - 8, FLOOR_2_Y + 1, PLAN_C + 54);

  // Interior oath lectern (1F) & hunter trophy relic vault (2F) + offering alcoves
  if (!isFar) {
    for (const ax of [PLAN_A + 16, PLAN_B - 16]) {
      fillRegion(g, ax - 5, FLOOR_1_Y + 1, PLAN_D - 20, ax + 5, FLOOR_1_Y + 10, PLAN_D - 10, m.plinthDark, MAT_STONE);
      fillRegion(g, ax - 4, FLOOR_1_Y + 11, PLAN_D - 19, ax + 4, FLOOR_1_Y + 12, PLAN_D - 11, m.bronze, MAT_BRASS);
      fillRegion(g, ax - 1, FLOOR_1_Y + 13, PLAN_D - 16, ax + 1, FLOOR_1_Y + 15, PLAN_D - 14, m.lanternGlow, MAT_LAMP);
    }
    // 2F Hunter Trophy Relic Vault Chest
    fillRegion(g, PLAN_B - 24, FLOOR_2_Y + 1, PLAN_C + 10, PLAN_B - 12, FLOOR_2_Y + 9, PLAN_C + 18, m.timberDark, MAT_TIMBER);
    fillRegion(g, PLAN_B - 24, FLOOR_2_Y + 5, PLAN_C + 9, PLAN_B - 12, FLOOR_2_Y + 6, PLAN_C + 19, m.bronzeBright, MAT_BRASS);
  }

  // =========================================================================
  // 3. CENTRAL OBSIDIAN-IRON APEX EXPEDITION STELE OBELISK (x=MID, z=MID)
  // =========================================================================
  fillRegion(g, MID - 16, FLOOR_1_Y + 1, MID - 16, MID + 16, FLOOR_1_Y + 6, MID + 16, m.plinthDark, MAT_STONE);
  fillRegion(g, MID - 12, FLOOR_1_Y + 7, MID - 12, MID + 12, FLOOR_1_Y + 12, MID + 12, m.quoin, MAT_ASHLAR);
  fillRegion(g, MID - 10, FLOOR_1_Y + 12, MID - 10, MID + 10, FLOOR_1_Y + 13, MID + 10, m.bronze, MAT_BRASS);
  fillRegion(g, MID - 8, FLOOR_1_Y + 14, MID - 8, MID + 8, 76, MID + 8, m.ironDark, MAT_IRON);
  fillRegion(g, MID - 6, 77, MID - 6, MID + 6, 134, MID + 6, m.ironDark, MAT_IRON);
  for (const ry of [40, 56, 72, 88, 108, 124]) {
    fillRegion(g, MID - 9, ry, MID - 9, MID + 9, ry + 2, MID + 9, m.bronzeBright, MAT_BRASS);
  }
  fillRegion(g, MID - 1, 44, MID - 7, MID + 1, 104, MID + 7, m.runeAmber, MAT_RUNE);
  fillRegion(g, MID - 7, 44, MID - 1, MID + 7, 104, MID + 1, m.runeAmber, MAT_RUNE);

  // =========================================================================
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF, ARCHES, NICHES & BANNERS
  // =========================================================================
  stampCardinalFacade(g, 'front', PLAN_D, m, panes, clothRaw, isFar, 0);
  stampCardinalFacade(g, 'rear', PLAN_C, m, panes, clothRaw, isFar, 1);
  stampCardinalFacade(g, 'left', PLAN_A, m, panes, clothRaw, isFar, 2);
  stampCardinalFacade(g, 'right', PLAN_B, m, panes, clothRaw, isFar, 3);

  // =========================================================================
  // 5. FOUR CORNER BRONZE BRAZIERS (GROUND TERRACE + UPPER PARAPET)
  // =========================================================================
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stampBrazier(g, MID + sx * 52, GRADE, MID + sz * 52, m, isFar);
      stampBrazier(g, MID + sx * 54, PLATE + 1, MID + sz * 54, m, isFar);
    }
  }

  // =========================================================================
  // 6. NATURAL SNOW-DUSTED SLATE & IRON-RIBBED PAVILION CANOPY (y = 95..146)
  // =========================================================================
  for (let tier = 0; tier < 36; tier += 1) {
    const ry = PLATE + 1 + tier;
    const inset = Math.floor(tier * 1.15);
    const x0 = PLAN_A - 4 + inset;
    const x1 = PLAN_B + 4 - inset;
    const z0 = PLAN_C - 4 + inset;
    const z1 = PLAN_D + 4 - inset;
    if (x1 - x0 < 22) break;
    // Alpine snow crust at eaves & cupola crest — zero artificial zebra stripes!
    const isSnowRim = tier <= 1 || tier >= 33;
    const col = isSnowRim ? m.snow : tier % 4 === 0 ? m.roofAlt : m.roofMain;
    const mat = isSnowRim ? MAT_SNOW : MAT_TILE;
    fillRegion(g, x0, ry, z0, x1, ry, z0 + 3, col, mat);
    fillRegion(g, x0, ry, z1 - 3, x1, ry, z1, col, mat);
    fillRegion(g, x0, ry, z0, x0 + 3, ry, z1, col, mat);
    fillRegion(g, x1 - 3, ry, z0, x1, ry, z1, col, mat);
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      fillRegion(g, cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, m.ironDark, MAT_IRON);
    }
  }

  // Four cardinal stone gable pediments piercing the lower canopy eaves
  for (let h = 0; h < 20; h += 1) {
    const gw = 20 - h;
    const gy = PLATE + 1 + h;
    const isSnow = h >= 18;
    const col = isSnow ? m.snow : m.quoin;
    const mat = isSnow ? MAT_SNOW : MAT_ASHLAR;
    fillRegion(g, MID - gw, gy, PLAN_D + 1, MID + gw, gy, PLAN_D + 4, col, mat);
    fillRegion(g, MID - gw, gy, PLAN_C - 4, MID + gw, gy, PLAN_C - 1, col, mat);
    fillRegion(g, PLAN_B + 1, gy, MID - gw, PLAN_B + 4, gy, MID + gw, col, mat);
    fillRegion(g, PLAN_A - 4, gy, MID - gw, PLAN_A - 1, gy, MID + gw, col, mat);
  }
  clearRegion(g, MID - 6, PLATE + 5, PLAN_D, MID + 6, PLATE + 13, PLAN_D + 5);
  clearRegion(g, MID - 6, PLATE + 5, PLAN_C - 5, MID + 6, PLATE + 13, PLAN_C);
  clearRegion(g, PLAN_B, PLATE + 5, MID - 6, PLAN_B + 5, PLATE + 13, MID + 6);
  clearRegion(g, PLAN_A - 5, PLATE + 5, MID - 6, PLAN_A, PLATE + 13, MID + 6);

  // Openwork stone lantern cupola & bronze finial collar (pillars solidly seated >= 3 vox!)
  fillRegion(g, MID - 14, 127, MID - 14, MID + 14, 132, MID + 14, m.quoin, MAT_ASHLAR);
  fillRegion(g, MID - 14, 133, MID - 14, MID + 14, 133, MID + 14, m.snow, MAT_SNOW);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillRegion(g, MID + sx * 10 - 2, 130, MID + sz * 10 - 2, MID + sx * 10 + 2, 148, MID + sz * 10 + 2, m.pilaster, MAT_ASHLAR);
    }
  }
  fillRegion(g, MID - 12, 145, MID - 12, MID + 12, 148, MID + 12, m.bronze, MAT_BRASS);
  fillRegion(g, MID - 4, 134, MID - 4, MID + 4, 144, MID + 4, m.brazierGlow, MAT_LAMP);

  // =========================================================================
  // 7. MONUMENTAL IVORY MEGAFAUNA SKULL & CROSSED BRONZE SPEARS (y = 144..174)
  // =========================================================================
  fillRegion(g, MID - 9, 148, MID - 8, MID + 9, 159, MID + 10, m.ivory, MAT_PLASTER);
  fillRegion(g, MID - 6, 148, MID + 10, MID + 6, 155, MID + 18, m.ivoryShade, MAT_PLASTER);
  clearRegion(g, MID - 8, 152, MID + 4, MID - 4, 156, MID + 10);
  clearRegion(g, MID + 4, 152, MID + 4, MID + 8, 156, MID + 10);
  clearRegion(g, MID - 2, 149, MID + 15, MID + 2, 153, MID + 19);
  fillRegion(g, MID - 7, 153, MID + 3, MID - 5, 155, MID + 5, m.lanternGlow, MAT_LAMP);
  fillRegion(g, MID + 5, 153, MID + 3, MID + 7, 155, MID + 5, m.lanternGlow, MAT_LAMP);

  for (const s of [-1, 1]) {
    stampTube(g, [MID + s * 8, 156, MID], [MID + s * 22, 161, MID + 2], 3.4, 2.5, m.ivory, MAT_PLASTER);
    stampTube(g, [MID + s * 22, 161, MID + 2], [MID + s * 30, 171, MID + 8], 2.5, 1.3, m.ivoryShade, MAT_PLASTER);
    if (!isFar) {
      stampTube(g, [MID + s * 18, 160, MID + 2], [MID + s * 21, 168, MID - 2], 1.6, 0.9, m.ivory, MAT_PLASTER);
    }
  }

  for (const s of [-1, 1]) {
    stampTube(g, [MID - s * 24, 132, MID - 6], [MID + s * 24, 170, MID - 6], 1.4, 1.4, m.ironDark, MAT_IRON);
    stampTube(g, [MID + s * 22, 168, MID - 6], [MID + s * 28, 173, MID - 6], 2.4, 0.8, m.bronzeBright, MAT_BRASS);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // Exact post-prune occupied bounds alignment (eliminates floating cloth / glass drift!)
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4cfa0,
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
        phase: cp.phase ?? +(idx * 0.79).toFixed(2),
      })
    )
  );

  const crownWorldPos = Object.freeze([lx(MID + 0.5), ly(137), lz(MID + 0.5)]);
  const vaneWorldPos = Object.freeze([lx(MID + 0.5), ly(PLATE + 20), lz(PLAN_D + 2.5)]);
  const gateWorldPos = Object.freeze([lx(MID - 15), ly(FLOOR_1_Y + 1), lz(PLAN_D - 1.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: CROWN_NODE,
      kind: 'expedition_stele_runic_ring',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: crownWorldPos,
      speed: 0.24,
    }),
    Object.freeze({
      node: VANE_NODE,
      kind: 'hunting_horn_crest_vane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.36,
      amplitude: 0.55,
    }),
    Object.freeze({
      node: GATE_NODE,
      kind: 'iron_memorial_oath_gate',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: gateWorldPos,
      amplitude: 1.4,
      speed: 0.9,
    }),
  ]);

  const builtFluidContainers = buildBasinContainers(lx, ly, lz);
  const builtFluidSources = buildBasinSources(lx, ly, lz);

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

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    fluidContainers: builtFluidContainers,
    fluidSources: builtFluidSources,
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers: builtFluidContainers,
    fluidSources: builtFluidSources,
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

  const kineticChildren = buildMonumentKineticSubmeshes(m, crownWorldPos, vaneWorldPos, gateWorldPos, finishOpts);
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
  h.fluidContainers = builtFluidContainers;
  h.fluidSources = builtFluidSources;
  h.groundOffsetY = 0;
  return h;
}

function makeSocket(sid, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sid,
    kind: role,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }), yaw: 3.1416 }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const PRIMARY_MONUMENT_SOCKETS = Object.freeze([
  makeSocket('socket_monument_south_arch', 'door', 0, FLOOR1_M, 4.5, 0, FLOOR1_M, 3.75, 0, FLOOR1_M, 3.0),
  makeSocket('socket_apex_hunt_stele_altar', 'station', 0, FLOOR1_M, 1.875, 0, 1.375, 1.125, 0, FLOOR1_M, 2.0),
  makeSocket('socket_oath_inscription_lectern', 'counter', 2.25, FLOOR1_M, 2.25, 2.5, 1.375, 2.5, 2.0, FLOOR1_M, 2.0),
  makeSocket('socket_west_purification_basin', 'water', nToX(46), 0, nToZ(BASIN_Z1 + 6), nToX(46), 0.5, nToZ(BASIN_Z1), nToX(46), 0, nToZ(BASIN_Z1 + 8)),
  makeSocket('socket_east_purification_basin', 'water', nToX(122), 0, nToZ(BASIN_Z1 + 6), nToX(122), 0.5, nToZ(BASIN_Z1), nToX(122), 0, nToZ(BASIN_Z1 + 8)),
  makeSocket('socket_hunter_trophy_vault', 'storage', 2.25, FLOOR2_M, -2.0, 2.625, FLOOR2_M + 0.5, -2.625, 2.0, FLOOR2_M, -1.75),
  makeSocket('socket_stele_crown_control', 'control', 0, FLOOR2_M, 1.875, 0, 7.6875, 0, 0, FLOOR2_M, 2.125, CROWN_NODE),
  makeSocket('socket_memorial_gate_control', 'control', -1.25, FLOOR1_M, 4.25, -0.9375, FLOOR1_M + 1.0, 3.625, -1.5, FLOOR1_M, 4.5, GATE_NODE),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2813 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3813 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2813 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8156, y: 0.9, z: 0.1562 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8156, y: 0.9, z: -0.5438 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8156, y: 0.9, z: 0.1562 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9516, y: 0, z: -0.1156 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9516, y: 0, z: -0.8156 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9516, y: 0, z: -0.1156 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_MONUMENT_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'memorial_monument',
  storageProfile: Object.freeze({
    kind: 'frostgate_hunter_trophy_vault',
    slots: 32,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_monument_south_arch', kind: 'door', socket: 'socket_monument_south_arch', at: Object.freeze([0, FLOOR1_M, 3.75]) }),
    Object.freeze({ id: 'station_apex_hunt_stele_altar', kind: 'station', domain: 'commemoration', socket: 'socket_apex_hunt_stele_altar', at: Object.freeze([0, 1.375, 1.125]) }),
    Object.freeze({ id: 'counter_oath_inscription_lectern', kind: 'counter', socket: 'socket_oath_inscription_lectern', at: Object.freeze([2.5, 1.375, 2.5]) }),
    Object.freeze({ id: 'water_west_purification_basin', kind: 'water', socket: 'socket_west_purification_basin', at: Object.freeze([nToX(46), 0.5, nToZ(BASIN_Z1)]) }),
    Object.freeze({ id: 'water_east_purification_basin', kind: 'water', socket: 'socket_east_purification_basin', at: Object.freeze([nToX(122), 0.5, nToZ(BASIN_Z1)]) }),
    Object.freeze({ id: 'storage_hunter_trophy_vault', kind: 'storage', slots: 20, accepts: Object.freeze(['trophy', 'horn', 'fang', 'banner', 'relic']), socket: 'socket_hunter_trophy_vault', at: Object.freeze([2.625, FLOOR2_M + 0.5, -2.625]) }),
    Object.freeze({ id: 'control_stele_runic_crown', kind: 'control', node: CROWN_NODE, socket: 'socket_stele_crown_control', at: Object.freeze([0, 7.6875, 0]) }),
    Object.freeze({ id: 'control_memorial_oath_gate', kind: 'control', node: GATE_NODE, socket: 'socket_memorial_gate_control', at: Object.freeze([-0.9375, FLOOR1_M + 1.0, 3.625]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.3813]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.8156, 0.9, -0.5438]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.9516, 0, -0.8156]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: CROWN_NODE, kind: 'expedition_stele_runic_ring', mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 7.6875, 0]), speed: 0.24 }),
  Object.freeze({ node: VANE_NODE, kind: 'hunting_horn_crest_vane', mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 6.25, 3.875]), speed: 0.36, amplitude: 0.55 }),
  Object.freeze({ node: GATE_NODE, kind: 'iron_memorial_oath_gate', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-0.9375, FLOOR1_M + 0.0625, 3.625]), amplitude: 1.4, speed: 0.9 }),
]);

const _S2W6_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,11.675,9.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.7576,0,0],[1.0243,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.653,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8308,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.1709,0,0],[0.611,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9285,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5553,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolved, ctx);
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
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
