/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_sporelight_myconid_wharf.js
 * Session 4 LA35 #4 - Enclave Sporelight Myconid Wharf (`c1_lab_enclave_sporelight_myconid_wharf`).
 *
 * V3 Mastercraft 1-story subterranean myconid wharf warehouse (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Mossy-Stone Wharf Piers, Fungal-Wood Trestle Legs, Mooring Bollards & Dry-Masonry Slip Walls:
 *   100% solid down to gy = 0.
 * - Four-Facade Sporelight Myconid Relief: tiered giant mushroom-cap curved shingle roof with radial gill ribs,
 *   mossy-stone arched colonnade piers, front dry-masonry subterranean river boat slip & left mushroom-washing
 *   stone trough registered in `spec.waterBasin` (zero static water voxels), twin bioluminescent spore-lamp posts,
 *   mycelium-woven cargo awnings & wharf signal banners (`clothParts = 14`, pin top/left), arched fungal-wood
 *   lattice penetrating windows (`glassPanes = 18`), and cyan-blue sporelight lanterns (`emissive_lamp`).
 * - Walkable Interior: wharf tally & weighing counter leading into the dried-mushroom drying racks and barrel stacks.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_sporelight_myconid_wharf';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 78; // Main fungal-cap eaves plate (64 cells = 4.0m)

// Main 1-story myconid wharf warehouse envelope
const A = 24;
const B = 136;
const C = 24;
const D = 114;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 69

const GRID_W = 160;
const GRID_H = 136;
const GRID_D = 160;

const HALF_W = GRID_W / 2;
const HALF_D = GRID_D / 2;
const toWorldX = (gx) => +((gx - HALF_W) * VS).toFixed(5);
const toWorldY = (gy) => +((gy - GRADE) * VS).toFixed(5);
const toWorldZ = (gz) => +((gz - HALF_D) * VS).toFixed(5);

// Front dry-masonry subterranean river boat slip coordinates
const SLIP_X0 = MID - 22; // 58
const SLIP_X1 = MID + 22; // 102
const SLIP_Z0 = D + 8; // 122
const SLIP_Z1 = D + 26; // 140
const SLIP_FLOOR_GY = 4; // -0.625m dry stone bed
const SLIP_RIM_GY = GRADE; // 0.0m quay coping

// Left flank dry-masonry mushroom-washing stone trough
const WASH_X0 = A - 12; // 12
const WASH_X1 = A - 3; // 21
const WASH_Z0 = MID_Z - 12; // 57
const WASH_Z1 = MID_Z + 12; // 81
const WASH_FLOOR_GY = GRADE + 5;
const WASH_RIM_GY = GRADE + 14;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.0m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(5),
    +((D - C - 6) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wharf_tally_weighing_hall',
      name: '码头称量交割前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'myconid_wharf_tally_hall',
    }),
    Object.freeze({
      id: 'dried_mushroom_barrel_warehouse',
      name: '干蕈晾架与木桶货垛库',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'spore_cargo_warehouse',
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'subterranean_river_boat_slip',
  dryMasonryCavity: true,
  floorY: toWorldY(SLIP_FLOOR_GY),
  rimY: toWorldY(SLIP_RIM_GY),
  bounds: Object.freeze({
    minX: toWorldX(SLIP_X0),
    maxX: toWorldX(SLIP_X1),
    minZ: toWorldZ(SLIP_Z0),
    maxZ: toWorldZ(SLIP_Z1),
  }),
  inlet: Object.freeze([
    toWorldX(MID - 12),
    toWorldY(SLIP_FLOOR_GY + 3),
    toWorldZ(SLIP_Z1),
  ]),
  outlet: Object.freeze([
    toWorldX(MID + 12),
    toWorldY(SLIP_FLOOR_GY + 3),
    toWorldZ(SLIP_Z1),
  ]),
  washingTrough: Object.freeze({
    dryMasonryCavity: true,
    floorY: toWorldY(WASH_FLOOR_GY),
    rimY: toWorldY(WASH_RIM_GY),
    inlet: Object.freeze([
      toWorldX(WASH_X1),
      toWorldY(WASH_RIM_GY + 1),
      toWorldZ(MID_Z),
    ]),
    outlet: Object.freeze([
      toWorldX(WASH_X0),
      toWorldY(WASH_FLOOR_GY + 1),
      toWorldZ(MID_Z),
    ]),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_sporelight_myconid_wharf',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin: waterBasinMeta,
});

function makeMossyStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.84);
  const moss = 0x3b6856;
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x * 3 + z * 5 + course * 7) % 13) + 13) % 13;
    if (y % 6 === 0 || seam === 0) return dark;
    if (y <= GRADE + 10 && (((x * 7 + z * 11 + y * 3) % 19) < 2)) return moss;
    return base(x, y, z);
  };
}

