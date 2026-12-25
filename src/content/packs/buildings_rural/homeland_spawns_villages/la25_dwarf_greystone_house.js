/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_dwarf_greystone_house.js
 * Unified Single Gold Version (Batch L2-Arch #23) — Capital & Homeland Dwarf House:
 * `c6_homeland_dwarf_greystone_house` (Greystone Quarryman Dwelling / 灰岩矿屋).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `foliage`,
 *   `fabric`, `emissive_lamp`, `emissive_rune`).
 * - Orthogonal face-tangent Copperanvil granite ashlar (`plane: 'xy'|'zy'|'xz'`) with high
 *   architectural contrast: deep cyclopean plinth (`minY = -0.875m`), coursed blue-grey 1F
 *   and lighter highland-grey 2F ashlar, alternating light-granite beveled corner quoins &
 *   bronze-riveted corner plates, octagonal-arched portal with carved pickaxe + glowing
 *   amber dwarf-rune stone lintel, stepped gable slate roof with patinated bronze ridge
 *   spine & verdigris crest blocks, massive right-gable granite fireplace with continuous
 *   hollow open copper-capped chimney flue, and 4 attic louver dormers.
 * - 100% dry closed-shell front-right granite ore-wash trough with cast-brass rainwater
 *   spout (`fluidContainers` + `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - Zero occluded glass panes (`0/20`): forged-iron cross-mullions flush at outer face,
 *   apertures cleared `>= 3` vox past inner wall face (and left attic gable cut strictly
 *   after roof assembly), `glassPanes` seated cleanly in empty air at `d = -2.5` with warm
 *   golden forge-hearth interior glow.
 * - Zero floating/dropped/window-blocking cloth (`0/8`, `0.00 vox` pin gap): 8 dwarf clan
 *   banners mounted strictly onto solid stepped piers via forged-iron crossbars + brass
 *   collars at `t = -0.4, 0, +0.4`, vertical centers `gy = rodY - banH * 0.5`.
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`dwarf_house_front_door`,
 *   `dwarf_house_porch_lantern`, `dwarf_house_vent_vane`), reconciled 12-socket union
 *   (`la25 + p4s2`) with exact `storageProfile.slots = 28` (`12 + 16`), and frozen 10-field
 *   pure-data `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_dwarf_greystone_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 216;
const D = 164;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const F2_Y = 64; // Story 1 clear height 14..62 (48 cells = 3.0m), slab 62..64
const PLATE = 114; // Story 2 clear height 64..112 (48 cells = 3.0m)
const RIDGE_RISE = 46; // Slate roof ridge at y = 160

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const DOOR_NODE = 'dwarf_house_front_door';
const LANTERN_NODE = 'dwarf_house_porch_lantern';
const VANE_NODE = 'dwarf_house_vent_vane';

const r4 = (n) => Math.round(n * 10000) / 10000;
const H1_M = r4((F2_Y - GRADE - 2) * VS);
const H2_M = r4((PLATE - F2_Y - 2) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dwarf_ore_wash_trough',
    kind: 'granite_ore_wash_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 308,
    spillRimY: 0.875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dwarf_ore_wash_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 3.4688, y: 0.875, z: 3.2188 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
      Object.freeze({
        id: 'dwarf_ore_wash_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 3.4688, y: 1.0625, z: 3.1563 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'dwarf_ore_wash_trough_source',
    kind: 'spout_inlet',
    containerId: 'dwarf_ore_wash_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: 3.4688, y: 1.125, z: 3.1563 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.9375,
  depthM: 8.625,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'octagonal_arch_porch_and_trough_facade',
      planeCoordM: 4.3125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'bronze_riveted_granite_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ore_yard_rear_arch_facade',
      planeCoordM: -4.3125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'bronze_riveted_granite_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'stepped_buttress_west_gable',
      planeCoordM: -5.4688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'bronze_riveted_granite_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'copper_capped_hearth_chimney_east_gable',
      planeCoordM: 5.4688,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'bronze_riveted_granite_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'front_iron_door',
      portId: 'front_iron_door',
      role: 'octagonal_dwarf_iron_door_portal',
      at: Object.freeze([-0.125, 0.0625, 2.5625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.125,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'dwarf_house_legacy_threshold_door',
      at: Object.freeze([0, 0, 4.1625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.125,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_dwarf_greystone_house',
      minX: -5.4688,
      maxX: 5.4688,
      minZ: -4.3125,
      maxZ: 4.3125,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'cyclopean_copperanvil_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'dwarf_cyclopean_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dwarf_coursed_greystone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_greystone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.25, 6.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_dwarf_porch_lantern',
      kind: 'hanging_mining_lantern',
      at: Object.freeze([-0.125, 2.5625, 3.5]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_dwarf_ridge_vane',
      kind: 'weathervane',
      at: Object.freeze([-0.125, 9.4375, -0.4375]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.4375,
    }),
    Object.freeze({
      id: 'fix_dwarf_trough_spout',
      kind: 'fluid_spout',
      at: Object.freeze([3.4688, 1.125, 3.1563]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 1.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰岩矿屋',
  nameEn: 'Greystone Quarryman Dwelling',
  shortName: 'dwarf_greystone_house',
  category: 'building',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: ORIGIN_Y,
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

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const tones = [shiftHex(hex, -14), shiftHex(hex, -5), hex, shiftHex(hex, 13)];
  const mortar = shiftHex(hex, -22);
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 8);
      const rz = Math.floor(z / 8);
      if (x % 8 === 0 || z % 8 === 0) return mortar;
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

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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

function createGridMapper(occ) {
  const yShift = ORIGIN_Y;
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + yShift),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(yShift),
  };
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
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: r4(buf.bounds.min.x + dx),
          y: r4(buf.bounds.min.y + dy),
          z: r4(buf.bounds.min.z + dz),
        },
        max: {
          x: r4(buf.bounds.max.x + dx),
          y: r4(buf.bounds.max.y + dy),
          z: r4(buf.bounds.max.z + dz),
        },
      };
    }
  }
  return buffers;
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 6);
  const xMax = mapper.toX(B - 6);
  const xSplit = mapper.toX(MID + 4);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);
  const f1Y = mapper.toY(GRADE);
  const f2Y = mapper.toY(F2_Y);

  return Object.freeze({
    floors: Object.freeze([0, 1]),
    storyHeightsMeters: Object.freeze([H1_M, H2_M]),
    fluidContainers,
    fluidSources,
    rooms: Object.freeze([
      Object.freeze({
        id: 'miner_prep_and_hearth_hall',
        name: '一层矿石整备与壁炉起居厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f1Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: r4(f1Y + H1_M), z: zMax }),
        }),
        features: Object.freeze([
          'hollow_gable_stone_fireplace',
          'ore_specimen_rack',
          'stone_and_oak_dining_table',
          'timber_stone_staircase',
        ]),
      }),
      Object.freeze({
        id: 'dwarf_bedroom_chamber',
        name: '二层矮人石木卧室',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f2Y, z: zMin }),
          max: Object.freeze({ x: xSplit, y: r4(f2Y + H2_M), z: zMax }),
        }),
        features: Object.freeze(['oak_bedstead', 'iron_bound_chest', 'stairwell_balustrade']),
      }),
      Object.freeze({
        id: 'drafting_and_ledger_loft',
        name: '二层绘图算账阁',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xSplit, y: f2Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: r4(f2Y + H2_M), z: zMax }),
        }),
        features: Object.freeze(['sloped_drafting_desk', 'mineral_ledger_shelves']),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_octagonal_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(D_WALL) }),
        widthM: r4(22 * VS),
        heightM: r4(34 * VS),
      }),
      Object.freeze({
        id: 'rear_ore_yard_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(C) }),
        widthM: r4(16 * VS),
        heightM: r4(28 * VS),
      }),
      Object.freeze({
        id: 'upper_partition_doorway',
        face: 'interior',
        position: Object.freeze({ x: xSplit, y: f2Y, z: mapper.toZ(MIDZ + 12) }),
        widthM: r4(16 * VS),
        heightM: r4(30 * VS),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'miner_hall_stair',
        fromFloor: 0,
        toFloor: 1,
        start: Object.freeze({ x: mapper.toX(A + 12), y: f1Y, z: mapper.toZ(C + 16) }),
        end: Object.freeze({ x: mapper.toX(A + 58), y: f2Y, z: mapper.toZ(C + 16) }),
        widthM: r4(14 * VS),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => r4((x - MID) * VS),
  toY: (y) => r4((y - GRADE) * VS),
  toZ: (z) => r4((z - MIDZ) * VS),
});

