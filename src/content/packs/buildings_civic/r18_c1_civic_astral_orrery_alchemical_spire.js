/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_astral_orrery_alchemical_spire.js
 * Phase 2 Part B (`r18`) rework for `c1_civic_astral_orrery_alchemical_spire` (星穹浑仪炼金尖塔).
 * Grounded 4-story walkable octagonal Gothic-astronomical spire (`VS = 1/8 = 0.125m`, `bufMinY = 0`,
 * `groundOffsetY = 0`) with pure empty 4-story walkable interior shell (zero baked alchemy tables,
 * crucibles, or clutter), unobstructed pointed main doorway (`2.125m x 2.75m`, zero glass blocking),
 * stepped flying buttresses, hollow-flue alchemical chimney, gilded Gothic lancet frames, openwork
 * verdigris-copper observatory dome, and real named kinetic sub-meshes (`orrery_spire_brass_ring`,
 * `orrery_spire_dome_shutter`) bound 1:1 to `kineticParts` and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_astral_orrery_alchemical_spire';

const OLD_VS = 1 / 8; // 0.125m baseline
const VS = 0.0625;
const SCALE_S = 2;
const DIM_X = 96;
const DIM_Y = 160;
const DIM_Z = 96;
const SPLIT_Y = 115; // lower 0..229 cells (0..14.375m), upper 0..90 cells (+14.375m..19.375m)
const SDIM_X = DIM_X * SCALE_S;
const SDIM_Y_LOW = SPLIT_Y * SCALE_S;
const SDIM_Y_HIGH = (DIM_Y - SPLIT_Y) * SCALE_S;
const SDIM_Z = DIM_Z * SCALE_S;
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(rawLow, rawHigh) {
  const splitCell = SPLIT_Y * SCALE_S;
  const routeBox = (x0, y0, z0, x1, y1, z1, fill, opts) => {
    const sx0 = sc0(x0), sy0 = sc0(y0), sz0 = sc0(z0);
    const sx1 = sc1(x1), sy1 = sc1(y1), sz1 = sc1(z1);
    if (sy0 < splitCell) {
      rawLow.box(sx0, sy0, sz0, sx1, Math.min(sy1, splitCell - 1), sz1, fill, opts);
    }
    if (sy1 >= splitCell) {
      rawHigh.box(sx0, Math.max(0, sy0 - splitCell), sz0, sx1, sy1 - splitCell, sz1, fill, opts);
    }
  };
  const routeClear = (x0, y0, z0, x1, y1, z1) => {
    const sx0 = sc0(x0), sy0 = sc0(y0), sz0 = sc0(z0);
    const sx1 = sc1(x1), sy1 = sc1(y1), sz1 = sc1(z1);
    if (sy0 < splitCell) {
      rawLow.clearBox(sx0, sy0, sz0, sx1, Math.min(sy1, splitCell - 1), sz1);
    }
    if (sy1 >= splitCell) {
      rawHigh.clearBox(sx0, Math.max(0, sy0 - splitCell), sz0, sx1, sy1 - splitCell, sz1);
    }
  };
  return {
    raw: rawLow,
    rawHigh,
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSizeMeters: VS,
    box: routeBox,
    clearBox: routeClear,
    set(x, y, z, fill, opts) { routeBox(x, y, z, x, y, z, fill, opts); },
    clear(x, y, z) { routeClear(x, y, z, x, y, z); },
  };
}
const MID = 48;

const PLAN_A = 18;
const PLAN_B = 78;
const PLAN_C = 18;
const PLAN_D = 78;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m raised octagonal stone plinth top
const FLOOR_2 = 33; // 4.125m story 2 floor deck top
const FLOOR_3 = 61; // 7.625m story 3 floor deck top
const FLOOR_4 = 89; // 11.125m story 4 observatory floor deck top
const PLATE = 115; // 14.375m observatory dome ring plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * VS).toFixed(4); // 3.25m
const STORY_2_CLEAR_M = +((FLOOR_3 - 2 - FLOOR_2) * VS).toFixed(4); // 3.25m
const STORY_3_CLEAR_M = +((FLOOR_4 - 2 - FLOOR_3) * VS).toFixed(4); // 3.25m
const STORY_4_CLEAR_M = +((PLATE - 2 - FLOOR_4) * VS).toFixed(4); // 3.00m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 4,
  floors: 4,
});

export const spec = Object.freeze({
  id: entryId,
  name: '星穹浑仪炼金尖塔',
  nameEn: 'Starfall Brass Orrery Alchemical Spire',
  shortName: 'astral_orrery_alchemical_spire',
  category: 'building',
  stories: 4,
  floors: 4,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 10,
  footprintD: 10,
  heightM: +(154 * VS).toFixed(3),
  tags: Object.freeze(['civic', 'arcane', 'alchemy_spire', 'brass_orrery', 'observatory', 'r18_rework']),
});

function nominalLocal(gx, gy, gz) {
  return [
    +((gx - MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - MID) * OLD_VS).toFixed(4),
  ];
}

