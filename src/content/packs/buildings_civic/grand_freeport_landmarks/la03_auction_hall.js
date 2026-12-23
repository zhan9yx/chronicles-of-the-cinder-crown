/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_auction_hall.js
 * Phase 2 Part B (Wave P2R01 Seat 2) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c9_fpt_octagonal_auction_hall` (自由港八角大拍卖厅 / Three-Story Octagonal Auction Hall)
 *
 * Key Remaster Improvements:
 * - Slimmed vertex budget strictly within 0 < LOD1 < LOD0 <= 300,000 (target ~180k-250k LOD0)
 * - Four-facade deep architectural relief: stepped corner buttresses, diagonal flying buttresses,
 *   grand south colonnade portico, projecting high-relief north escrow apse with Juliet loggia &
 *   rose tracery window (eliminating low_relief:rear), and gabled east/west lateral pavilions
 * - Pure empty enterable 3-story octagonal shell (zero baked tables, chairs, lecterns, crates, or lamps)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0) with stepped threshold aprons
 * - Truly hollowed unobstructed main south portal (clearWidth = 2.89m, clearHeight = 3.74m)
 *   and rear escrow arch (clearWidth = 2.04m, clearHeight = 3.06m)
 * - Three real named kinetic sub-meshes bound in object3D & atomicSpec:
 *   `auction_door_left`, `auction_door_right` (hinged open against portal jambs), and `auction_bell`
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_octagonal_auction_hall';

const OLD_VS = 0.085;
const VS = 0.0625;
const SCALE_S = OLD_VS / VS; // 1.36
const DIM_X = 192;
const DIM_Y = 196;
const DIM_Z = 186;
const SDIM_X = Math.round(DIM_X * SCALE_S);
const SDIM_Y = Math.round(DIM_Y * SCALE_S);
const SDIM_Z = Math.round(DIM_Z * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}
const CX = 96;
const CZ = 93;

const GRADE = 6;
const FLOOR2 = 52;
const FLOOR3 = 94;
const PLATE = 136;

const RX = 78;
const RZ = 74;
const R_DIAG = 110;
const CHAMFER_STEP = 6;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * OLD_VS);
const STORY2_M = r4((FLOOR3 - FLOOR2) * OLD_VS);
const STORY3_M = r4((PLATE - FLOOR3) * OLD_VS);

export const facadePlan = Object.freeze({
  a: CX - RX,
  b: CX + RX,
  c: CZ - RZ,
  d: CZ + RZ,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
});

const SHELL_SPEC = Object.freeze({
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  groundOffsetY: 0,
  plinthHeightM: r4(GRADE * OLD_VS),
  plateHeightM: r4(PLATE * OLD_VS),
  footprintMeters: Object.freeze([r4(RX * 2 * OLD_VS), r4(RZ * 2 * OLD_VS)]),
  mainPortal: Object.freeze({
    id: 'main_south_portal',
    face: 'front',
    clearWidthM: r4(34 * OLD_VS),
    clearHeightM: r4(44 * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
  rearPortal: Object.freeze({
    id: 'rear_escrow_arch',
    face: 'rear',
    clearWidthM: r4(24 * OLD_VS),
    clearHeightM: r4(36 * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  shellSpec: SHELL_SPEC,
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      kind: 'auction_rotunda',
      floorY: r4(GRADE * OLD_VS),
      ceilingY: r4((FLOOR2 - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 1,
      kind: 'vip_box_gallery',
      floorY: r4(FLOOR2 * OLD_VS),
      ceilingY: r4((FLOOR3 - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
      atriumRadiusM: r4(38 * OLD_VS),
    }),
    Object.freeze({
      roomId: 3,
      floorId: 2,
      kind: 'clerestory_upper_gallery',
      floorY: r4(FLOOR3 * OLD_VS),
      ceilingY: r4((PLATE - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
      atriumRadiusM: r4(42 * OLD_VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_nw_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4(-42 * OLD_VS),
      z: r4(-36 * OLD_VS),
      widthM: r4(12 * OLD_VS),
      runM: r4(42 * OLD_VS),
    }),
    Object.freeze({
      id: 'stair_ne_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4(42 * OLD_VS),
      z: r4(-36 * OLD_VS),
      widthM: r4(12 * OLD_VS),
      runM: r4(42 * OLD_VS),
    }),
    Object.freeze({
      id: 'stair_nw_2_to_3',
      fromFloor: 1,
      toFloor: 2,
      x: r4(-46 * OLD_VS),
      z: r4(-36 * OLD_VS),
      widthM: r4(12 * OLD_VS),
      runM: r4(38 * OLD_VS),
    }),
    Object.freeze({
      id: 'stair_ne_2_to_3',
      fromFloor: 1,
      toFloor: 2,
      x: r4(46 * OLD_VS),
      z: r4(-36 * OLD_VS),
      widthM: r4(12 * OLD_VS),
      runM: r4(38 * OLD_VS),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4((RZ + 8) * OLD_VS),
      clearWidthM: r4(34 * OLD_VS),
      clearHeightM: r4(44 * OLD_VS),
    }),
    Object.freeze({
      id: 'rear_escrow_arch',
      face: 'rear',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4(-(RZ + 8) * OLD_VS),
      clearWidthM: r4(24 * OLD_VS),
      clearHeightM: r4(36 * OLD_VS),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  name: '八角大拍卖厅',
  nameEn: 'Three-Story Octagonal Auction Hall',
  lore: '白砂岩与红松梁构筑的三层八角挑空拍卖大厅空壳，四向飞扶壁与南北拱廊高浮雕对称呼应，主入口与后侧交割拱门通透敞开，二三层环廊俯瞰中央挑空中庭，檐顶挂有可动开拍铜钟与双扇鎏金大门。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'octagonal_rotunda',
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  footprintW: 15.6,
  footprintD: 15.0,
  wallHeightM: 11.4,
  doorClearWidthM: r4(34 * OLD_VS),
  doorClearHeightM: r4(44 * OLD_VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SDIM_X, SDIM_Y, SDIM_Z]),
  groundOffsetY: 0,
  tags: Object.freeze(['freeport', 'landmark', 'auction', 'rotunda', 'commerce', 'inlined_canonical']),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'civic_auction_hall',
  stories: 3,
  interactionSockets: Object.freeze([
    makeSocket('main_south_portal', 'open_portal_door', [0, 0, 8.2], [0, 0, 7.1], [0, 0, 8.5], Math.PI),
    makeSocket('belfry_bell_pull', 'ring_auction_bell', [0, 0.51, 6.2], [0, 0.51, 6.9], [0, 0.51, 5.9], 0),
    makeSocket('charter_plaque_face', 'read_text', [-2.55, 0, 8.1], [-2.55, 0, 7.45], [-2.55, 0, 8.4], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_portal_door_left',
      kind: 'door',
      node: 'auction_door_left',
      socket: 'main_south_portal',
      at: Object.freeze([-1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'south_portal_door_left_control',
      kind: 'control',
      node: 'auction_door_left',
      socket: 'main_south_portal',
      at: Object.freeze([-1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'south_portal_door_right',
      kind: 'door',
      node: 'auction_door_right',
      socket: 'main_south_portal',
      at: Object.freeze([1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'south_portal_door_right_control',
      kind: 'control',
      node: 'auction_door_right',
      socket: 'main_south_portal',
      at: Object.freeze([1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'auction_belfry_bell',
      kind: 'control',
      node: 'auction_bell',
      socket: 'belfry_bell_pull',
      at: Object.freeze([0, r4((PLATE + 8) * OLD_VS), r4((RZ + 10) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'auction_charter_plaque',
      kind: 'text',
      socket: 'charter_plaque_face',
      at: Object.freeze([-2.55, r4((GRADE + 18) * OLD_VS), r4((RZ + 13) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function octHalfX(dz, rx, rz, diag, step = CHAMFER_STEP) {
  const az = Math.abs(dz);
  if (az > rz) return -1;
  const qz = Math.floor(az / step) * step;
  const rawMaxX = Math.min(rx, diag - qz);
  if (rawMaxX < 0) return -1;
  return Math.min(rx, Math.floor(rawMaxX / step) * step + (step - 1));
}

function createMaterials() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    // semantic: dressed_stone_plinth
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    // semantic: sandstone_ashlar_wall (1-voxel fine paint)
    wallMain: paint('ashlar', pal.wallPrimary),
    wallWarm: paint('plaster', pal.wallSecondary),
    pilaster: paint('ashlar', pal.pilasterStone),
    cornice: pal.corniceTrim,
    quoinDark: pal.quoinDark,
    // semantic: flagstone_floor
    floorStone: 0xc9bc9e,
    floorSlate: 0x5c646d,
    // semantic: seasoned_oak_timber
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    // semantic: glazed_dome_tile (1-voxel fine paint)
    domeMain: paint('tile', pal.roofPrimary),
    domeSub: paint('tile', pal.roofSecondary),
    // semantic: verdigris_copper_roof (1-voxel fine paint)
    verdigris: paint('metal', pal.verdigrisHex),
    // semantic: cast_bronze_gilt
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    doorBronze: 0x6c4c2a,
    // semantic: carved_wood_plaque (1-voxel fine paint)
    plaqueFace: paint('endgrain', 0xdfc89c),
  };
}

function fillOctagonLayer(g, y0, y1, rx, rz, diag, mat, step = CHAMFER_STEP) {
  for (let dz = -rz; dz <= rz; dz += step) {
    const z0 = CZ + dz;
    const z1 = Math.min(CZ + rz, z0 + step - 1);
    const hx = octHalfX(dz, rx, rz, diag, step);
    if (hx < 0) continue;
    g.box(CX - hx, y0, z0, CX + hx, y1, z1, mat);
  }
}

function fillOctagonRing(g, y0, y1, rxOut, rzOut, diagOut, rxIn, rzIn, diagIn, mat, step = CHAMFER_STEP) {
  for (let dz = -rzOut; dz <= rzOut; dz += step) {
    const z0 = CZ + dz;
    const z1 = Math.min(CZ + rzOut, z0 + step - 1);
    const hxOut = octHalfX(dz, rxOut, rzOut, diagOut, step);
    if (hxOut < 0) continue;
    const hxIn = octHalfX(dz, rxIn, rzIn, diagIn, step);
    if (hxIn < 0) {
      g.box(CX - hxOut, y0, z0, CX + hxOut, y1, z1, mat);
    } else if (hxOut > hxIn) {
      g.box(CX - hxOut, y0, z0, CX - hxIn - 1, y1, z1, mat);
      g.box(CX + hxIn + 1, y0, z0, CX + hxOut, y1, z1, mat);
    }
  }
}

function buildPlinthAndFloors(g, m) {
  // Grounded stepped octagonal sandstone plinth flush at y = 0..GRADE-1 (topY = GRADE = 6 -> 0.51m)
  fillOctagonLayer(g, 0, 2, RX + 6, RZ + 6, R_DIAG + 8, m.plinthA);
  fillOctagonLayer(g, 3, GRADE - 2, RX + 3, RZ + 3, R_DIAG + 4, m.plinthB);
  fillOctagonLayer(g, GRADE - 1, GRADE - 1, RX + 1, RZ + 1, R_DIAG + 2, m.floorStone);
  fillOctagonRing(g, GRADE - 1, GRADE - 1, RX + 3, RZ + 3, R_DIAG + 4, RX - 1, RZ - 1, R_DIAG - 1, m.plinthTrim);
}

function buildOctagonalShellAndButtresses(g, m, isHighDetail) {
  const inRx = RX - 6;
  const inRz = RZ - 6;
  const inDiag = R_DIAG - 8;

  // Story 1 rusticated sandstone walls (y = GRADE .. FLOOR2-1)
  fillOctagonRing(g, GRADE, FLOOR2 - 1, RX, RZ, R_DIAG, inRx, inRz, inDiag, m.wallMain);
  // Story 2 warm ashlar walls (y = FLOOR2 .. FLOOR3-1)
  fillOctagonRing(g, FLOOR2, FLOOR3 - 1, RX - 1, RZ - 1, R_DIAG - 1, inRx, inRz, inDiag, m.wallWarm);
  // Story 3 clerestory drum walls (y = FLOOR3 .. PLATE-1)
  fillOctagonRing(g, FLOOR3, PLATE - 1, RX - 2, RZ - 2, R_DIAG - 2, inRx, inRz, inDiag, m.wallMain);

  // Bold projecting stone stringcourses & gilt belt moldings at each story line
  for (const sy of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    fillOctagonRing(g, sy, sy + 2, RX + 2, RZ + 2, R_DIAG + 3, inRx, inRz, inDiag, m.cornice);
    if (isHighDetail) {
      fillOctagonRing(g, sy + 3, sy + 3, RX + 2, RZ + 2, R_DIAG + 3, RX - 1, RZ - 1, R_DIAG - 1, m.gilt);
    }
  }
  // Crown parapet along PLATE
  fillOctagonRing(g, PLATE, PLATE + 5, RX + 1, RZ + 1, R_DIAG + 2, RX - 4, RZ - 4, R_DIAG - 6, m.cornice);

  // Eight monumental stepped corner piers + pinnacles at octagonal vertices
  const vxOff = R_DIAG - RZ;
  const vzOff = R_DIAG - RX;
  const cornerVerts = [
    [RX, vzOff],
    [RX, -vzOff],
    [-RX, vzOff],
    [-RX, -vzOff],
    [vxOff, RZ],
    [-vxOff, RZ],
    [vxOff, -RZ],
    [-vxOff, -RZ],
  ];
  for (const [vx, vz] of cornerVerts) {
    const px = CX + vx;
    const pz = CZ + vz;
    g.box(px - 4, 0, pz - 4, px + 4, FLOOR2, pz + 4, m.quoinDark);
    g.box(px - 3, FLOOR2 + 1, pz - 3, px + 3, FLOOR3, pz + 3, m.pilaster);
    g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE + 12, pz + 2, m.pilaster);
    if (isHighDetail) {
      g.box(px - 3, PLATE + 4, pz - 3, px + 3, PLATE + 6, pz + 3, m.cornice);
      g.box(px - 1, PLATE + 13, pz - 1, px + 1, PLATE + 17, pz + 1, m.gilt);
    }
  }

  // Four sculptural diagonal flying buttresses bracing the 3F drum & dome (NE, NW, SE, SW)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const outerX = CX + sx * 56;
      const outerZ = CZ + sz * 54;
      g.box(outerX - 3, 0, outerZ - 3, outerX + 3, FLOOR3 + 14, outerZ + 3, m.quoinDark);
      g.box(outerX - 2, FLOOR3 + 15, outerZ - 2, outerX + 2, PLATE + 4, outerZ + 2, m.pilaster);
      if (isHighDetail) {
        g.box(outerX - 1, PLATE + 5, outerZ - 1, outerX + 1, PLATE + 10, outerZ + 1, m.gilt);
      }
      for (let i = 0; i <= 10; i += 2) {
        const fx = Math.round(outerX - sx * i * 1.1);
        const fz = Math.round(outerZ - sz * i * 1.05);
        const fy = FLOOR3 + 6 + Math.round(i * 2.6);
        g.box(fx - 2, fy, fz - 2, fx + 2, fy + 4, fz + 2, m.cornice);
      }
    }
  }
}

function carveDiagonalFacetWindows(g, m, glassSpecList, isHighDetail) {
  const diagCenters = [
    { sx: 1, sz: 1, rotY: Math.PI / 4 },
    { sx: -1, sz: 1, rotY: -Math.PI / 4 },
    { sx: 1, sz: -1, rotY: (3 * Math.PI) / 4 },
    { sx: -1, sz: -1, rotY: (-3 * Math.PI) / 4 },
  ];
  for (const { sx, sz, rotY } of diagCenters) {
    const wx = CX + sx * 54;
    const wz = CZ + sz * 52;
    for (const baseY of [FLOOR2 + 8, FLOOR3 + 8]) {
      g.clearBox(wx - 6, baseY, wz - 6, wx + 6, baseY + 22, wz + 6);
      g.box(wx - 7, baseY - 2, wz - 7, wx + 7, baseY - 1, wz + 7, m.cornice);
      g.box(wx - 7, baseY + 23, wz - 7, wx + 7, baseY + 25, wz + 7, m.cornice);
      if (isHighDetail) {
        g.box(wx - 1, baseY, wz - 1, wx + 1, baseY + 22, wz + 1, m.pilaster);
      }
      glassSpecList.push({
        vx: wx,
        vy: baseY + 11,
        vz: wz,
        wVox: 11,
        hVox: 20,
        rotY,
        tint: 0xdcf0ff,
      });
    }
  }
}

function buildSouthGrandPortico(g, m, glassSpecList, clothSpecList, isHighDetail) {
  const zWall = CZ + RZ;
  const zFront = zWall + 14;

  // Grounded stepped grand entry podium & front staircase descending smoothly to y = 0
  g.box(CX - 34, 0, zWall - 2, CX + 34, GRADE - 1, zFront + 2, m.plinthA);
  for (let s = 0; s < GRADE; s += 2) {
    const stepZ = zFront + 2 + (GRADE - s) * 2;
    g.box(CX - 28, 0, zFront + 2, CX + 28, s + 1, stepZ, m.plinthTrim);
  }
  for (const sx of [-1, 1]) {
    g.box(CX + sx * 29 - 2, 0, zFront + 2, CX + sx * 29 + 2, GRADE + 6, zFront + 14, m.quoinDark);
    g.box(CX + sx * 29 - 2, GRADE + 7, zFront + 2, CX + sx * 29 + 2, GRADE + 8, zFront + 14, m.gilt);
  }

  // Four monumental portico columns rising to FLOOR3 + 6
  const colXs = [CX - 29, CX - 19, CX + 19, CX + 29];
  for (const cx of colXs) {
    g.box(cx - 3, GRADE, zFront - 3, cx + 3, GRADE + 5, zFront + 3, m.quoinDark);
    g.box(cx - 2, GRADE + 6, zFront - 2, cx + 2, FLOOR3 + 4, zFront + 2, m.pilaster);
    g.box(cx - 3, FLOOR3 + 5, zFront - 3, cx + 3, FLOOR3 + 8, zFront + 3, m.gilt);
  }

  // Portico entablature & deep projecting cornice (y = FLOOR3+9 .. FLOOR3+16)
  g.box(CX - 34, FLOOR3 + 9, zWall - 2, CX + 34, FLOOR3 + 15, zFront + 4, m.cornice);
  g.box(CX - 35, FLOOR3 + 16, zWall - 2, CX + 35, FLOOR3 + 17, zFront + 5, m.gilt);

  // Sculpted classical triangular pediment with recessed belfry arch (y = FLOOR3+18 .. PLATE+18)
  for (let dy = 0; dy <= 22; dy += 2) {
    const hw = Math.max(8, 34 - Math.round(dy * 1.25));
    g.box(CX - hw, FLOOR3 + 18 + dy, zWall, CX + hw, FLOOR3 + 19 + dy, zFront + 2, m.wallWarm);
    g.box(CX - hw - 2, FLOOR3 + 18 + dy, zFront + 2, CX - hw + 2, FLOOR3 + 20 + dy, zFront + 4, m.cornice);
    g.box(CX + hw - 2, FLOOR3 + 18 + dy, zFront + 2, CX + hw + 2, FLOOR3 + 20 + dy, zFront + 4, m.cornice);
  }
  // Hollow out central belfry arch inside pediment for the real kinetic auction bell
  g.clearBox(CX - 8, FLOOR3 + 18, zWall + 2, CX + 8, PLATE + 14, zFront + 4);
  g.box(CX - 10, FLOOR3 + 18, zFront - 2, CX - 9, PLATE + 14, zFront + 3, m.pilaster);
  g.box(CX + 9, FLOOR3 + 18, zFront - 2, CX + 10, PLATE + 14, zFront + 3, m.pilaster);
  g.box(CX - 10, PLATE + 14, zFront - 2, CX + 10, PLATE + 16, zFront + 3, m.gilt);

  // Real named kinetic Auction Bell (`auction_bell`) suspended inside belfry arch
  const bellZ = zFront - 2;
  g.box(CX - 1, PLATE + 9, bellZ - 1, CX + 1, PLATE + 14, bellZ + 1, m.bronze, 'auction_bell');
  g.box(CX - 3, PLATE + 5, bellZ - 3, CX + 3, PLATE + 9, bellZ + 3, m.gilt, 'auction_bell');
  g.box(CX - 5, PLATE + 1, bellZ - 5, CX + 5, PLATE + 5, bellZ + 5, m.gilt, 'auction_bell');
  g.box(CX - 1, PLATE - 1, bellZ - 1, CX + 1, PLATE + 1, bellZ + 1, m.bronze, 'auction_bell');

  // Truly hollowed unobstructed Main South Portal (clearWidth = 34 vox = 2.89m, clearHeight = 44 vox = 3.74m)
  g.clearBox(CX - 17, GRADE, zWall - 12, CX + 17, GRADE + 44, zWall + 6);
  g.box(CX - 20, GRADE + 1, zWall - 2, CX - 18, GRADE + 45, zWall + 3, m.pilaster);
  g.box(CX + 18, GRADE + 1, zWall - 2, CX + 20, GRADE + 45, zWall + 3, m.pilaster);
  g.box(CX - 20, GRADE + 45, zWall - 2, CX + 20, GRADE + 48, zWall + 4, m.cornice);
  g.box(CX - 3, GRADE + 45, zWall + 2, CX + 3, GRADE + 51, zWall + 5, m.gilt);

  // Real named kinetic Double Bronze Doors (`auction_door_left`, `auction_door_right`)
  // Hinged open along the inside jamb walls so the 34-vox central doorway stays 100% clear!
  g.box(CX - 19, GRADE + 1, zWall - 11, CX - 18, GRADE + 42, zWall - 1, m.doorBronze, 'auction_door_left');
  if (isHighDetail) {
    g.box(CX - 18, GRADE + 10, zWall - 10, CX - 18, GRADE + 12, zWall - 2, m.gilt, 'auction_door_left');
    g.box(CX - 18, GRADE + 30, zWall - 10, CX - 18, GRADE + 32, zWall - 2, m.gilt, 'auction_door_left');
  }
  g.box(CX + 18, GRADE + 1, zWall - 11, CX + 19, GRADE + 42, zWall - 1, m.doorBronze, 'auction_door_right');
  if (isHighDetail) {
    g.box(CX + 18, GRADE + 10, zWall - 10, CX + 18, GRADE + 12, zWall - 2, m.gilt, 'auction_door_right');
    g.box(CX + 18, GRADE + 30, zWall - 10, CX + 18, GRADE + 32, zWall - 2, m.gilt, 'auction_door_right');
  }

  // 2F Grand Portico Clerestory Window above portal
  g.clearBox(CX - 12, FLOOR2 + 8, zWall - 7, CX + 12, FLOOR2 + 30, zWall + 2);
  g.box(CX - 14, FLOOR2 + 6, zWall - 1, CX + 14, FLOOR2 + 7, zWall + 3, m.cornice);
  g.box(CX - 14, FLOOR2 + 31, zWall - 1, CX + 14, FLOOR2 + 33, zWall + 3, m.cornice);
  glassSpecList.push({
    vx: CX,
    vy: FLOOR2 + 19,
    vz: zWall - 1,
    wVox: 22,
    hVox: 21,
    rotY: 0,
    tint: 0xdff2ff,
  });

  // Carved gilded stone Auction Charter Plaque beside west portico cheek
  g.box(CX - 34, GRADE + 14, zFront + 1, CX - 24, GRADE + 26, zFront + 3, m.bronze);
  g.box(CX - 33, GRADE + 15, zFront + 2, CX - 25, GRADE + 25, zFront + 3, isHighDetail ? m.plaqueFace : m.cornice);
  if (isHighDetail) {
    g.box(CX - 34, GRADE + 26, zFront + 1, CX - 24, GRADE + 27, zFront + 4, m.gilt);
  }

  // Flanking crimson-and-gold auction heraldic banners (clothParts)
  for (const sx of [-1, 1]) {
    clothSpecList.push({
      vx: CX + sx * 24,
      vy: FLOOR2 + 24,
      vz: zFront + 3.5,
      wM: 1.05,
      hM: 3.1,
      rot: [0, 0, 0],
      tint: sx < 0 ? 0x9e2524 : 0xc58d2c,
      pin: 'top',
      amp: 0.11,
    });
  }
}

function buildNorthHighReliefEscrowApse(g, m, glassSpecList, isHighDetail) {
  // High-relief projecting North Escrow Apse & Juliet Loggia (-Z face) — eliminates low_relief:rear!
  const zWall = CZ - RZ;
  const zRear = zWall - 12;

  g.box(CX - 32, 0, zRear - 2, CX + 32, GRADE - 1, zWall + 2, m.plinthA);
  for (let s = 0; s < GRADE; s += 2) {
    const stepZ = zRear - 2 - (GRADE - s) * 2;
    g.box(CX - 18, 0, stepZ, CX + 18, s + 1, zRear - 2, m.plinthTrim);
  }

  for (const sx of [-1, 1]) {
    const bx = CX + sx * 26;
    g.box(bx - 5, 0, zRear, bx + 5, FLOOR2, zWall + 2, m.quoinDark);
    g.box(bx - 4, FLOOR2 + 1, zRear + 1, bx + 4, FLOOR3, zWall + 2, m.pilaster);
    g.box(bx - 3, FLOOR3 + 1, zRear + 2, bx + 3, PLATE + 8, zWall + 2, m.pilaster);
    g.box(bx - 4, FLOOR2 - 2, zRear - 1, bx + 4, FLOOR2, zWall + 2, m.cornice);
    g.box(bx - 4, FLOOR3 - 2, zRear, bx + 4, FLOOR3, zWall + 2, m.cornice);
    if (isHighDetail) {
      g.box(bx - 2, PLATE + 9, zRear + 3, bx + 2, PLATE + 14, zWall - 4, m.gilt);
    }
  }

  // Rear projecting escrow apse walls & deep arched Rear Escrow Portal (24 vox = 2.04m wide, 36 vox = 3.06m tall)
  g.box(CX - 22, GRADE, zRear + 2, CX + 22, FLOOR2 - 2, zWall + 2, m.wallMain);
  g.clearBox(CX - 12, GRADE, zRear, CX + 12, GRADE + 36, zWall + 6);
  g.box(CX - 15, GRADE + 1, zRear, CX - 13, GRADE + 37, zRear + 3, m.pilaster);
  g.box(CX + 13, GRADE + 1, zRear, CX + 15, GRADE + 37, zRear + 3, m.pilaster);
  g.box(CX - 16, GRADE + 37, zRear - 1, CX + 16, GRADE + 40, zRear + 4, m.cornice);
  g.box(CX - 3, GRADE + 38, zRear - 2, CX + 3, GRADE + 42, zRear + 1, m.gilt);

  // 2F Cantilevered Juliet Loggia Balcony with carved stone balustrade & triple arched windows
  g.box(CX - 23, FLOOR2 - 3, zRear - 3, CX + 23, FLOOR2, zWall + 2, m.cornice);
  for (let kx = CX - 20; kx <= CX + 20; kx += 8) {
    g.box(kx - 1, FLOOR2 - 7, zRear - 2, kx + 1, FLOOR2 - 4, zRear + 2, m.quoinDark);
  }
  g.box(CX - 22, FLOOR2 + 1, zRear - 2, CX + 22, FLOOR2 + 2, zRear, m.pilaster);
  g.box(CX - 22, FLOOR2 + 9, zRear - 2, CX + 22, FLOOR2 + 11, zRear, m.cornice);
  for (let bx = CX - 20; bx <= CX + 20; bx += 5) {
    g.box(bx, FLOOR2 + 3, zRear - 2, bx + 1, FLOOR2 + 8, zRear - 1, m.pilaster);
  }
  for (const wx of [CX - 14, CX, CX + 14]) {
    g.clearBox(wx - 4, FLOOR2 + 8, zWall - 2, wx + 4, FLOOR2 + 32, zWall + 7);
    g.box(wx - 5, FLOOR2 + 33, zWall - 3, wx + 5, FLOOR2 + 35, zWall + 1, m.cornice);
    glassSpecList.push({
      vx: wx,
      vy: FLOOR2 + 20,
      vz: zWall + 1,
      wVox: 8,
      hVox: 23,
      rotY: Math.PI,
      tint: 0xdcf0ff,
    });
  }

  // 3F Deep-recessed Octagonal Rose-Tracery Window & Crowned Rear Pediment Gable
  g.clearBox(CX - 12, FLOOR3 + 8, zWall - 2, CX + 12, FLOOR3 + 32, zWall + 7);
  g.box(CX - 14, FLOOR3 + 6, zWall - 4, CX + 14, FLOOR3 + 8, zWall + 1, m.cornice);
  g.box(CX - 14, FLOOR3 + 32, zWall - 4, CX + 14, FLOOR3 + 34, zWall + 1, m.cornice);
  g.box(CX - 14, FLOOR3 + 8, zWall - 4, CX - 12, FLOOR3 + 32, zWall + 1, m.pilaster);
  g.box(CX + 12, FLOOR3 + 8, zWall - 4, CX + 14, FLOOR3 + 32, zWall + 1, m.pilaster);
  if (isHighDetail) {
    g.box(CX - 1, FLOOR3 + 8, zWall - 2, CX + 1, FLOOR3 + 32, zWall, m.gilt);
    g.box(CX - 12, FLOOR3 + 19, zWall - 2, CX + 12, FLOOR3 + 21, zWall, m.gilt);
  }
  glassSpecList.push({
    vx: CX,
    vy: FLOOR3 + 20,
    vz: zWall + 1,
    wVox: 22,
    hVox: 22,
    rotY: Math.PI,
    tint: 0xffe4b0,
  });

  for (let dy = 0; dy <= 16; dy += 2) {
    const hw = Math.max(6, 26 - Math.round(dy * 1.25));
    g.box(CX - hw, PLATE + dy, zWall - 4, CX + hw, PLATE + dy + 1, zWall + 2, m.cornice);
  }
  if (isHighDetail) {
    g.box(CX - 2, PLATE + 17, zWall - 3, CX + 2, PLATE + 21, zWall, m.gilt);
  }
}

function buildLateralPavilions(g, m, glassSpecList, clothSpecList, isHighDetail) {
  for (const sx of [-1, 1]) {
    const xWall = CX + sx * RX;
    const xOut = xWall + sx * 10;
    const x0 = Math.min(xWall, xOut);
    const x1 = Math.max(xWall, xOut);
    const rotY = sx > 0 ? Math.PI / 2 : -Math.PI / 2;

    g.box(x0 - 1, 0, CZ - 26, x1 + 1, GRADE, CZ + 26, m.plinthA);
    for (const sz of [-22, 22]) {
      g.box(x0, 0, CZ + sz - 3, x1, FLOOR3 + 8, CZ + sz + 3, m.quoinDark);
      g.box(x0, FLOOR3 + 9, CZ + sz - 2, x1, PLATE + 6, CZ + sz + 2, m.pilaster);
    }

    for (const [wy, wh] of [
      [GRADE + 12, 24],
      [FLOOR2 + 8, 24],
      [FLOOR3 + 8, 22],
    ]) {
      g.clearBox(xWall - 6, wy, CZ - 12, xWall + 6, wy + wh, CZ + 12);
      const sxIn = Math.min(xWall - sx * 2, xWall + sx * 4);
      const sxOut = Math.max(xWall - sx * 2, xWall + sx * 4);
      g.box(sxIn, wy - 2, CZ - 14, sxOut, wy - 1, CZ + 14, m.cornice);
      g.box(sxIn, wy + wh + 1, CZ - 14, sxOut, wy + wh + 3, CZ + 14, m.cornice);
      if (isHighDetail) {
        g.box(xWall + sx * 1, wy, CZ - 1, xWall + sx * 2, wy + wh, CZ + 1, m.pilaster);
      }
      glassSpecList.push({
        vx: xWall + sx * 1,
        vy: wy + Math.floor(wh / 2),
        vz: CZ,
        wVox: 22,
        hVox: wh - 2,
        rotY,
        tint: 0xdcf0ff,
      });
    }

    for (let dy = 0; dy <= 12; dy += 2) {
      const hw = Math.max(6, 24 - dy * 1.4);
      g.box(xWall - 2, PLATE + dy, CZ - hw, xWall + 2, PLATE + dy + 1, CZ + hw, m.cornice);
    }

    clothSpecList.push({
      vx: xOut + sx * 2,
      vy: FLOOR2 - 2,
      vz: CZ,
      wM: 3.1,
      hM: 1.3,
      rot: [0, rotY, 0],
      tint: sx > 0 ? m.pal.awningA : m.pal.awningB,
      pin: 'top',
      amp: 0.08,
    });
  }
}

function buildEmptyInteriorGalleriesAndStairs(g, m, isHighDetail) {
  // Pure empty 3-story structural interior shell — ZERO baked auction tables, chairs, lecterns, or crates!
  const colR = 40;
  for (let i = 0; i < 8; i += 1) {
    const ang = (i + 0.5) * (Math.PI / 4);
    const colX = CX + Math.round(Math.cos(ang) * colR);
    const colZ = CZ + Math.round(Math.sin(ang) * colR);
    g.box(colX - 2, GRADE, colZ - 2, colX + 2, GRADE + 5, colZ + 2, m.quoinDark);
    g.box(colX - 1, GRADE + 6, colZ - 1, colX + 1, PLATE - 2, colZ + 1, m.pilaster);
    if (isHighDetail) {
      for (const capY of [FLOOR2 - 4, FLOOR3 - 4, PLATE - 4]) {
        g.box(colX - 2, capY, colZ - 2, colX + 2, capY + 2, colZ + 2, m.gilt);
      }
    }
  }

  // Empty 2nd-floor octagonal ring gallery deck & balustrade (topY = FLOOR2 = 52 -> 4.42m)
  fillOctagonRing(g, FLOOR2 - 2, FLOOR2 - 1, RX - 6, RZ - 6, R_DIAG - 8, 38, 36, 52, m.oakPlank);
  fillOctagonRing(g, FLOOR2, FLOOR2 + 8, 40, 38, 56, 36, 34, 50, m.oakDark);

  // Empty 3rd-floor octagonal ring gallery deck & balustrade (topY = FLOOR3 = 94 -> 7.99m)
  fillOctagonRing(g, FLOOR3 - 2, FLOOR3 - 1, RX - 7, RZ - 7, R_DIAG - 9, 42, 40, 58, m.oakPlank);
  fillOctagonRing(g, FLOOR3, FLOOR3 + 8, 44, 42, 62, 40, 38, 56, m.oakDark);

  // Continuous LOD0/LOD1-walkable L-staircases (rise=2, run=4, width=12, even-aligned)
  // 1F (topY=6) -> 2F (topY=52): West-North grand staircase (23 steps)
  // Flight 1A: West gallery (x=42..53), South->North z=123..64 (15 steps, topY=8..36)
  g.clearBox(40, FLOOR2 - 3, 44, 55, FLOOR3 - 4, 125);
  for (let s = 0; s < 15; s += 1) {
    const zHi = 123 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    g.clearBox(40, yTop, zLo, 55, FLOOR3 - 4, zHi);
    g.box(42, yBot, zLo, 53, yTop - 1, zHi, m.oakPlank);
  }
  // NW mid-landing (x=42..55, z=46..63, topY=36)
  g.clearBox(40, 36, 44, 55, FLOOR3 - 4, 63);
  g.box(42, 33, 46, 55, 35, 63, m.oakPlank);
  g.box(42, GRADE, 46, 43, 32, 47, m.oakDark);
  // Flight 1B: North gallery (z=46..57), West->East x=56..87 (8 steps, topY=38..52)
  g.clearBox(54, FLOOR2 - 3, 44, 87, FLOOR3 - 4, 59);
  for (let s = 0; s < 8; s += 1) {
    const xLo = 56 + s * 4;
    const xHi = xLo + 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 44, xHi, FLOOR3 - 4, 59);
    g.box(xLo, yBot, 46, xHi, yTop - 1, 57, m.oakPlank);
  }

  // 2F (topY=52) -> 3F (topY=94): East-North grand staircase (21 steps)
  // Flight 2A: East gallery (x=142..153), South->North z=115..64 (13 steps, topY=54..78)
  g.clearBox(140, FLOOR3 - 3, 44, 155, 114, 117);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 115 - s * 4;
    const zLo = zHi - 3;
    const yTop = FLOOR2 + 2 + s * 2;
    const yBot = Math.max(FLOOR2 - 2, yTop - 4);
    g.clearBox(140, yTop, zLo, 155, 114, zHi);
    g.box(142, yBot, zLo, 153, yTop - 1, zHi, m.oakPlank);
  }
  // NE mid-landing (x=140..153, z=46..63, topY=78)
  g.clearBox(140, 78, 44, 155, 114, 63);
  g.box(140, 75, 46, 153, 77, 63, m.oakPlank);
  g.box(152, FLOOR2, 46, 153, 74, 47, m.oakDark);
  // Flight 2B: North gallery (z=46..57), East->West x=139..108 (8 steps, topY=80..94)
  g.clearBox(108, FLOOR3 - 3, 44, 139, PLATE - 1, 59);
  for (let s = 0; s < 8; s += 1) {
    const xHi = 139 - s * 4;
    const xLo = xHi - 3;
    const yTop = 80 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 44, xHi, PLATE - 1, 59);
    g.box(xLo, yBot, 46, xHi, yTop - 1, 57, m.oakPlank);
  }
}

function buildOctagonalDomeAndOculus(g, m, glassSpecList, isHighDetail) {
  const domeH = 38;
  const baseRx = RX - 3;
  const baseRz = RZ - 3;
  const topR = 18;
  const yStep = isHighDetail ? 4 : 6;

  for (let dy = 0; dy <= domeH; dy += yStep) {
    const t = dy / domeH;
    const curve = Math.cos(t * Math.PI * 0.48);
    const rx = Math.max(topR, Math.round((topR + (baseRx - topR) * Math.pow(curve, 0.86)) / 6) * 6);
    const rz = Math.max(topR, Math.round((topR + (baseRz - topR) * Math.pow(curve, 0.86)) / 6) * 6);
    const diag = Math.round(((rx + rz) * 0.71) / 6) * 6;
    const y0 = PLATE + dy;
    const y1 = Math.min(PLATE + domeH, y0 + yStep - 1);

    const nextT = Math.min(1, (dy + yStep) / domeH);
    const nextCurve = Math.cos(nextT * Math.PI * 0.48);
    const nextRx = Math.max(topR, Math.round((topR + (baseRx - topR) * Math.pow(nextCurve, 0.86)) / 6) * 6);
    const nextRz = Math.max(topR, Math.round((topR + (baseRz - topR) * Math.pow(nextCurve, 0.86)) / 6) * 6);
    const nextDiag = Math.round(((nextRx + nextRz) * 0.71) / 6) * 6;
    const rxIn = Math.max(topR - 4, Math.min(rx - 5, nextRx - 2));
    const rzIn = Math.max(topR - 4, Math.min(rz - 5, nextRz - 2));
    const diagIn = Math.max(Math.round((topR - 4) * 1.41), Math.min(diag - 7, nextDiag - 3));

    const courseCol = dy % 12 === 0 ? m.verdigris : dy % 8 === 0 ? m.domeSub : m.domeMain;
    fillOctagonRing(g, y0, y1, rx, rz, diag, rxIn, rzIn, diagIn, courseCol);

    // 4 cardinal gilt-bronze structural dome ribs
    g.box(CX - 2, y0, CZ - rz - 1, CX + 2, y1, CZ - rz + 2, m.gilt);
    g.box(CX - 2, y0, CZ + rz - 2, CX + 2, y1, CZ + rz + 1, m.gilt);
    g.box(CX - rx - 1, y0, CZ - 2, CX - rx + 2, y1, CZ + 2, m.gilt);
    g.box(CX + rx - 2, y0, CZ - 2, CX + rx + 1, y1, CZ + 2, m.gilt);
  }

  // Stepped collar ring at crown of dome (y = 172..175)
  fillOctagonRing(g, 172, 174, 22, 22, 30, 14, 14, 20, m.cornice);
  fillOctagonRing(g, 175, 175, 22, 22, 30, 14, 14, 20, m.gilt);

  // Octagonal Glazed Oculus Lantern (y = 176..187)
  const lR = 16;
  const lDiag = 22;
  const lanternVerts = [
    [lR, lDiag - lR],
    [lR, -(lDiag - lR)],
    [-lR, lDiag - lR],
    [-lR, -(lDiag - lR)],
    [lDiag - lR, lR],
    [-(lDiag - lR), lR],
    [lDiag - lR, -lR],
    [-(lDiag - lR), -lR],
  ];
  for (const [vx, vz] of lanternVerts) {
    g.box(CX + vx - 1, 175, CZ + vz - 1, CX + vx + 1, 187, CZ + vz + 1, m.pilaster);
  }
  for (let i = 0; i < 8; i += 1) {
    const ang = i * (Math.PI / 4);
    glassSpecList.push({
      vx: CX + Math.sin(ang) * (lR - 1),
      vy: 181,
      vz: CZ + Math.cos(ang) * (lR - 1),
      wVox: 10,
      hVox: 11,
      rotY: ang,
      tint: 0xffe4a8,
    });
  }

  // Lantern cornice, verdigris cupola & gilt finial spire (y = 187..195)
  fillOctagonLayer(g, 187, 188, 18, 18, 25, m.cornice);
  fillOctagonLayer(g, 189, 190, 13, 13, 18, m.verdigris);
  fillOctagonLayer(g, 191, 192, 8, 8, 11, m.bronze);
  g.box(CX - 2, 193, CZ - 2, CX + 2, 193, CZ + 2, m.gilt);
  g.box(CX - 1, 194, CZ - 1, CX + 1, 195, CZ + 1, m.gilt);
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const offX = -((minX + maxX + 1) * 0.5) * VS;
  const offY = -(minY * VS);
  const offZ = -((minZ + maxZ + 1) * 0.5) * VS;
  return { offX, offY, offZ };
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos?.length) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
      if (pos[i] > maxY) maxY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos?.length) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= minY;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = r4(maxY - minY);
    }
    if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
      handle.object3D.bounds.min.y = 0;
      handle.object3D.bounds.max.y = r4(maxY - minY);
    }
  } else {
    if (handle.bounds?.min) handle.bounds.min.y = 0;
    if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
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
function _ensureKineticTransform(node) {
  if (!node) return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const px = Array.isArray(node.position) ? node.position[0] : (node.position?.x ?? 0);
    const py = Array.isArray(node.position) ? node.position[1] : (node.position?.y ?? 0);
    const pz = Array.isArray(node.position) ? node.position[2] : (node.position?.z ?? 0);
    node.position = _makeKineticVec3(px, py, pz);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    node.quaternion = _makeKineticQuat(0, 0, 0, 1);
  }
  if (typeof node.updateMatrix !== 'function') node.updateMatrix = () => {};
  return node;
}

function bindNamedKineticNodes(handle, kineticParts) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targetNames = new Set(kineticParts.map((k) => k.node));
  const bufs = obj.buffers || [];
  const namedMap = new Map();

  for (let i = 0; i < bufs.length; i += 1) {
    const buf = bufs[i];
    if (buf && targetNames.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (obj.children?.[i]) {
        obj.children[i].name = buf.materialKey;
        _ensureKineticTransform(obj.children[i]);
        namedMap.set(buf.materialKey, obj.children[i]);
      } else {
        _ensureKineticTransform(buf);
        namedMap.set(buf.materialKey, buf);
      }
    }
  }

  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = (name) => {
      if (obj.name === name) return obj;
      if (namedMap.has(name)) return namedMap.get(name);
      if (Array.isArray(obj.children)) {
        for (const c of obj.children) {
          if (c?.name === name) return c;
        }
      }
      for (const b of bufs) {
        if (b?.name === name) return b;
      }
      return null;
    };
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const sg = makeScaledGrid(g);
  const m = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(sg, m, isHighDetail);
  buildOctagonalShellAndButtresses(sg, m, isHighDetail);
  carveDiagonalFacetWindows(sg, m, glassSpecs, isHighDetail);
  buildSouthGrandPortico(sg, m, glassSpecs, clothSpecs, isHighDetail);
  buildNorthHighReliefEscrowApse(sg, m, glassSpecs, isHighDetail);
  buildLateralPavilions(sg, m, glassSpecs, clothSpecs, isHighDetail);
  buildEmptyInteriorGalleriesAndStairs(sg, m, isHighDetail);
  buildOctagonalDomeAndOculus(sg, m, glassSpecs, isHighDetail);

  // Native 0.0625m ArchitecturalRelief on South Grand Portico & North Escrow Apse
  const wfSouth = wallFrame(g, 'front', sc1(CZ + RZ));
  archRing(wfSouth, {
    center: sc0(CX),
    spring: sc0(GRADE + 22),
    radius: Math.round(18 * SCALE_S),
    thickness: Math.round(4 * SCALE_S),
    depth: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.gilt,
  });
  steppedPier(wfSouth, {
    center: sc0(CX - 24),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 2),
    half: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    trim: m.cornice,
  });
  steppedPier(wfSouth, {
    center: sc0(CX + 24),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 2),
    half: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    trim: m.cornice,
  });
  const wfNorth = wallFrame(g, 'rear', sc0(CZ - RZ));
  archRing(wfNorth, {
    center: sc0(CX),
    spring: sc0(GRADE + 20),
    radius: Math.round(14 * SCALE_S),
    thickness: Math.round(3 * SCALE_S),
    depth: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.bronze,
  });

  const { offX, offY, offZ } = measureOffsets(g);
  const mX = (vx) => r4((vx * SCALE_S + 0.5 * SCALE_S) * VS + offX);
  const mY = (vy) => r4(vy * SCALE_S * VS + offY);
  const mZ = (vz) => r4((vz * SCALE_S + 0.5 * SCALE_S) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * SCALE_S * VS), r4(p.hVox * SCALE_S * VS)]),
        tint: p.tint,
      };
      item.rotation = Object.freeze([0, r4(p.rotY || 0), 0]);
      return Object.freeze(item);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.09,
      })
    )
  );

  const zWall = CZ + RZ;
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'auction_door_left',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - 18), mY(GRADE + 1), mZ(zWall - 1)]),
      amplitude: 0.45,
      speed: 0.9,
    }),
    Object.freeze({
      node: 'auction_door_right',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX + 18), mY(GRADE + 1), mZ(zWall - 1)]),
      amplitude: -0.45,
      speed: 0.9,
    }),
    Object.freeze({
      node: 'auction_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 14), mZ(zWall + 12)]),
      amplitude: 0.32,
      speed: 1.8,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    facadePlan,
    interiorMeta,
    shellSpec: SHELL_SPEC,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle, kineticParts);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.25,16,15.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.142,0,-3.839],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.142,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.142,4.2,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.839],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.2,-3.839],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.142,"z":0,"hx":3.383,"hz":6.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.403,"z":-3.1553,"hx":3.122,"hz":3.6823,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.403,"z":3.7023,"hx":3.122,"hz":3.1353,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.142,"z":0,"hx":3.383,"hz":6.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.403,"z":0,"hx":3.122,"hz":6.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.142,"z":0,"hx":3.383,"hz":6.8375,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.403,"z":0,"hx":3.122,"hz":6.8375,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1122,0,-3.1553],[1.5298,0,-3.1553]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.403,0,-0.9459],[3.403,0,1.8211]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1122,4.2,0],[1.5298,4.2,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.1122,8.4,0],[1.5298,8.4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.142,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.403,0,-3.1553]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.403,0,3.7023]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.142,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.403,4.2,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.142,8.4,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.403,8.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.839,"hx":6.525,"hz":2.9985,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-3.5335,"z":3.0185,"hx":2.9915,"hz":3.819,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.0115,"z":3.0185,"hx":3.5135,"hz":3.819,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.839,"hx":6.525,"hz":2.9985,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":3.0185,"hx":6.525,"hz":3.819,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.839,"hx":6.525,"hz":2.9985,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":3.0185,"hx":6.525,"hz":3.819,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-3.5335,0,-2.0399],[-3.5335,0,0.7271]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.7386,0,3.0185],[0.9034,0,3.0185]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-2.0399],[0,4.2,0.7271]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,8.4,-2.0399],[0,8.4,0.7271]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.839]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-3.5335,0,3.0185]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.0115,0,3.0185]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-3.839]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,3.0185]},{"id":"target_f2_study_loft","kind":"room","at":[0,8.4,-3.839]},{"id":"target_f2_garret_store","kind":"room","at":[0,8.4,3.0185]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'auction_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.53, 0.595, 6.205]),
    amplitude: 0.45,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'auction_door_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([1.53, 0.595, 6.205]),
    amplitude: -0.45,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'auction_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 12.155, 7.31]),
    amplitude: 0.32,
    speed: 1.8,
  }),
]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.6,"z":8.475},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.6,"z":7.575},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.6,"z":8.475},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-2.1,"y":0.6,"z":-0.675},"yaw":3.1416},"contactLocal":{"position":{"x":-2.1,"y":0.6,"z":-1.425},"yaw":3.1416},"exitLocal":{"position":{"x":-2.1,"y":0.6,"z":-0.675},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":2.1,"y":0.6,"z":1.605},"yaw":3.1416},"contactLocal":{"position":{"x":2.1,"y":0.6,"z":0.855},"yaw":3.1416},"exitLocal":{"position":{"x":2.1,"y":0.6,"z":1.605},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":2.1,"y":0.6,"z":-1.01},"yaw":3.1416},"contactLocal":{"position":{"x":2.1,"y":0.6,"z":-1.71},"yaw":3.1416},"exitLocal":{"position":{"x":2.1,"y":0.6,"z":-1.01},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":3.1416}}]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