/**
 * Zero-Occlusion Dwarf Stone Window Builder (Skill 24 v1.8):
 * Beveled stone frame first -> clear full cavity >= 3 vox past inner wall face ->
 * forged-iron cross-mullion strictly at outer face -> glassPane seated in empty air at d = -2.5.
 */
function addDwarfStoneWindow(g, face, plane, uCenter, vBase, halfW, winH, m, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const vMid = Math.floor((vBase + vTop) * 0.5);

  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    // Outer beveled dwarf stone sill, heavy lintel & jambs
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 1, plane + dir * 4, m.trimStone, MAT_ASHLAR);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 4, m.trimStone, MAT_ASHLAR);
    g.box(u0 - 2, vBase, plane + dir * 1, u0 + 1, vTop, plane + dir * 3, m.trimStone, MAT_ASHLAR);
    g.box(u1 - 1, vBase, plane + dir * 1, u1 + 2, vTop, plane + dir * 3, m.trimStone, MAT_ASHLAR);
    // Bronze corner studs on stone lintel
    g.box(u0 - 1, vTop, plane + dir * 4, u0 + 1, vTop + 2, plane + dir * 4, m.bronzeTrim, MAT_BRASS);
    g.box(u1 - 1, vTop, plane + dir * 4, u1 + 1, vTop + 2, plane + dir * 4, m.bronzeTrim, MAT_BRASS);
    // Deep recessed cutout strictly through thick greystone wall (>= 3 vox past inner face!)
    const zMin = Math.min(plane - dir * 8, plane + dir * 2);
    const zMax = Math.max(plane - dir * 8, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zMin, u1 - 2, vTop - 2, zMax);
    // Forged-iron cross-mullion strictly at outer face (plane + dir * 1)
    g.box(uCenter, vBase + 2, plane + dir * 1, uCenter, vTop - 2, plane + dir * 1, m.forgedIron, MAT_FORGED);
    g.box(u0 + 2, vMid, plane + dir * 1, u1 - 2, vMid, plane + dir * 1, m.forgedIron, MAT_FORGED);
    // Seat glassPane cleanly inside empty air at plane - dir * 2.5
    glassRecords.push({
      face,
      rotY: dir > 0 ? 0 : Math.PI,
      x: uCenter + 0.5,
      y: (vBase + vTop + 1) * 0.5,
      z: plane - dir * 2.5 + 0.5,
      w: r4((halfW * 2 - 5) * VS),
      h: r4((winH - 5) * VS),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 1, u1 + 2, m.trimStone, MAT_ASHLAR);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 3, u1 + 2, m.trimStone, MAT_ASHLAR);
    g.box(plane + dir * 1, vBase, u0 - 2, plane + dir * 3, vTop, u0 + 1, m.trimStone, MAT_ASHLAR);
    g.box(plane + dir * 1, vBase, u1 - 1, plane + dir * 3, vTop, u1 + 2, m.trimStone, MAT_ASHLAR);
    g.box(plane + dir * 4, vTop, u0 - 1, plane + dir * 4, vTop + 2, u0 + 1, m.bronzeTrim, MAT_BRASS);
    g.box(plane + dir * 4, vTop, u1 - 1, plane + dir * 4, vTop + 2, u1 + 1, m.bronzeTrim, MAT_BRASS);
    const xMin = Math.min(plane - dir * 8, plane + dir * 2);
    const xMax = Math.max(plane - dir * 8, plane + dir * 2);
    g.clearBox(xMin, vBase + 2, u0 + 2, xMax, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, m.forgedIron, MAT_FORGED);
    g.box(plane + dir * 1, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, m.forgedIron, MAT_FORGED);
    glassRecords.push({
      face,
      rotY: dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      x: plane - dir * 2.5 + 0.5,
      y: (vBase + vTop + 1) * 0.5,
      z: uCenter + 0.5,
      w: r4((halfW * 2 - 5) * VS),
      h: r4((winH - 5) * VS),
    });
  }
}

function addCopperMinerLantern(g, x, yTop, z, dropCells, m) {
  g.box(x, yTop - dropCells, z, x, yTop, z, m.forgedIron, MAT_FORGED);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, m.bronzeTrim, MAT_BRASS);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, m.bronzeTrim, MAT_BRASS);
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, m.warmLamp, MAT_LAMP);
}

/**
 * Pure semantic pitched slate gable roof builder (replaces raw `lockRoof` to guarantee 0 `matte_voxel`!).
 */
function buildSemanticPitchedSlateRoof(g, m) {
  const over = 8;
  const rX0 = A - over;
  const rX1 = B + over;
  const halfZ = Math.floor((D_WALL - C) / 2) + over; // 56
  const ridgeY = PLATE + RIDGE_RISE;

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE + Math.round(t * RIDGE_RISE);
    const tileFn = (dz % 4 === 0) ? m.slateDark : m.slateSlab;
    for (const z of [MIDZ - dz, MIDZ + dz]) {
      // Heavy stepped dwarf slate roof shell
      g.box(rX0, roofY - 1, z, rX1, roofY + 1, z, tileFn, MAT_TILE);
      // Heavy beveled bronze-edged gable verge stones on West & East ends
      g.box(rX0, roofY - 1, z, rX0 + 2, roofY + 2, z, m.trimStone, MAT_ASHLAR);
      g.box(rX1 - 2, roofY - 1, z, rX1, roofY + 2, z, m.trimStone, MAT_ASHLAR);
      // Fill West & East gable stone tympanum walls inside C..D_WALL
      if (roofY > PLATE + 1 && z >= C && z <= D_WALL) {
        g.box(A, PLATE + 1, z, A + 5, roofY - 1, z, m.upperStoneZY, MAT_ASHLAR);
        g.box(B - 5, PLATE + 1, z, B, roofY - 1, z, m.upperStoneZY, MAT_ASHLAR);
      }
    }
  }
  // Exposed dark-oak rafter tails & stone eave corbels under Front & Rear overhangs
  for (let rx = A; rx <= B; rx += 12) {
    g.box(rx - 1, PLATE - 2, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + over - 1, m.darkOak, MAT_TIMBER);
    g.box(rx - 1, PLATE - 2, C - over + 1, rx + 1, PLATE - 1, C - 1, m.darkOak, MAT_TIMBER);
  }
  // Raised patinated bronze ridge spine with verdigris copper geometric crest blocks
  g.box(A - 10, ridgeY - 1, MIDZ - 3, B + 10, ridgeY + 3, MIDZ + 3, m.bronzeTrim, MAT_BRASS);
  for (let rx = A; rx <= B; rx += 16) {
    g.box(rx - 2, ridgeY + 3, MIDZ - 2, rx + 2, ridgeY + 6, MIDZ + 2, m.copperCap, MAT_TILE);
  }
}

