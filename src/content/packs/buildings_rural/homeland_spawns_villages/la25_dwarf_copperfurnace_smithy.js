/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_dwarf_copperfurnace_smithy.js
 * Unified Single Gold Version (Batch L2-Arch #25) — Ironvein Capital & Homeland Smithy:
 * `c6_homeland_dwarf_copperfurnace_smithy` (Dwarf Copper-Furnace Smithy / 矮人铜炉铁匠铺).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Orthogonal face-tangent Copperanvil granite & basalt masonry (`plane: 'xy'|'zy'|'xz'`):
 *   grounded cyclopean basalt plinth (`GRADE = 14`, `minY = -0.875m`), lighter dressed highland
 *   granite ashlar courses, riveted hammered-copper girdle bands with brass studs, verdigris
 *   cornice trim, glowing dwarf-rune bronze entry pillars flanking the vaulted forging arch,
 *   projecting copper forging porch hood, West covered ore & coal bin, monumental East
 *   riveted-copper blast furnace with roaring molten-copper firebox (`emissive_lamp`) and
 *   continuous hollow vertical smoke flue straight to open sky, copper-ribbed slate gable roof
 *   with raised forge ventilator monitor.
 * - 100% dry closed-shell carved basalt quenching trough (`fluidContainers`, `closedShell: true`,
 *   `initialMass: 0`, `0` static water voxels, `0` `waterFeatures`).
 * - Zero occluded glass panes (`0/16`): apertures cleared `>= 3` vox past inner wall face on all
 *   4 facades, bronze cross-mullions flush at outer face `d = 0..1`, `glassPanes` seated cleanly
 *   in empty air at `d = -2.5`.
 * - Zero floating/dropped/shifted cloth (`0/8`, `0.00 vox` pin gap): 8 Copperanvil smithy clan
 *   banners mounted strictly onto solid stepped piers across all 4 facades via forged-iron
 *   crossbars + brass collars (`t = -0.4, 0, +0.4`) with explicit 4-face rotations.
 * - 3 real separable compact `VoxelCraftGrid` kinetic submeshes (`smithy_forge_bellows` oscillate,
 *   `smithy_grindstone_wheel` rotate without amplitude, `smithy_anvil_signboard` wind) aligned to
 *   post-sculpt `occ` midpoint with zero double offset.
 * - Reconciled 10-socket union (`la25 + p4s2`) with exact `storageProfile.slots = 28` (`16 + 12`),
 *   `roomKit` deterministic consumer, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_dwarf_copperfurnace_smithy';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875m

const W = 196;
const H = 168;
const D = 180;

const A = 30;
const B = 166;
const C = 30;
const D_WALL = 150;
const MID_X = 98;
const MID_Z = 90;

const FLOOR_Y = GRADE; // 14
const MID_Y = 52;
const PLATE = 92;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const BELLOWS_NODE = 'smithy_forge_bellows';
const WHEEL_NODE = 'smithy_grindstone_wheel';
const SIGN_NODE = 'smithy_anvil_signboard';

const r4 = (n) => Number(n.toFixed(4));
const STORY1_M = r4((PLATE - FLOOR_Y) * VS); // 4.875m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

const WATER_BASIN = Object.freeze({
  kind: 'quenching_trough',
  shape: 'rect',
  minX: r4((49 - MID_X) * VS),
  maxX: r4((63 - MID_X) * VS),
  minY: r4((FLOOR_Y + 3 - GRADE) * VS),
  maxY: r4((FLOOR_Y + 12 - GRADE) * VS),
  waterLevelY: r4((FLOOR_Y + 10 - GRADE) * VS),
  minZ: r4((111 - MID_Z) * VS),
  maxZ: r4((121 - MID_Z) * VS),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'smithy_quenching_trough',
    kind: 'quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 280,
    spillRimY: r4(12 * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'smithy_quenching_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: r4((56 - MID_X) * VS), y: r4(12 * VS), z: r4((116 - MID_Z) * VS) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
    ]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'copper_canopy_arched_forging_portal_facade',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'copper_riveted_basalt_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ore_cart_arched_service_gate_facade',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'copper_riveted_basalt_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'covered_ore_bin_and_coal_shed_west_gable',
      planeCoordM: -5.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'copper_riveted_basalt_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'riveted_copper_blast_furnace_chimney_east_gable',
      planeCoordM: 5.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'copper_riveted_basalt_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'dwarven_arched_forging_bay_portal',
      at: Object.freeze([0, 0, 4.2875]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_dwarf_copperfurnace_smithy',
      minX: -5.0,
      maxX: 5.0,
      minZ: -4.4375,
      maxZ: 4.4375,
      baseY: MIN_Y,
      topY: 0,
      profile: 'dwarven_basalt_plinth_and_copper_furnace_base',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_basalt_plinth_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([MIN_Y, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_granite_and_copper_bands',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_greystone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 4.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_smithy_anvil_signboard',
      kind: 'hanging_shop_sign',
      at: Object.freeze([1.625, 2.875, 4.5625]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_smithy_portal_lantern_w',
      kind: 'caged_forge_lantern',
      at: Object.freeze([-1.0, 2.125, 4.0]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_smithy_portal_lantern_e',
      kind: 'caged_forge_lantern',
      at: Object.freeze([1.0, 2.125, 4.0]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '矮人铜炉铁匠铺',
  nameEn: 'Dwarf Copper-Furnace Smithy',
  lore: '终日叮当作响的矮人石铜结构锻造工坊，厚重玄武岩台基之上铆接紫铜巨型熔炉与贯通空心高囱，前廊符文铜柱映照铁砧、脚踏磨刀轮、鼓风皮风箱与石砌淬火水槽。',
  shortName: 'dwarf_copperfurnace_smithy',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'commonwealth_copperanvil',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: WATER_BASIN,
  frontageSpec,
  tags: Object.freeze(['homeland', 'dwarf', 'smithy', 'forge', 'copperanvil', 'furnace']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: r4((D_WALL - MID_Z) * VS),
    widthMeters: r4(24 * VS),
    heightMeters: r4(38 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'forging_anvil_and_quenching_bay',
      name: '西侧锻打铁砧与石砌淬火工坊区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((106 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'copper_furnace_and_bellows_hearth',
      name: '东侧铜炉熔炼与风箱鼓风区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((106 - MID_X) * VS).toFixed(3),
        maxX: +((B - 16 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'copper_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: B - 18, x1: B + 2, y0: FLOOR_Y + 9, y1: FLOOR_Y + 25, z0: MID_Z - 8, z1: MID_Z + 8 }),
      boundsVoxels: Object.freeze({ x0: B - 3, x1: B + 3, y0: FLOOR_Y + 25, y1: 158, z0: MID_Z - 4, z1: MID_Z + 4 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '铜炉鼓风皮风箱',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    pivot: Object.freeze([2.1875, 0.75, -1.875]),
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '脚踏砂岩磨刀轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.8,
    pivot: Object.freeze([-2.875, 0.75, -1.625]),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '锻铜铁砧双锤招牌',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    speed: 0.95,
    phase: 0.5,
    pivot: Object.freeze([1.625, 2.875, 4.5625]),
  }),
]);

function makeOrthoPainter(kind, base, plane, stepU = 1, stepV = 1) {
  const fn = paint(kind, base);
  if (stepU <= 1 && stepV <= 1) {
    if (plane === 'xy') return (x, y, z) => fn(x, y, z & ~3);
    if (plane === 'zy') return (x, y, z) => fn(z, y, x & ~3);
    return (x, y, z) => fn(x, z, y & ~3);
  }
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(z / 4) * 4);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(Math.floor(z / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(x / 4) * 4);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(z / stepV) * stepV, Math.floor(y / 4) * 4);
}

function clampBox(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (col === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      else g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimZ * dimX;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildDwarfGrilleWindow(g, P, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // 1. Carve clean open aperture >= 3 vox past inner 6-vox wall face (0/16 occluded!)
  const pA = plane + sign * -8;
  const pB = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(pA, pB), y0, centerU - halfW, Math.max(pA, pB), y1, centerU + halfW);
  } else {
    g.clearBox(centerU - halfW, y0, Math.min(pA, pB), centerU + halfW, y1, Math.max(pA, pB));
  }

  // 2. Heavy chamfered granite sill, basalt jambs & riveted copper lintel hood
  stamp(centerU - halfW - 3, y0 - 3, -1, centerU + halfW + 3, y0 - 1, 3, P.graniteLightFlat, MAT_ASHLAR);
  stamp(centerU - halfW - 3, y1 + 1, -1, centerU + halfW + 3, y1 + 4, 3, P.copperMidFlat, MAT_FORGED);
  stamp(centerU - halfW - 2, y1 + 4, 0, centerU + halfW + 2, y1 + 5, 4, P.copperPatinaFlat, MAT_FORGED);
  stamp(centerU - halfW - 2, y0, -1, centerU - halfW - 1, y1, 2, P.basaltDarkFlat, MAT_STONE);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 2, y1, 2, P.basaltDarkFlat, MAT_STONE);

  // 3. Flush outer geometric brass cross-mullions at d = 0..1 (strictly separated from glass at d = -2.5)
  stamp(centerU, y0, 0, centerU, y1, 1, P.brassFlat, MAT_BRASS);
  stamp(centerU - halfW, midY, 0, centerU + halfW, midY, 1, P.brassFlat, MAT_BRASS);

  const rotY = face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : face === 'left' ? -Math.PI * 0.5 : 0;
  paneRecords.push({
    x: side ? plane + sign * -2.5 : centerU + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: side ? centerU + 0.5 : plane + sign * -2.5,
    w: r4((halfW * 2 - 1) * VS),
    h: r4((height - 1) * VS),
    rotY,
    tint: 0xd4e2e8,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut, P) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  // 1. Iron crossbar & pier brackets FIRST
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, P.ironDark, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, P.ironDark, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, P.ironDark, MAT_IRON);
  // 2. Contrasting brass suspension collars LAST at t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, P.brassFlat, MAT_BRASS);
  }
}

function buildForgeLantern(g, P, cx, cy, cz) {
  clampBox(g, cx, cy + 4, cz, cx, cy + 8, cz, P.ironDark, MAT_IRON);
  clampBox(g, cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, P.copperMidFlat, MAT_FORGED);
  clampBox(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, P.lamp, MAT_LAMP);
  clampBox(g, cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P.ironDark, MAT_IRON);
  clampBox(g, cx, cy - 3, cz, cx, cy - 3, cz, P.brassFlat, MAT_BRASS);
}

function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * VS;
  const offY = offCellsY * VS;
  const offZ = offCellsZ * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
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

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const P = {
    basaltXY: makeOrthoPainter('ashlar', 0x43484e, 'xy', 1, 1),
    basaltZY: makeOrthoPainter('ashlar', 0x43484e, 'zy', 1, 1),
    basaltXZ: makeOrthoPainter('ashlar', 0x43484e, 'xz', 1, 1),
    graniteXY: makeOrthoPainter('ashlar', 0x767c83, 'xy', 1, 1),
    graniteZY: makeOrthoPainter('ashlar', 0x767c83, 'zy', 1, 1),
    graniteLightXY: makeOrthoPainter('ashlar', 0x979da3, 'xy', 1, 1),
    graniteLightXZ: makeOrthoPainter('ashlar', 0x979da3, 'xz', 1, 1),
    basaltDarkFlat: 0x3e4248,
    graniteLightFlat: 0x989ea4,
    stoneJoint: 0x35383d,
    slateRoof: makeOrthoPainter('tile', 0x3d4753, 'xz', 1, 1),
    slateLight: makeOrthoPainter('tile', 0x556270, 'xz', 1, 1),
    copperBright: makeOrthoPainter('metal', 0xcf7742, 'xy', 1, 1),
    copperMid: makeOrthoPainter('metal', 0xa65a30, 'xy', 1, 1),
    copperBrightFlat: 0xcf7742,
    copperMidFlat: 0xa65a30,
    copperDark: 0x6e3a20,
    copperPatina: makeOrthoPainter('metal', 0x4f867b, 'xz', 1, 1),
    copperPatinaFlat: 0x4f867b,
    bronze: makeOrthoPainter('metal', 0xbc8f44, 'xy', 1, 1),
    brassFlat: 0xd4a64a,
    ironDark: 0x2d3136,
    ironSteel: 0x68707b,
    oakDark: makeOrthoPainter('timber', 0x543822, 'xy', 1, 1),
    oakDarkFlat: 0x543822,
    oakWarm: makeOrthoPainter('timber', 0x825836, 'xy', 1, 1),
    oakWarmFlat: 0x825836,
    leatherTan: 0x99653d,
    sandstone: 0xb9ab8c,
    coalDark: 0x26292d,
    oreMalachite: 0x489170,
    lamp: 0xffc86b,
    furnaceGlow: 0xff7824,
    runeAmber: 0xffb845,
  };

  const frontStone = semanticWallFrame(g, 'front', D_WALL, MAT_STONE);
  const rearStone = semanticWallFrame(g, 'rear', C, MAT_STONE);
  const leftStone = semanticWallFrame(g, 'left', A, MAT_STONE);
  const rightStone = semanticWallFrame(g, 'right', B, MAT_STONE);
  const frontAshlar = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearAshlar = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);

  // 1. Heavy Grounded Basalt Dwarven Plinth & Broad Front Steps (100% solid down to gy = 0)
  clampBox(g, A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, P.basaltXZ, MAT_STONE);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    clampBox(g, A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? P.graniteXY : P.graniteLightXY, MAT_ASHLAR);
  }
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    clampBox(g, MID_X - 18, 0, sz, MID_X + 18, sy, sz + 1, P.graniteLightXZ, MAT_ASHLAR);
  }
  // Stepped stone stair cheeks flanking the front approach
  clampBox(g, MID_X - 21, 0, D_WALL + 5, MID_X - 19, FLOOR_Y + 3, D_WALL + 14, P.basaltXY, MAT_STONE);
  clampBox(g, MID_X + 19, 0, D_WALL + 5, MID_X + 21, FLOOR_Y + 3, D_WALL + 14, P.basaltXY, MAT_STONE);

  // 2. Main 1-Story Highland Granite & Riveted-Copper Smithy Shell
  clampBox(g, A, FLOOR_Y + 7, C, B, PLATE, C + 5, P.graniteXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR_Y + 7, D_WALL - 5, B, PLATE, D_WALL, P.graniteXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR_Y + 7, C, A + 5, PLATE, D_WALL, P.graniteZY, MAT_ASHLAR);
  clampBox(g, B - 5, FLOOR_Y + 7, C, B, PLATE, D_WALL, P.graniteZY, MAT_ASHLAR);

  // Spacious walkable smithy interior & heavy basalt flagstone floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  clampBox(g, A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, P.basaltXZ, MAT_STONE);

  // Projecting riveted-copper horizontal stringcourses & brass studs on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 10, P.graniteLightFlat, MAT_ASHLAR],
    [MID_Y - 2, P.copperMidFlat, MAT_FORGED],
    [MID_Y + 1, P.brassFlat, MAT_BRASS],
    [PLATE - 4, P.copperDark, MAT_FORGED],
    [PLATE - 1, P.copperBrightFlat, MAT_FORGED],
  ]) {
    clampBox(g, A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    clampBox(g, A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    clampBox(g, A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    clampBox(g, B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }
  // Raised brass rivet studs along front & rear copper girdle bands
  for (let rx = A + 8; rx <= B - 8; rx += 8) {
    clampBox(g, rx, MID_Y - 1, D_WALL + 3, rx, MID_Y - 1, D_WALL + 3, P.brassFlat, MAT_BRASS);
    clampBox(g, rx, MID_Y - 1, C - 3, rx, MID_Y - 1, C - 3, P.brassFlat, MAT_BRASS);
  }

  // Heavy Dwarven Stepped Buttress Piers & Brass Eave Corbels on all 4 facades
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 134, B - 4]) {
    steppedPier(frontStone, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: P.basaltXY, trim: P.copperBrightFlat });
    steppedPier(rearStone, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: P.basaltXY, trim: P.copperBrightFlat });
    clampBox(g, px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, P.brassFlat, MAT_BRASS);
    clampBox(g, px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, P.brassFlat, MAT_BRASS);
  }
  for (const pz of [C + 4, 62, MID_Z, 118, D_WALL - 4]) {
    steppedPier(leftStone, { center: pz, base: GRADE, spring: PLATE - 4, half: 3, stone: P.basaltZY, trim: P.copperBrightFlat });
    steppedPier(rightStone, { center: pz, base: GRADE, spring: PLATE - 4, half: 3, stone: P.basaltZY, trim: P.copperBrightFlat });
    clampBox(g, A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, P.brassFlat, MAT_BRASS);
    clampBox(g, B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, P.brassFlat, MAT_BRASS);
  }

  // Alternating bright granite corner quoins for crisp masonry contrast
  for (const [qx, qz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    for (let qy = FLOOR_Y + 12; qy <= PLATE - 8; qy += 8) {
      clampBox(g, qx - 3, qy, qz - 3, qx + 3, qy + 3, qz + 3, P.graniteLightFlat, MAT_ASHLAR);
    }
  }

  // 3. Open Walkable Forging Arch Portals + Glowing Dwarf-Rune Entry Pillars + Forging Porch Canopy
  for (let dx = -12; dx <= 12; dx += 1) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontAshlar, {
    center: MID_X,
    spring: FLOOR_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.graniteLightFlat,
    joint: P.stoneJoint,
    key: P.copperBrightFlat,
  });

  // Twin Dwarven Rune-Engraved Bronze Entry Pillars flanking the front portal (emissive_rune!)
  for (const rx of [MID_X - 18, MID_X + 18]) {
    clampBox(g, rx - 3, FLOOR_Y + 4, D_WALL + 2, rx + 3, FLOOR_Y + 34, D_WALL + 5, P.copperDark, MAT_FORGED);
    clampBox(g, rx - 4, FLOOR_Y + 14, D_WALL + 1, rx + 4, FLOOR_Y + 15, D_WALL + 6, P.brassFlat, MAT_BRASS);
    clampBox(g, rx - 4, FLOOR_Y + 28, D_WALL + 1, rx + 4, FLOOR_Y + 29, D_WALL + 6, P.brassFlat, MAT_BRASS);
    clampBox(g, rx - 1, FLOOR_Y + 17, D_WALL + 5, rx + 1, FLOOR_Y + 25, D_WALL + 6, P.runeAmber, MAT_RUNE);
  }

  // Projecting riveted-copper forging porch canopy over front arch (y = FLOOR_Y + 42..50, clearance >= 2.625m)
  clampBox(g, MID_X - 22, FLOOR_Y + 42, D_WALL + 1, MID_X + 22, FLOOR_Y + 44, D_WALL + 11, P.oakDarkFlat, MAT_TIMBER);
  for (let step = 0; step < 6; step += 1) {
    clampBox(
      g,
      MID_X - 24,
      FLOOR_Y + 44 + step,
      D_WALL + 1,
      MID_X + 24,
      FLOOR_Y + 45 + step,
      D_WALL + 13 - step * 2,
      step % 2 === 0 ? P.copperMidFlat : P.copperPatinaFlat,
      MAT_FORGED
    );
  }
  // Copper hammer-and-anvil guild plaque crowning the porch canopy
  clampBox(g, MID_X - 9, FLOOR_Y + 51, D_WALL + 1, MID_X + 9, FLOOR_Y + 57, D_WALL + 4, P.copperMidFlat, MAT_FORGED);
  clampBox(g, MID_X - 5, FLOOR_Y + 53, D_WALL + 4, MID_X + 5, FLOOR_Y + 55, D_WALL + 5, P.brassFlat, MAT_BRASS);

  // Forged-iron cantilevered signboard bracket on Front-East porch for kinetic `smithy_anvil_signboard`
  clampBox(g, MID_X + 21, FLOOR_Y + 43, D_WALL + 11, MID_X + 27, FLOOR_Y + 45, D_WALL + 14, P.ironDark, MAT_IRON);

  // Rear ore-cart arched gate
  for (let dx = -9; dx <= 9; dx += 1) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(68 + dx, FLOOR_Y + 1, C - 5, 68 + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearAshlar, {
    center: 68,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: P.graniteLightFlat,
    joint: P.stoneJoint,
    key: P.copperBrightFlat,
  });

  // 4. Monumental East Riveted-Copper Blast Furnace & Hollow Chimney Stack (gy = 0..158)
  const chimZ0 = MID_Z - 14;
  const chimZ1 = MID_Z + 14;
  clampBox(g, B - 16, 0, chimZ0, B + 9, FLOOR_Y + 32, chimZ1, P.basaltZY, MAT_STONE);
  // Hammered copper smelting hood & riveted bronze hoops
  clampBox(g, B - 15, FLOOR_Y + 26, chimZ0 + 1, B + 8, FLOOR_Y + 44, chimZ1 - 1, P.copperMid, MAT_FORGED);
  clampBox(g, B - 16, FLOOR_Y + 26, chimZ0, B + 9, FLOOR_Y + 28, chimZ1, P.brassFlat, MAT_BRASS);
  clampBox(g, B - 16, FLOOR_Y + 38, chimZ0, B + 9, FLOOR_Y + 39, chimZ1, P.ironDark, MAT_IRON);
  clampBox(g, B - 13, FLOOR_Y + 45, chimZ0 + 3, B + 8, PLATE + 8, chimZ1 - 3, P.copperDark, MAT_FORGED);
  // Tall copper-banded highland granite chimney stack rising above roof ridge (y = PLATE+9..156)
  clampBox(g, B - 7, PLATE + 9, MID_Z - 9, B + 7, 156, MID_Z + 9, P.graniteZY, MAT_ASHLAR);
  for (const bandY of [PLATE + 16, PLATE + 30, PLATE + 44, 150, 155]) {
    clampBox(g, B - 8, bandY, MID_Z - 10, B + 8, bandY + 2, MID_Z + 10, bandY === 150 ? P.copperPatinaFlat : P.copperBrightFlat, MAT_FORGED);
  }
  // Carve furnace firebox + glowing molten-copper embers (`emissive_lamp`) + CONTINUOUS HOLLOW FLUE straight to sky!
  g.clearBox(B - 18, FLOOR_Y + 9, MID_Z - 8, B + 2, FLOOR_Y + 25, MID_Z + 8);
  clampBox(g, B - 13, FLOOR_Y + 9, MID_Z - 5, B - 4, FLOOR_Y + 14, MID_Z + 5, P.furnaceGlow, MAT_LAMP);
  clampBox(g, B - 20, FLOOR_Y + 1, MID_Z - 11, B - 16, FLOOR_Y + 8, MID_Z + 11, P.graniteLightFlat, MAT_ASHLAR);
  g.clearBox(B - 3, FLOOR_Y + 25, MID_Z - 4, B + 3, 160, MID_Z + 4);

  // 5. Exterior West Covered Ore & Anthracite Coal Bin (grounded to gy = 0)
  clampBox(g, A - 12, 0, 68, A - 1, FLOOR_Y + 10, 112, P.basaltZY, MAT_STONE);
  g.clearBox(A - 10, FLOOR_Y + 3, 72, A - 2, FLOOR_Y + 11, 108);
  // Heaped anthracite coal (north half) & malachite-copper ore (south half)
  clampBox(g, A - 9, FLOOR_Y + 3, 73, A - 3, FLOOR_Y + 8, 89, P.coalDark, MAT_STONE);
  clampBox(g, A - 9, FLOOR_Y + 3, 91, A - 3, FLOOR_Y + 8, 107, P.oreMalachite, MAT_STONE);
  clampBox(g, A - 8, FLOOR_Y + 8, 95, A - 4, FLOOR_Y + 10, 103, P.copperBrightFlat, MAT_FORGED);
  for (const oz of [70, 90, 110]) {
    clampBox(g, A - 12, 0, oz - 1, A - 10, FLOOR_Y + 34, oz + 1, P.oakDarkFlat, MAT_TIMBER);
  }
  for (let i = 0; i <= 12; i += 1) {
    const oy = FLOOR_Y + 33 + Math.floor(i * 0.6);
    clampBox(g, A - 13 + i, oy, 66, A - 12 + i, oy + 1, 114, i % 3 === 0 ? P.copperPatinaFlat : P.copperMidFlat, MAT_FORGED);
  }

  // 6. Pass-Through Dwarven Grille Windows (16 glassPanes, 0/16 occluded!)
  for (const wx of [48, 148]) {
    buildDwarfGrilleWindow(g, P, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords });
    buildDwarfGrilleWindow(g, P, { face: 'front', plane: D_WALL, centerU: wx, y0: MID_Y + 10, halfW: 6, height: 16, paneRecords });
  }
  for (const wx of [112, 148]) {
    buildDwarfGrilleWindow(g, P, { face: 'rear', plane: C, centerU: wx, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wx of [48, 112]) {
    buildDwarfGrilleWindow(g, P, { face: 'rear', plane: C, centerU: wx, y0: MID_Y + 10, halfW: 6, height: 16, paneRecords });
  }
  for (const wz of [48, 132]) {
    buildDwarfGrilleWindow(g, P, { face: 'left', plane: A, centerU: wz, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords });
    buildDwarfGrilleWindow(g, P, { face: 'left', plane: A, centerU: wz, y0: MID_Y + 10, halfW: 6, height: 16, paneRecords });
  }
  for (const wz of [50, 130]) {
    buildDwarfGrilleWindow(g, P, { face: 'right', plane: B, centerU: wz, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords });
    buildDwarfGrilleWindow(g, P, { face: 'right', plane: B, centerU: wz, y0: MID_Y + 10, halfW: 6, height: 16, paneRecords });
  }

  // 7. Heavy Slate & Copper-Ribbed Pitched Gable Roof + Raised Forge Ventilator Monitor
  const roofStartY = PLATE + 1;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.38));
    const gy = roofStartY + dy;
    const isCopperRib = dy % 6 === 0 || dy >= roofPeakH - 2;
    const col = isCopperRib ? P.copperPatina : (dy % 2 === 0 ? P.slateRoof : P.slateLight);
    clampBox(g, A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, isCopperRib ? MAT_FORGED : MAT_TILE);
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      clampBox(g, A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, P.graniteZY, MAT_ASHLAR);
      clampBox(g, B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, P.graniteZY, MAT_ASHLAR);
      clampBox(g, A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, P.copperMidFlat, MAT_FORGED);
      clampBox(g, A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, P.copperMidFlat, MAT_FORGED);
      clampBox(g, B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, P.copperMidFlat, MAT_FORGED);
      clampBox(g, B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, P.copperMidFlat, MAT_FORGED);
    }
  }
  // Copper ridge ventilator hood & dwarven brass ridge cresting
  clampBox(g, 56, roofStartY + roofPeakH + 1, MID_Z - 7, 134, roofStartY + roofPeakH + 6, MID_Z + 7, P.copperDark, MAT_FORGED);
  clampBox(g, 54, roofStartY + roofPeakH + 7, MID_Z - 9, 136, roofStartY + roofPeakH + 9, MID_Z + 9, P.copperPatinaFlat, MAT_FORGED);
  for (let gx = 60; gx <= 130; gx += 14) {
    clampBox(g, gx, roofStartY + roofPeakH + 10, MID_Z, gx + 1, roofStartY + roofPeakH + 14, MID_Z, P.brassFlat, MAT_BRASS);
  }
  // Re-clear chimney hollow flue cleanly through the roof slope to open sky
  g.clearBox(B - 3, FLOOR_Y + 25, MID_Z - 4, B + 3, 160, MID_Z + 4);

  // 8. 8 Anchored Copperanvil Guild Banners Mounted Strictly onto Solid Stepped Piers (clear of windows!)
  const banH = 1.25; // 20 vox -> gy = rodY - 10
  const banW = 0.375; // 6 vox (strictly <= 7-vox stepped pier!)
  const banRodY = PLATE - 10; // 82 -> bottom y = 62 (strictly aligned with pier core, zero window proximity)
  const pierBanners = [
    { face: 'front', plane: D_WALL, u: A + 4, tint: 0x9e3b2e, rotY: 0 },
    { face: 'front', plane: D_WALL, u: B - 4, tint: 0xd4a448, rotY: 0 },
    { face: 'rear', plane: C, u: A + 4, tint: 0xd4a448, rotY: Math.PI },
    { face: 'rear', plane: C, u: B - 4, tint: 0x9e3b2e, rotY: Math.PI },
    { face: 'left', plane: A, u: 66, tint: 0x456b66, rotY: -Math.PI * 0.5 },
    { face: 'left', plane: A, u: 114, tint: 0x9e3b2e, rotY: -Math.PI * 0.5 },
    { face: 'right', plane: B, u: 66, tint: 0x9e3b2e, rotY: Math.PI * 0.5 },
    { face: 'right', plane: B, u: 114, tint: 0xd4a448, rotY: Math.PI * 0.5 },
  ];
  for (const b of pierBanners) {
    addBannerMount(g, b.face, b.plane, b.u, banRodY, 3, 4, P);
    const side = b.face === 'left' || b.face === 'right';
    const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
    clothRecords.push({
      x: side ? b.plane + sign * 4.5 : b.u,
      y: banRodY - (banH * 0.5) / VS,
      z: side ? b.u : b.plane + sign * 4.5,
      w: banW,
      h: banH,
      rotY: b.rotY,
      tint: b.tint,
    });
  }

  // 9. Walkable Smithy Interior: Horned Anvil, Dry Quenching Trough, Bellows Trestle, Grindstone Stand & Weapon Rack
  // Horned iron anvil on iron-banded oak stump
  clampBox(g, 71, FLOOR_Y + 1, 86, 81, FLOOR_Y + 10, 96, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, 70, FLOOR_Y + 4, 85, 82, FLOOR_Y + 5, 97, P.ironDark, MAT_IRON);
  clampBox(g, 72, FLOOR_Y + 11, 87, 80, FLOOR_Y + 13, 95, P.ironDark, MAT_IRON);
  clampBox(g, 73, FLOOR_Y + 14, 88, 79, FLOOR_Y + 16, 94, P.ironDark, MAT_IRON);
  clampBox(g, 69, FLOOR_Y + 17, 87, 83, FLOOR_Y + 20, 95, P.ironSteel, MAT_FORGED);
  clampBox(g, 84, FLOOR_Y + 18, 89, 88, FLOOR_Y + 20, 93, P.ironSteel, MAT_FORGED);

  // Dry-laid closed-shell granite quenching trough cavity (ZERO static water voxels!)
  clampBox(g, 46, FLOOR_Y + 1, 108, 66, FLOOR_Y + 13, 124, P.graniteXY, MAT_STONE);
  clampBox(g, 46, FLOOR_Y + 12, 108, 66, FLOOR_Y + 13, 124, P.graniteLightFlat, MAT_ASHLAR);
  g.clearBox(49, FLOOR_Y + 3, 111, 63, FLOOR_Y + 14, 121);

  // Bellows support trestle + copper tuyere pipe feeding the East furnace (kinetic bellows mounts on top)
  clampBox(g, 124, FLOOR_Y + 1, 56, 142, FLOOR_Y + 10, 66, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, 142, FLOOR_Y + 11, 59, B - 15, FLOOR_Y + 13, 61, P.copperBrightFlat, MAT_FORGED);
  clampBox(g, 144, FLOOR_Y + 11, 61, 147, FLOOR_Y + 13, 76, P.copperBrightFlat, MAT_FORGED);

  // Grindstone oak treadle stand (kinetic sandstone wheel mounts cleanly in axle cradle)
  clampBox(g, 48, FLOOR_Y + 1, 60, 50, FLOOR_Y + 12, 68, P.oakWarmFlat, MAT_TIMBER);
  clampBox(g, 54, FLOOR_Y + 1, 60, 56, FLOOR_Y + 12, 68, P.oakWarmFlat, MAT_TIMBER);
  clampBox(g, 48, FLOOR_Y + 1, 60, 56, FLOOR_Y + 4, 68, P.oakDarkFlat, MAT_TIMBER);

  // Forging hammer, tongs, copper ingot rack & ironbound supply chest along West/North walls
  clampBox(g, A + 7, FLOOR_Y + 1, 50, A + 14, FLOOR_Y + 22, 94, P.oakDarkFlat, MAT_TIMBER);
  g.clearBox(A + 8, FLOOR_Y + 12, 52, A + 15, FLOOR_Y + 20, 92);
  for (let iz = 56; iz <= 88; iz += 8) {
    clampBox(g, A + 9, FLOOR_Y + 12, iz, A + 13, FLOOR_Y + 14, iz + 5, P.copperBrightFlat, MAT_FORGED);
    clampBox(g, A + 11, FLOOR_Y + 22, iz, A + 11, FLOOR_Y + 30, iz, P.oakWarmFlat, MAT_TIMBER);
    clampBox(g, A + 10, FLOOR_Y + 30, iz - 2, A + 12, FLOOR_Y + 33, iz + 2, P.ironSteel, MAT_FORGED);
  }
  // Smithy rest stool & ironbound supply chest
  clampBox(g, 64, FLOOR_Y + 1, 126, 70, FLOOR_Y + 7, 132, P.oakWarmFlat, MAT_TIMBER);
  clampBox(g, 110, FLOOR_Y + 1, C + 8, 124, FLOOR_Y + 11, C + 18, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, 110, FLOOR_Y + 5, C + 8, 124, FLOOR_Y + 6, C + 18, P.ironDark, MAT_IRON);
  clampBox(g, 116, FLOOR_Y + 6, C + 18, 118, FLOOR_Y + 8, C + 19, P.brassFlat, MAT_BRASS);

  // Overhead oak trusses & warm caged forge lanterns
  for (const lx of [66, 126]) {
    clampBox(g, lx - 1, PLATE - 5, C + 5, lx + 1, PLATE - 2, D_WALL - 5, P.oakDarkFlat, MAT_TIMBER);
    buildForgeLantern(g, P, lx, PLATE - 15, 68);
    buildForgeLantern(g, P, lx, PLATE - 15, 112);
  }
  buildForgeLantern(g, P, MID_X - 15, FLOOR_Y + 34, D_WALL + 4);
  buildForgeLantern(g, P, MID_X + 15, FLOOR_Y + 34, D_WALL + 4);

  // 10. Post-Sculpt Occupied Bounds & Multi-Channel / Kinetic Submesh Alignment
  ctx.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const toLocal = (gx, gy, gz) => [
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => Object.freeze({
        position: Object.freeze(toLocal(p.x, p.y, p.z)),
        size: Object.freeze([p.w, p.h]),
        rotation: Object.freeze([0, r4(p.rotY || 0), 0]),
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => Object.freeze({
        position: Object.freeze(toLocal(b.x, b.y, b.z)),
        rotation: Object.freeze([0, r4(b.rotY || 0), 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.045,
        phase: +(idx * 0.65).toFixed(2),
      }));

  // 3 Separable Kinetic Submeshes (canonical semantic keys ONLY, zero matte_voxel)
  const gBellows = new VoxelCraftGrid(18, 12, 14, { voxelSizeMeters: VS });
  clampBox(gBellows, 1, 1, 2, 15, 2, 10, P.oakWarmFlat, MAT_TIMBER);
  clampBox(gBellows, 2, 3, 2, 14, 7, 10, P.leatherTan, MAT_FABRIC);
  clampBox(gBellows, 1, 8, 2, 15, 9, 10, P.oakDarkFlat, MAT_TIMBER);
  clampBox(gBellows, 15, 4, 5, 17, 6, 7, P.copperBrightFlat, MAT_FORGED);

  const gWheel = new VoxelCraftGrid(8, 16, 16, { voxelSizeMeters: VS });
  clampBox(gWheel, 0, 7, 7, 7, 8, 8, P.ironDark, MAT_IRON);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      if (Math.hypot(dy, dz) <= 6.8) {
        clampBox(gWheel, 2, 8 + dy, 8 + dz, 5, 8 + dy, 8 + dz, P.sandstone, MAT_STONE);
      }
    }
  }

  const gSign = new VoxelCraftGrid(18, 17, 6, { voxelSizeMeters: VS });
  clampBox(gSign, 8, 12, 2, 9, 15, 3, P.ironDark, MAT_IRON);
  clampBox(gSign, 2, 2, 2, 15, 11, 3, P.copperDark, MAT_FORGED);
  clampBox(gSign, 3, 3, 1, 14, 10, 4, P.copperBrightFlat, MAT_FORGED);
  clampBox(gSign, 5, 5, 1, 12, 8, 4, P.ironSteel, MAT_IRON);
  clampBox(gSign, 7, 6, 1, 10, 7, 4, P.brassFlat, MAT_BRASS);

  const bellowsPos = toLocal(133, FLOOR_Y + 12, 61);
  const wheelPos = toLocal(52, FLOOR_Y + 12, 64);
  const signPos = toLocal(MID_X + 24, FLOOR_Y + 42, D_WALL + 12.5);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(bellowsPos) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(wheelPos) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze(signPos) }),
  ]);

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    waterBasin: WATER_BASIN,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dwarven_basalt_plinth_and_copper_furnace_base',
  });

  const handle = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  shiftHandleY(handle, MIN_Y);

  const bellowsNode = buildKineticChild(BELLOWS_NODE, gBellows, 0, 4.5, 0, bellowsPos, lodLevel);
  const wheelNode = buildKineticChild(WHEEL_NODE, gWheel, 0, 7.5, 0, wheelPos, lodLevel);
  const signNode = buildKineticChild(SIGN_NODE, gSign, 0, 12.5, 0, signPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(bellowsNode, wheelNode, signNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// Reconciled 10-socket union (`la25` primary + `p4s2` legacy)
const PRIMARY_LA25_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1875 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2875 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1875 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0434, y: 0, z: 0.0844 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0434, y: 0, z: -0.6656 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0434, y: 0, z: 0.0844 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.0987 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.7987 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.0987 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.6, z: 1.625 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.625, y: 0.6, z: 1.625 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0.6, z: 1.625 }), yaw: 3.1416 }) }),
]);

