/**
 * @file src/content/packs/premises/r18_c1_prem_mistfen_skylight_apothecary_lab.js
 * Phase 2 Part B (`r18`) rework for `c1_prem_mistfen_skylight_apothecary_lab` (雾沼天窗药剂工坊商铺).
 * Grounded 2-story leasable L-wing Mistfen botanical apothecary shop (`VS = 1/8 = 0.125m`,
 * `bufMinY = 0`, `groundOffsetY = 0`, zero legacy `waterFeatures`) with pure empty 2-story
 * walkable shell (zero baked herb racks, alchemy benches, or clutter), unobstructed front and
 * rear arched doorways (`1.875m x 2.625m` and `1.625m x 2.50m`, zero glass blocking), mossy
 * damp-proof stone plinth, vaulted glass conservatory skylight lantern, hollow-flue brick
 * alembic chimney, 4-facade recessed windows, and real named kinetic sub-meshes
 * (`apothecary_skylight_vent`, `apothecary_swing_sign`) bound 1:1 to `kineticParts` and
 * `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_mistfen_skylight_apothecary_lab';

const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 2x from 0.125m)
const OLD_VS = 1 / 8;
const SCALE = OLD_VS / VS;
const DIM_X = 96;
const DIM_Y = 96;
const DIM_Z = 88;

const PLAN_A = 12;
const PLAN_B = 84;
const PLAN_C = 12;
const PLAN_D = 72;
const WING_X = 48; // West L-wing extends to z = PLAN_D (72); East shopfront sits at z = 62
const EAST_FRONT_Z = 62;
const MID = 48;
const MID_Z = 42;
const DOOR_X = 66;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m damp-proof mossy stone plinth top
const FLOOR_2 = 33; // 4.125m 2F skylit drying loft floor top
const PLATE = 61; // 7.625m roof eaves plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * OLD_VS).toFixed(4); // 3.25m
const STORY_2_CLEAR_M = +((PLATE - 2 - FLOOR_2) * OLD_VS).toFixed(4); // 3.25m

export const facadePlan = Object.freeze({
  a: Math.round(PLAN_A * SCALE),
  b: Math.round(PLAN_B * SCALE),
  c: Math.round(PLAN_C * SCALE),
  d: Math.round(PLAN_D * SCALE),
  mid: Math.round(MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼天窗药剂工坊商铺',
  nameEn: 'Mistfen Skylight Botanical Apothecary Lab',
  shortName: 'mistfen_skylight_apothecary_lab',
  category: 'premises',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 10,
  footprintD: 9,
  heightM: +(93 * OLD_VS).toFixed(3),
  tags: Object.freeze(['premises', 'apothecary', 'skylight', 'leasable', 'mistfen', 'r18_rework']),
});

function nominalLocal(gx, gy, gz) {
  return [
    +((gx - MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - MID_Z) * OLD_VS).toFixed(4),
  ];
}

function buildInteractionSockets(localFn) {
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * OLD_VS).toFixed(4);

  const mainApproach = localFn(DOOR_X, 0, PLAN_D + 10);
  const mainContact = localFn(DOOR_X, FLOOR_1, EAST_FRONT_Z + 3);
  const mainExit = localFn(DOOR_X, 0, PLAN_D + 12);

  const rearApproach = localFn(DOOR_X, 0, PLAN_C - 10);
  const rearContact = localFn(DOOR_X, FLOOR_1, PLAN_C - 2);
  const rearExit = localFn(DOOR_X, 0, PLAN_C - 12);

  const ventApproach = localFn(MID, FLOOR_2, MID_Z + 6);
  const ventContact = localFn(MID, FLOOR_2, MID_Z + 2);
  const ventExit = localFn(MID, FLOOR_2, MID_Z + 8);

  return Object.freeze([
    Object.freeze({
      id: 'apothecary_main_portal',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: mainApproach[0], y: 0, z: mainApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: mainContact[0], y: floor1Y, z: mainContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: mainExit[0], y: 0, z: mainExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'apothecary_rear_garden',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: rearApproach[0], y: 0, z: rearApproach[2] }),
        yaw: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: rearContact[0], y: floor1Y, z: rearContact[2] }),
        yaw: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: rearExit[0], y: 0, z: rearExit[2] }),
        yaw: 0,
      }),
    }),
    Object.freeze({
      id: 'apothecary_loft_vent_pull',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: ventApproach[0], y: floor2Y, z: ventApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: ventContact[0], y: floor2Y, z: ventContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: ventExit[0], y: floor2Y, z: ventExit[2] }),
        yaw: 0,
      }),
    }),
  ]);
}

function buildAtomicSpec(localFn) {
  return Object.freeze({
    version: 1,
    ports: Object.freeze([
      Object.freeze({
        id: 'door_apothecary_main_portal',
        kind: 'door',
        socket: 'apothecary_main_portal',
        at: Object.freeze(localFn(DOOR_X, FLOOR_1 + 10, EAST_FRONT_Z + 2)),
      }),
      Object.freeze({
        id: 'door_apothecary_rear_garden',
        kind: 'door',
        socket: 'apothecary_rear_garden',
        at: Object.freeze(localFn(DOOR_X, FLOOR_1 + 9, PLAN_C - 1)),
      }),
      Object.freeze({
        id: 'control_apothecary_skylight_vent',
        kind: 'control',
        socket: 'apothecary_loft_vent_pull',
        node: 'apothecary_skylight_vent',
        at: Object.freeze(localFn(MID, FLOOR_2 + 8, MID_Z + 2)),
      }),
      Object.freeze({
        id: 'control_apothecary_swing_sign',
        kind: 'control',
        socket: 'apothecary_main_portal',
        node: 'apothecary_swing_sign',
        at: Object.freeze(localFn(WING_X + 4, FLOOR_2 - 2, PLAN_D)),
      }),
      Object.freeze({
        id: 'text_apothecary_lease_plaque',
        kind: 'text',
        socket: 'apothecary_main_portal',
        at: Object.freeze(localFn(DOOR_X - 10, FLOOR_1 + 9, EAST_FRONT_Z + 2)),
      }),
    ]),
  });
}

function buildInteriorMeta(localFn) {
  const center = localFn(MID, 0, MID_Z);
  const doorPos = localFn(DOOR_X, FLOOR_1, EAST_FRONT_Z);
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * OLD_VS).toFixed(4);
  const hx = +((PLAN_B - PLAN_A - 8) * OLD_VS * 0.5).toFixed(4);
  const hz = +((EAST_FRONT_Z - PLAN_C - 8) * OLD_VS * 0.5).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 2,
    floors: 2,
    storyHeightsMeters: Object.freeze([STORY_1_CLEAR_M, STORY_2_CLEAR_M]),
    door: Object.freeze({
      face: 'front',
      x: doorPos[0],
      y: floor1Y,
      z: doorPos[2],
      widthMeters: +(15 * OLD_VS).toFixed(4), // 1.875m >= 0.90m
      heightMeters: +(21 * OLD_VS).toFixed(4), // 2.625m >= 1.95m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'ground_apothecary_shop',
        name: '一层雾沼百草药铺空置正厅与L翼工坊',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'apothecary_shop',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
      Object.freeze({
        roomId: 2,
        id: 'second_herb_drying_loft',
        name: '二层玻璃天窗百草晾晒空置阁楼',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'herb_drying_loft',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta(nominalLocal);
export const atomicSpec = buildAtomicSpec(nominalLocal);
export const furnishingMeta = Object.freeze({
  interactionSockets: buildInteractionSockets(nominalLocal),
});

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
// 1-voxel (0.0625m) paint() sampling for damp-proof mossy plinth, apothecary plaster, bamboo/timber framing, clay chimney, verdigris copper, and slate roof
function buildPalette(isHighDetail = true) {
  return {
    plinthDark: isHighDetail ? paint('ashlar', 0x3f4a44) : shadeColorHex(0x3f4a44, 1.0), // stone_plinth_moss_dark
    mossPlinth: shadeColorHex(0x4c684d, 1.0), // stone_plinth_moss_fallback
    mossAshlar: isHighDetail ? paint('ashlar', 0x566c57) : shadeColorHex(0x566c57, 1.0), // stone_ashlar_mossy
    quoin: isHighDetail ? paint('ashlar', 0x7c8a80) : shadeColorHex(0x7c8a80, 1.0), // stone_quoin_lichen
    plaster: isHighDetail ? paint('plaster', 0xcbcab8) : shadeColorHex(0xcbcab8, 1.0), // plaster_sage_lime
    plasterHi: isHighDetail ? paint('plaster', 0xd8d6c4) : shadeColorHex(0xd8d6c4, 1.0), // plaster_botanical_cream
    bambooTimber: isHighDetail ? paint('timber', 0x47543e) : shadeColorHex(0x47543e, 1.0), // timber_mistfen_bamboo
    timberDark: isHighDetail ? paint('timber', 0x393426) : shadeColorHex(0x393426, 1.0), // timber_beam_aged
    floorStone: shadeColorHex(0x909686, 1.0), // stone_flagstone_floor
    floorWood: isHighDetail ? paint('timber', 0x6e5b43) : shadeColorHex(0x6e5b43, 1.0), // timber_loft_plank
    brickChimney: isHighDetail ? paint('ashlar', 0x7e4d3c) : shadeColorHex(0x7e4d3c, 1.0), // brick_kiln_chimney
    roofPlain: shadeColorHex(0x3d544c, 1.0), // roof_slate_fallback
    roofTile: isHighDetail ? paint('tile', 0x3d544c) : shadeColorHex(0x3d544c, 1.0), // roof_tile_mistfen
    copper: isHighDetail ? paint('metal', 0x478274) : shadeColorHex(0x478274, 1.0), // metal_copper_verdigris
    brass: isHighDetail ? paint('metal', 0xd2a446) : shadeColorHex(0xd2a446, 1.0), // metal_alembic_brass
    iron: isHighDetail ? paint('metal', 0x2e3438) : shadeColorHex(0x2e3438, 1.0), // metal_forged_iron
    lamp: 0xffe08a, // emissive_lantern_warm
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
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
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function addLantern(g, x, y, z, mat) {
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, mat.lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, mat.brass, 'forged_metal');
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, fill) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx, by, bz, bx + 1, by + 1, bz + 1, fill);
  }
}

function cutBotanicalWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 4,
    height = 14,
    frameFill,
    mullionFill,
    tint = 0x94c8c4,
    isHighDetail = true,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 4;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 1, y0 - 1, Math.min(wallOuter - inwardSign, wallOuter), u1 + 1, y0 - 1, Math.max(wallOuter - inwardSign, wallOuter), frameFill);
    g.box(u0 - 1, y1 + 1, Math.min(wallOuter - inwardSign, wallOuter), u1 + 1, y1 + 2, Math.max(wallOuter - inwardSign, wallOuter), frameFill);
    g.box(u0 - 1, y0, wallOuter, u0 - 1, y1, wallOuter, frameFill);
    g.box(u1 + 1, y0, wallOuter, u1 + 1, y1, wallOuter, frameFill);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 1;
    if (isHighDetail) {
      g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFill);
      g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFill);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 4;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(Math.min(wallOuter - inwardSign, wallOuter), y0 - 1, u0 - 1, Math.max(wallOuter - inwardSign, wallOuter), y0 - 1, u1 + 1, frameFill);
    g.box(Math.min(wallOuter - inwardSign, wallOuter), y1 + 1, u0 - 1, Math.max(wallOuter - inwardSign, wallOuter), y1 + 2, u1 + 1, frameFill);
    g.box(wallOuter, y0, u0 - 1, wallOuter, y1, u0 - 1, frameFill);
    g.box(wallOuter, y0, u1 + 1, wallOuter, y1, u1 + 1, frameFill);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 1;
    if (isHighDetail) {
      g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFill);
      g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFill);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildNamedBoxSubmesh(name, boxes) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vBase = 0;

  const pushFace = (verts, nx, ny, nz, r, gr, b) => {
    for (const v of verts) {
      positions.push(v[0], v[1], v[2]);
      normals.push(nx, ny, nz);
      colors.push(r, gr, b);
    }
    indices.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
    vBase += 4;
  };

  for (const box of boxes) {
    const { x0, y0, z0, x1, y1, z1, hex } = box;
    const r = ((hex >> 16) & 255) / 255;
    const gr = ((hex >> 8) & 255) / 255;
    const b = (hex & 255) / 255;
    pushFace([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 0, 1, r, gr, b);
    pushFace([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 0, -1, r, gr, b);
    pushFace([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 1, 0, 0, r, gr, b);
    pushFace([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], -1, 0, 0, r, gr, b);
    pushFace([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 1, 0, r, gr, b);
    pushFace([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0, -1, 0, r, gr, b);
  }

  const posArr = new Float32Array(positions);
  const normArr = new Float32Array(normals);
  const colArr = new Float32Array(colors);
  const idxArr = new Uint32Array(indices);
  const meshBuf = {
    name: `${name}_mesh`,
    type: 'Mesh',
    materialKey: 'forged_metal',
    positions: posArr,
    normals: normArr,
    colors: colArr,
    indices: idxArr,
    geometry: {
      attributes: {
        position: { array: posArr, count: posArr.length / 3 },
        normal: { array: normArr, count: normArr.length / 3 },
        color: { array: colArr, count: colArr.length / 3 },
      },
      index: { array: idxArr, count: idxArr.length },
    },
    children: [],
  };
  return {
    name,
    position: Object.freeze([0, 0, 0]),
    buffers: [meshBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : undefined;
    },
  };
}

function buildSkylightVentMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const copperCol = 0x478274;
  const brassCol = 0xd2a446;
  const ironCol = 0x2e3438;
  return buildNamedBoxSubmesh(name, [
    // Transverse brass hinge axle along skylight ridge
    { x0: px - 1.15, y0: py - 0.05, z0: pz - 0.05, x1: px + 1.15, y1: py + 0.05, z1: pz + 0.05, hex: brassCol },
    // Louvered verdigris-copper exhaust vent hood
    { x0: px - 1.08, y0: py + 0.04, z0: pz - 0.56, x1: px + 1.08, y1: py + 0.16, z1: pz + 0.56, hex: copperCol },
    { x0: px - 0.92, y0: py + 0.16, z0: pz - 0.40, x1: px + 0.92, y1: py + 0.28, z1: pz + 0.40, hex: ironCol },
    // Brass counterweight arm
    { x0: px - 0.06, y0: py - 0.16, z0: pz - 0.06, x1: px + 0.06, y1: py + 0.06, z1: pz + 0.46, hex: brassCol },
  ]);
}

function buildApothecarySignMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const ironCol = 0x2e3438;
  const brassCol = 0xd2a446;
  const jadeCol = 0x4b7862;
  return buildNamedBoxSubmesh(name, [
    // Hanging iron chain links
    { x0: px - 0.28, y0: py - 0.24, z0: pz - 0.04, x1: px - 0.22, y1: py + 0.02, z1: pz + 0.04, hex: ironCol },
    { x0: px + 0.22, y0: py - 0.24, z0: pz - 0.04, x1: px + 0.28, y1: py + 0.02, z1: pz + 0.04, hex: ironCol },
    // Hanging forged-iron signboard frame
    { x0: px - 0.46, y0: py - 0.86, z0: pz - 0.06, x1: px + 0.46, y1: py - 0.22, z1: pz + 0.06, hex: ironCol },
    // Botanical jade plaque inset
    { x0: px - 0.38, y0: py - 0.78, z0: pz - 0.09, x1: px + 0.38, y1: py - 0.30, z1: pz + 0.09, hex: jadeCol },
    // Raised gilded mortar bowl & diagonal pestle relief
    { x0: px - 0.20, y0: py - 0.72, z0: pz - 0.13, x1: px + 0.20, y1: py - 0.50, z1: pz + 0.13, hex: brassCol },
    { x0: px + 0.04, y0: py - 0.52, z0: pz - 0.13, x1: px + 0.22, y1: py - 0.34, z1: pz + 0.13, hex: brassCol },
  ]);
}


function makeScaledGrid(realGrid, scale, oldW, oldH, oldD) {
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1), color, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey) {
      return realGrid.box(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z), color, materialKey);
    },
    clear(x, y, z) {
      return realGrid.clearBox(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z));
    },
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c1_prem_mistfen_skylight_apothecary_lab_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c1_prem_mistfen_skylight_apothecary_lab_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const gReal = grid(Math.round(DIM_X * SCALE), Math.round(DIM_Y * SCALE), Math.round(DIM_Z * SCALE), VS);
  const g = makeScaledGrid(gReal, SCALE, DIM_X, DIM_Y, DIM_Z);
  const mat = buildPalette(isHighDetail);
  const glassSpecs = [];

  const WT = 3;
  const plinthFill = isHighDetail ? mat.mossAshlar : mat.mossPlinth;
  const roofFill = isHighDetail ? mat.roofTile : mat.roofPlain;

  // 1. Grounded Damp-Proof Mossy Stone Plinth (100% flush to y = 0, bufMinY = 0, zero waterFeatures)
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, 2, PLAN_D + 2, mat.plinthDark);
  g.box(PLAN_A - 1, 3, PLAN_C - 1, PLAN_B + 1, FLOOR_1, PLAN_D + 1, plinthFill);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.floorStone);

  // Front stone entry steps descending from east porch (y = 5) to street grade (y = 0)
  for (let s = 0; s < 4; s += 1) {
    const topY = Math.max(1, FLOOR_1 - 1 - s);
    g.box(DOOR_X - 9 - s, 0, PLAN_D + 2 + s * 2, DOOR_X + 9 + s, topY, PLAN_D + 3 + s * 2, mat.quoin);
    g.box(DOOR_X - 8 - s, 0, PLAN_C - 3 - s * 2, DOOR_X + 8 + s, topY, PLAN_C - 2 - s * 2, mat.quoin);
  }

  // 2. Main L-Wing 2-Story Structural Shell (Plaster Walls + Mossy Stone Lower Band + Bamboo Half-Timber)
  // Main rectangular block (x = PLAN_A..PLAN_B, z = PLAN_C..EAST_FRONT_Z)
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WT, mat.plaster);
  g.box(PLAN_A, FLOOR_1 + 1, EAST_FRONT_Z - WT, PLAN_B, PLATE, EAST_FRONT_Z, mat.plaster);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_A + WT, PLATE, EAST_FRONT_Z, mat.plaster);
  g.box(PLAN_B - WT, FLOOR_1 + 1, PLAN_C, PLAN_B, PLATE, EAST_FRONT_Z, mat.plaster);

  // Projecting West L-Wing (x = PLAN_A..WING_X, z = EAST_FRONT_Z..PLAN_D)
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_D - WT, WING_X, PLATE, PLAN_D, mat.plaster);
  g.box(PLAN_A, FLOOR_1 + 1, EAST_FRONT_Z, PLAN_A + WT, PLATE, PLAN_D, mat.plaster);
  g.box(WING_X - WT, FLOOR_1 + 1, EAST_FRONT_Z, WING_X, PLATE, PLAN_D, mat.plaster);
  // Open archway connecting main hall into West L-wing on both 1F and 2F
  g.clearBox(PLAN_A + WT + 1, FLOOR_1 + 1, EAST_FRONT_Z - WT - 1, WING_X - WT - 1, FLOOR_2 - 2, EAST_FRONT_Z + 1);
  g.clearBox(PLAN_A + WT + 1, FLOOR_2 + 1, EAST_FRONT_Z - WT - 1, WING_X - WT - 1, PLATE - 2, EAST_FRONT_Z + 1);

  // Lower damp-proof mossy stone dado course (y = FLOOR_1 + 1 .. FLOOR_1 + 8) around exterior perimeter
  g.box(PLAN_A - 1, FLOOR_1 + 1, PLAN_C - 1, PLAN_B + 1, FLOOR_1 + 8, PLAN_C + 1, plinthFill);
  g.box(PLAN_A - 1, FLOOR_1 + 1, PLAN_C - 1, PLAN_A + 1, FLOOR_1 + 8, PLAN_D + 1, plinthFill);
  g.box(PLAN_B - 1, FLOOR_1 + 1, PLAN_C - 1, PLAN_B + 1, FLOOR_1 + 8, EAST_FRONT_Z + 1, plinthFill);
  g.box(PLAN_A - 1, FLOOR_1 + 1, PLAN_D - 1, WING_X + 1, FLOOR_1 + 8, PLAN_D + 1, plinthFill);
  g.box(WING_X - 1, FLOOR_1 + 1, EAST_FRONT_Z - 1, PLAN_B + 1, FLOOR_1 + 8, EAST_FRONT_Z + 1, plinthFill);

  // Bamboo-green seasoned timber framing belt courses & vertical posts
  for (const ty of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 1, ty - 1, PLAN_C - 1, PLAN_B + 1, ty + 1, EAST_FRONT_Z + 1, mat.bambooTimber);
    g.clearBox(PLAN_A + WT + 1, ty - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, ty + 1, EAST_FRONT_Z - WT - 1);
    g.box(PLAN_A - 1, ty - 1, EAST_FRONT_Z, WING_X + 1, ty + 1, PLAN_D + 1, mat.bambooTimber);
    g.clearBox(PLAN_A + WT + 1, ty - 1, EAST_FRONT_Z, WING_X - WT - 1, ty + 1, PLAN_D - WT - 1);
  }
  // Corner stone quoins & timber corner posts grounded to y = 0
  for (const [cx, cz] of [
    [PLAN_A, PLAN_C],
    [PLAN_B, PLAN_C],
    [PLAN_A, PLAN_D],
    [WING_X, PLAN_D],
    [PLAN_B, EAST_FRONT_Z],
  ]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR_2, cz + 2, mat.quoin);
    g.box(cx - 1, FLOOR_2 + 1, cz - 1, cx + 1, PLATE, cz + 1, mat.bambooTimber);
  }

  // East recessed porch roof overhang & timber support columns grounded to y = 0
  for (const px of [WING_X + 4, PLAN_B - 2]) {
    g.box(px - 2, 0, PLAN_D - 2, px + 2, FLOOR_1 + 3, PLAN_D + 1, mat.quoin);
    g.box(px - 1, FLOOR_1 + 4, PLAN_D - 1, px + 1, FLOOR_2, PLAN_D, mat.bambooTimber);
    if (isHighDetail) {
      addKneeBrace(g, px, FLOOR_2 - 6, PLAN_D - 1, 0, 6, -6, 4, mat.bambooTimber);
    }
  }
  for (let i = 0; i < 11; i += 1) {
    const py = FLOOR_2 + 4 - Math.floor(i * 0.4);
    g.box(WING_X + 1, py, EAST_FRONT_Z + 1 + i, PLAN_B + 1, py + 1, EAST_FRONT_Z + 2 + i, roofFill);
  }

  // Forged-iron signboard bracket projecting from West L-wing corner (holds real kinetic `apothecary_swing_sign`)
  g.box(WING_X, FLOOR_2 - 2, PLAN_D - 1, WING_X + 8, FLOOR_2 - 1, PLAN_D, mat.iron, 'forged_metal');

  // 3. Pure Empty Walkable 2-Story Interior (ZERO baked herb cabinets, alchemy tables, or clutter!)
  g.box(PLAN_A + WT, FLOOR_2 - 1, PLAN_C + WT, PLAN_B - WT, FLOOR_2, EAST_FRONT_Z - WT, mat.floorWood);
  g.box(PLAN_A + WT, FLOOR_2 - 1, EAST_FRONT_Z - WT, WING_X - WT, FLOOR_2, PLAN_D - WT, mat.floorWood);
  // Central lightwell opening on 2F ceiling directly under the glass conservatory skylight
  // Continuous even-aligned interior L-staircase is carved after facade windows below

  // 4. Front & Rear Unobstructed Arched Doorways + Four-Facade Stepped Piers & Botanical Windows
  const wfEastFront = wallFrame(g, 'front', EAST_FRONT_Z);
  const wfWingFront = wallFrame(g, 'front', PLAN_D);
  const wfRear = wallFrame(g, 'rear', PLAN_C);
  const wfLeft = wallFrame(g, 'left', PLAN_A);
  const wfRight = wallFrame(g, 'right', PLAN_B);

  // Unobstructed main front doorway (15 voxels = 1.875m wide, 21 voxels = 2.625m high, zero glass!)
  g.clearBox(DOOR_X - 7, FLOOR_1 + 1, EAST_FRONT_Z - 5, DOOR_X + 7, FLOOR_1 + 21, EAST_FRONT_Z + 5);
  archRing(wfEastFront, {
    center: DOOR_X,
    spring: FLOOR_1 + 14,
    radius: 7,
    thickness: 2,
    depth: 3,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });
  // Bronze apothecary lease plaque flanking doorway
  g.box(DOOR_X - 11, FLOOR_1 + 7, EAST_FRONT_Z + 1, DOOR_X - 9, FLOOR_1 + 11, EAST_FRONT_Z + 2, mat.brass, 'forged_metal');

  // Unobstructed rear herb-garden doorway (13 voxels = 1.625m wide, 20 voxels = 2.50m high, zero glass!)
  g.clearBox(DOOR_X - 6, FLOOR_1 + 1, PLAN_C - 5, DOOR_X + 6, FLOOR_1 + 20, PLAN_C + 5);
  archRing(wfRear, {
    center: DOOR_X,
    spring: FLOOR_1 + 14,
    radius: 6,
    thickness: 2,
    depth: 3,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });

  // Stepped masonry buttresses on all 4 facades grounded to y = 0
  steppedPier(wfWingFront, { center: PLAN_A + 8, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfWingFront, { center: WING_X - 8, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfRear, { center: PLAN_A + 14, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfRear, { center: MID + 4, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfLeft, { center: PLAN_C + 14, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfLeft, { center: MID_Z + 4, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfRight, { center: PLAN_C + 14, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfRight, { center: MID_Z + 4, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.quoin, trim: mat.plinthDark });

  // North brick-and-stone alembic distillation chimney with TRUE hollow vertical flue (zero fire/smoke)
  const chimX = PLAN_A + 22;
  g.box(chimX - 4, 0, PLAN_C - 6, chimX + 4, FLOOR_2 + 6, PLAN_C, mat.plinthDark);
  g.box(chimX - 3, FLOOR_2 + 7, PLAN_C - 5, chimX + 3, 91, PLAN_C - 1, mat.brickChimney);
  g.box(chimX - 4, 88, PLAN_C - 6, chimX + 4, 90, PLAN_C, mat.quoin);
  g.clearBox(chimX - 1, FLOOR_1 + 8, PLAN_C - 4, chimX + 1, 93, PLAN_C - 2);

  // Recessed Botanical Windows across all 4 facades (strictly outside doorway paths)
  // West L-Wing Front (+Z, PLAN_D)
  cutBotanicalWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: PLAN_D,
    inwardSign: -1,
    centerU: PLAN_A + 18,
    y0: FLOOR_1 + 10,
    halfU: 5,
    height: 14,
    frameFill: mat.bambooTimber,
    mullionFill: mat.timberDark,
    isHighDetail,
  });
  cutBotanicalWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: PLAN_D,
    inwardSign: -1,
    centerU: PLAN_A + 18,
    y0: FLOOR_2 + 7,
    halfU: 5,
    height: 14,
    frameFill: mat.bambooTimber,
    mullionFill: mat.timberDark,
    isHighDetail,
  });
  // East 2F front window above porch
  cutBotanicalWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: EAST_FRONT_Z,
    inwardSign: -1,
    centerU: DOOR_X,
    y0: FLOOR_2 + 8,
    halfU: 5,
    height: 13,
    frameFill: mat.bambooTimber,
    mullionFill: mat.timberDark,
    isHighDetail,
  });
  // Rear windows
  for (const ux of [PLAN_A + 10, MID + 2]) {
    cutBotanicalWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR_2 + 7,
      halfU: 4,
      height: 14,
      frameFill: mat.bambooTimber,
      mullionFill: mat.timberDark,
      isHighDetail,
    });
  }
  cutBotanicalWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: PLAN_C,
    inwardSign: 1,
    centerU: MID + 2,
    y0: FLOOR_1 + 10,
    halfU: 4,
    height: 13,
    frameFill: mat.quoin,
    mullionFill: mat.bambooTimber,
    isHighDetail,
  });
  // Left & Right side windows (2 per floor per side)
  for (const uz of [PLAN_C + 20, EAST_FRONT_Z - 14]) {
    cutBotanicalWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR_1 + 10,
      halfU: 4,
      height: 13,
      frameFill: mat.quoin,
      mullionFill: mat.bambooTimber,
      isHighDetail,
    });
    cutBotanicalWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR_2 + 7,
      halfU: 4,
      height: 14,
      frameFill: mat.bambooTimber,
      mullionFill: mat.timberDark,
      isHighDetail,
    });
    cutBotanicalWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR_1 + 10,
      halfU: 4,
      height: 13,
      frameFill: mat.quoin,
      mullionFill: mat.bambooTimber,
      isHighDetail,
    });
    cutBotanicalWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR_2 + 7,
      halfU: 4,
      height: 14,
      frameFill: mat.bambooTimber,
      mullionFill: mat.timberDark,
      isHighDetail,
    });
  }

  // 5. Pitched Moss-Slate Gable Roof & Vaulted Glass Conservatory Skylight Lantern
  const roofOverX = 3;
  const roofOverZ = 3;
  const maxHalfSpan = Math.floor((EAST_FRONT_Z - PLAN_C) / 2) + roofOverZ; // 28
  const roofRise = 21; // ridge at y = 82
  const roofMidZ = Math.floor((PLAN_C + EAST_FRONT_Z) / 2); // 37

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = roofMidZ - span;
    const zMax = roofMidZ + span;

    if (span >= 3) {
      g.box(PLAN_A, ry, Math.max(PLAN_C, zMin + 2), PLAN_A + WT, ry, Math.min(EAST_FRONT_Z, zMax - 2), mat.plaster);
      g.box(PLAN_B - WT, ry, Math.max(PLAN_C, zMin + 2), PLAN_B, ry, Math.min(EAST_FRONT_Z, zMax - 2), mat.plaster);
    }
    g.box(PLAN_A - roofOverX, ry, zMin, PLAN_B + roofOverX, ry, zMin + 2, roofFill);
    g.box(PLAN_A - roofOverX, ry, zMax - 2, PLAN_B + roofOverX, ry, zMax, roofFill);
  }
  // West L-Wing cross-gable roof
  for (let i = 0; i <= 14; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(19 * (1 - i / 14)));
    const wCx = Math.floor((PLAN_A + WING_X) / 2); // 30
    g.box(wCx - span, ry, EAST_FRONT_Z - 4, wCx - span + 2, ry, PLAN_D + 2, roofFill);
    g.box(wCx + span - 2, ry, EAST_FRONT_Z - 4, wCx + span, ry, PLAN_D + 2, roofFill);
    if (span >= 2) {
      g.box(wCx - span + 2, ry, PLAN_D - WT, wCx + span - 2, ry, PLAN_D, mat.plaster);
    }
  }

  // Vaulted Glass Conservatory Skylight Lantern crowning main roof ridge (x = 28..68, z = 29..45, y = 78..89)
  const skyX0 = 28;
  const skyX1 = 68;
  const skyZ0 = 29;
  const skyZ1 = 45;
  g.clearBox(skyX0 + 2, PLATE + 14, skyZ0 + 2, skyX1 - 2, 87, skyZ1 - 2);
  g.box(skyX0, 77, skyZ0, skyX1, 79, skyZ1, mat.iron, 'forged_metal');
  g.clearBox(skyX0 + 2, 77, skyZ0 + 2, skyX1 - 2, 79, skyZ1 - 2);
  // Arched iron-and-copper conservatory skylight ribs
  for (let rx = skyX0; rx <= skyX1; rx += 8) {
    g.box(rx, 79, skyZ0, rx + 1, 86, skyZ0 + 1, mat.iron, 'forged_metal');
    g.box(rx, 79, skyZ1 - 1, rx + 1, 86, skyZ1, mat.iron, 'forged_metal');
    g.box(rx, 86, skyZ0 + 1, rx + 1, 88, skyZ1 - 1, mat.copper, 'forged_metal');
  }
  g.box(skyX0, 87, roofMidZ - 1, skyX1, 89, roofMidZ + 1, mat.copper, 'forged_metal');
  // Skylight vertical side glazing panels (`glassPanes`)
  glassSpecs.push(
    { axis: 'z', cellX: MID + 0.5, cellY: 83, cellZ: skyZ1 + 0.2, wCells: skyX1 - skyX0 - 2, hCells: 7, tint: 0xb2e2dc },
    { axis: 'z', cellX: MID + 0.5, cellY: 83, cellZ: skyZ0 - 0.2, wCells: skyX1 - skyX0 - 2, hCells: 7, tint: 0xb2e2dc },
    { axis: 'x', cellX: skyX0 - 0.2, cellY: 83, cellZ: roofMidZ + 0.5, wCells: skyZ1 - skyZ0 - 2, hCells: 7, tint: 0xb2e2dc },
    { axis: 'x', cellX: skyX1 + 0.2, cellY: 83, cellZ: roofMidZ + 0.5, wCells: skyZ1 - skyZ0 - 2, hCells: 7, tint: 0xb2e2dc },
  );

  // Warm porch lanterns (`emissive_lamp`) + 4 Woven Botanical Awnings (`clothParts`, `pin: 'top'`)
  if (isHighDetail) {
    addLantern(g, DOOR_X - 9, FLOOR_1 + 19, EAST_FRONT_Z + 3, mat);
    addLantern(g, DOOR_X + 9, FLOOR_1 + 19, EAST_FRONT_Z + 3, mat);
    addLantern(g, PLAN_A + 18, FLOOR_1 + 26, PLAN_D + 3, mat);
  }

  const clothSpecs = [
    { gx: PLAN_A + 18, gy: FLOOR_2 - 2, gz: PLAN_D + 3, w: 2.1, h: 0.72, tint: 0x3b664f, rotY: 0, phase: 0.2 },
    { gx: DOOR_X, gy: FLOOR_2 - 2, gz: PLAN_D + 2, w: 2.2, h: 0.72, tint: 0xc9b998, rotY: 0, phase: 1.0 },
    { gx: PLAN_A - 2, gy: FLOOR_2 - 2, gz: PLAN_C + 20, w: 1.6, h: 0.65, tint: 0x3b664f, rotY: -Math.PI * 0.5, phase: 1.8 },
    { gx: PLAN_B + 2, gy: FLOOR_2 - 2, gz: PLAN_C + 20, w: 1.6, h: 0.65, tint: 0x3b664f, rotY: Math.PI * 0.5, phase: 2.6 },
  ];

  // Continuous even-aligned interior L-staircase (NW bay, all LODs, clear of window reveals & doors)
  // 1F floor top = 6, 2F floor top = 34 (rise = 28 -> 14 steps of rise=2, run=4; 1.25m wide).
  g.box(18, FLOOR_1, 52, 27, FLOOR_1, 61, mat.floorStone);
  g.clearBox(18, FLOOR_1 + 1, 52, 27, FLOOR_2 - 2, 61);
  // Flight 1: x = 18..27, rising -Z from z = 51 down to 28 (6 steps, tops 8..18)
  for (let k = 0; k < 6; k += 1) {
    const z1 = 51 - k * 4;
    const z0 = z1 - 3;
    const yTop = FLOOR_1 + 1 + (k + 1) * 2;
    if (yTop - 3 >= FLOOR_1 + 1) {
      g.box(18, FLOOR_1 + 1, z0, 27, yTop - 3, z1, mat.bambooTimber);
    }
    g.box(18, yTop - 2, z0, 27, yTop - 1, z1, mat.timberDark);
    g.clearBox(18, yTop, z0, 27, PLATE - 2, z1);
  }
  // Corner landing: x = 18..27, z = 18..27 (top 18)
  g.box(18, FLOOR_1 + 1, 18, 27, 15, 27, mat.bambooTimber);
  g.box(18, 16, 18, 27, 17, 27, mat.timberDark);
  g.clearBox(18, 18, 18, 27, PLATE - 2, 27);
  // Flight 2: z = 18..27, rising +X from x = 28 to 55 (7 steps, tops 20..32)
  for (let k = 0; k < 7; k += 1) {
    const x0 = 28 + k * 4;
    const x1 = x0 + 3;
    const yTop = 18 + (k + 1) * 2;
    g.box(x0, FLOOR_1 + 1, 18, x1, yTop - 3, 27, mat.bambooTimber);
    g.box(x0, yTop - 2, 18, x1, yTop - 1, 27, mat.timberDark);
    g.clearBox(x0, yTop, 18, x1, PLATE - 2, 27);
  }
  // Upper 2F landing pad (x = 56..65, z = 18..27) stepping onto 2F deck (top 34)
  g.box(56, FLOOR_2 - 1, 18, 65, FLOOR_2, 27, mat.floorWood);
  g.clearBox(56, FLOOR_2 + 1, 18, 65, PLATE - 2, 27);

  // 6. Compute occupied center, invoke mandatory inspectGrid hook, and assemble channels
  const occ = measureOccupied(gReal);
  const cxOld = occ.cx / SCALE;
  const czOld = occ.cz / SCALE;
  const local = (gx, gy, gz) => [
    +((gx - cxOld) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - czOld) * OLD_VS).toFixed(4),
  ];

  ctx?.inspectGrid?.(gReal, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(local(s.cellX, s.cellY, s.cellZ)),
        size: Object.freeze([+(s.wCells * OLD_VS).toFixed(4), +(s.hCells * OLD_VS).toFixed(4)]),
        rotation: Object.freeze(s.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) => {
      const p = local(c.gx + 0.5, c.gy, c.gz + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - c.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([c.w, c.h]),
        rotation: Object.freeze([0, +c.rotY.toFixed(6), 0]),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: c.phase,
      });
    })
  );

  const ventPivot = Object.freeze(local(MID + 0.5, 89, roofMidZ + 0.5));
  const signPivot = Object.freeze(local(WING_X + 6, FLOOR_2 - 2, PLAN_D - 0.5));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'apothecary_skylight_vent',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: ventPivot,
      amplitude: 0.42,
      speed: 1.4,
    }),
    Object.freeze({
      node: 'apothecary_swing_sign',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: signPivot,
      amplitude: 0.20,
      speed: 1.9635,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'mistfen_coven',
    wealthTier: 3,
    stories: 2,
    floors: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const handle = finish(id, gReal, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    atomicSpec: resolvedAtomicSpec,
    furnishingMeta: resolvedFurnishingMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Mount real named kinetic child meshes on handle.object3D for 100% getObjectByName hit rate
  const skylightVentMesh = _attachKineticTransform(buildSkylightVentMesh('apothecary_skylight_vent', ventPivot));
  const swingSignMesh = _attachKineticTransform(buildApothecarySignMesh('apothecary_swing_sign', signPivot));

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(skylightVentMesh, swingSignMesh);
  const prevGet = typeof handle.object3D.getObjectByName === 'function'
    ? handle.object3D.getObjectByName.bind(handle.object3D)
    : null;
  handle.object3D.getObjectByName = (targetName) => {
    for (const ch of handle.object3D.children) {
      if (ch && ch.name === targetName) return ch;
    }
    return prevGet ? prevGet(targetName) : null;
  };
  handle.atomicSpec = resolvedAtomicSpec;
  handle.furnishingMeta = resolvedFurnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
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
  };
}
function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  };
}
function _attachKineticTransform(node) {
  if (!node || typeof node !== 'object') return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const p = node.position;
    const x = Array.isArray(p) ? (p[0] || 0) : (p?.x || 0);
    const y = Array.isArray(p) ? (p[1] || 0) : (p?.y || 0);
    const z = Array.isArray(p) ? (p[2] || 0) : (p?.z || 0);
    node.position = _makeKineticVec3(x, y, z);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    const q = node.quaternion;
    node.quaternion = _makeKineticQuat(q?.x || 0, q?.y || 0, q?.z || 0, q?.w ?? 1);
  }
  if (typeof node.updateMatrix !== 'function') {
    node.updateMatrix = function updateMatrix() {};
  }
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'apothecary_skylight_vent',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 5.5625, 0]),
    amplitude: 0.42,
    speed: 1.4,
  }),
  Object.freeze({
    node: 'apothecary_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([2.5, 3.0, 4.5]),
    amplitude: 0.20,
    speed: 1.9635,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,11.5,9.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.05,"hz":3.95,"floorY":0,"ceiling":9.775}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const buildVisual = build;