function buildDwarfKineticSubmeshes(m, doorPivot, lanternPivot, vanePivot, finishOpts) {
  // 1. Heavy iron-strapped oak front door leaf (`dwarf_house_front_door`)
  const dg = new VoxelCraftGrid(24, 34, 6, { voxelSizeMeters: VS });
  dg.box(2, 1, 2, 19, 31, 4, m.darkOak, MAT_TIMBER);
  dg.box(3, 2, 1, 18, 30, 1, m.oakPlank, MAT_TIMBER);
  for (const hy of [6, 16, 25]) {
    dg.box(2, hy, 1, 19, hy + 1, 4, m.forgedIron, MAT_FORGED);
  }
  dg.box(16, 14, 1, 17, 17, 5, m.bronzeTrim, MAT_BRASS);
  const doorSub = finish(DOOR_NODE, dg, finishOpts, { groundOffsetY: 0 });
  const doorOcc = measureOccupied(dg);
  const doorBufs = shiftBuffers(
    doorSub.object3D?.buffers || [],
    -(2.5 - doorOcc.cx) * VS,
    -(1.0 - doorOcc.minY) * VS,
    -(3.0 - doorOcc.cz) * VS
  );

  // 2. Patinated copper-caged swinging porch lantern (`dwarf_house_porch_lantern`, compact chain clearing rune lintel)
  const lg = new VoxelCraftGrid(12, 16, 12, { voxelSizeMeters: VS });
  const lcx = 6;
  const lcz = 6;
  lg.box(lcx, 12, lcz, lcx, 14, lcz, m.forgedIron, MAT_FORGED);
  lg.box(lcx - 2, 10, lcz - 2, lcx + 2, 11, lcz + 2, m.bronzeTrim, MAT_BRASS);
  lg.box(lcx - 3, 9, lcz - 3, lcx + 3, 9, lcz + 3, m.copperCap, MAT_TILE);
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    lg.box(lcx + ox, 4, lcz + oz, lcx + ox, 8, lcz + oz, m.forgedIron, MAT_FORGED);
  }
  lg.box(lcx - 1, 5, lcz - 1, lcx + 1, 8, lcz + 1, m.warmLamp, MAT_LAMP);
  lg.box(lcx - 2, 3, lcz - 2, lcx + 2, 4, lcz + 2, m.bronzeTrim, MAT_BRASS);
  const lanternSub = finish(LANTERN_NODE, lg, finishOpts, { groundOffsetY: 0 });
  const lanternOcc = measureOccupied(lg);
  const lanternBufs = shiftBuffers(
    lanternSub.object3D?.buffers || [],
    -(lcx + 0.5 - lanternOcc.cx) * VS,
    -(14.5 - lanternOcc.minY) * VS,
    -(lcz + 0.5 - lanternOcc.cz) * VS
  );

  // 3. Rotating bronze pickaxe-and-anvil ridge weathervane (`dwarf_house_vent_vane`)
  const vg = new VoxelCraftGrid(20, 18, 8, { voxelSizeMeters: VS });
  const vcx = 10;
  const vcz = 4;
  vg.box(vcx, 1, vcz, vcx, 14, vcz, m.forgedIron, MAT_FORGED);
  vg.box(vcx - 1, 2, vcz - 1, vcx + 1, 3, vcz + 1, m.bronzeTrim, MAT_BRASS);
  // Horizontal weathervane arrow shaft + pickaxe head + tail fin
  vg.box(3, 10, vcz, 17, 11, vcz, m.bronzeTrim, MAT_BRASS);
  vg.box(15, 8, vcz, 17, 13, vcz, m.copperCap, MAT_TILE);
  vg.box(3, 9, vcz, 6, 12, vcz, m.bronzeBright, MAT_BRASS);
  vg.box(vcx - 1, 14, vcz - 1, vcx + 1, 16, vcz + 1, m.bronzeBright, MAT_BRASS);
  const vaneSub = finish(VANE_NODE, vg, finishOpts, { groundOffsetY: 0 });
  const vaneOcc = measureOccupied(vg);
  const vaneBufs = shiftBuffers(
    vaneSub.object3D?.buffers || [],
    -(vcx + 0.5 - vaneOcc.cx) * VS,
    -(1.0 - vaneOcc.minY) * VS,
    -(vcz + 0.5 - vaneOcc.cz) * VS
  );

  return [
    Object.freeze({
      name: DOOR_NODE,
      position: Object.freeze([...doorPivot]),
      rotation: Object.freeze([0, 0, 0]),
      scale: Object.freeze([1, 1, 1]),
      buffers: doorBufs,
      children: Object.freeze([]),
    }),
    Object.freeze({
      name: LANTERN_NODE,
      position: Object.freeze([...lanternPivot]),
      rotation: Object.freeze([0, 0, 0]),
      scale: Object.freeze([1, 1, 1]),
      buffers: lanternBufs,
      children: Object.freeze([]),
    }),
    Object.freeze({
      name: VANE_NODE,
      position: Object.freeze([...vanePivot]),
      rotation: Object.freeze([0, 0, 0]),
      scale: Object.freeze([1, 1, 1]),
      buffers: vaneBufs,
      children: Object.freeze([]),
    }),
  ];
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const m = {
    plinthXY: makeOrthoAshlar(0x464b52, 'xy', 7, 16),
    plinthZY: makeOrthoAshlar(0x464b52, 'zy', 7, 16),
    plinthXZ: makeOrthoAshlar(0x525861, 'xz', 8, 8),
    plinthGranite: paint('ashlar', 0x454a52),
    wallXY: makeOrthoAshlar(0x666d76, 'xy', 7, 16),
    wallZY: makeOrthoAshlar(0x666d76, 'zy', 7, 16),
    upperStoneXY: makeOrthoAshlar(0x767e88, 'xy', 7, 16),
    upperStoneZY: makeOrthoAshlar(0x767e88, 'zy', 7, 16),
    trimStone: paint('ashlar', 0x9ea5ae),
    quoinStone: paint('ashlar', 0x8d949e),
    jointStone: paint('ashlar', 0x353940),
    chimneyXY: makeOrthoAshlar(0x555b63, 'xy', 6, 14),
    chimneyZY: makeOrthoAshlar(0x555b63, 'zy', 6, 14),
    moss: paint('thatch', 0x486446),
    bronzeTrim: paint('metal', 0xb68646),
    bronzeBright: paint('metal', 0xd6a856),
    copperCap: paint('tile', 0x4c8577),
    forgedIron: paint('metal', 0x2b3038),
    slateSlab: paint('tile', 0x3b4450),
    slateDark: paint('tile', 0x2c343e),
    darkOak: paint('timber', 0x563925),
    oakPlank: paint('timber', 0x7a563a),
    oreGold: paint('metal', 0xd1a447),
    oreIron: paint('metal', 0x808b97),
    warmLamp: (x, y, z) => (((x + z) & 1) === 0 ? 0xffd274 : 0xf2a944),
    hearthGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xff9236 : 0xff6d24),
    runeGlow: (x, y, z) => (((x + y) & 1) === 0 ? 0xffb84d : 0xffe08a),
  };

  // 1. Deep Cyclopean Granite Plinth Grounded Solid to gy = 0
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, m.plinthXY, MAT_STONE);
  g.box(A - 6, 0, C - 6, A - 4, GRADE, D_WALL + 6, m.plinthZY, MAT_STONE);
  g.box(B + 4, 0, C - 6, B + 6, GRADE, D_WALL + 6, m.plinthZY, MAT_STONE);
  // Subtle damp moss along lower granite plinth seam
  for (let mx = A - 5; mx <= B + 5; mx += 8) {
    g.box(mx, GRADE - 2, D_WALL + 6, mx + 2, GRADE - 1, D_WALL + 6, m.moss, MAT_FOLIAGE);
    g.box(mx, GRADE - 2, C - 6, mx + 2, GRADE - 1, C - 6, m.moss, MAT_FOLIAGE);
  }
  // Front stone porch landing & stepped granite approach grounded to gy = 0
  g.box(MID - 26, 0, D_WALL + 4, MID + 26, GRADE, D_WALL + 18, m.plinthXY, MAT_STONE);
  g.box(MID - 26, GRADE, D_WALL + 4, MID + 26, GRADE, D_WALL + 18, m.plinthXZ, MAT_ASHLAR);
  g.box(MID - 18, 0, D_WALL + 18, MID + 18, GRADE - 5, D_WALL + 23, m.plinthXY, MAT_STONE);
  g.box(MID - 18, GRADE - 5, D_WALL + 18, MID + 18, GRADE - 5, D_WALL + 23, m.trimStone, MAT_ASHLAR);
  g.box(MID - 14, 0, D_WALL + 23, MID + 14, GRADE - 9, D_WALL + 27, m.plinthXY, MAT_STONE);
  g.box(MID - 14, GRADE - 9, D_WALL + 23, MID + 14, GRADE - 9, D_WALL + 27, m.trimStone, MAT_ASHLAR);
  // Rear ore-cart stone pad grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, m.plinthXY, MAT_STONE);
  g.box(MID - 20, GRADE, C - 14, MID + 20, GRADE, C - 4, m.plinthXZ, MAT_ASHLAR);
  // Right gable chimney masonry foundation pad grounded solid to gy = 0
  g.box(B - 10, 0, MIDZ - 14, B + 12, GRADE, MIDZ + 14, m.plinthZY, MAT_STONE);

  // 1B. DRY CLOSED-SHELL FRONT-RIGHT GRANITE ORE-WASH TROUGH (`0` water voxels, watertight!)
  // x = B - 32 .. B - 6 (148..174), z = D_WALL + 4 .. D_WALL + 16 (132..144), y = 0 .. GRADE + 14 (28)
  const trX0 = B - 32;
  const trX1 = B - 6;
  const trZ0 = D_WALL + 4;
  const trZ1 = D_WALL + 16;
  const trMidX = Math.floor((trX0 + trX1) * 0.5); // 161
  const trMidZ = Math.floor((trZ0 + trZ1) * 0.5); // 138
  g.box(trX0, 0, trZ0, trX1, GRADE + 14, trZ1, m.plinthXY, MAT_STONE);
  g.box(trX0, GRADE + 13, trZ0, trX1, GRADE + 14, trZ1, m.trimStone, MAT_ASHLAR);
  // Carve dry watertight open-top basin cavity (solid 3-vox walls + solid 4-vox bottom!)
  g.clearBox(trX0 + 3, GRADE + 4, trZ0 + 3, trX1 - 3, GRADE + 15, trZ1 - 3);
  // Bronze iron band & cast-brass rainwater spout inlet projecting above trough
  g.box(trX0 - 1, GRADE + 9, trZ0 + 2, trX1 + 1, GRADE + 10, trZ1 + 1, m.bronzeTrim, MAT_BRASS);
  g.clearBox(trX0 + 3, GRADE + 8, trZ0 + 3, trX1 - 3, GRADE + 15, trZ1 - 3);
  g.box(trMidX - 1, GRADE + 17, D_WALL + 1, trMidX + 1, GRADE + 19, trMidZ, m.bronzeTrim, MAT_BRASS);
  g.box(trMidX - 1, GRADE + 16, trMidZ - 1, trMidX + 1, GRADE + 18, trMidZ, m.copperCap, MAT_TILE);

  // 2. Main 2-Story Thick Orthogonal Greystone Masonry Shell (6-cell walls)
  g.box(A, GRADE, C, B, F2_Y, D_WALL, m.wallXY, MAT_ASHLAR);
  g.box(A, GRADE, C, A + 5, F2_Y, D_WALL, m.wallZY, MAT_ASHLAR);
  g.box(B - 5, GRADE, C, B, F2_Y, D_WALL, m.wallZY, MAT_ASHLAR);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, m.upperStoneXY, MAT_ASHLAR);
  g.box(A, F2_Y + 1, C, A + 5, PLATE, D_WALL, m.upperStoneZY, MAT_ASHLAR);
  g.box(B - 5, F2_Y + 1, C, B, PLATE, D_WALL, m.upperStoneZY, MAT_ASHLAR);

  // Carve full 2-story walkable interior
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, F2_Y - 3, D_WALL - 6);
  g.clearBox(A + 6, F2_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);
  // Floor 1 dressed stone floor & Floor 2 heavy oak plank slab
  g.box(A + 6, GRADE, C + 6, B - 6, GRADE, D_WALL - 6, m.plinthXZ, MAT_ASHLAR);
  g.box(A + 6, F2_Y - 2, C + 6, B - 6, F2_Y, D_WALL - 6, m.oakPlank, MAT_TIMBER);

  // 3. Four-Sided Wall Frames, Stepped Granite Buttresses & Bronze-Riveted Corner Quoins
  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  const longPiers = [A + 4, A + 42, B - 42, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, m.trimStone, MAT_ASHLAR);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, m.trimStone, MAT_ASHLAR);
    stamp(A, F2_Y, 0, B, F2_Y, 5, m.bronzeTrim, MAT_BRASS);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, m.trimStone, MAT_ASHLAR);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 4, stone: m.plinthXY, trim: m.trimStone });
      steppedPier(stamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 3, stone: m.wallXY, trim: m.trimStone });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, m.trimStone, MAT_ASHLAR);
    stamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, m.trimStone, MAT_ASHLAR);
    stamp(C, F2_Y, 0, D_WALL, F2_Y, 5, m.bronzeTrim, MAT_BRASS);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, m.trimStone, MAT_ASHLAR);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 4, stone: m.plinthZY, trim: m.trimStone });
      steppedPier(stamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 3, stone: m.wallZY, trim: m.trimStone });
    }
  }

  // Alternating chiseled granite corner quoins & bronze-riveted corner plates at all 4 building corners
  for (const [qx, qz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    const sx = qx === A ? -3 : 1;
    const sz = qz === C ? -3 : 1;
    for (let qy = GRADE + 6; qy <= PLATE - 8; qy += 14) {
      g.box(qx + sx, qy, qz + sz, qx + sx + 2, qy + 5, qz + sz + 2, m.bronzeTrim, MAT_BRASS);
      g.box(qx + sx + 1, qy + 2, qz + sz + 1, qx + sx + 1, qy + 3, qz + sz + 1, m.forgedIron, MAT_FORGED);
    }
  }

  // 4. Front Octagonal-Arched Portal + Carved Pickaxe & Glowing Rune Lintel + Grounded Porch
  g.clearBox(MID - 11, GRADE + 1, D_WALL - 8, MID + 11, GRADE + 34, D_WALL + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: m.trimStone,
    joint: m.jointStone,
    key: m.bronzeTrim,
  });
  // Carved dwarf pickaxe & glowing amber rune relief on heavy stone lintel above doorway
  g.box(MID - 16, GRADE + 38, D_WALL + 2, MID + 16, GRADE + 45, D_WALL + 5, m.trimStone, MAT_ASHLAR);
  g.box(MID - 1, GRADE + 39, D_WALL + 5, MID + 1, GRADE + 44, D_WALL + 6, m.bronzeTrim, MAT_BRASS);
  g.box(MID - 9, GRADE + 42, D_WALL + 5, MID + 9, GRADE + 43, D_WALL + 6, m.forgedIron, MAT_FORGED);
  g.box(MID - 11, GRADE + 40, D_WALL + 5, MID - 8, GRADE + 42, D_WALL + 6, m.forgedIron, MAT_FORGED);
  g.box(MID + 8, GRADE + 40, D_WALL + 5, MID + 11, GRADE + 42, D_WALL + 6, m.forgedIron, MAT_FORGED);
  // Subtle recessed glowing dwarf runes flanking the pickaxe emblem
  for (const rx of [MID - 13, MID + 13]) {
    g.box(rx, GRADE + 40, D_WALL + 5, rx, GRADE + 43, D_WALL + 5, m.runeGlow, MAT_RUNE);
  }
  // Open right door leaf static inside jamb (left leaf is separable kinetic `dwarf_house_front_door`!)
  g.box(MID + 10, GRADE + 1, D_WALL - 13, MID + 12, GRADE + 30, D_WALL - 2, m.darkOak, MAT_TIMBER);
  for (const hy of [GRADE + 8, GRADE + 22]) {
    g.box(MID + 9, hy, D_WALL - 11, MID + 13, hy + 2, D_WALL - 3, m.forgedIron, MAT_FORGED);
  }
  // Grounded dwarf porch stone piers & riveted copper-trimmed slate canopy
  for (const px of [MID - 22, MID + 22]) {
    g.box(px - 3, 0, D_WALL + 12, px + 3, GRADE + 12, D_WALL + 18, m.plinthXY, MAT_STONE);
    g.box(px - 2, GRADE + 12, D_WALL + 13, px + 2, F2_Y - 8, D_WALL + 17, m.wallXY, MAT_ASHLAR);
    g.box(px - 3, F2_Y - 10, D_WALL + 12, px + 3, F2_Y - 7, D_WALL + 18, m.bronzeTrim, MAT_BRASS);
  }
  g.box(MID - 25, F2_Y - 9, D_WALL + 11, MID + 25, F2_Y - 5, D_WALL + 19, m.trimStone, MAT_ASHLAR);
  g.box(MID - 26, F2_Y - 6, D_WALL + 19, MID + 26, F2_Y - 5, D_WALL + 20, m.copperCap, MAT_TILE);
  for (let i = 0; i < 8; i += 1) {
    g.box(MID - 26, F2_Y - 5 + i, D_WALL + 1, MID + 26, F2_Y - 4 + i, D_WALL + 20 - i * 2, i % 2 === 0 ? m.slateSlab : m.slateDark, MAT_TILE);
  }

  // Rear ore-yard arched doorway
  g.clearBox(MID - 8, GRADE + 1, C - 7, MID + 8, GRADE + 28, C + 7);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 20,
    radius: 8,
    thickness: 3,
    depth: 4,
    stone: m.trimStone,
    joint: m.jointStone,
    key: m.bronzeTrim,
  });

  // 5. Heavy Semantic Slate-Slab Gable Roof + Bronze Ridge Spine & Attic Dormer Vents
  // Built BEFORE attic gable window so left attic window is cleanly cut with zero roof occlusion!
  buildSemanticPitchedSlateRoof(g, m);
  const ridgeY = PLATE + RIDGE_RISE;

  // Front & Rear Attic Dormer Louver Vents projecting cleanly from roof slopes (with warm attic glow behind!)
  for (const [dz, dir] of [[D_WALL - 10, 1], [C + 10, -1]]) {
    for (const dx of [MID - 32, MID + 32]) {
      g.box(dx - 8, PLATE + 8, dz - 6, dx + 8, PLATE + 24, dz + 6, m.upperStoneXY, MAT_ASHLAR);
      g.box(dx - 9, PLATE + 24, dz - 7, dx + 9, PLATE + 26, dz + 7, m.slateSlab, MAT_TILE);
      g.box(dx - 7, PLATE + 27, dz - 6, dx + 7, PLATE + 29, dz + 6, m.bronzeTrim, MAT_BRASS);
      g.clearBox(dx - 5, PLATE + 11, dz + dir * 2, dx + 5, PLATE + 21, dz + dir * 7);
      g.box(dx - 3, PLATE + 13, dz + dir * 1, dx + 3, PLATE + 17, dz + dir * 1, m.warmLamp, MAT_LAMP);
      g.box(dx - 5, PLATE + 15, dz + dir * 4, dx + 5, PLATE + 16, dz + dir * 5, m.forgedIron, MAT_FORGED);
      g.box(dx - 5, PLATE + 19, dz + dir * 4, dx + 5, PLATE + 20, dz + dir * 5, m.forgedIron, MAT_FORGED);
    }
  }

  // 6. Deep-Recessed Thick Stone-Framed Transparent Glass Windows (20 glass panes, ZERO occlusion!)
  const glassRecords = [];
  for (const wx of [A + 23, B - 23]) {
    addDwarfStoneWindow(g, 'front', D_WALL, wx, GRADE + 14, 7, 22, m, glassRecords);
  }
  for (const wx of [A + 23, MID, B - 23]) {
    addDwarfStoneWindow(g, 'front', D_WALL, wx, F2_Y + 12, 7, 22, m, glassRecords);
  }
  for (const wx of [A + 23, B - 23]) {
    addDwarfStoneWindow(g, 'rear', C, wx, GRADE + 14, 7, 22, m, glassRecords);
  }
  addDwarfStoneWindow(g, 'rear', C, MID - 24, GRADE + 14, 6, 20, m, glassRecords);
  for (const wx of [A + 23, MID, B - 23]) {
    addDwarfStoneWindow(g, 'rear', C, wx, F2_Y + 12, 7, 22, m, glassRecords);
  }
  for (const wz of [C + 20, D_WALL - 20]) {
    addDwarfStoneWindow(g, 'left', A, wz, GRADE + 14, 7, 22, m, glassRecords);
    addDwarfStoneWindow(g, 'left', A, wz, F2_Y + 12, 7, 22, m, glassRecords);
  }
  // Left attic gable window cut AFTER roof construction -> 100% clear!
  addDwarfStoneWindow(g, 'left', A, MIDZ, PLATE + 8, 7, 20, m, glassRecords);
  for (const wz of [C + 18, D_WALL - 18]) {
    addDwarfStoneWindow(g, 'right', B, wz, GRADE + 14, 6, 20, m, glassRecords);
    addDwarfStoneWindow(g, 'right', B, wz, F2_Y + 12, 6, 20, m, glassRecords);
  }

  // 7. RIGHT GABLE THICK STONE FIREPLACE & CONTINUOUS HOLLOW COPPER-CAPPED CHIMNEY
  const stackTop = ridgeY + 18; // 178
  g.box(B - 12, 0, MIDZ - 14, B + 10, GRADE + 28, MIDZ + 14, m.chimneyZY, MAT_ASHLAR);
  g.box(B - 13, GRADE + 26, MIDZ - 15, B + 11, GRADE + 29, MIDZ + 15, m.trimStone, MAT_ASHLAR);
  g.box(B - 7, GRADE + 29, MIDZ - 10, B + 10, PLATE + 10, MIDZ + 10, m.chimneyZY, MAT_ASHLAR);
  g.box(B - 6, PLATE + 11, MIDZ - 9, B + 9, stackTop - 7, MIDZ + 9, m.chimneyZY, MAT_ASHLAR);
  for (const cy of [PLATE + 14, ridgeY + 2]) {
    g.box(B - 7, cy, MIDZ - 10, B + 10, cy + 2, MIDZ + 10, m.bronzeTrim, MAT_BRASS);
  }
  for (const [px, pz] of [
    [B - 5, MIDZ - 8],
    [B + 6, MIDZ - 8],
    [B - 5, MIDZ + 6],
    [B + 6, MIDZ + 6],
  ]) {
    g.box(px, stackTop - 7, pz, px + 2, stackTop - 1, pz + 2, m.bronzeTrim, MAT_BRASS);
  }
  g.box(B - 8, stackTop - 1, MIDZ - 11, B + 11, stackTop + 1, MIDZ + 11, m.copperCap, MAT_TILE);
  g.box(B - 6, stackTop + 2, MIDZ - 9, B + 9, stackTop + 3, MIDZ + 9, m.bronzeTrim, MAT_BRASS);
  // Carve clean hollow hearth firebox + continuous hollow flue through top vents + glowing bed on hearth floor
  g.clearBox(B - 14, GRADE + 2, MIDZ - 8, B + 2, GRADE + 22, MIDZ + 8);
  g.clearBox(B - 2, GRADE + 2, MIDZ - 4, B + 5, stackTop - 2, MIDZ + 4);
  g.clearBox(B - 7, stackTop - 6, MIDZ - 5, B + 11, stackTop - 2, MIDZ + 5);
  g.clearBox(B - 3, stackTop - 6, MIDZ - 10, B + 6, stackTop - 2, MIDZ + 10);
  g.box(B - 8, GRADE + 1, MIDZ - 5, B - 2, GRADE + 3, MIDZ + 5, m.hearthGlow, MAT_LAMP);

  // 8. TRUE 2-STORY WALKABLE INTERIOR: F1 HEARTH HALL, STAIRS, F2 BEDROOM & DRAFTING LOFT
  for (const [ix, iz] of [
    [MID - 24, MIDZ - 16],
    [MID + 24, MIDZ - 16],
    [MID - 24, MIDZ + 16],
    [MID + 24, MIDZ + 16],
  ]) {
    g.box(ix - 2, GRADE + 1, iz - 2, ix + 2, F2_Y - 3, iz + 2, m.plinthGranite, MAT_ASHLAR);
    g.box(ix - 2, F2_Y + 1, iz - 2, ix + 2, PLATE - 2, iz + 2, m.darkOak, MAT_TIMBER);
  }
  // Interior timber-and-stone staircase inset >= 4 vox clear of rear wall windows (z = C+10..C+23)
  g.clearBox(A + 10, F2_Y - 3, C + 9, A + 60, F2_Y + 2, C + 25);
  const stairSteps = 22;
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = A + 12 + s * 2;
    const syTop = GRADE + 2 + Math.round(((s + 1) * (F2_Y - GRADE - 1)) / stairSteps);
    g.box(sx0, GRADE + 1, C + 10, sx0 + 2, syTop - 2, C + 23, m.chimneyXY, MAT_ASHLAR);
    g.box(sx0, syTop - 1, C + 10, sx0 + 2, syTop, C + 23, m.darkOak, MAT_TIMBER);
  }
  g.box(A + 10, F2_Y + 1, C + 25, A + 60, F2_Y + 11, C + 26, m.darkOak, MAT_TIMBER);
  g.box(A + 10, F2_Y + 11, C + 24, A + 60, F2_Y + 12, C + 27, m.bronzeTrim, MAT_BRASS);

  // Floor 1 furnishings: stone-and-oak dining table, benches, miner strongbox & west ore specimen rack
  g.box(MID - 16, GRADE + 1, MIDZ - 8, MID + 14, GRADE + 10, MIDZ + 8, m.plinthGranite, MAT_ASHLAR);
  g.box(MID - 18, GRADE + 10, MIDZ - 10, MID + 16, GRADE + 12, MIDZ + 10, m.oakPlank, MAT_TIMBER);
  g.box(MID - 14, GRADE + 1, MIDZ - 17, MID + 12, GRADE + 6, MIDZ - 13, m.darkOak, MAT_TIMBER);
  g.box(MID - 14, GRADE + 1, MIDZ + 13, MID + 12, GRADE + 6, MIDZ + 17, m.darkOak, MAT_TIMBER);
  // Iron-bound miner strongbox (East-North corner)
  g.box(B - 38, GRADE + 1, C + 14, B - 22, GRADE + 11, C + 24, m.darkOak, MAT_TIMBER);
  g.box(B - 38, GRADE + 9, C + 14, B - 22, GRADE + 11, C + 24, m.forgedIron, MAT_FORGED);
  g.box(B - 31, GRADE + 6, C + 24, B - 29, GRADE + 9, C + 24, m.bronzeBright, MAT_BRASS);
  // West wall ore specimen & mining tool rack
  g.box(A + 7, GRADE + 1, MIDZ - 18, A + 14, GRADE + 26, MIDZ + 18, m.darkOak, MAT_TIMBER);
  g.clearBox(A + 9, GRADE + 4, MIDZ - 15, A + 15, GRADE + 23, MIDZ + 15);
  for (const sy of [GRADE + 8, GRADE + 16]) {
    g.box(A + 8, sy, MIDZ - 16, A + 14, sy + 1, MIDZ + 16, m.oakPlank, MAT_TIMBER);
    g.box(A + 9, sy + 2, MIDZ - 10, A + 12, sy + 4, MIDZ - 5, m.oreGold, MAT_BRASS);
    g.box(A + 9, sy + 2, MIDZ + 3, A + 12, sy + 4, MIDZ + 9, m.oreIron, MAT_IRON);
  }

  // Floor 2 interior partition wall with walkable doorway dividing bedroom & drafting loft
  const partX = MID + 4;
  g.box(partX - 2, F2_Y + 1, C + 6, partX + 2, PLATE - 2, D_WALL - 6, m.upperStoneZY, MAT_ASHLAR);
  g.clearBox(partX - 3, F2_Y + 1, MIDZ + 4, partX + 3, F2_Y + 31, MIDZ + 20);
  // F2 West Bedroom
  g.box(A + 10, F2_Y + 1, D_WALL - 28, A + 38, F2_Y + 9, D_WALL - 10, m.darkOak, MAT_TIMBER);
  g.box(A + 12, F2_Y + 9, D_WALL - 26, A + 36, F2_Y + 11, D_WALL - 12, m.trimStone, MAT_TIMBER);
  g.box(A + 10, F2_Y + 1, D_WALL - 40, A + 22, F2_Y + 9, D_WALL - 32, m.darkOak, MAT_TIMBER);
  g.box(A + 10, F2_Y + 8, D_WALL - 40, A + 22, F2_Y + 9, D_WALL - 32, m.bronzeTrim, MAT_BRASS);
  // F2 East Drafting & Accounting Loft
  g.box(B - 30, F2_Y + 1, D_WALL - 24, B - 10, F2_Y + 12, D_WALL - 12, m.darkOak, MAT_TIMBER);
  g.box(B - 31, F2_Y + 12, D_WALL - 25, B - 9, F2_Y + 14, D_WALL - 11, m.oakPlank, MAT_TIMBER);
  g.box(B - 36, F2_Y + 1, C + 8, B - 12, F2_Y + 26, C + 14, m.darkOak, MAT_TIMBER);

  // 9. Copper-Caged Warm Mining Lanterns (`emissive_lamp`) illuminating porch, rear door & warm interiors
  addCopperMinerLantern(g, MID - 16, F2_Y - 9, D_WALL + 14, 10, m);
  addCopperMinerLantern(g, MID + 16, F2_Y - 9, D_WALL + 14, 10, m);
  addCopperMinerLantern(g, MID, GRADE + 38, C - 5, 6, m);
  addCopperMinerLantern(g, MID, F2_Y - 3, MIDZ, 10, m);
  addCopperMinerLantern(g, MID - 26, PLATE - 3, MIDZ, 10, m);
  addCopperMinerLantern(g, MID + 32, PLATE - 3, MIDZ, 10, m);
  // Warm interior attic lamp behind left gable window
  g.box(A + 14, PLATE + 14, MIDZ - 3, A + 18, PLATE + 18, MIDZ + 3, m.warmLamp, MAT_LAMP);

  // 10. Eight Pier-Anchored Dwarf Clan Rune Banners (`0` floating, `0` window blocking, `gy = rodY - banH * 0.5`)
  // Mounted strictly onto solid stepped piers (NEVER over windows!) with forged-iron rods FIRST & brass collars LAST!
  const rodY = PLATE - 7; // y = 107, strictly below cornice & cleanly on 2F stepped piers
  const banW = 10;
  const banH = 22;
  const bannerSpecs = [
    // Front 2 solid inner piers (A+42, B-42) at z = D_WALL + 4
    { axis: 'z', cx: A + 42, cz: D_WALL + 4, outSign: 1, tint: 0x2f5470, phase: 0.2 },
    { axis: 'z', cx: B - 42, cz: D_WALL + 4, outSign: 1, tint: 0x9b5a2b, phase: 1.1 },
    // Rear 2 solid inner piers (A+42, B-42) at z = C - 4
    { axis: 'z', cx: A + 42, cz: C - 4, outSign: -1, tint: 0x3b5366, phase: 2.0 },
    { axis: 'z', cx: B - 42, cz: C - 4, outSign: -1, tint: 0x9b5a2b, phase: 2.9 },
    // Left 2 solid central pier zones (`MIDZ - 14`, `MIDZ + 14`, strictly clear of left windows at `C+20` and `D_WALL-20`!)
    { axis: 'x', cx: A - 4, cz: MIDZ - 14, outSign: -1, w: 8, tint: 0x2f5470, phase: 0.7 },
    { axis: 'x', cx: A - 4, cz: MIDZ + 14, outSign: -1, w: 8, tint: 0x9b5a2b, phase: 1.8 },
    // Right 2 solid corner piers (C+4, D_WALL-4) flanking chimney at x = B + 4
    { axis: 'x', cx: B + 4, cz: C + 4, outSign: 1, tint: 0x9b5a2b, phase: 2.5 },
    { axis: 'x', cx: B + 4, cz: D_WALL - 4, outSign: 1, tint: 0x2f5470, phase: 3.4 },
  ];

  const clothRaw = [];
  for (const b of bannerSpecs) {
    const bw = b.w ?? banW;
    const hw = Math.floor(bw * 0.5);
    const collarOff = Math.round(bw * 0.4);
    if (b.axis === 'z') {
      // Forged-iron crossbar anchored flush to solid pier
      g.box(b.cx - hw - 1, rodY, b.cz - b.outSign * 2, b.cx + hw + 1, rodY + 1, b.cz, m.forgedIron, MAT_FORGED);
      // Brass suspension collars LAST at t = -0.4, 0, +0.4
      for (const dt of [-collarOff, 0, collarOff]) {
        g.box(b.cx + dt, rodY, b.cz - b.outSign, b.cx + dt, rodY + 1, b.cz + b.outSign, m.bronzeTrim, MAT_BRASS);
      }
      clothRaw.push({
        gx: b.cx + 0.5,
        gy: rodY + 0.5 - banH * 0.5,
        gz: b.cz + b.outSign * 0.8 + 0.5,
        rot: [0, b.outSign > 0 ? 0 : Math.PI, 0],
        size: [r4(bw * VS), r4(banH * VS)],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: b.phase,
      });
    } else {
      g.box(b.cx - b.outSign * 2, rodY, b.cz - hw - 1, b.cx, rodY + 1, b.cz + hw + 1, m.forgedIron, MAT_FORGED);
      for (const dt of [-collarOff, 0, collarOff]) {
        g.box(b.cx - b.outSign, rodY, b.cz + dt, b.cx + b.outSign, rodY + 1, b.cz + dt, m.bronzeTrim, MAT_BRASS);
      }
      clothRaw.push({
        gx: b.cx + b.outSign * 0.8 + 0.5,
        gy: rodY + 0.5 - banH * 0.5,
        gz: b.cz + 0.5,
        rot: [0, b.outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [r4(bw * VS), r4(banH * VS)],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: b.phase,
      });
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        rotation: Object.freeze([0, w.rotY, 0]),
        size: Object.freeze([w.w, w.h]),
        tint: 0xf4dca8,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: cp.phase,
      })
    )
  );

  // Sync fluidContainers & fluidSources to exact occupied trough coordinates
  const txM = mapper.toX(trMidX + 0.5);
  const tzM = mapper.toZ(trMidZ + 0.5);
  const rimYM = mapper.toY(GRADE + 14);
  const spoutYM = mapper.toY(GRADE + 18);
  const runtimeFluidContainers = Object.freeze([
    Object.freeze({
      id: 'dwarf_ore_wash_trough',
      kind: 'granite_ore_wash_trough',
      closedShell: true,
      dryShell: true,
      initialMass: 0,
      capacityL: 308,
      spillRimY: rimYM,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        Object.freeze({
          id: 'dwarf_ore_wash_trough_open_top',
          kind: 'open_top',
          localPos: Object.freeze({ x: txM, y: rimYM, z: tzM }),
          normal: Object.freeze({ x: 0, y: 1, z: 0 }),
          radiusM: 0.28,
        }),
        Object.freeze({
          id: 'dwarf_ore_wash_trough_inlet',
          kind: 'inlet',
          localPos: Object.freeze({ x: txM, y: r4(rimYM + 0.1875), z: r4(tzM - 0.0625) }),
          normal: Object.freeze({ x: 0, y: -1, z: 0 }),
          radiusM: 0.12,
        }),
      ]),
    }),
  ]);
  const runtimeFluidSources = Object.freeze([
    Object.freeze({
      id: 'dwarf_ore_wash_trough_source',
      kind: 'spout_inlet',
      containerId: 'dwarf_ore_wash_trough',
      flowRateLs: 1.5,
      localPos: Object.freeze({ x: txM, y: spoutYM, z: r4(tzM - 0.0625) }),
      normal: Object.freeze({ x: 0, y: -1, z: 0 }),
      radiusM: 0.12,
    }),
  ]);

  const doorPivotWorld = Object.freeze([mapper.toX(MID - 10), mapper.toY(GRADE + 1), mapper.toZ(D_WALL - 1)]);
  const lanternPivotWorld = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(F2_Y - 9), mapper.toZ(D_WALL + 15.5)]);
  const vanePivotWorld = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(ridgeY + 4), mapper.toZ(MIDZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      id: DOOR_NODE,
      node: DOOR_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: doorPivotWorld,
      amplitude: 1.48,
      speed: 2.1,
    }),
    Object.freeze({
      id: LANTERN_NODE,
      node: LANTERN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: lanternPivotWorld,
      amplitude: 0.14,
      speed: 1.4,
      phase: 0.4,
    }),
    Object.freeze({
      id: VANE_NODE,
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vanePivotWorld,
      speed: 0.65,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'dwarf',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta: Object.freeze({ ...resolvedInteriorMeta, fluidContainers: runtimeFluidContainers, fluidSources: runtimeFluidSources }),
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers: runtimeFluidContainers,
    fluidSources: runtimeFluidSources,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: ORIGIN_Y,
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: r4(h.bounds.max.y + ORIGIN_Y),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  const kineticChildren = buildDwarfKineticSubmeshes(m, doorPivotWorld, lanternPivotWorld, vanePivotWorld, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = runtimeFluidContainers;
  h.fluidSources = runtimeFluidSources;
  h.paletteAccentHex = shadeColorHex(0x666d76, 0.94);
  delete h.waterFeatures;
  delete h.waterLayout;

  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.75, 0.0625, 2.5]),
    amplitude: 1.48,
    speed: 2.1,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.125, 2.5625, 3.5]),
    amplitude: 0.14,
    speed: 1.4,
    phase: 0.4,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.125, 9.4375, -0.4375]),
    speed: 0.65,
  }),
]);