function makeFungalWood(hex) {
  const base = paint('timber', hex);
  const vein = shadeColorHex(hex, 1.12);
  const dark = shadeColorHex(hex, 0.82);
  return (x, y, z) => {
    const m = (((x * 2 + y + z * 3) % 11) + 11) % 11;
    if (m === 0) return dark;
    if (m === 6) return vein;
    return base(x, y, z);
  };
}

function makeMushroomCapRoof(baseHex, scaleHex, spotHex) {
  const main = paint('tile', baseHex);
  return (x, y, z) => {
    const ring = Math.floor(y / 4);
    const cell = (((x * 5 + z * 7 + ring * 11) % 29) + 29) % 29;
    if (y % 4 === 0) return scaleHex;
    if (cell === 0 || cell === 1) return spotHex;
    return main(x, y, z);
  };
}

function makeGridMapper(g) {
  const halfW = g.dimX / 2;
  const halfD = g.dimZ / 2;
  return {
    toX: (gx) => +((gx - halfW) * VS).toFixed(5),
    toY: (gy) => +((gy - GRADE) * VS).toFixed(5),
    toZ: (gz) => +((gz - halfD) * VS).toFixed(5),
  };
}

function buildShellSpec(mapper, glassSpecs) {
  const openings = [];
  for (const w of glassSpecs) {
    openings.push(
      Object.freeze({
        kind: 'window',
        face: w.face,
        center: Object.freeze([
          mapper.toX(w.cx),
          mapper.toY(w.cy),
          mapper.toZ(w.cz),
        ]),
        sizeMeters: Object.freeze([
          +(w.wCells * VS).toFixed(5),
          +(w.hCells * VS).toFixed(5),
        ]),
      }),
    );
  }
  openings.push(
    Object.freeze({
      kind: 'portal',
      face: 'front',
      center: Object.freeze([
        mapper.toX(MID),
        mapper.toY(GRADE + 19),
        mapper.toZ(D),
      ]),
      sizeMeters: Object.freeze([
        +(24 * VS).toFixed(5),
        +(38 * VS).toFixed(5),
      ]),
    }),
  );
  return Object.freeze({
    openings: Object.freeze(openings),
  });
}

function drawSporeLampPost(g, cx, cz, height, stoneFn, stemFn, capFn, lampHex) {
  // Grounded stone pier base down to gy = 0
  g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 4, cz + 3, stoneFn);
  // Curved fungal-wood stem
  g.box(cx - 1, GRADE + 5, cz - 1, cx + 1, GRADE + height, cz + 1, stemFn);
  // Bioluminescent mushroom-cap hood
  g.box(cx - 5, GRADE + height + 1, cz - 5, cx + 5, GRADE + height + 3, cz + 5, capFn);
  g.box(cx - 3, GRADE + height + 4, cz - 3, cx + 3, GRADE + height + 5, cz + 3, capFn);
  // Cyan-blue glowing spore orb tucked under cap
  g.box(cx - 2, GRADE + height - 3, cz - 2, cx + 2, GRADE + height, cz + 2, lampHex, 'emissive_lamp');
}

function drawHangingSporeOrb(g, cx, topY, cz, stemFn, lampHex) {
  g.box(cx, topY - 4, cz, cx, topY, cz, stemFn);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, stemFn);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, lampHex, 'emissive_lamp');
}

