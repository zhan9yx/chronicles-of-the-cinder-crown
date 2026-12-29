// Cliffside Leeward Stone Shelter (c7_dw_camp_cliff_lee_shelter)
// 1-story Deepwell cliff-edge stormproof shelter: low-slung aerodynamic ashlar walls,
// windward stepped stone buttresses & wind-deflector parapet, leeward recessed timber colonnade
// and storm vestibule, stone-weighted timber-shingle roof with timber struts, projecting east
// stone stove chimney with continuous hollow flue, 14 heavy canvas curtains/flags, 20 deep-framed
// storm glass windows, caged brass cliff lanterns, and walkable interior with folding bunks & crates.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_cliff_lee_shelter';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 196;
const DIM_Y = 158;
const DIM_Z = 180;

const A = 26;
const B = 166;
const C = 30;
const D_WALL = 134;
const MID_X = Math.floor((A + B) * 0.5); // 96
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 82

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 48; // +2.125m storm-stone belt course
const PLATE = 82; // +4.25m roof plate
const RIDGE = 114; // +6.25m offset aerodynamic ridge
const CHIMNEY_TOP = 138; // +7.75m stone stove chimney cap

const PALETTE = Object.freeze({
  cliffDark: 0x3b3f44,
  cliffMid: 0x545960,
  cliffLight: 0x73787e,
  stoneJoint: 0x2f3338,
  lichenStone: 0x4b584b,
  timberDark: 0x3f2d20,
  timberMid: 0x5c422e,
  timberWarm: 0x7c5a3e,
  shingleDark: 0x47382c,
  shingleMid: 0x5e4a38,
  crateSand: 0x9b7c54,
  blanketRed: 0x873c32,
  blanketWool: 0xb8ad97,
  ironDark: 0x2b2f35,
  copperLamp: 0xa66e3d,
  lanternGlow: 0xffd27a,
});