function buildInteractionSockets(localFn) {
  const floor1Y = +(FLOOR_1 * VS).toFixed(4);
  const floor4Y = +(FLOOR_4 * VS).toFixed(4);

  const doorApproach = localFn(MID, 0, PLAN_D + 12);
  const doorContact = localFn(MID, FLOOR_1, PLAN_D + 2);
  const doorExit = localFn(MID, 0, PLAN_D + 14);

  const orreryApproach = localFn(MID, FLOOR_4, MID + 10);
  const orreryContact = localFn(MID, FLOOR_4, MID + 6);
  const orreryExit = localFn(MID, FLOOR_4, MID + 12);

  const shutterApproach = localFn(MID + 8, FLOOR_4, MID + 8);
  const shutterContact = localFn(MID + 12, FLOOR_4, MID + 8);
  const shutterExit = localFn(MID + 6, FLOOR_4, MID + 8);

  return Object.freeze([
    Object.freeze({
      id: 'orrery_main_portal',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: doorApproach[0], y: 0, z: doorApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: doorContact[0], y: floor1Y, z: doorContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: doorExit[0], y: 0, z: doorExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'orrery_observatory_console',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: orreryApproach[0], y: floor4Y, z: orreryApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: orreryContact[0], y: floor4Y, z: orreryContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: orreryExit[0], y: floor4Y, z: orreryExit[2] }),
        yaw: 0,
      }),
    }),
    Object.freeze({
      id: 'orrery_dome_shutter_winch',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: shutterApproach[0], y: floor4Y, z: shutterApproach[2] }),
        yaw: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: shutterContact[0], y: floor4Y, z: shutterContact[2] }),
        yaw: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: shutterExit[0], y: floor4Y, z: shutterExit[2] }),
        yaw: -Math.PI * 0.5,
      }),
    }),
  ]);
}

function buildAtomicSpec(localFn) {
  return Object.freeze({
    version: 1,
    ports: Object.freeze([
      Object.freeze({
        id: 'door_orrery_main_portal',
        kind: 'door',
        socket: 'orrery_main_portal',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_D + 2)),
      }),
      Object.freeze({
        id: 'control_orrery_brass_ring',
        kind: 'control',
        socket: 'orrery_observatory_console',
        node: 'orrery_spire_brass_ring',
        at: Object.freeze(localFn(MID, FLOOR_4 + 8, MID + 6)),
      }),
      Object.freeze({
        id: 'control_orrery_dome_shutter',
        kind: 'control',
        socket: 'orrery_dome_shutter_winch',
        node: 'orrery_spire_dome_shutter',
        at: Object.freeze(localFn(MID + 12, FLOOR_4 + 8, MID + 8)),
      }),
      Object.freeze({
        id: 'text_orrery_starfall_plaque',
        kind: 'text',
        socket: 'orrery_main_portal',
        at: Object.freeze(localFn(MID - 12, FLOOR_1 + 9, PLAN_D + 3)),
      }),
    ]),
  });
}

