/**
 * @file src/content/packs/labyrinth_structures/la35_monster_chef_ironpot_safehouse.js
 * Session 4 LA35 #8 - Monster Chef Ironpot Safehouse (`c1_lab_monster_chef_ironpot_safehouse`).
 *
 * V3 Mastercraft 1-story subterranean labyrinth culinary safehouse (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Cobblestone Plinth, Hearth Base, Porch Piers, Drying Rack Footings & Wash Basin Base:
 *   100% solid down to gy = 0.
 * - Four-Facade Subterranean Tavern-Kitchen Relief: rough stone arched portal, hanging cast-iron cauldron
 *   signboard, damp-proof eaves porch, exterior cured-meat & spice air-drying rack, dry-masonry vegetable wash
 *   stone trough registered in `spec.waterBasin` (zero static water voxels), wide projecting stone chimney with
 *   continuous hollow flue, kitchen door-curtains & culinary banners (`clothParts = 14`, pin top/left), wooden
 *   mullion penetrating windows (`glassPanes = 18`), and copper-pot warm lanterns (`emissive_lamp`).
 * - Walkable Interior & Real Hollow Flue: giant cast-iron stewpot hearth with hollow firebox and continuous
 *   chimney flue registered in `facilities.hearths` (zero static flame or smoke voxels), butcher-block prep
 *   table, ceramic spice-jar shelves, and dining stools.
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

export const entryId = 'c1_lab_monster_chef_ironpot_safehouse';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 78; // Heavy timber-beam eaves plate (64 cells = 4.0m)

// Main 1-story culinary safehouse envelope
const A = 26;
const B = 134;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 76

const GRID_W = 160;
const GRID_H = 136;
const GRID_D = 152;

const HALF_W = GRID_W / 2;
const HALF_D = GRID_D / 2;
const toWorldX = (gx) => +((gx - HALF_W) * VS).toFixed(5);
const toWorldY = (gy) => +((gy - GRADE) * VS).toFixed(5);
const toWorldZ = (gz) => +((gz - HALF_D) * VS).toFixed(5);

// Left flank dry-masonry vegetable wash stone trough
const WASH_X0 = A - 12; // 14
const WASH_X1 = A - 3; // 23
const WASH_Z0 = MID_Z + 4; // 80
const WASH_Z1 = D - 12; // 112
const WASH_FLOOR_GY = GRADE + 5;
const WASH_RIM_GY = GRADE + 14;

// Rear-right giant ironpot hearth & wide projecting stone chimney
const HEARTH_X = B - 12; // 122
const HEARTH_Z = C + 16; // 44
const CHIM_X = B - 4; // 130 (wide projecting stone chimney stack bridging right wall)
const CHIM_TOP_Y = PLATE + 44; // 122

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
    width: +(22 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(5),
    +((D - C - 6) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'safehouse_dining_prep_hall',
      name: '砧板案桌与餐凳歇脚前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'labyrinth_dining_safehouse',
    }),
    Object.freeze({
      id: 'giant_ironpot_hearth_kitchen',
      name: '巨型铁锅灶台与香料陶罐厨房',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'monster_chef_kitchen',
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'safehouse_wash_stone_trough',
  dryMasonryCavity: true,
  floorY: toWorldY(WASH_FLOOR_GY),
  rimY: toWorldY(WASH_RIM_GY),
  bounds: Object.freeze({
    minX: toWorldX(WASH_X0 + 2),
    maxX: toWorldX(WASH_X1 - 2),
    minZ: toWorldZ(WASH_Z0 + 2),
    maxZ: toWorldZ(WASH_Z1 - 2),
  }),
  inlet: Object.freeze([
    toWorldX(WASH_X1),
    toWorldY(WASH_RIM_GY + 1),
    toWorldZ(Math.floor((WASH_Z0 + WASH_Z1) / 2)),
  ]),
  outlet: Object.freeze([
    toWorldX(WASH_X0),
    toWorldY(WASH_FLOOR_GY + 1),
    toWorldZ(Math.floor((WASH_Z0 + WASH_Z1) / 2)),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'monster_chef_ironpot_safehouse',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin: waterBasinMeta,
});

function makeCobbleStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.82);
  const warm = shadeColorHex(hiHex, 1.06);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    const seam = (((x * 3 + z * 5 + course * 7) % 12) + 12) % 12;
    if (y % 5 === 0 || seam === 0) return dark;
    if (((x + y + z) % 13) === 0) return warm;
    return base(x, y, z);
  };
}

function makeHeavyTimber(hex) {
  const base = paint('timber', hex);
  const grain = shadeColorHex(hex, 0.84);
  return (x, y, z) => {
    if (((x * 2 + y + z * 3) % 9) === 0) return grain;
    return base(x, y, z);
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
        +(22 * VS).toFixed(5),
        +(38 * VS).toFixed(5),
      ]),
    }),
  );
  return Object.freeze({
    openings: Object.freeze(openings),
  });
}

function drawCopperPotLantern(g, cx, topY, cz, ironHex, copperHex, lampHex) {
  // Iron chain
  g.box(cx, topY - 3, cz, cx, topY, cz, ironHex, 'forged_metal');
  // Copper kettle-lid hood
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, copperHex, 'forged_metal');
  // Warm amber kitchen glow core
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 6, cz + 1, lampHex, 'emissive_lamp');
  // Lower copper bowl rim
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, copperHex, 'forged_metal');
}

function carveWoodMullionWindow(g, face, plane, uCenter, yBot, wHalf, hCells, frameFn, mullionFn, glassSpecs) {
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
      g.box(u0, y0, p0, u1, y1, p1, mat, kind ?? 'timber');
    } else {
      g.box(p0, y0, u0, p1, y1, u1, mat, kind ?? 'timber');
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

  // Thick timber sill & lintel
  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot, 2, 4, frameFn);
  spanBox(uCenter - wHalf - 4, yTop, uCenter + wHalf + 4, yTop + 3, 2, 5, frameFn);
  // Jambs
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 2, 3, frameFn);
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 2, 3, frameFn);
  // Wooden mullions on outer face plane so glass stays unobstructed
  spanBox(uCenter, yBot, uCenter, yTop, -2, 2, mullionFn);
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, -2, 2, mullionFn);

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane - outSign * 1.5,
    cy: yMid,
    cz: isZFace ? plane - outSign * 1.5 : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'safehouse_wash_stone_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 130,
    spillRimY: 0.875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'chef_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -3.8438, y: 0.875, z: 1.25 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'chef_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -3.5625, y: 0.9375, z: 1.25 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.05,
      }),
      Object.freeze({
        id: 'chef_trough_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: -4.125, y: 0.375, z: 1.25 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.05,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_ironpot_safehouse_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'chef_safehouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chef_safehouse_station',
      kind: 'station',
      domain: 'culinary_safehouse',
      socket: 'south_ironpot_safehouse_door',
      at: Object.freeze([0, 0, 2.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.44,7.32,8.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ironpot_kitchen_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"kitchen_safehouse","x":0,"z":0,"hx":2.8,"hz":2.6}],"connectors":[],"targets":[{"id":"target_ironpot_kitchen","kind":"cooking","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ironpot_kitchen_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ironpot_kitchen_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"kitchen_safehouse","x":-1.2945,"z":0,"hx":1.5055,"hz":2.6},{"roomId":"ironpot_kitchen_hall_alcove","floorId":0,"floorY":0,"ceiling":3,"kind":"alcove","x":1.6305,"z":0,"hx":1.1695,"hz":2.6}],"connectors":[{"id":"door_alt_ironpot_kitchen_hall_alcove","kind":"doorway","from":"ironpot_kitchen_hall","to":"ironpot_kitchen_hall_alcove","points":[[-0.3912,0,0],[0.9288,0,0]]}],"targets":[{"id":"target_ironpot_kitchen","kind":"cooking","at":[-1.2945,0,0]},{"id":"ironpot_kitchen_hall_alcove_target","kind":"room","at":[1.6305,0,0]}],"parts":[{"id":"finish_trim","roomId":"ironpot_kitchen_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Subterranean Monster Chef Ironpot Safehouse Palette
  const cobble = makeCobbleStone(0x524c46, 0x6b635a);
  const cobbleDark = makeCobbleStone(0x3c3733, 0x4f4943);
  const firebrick = makeCobbleStone(0x6e3a2c, 0x884c3a);
  const plaster = paint('plaster', 0xcabca4);
  const timber = makeHeavyTimber(0x4a3222);
  const timberLight = makeHeavyTimber(0x704e34);
  const roofTile = paint('tile', 0x6c3e2e);
  const roofRidge = paint('tile', 0x4e2d22);
  const castIron = 0x26292e;
  const copperHex = 0xbd6e3c;
  const brassHex = 0xc89a44;
  const curedMeat = 0x8e3a2e;
  const herbGreen = 0x4e7442;
  const spiceGold = 0xc49434;
  const jarCobalt = 0x3b5878;
  const lampHex = 0xffbe62;

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED COBBLESTONE PLINTH & PORCH STEPS (100% solid down to gy = 0)
  // ---------------------------------------------------------------------------
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, cobble, 'ashlar');
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, cobbleDark, 'ashlar');
  // Interior flagstone kitchen floor
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, cobble, 'ashlar');

  // Front damp-proof porch terrace & stone steps (solid down to gy = 0)
  g.box(A + 4, 0, D + 4, B - 4, GRADE, D + 14, cobble, 'ashlar');
  g.box(MID - 18, 0, D + 15, MID + 18, GRADE - 3, D + 18, cobbleDark, 'ashlar');
  g.box(MID - 20, 0, D + 19, MID + 20, GRADE - 6, D + 21, cobbleDark, 'ashlar');
  // Porch corner stone piers grounded to gy = 0
  g.box(A + 3, 0, D + 10, A + 10, GRADE + 10, D + 15, cobbleDark, 'ashlar');
  g.box(B - 10, 0, D + 10, B - 3, GRADE + 10, D + 15, cobbleDark, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. ROUGH-STONE & PLASTER WALLS WITH HEAVY TIMBER BELTS
  // ---------------------------------------------------------------------------
  // Front wall (z = D-4..D)
  g.box(A, GRADE + 1, D - 4, B, GRADE + 18, D, cobble, 'ashlar');
  g.box(A, GRADE + 19, D - 4, B, PLATE, D, plaster, 'plaster');
  // Rear wall (z = C..C+4)
  g.box(A, GRADE + 1, C, B, GRADE + 18, C + 4, cobble, 'ashlar');
  g.box(A, GRADE + 19, C, B, PLATE, C + 4, plaster, 'plaster');
  // Left wall (x = A..A+4)
  g.box(A, GRADE + 1, C, A + 4, GRADE + 18, D, cobble, 'ashlar');
  g.box(A, GRADE + 19, C, A + 4, PLATE, D, plaster, 'plaster');
  // Right wall (x = B-4..B)
  g.box(B - 4, GRADE + 1, C, B, GRADE + 18, D, cobble, 'ashlar');
  g.box(B - 4, GRADE + 19, C, B, PLATE, D, plaster, 'plaster');

  // Heavy horizontal timber belt courses
  for (const by of [GRADE + 18, GRADE + 44, PLATE - 3]) {
    g.box(A - 2, by, D - 5, B + 2, by + 2, D + 2, timber, 'timber');
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 5, timber, 'timber');
    g.box(A - 2, by, C - 2, A + 5, by + 2, D + 2, timber, 'timber');
    g.box(B - 5, by, C - 2, B + 2, by + 2, D + 2, timber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED PIERS, ARCHED PORTAL & CAST-IRON CAULDRON SIGNBOARD
  // ---------------------------------------------------------------------------
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const frontWF = typedStamp(wallFrame(g, 'front', D), 'ashlar');
  const rearWF = typedStamp(wallFrame(g, 'rear', C), 'ashlar');
  const leftWF = typedStamp(wallFrame(g, 'left', A), 'ashlar');
  const rightWF = typedStamp(wallFrame(g, 'right', B), 'ashlar');

  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: PLATE, half: 4, stone: cobbleDark, trim: timber });
  }
  for (const px of [A, A + 27, MID, B - 27, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: cobbleDark, trim: timber });
  }
  for (const pz of [C, C + 32, D - 32, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: cobbleDark, trim: timber });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: cobbleDark, trim: timber });
  }

  // Front rough-stone arched safehouse portal (width 22, height 38)
  g.clearBox(MID - 11, GRADE + 1, D - 6, MID + 11, GRADE + 38, D + 3);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: cobbleDark,
    joint: timber,
    key: copperHex,
  });

  // Front damp-proof eaves porch canopy & timber posts grounded on corner piers
  g.box(A + 2, PLATE - 6, D + 1, B - 2, PLATE - 3, D + 15, roofTile, 'tile');
  g.box(A + 5, GRADE + 10, D + 12, A + 7, PLATE - 5, D + 14, timber, 'timber');
  g.box(B - 7, GRADE + 10, D + 12, B - 5, PLATE - 5, D + 14, timber, 'timber');

  // Hanging Cast-Iron Cauldron Signboard (铸铁锅形招牌) projecting over portal
  g.box(MID - 1, PLATE - 10, D + 1, MID + 1, PLATE - 8, D + 19, castIron, 'forged_metal');
  // Iron chain down to pot handle
  g.box(MID, PLATE - 15, D + 16, MID, PLATE - 10, D + 16, castIron, 'forged_metal');
  // Round cast-iron cauldron sign body
  g.box(MID - 6, PLATE - 24, D + 15, MID + 6, PLATE - 17, D + 17, castIron, 'forged_metal');
  g.box(MID - 4, PLATE - 26, D + 15, MID + 4, PLATE - 25, D + 17, castIron, 'forged_metal');
  // Brass cauldron rim & ladle sticking out
  g.box(MID - 7, PLATE - 17, D + 15, MID + 7, PLATE - 16, D + 17, brassHex, 'forged_metal');
  g.box(MID + 2, PLATE - 16, D + 16, MID + 4, PLATE - 11, D + 16, copperHex, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 4. EXTERIOR MEAT/SPICE DRYING RACK, DRY-MASONRY WASH TROUGH & FIREWOOD RACK
  // ---------------------------------------------------------------------------
  // Left flank meat & spice air-drying timber rack (x = A-11..A-4, z = C+12..MID_Z-2, grounded to gy = 0)
  g.box(A - 10, 0, C + 12, A - 6, GRADE + 4, C + 16, cobbleDark, 'ashlar');
  g.box(A - 10, 0, MID_Z - 6, A - 6, GRADE + 4, MID_Z - 2, cobbleDark, 'ashlar');
  g.box(A - 9, GRADE + 5, C + 13, A - 7, GRADE + 38, C + 15, timber, 'timber');
  g.box(A - 9, GRADE + 5, MID_Z - 5, A - 7, GRADE + 38, MID_Z - 3, timber, 'timber');
  // Horizontal drying cross-poles
  g.box(A - 9, GRADE + 34, C + 11, A - 7, GRADE + 36, MID_Z - 1, timberLight, 'timber');
  g.box(A - 9, GRADE + 20, C + 13, A - 7, GRADE + 22, MID_Z - 3, timberLight, 'timber');
  // Hanging cured meat slabs & dried herb/spice bundles
  for (const mz of [C + 19, C + 26, C + 33]) {
    g.box(A - 9, GRADE + 24, mz, A - 7, GRADE + 33, mz + 3, curedMeat, 'fur');
  }
  for (const hz of [C + 21, C + 29]) {
    g.box(A - 9, GRADE + 12, hz, A - 7, GRADE + 19, hz + 3, herbGreen, 'foliage');
  }

  // Left flank dry-masonry vegetable wash stone trough (zero static water voxels!)
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, WASH_RIM_GY, WASH_Z1, cobbleDark, 'ashlar');
  g.box(WASH_X0 - 1, WASH_RIM_GY - 1, WASH_Z0 - 1, WASH_X1 + 1, WASH_RIM_GY, WASH_Z1 + 1, cobble, 'ashlar');
  g.clearBox(WASH_X0 + 2, WASH_FLOOR_GY, WASH_Z0 + 2, WASH_X1 - 2, WASH_RIM_GY + 2, WASH_Z1 - 2);
  // Bronze water spout over dry-masonry trough
  const washMidZ = Math.floor((WASH_Z0 + WASH_Z1) / 2);
  g.box(WASH_X1 - 2, WASH_RIM_GY + 1, washMidZ - 1, A + 1, WASH_RIM_GY + 3, washMidZ + 1, copperHex, 'forged_metal');

  // Right flank exterior stacked firewood rack (grounded to gy = 0)
  g.box(B + 2, 0, MID_Z, B + 10, GRADE + 4, D - 10, cobbleDark, 'ashlar');
  g.box(B + 3, GRADE + 5, MID_Z + 2, B + 9, GRADE + 22, D - 12, timberLight, 'timber');
  g.box(B + 2, GRADE + 23, MID_Z - 1, B + 11, GRADE + 26, D - 9, roofTile, 'tile');

  // Rear exterior spice-barrel & root-cellar shelter (grounded to gy = 0)
  g.box(MID - 16, 0, C - 10, MID + 16, GRADE + 4, C - 3, cobbleDark, 'ashlar');
  for (const bx of [MID - 12, MID - 2, MID + 8]) {
    g.box(bx, GRADE + 5, C - 9, bx + 6, GRADE + 16, C - 4, timberLight, 'timber');
    g.box(bx, GRADE + 8, C - 9, bx + 6, GRADE + 9, C - 4, castIron, 'forged_metal');
    g.box(bx, GRADE + 13, C - 9, bx + 6, GRADE + 14, C - 4, castIron, 'forged_metal');
  }
  g.box(MID - 18, GRADE + 24, C - 11, MID + 18, GRADE + 27, C - 1, roofTile, 'tile');

  // ---------------------------------------------------------------------------
  // 5. 18 WOODEN-MULLION PENETRATING WINDOWS (glassPanes >= 16)
  // ---------------------------------------------------------------------------
  // Front facade: 2 lower + 2 upper (4)
  carveWoodMullionWindow(g, 'front', D, A + 18, GRADE + 20, 6, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, B - 18, GRADE + 20, 6, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, A + 18, GRADE + 48, 6, 10, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, B - 18, GRADE + 48, 6, 10, timber, timberLight, glassSpecs);

  // Rear facade: 2 lower + 2 upper (4)
  carveWoodMullionWindow(g, 'rear', C, A + 14, GRADE + 20, 5, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, A + 40, GRADE + 20, 6, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, A + 14, GRADE + 48, 5, 10, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, B - 40, GRADE + 48, 6, 10, timber, timberLight, glassSpecs);

  // Left facade: 2 lower + 2 upper (4)
  carveWoodMullionWindow(g, 'left', A, C + 16, GRADE + 20, 5, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, D - 16, GRADE + 20, 5, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, C + 16, GRADE + 48, 5, 10, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, D - 16, GRADE + 48, 5, 10, timber, timberLight, glassSpecs);

  // Right facade: 1 lower front bay + 2 upper (3; rear-right hosts chimney)
  carveWoodMullionWindow(g, 'right', B, D - 16, GRADE + 20, 5, 18, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'right', B, C + 44, GRADE + 48, 5, 10, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'right', B, D - 16, GRADE + 48, 5, 10, timber, timberLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 6. HEAVY TIMBER-BEAM PITCHED TILE ROOF + 3 GABLE/DORMER WINDOWS (18 total)
  // ---------------------------------------------------------------------------
  const overhangX = 11;
  const overhangZ = 11;
  const roofMinZ = C - overhangZ;
  const roofMaxZ = D + overhangZ;
  const roofHalfSpan = Math.floor((roofMaxZ - roofMinZ) / 2); // 59
  const ridgeY = PLATE + 34;

  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgeY - t * (ridgeY - PLATE));
    const matFn = dist <= 3 ? roofRidge : roofTile;
    g.box(A - overhangX, ySurf, gz, B + overhangX, ySurf + 3, gz, matFn, 'tile');
    if (dist % 14 === 0 && dist > 0) {
      g.box(A - overhangX - 1, ySurf - 2, gz - 1, B + overhangX + 1, ySurf, gz + 1, timber, 'timber');
    }
  }
  g.box(A - overhangX - 2, ridgeY + 2, MID_Z - 2, B + overhangX + 2, ridgeY + 5, MID_Z + 2, roofRidge, 'tile');

  // Left & Right gables + gable windows (+2 panes -> 17)
  for (let gz = C + 2; gz <= D - 2; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgeY - t * (ridgeY - PLATE));
    if (ySurf > PLATE + 2) {
      g.box(A, PLATE + 1, gz, A + 4, ySurf, gz, plaster, 'plaster');
      g.box(B - 4, PLATE + 1, gz, B, ySurf, gz, plaster, 'plaster');
    }
  }
  carveWoodMullionWindow(g, 'left', A, MID_Z, PLATE + 6, 7, 12, timber, timberLight, glassSpecs);
  carveWoodMullionWindow(g, 'right', B, MID_Z, PLATE + 6, 7, 12, timber, timberLight, glassSpecs);

  // Rear dormer window (+1 pane -> 18 total)
  g.box(MID - 11, PLATE + 4, C - 2, MID + 11, PLATE + 22, C + 10, plaster, 'plaster');
  g.box(MID - 13, PLATE + 22, C - 4, MID + 13, PLATE + 25, C + 12, roofTile, 'tile');
  carveWoodMullionWindow(g, 'rear', C - 2, MID, PLATE + 7, 6, 11, timber, timberLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 7. GIANT CAST-IRON STEWPOT HEARTH & WIDE PROJECTING STONE CHIMNEY FLUE
  //    (Real hollow firebox & continuous unobstructed vertical flue; zero static flame/smoke)
  // ---------------------------------------------------------------------------
  // Solid stone hearth & exterior chimney footing down to gy = 0
  g.box(HEARTH_X - 9, 0, HEARTH_Z - 9, CHIM_X + 8, GRADE + 4, HEARTH_Z + 9, cobbleDark, 'ashlar');
  // Firebrick hearth masonry housing the giant ironpot (y = GRADE+5..GRADE+22)
  g.box(HEARTH_X - 8, GRADE + 5, HEARTH_Z - 8, HEARTH_X + 8, GRADE + 22, HEARTH_Z + 8, firebrick, 'ashlar');
  // Wide projecting rough-stone chimney stack on right flank rising to CHIM_TOP_Y
  g.box(CHIM_X - 6, GRADE + 5, HEARTH_Z - 7, CHIM_X + 7, CHIM_TOP_Y, HEARTH_Z + 7, cobble, 'ashlar');
  // Carve REAL HOLLOW FIREBOX chamber under the ironpot opening toward kitchen (-x / +z, zero static flame)
  g.clearBox(HEARTH_X - 9, GRADE + 6, HEARTH_Z - 4, CHIM_X + 2, GRADE + 16, HEARTH_Z + 4);
  // Carve REAL CONTINUOUS HOLLOW FLUE shaft rising straight out chimney top (zero static smoke)
  g.clearBox(CHIM_X - 3, GRADE + 14, HEARTH_Z - 3, CHIM_X + 3, CHIM_TOP_Y + 4, HEARTH_Z + 3);
  // Elevated stone chimney smoke-hood cap (4 corner piers + slab cap leaving open vents)
  g.box(CHIM_X - 6, CHIM_TOP_Y + 1, HEARTH_Z - 7, CHIM_X - 4, CHIM_TOP_Y + 6, HEARTH_Z - 5, cobbleDark, 'ashlar');
  g.box(CHIM_X + 5, CHIM_TOP_Y + 1, HEARTH_Z - 7, CHIM_X + 7, CHIM_TOP_Y + 6, HEARTH_Z - 5, cobbleDark, 'ashlar');
  g.box(CHIM_X - 6, CHIM_TOP_Y + 1, HEARTH_Z + 5, CHIM_X - 4, CHIM_TOP_Y + 6, HEARTH_Z + 7, cobbleDark, 'ashlar');
  g.box(CHIM_X + 5, CHIM_TOP_Y + 1, HEARTH_Z + 5, CHIM_X + 7, CHIM_TOP_Y + 6, HEARTH_Z + 7, cobbleDark, 'ashlar');
  g.box(CHIM_X - 7, CHIM_TOP_Y + 6, HEARTH_Z - 8, CHIM_X + 8, CHIM_TOP_Y + 8, HEARTH_Z + 8, cobbleDark, 'ashlar');

  // Massive Cast-Iron Stewpot seated on top of hearth firebox (hollow empty cooking bowl)
  g.box(HEARTH_X - 7, GRADE + 21, HEARTH_Z - 7, HEARTH_X + 5, GRADE + 31, HEARTH_Z + 7, castIron, 'forged_metal');
  g.clearBox(HEARTH_X - 5, GRADE + 24, HEARTH_Z - 5, HEARTH_X + 3, GRADE + 33, HEARTH_Z + 5);
  // Copper pot handles & giant iron stew ladle resting against rim
  g.box(HEARTH_X - 8, GRADE + 28, HEARTH_Z - 2, HEARTH_X - 7, GRADE + 30, HEARTH_Z + 2, copperHex, 'forged_metal');
  g.box(HEARTH_X - 2, GRADE + 26, HEARTH_Z + 3, HEARTH_X - 1, GRADE + 39, HEARTH_Z + 4, castIron, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 8. WALKABLE INTERIOR (Butcher-Block Prep Table, Spice-Jar Shelves & Stools)
  // ---------------------------------------------------------------------------
  // Heavy butcher-block chopping table (front-left)
  g.box(A + 16, GRADE + 1, D - 36, A + 44, GRADE + 14, D - 20, timber, 'timber');
  g.box(A + 15, GRADE + 15, D - 37, A + 45, GRADE + 17, D - 19, timberLight, 'timber');
  // Cleaver & spice mortar on butcher-block
  g.box(A + 22, GRADE + 18, D - 30, A + 29, GRADE + 19, D - 26, castIron, 'forged_metal');
  g.box(A + 34, GRADE + 18, D - 29, A + 38, GRADE + 21, D - 25, copperHex, 'forged_metal');
  // Dining stools around table
  for (const sx of [A + 20, A + 34]) {
    g.box(sx, GRADE + 1, D - 16, sx + 6, GRADE + 9, D - 10, timberLight, 'timber');
  }

  // Ceramic spice-jar shelves along rear wall (x = A+10..MID+4, z = C+10..C+17, clear of rear windows)
  g.box(A + 10, GRADE + 1, C + 10, MID + 4, GRADE + 38, C + 17, timber, 'timber');
  g.clearBox(A + 12, GRADE + 4, C + 11, MID + 2, GRADE + 17, C + 18);
  g.clearBox(A + 12, GRADE + 21, C + 11, MID + 2, GRADE + 34, C + 18);
  // Terracotta, cobalt & saffron ceramic spice jars
  const jarColors = [copperHex, jarCobalt, spiceGold, herbGreen, curedMeat];
  for (let i = 0; i < 5; i += 1) {
    const jx = A + 15 + i * 11;
    g.box(jx, GRADE + 5, C + 12, jx + 5, GRADE + 12, C + 16, jarColors[i], 'glaze');
    g.box(jx + 1, GRADE + 22, C + 12, jx + 5, GRADE + 28, C + 16, jarColors[(i + 2) % 5], 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 9. COPPER-POT WARM LANTERNS (铜锅暖灯, emissive_lamp)
  // ---------------------------------------------------------------------------
  // Front porch lanterns (2)
  drawCopperPotLantern(g, MID - 18, PLATE - 7, D + 12, castIron, copperHex, lampHex);
  drawCopperPotLantern(g, MID + 18, PLATE - 7, D + 12, castIron, copperHex, lampHex);
  // Left & Right eaves lanterns (2)
  drawCopperPotLantern(g, A - 8, PLATE - 4, MID_Z, castIron, copperHex, lampHex);
  drawCopperPotLantern(g, B + 8, PLATE - 4, D - 18, castIron, copperHex, lampHex);
  // Rear eaves lanterns (2)
  drawCopperPotLantern(g, A + 27, PLATE - 4, C - 6, castIron, copperHex, lampHex);
  drawCopperPotLantern(g, B - 27, PLATE - 4, C - 6, castIron, copperHex, lampHex);
  // Interior dining hall & kitchen ceiling lanterns (2)
  drawCopperPotLantern(g, MID - 6, PLATE - 5, D - 28, castIron, copperHex, lampHex);
  drawCopperPotLantern(g, MID - 4, PLATE - 5, C + 24, castIron, copperHex, lampHex);

  // ---------------------------------------------------------------------------
  // 10. GLASS PANES, KITCHEN CURTAINS / CULINARY BANNERS (clothParts = 14) & HEARTH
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
        tint: 0xe6d4b0,
        opacity: 0.42,
      });
    }),
  );

  // 14 kitchen noren door-curtains & culinary sign banners (clothParts >= 12, pin strictly 'top' or 'left')
  const clothSpecsRaw = [
    // Front split kitchen noren door-curtains across entry portal (2)
    { gx: MID - 5, gy: GRADE + 35, gz: D, size: [0.65, 1.1], tint: 0x9e3428, amplitude: 0.14, phase: 0.1 },
    { gx: MID + 5, gy: GRADE + 35, gz: D, size: [0.65, 1.1], tint: 0x9e3428, amplitude: 0.14, phase: 1.0 },
    // Front culinary sign banners flanking porch (4)
    { gx: A + 8, gy: PLATE - 8, gz: D + 1, size: [0.85, 2.0], tint: 0xc88e34, amplitude: 0.15, phase: 0.4 },
    { gx: B - 8, gy: PLATE - 8, gz: D + 1, size: [0.85, 2.0], tint: 0xc88e34, amplitude: 0.15, phase: 1.5 },
    { gx: MID - 22, gy: PLATE - 7, gz: D + 2, size: [1.2, 0.85], tint: 0xd8c8a4, amplitude: 0.12, phase: 0.7 },
    { gx: MID + 22, gy: PLATE - 7, gz: D + 2, size: [1.2, 0.85], tint: 0xd8c8a4, amplitude: 0.12, phase: 1.9 },
    // Left flank drying-rack & wash-trough awnings (3)
    { gx: A - 3, gy: PLATE - 4, gz: C + 24, size: [1.25, 1.45], tint: 0x9e3428, amplitude: 0.13, phase: 0.6 },
    { gx: A - 3, gy: PLATE - 4, gz: MID_Z + 12, size: [1.25, 1.45], tint: 0x4b6e44, amplitude: 0.13, phase: 1.4 },
    { gx: A - 3, gy: PLATE - 4, gz: D - 18, size: [1.15, 1.4], tint: 0xd8c8a4, amplitude: 0.13, phase: 2.2 },
    // Right flank firewood-shelter & spice banners (3)
    { gx: B + 3, gy: PLATE - 9, gz: MID_Z + 8, size: [1.2, 1.45], tint: 0xc88e34, amplitude: 0.13, phase: 0.5 },
    { gx: B + 3, gy: PLATE - 4, gz: D - 18, size: [1.2, 1.45], tint: 0x9e3428, amplitude: 0.13, phase: 1.7 },
    { gx: B + 3, gy: PLATE - 6, gz: D - 4, size: [0.8, 1.7], tint: 0x4b6e44, amplitude: 0.15, phase: 2.5 },
    // Rear culinary banners (2)
    { gx: A + 27, gy: PLATE - 6, gz: C - 3, size: [0.85, 1.75], tint: 0x9e3428, amplitude: 0.15, phase: 0.9 },
    { gx: B - 27, gy: PLATE - 6, gz: C - 3, size: [0.85, 1.75], tint: 0xc88e34, amplitude: 0.15, phase: 2.1 },
  ];
  for (const cs of clothSpecsRaw) {
    const topY = Math.round(cs.gy + (cs.size[1] * 0.5) / VS);
    const halfW = Math.ceil((cs.size[0] * 0.5) / VS);
    if (cs.gz >= D) {
      g.box(cs.gx - halfW, topY - 1, D - 1, cs.gx + halfW, topY, cs.gz, timber, 'timber');
      for (const px of [cs.gx - 4, cs.gx - 2, cs.gx, cs.gx + 2, cs.gx + 4]) {
        g.box(px, topY, cs.gz, px, topY, cs.gz, timberLight, 'timber');
      }
    } else if (cs.gz < C) {
      g.box(cs.gx - halfW, topY - 1, cs.gz, cs.gx + halfW, topY, C, timber, 'timber');
      g.box(cs.gx, topY, cs.gz, cs.gx, topY, cs.gz, timberLight, 'timber');
    } else if (cs.gx < A) {
      g.box(cs.gx, topY - 1, cs.gz - halfW, A, topY, cs.gz + halfW, timber, 'timber');
      g.box(cs.gx, topY, cs.gz, cs.gx, topY, cs.gz, timberLight, 'timber');
    } else if (cs.gx > B) {
      g.box(B, topY - 1, cs.gz - halfW, cs.gx, topY, cs.gz + halfW, timber, 'timber');
      g.box(cs.gx, topY, cs.gz, cs.gx, topY, cs.gz, timberLight, 'timber');
    }
  }
  const clothParts = Object.freeze(
    clothSpecsRaw.map((cs) => Object.freeze({
      position: Object.freeze([mapper.toX(cs.gx), mapper.toY(cs.gy), mapper.toZ(cs.gz)]),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: cs.amplitude,
      phase: cs.phase,
    })),
  );

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'giant_ironpot_kitchen_hearth',
        kind: 'ironpot_culinary_hearth',
        position: Object.freeze([
          mapper.toX(HEARTH_X),
          mapper.toY(GRADE + 10),
          mapper.toZ(HEARTH_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(CHIM_X),
          mapper.toY(CHIM_TOP_Y + 2),
          mapper.toZ(HEARTH_Z),
        ]),
      }),
    ]),
  });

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
    facilities,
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
  handle.facilities = facilities;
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