const LEGACY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({ id: 'dwarf_anvil_forge_socket', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0, z: 0.75 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.75, z: 0.0625 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0, z: 1.0 }) }) }),
  Object.freeze({ id: 'copper_blast_furnace_socket', kind: 'station', part: BELLOWS_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 1.75, y: 0, z: -1.25 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1875, y: 0.75, z: -1.875 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: -1.0 }) }) }),
  Object.freeze({ id: 'smithy_rest_stool_socket', kind: 'seat', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0, z: 2.4375 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.9375, y: 0.4375, z: 2.4375 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: 2.625 }) }) }),
  Object.freeze({ id: 'smithy_weapon_rack_socket', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.25, y: 0, z: -1.125 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -3.75, y: 0.75, z: -1.125 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: -1.125 }) }) }),
  Object.freeze({ id: 'rune_pillar_light_socket', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0, z: 4.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 1.375, z: 4.0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0, z: 4.75 }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_LA25_SOCKETS, ...LEGACY_P4S2_SOCKETS]);

// Multi-Storage-Port Union Sum Law: supply_storage_chest (12) + smithy_weapon_rack (16) = 28
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'smithy_tool_and_ore_rack', slots: 28 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.2875]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0434, 0, -0.6656]), domain: 'smithing' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0434, 0, -0.7987]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([-2.625, 0.6, 1.625]) }),
    Object.freeze({ id: 'dwarf_anvil_station', kind: 'station', domain: 'blacksmithing', socket: 'dwarf_anvil_forge_socket', at: Object.freeze([-1.375, 0.75, 0.0625]) }),
    Object.freeze({ id: 'copper_furnace_station', kind: 'station', domain: 'smelting', node: BELLOWS_NODE, socket: 'copper_blast_furnace_socket', at: Object.freeze([2.1875, 0.75, -1.875]) }),
    Object.freeze({ id: 'smithy_rest_stool', kind: 'seat', socket: 'smithy_rest_stool_socket', at: Object.freeze([-1.9375, 0.4375, 2.4375]) }),
    Object.freeze({ id: 'smithy_weapon_rack', kind: 'storage', slots: 16, accepts: Object.freeze(['ingot', 'ore', 'weapon', 'tool']), socket: 'smithy_weapon_rack_socket', at: Object.freeze([-3.75, 0.75, -1.125]) }),
    Object.freeze({ id: 'rune_pillar_beacon', kind: 'light', socket: 'rune_pillar_light_socket', at: Object.freeze([-1.125, 1.375, 4.0]) }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7376,10.675,9.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.8126,"z":0,"hx":1.9637,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.0037,"z":0,"hx":1.7726,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.8307,0,0],[1.1174,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.8126,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.0037,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.1147,"z":0,"hx":1.6616,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.7016,"z":0,"hx":2.0748,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.2839,0,0],[0.6642,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.1147,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.7016,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolvedId, ctx);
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
    handle.fluidContainers = fluidContainers;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