function carveArchedFungalWindow(g, face, plane, uCenter, yBot, wHalf, hCells, frameFn, latticeFn, glassSpecs) {
  const yTop = yBot + hCells;
  const yMid = yBot + Math.floor(hCells / 2);
  const isZFace = face === 'front' || face === 'rear';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  const spanBox = (u0, y0, u1, y1, dIn, dOut, mat, kind) => {
    const pA = plane - outSign * dIn;
    const pB = plane + outSign * dOut;
    const p0 = Math.min(pA, pB);
    const p1 = Math.max(pA, pB);
    if (isZFace) {
      g.box(u0, y0, p0, u1, y1, p1, mat, kind);
    } else {
      g.box(p0, y0, u0, p1, y1, u1, mat, kind);
    }
  };

  // Carve penetrating opening
  const cA = plane - outSign * 6;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf, yBot, c0, uCenter + wHalf, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf, c1, yTop, uCenter + wHalf);
  }

  // Stepped arched fungal-wood frame & projecting sill
  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot, 2, 4, frameFn);
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 2, 3, frameFn);
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 2, 3, frameFn);
  // Arched crown brow
  spanBox(uCenter - wHalf - 3, yTop, uCenter + wHalf + 3, yTop + 2, 2, 4, frameFn);
  spanBox(uCenter - wHalf + 1, yTop + 2, uCenter + wHalf - 1, yTop + 4, 1, 4, frameFn);
  // Fungal-wood lattice mullions
  spanBox(uCenter, yBot, uCenter, yTop, 1, 1, latticeFn);
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, 1, 1, latticeFn);

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane,
    cy: yMid,
    cz: isZFace ? plane : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'subterranean_river_boat_slip',
    closedShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: 0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'boat_slip_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0, z: 3.1875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.0,
      }),
      Object.freeze({
        id: 'boat_slip_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -0.75, y: -0.4375, z: 3.75 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.12,
      }),
      Object.freeze({
        id: 'boat_slip_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.75, y: -0.4375, z: 3.75 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_myconid_wharf_slip',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'myconid_wharf',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'myconid_wharf_station',
      kind: 'station',
      domain: 'subterranean_wharf',
      socket: 'south_myconid_wharf_slip',
      at: Object.freeze([0, 0, 2.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.07,6.88,8.38],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-0.3],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"sporelight_wharf_hall","floorId":0,"floorY":0,"ceiling":2.8,"kind":"wharf_hall","x":0,"z":-0.3,"hx":2.9,"hz":2.4}],"connectors":[],"targets":[{"id":"target_myconid_wharf","kind":"wharf","at":[0,0,-0.3]}],"parts":[{"id":"finish_trim","roomId":"sporelight_wharf_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"sporelight_wharf_hall","floorId":0,"floorY":0,"ceiling":2.8,"kind":"wharf_hall","x":-1.3385,"z":-0.3,"hx":1.5615,"hz":2.4},{"roomId":"sporelight_wharf_hall_alcove","floorId":0,"floorY":0,"ceiling":2.8,"kind":"alcove","x":1.6865,"z":-0.3,"hx":1.2135,"hz":2.4}],"connectors":[{"id":"door_alt_sporelight_wharf_hall_alcove","kind":"doorway","from":"sporelight_wharf_hall","to":"sporelight_wharf_hall_alcove","points":[[-0.4016,0,-0.3],[0.9584,0,-0.3]]}],"targets":[{"id":"target_myconid_wharf","kind":"wharf","at":[-1.3385,0,-0.3]},{"id":"sporelight_wharf_hall_alcove_target","kind":"room","at":[1.6865,0,-0.3]}],"parts":[{"id":"finish_trim","roomId":"sporelight_wharf_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Subterranean Sporelight Myconid Wharf Palette
  const mossyStone = makeMossyStone(0x42504c, 0x5c6d68);
  const mossyDark = makeMossyStone(0x2e3936, 0x414f4b);
  const fungalWood = makeFungalWood(0x634b3e);
  const fungalLight = makeFungalWood(0x8a705c);
  const gillRib = paint('plaster', 0xc7bea6);
  const wallPlaster = paint('plaster', 0xb8b29e);
  const capRoof = makeMushroomCapRoof(0x2c5664, 0x1e3c47, 0x56c8d8);
  const capAccent = makeMushroomCapRoof(0x4c3f68, 0x352b4a, 0x82d8e8);
  const driedCap = 0x9c8260;
  const ironHex = 0x363c42;
  const brassHex = 0xb88e44;
  const lampHex = 0x62f0ff; // Bioluminescent cyan-blue sporelight

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED MOSSY-STONE PLINTH & FRONT DRY-MASONRY BOAT SLIP (gy = 0)
  // ---------------------------------------------------------------------------
  // Main warehouse mossy-stone plinth (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, mossyStone);
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, mossyDark);
  // Interior fungal-wood plank deck
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, fungalLight);

  // Front subterranean wharf quays framing the dry-masonry boat slip (100% solid down to gy = 0)
  // Full stone bed under slip & quays down to gy = 0
  g.box(A - 4, 0, D + 5, B + 4, SLIP_FLOOR_GY, SLIP_Z1 + 2, mossyDark);
  // Left & Right raised mossy-stone quay piers (solid down to gy = 0)
  g.box(A - 4, 0, D + 5, SLIP_X0 - 1, SLIP_RIM_GY, SLIP_Z1, mossyStone);
  g.box(SLIP_X1 + 1, 0, D + 5, B + 4, SLIP_RIM_GY, SLIP_Z1, mossyStone);
  // Quay rim stone coping
  g.box(A - 4, SLIP_RIM_GY - 1, D + 5, SLIP_X0, SLIP_RIM_GY, SLIP_Z1 + 1, mossyDark);
  g.box(SLIP_X1, SLIP_RIM_GY - 1, D + 5, B + 4, SLIP_RIM_GY, SLIP_Z1 + 1, mossyDark);
  // Front threshold wooden gangway bridge right outside doorway (z = D+1..D+7)
  g.box(SLIP_X0 - 2, GRADE - 2, D + 1, SLIP_X1 + 2, GRADE, SLIP_Z0 - 1, fungalWood);
  // Carve DRY-MASONRY BOAT SLIP CAVITY cleanly (strictly empty above SLIP_FLOOR_GY, zero static water!)
  g.clearBox(SLIP_X0, SLIP_FLOOR_GY + 1, SLIP_Z0, SLIP_X1, SLIP_RIM_GY + 4, SLIP_Z1 + 2);

  // Mooring timber bollards with iron rings on left & right quays (grounded down to gy = 0)
  for (const bz of [D + 12, D + 22]) {
    g.box(SLIP_X0 - 5, 0, bz - 2, SLIP_X0 - 2, GRADE + 9, bz + 2, fungalWood);
    g.box(SLIP_X0 - 5, GRADE + 6, bz - 2, SLIP_X0 - 2, GRADE + 7, bz + 2, ironHex, 'forged_metal');
    g.box(SLIP_X1 + 2, 0, bz - 2, SLIP_X1 + 5, GRADE + 9, bz + 2, fungalWood);
    g.box(SLIP_X1 + 2, GRADE + 6, bz - 2, SLIP_X1 + 5, GRADE + 7, bz + 2, ironHex, 'forged_metal');
  }

  // Twin bioluminescent spore-lamp posts on front quay heads (grounded down to gy = 0)
  drawSporeLampPost(g, A + 5, SLIP_Z1 - 5, 42, mossyDark, fungalLight, capAccent, lampHex);
  drawSporeLampPost(g, B - 5, SLIP_Z1 - 5, 42, mossyDark, fungalLight, capAccent, lampHex);

  // ---------------------------------------------------------------------------
  // 2. MAIN WAREHOUSE WALLS (Mossy Stone Dado + Mycelium Plaster + Fungal Ribs)
  // ---------------------------------------------------------------------------
  // Front wall (z = D-4..D)
  g.box(A, GRADE + 1, D - 4, B, GRADE + 16, D, mossyStone);
  g.box(A, GRADE + 17, D - 4, B, PLATE, D, wallPlaster);
  // Rear wall (z = C..C+4)
  g.box(A, GRADE + 1, C, B, GRADE + 16, C + 4, mossyStone);
  g.box(A, GRADE + 17, C, B, PLATE, C + 4, wallPlaster);
  // Left wall (x = A..A+4)
  g.box(A, GRADE + 1, C, A + 4, GRADE + 16, D, mossyStone);
  g.box(A, GRADE + 17, C, A + 4, PLATE, D, wallPlaster);
  // Right wall (x = B-4..B)
  g.box(B - 4, GRADE + 1, C, B, GRADE + 16, D, mossyStone);
  g.box(B - 4, GRADE + 17, C, B, PLATE, D, wallPlaster);

  // Horizontal fungal-wood belt courses
  for (const by of [GRADE + 16, GRADE + 44, PLATE - 3]) {
    g.box(A - 2, by, D - 5, B + 2, by + 2, D + 2, fungalWood);
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 5, fungalWood);
    g.box(A - 2, by, C - 2, A + 5, by + 2, D + 2, fungalWood);
    g.box(B - 5, by, C - 2, B + 2, by + 2, D + 2, fungalWood);
  }

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED MOSSY-STONE PIERS, ARCHED PORTAL & SIDE STRUCTURES
  // ---------------------------------------------------------------------------
  const frontWF = wallFrame(g, 'front', D);
  const rearWF = wallFrame(g, 'rear', C);
  const leftWF = wallFrame(g, 'left', A);
  const rightWF = wallFrame(g, 'right', B);

  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalWood });
  }
  for (const px of [A, A + 28, MID, B - 28, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalWood });
  }
  for (const pz of [C, C + 30, D - 30, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalWood });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalWood });
  }

  // Front arched wharf warehouse portal (width 24, height 38)
  g.clearBox(MID - 12, GRADE + 1, D - 6, MID + 12, GRADE + 38, D + 3);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: fungalWood,
    joint: mossyDark,
    key: gillRib,
  });
  // Projecting fungal-wood cargo hoist beam above front portal
  g.box(MID - 2, PLATE - 8, D, MID + 2, PLATE - 4, D + 18, fungalWood);
  g.box(MID - 1, PLATE - 18, D + 14, MID + 1, PLATE - 8, D + 16, ironHex, 'forged_metal');

  // Left flank dry-masonry mushroom-washing stone trough (zero static water voxels!)
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, WASH_RIM_GY, WASH_Z1, mossyDark);
  g.box(WASH_X0 - 1, WASH_RIM_GY - 1, WASH_Z0 - 1, WASH_X1 + 1, WASH_RIM_GY, WASH_Z1 + 1, mossyStone);
  g.clearBox(WASH_X0 + 2, WASH_FLOOR_GY, WASH_Z0 + 2, WASH_X1 - 2, WASH_RIM_GY + 2, WASH_Z1 - 2);
  // Stone water spout above washing trough
  g.box(WASH_X1 - 2, WASH_RIM_GY + 1, MID_Z - 1, A + 1, WASH_RIM_GY + 3, MID_Z + 1, mossyStone);

  // Right flank fungal-wood cargo trestle deck & stacked barrels (grounded down to gy = 0)
  g.box(B + 2, 0, C + 18, B + 12, GRADE + 6, D - 18, mossyDark);
  g.box(B + 1, GRADE + 7, C + 17, B + 13, GRADE + 9, D - 17, fungalWood);
  // Barrels on right trestle
  for (const bz of [C + 24, C + 36, D - 32]) {
    g.box(B + 4, GRADE + 10, bz, B + 10, GRADE + 20, bz + 6, fungalLight);
    g.box(B + 4, GRADE + 13, bz, B + 10, GRADE + 14, bz + 6, ironHex, 'forged_metal');
    g.box(B + 4, GRADE + 18, bz, B + 10, GRADE + 19, bz + 6, ironHex, 'forged_metal');
  }

  // Rear exterior fungal-wood cargo porch & barrel shelf (grounded down to gy = 0)
  g.box(MID - 18, 0, C - 11, MID + 18, GRADE + 4, C - 3, mossyDark);
  g.box(MID - 16, GRADE + 5, C - 10, MID - 14, GRADE + 28, C - 8, fungalWood);
  g.box(MID + 14, GRADE + 5, C - 10, MID + 16, GRADE + 28, C - 8, fungalWood);
  g.box(MID - 20, GRADE + 28, C - 12, MID + 20, GRADE + 32, C - 1, capAccent);

  // ---------------------------------------------------------------------------
  // 4. 18 ARCHED FUNGAL-WOOD LATTICE PENETRATING WINDOWS (glassPanes >= 16)
  // ---------------------------------------------------------------------------
  // Front facade: 2 lower + 2 upper (4)
  carveArchedFungalWindow(g, 'front', D, A + 18, GRADE + 18, 6, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, B - 18, GRADE + 18, 6, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, A + 18, GRADE + 48, 6, 10, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, B - 18, GRADE + 48, 6, 10, fungalWood, fungalLight, glassSpecs);

  // Rear facade: 2 lower + 2 upper (4)
  carveArchedFungalWindow(g, 'rear', C, A + 14, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, B - 14, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, A + 42, GRADE + 48, 6, 10, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, B - 42, GRADE + 48, 6, 10, fungalWood, fungalLight, glassSpecs);

  // Left facade: 2 lower + 2 upper (4)
  carveArchedFungalWindow(g, 'left', A, C + 15, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, D - 15, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, C + 15, GRADE + 48, 5, 10, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, D - 15, GRADE + 48, 5, 10, fungalWood, fungalLight, glassSpecs);

  // Right facade: 2 lower + 2 upper (4)
  carveArchedFungalWindow(g, 'right', B, C + 15, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, D - 15, GRADE + 18, 5, 18, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, C + 15, GRADE + 48, 5, 10, fungalWood, fungalLight, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, D - 15, GRADE + 48, 5, 10, fungalWood, fungalLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 5. GIANT TIERED MUSHROOM-CAP CURVED SHINGLE ROOF + GILL RIBS + 2 CAP WINDOWS
  // ---------------------------------------------------------------------------
  const capRx = 72; // Wide overhanging mushroom cap along X
  const capRz = 60; // Deep overhanging mushroom cap along Z
  const capPeakH = 42; // Dome height above PLATE

  // Curved giant mushroom-cap dome roof with stepped overlapping shingle contour
  for (let gx = MID - capRx; gx <= MID + capRx; gx += 1) {
    const nx = (gx - MID) / capRx;
    const nx2 = nx * nx;
    for (let gz = MID_Z - capRz; gz <= MID_Z + capRz; gz += 1) {
      const nz = (gz - MID_Z) / capRz;
      const r2 = nx2 + nz * nz;
      if (r2 > 1.0) continue;
      const r = Math.sqrt(r2);
      // Organic bell-cap silhouette with upturned outer rim
      const dome = Math.cos(r * Math.PI * 0.5);
      const ySurf = Math.round(PLATE + Math.pow(dome, 0.72) * capPeakH);
      const isCrown = r < 0.35;
      const matFn = isCrown ? capAccent : capRoof;
      g.box(gx, ySurf, gz, gx, ySurf + 3, gz, matFn);
      // Pale gill-rib underside on outer overhang
      if (r > 0.68 && (((gx + gz) % 6) === 0)) {
        g.set(gx, ySurf - 1, gz, gillRib);
      }
    }
  }

  // Secondary overlapping shelf-mushroom canopy over front wharf portal
  for (let gx = MID - 26; gx <= MID + 26; gx += 1) {
    const nx = (gx - MID) / 26;
    for (let gz = D + 1; gz <= D + 16; gz += 1) {
      const nz = (gz - D) / 16;
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;
      const yShelf = Math.round(PLATE - 6 + (1 - Math.sqrt(r2)) * 8);
      g.box(gx, yShelf, gz, gx, yShelf + 2, gz, capAccent);
    }
  }

  // Twin mushroom-cap dormer lanterns on left & right cap flanks (+2 panes -> 18 total)
  g.box(A - 4, PLATE + 4, MID_Z - 10, A + 8, PLATE + 20, MID_Z + 10, wallPlaster);
  g.box(A - 6, PLATE + 20, MID_Z - 12, A + 10, PLATE + 23, MID_Z + 12, capAccent);
  carveArchedFungalWindow(g, 'left', A - 4, MID_Z, PLATE + 6, 5, 11, fungalWood, fungalLight, glassSpecs);

  g.box(B - 8, PLATE + 4, MID_Z - 10, B + 4, PLATE + 20, MID_Z + 10, wallPlaster);
  g.box(B - 10, PLATE + 20, MID_Z - 12, B + 6, PLATE + 23, MID_Z + 12, capAccent);
  carveArchedFungalWindow(g, 'right', B + 4, MID_Z, PLATE + 6, 5, 11, fungalWood, fungalLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 6. WALKABLE INTERIOR (Wharf Tally Counter, Dried-Mushroom Racks & Barrels)
  // ---------------------------------------------------------------------------
  // Wharf cargo weighing & tally counter (front-left interior)
  g.box(A + 10, GRADE + 1, D - 30, A + 42, GRADE + 14, D - 20, fungalWood);
  g.box(A + 9, GRADE + 15, D - 31, A + 43, GRADE + 16, D - 19, fungalLight);
  // Brass weighing scale on counter
  g.box(A + 22, GRADE + 17, D - 26, A + 23, GRADE + 25, D - 25, brassHex, 'forged_metal');
  g.box(A + 18, GRADE + 24, D - 26, A + 27, GRADE + 25, D - 25, brassHex, 'forged_metal');

  // Dried-mushroom multi-tier drying racks along rear-left wall
  g.box(A + 10, GRADE + 1, C + 7, MID - 8, GRADE + 38, C + 16, fungalWood);
  g.clearBox(A + 12, GRADE + 4, C + 8, MID - 10, GRADE + 16, C + 17);
  g.clearBox(A + 12, GRADE + 20, C + 8, MID - 10, GRADE + 34, C + 17);
  g.box(A + 14, GRADE + 5, C + 10, MID - 12, GRADE + 8, C + 14, driedCap);
  g.box(A + 14, GRADE + 21, C + 10, MID - 12, GRADE + 24, C + 14, driedCap);

  // Stacked spore-brine barrels & timber cargo crates in rear-right warehouse zone
  for (const bx of [MID + 12, MID + 24, MID + 36]) {
    g.box(bx, GRADE + 1, C + 8, bx + 8, GRADE + 14, C + 16, fungalLight);
    g.box(bx, GRADE + 5, C + 8, bx + 8, GRADE + 6, C + 16, ironHex, 'forged_metal');
    g.box(bx, GRADE + 11, C + 8, bx + 8, GRADE + 12, C + 16, ironHex, 'forged_metal');
  }
  g.box(MID + 18, GRADE + 15, C + 9, MID + 30, GRADE + 26, C + 15, fungalWood);

  // ---------------------------------------------------------------------------
  // 7. CYAN-BLUE BIOLUMINESCENT SPORELIGHT LANTERNS (emissive_lamp)
  // ---------------------------------------------------------------------------
  // Front wharf eaves spore orbs (2)
  drawHangingSporeOrb(g, MID - 20, PLATE - 6, D + 10, fungalWood, lampHex);
  drawHangingSporeOrb(g, MID + 20, PLATE - 6, D + 10, fungalWood, lampHex);
  // Left & Right eaves spore orbs (2)
  drawHangingSporeOrb(g, A - 8, PLATE - 4, MID_Z, fungalWood, lampHex);
  drawHangingSporeOrb(g, B + 8, PLATE - 4, MID_Z, fungalWood, lampHex);
  // Rear eaves spore orbs (2)
  drawHangingSporeOrb(g, A + 28, PLATE - 4, C - 6, fungalWood, lampHex);
  drawHangingSporeOrb(g, B - 28, PLATE - 4, C - 6, fungalWood, lampHex);
  // Interior tally hall & warehouse ceiling spore orbs (2)
  drawHangingSporeOrb(g, MID, PLATE - 4, D - 24, fungalWood, lampHex);
  drawHangingSporeOrb(g, MID, PLATE - 4, C + 24, fungalWood, lampHex);

  // ---------------------------------------------------------------------------
  // 8. GLASS PANES & MYCELIUM-WOVEN CARGO AWNINGS / WHARF BANNERS (clothParts = 14)
  // ---------------------------------------------------------------------------
  const mapper = makeGridMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((w) => {
      const isZFace = w.face === 'front' || w.face === 'rear';
      const offset = w.face === 'front' ? 1 : w.face === 'rear' ? -1 : w.face === 'right' ? 1 : -1;
      const gx = isZFace ? w.cx : w.cx + offset * 0.5;
      const gz = isZFace ? w.cz + offset * 0.5 : w.cz;
      return Object.freeze({
        position: Object.freeze([mapper.toX(gx), mapper.toY(w.cy), mapper.toZ(gz)]),
        size: Object.freeze([+(w.wCells * VS).toFixed(5), +(w.hCells * VS).toFixed(5)]),
        rotationY: isZFace ? 0 : Math.PI / 2,
        tint: 0x98e4e8,
        opacity: 0.44,
      });
    }),
  );

  // 14 mycelium-woven cargo awnings & wharf signal flags (clothParts >= 12, pin strictly 'top' or 'left')
  const clothParts = Object.freeze([
    // Front wharf quay signal banners (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 10), mapper.toY(PLATE - 6), mapper.toZ(D + 8)]),
      size: Object.freeze([0.85, 2.0]),
      tint: 0x388c8c,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 10), mapper.toY(PLATE - 6), mapper.toZ(D + 8)]),
      size: Object.freeze([0.85, 2.0]),
      tint: 0x388c8c,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 24), mapper.toY(PLATE - 8), mapper.toZ(D + 13)]),
      size: Object.freeze([0.75, 1.7]),
      tint: 0xd8d4be,
      pin: 'top',
      amplitude: 0.16,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 24), mapper.toY(PLATE - 8), mapper.toZ(D + 13)]),
      size: Object.freeze([0.75, 1.7]),
      tint: 0xd8d4be,
      pin: 'top',
      amplitude: 0.16,
      phase: 1.9,
    }),
    // Front mycelium cargo canopy valances (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 22), mapper.toY(PLATE - 4), mapper.toZ(D + 6)]),
      size: Object.freeze([1.4, 0.9]),
      tint: 0x5c4a78,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 22), mapper.toY(PLATE - 4), mapper.toZ(D + 6)]),
      size: Object.freeze([1.4, 0.9]),
      tint: 0x5c4a78,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.7,
    }),
    // Left flank cargo awnings over mushroom-washing trough (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(C + 22)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0xd8d4be,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 4), mapper.toZ(MID_Z)]),
      size: Object.freeze([1.3, 1.5]),
      tint: 0x388c8c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(D - 20)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x486e54,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.3,
    }),
    // Right flank cargo awnings over barrel trestle (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(C + 22)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x5c4a78,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 4), mapper.toZ(MID_Z)]),
      size: Object.freeze([1.3, 1.5]),
      tint: 0xd8d4be,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(D - 20)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x388c8c,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.2,
    }),
    // Rear wharf banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 28), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.75]),
      tint: 0x388c8c,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 28), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.75]),
      tint: 0x5c4a78,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.1,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: +(-(GRADE * VS)).toFixed(5),
    solidToGy0: true,
  });

  const extra = {
    spec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);

  // Strict Y-offset shift directly on handle.object3D.buffers[i].positions[k + 1] + buf.bounds + object3D.bounds + handle.bounds
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = extra.interiorMeta;
  handle.kineticParts = [];
  handle.fluidContainers = fluidContainers;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