// Semantic surface shaders (default 1-voxel paint() sampling)
const SURF = Object.freeze({
  cliffDark: paint('ashlar', PALETTE.cliffDark),             // stone_masonry
  cliffMid: paint('ashlar', PALETTE.cliffMid),               // stone_masonry
  cliffLight: paint('ashlar', PALETTE.cliffLight),           // stone_masonry
  stoneJoint: paint('ashlar', PALETTE.stoneJoint),           // stone_masonry
  lichenStone: paint('ashlar', PALETTE.lichenStone),         // mossy_stone
  timberDark: paint('timber', PALETTE.timberDark),           // timber_frame
  timberMid: paint('timber', PALETTE.timberMid),             // timber_plank
  timberWarm: paint('timber', PALETTE.timberWarm),           // timber_plank
  shingleDark: paint('tile', PALETTE.shingleDark),           // wood_shingle_roof
  shingleMid: paint('tile', PALETTE.shingleMid),             // wood_shingle_roof
  crateSand: paint('timber', PALETTE.crateSand),             // supply_crate_wood
  blanketRed: paint('silk', PALETTE.blanketRed),             // woven_textile
  blanketWool: paint('fur', PALETTE.blanketWool),            // wool_blanket
  ironDark: paint('metal', PALETTE.ironDark),                // forged_metal
  copperLamp: paint('metal', PALETTE.copperLamp),            // forged_metal
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'cliff_shelter_stone_stove',
      room: 'leeward_storm_shelter_hall',
      position: Object.freeze([
        +((B + 1 - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 6 - GRADE) * VS).toFixed(3),
        +((MID_Z - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((CHIMNEY_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'cliff_lee_shelter',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(20 * VS).toFixed(3),
    heightMeters: +(34 * VS).toFixed(3),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'leeward_storm_shelter_hall',
      name: 'Cliffside Leeward Storm Shelter Hall',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 6 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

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

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildCopperStormLantern(g, x, y, z, hangLen = 4) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, SURF.ironDark, 'metal');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, SURF.copperLamp, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, SURF.copperLamp, 'metal');
}

function buildStormWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Deep sloped stone storm hood & sill
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), SURF.cliffLight, 'ashlar');
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 2), SURF.cliffLight, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, SURF.timberDark, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, SURF.timberDark, 'timber');
    // Heavy storm-bar cross mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), SURF.ironDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), SURF.ironDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xcbe0e6,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, SURF.cliffLight, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 2), y1 + 3, centerU + halfW + 3, SURF.cliffLight, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, SURF.timberDark, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, SURF.timberDark, 'timber');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, SURF.ironDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, SURF.ironDark, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xcbe0e6,
    });
  }
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_cliff_shelter_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'camp_shelter',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cliff_shelter_station',
      kind: 'station',
      domain: 'deepwell_camp',
      socket: 'south_cliff_shelter_entrance',
      at: Object.freeze([0, 0, 3.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.32,8.19,9.69],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_lee_shelter_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"camp_shelter","x":0,"z":0,"hx":3.2,"hz":2.8}],"connectors":[],"targets":[{"id":"target_cliff_shelter","kind":"rest","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"cliff_lee_shelter_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_lee_shelter_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"camp_shelter","x":-1.4705,"z":0,"hx":1.7295,"hz":2.8},{"roomId":"cliff_lee_shelter_hall_alcove","floorId":0,"floorY":0,"ceiling":3,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":2.8}],"connectors":[{"id":"door_alt_cliff_lee_shelter_hall_alcove","kind":"doorway","from":"cliff_lee_shelter_hall","to":"cliff_lee_shelter_hall_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_cliff_shelter","kind":"rest","at":[-1.4705,0,0]},{"id":"cliff_lee_shelter_hall_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"cliff_lee_shelter_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // 1. Heavy Cliff-Anchored Stone Plinth (100% solid to gy = 0)
  g.box(A - 8, 0, C - 10, B + 8, 6, D_WALL + 8, SURF.cliffDark, 'stone');
  g.box(A - 6, 7, C - 8, B + 6, GRADE - 2, D_WALL + 6, SURF.lichenStone, 'ashlar');
  g.box(A - 4, GRADE - 1, C - 6, B + 4, GRADE, D_WALL + 4, SURF.cliffLight, 'ashlar');

  // 2. Main 1-Story Low-Slung Heavy Ashlar Storm Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, SURF.cliffMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, SURF.cliffMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, SURF.cliffMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, SURF.cliffMid, 'ashlar');

  // Interior flagstone + warm timber plank floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, SURF.cliffDark, 'stone');
  g.box(A + 10, FLOOR1_Y, C + 10, B - 16, FLOOR1_Y, D_WALL - 10, SURF.timberMid, 'timber');

  // Horizontal storm-stone string courses & heavy timber tie-beams on all 4 facades
  for (const [by, col, proj, matKey] of [
    [FLOOR1_Y + 8, SURF.cliffLight, 3, 'ashlar'],
    [MID_Y - 2, SURF.timberDark, 3, 'timber'],
    [PLATE - 4, SURF.timberDark, 4, 'timber'],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, matKey);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, matKey);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, matKey);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, matKey);
  }

  // 3. Windward Stepped Stone Buttresses & Aerodynamic Wind-Deflector Parapet (Rear C, gy = 0)
  for (const px of [A + 4, A + 34, MID_X - 18, MID_X + 18, B - 34, B - 4]) {
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: SURF.cliffDark,
      trim: SURF.cliffLight,
    });
    // Deep sloped aerodynamic stone buttress fins on windward rear wall (grounded to gy = 0)
    g.box(px - 3, 0, C - 12, px + 3, FLOOR1_Y + 20, C - 2, SURF.cliffDark, 'stone');
    g.box(px - 2, FLOOR1_Y + 21, C - 9, px + 2, MID_Y + 6, C - 2, SURF.cliffMid, 'ashlar');
    g.box(px - 2, MID_Y + 7, C - 6, px + 2, PLATE - 2, C - 1, SURF.cliffLight, 'ashlar');

    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.cliffDark,
      trim: SURF.cliffLight,
    });
  }

  // Low crenellated stone wind-deflector parapet screen along windward rear apron (gy = 0)
  g.box(A - 4, 0, C - 16, B + 4, FLOOR1_Y + 12, C - 12, SURF.cliffDark, 'stone');
  for (let mx = A - 2; mx <= B + 2; mx += 12) {
    g.box(mx, FLOOR1_Y + 13, C - 16, mx + 6, FLOOR1_Y + 18, C - 12, SURF.cliffLight, 'ashlar');
  }

  // Left & Right full-height stepped stone buttresses + heavy timber storm struts
  for (const pz of [C + 4, C + 32, MID_Z, D_WALL - 32, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.cliffDark,
      trim: SURF.cliffLight,
    });
    g.box(A - 5, PLATE - 11, pz - 1, A - 1, PLATE - 4, pz + 1, SURF.timberMid, 'timber');
  }
  for (const pz of [C + 4, C + 26, D_WALL - 26, D_WALL - 4]) {
    steppedPier(rightStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.cliffDark,
      trim: SURF.cliffLight,
    });
    g.box(B + 1, PLATE - 11, pz - 1, B + 5, PLATE - 4, pz + 1, SURF.timberMid, 'timber');
  }

  // Left-wall grounded covered expedition firewood & rope-gear rack (gy = 0)
  g.box(A - 10, 0, MID_Z - 12, A - 1, FLOOR1_Y + 2, MID_Z + 12, SURF.cliffDark, 'stone');
  g.box(A - 9, FLOOR1_Y + 3, MID_Z - 10, A - 2, FLOOR1_Y + 14, MID_Z + 10, SURF.timberWarm, 'timber');
  for (const lz of [MID_Z - 11, MID_Z + 11]) {
    g.box(A - 9, 0, lz - 1, A - 7, FLOOR1_Y + 24, lz + 1, SURF.timberDark, 'timber');
  }
  for (let dx = 0; dx <= 10; dx++) {
    const ry = FLOOR1_Y + 26 - Math.floor(dx * 0.45);
    g.box(A - 1 - dx, ry, MID_Z - 13, A - 1 - dx, ry + 1, MID_Z + 13, dx % 2 === 0 ? SURF.shingleDark : SURF.shingleMid, 'tile');
  }

  // 4. Leeward Recessed Timber Veranda Corridor, Storm Vestibule & Stone Entry Stairs (Front D_WALL)
  const porchZ0 = D_WALL + 1;
  const porchZ1 = D_WALL + 22;
  g.box(A - 2, 0, porchZ0, B + 2, GRADE - 2, porchZ1 + 2, SURF.cliffDark, 'stone');
  g.box(A, GRADE - 1, porchZ0, B, GRADE, porchZ1, SURF.cliffLight, 'ashlar');
  g.box(A + 2, GRADE, porchZ0, B - 2, GRADE + 1, porchZ1 - 1, SURF.timberMid, 'timber');

  // Front stone approach stairs grounded to gy = 0
  g.box(MID_X - 18, 0, porchZ1 + 1, MID_X + 18, GRADE - 1, porchZ1 + 4, SURF.cliffLight, 'ashlar');
  g.box(MID_X - 20, 0, porchZ1 + 5, MID_X + 20, GRADE - 4, porchZ1 + 8, SURF.cliffMid, 'ashlar');
  g.box(MID_X - 22, 0, porchZ1 + 9, MID_X + 22, GRADE - 7, porchZ1 + 12, SURF.cliffDark, 'stone');

  // Heavy timber veranda columns on stone plinths (grounded to gy = 0) + diagonal storm struts
  for (const px of [A + 4, A + 34, MID_X - 16, MID_X + 16, B - 34, B - 4]) {
    g.box(px - 2, 0, porchZ1 - 2, px + 2, GRADE + 5, porchZ1 + 2, SURF.cliffLight, 'ashlar');
    g.box(px - 1, GRADE + 6, porchZ1 - 1, px + 1, PLATE - 10, porchZ1 + 1, SURF.timberDark, 'timber');
    // Diagonal wind-brace knee struts
    g.box(px - 1, PLATE - 16, porchZ1 - 6, px + 1, PLATE - 10, porchZ1 - 1, SURF.timberMid, 'timber');
  }
  g.box(A + 2, PLATE - 11, porchZ1 - 1, B - 2, PLATE - 8, porchZ1 + 1, SURF.timberDark, 'timber');

  // Timber wind-vestibule railings along veranda flanks
  for (const [rx0, rx1] of [
    [A + 6, MID_X - 18],
    [MID_X + 18, B - 6],
  ]) {
    g.box(rx0, GRADE + 10, porchZ1 - 1, rx1, GRADE + 11, porchZ1 + 1, SURF.timberWarm, 'timber');
    for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 6) {
      g.box(bx, GRADE + 2, porchZ1, bx, GRADE + 9, porchZ1, SURF.timberMid, 'timber');
    }
  }

  // Open walkable arched stone front doorway into leeward shelter hall
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 25,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: SURF.cliffLight,
    joint: SURF.stoneJoint,
    key: SURF.copperLamp,
  });

  // 5. Asymmetric Aerodynamic Stone-Weighted Timber-Shingle Roof (PLATE .. RIDGE)
  const ridgeZ = 104; // Offset toward leeward front so windward rear forms a long low wind-shedding slope!
  const rearSpan = ridgeZ - (C - 8); // 82
  const frontSpan = (porchZ1 + 5) - ridgeZ; // 57
  const roofSteps = RIDGE - PLATE; // 32
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const t = dy / roofSteps;
    const zNorth = Math.round((C - 8) + t * rearSpan);
    const zSouth = Math.round((porchZ1 + 5) - t * frontSpan);
    if (zNorth > zSouth) break;

    const shingleMat = dy % 2 === 0 ? SURF.shingleDark : SURF.shingleMid;
    g.box(A - 6, y, zNorth, B + 6, y, Math.min(zNorth + 5, zSouth), shingleMat, 'tile');
    g.box(A - 6, y, Math.max(zSouth - 5, zNorth), B + 6, y, zSouth, shingleMat, 'tile');

    // Gable end stone-and-timber infill on Left (A) and Right (B)
    if (zNorth + 5 <= zSouth - 5) {
      const gz0 = Math.max(C, zNorth + 4);
      const gz1 = Math.min(D_WALL, zSouth - 4);
      if (gz0 <= gz1) {
        g.box(A, y, gz0, A + 3, y, gz1, SURF.cliffMid, 'ashlar');
        g.box(B - 3, y, gz0, B, y, gz1, SURF.cliffMid, 'ashlar');
        if (dy % 10 === 0) {
          g.box(A - 2, y, gz0, A + 1, y + 1, gz1, SURF.timberDark, 'timber');
          g.box(B - 1, y, gz0, B + 2, y + 1, gz1, SURF.timberDark, 'timber');
        }
      }
    }

    // Heavy ballast storm-stones weighting down the timber shingles against cliff gales!
    if (dy === 4 || dy === 14 || dy === 24) {
      for (let bx = A + 6; bx <= B - 6; bx += 22) {
        g.box(bx - 3, y + 1, zNorth + 1, bx + 3, y + 3, zNorth + 5, SURF.cliffLight, 'stone');
        g.box(bx - 2, y + 1, zSouth - 4, bx + 2, y + 3, zSouth - 1, SURF.cliffLight, 'stone');
      }
    }
  }
  // Heavy stone-capped ridge beam
  g.box(A - 7, RIDGE, ridgeZ - 2, B + 7, RIDGE + 3, ridgeZ + 2, SURF.cliffDark, 'stone');
  // Roof-edge expedition flagpoles
  for (const fx of [A + 2, B - 2]) {
    g.box(fx, PLATE - 8, porchZ1 + 1, fx, PLATE + 24, porchZ1 + 1, SURF.ironDark, 'metal');
  }

  // 6. Projecting East-Wall Stone Heating Stove & Hollow-Flue Chimney (gy = 0 .. CHIMNEY_TOP, NO flames/smoke!)
  const chZ0 = MID_Z - 11;
  const chZ1 = MID_Z + 11;
  g.box(B - 5, 0, chZ0 - 2, B + 13, FLOOR1_Y + 26, chZ1 + 2, SURF.cliffDark, 'stone');
  g.box(B - 3, FLOOR1_Y + 27, chZ0, B + 11, PLATE + 14, chZ1, SURF.cliffMid, 'ashlar');
  g.box(B, PLATE + 15, chZ0 + 3, B + 10, CHIMNEY_TOP - 6, chZ1 - 3, SURF.cliffDark, 'stone');
  g.box(B - 1, CHIMNEY_TOP - 5, chZ0 + 2, B + 11, CHIMNEY_TOP - 2, chZ1 - 2, SURF.cliffLight, 'ashlar');
  // 4 chimney cap corner piers + heavy storm rain-slab leaving open smoke vents
  g.box(B + 1, CHIMNEY_TOP - 1, chZ0 + 4, B + 2, CHIMNEY_TOP + 3, chZ0 + 5, SURF.cliffDark, 'stone');
  g.box(B + 8, CHIMNEY_TOP - 1, chZ0 + 4, B + 9, CHIMNEY_TOP + 3, chZ0 + 5, SURF.cliffDark, 'stone');
  g.box(B + 1, CHIMNEY_TOP - 1, chZ1 - 5, B + 2, CHIMNEY_TOP + 3, chZ1 - 4, SURF.cliffDark, 'stone');
  g.box(B + 8, CHIMNEY_TOP - 1, chZ1 - 5, B + 9, CHIMNEY_TOP + 3, chZ1 - 4, SURF.cliffDark, 'stone');
  g.box(B - 1, CHIMNEY_TOP + 4, chZ0 + 3, B + 11, CHIMNEY_TOP + 6, chZ1 - 3, SURF.cliffLight, 'ashlar');

  // Carve CLEAN EMPTY firebox opening into interior + CONTINUOUS HOLLOW FLUE straight to chimney cap!
  g.clearBox(B - 6, FLOOR1_Y + 2, MID_Z - 6, B + 6, FLOOR1_Y + 18, MID_Z + 6);
  g.clearBox(B + 2, FLOOR1_Y + 18, MID_Z - 3, B + 7, CHIMNEY_TOP + 3, MID_Z + 3);
  g.box(B - 9, FLOOR1_Y, MID_Z - 9, B - 4, FLOOR1_Y + 1, MID_Z + 9, SURF.cliffLight, 'ashlar');
  g.box(B - 6, FLOOR1_Y + 19, MID_Z - 8, B - 3, FLOOR1_Y + 22, MID_Z + 8, SURF.timberDark, 'timber');
  for (let gz = MID_Z - 4; gz <= MID_Z + 4; gz += 2) {
    g.box(B - 1, FLOOR1_Y + 2, gz, B + 4, FLOOR1_Y + 3, gz, SURF.ironDark, 'metal');
  }

  // 7. Deep-Framed Stormproof Pass-Through Real Glass Windows Across All 4 Facades (20 panes >= 18)
  // Front (leeward): 4 main storm windows + 2 upper transom clerestory windows (6)
  for (const wx of [A + 18, MID_X - 28, MID_X + 28, B - 18]) {
    buildStormWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wx of [A + 18, B - 18]) {
    buildStormWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: MID_Y + 6, halfW: 6, height: 14, paneRecords });
  }

  // Rear (windward): 4 deep-framed storm windows + 2 upper clerestory storm windows (6)
  for (const wx of [A + 18, MID_X - 28, MID_X + 28, B - 18]) {
    buildStormWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 18, halfW: 5, height: 16, paneRecords });
  }
  for (const wx of [MID_X - 28, MID_X + 28]) {
    buildStormWindow(g, { face: 'rear', plane: C, centerU: wx, y0: MID_Y + 6, halfW: 5, height: 12, paneRecords });
  }

  // Left: 2 lower storm windows + 2 upper clerestory windows (4)
  for (const wz of [C + 18, D_WALL - 18]) {
    buildStormWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
    buildStormWindow(g, { face: 'left', plane: A, centerU: wz, y0: MID_Y + 6, halfW: 6, height: 14, paneRecords });
  }

  // Right (flanking chimney): 2 lower storm windows + 2 upper clerestory windows (4)
  for (const wz of [C + 16, D_WALL - 16]) {
    buildStormWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 16, halfW: 5, height: 18, paneRecords });
    buildStormWindow(g, { face: 'right', plane: B, centerU: wz, y0: MID_Y + 6, halfW: 5, height: 14, paneRecords });
  }

  // 8. Hanging Heavy Stormproof Canvas Curtains & Expedition Team Flags (14 clothParts >= 12, pin: 'top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 5 Leeward front veranda heavy storm-canvas windbreak curtains
    [A + 19, PLATE - 18, porchZ1 + 1, 16, 26, 0x8f7e5e],
    [MID_X - 30, PLATE - 18, porchZ1 + 1, 14, 24, 0x4c5d4b],
    [MID_X + 30, PLATE - 18, porchZ1 + 1, 14, 24, 0x4c5d4b],
    [B - 19, PLATE - 18, porchZ1 + 1, 16, 26, 0x8f7e5e],
    [MID_X, PLATE - 14, porchZ1 + 1, 14, 14, 0x9c4534],
    // 2 Expedition team flags on front roof-edge poles
    [A + 2, PLATE + 15, porchZ1 + 2, 10, 16, 0xa84834],
    [B - 2, PLATE + 15, porchZ1 + 2, 10, 16, 0xa84834],
    // 3 Rear windward storm-screen canvas flaps tucked under eaves
    [A + 18, PLATE - 10, C - 5, 14, 14, 0x5c4d3a],
    [MID_X, PLATE - 10, C - 5, 16, 14, 0x4c5d4b],
    [B - 18, PLATE - 10, C - 5, 14, 14, 0x5c4d3a],
    // 2 Left-wall weather canvas curtains
    [A - 5, PLATE - 12, C + 18, 14, 16, 0x8f7e5e],
    [A - 5, PLATE - 12, D_WALL - 18, 14, 16, 0x4c5d4b],
    // 2 Right-wall weather canvas curtains flanking chimney
    [B + 5, PLATE - 12, C + 16, 13, 16, 0x8f7e5e],
    [B + 5, PLATE - 12, D_WALL - 16, 13, 16, 0x4c5d4b],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 9. Caged Copper Cliff Storm Lanterns (Exterior Veranda, Flanks & Walkable Interior)
  buildCopperStormLantern(g, MID_X - 16, PLATE - 22, porchZ1 - 6, 4);
  buildCopperStormLantern(g, MID_X + 16, PLATE - 22, porchZ1 - 6, 4);
  buildCopperStormLantern(g, A - 6, FLOOR1_Y + 20, MID_Z, 3);
  buildCopperStormLantern(g, MID_X, PLATE - 14, C - 6, 3);

  // 10. Walkable 1-Story Shelter Interior (Folding Timber Bunks, Ration Table & Expedition Supply Crates)
  // Exposed timber roof tie-beams across the shelter interior
  for (const bx of [A + 32, MID_X, B - 32]) {
    g.box(bx - 1, PLATE - 3, C + 5, bx + 1, PLATE - 1, D_WALL - 5, SURF.timberDark, 'timber');
  }

  // Two folding timber expedition bunks along North-West wall
  for (const bx of [A + 10, A + 42]) {
    g.box(bx, FLOOR1_Y + 1, C + 8, bx + 26, FLOOR1_Y + 8, C + 24, SURF.timberDark, 'timber');
    g.box(bx + 1, FLOOR1_Y + 9, C + 9, bx + 25, FLOOR1_Y + 11, C + 23, SURF.blanketWool, 'fur');
    g.box(bx + 1, FLOOR1_Y + 10, C + 9, bx + 16, FLOOR1_Y + 12, C + 23, SURF.blanketRed, 'fabric');
  }

  // Braced expedition ration/map table & timber benches in shelter center
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z - 6, MID_X + 14, FLOOR1_Y + 9, MID_Z + 8, SURF.timberMid, 'timber');
  g.box(MID_X - 16, FLOOR1_Y + 10, MID_Z - 8, MID_X + 16, FLOOR1_Y + 11, MID_Z + 10, SURF.timberWarm, 'timber');
  g.box(MID_X - 12, FLOOR1_Y + 1, MID_Z - 14, MID_X + 12, FLOOR1_Y + 6, MID_Z - 10, SURF.timberDark, 'timber');
  g.box(MID_X - 12, FLOOR1_Y + 1, MID_Z + 12, MID_X + 12, FLOOR1_Y + 6, MID_Z + 16, SURF.timberDark, 'timber');

  // Stacked expedition wooden supply crates & brass-bound gear trunks along West & North-East corners
  g.box(A + 8, FLOOR1_Y + 1, D_WALL - 34, A + 24, FLOOR1_Y + 12, D_WALL - 14, SURF.crateSand, 'timber');
  g.box(A + 10, FLOOR1_Y + 13, D_WALL - 30, A + 22, FLOOR1_Y + 21, D_WALL - 18, SURF.timberWarm, 'timber');
  g.box(B - 34, FLOOR1_Y + 1, C + 8, B - 14, FLOOR1_Y + 11, C + 20, SURF.timberDark, 'timber');
  g.box(B - 33, FLOOR1_Y + 6, C + 19, B - 15, FLOOR1_Y + 7, C + 21, SURF.copperLamp, 'metal');

  // Interior warm copper hanging lanterns
  buildCopperStormLantern(g, MID_X - 20, PLATE - 14, MID_Z, 5);
  buildCopperStormLantern(g, MID_X + 20, PLATE - 14, MID_Z, 5);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.54,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'cliff_anchored_leeward_stone_plinth_and_windbreak_buttresses',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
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
  }
  return handle;
}
export const buildVisual = build;