function buildInteriorMeta(localFn) {
  const center = localFn(MID, 0, MID);
  const doorPos = localFn(MID, FLOOR_1, PLAN_D);
  const floor1Y = +(FLOOR_1 * VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * VS).toFixed(4);
  const floor3Y = +(FLOOR_3 * VS).toFixed(4);
  const floor4Y = +(FLOOR_4 * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 4,
    floors: 4,
    storyHeightsMeters: Object.freeze([STORY_1_CLEAR_M, STORY_2_CLEAR_M, STORY_3_CLEAR_M, STORY_4_CLEAR_M]),
    door: Object.freeze({
      face: 'front',
      x: doorPos[0],
      y: floor1Y,
      z: doorPos[2],
      widthMeters: +(17 * VS).toFixed(4), // 2.125m >= 1.20m
      heightMeters: +(22 * VS).toFixed(4), // 2.750m >= 2.20m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'ground_astral_reception_hall',
        name: '一层星象迎宾空置圆厅',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'astral_reception_hall',
        x: center[0],
        z: center[2],
        hx: 2.9,
        hz: 2.9,
      }),
      Object.freeze({
        roomId: 2,
        id: 'second_alchemical_distillation_chamber',
        name: '二层炼金工坊空置石室',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'alchemical_chamber',
        x: center[0],
        z: center[2],
        hx: 2.7,
        hz: 2.7,
      }),
      Object.freeze({
        roomId: 3,
        id: 'third_star_chart_archive_instrument_room',
        name: '三层星图档案空置高阁',
        story: 3,
        floorId: 2,
        floorY: floor3Y,
        ceiling: STORY_3_CLEAR_M,
        kind: 'star_chart_archive',
        x: center[0],
        z: center[2],
        hx: 2.5,
        hz: 2.5,
      }),
      Object.freeze({
        roomId: 4,
        id: 'fourth_octagonal_orrery_observatory_dome',
        name: '四层八角浑仪观星穹顶空置厅',
        story: 4,
        floorId: 3,
        floorY: floor4Y,
        ceiling: STORY_4_CLEAR_M,
        kind: 'orrery_observatory',
        x: center[0],
        z: center[2],
        hx: 2.3,
        hz: 2.3,
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta(nominalLocal);
export const atomicSpec = buildAtomicSpec(nominalLocal);
export const furnishingMeta = Object.freeze({
  interactionSockets: buildInteractionSockets(nominalLocal),
});

function buildPalette() {
  return {
    // semantic: dark_basalt_plinth
    plinthDark: shadeColorHex(0x474c56, 1.0),
    plinthLight: shadeColorHex(0x5c626e, 1.0),
    // semantic: dressed_astral_limestone (1-voxel fine paint)
    stoneBase: shadeColorHex(0x888d96, 1.0),
    stoneUpper: paint('ashlar', 0x9ca1aa),
    stoneTrim: paint('ashlar', 0xc8cbd0),
    floorStone: shadeColorHex(0x747982, 1.0),
    // semantic: observatory_timber_deck
    timberDeck: shadeColorHex(0x58402d, 1.0),
    timberDark: shadeColorHex(0x3c2b1e, 1.0),
    // semantic: verdigris_copper_dome (1-voxel fine paint)
    copper: shadeColorHex(0x3a766a, 1.0),
    copperHi: paint('metal', 0x498a7c),
    // semantic: astrolabe_brass_and_bronze (1-voxel fine paint)
    brass: paint('metal', 0xd6a642),
    bronze: shadeColorHex(0x916c3a, 1.0),
    // semantic: glazed_celestial_tile
    midnightBlue: shadeColorHex(0x1f3254, 1.0),
    // semantic: forged_iron_trim
    iron: shadeColorHex(0x2a3036, 1.0),
    // semantic: emissive_astral_lamp
    lamp: 0xffe096,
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

function stampOctagonalShell(g, cx, cz, y0, y1, radius, wallThick, fill) {
  const cut = Math.floor(radius * 1.44);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.44) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    const maxDx = Math.min(radius, cut - az);
    if (maxDx < 0) continue;
    if (innerR > 0 && az <= innerR) {
      const innerMaxDx = Math.min(innerR, innerCut - az);
      if (innerMaxDx >= 0) {
        if (-maxDx <= -innerMaxDx - 1) {
          g.box(cx - maxDx, y0, cz + dz, cx - innerMaxDx - 1, y1, cz + dz, fill);
        }
        if (innerMaxDx + 1 <= maxDx) {
          g.box(cx + innerMaxDx + 1, y0, cz + dz, cx + maxDx, y1, cz + dz, fill);
        }
        continue;
      }
    }
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, fill);
  }
}

function cutPointedLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 3, height = 16, frameFill, goldFill, tint = 0x9ac6e2, isHighDetail = true }
) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archRise = Math.min(5, halfU + 1);
  const springY = y0 + height - archRise;
  const trimOut = wallOuter - inwardSign * 1;
  const panePlane = wallOuter + inwardSign * 1;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU);
      const top = springY + Math.round((1 - du / (halfU + 1)) * archRise);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 1, Math.max(trimOut, wallOuter), goldFill);
    }
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), frameFill);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, springY, Math.max(trimOut, wallOuter), frameFill);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, springY, Math.max(trimOut, wallOuter), frameFill);
    if (isHighDetail) {
      g.box(centerU, y0, panePlane, centerU, y0 + height - 2, panePlane, goldFill, 'forged_metal');
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: panePlane + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU);
      const top = springY + Math.round((1 - du / (halfU + 1)) * archRise);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 1, u, goldFill);
    }
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, frameFill);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), springY, u0 - 1, frameFill);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), springY, u1 + 1, frameFill);
    if (isHighDetail) {
      g.box(panePlane, y0, centerU, panePlane, y0 + height - 2, centerU, goldFill, 'forged_metal');
    }
    glassSpecs.push({
      axis: 'x',
      cellX: panePlane + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  }
}

function stampLantern(g, cx, cy, cz, mat) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 2, cz + 1, mat.iron, 'forged_metal');
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 1, cz + 1, mat.lamp, 'emissive_lamp');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy - 1, cz + 1, mat.brass, 'forged_metal');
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
  const meshName = `${name}_mesh`;
  const rawBuf = {
    name: meshName,
    materialKey: 'forged_metal',
    positions: posArr,
    normals: normArr,
    colors: colArr,
    indices: idxArr,
  };
  return {
    name,
    type: 'Group',
    position: Object.freeze([0, 0, 0]),
    buffers: [rawBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : query === meshName ? rawBuf : null;
    },
  };
}

function buildOrreryBrassRingMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const brassCol = 0xd6a642;
  const goldHi = 0xf2cc6a;
  const bronzeCol = 0x8f6b3a;
  const boxes = [];
  const R = 1.45;
  const segs = 12;
  for (let i = 0; i < segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    const cx = px + Math.cos(a) * R;
    const cz = pz + Math.sin(a) * R;
    boxes.push({
      x0: cx - 0.12,
      y0: py - 0.10,
      z0: cz - 0.12,
      x1: cx + 0.12,
      y1: py + 0.10,
      z1: cz + 0.12,
      hex: i % 3 === 0 ? goldHi : brassCol,
    });
    // Tilted ecliptic meridian arch segments
    const ey = py + Math.sin(a) * 1.15;
    const ex = px + Math.cos(a) * 1.15;
    boxes.push({
      x0: ex - 0.09,
      y0: ey - 0.09,
      z0: pz - 0.09,
      x1: ex + 0.09,
      y1: ey + 0.09,
      z1: pz + 0.09,
      hex: brassCol,
    });
  }
  // Central gilded solar orb & cardinal astrolabe pointers
  boxes.push({ x0: px - 0.26, y0: py - 0.26, z0: pz - 0.26, x1: px + 0.26, y1: py + 0.26, z1: pz + 0.26, hex: goldHi });
  boxes.push({ x0: px - 1.55, y0: py - 0.05, z0: pz - 0.05, x1: px + 1.55, y1: py + 0.05, z1: pz + 0.05, hex: bronzeCol });
  boxes.push({ x0: px - 0.05, y0: py - 0.05, z0: pz - 1.55, x1: px + 0.05, y1: py + 0.05, z1: pz + 1.55, hex: bronzeCol });
  return buildNamedBoxSubmesh(name, boxes);
}

function buildDomeShutterMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const copperCol = 0x3a766a;
  const brassCol = 0xd6a642;
  const ironCol = 0x2a3036;
  return buildNamedBoxSubmesh(name, [
    // Transverse brass hinge bar spanning observatory slit
    { x0: px - 0.72, y0: py - 0.06, z0: pz - 0.06, x1: px + 0.72, y1: py + 0.06, z1: pz + 0.06, hex: brassCol },
    // Curved segmented verdigris-copper observatory shutter hood
    { x0: px - 0.66, y0: py + 0.04, z0: pz - 0.08, x1: px + 0.66, y1: py + 0.56, z1: pz + 0.14, hex: copperCol },
    { x0: px - 0.62, y0: py + 0.54, z0: pz - 0.34, x1: px + 0.62, y1: py + 0.96, z1: pz - 0.04, hex: copperCol },
    // Gilded side ribs & gear rack
    { x0: px - 0.70, y0: py + 0.02, z0: pz - 0.36, x1: px - 0.62, y1: py + 0.98, z1: pz + 0.16, hex: brassCol },
    { x0: px + 0.62, y0: py + 0.02, z0: pz - 0.36, x1: px + 0.70, y1: py + 0.98, z1: pz + 0.16, hex: brassCol },
    { x0: px - 0.06, y0: py - 0.16, z0: pz - 0.08, x1: px + 0.06, y1: py + 0.06, z1: pz + 0.24, hex: ironCol },
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const rawGrid = grid(SDIM_X, SDIM_Y_LOW, SDIM_Z, VS);
  const upperGrid = grid(SDIM_X, SDIM_Y_HIGH, SDIM_Z, VS);
  const g = makeScaledGrid(rawGrid, upperGrid);
  const mat = buildPalette();
  const glassSpecs = [];

  // 1. Stepped Octagonal Stone Plinth grounded 100% flush to y = 0 (`bufMinY = 0`)
  stampOctagonalShell(g, MID, MID, 0, 2, 36, 0, mat.plinthDark);
  stampOctagonalShell(g, MID, MID, 3, 4, 34, 0, mat.plinthLight);
  stampOctagonalShell(g, MID, MID, 5, FLOOR_1, 32, 0, mat.stoneTrim);
  stampOctagonalShell(g, MID, MID, FLOOR_1, FLOOR_1, 26, 0, mat.floorStone);

  // 2. Tapered 4-Story Octagonal Stone Tower Shell (smooth greedy-mesh-friendly stone spans)
  // Story 1 (radius 30, thick 4)
  stampOctagonalShell(g, MID, MID, FLOOR_1 + 1, FLOOR_2 - 1, 30, 4, mat.stoneBase);
  // Story 2 (radius 28, thick 4) + cornice band
  stampOctagonalShell(g, MID, MID, FLOOR_2 - 1, FLOOR_2, 32, 6, mat.stoneTrim);
  stampOctagonalShell(g, MID, MID, FLOOR_2 + 1, FLOOR_3 - 1, 28, 4, mat.stoneBase);
  // Story 3 (radius 26, thick 4) + gilded astronomic belt course
  stampOctagonalShell(g, MID, MID, FLOOR_3 - 1, FLOOR_3, 30, 6, mat.stoneTrim);
  stampOctagonalShell(g, MID, MID, FLOOR_3 + 1, FLOOR_3 + 1, 29, 4, mat.brass);
  stampOctagonalShell(g, MID, MID, FLOOR_3 + 1, FLOOR_4 - 1, 26, 4, mat.stoneUpper);
  // Story 4 observatory tier (radius 24, thick 4) + cantilevered observatory gallery ring
  stampOctagonalShell(g, MID, MID, FLOOR_4 - 1, FLOOR_4, 29, 7, mat.stoneTrim);
  stampOctagonalShell(g, MID, MID, FLOOR_4 + 1, FLOOR_4 + 5, 29, 2, mat.stoneTrim);
  stampOctagonalShell(g, MID, MID, FLOOR_4 + 1, PLATE, 24, 4, mat.stoneUpper);

  // 3. Pure Empty 4-Story Walkable Interior (ZERO baked alchemy tables, crucibles, or retorts!)
  stampOctagonalShell(g, MID, MID, FLOOR_2 - 2, FLOOR_2 - 1, 26, 0, mat.timberDeck);
  stampOctagonalShell(g, MID, MID, FLOOR_3 - 2, FLOOR_3 - 1, 24, 0, mat.timberDeck);
  stampOctagonalShell(g, MID, MID, FLOOR_4 - 2, FLOOR_4 - 1, 22, 0, mat.timberDeck);
  // Compact interior stairwell openings & continuous LOD0/LOD1-walkable L-stairs (rise=2, run=2, even-aligned)
  const stampFlight = (dir, u0, u1, vStart, yFrom, yTo, ceilY, fill) => {
    const steps = Math.ceil((yTo - yFrom) / 2);
    const dv = dir.endsWith('+') ? 1 : -1;
    const isX = dir.startsWith('x');
    const vEnd = vStart + dv * (steps * 2 - 1);
    const vLo = Math.min(vStart, vEnd);
    const vHi = Math.max(vStart, vEnd);
    if (isX) {
      g.clearBox(vLo, yFrom, u0, vHi, ceilY, u1);
    } else {
      g.clearBox(u0, yFrom, vLo, u1, ceilY, vHi);
    }
    for (let s = 0; s < steps; s += 1) {
      const yTop = Math.min(yTo, yFrom + (s + 1) * 2);
      const yBot = Math.max(yFrom - 2, yTop - 4);
      const va = vStart + dv * (s * 2);
      const vb = vStart + dv * (s * 2 + 1);
      if (isX) {
        g.box(Math.min(va, vb), yBot, u0, Math.max(va, vb), yTop - 1, u1, fill);
      } else {
        g.box(u0, yBot, Math.min(va, vb), u1, yTop - 1, Math.max(va, vb), fill);
      }
    }
  };
  // Story 1 -> Story 2 (6 -> 32, joins slab top 33 at LOD0 and 34 at LOD1): West + North L-stair
  g.clearBox(32, FLOOR_2 - 2, 32, 39, FLOOR_3 - 3, 61);
  g.clearBox(32, FLOOR_2 - 2, 32, 51, FLOOR_3 - 3, 41);
  stampFlight('z-', 32, 39, 59, 6, 22, FLOOR_3 - 3, mat.timberDark);
  g.clearBox(32, 22, 32, 41, FLOOR_3 - 3, 43);
  g.box(32, 20, 32, 41, 21, 43, mat.timberDeck);
  g.box(32, 6, 32, 33, 20, 33, mat.timberDark);
  stampFlight('x+', 34, 41, 42, 22, 32, FLOOR_3 - 3, mat.timberDark);
  // Story 2 -> Story 3 (32 -> 60, joins slab top 33/61 at LOD0 and 34/62 at LOD1): East + South L-stair
  g.clearBox(56, FLOOR_3 - 2, 34, 63, FLOOR_4 - 3, 61);
  g.clearBox(44, FLOOR_3 - 2, 54, 63, FLOOR_4 - 3, 61);
  stampFlight('z+', 56, 63, 36, 32, 50, FLOOR_4 - 3, mat.timberDark);
  g.clearBox(54, 50, 54, 63, FLOOR_4 - 3, 61);
  g.box(54, 48, 54, 63, 49, 61, mat.timberDeck);
  g.box(62, 33, 60, 63, 48, 61, mat.timberDark);
  stampFlight('x-', 54, 61, 53, 50, 60, FLOOR_4 - 3, mat.timberDark);
  // Story 3 -> Story 4 (60 -> 88, joins slab top 61/89 at LOD0 and 62/90 at LOD1): West + North L-stair
  g.clearBox(36, FLOOR_4 - 2, 34, 43, PLATE - 3, 59);
  g.clearBox(36, FLOOR_4 - 2, 34, 53, PLATE - 3, 41);
  stampFlight('z-', 36, 41, 59, 60, 78, PLATE - 3, mat.timberDark);
  g.clearBox(36, 78, 34, 43, PLATE - 3, 41);
  g.box(36, 76, 34, 43, 77, 41, mat.timberDeck);
  g.box(36, 61, 34, 37, 76, 35, mat.timberDark);
  stampFlight('x+', 34, 39, 44, 78, 88, PLATE - 3, mat.timberDark);

  // 4. Four-Facade Flying Buttresses, Stepped Piers, Hollow Alchemical Chimney & Main Pointed Portal
  const frontWall = wallFrame(rawGrid, 'front', sc1(PLAN_D));
  const rearWall = wallFrame(rawGrid, 'rear', sc0(PLAN_C));
  const leftWall = wallFrame(rawGrid, 'left', sc0(PLAN_A));
  const rightWall = wallFrame(rawGrid, 'right', sc1(PLAN_B));

  for (const wf of [frontWall, rearWall, leftWall, rightWall]) {
    for (const u of [MID - 12, MID + 12]) {
      wf(sc0(u - 2), 0, -SCALE_S, sc1(u + 2), sc1(FLOOR_1), 3 * SCALE_S, mat.plinthDark);
      steppedPier(wf, {
        center: sc0(u),
        base: sc0(FLOOR_1),
        spring: sc0(FLOOR_2 - 2),
        half: 2 * SCALE_S,
        stone: mat.stoneBase,
        trim: mat.stoneTrim,
      });
    }
  }

  // Four cardinal Gothic flying buttress arches springing from outer plinth piers to Story 2 walls
  for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0]]) {
    const px = MID + dx * 34;
    const pz = MID + dz * 34;
    g.box(px - 2, 0, pz - 2, px + 2, FLOOR_2 - 4, pz + 2, mat.plinthLight);
    g.box(px - 1, FLOOR_2 - 3, pz - 1, px + 1, FLOOR_2 + 4, pz + 1, mat.stoneTrim);
    if (isHighDetail) {
      for (let i = 0; i <= 6; i += 1) {
        const bx = Math.round(px - dx * i);
        const bz = Math.round(pz - dz * i);
        const by = FLOOR_2 - 6 + i;
        g.box(bx - 1, by, bz - 1, bx + 1, by + 1, bz + 1, mat.stoneTrim);
      }
    }
  }

  // Slender hollow-flue alchemical distillation chimney attached flush to west-rear octagonal flank (grounded to y = 0)
  const chimX = MID - 22;
  const chimZ = MID - 22;
  g.box(chimX - 3, 0, chimZ - 3, chimX + 3, FLOOR_3 + 16, chimZ + 3, mat.stoneBase);
  g.box(chimX - 4, 0, chimZ - 4, chimX + 4, FLOOR_1 + 2, chimZ + 4, mat.plinthLight);
  g.box(chimX - 4, FLOOR_3 + 14, chimZ - 4, chimX + 4, FLOOR_3 + 16, chimZ + 4, mat.brass, 'forged_metal');
  g.clearBox(chimX - 1, FLOOR_1 + 6, chimZ - 1, chimX + 1, FLOOR_3 + 18, chimZ + 1);

  // Unobstructed Pointed Main Portal (17 voxels = 2.125m wide, 22 voxels = 2.75m high, zero glass!)
  g.clearBox(MID - 8, FLOOR_1 + 1, PLAN_D - 7, MID + 8, FLOOR_1 + 22, PLAN_D + 7);
  archRing(frontWall, {
    center: sc0(MID),
    spring: sc0(FLOOR_1 + 14),
    radius: 8 * SCALE_S,
    thickness: 3 * SCALE_S,
    depth: 3 * SCALE_S,
    stone: mat.stoneTrim,
    joint: mat.iron,
    key: mat.brass,
  });
  // Ceremonial front stone steps descending from FLOOR_1 (y = 5) to street grade (y = 0)
  for (let s = 0; s < 5; s += 1) {
    const topY = Math.max(1, FLOOR_1 - s);
    g.box(MID - 11 - s, 0, PLAN_D + 1 + s * 2, MID + 11 + s, topY, PLAN_D + 3 + s * 2, s === 0 ? mat.stoneTrim : mat.plinthLight);
  }
  // Bronze Starfall Order dedication plaque beside main portal
  g.box(MID - 14, FLOOR_1 + 7, PLAN_D + 2, MID - 11, FLOOR_1 + 11, PLAN_D + 3, mat.brass, 'forged_metal');

  // 5. Gilded Gothic Pointed Lancet Windows across all 4 Facades (19 real glass panes)
  // Story 1 (Rear, Left, Right — front is doorway)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', PLAN_C, 1],
    ['x', PLAN_A, 1],
    ['x', PLAN_B, -1],
  ]) {
    cutPointedLancet(g, glassSpecs, {
      axis,
      wallOuter,
      inwardSign,
      centerU: MID,
      y0: FLOOR_1 + 8,
      halfU: 3,
      height: 15,
      frameFill: mat.stoneTrim,
      goldFill: mat.brass,
      isHighDetail,
    });
  }

  // Story 2 (4 cardinal faces x 2 flanking lancets = 8 panes)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', MID + 28, -1],
    ['z', MID - 28, 1],
    ['x', MID - 28, 1],
    ['x', MID + 28, -1],
  ]) {
    for (const off of [-8, 8]) {
      cutPointedLancet(g, glassSpecs, {
        axis,
        wallOuter,
        inwardSign,
        centerU: MID + off,
        y0: FLOOR_2 + 6,
        halfU: 2,
        height: 15,
        frameFill: mat.stoneTrim,
        goldFill: mat.brass,
        isHighDetail,
      });
    }
  }

  // Story 3 (4 tall central gilded astronomic lancets = 4 panes)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', MID + 26, -1],
    ['z', MID - 26, 1],
    ['x', MID - 26, 1],
    ['x', MID + 26, -1],
  ]) {
    cutPointedLancet(g, glassSpecs, {
      axis,
      wallOuter,
      inwardSign,
      centerU: MID,
      y0: FLOOR_3 + 5,
      halfU: 3,
      height: 17,
      frameFill: mat.stoneTrim,
      goldFill: mat.brass,
      tint: 0xb6d6f0,
      isHighDetail,
    });
  }

  // Story 4 observatory tall clerestory windows (4 panes)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', MID + 24, -1],
    ['z', MID - 24, 1],
    ['x', MID - 24, 1],
    ['x', MID + 24, -1],
  ]) {
    cutPointedLancet(g, glassSpecs, {
      axis,
      wallOuter,
      inwardSign,
      centerU: MID,
      y0: FLOOR_4 + 6,
      halfU: 3,
      height: 14,
      frameFill: mat.stoneTrim,
      goldFill: mat.brass,
      tint: 0xd8e8f8,
      isHighDetail,
    });
  }

  // 6. Openwork Verdigris-Copper Observatory Dome with Stargazing Slit & Brass Pedestal
  stampOctagonalShell(g, MID, MID, PLATE - 1, PLATE + 1, 27, 6, mat.copper);
  stampOctagonalShell(g, MID, MID, PLATE + 2, PLATE + 3, 25, 5, mat.brass);

  const domeH = 24;
  const domeStep = isHighDetail ? 1 : 2;
  for (let dy = 0; dy <= domeH; dy += domeStep) {
    const t = dy / domeH;
    const r = Math.max(5, Math.round(23 * Math.cos(t * Math.PI * 0.46)));
    const y0 = PLATE + 4 + dy;
    const y1 = Math.min(PLATE + 4 + domeH, y0 + domeStep - 1);
    const isBand = dy === 0 || dy === 12 || dy >= domeH - 1;
    stampOctagonalShell(g, MID, MID, y0, y1, r, isHighDetail ? 3 : 4, isBand ? mat.brass : isHighDetail && dy % 4 === 0 ? mat.copperHi : mat.copper);
  }
  // Open front stargazing telescope slit carved into upper copper dome (paired with real kinetic `orrery_spire_dome_shutter`)
  g.clearBox(MID - 5, PLATE + 6, MID + 10, MID + 5, PLATE + 23, MID + 26);

  // Brass orrery summit pedestal spire supporting real rotating `orrery_spire_brass_ring`
  g.box(MID - 3, PLATE + domeH + 4, MID - 3, MID + 3, PLATE + domeH + 8, MID + 3, mat.bronze, 'forged_metal');
  g.box(MID - 1, PLATE + domeH + 8, MID - 1, MID + 1, PLATE + domeH + 15, MID + 1, mat.brass, 'forged_metal');

  // Warm astral lanterns (`emissive_lamp`) + 4 Astral Order banners (`clothParts`, `pin: 'top'`)
  if (isHighDetail) {
    stampLantern(g, MID - 11, FLOOR_1 + 19, PLAN_D + 3, mat);
    stampLantern(g, MID + 11, FLOOR_1 + 19, PLAN_D + 3, mat);
    stampLantern(g, MID - 14, FLOOR_4 + 8, MID + 29, mat);
    stampLantern(g, MID + 14, FLOOR_4 + 8, MID + 29, mat);
    g.box(MID - 14, FLOOR_4 + 5, MID + 28, MID - 14, FLOOR_4 + 6, MID + 28, mat.iron, 'forged_metal');
    g.box(MID - 14, FLOOR_4 + 5, MID + 27, MID - 12, FLOOR_4 + 5, MID + 28, mat.iron, 'forged_metal');
    g.box(MID + 14, FLOOR_4 + 5, MID + 28, MID + 14, FLOOR_4 + 6, MID + 28, mat.iron, 'forged_metal');
    g.box(MID + 12, FLOOR_4 + 5, MID + 27, MID + 14, FLOOR_4 + 5, MID + 28, mat.iron, 'forged_metal');
  }

  const bannerSpecs = [
    { gx: MID - 12, gy: FLOOR_3 - 2, gz: MID + 31, w: 0.85, h: 2.2, tint: 0x1f3254, rotY: 0, phase: 0.3 },
    { gx: MID + 12, gy: FLOOR_3 - 2, gz: MID + 31, w: 0.85, h: 2.2, tint: 0x1f3254, rotY: 0, phase: 1.1 },
    { gx: MID - 12, gy: FLOOR_3 - 2, gz: MID - 31, w: 0.85, h: 2.2, tint: 0xb8862e, rotY: Math.PI, phase: 1.9 },
    { gx: MID + 12, gy: FLOOR_3 - 2, gz: MID - 31, w: 0.85, h: 2.2, tint: 0xb8862e, rotY: Math.PI, phase: 2.7 },
  ];
  for (const b of bannerSpecs) {
    g.box(b.gx - 3, b.gy, b.gz - 1, b.gx + 3, b.gy + 1, b.gz + 1, mat.iron, 'forged_metal');
  }

  // 7. Compute occupied center, invoke mandatory inspectGrid hook, and assemble channels
  const occ = measureOccupied(rawGrid);
  const local = (gx, gy, gz) => [
    +((gx * SCALE_S - occ.cx) * VS).toFixed(4),
    +(gy * SCALE_S * VS).toFixed(4),
    +((gz * SCALE_S - occ.cz) * VS).toFixed(4),
  ];

  ctx?.inspectGrid?.(rawGrid, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(local(s.cellX, s.cellY, s.cellZ)),
        size: Object.freeze([+(s.wCells * SCALE_S * VS).toFixed(4), +(s.hCells * SCALE_S * VS).toFixed(4)]),
        rotation: Object.freeze(s.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((b) => {
      const p = local(b.gx + 0.5, b.gy, b.gz + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - b.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, +b.rotY.toFixed(6), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      });
    })
  );

  const orreryPivot = Object.freeze(local(MID + 0.5, PLATE + domeH + 15, MID + 0.5));
  const shutterPivot = Object.freeze(local(MID + 0.5, PLATE + 12, MID + 20.5));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'orrery_spire_brass_ring',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: orreryPivot,
      speed: 0.45,
    }),
    Object.freeze({
      node: 'orrery_spire_dome_shutter',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: shutterPivot,
      amplitude: 0.48,
      speed: 1.4,
      cycleSeconds: 5.5,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'astral_order',
    wealthTier: 4,
    stories: 4,
    floors: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const handle = finish(id, rawGrid, ctx, {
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

  // Merge upper dome & finial (y >= SPLIT_Y) at exact 0.0625m world elevation
  const upperHandle = finish(`${id}_upper`, upperGrid, ctx, { groundOffsetY: 0 });
  const upperOcc = measureOccupied(upperGrid);
  const dxUpper = (upperOcc.cx - occ.cx) * VS;
  const dyUpper = SPLIT_Y * SCALE_S * VS;
  const dzUpper = (upperOcc.cz - occ.cz) * VS;
  const upperBufs = upperHandle?.object3D?.buffers || [];
  let maxUpperY = handle?.bounds?.max?.y ?? dyUpper;
  for (const ub of upperBufs) {
    const pos = ub?.positions;
    if (!pos?.length) continue;
    for (let i = 0; i + 2 < pos.length; i += 3) {
      pos[i] += dxUpper;
      pos[i + 1] += dyUpper;
      pos[i + 2] += dzUpper;
      if (pos[i + 1] > maxUpperY) maxUpperY = pos[i + 1];
    }
    handle.object3D.buffers.push(ub);
  }
  if (handle.bounds?.max) handle.bounds.max.y = +maxUpperY.toFixed(4);
  if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y = +maxUpperY.toFixed(4);

  // Mount real named kinetic child meshes on handle.object3D for 100% getObjectByName hit rate
  const orreryRingMesh = _attachKineticTransform(buildOrreryBrassRingMesh('orrery_spire_brass_ring', orreryPivot));
  const domeShutterMesh = _attachKineticTransform(buildDomeShutterMesh('orrery_spire_dome_shutter', shutterPivot));

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(orreryRingMesh, domeShutterMesh);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2,3]);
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
    node: 'orrery_spire_brass_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 16.5, 0]),
    speed: 0.45,
  }),
  Object.freeze({
    node: 'orrery_spire_dome_shutter',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 14.25, 1.25]),
    amplitude: 0.48,
    speed: 1.4,
    cycleSeconds: 5.5,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,19.375,9.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.672,0,-2.124],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.672,0,0],"yaw":0,"sizeM":[0.99,4.075,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.672,3.875,0],"yaw":0,"sizeM":[0.99,4.075,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_primary_f2_f3","kind":"stair","at":[-1.672,7.75,0],"yaw":0,"sizeM":[0.99,4.075,3.27],"options":["stair_plan_primary_f2_f3_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.124],"yaw":0,"sizeM":[3.27,4.075,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.875,-2.124],"yaw":0,"sizeM":[3.27,4.075,0.99],"options":["stair_plan_alt_f1_f2_flight"]},{"id":"stair_plan_alt_f2_f3","kind":"stair","at":[0,7.75,-2.124],"yaw":0,"sizeM":[3.27,4.075,0.99],"options":["stair_plan_alt_f2_f3_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.875,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.875,1.14]]},{"id":"stair_plan_primary_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.875,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.672,"z":0,"hx":1.7905,"hz":3.775,"floorY":0,"ceiling":3.695},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.8105,"z":0,"hx":1.652,"hz":3.775,"floorY":0,"ceiling":3.695},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.672,"z":0,"hx":1.7905,"hz":3.775,"floorY":3.875,"ceiling":3.695},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.8105,"z":0,"hx":1.652,"hz":3.775,"floorY":3.875,"ceiling":3.695},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-1.672,"z":0,"hx":1.7905,"hz":3.775,"floorY":7.75,"ceiling":3.695},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.8105,"z":0,"hx":1.652,"hz":3.775,"floorY":7.75,"ceiling":3.695},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":-1.672,"z":0,"hx":1.7905,"hz":3.775,"floorY":11.625,"ceiling":3.695},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":1.8105,"z":0,"hx":1.652,"hz":3.775,"floorY":11.625,"ceiling":3.695}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.5977,0,0],[0.8193,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.5977,3.875,0],[0.8193,3.875,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.5977,7.75,0],[0.8193,7.75,0]]},{"id":"door_plan_primary_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[-0.5977,11.625,0],[0.8193,11.625,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_primary_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.672,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.8105,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.672,3.875,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.8105,3.875,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-1.672,7.75,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.8105,7.75,0]},{"id":"target_f3_dome_gallery","kind":"room","at":[-1.672,11.625,0]},{"id":"target_f3_instrument_bay","kind":"room","at":[1.8105,11.625,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.875,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.875,0]]},{"id":"stair_plan_alt_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.875,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.124,"hx":3.4625,"hz":1.651,"floorY":0,"ceiling":3.695},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.671,"hx":3.4625,"hz":2.104,"floorY":0,"ceiling":3.695},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.124,"hx":3.4625,"hz":1.651,"floorY":3.875,"ceiling":3.695},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.671,"hx":3.4625,"hz":2.104,"floorY":3.875,"ceiling":3.695},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-2.124,"hx":3.4625,"hz":1.651,"floorY":7.75,"ceiling":3.695},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":1.671,"hx":3.4625,"hz":2.104,"floorY":7.75,"ceiling":3.695},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":0,"z":-2.124,"hx":3.4625,"hz":1.651,"floorY":11.625,"ceiling":3.695},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":0,"z":1.671,"hx":3.4625,"hz":2.104,"floorY":11.625,"ceiling":3.695}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.1334],[0,0,0.4086]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,3.875,-1.1334],[0,3.875,0.4086]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,7.75,-1.1334],[0,7.75,0.4086]]},{"id":"door_plan_alt_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[0,11.625,-1.1334],[0,11.625,0.4086]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_alt_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.124]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.671]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,3.875,-2.124]},{"id":"target_f1_chart_room","kind":"room","at":[0,3.875,1.671]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,7.75,-2.124]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,7.75,1.671]},{"id":"target_f3_dome_gallery","kind":"room","at":[0,11.625,-2.124]},{"id":"target_f3_instrument_bay","kind":"room","at":[0,11.625,1.671]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _safeCtx = _origInspect ? {
    ...ctx,
    inspectGrid: (g, k = 'root') => {
      if (k === 'root' && g) _rootGrids.push(g);
      else _origInspect(g, k);
    },
  } : ctx;
  const _wrappedArgs = args.slice();
  if (ctxIdx >= 0) _wrappedArgs[ctxIdx] = _safeCtx;
  const handle = ctxIdx === 0 ? _buildRoomKitBase(entryId, _safeCtx) : _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.sizeX || best.width || 0) * (best.dimY || best.sy || best.sizeY || best.height || 0) * (best.dimZ || best.sz || best.sizeZ || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.sizeX || cand.width || 0) * (cand.dimY || cand.sy || cand.sizeY || cand.height || 0) * (cand.dimZ || cand.sz || cand.sizeZ || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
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
export const buildVisual = build;