const P4S2_DWARF_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'front_iron_door',
    kind: 'door',
    label: '铁箍橡木正门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.0625, z: 3.3125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.0625, z: 2.5625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.0625, z: 3.4375 }) }),
  }),
  Object.freeze({
    id: 'hearth_cooking_station',
    kind: 'station',
    label: '花岗岩壁炉灶膛',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.375, y: 0.0625, z: -0.4375 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0625, z: -0.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.125, y: 0.0625, z: -0.4375 }) }),
  }),
  Object.freeze({
    id: 'ore_wash_trough',
    kind: 'water',
    label: '东侧石砌洗矿水槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.4688, y: 0, z: 3.8125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.4688, y: 0.875, z: 3.2188 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.4688, y: 0, z: 4.0 }) }),
  }),
  Object.freeze({
    id: 'miner_tool_chest',
    kind: 'storage',
    label: '铁箍矿镐工具箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.0625, z: -1.625 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.0625, z: -2.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.0625, z: -1.4375 }) }),
  }),
  Object.freeze({
    id: 'hearth_oak_bench',
    kind: 'seat',
    label: '炉边厚橡木长凳',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.0625, z: 0.875 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.375, z: 0.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.0625, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'upper_quarryman_bed',
    kind: 'rest',
    label: '二层矿工木床',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 3.125, z: 0.625 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.25, y: 3.6875, z: 1.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 3.125, z: 0.5 }) }),
  }),
  Object.freeze({
    id: 'rune_lintel_inscription',
    kind: 'text',
    label: '门楣矮人符文刻石',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0, z: 3.4375 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 2.5625, z: 2.8125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0, z: 3.625 }) }),
  }),
  Object.freeze({
    id: 'mineral_assay_table',
    kind: 'clue',
    label: '矿石标本检验案',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.25, y: 0.0625, z: -0.4375 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.6875, z: -0.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0.0625, z: -0.4375 }) }),
  }),
]);

const LEGACY_LA25_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0625 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1625 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0625 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1484, y: 0, z: 0.1031 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1484, y: 0, z: -0.6469 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1484, y: 0, z: 0.1031 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.0763 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.7762 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.0763 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...P4S2_DWARF_SOCKETS, ...LEGACY_LA25_SOCKETS]);

// Multi-Storage-Port Union Sum Law (Skill 24 v1.8): miner_tool_chest(16) + supply_storage_chest(12) = 28!
export const furnishingMeta = Object.freeze({
  style: 'copperanvil_quarryman_interior',
  storageProfile: Object.freeze({ kind: 'miner_strongbox', slots: 28 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'front_iron_door', kind: 'door', socket: 'front_iron_door', node: DOOR_NODE, at: Object.freeze([-0.125, 0.0625, 2.5625]) }),
    Object.freeze({ id: 'hearth_cooking_station', kind: 'station', socket: 'hearth_cooking_station', domain: 'cooking', at: Object.freeze([4.0, 0.0625, -0.4375]) }),
    Object.freeze({ id: 'ore_wash_trough', kind: 'water', socket: 'ore_wash_trough', at: Object.freeze([3.4688, 0.875, 3.2188]) }),
    Object.freeze({ id: 'miner_tool_chest', kind: 'storage', socket: 'miner_tool_chest', at: Object.freeze([2.75, 0.0625, -2.25]), accepts: Object.freeze(['ore', 'tool', 'coal', 'ration']), slots: 16 }),
    Object.freeze({ id: 'hearth_oak_bench', kind: 'seat', socket: 'hearth_oak_bench', at: Object.freeze([-0.125, 0.375, 0.4375]) }),
    Object.freeze({ id: 'upper_quarryman_bed', kind: 'rest', socket: 'upper_quarryman_bed', at: Object.freeze([-3.25, 3.6875, 1.375]) }),
    Object.freeze({ id: 'rune_lintel_inscription', kind: 'text', socket: 'rune_lintel_inscription', at: Object.freeze([-0.125, 2.5625, 2.8125]) }),
    Object.freeze({ id: 'mineral_assay_table', kind: 'clue', socket: 'mineral_assay_table', at: Object.freeze([-4.0, 0.6875, -0.4375]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.1625]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1484, 0, -0.6469]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1484, 0, -0.7762]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.7376,12.175,9.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3275,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.995,"z":0,"hx":2.1613,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.2013,"z":0,"hx":1.955,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9143,0,0],[1.2238,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.995,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.2013,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.3275,"z":0,"hx":1.8288,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8688,"z":0,"hx":2.2876,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4131,0,0],[0.725,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.3275,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8688,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
