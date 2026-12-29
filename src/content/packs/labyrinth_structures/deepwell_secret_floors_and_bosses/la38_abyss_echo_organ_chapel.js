// Abyssal Echo Pipe-Organ Chapel (c9_dws_enc_abyss_echo_organ_chapel)
// 2-story Gothic dark-ashlar chapel: grand pointed-arch rose-window portal flanked by twin
// bell-tower spires, dense stepped flying buttresses & tall lancet windows, towering 2-story
// bronze/gilded pipe-organ array at the rear apse, walkable 2F choir gallery mezzanine &
// bellows console, 16 deep-purple gold-trimmed acoustic tapestries/banners, 29 real glass
// windows, bronze chandeliers & organ music-stand lamps.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_abyss_echo_organ_chapel';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 180;
const DIM_Y = 236;
const DIM_Z = 216;

const A = 28;
const B = 152;
const C = 24;
const D_WALL = 188;
const MID_X = Math.floor((A + B) * 0.5); // 90
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 106

const FLOOR1_Y = GRADE; // 14 (0.0m)
const FLOOR2_Y = 72; // +3.625m 2F choir gallery mezzanine
const PLATE = 124; // +6.875m nave roof cornice plate
const RIDGE = 176; // +10.125m steep Gothic pitched roof ridge
const TOWER_TOP = 180; // +10.375m twin bell-tower belfry eaves
const SPIRE_TOP = 224; // +13.125m twin gothic spire tips

const PALETTE = Object.freeze({
  basaltDark: 0x2b2d34,
  basaltMid: 0x42454f,
  basaltLight: 0x626672,
  stoneTrim: 0x8a8d96,
  stoneJoint: 0x23252b,
  slateDark: 0x2a313c,
  slateMid: 0x3c4654,
  oakDark: 0x3b291f,
  oakMid: 0x573d2d,
  oakWarm: 0x73523b,
  purpleRoyal: 0x522857,
  crimsonAisle: 0x73272c,
  bronzeDark: 0x614b2b,
  bronzeMid: 0x94733d,
  goldPipe: 0xd1ab54,
  copperSpire: 0x456e65,
  lanternGlow: 0xffd782,
});

// Per-voxel 0.0625m surface craft shaders (semantic materials aligned to semantic_material_table.json)
const SURF = Object.freeze({
  basaltDark: paint('ashlar', PALETTE.basaltDark), // semantic: stone
  basaltMid: paint('ashlar', PALETTE.basaltMid), // semantic: stone
  basaltLight: paint('ashlar', PALETTE.basaltLight), // semantic: ashlar
  stoneTrim: paint('ashlar', PALETTE.stoneTrim), // semantic: ashlar
  stoneJoint: paint('ashlar', PALETTE.stoneJoint), // semantic: stone
  slateDark: paint('tile', PALETTE.slateDark), // semantic: tile
  slateMid: paint('tile', PALETTE.slateMid), // semantic: tile
  oakDark: paint('timber', PALETTE.oakDark), // semantic: timber
  oakMid: paint('timber', PALETTE.oakMid), // semantic: timber
  oakWarm: paint('timber', PALETTE.oakWarm), // semantic: timber
  purpleRoyal: paint('silk', PALETTE.purpleRoyal), // semantic: fabric
  crimsonAisle: paint('silk', PALETTE.crimsonAisle), // semantic: fabric
  bronzeDark: paint('metal', PALETTE.bronzeDark), // semantic: brass
  bronzeMid: paint('metal', PALETTE.bronzeMid), // semantic: brass
  goldPipe: paint('metal', PALETTE.goldPipe), // semantic: brass
  copperSpire: paint('metal', PALETTE.copperSpire), // semantic: brass
  lanternGlow: PALETTE.lanternGlow, // semantic: emissive_rune
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'abyss_echo_organ_chapel',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
    +((PLATE - FLOOR2_Y) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(26 * VS).toFixed(3),
    heightMeters: +(44 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'abyss_organ_nave',
      name: 'Abyssal Echo Chapel Nave and Organ Sanctuary',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'choir_gallery_mezzanine',
      name: 'Choir Gallery Mezzanine and Organ Bellows Loft',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 24 - MID_Z) * VS).toFixed(3),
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

function buildBronzeChandelier(g, x, y, z, chainLen = 14) {
  g.box(x, y + 3, z, x, y + 3 + chainLen, z, SURF.bronzeDark, 'metal');
  g.box(x - 6, y, z - 6, x + 6, y + 2, z + 6, SURF.bronzeMid, 'metal');
  g.clearBox(x - 4, y, z - 4, x + 4, y + 2, z + 4);
  for (const [dx, dz] of [
    [-5, 0],
    [5, 0],
    [0, -5],
    [0, 5],
  ]) {
    g.box(x + dx - 1, y + 3, z + dz - 1, x + dx + 1, y + 5, z + dz + 1, SURF.lanternGlow, 'emissive_lamp');
  }
}

function buildCandelabraLamp(g, x, baseY, z, shaftH = 16) {
  g.box(x - 2, baseY, z - 2, x + 2, baseY + 2, z + 2, SURF.bronzeDark, 'metal');
  g.box(x, baseY + 3, z, x, baseY + shaftH, z, SURF.bronzeMid, 'metal');
  g.box(x - 2, baseY + shaftH + 1, z - 2, x + 2, baseY + shaftH + 2, z + 2, SURF.goldPipe, 'metal');
  g.box(x - 1, baseY + shaftH + 3, z - 1, x + 1, baseY + shaftH + 6, z + 1, SURF.lanternGlow, 'emissive_lamp');
}

function buildGothicLancetWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcfdce8 }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), SURF.stoneTrim, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 2, centerU + halfW + 2, y1 + 3, plane + outDir * (proj + 1), SURF.stoneTrim, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, SURF.basaltLight, 'stone');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, SURF.basaltLight, 'stone');
    // Gothic bronze tracery mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), SURF.bronzeDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), SURF.bronzeDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, SURF.stoneTrim, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 2, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 2, SURF.stoneTrim, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, SURF.basaltLight, 'stone');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, SURF.basaltLight, 'stone');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, SURF.bronzeDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, SURF.bronzeDark, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_organ_chapel_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'organ_chapel',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'organ_chapel_station',
      kind: 'station',
      domain: 'deepwell_chapel',
      socket: 'south_organ_chapel_entrance',
      at: Object.freeze([0, 0, 4.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.57,13.57,11.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"echo_organ_nave","floorId":0,"floorY":0,"ceiling":4.5,"kind":"chapel_nave","x":0,"z":0,"hx":3.1,"hz":3.8}],"connectors":[],"targets":[{"id":"target_organ_nave","kind":"chapel","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"echo_organ_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"echo_organ_nave","floorId":0,"floorY":0,"ceiling":4.5,"kind":"chapel_nave","x":-1.4265,"z":0,"hx":1.6735,"hz":3.8},{"roomId":"echo_organ_nave_alcove","floorId":0,"floorY":0,"ceiling":4.5,"kind":"alcove","x":1.7985,"z":0,"hx":1.3015,"hz":3.8}],"connectors":[{"id":"door_alt_echo_organ_nave_alcove","kind":"doorway","from":"echo_organ_nave","to":"echo_organ_nave_alcove","points":[[-0.4224,0,0],[1.0176,0,0]]}],"targets":[{"id":"target_organ_nave","kind":"chapel","at":[-1.4265,0,0]},{"id":"echo_organ_nave_alcove_target","kind":"room","at":[1.7985,0,0]}],"parts":[{"id":"finish_trim","roomId":"echo_organ_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // 1. Abyssal Basalt Chapel Plinth & Ceremonial Front Approach Steps (100% grounded to gy = 0)
  g.box(A - 10, 0, C - 8, B + 10, 6, D_WALL + 8, PALETTE.basaltDark, 'stone');
  g.box(A - 7, 7, C - 6, B + 7, GRADE - 2, D_WALL + 6, PALETTE.basaltMid, 'stone');
  g.box(A - 5, GRADE - 1, C - 4, B + 5, GRADE, D_WALL + 4, SURF.stoneTrim, 'ashlar');

  // Front ceremonial stepped stone approach (grounded to gy = 0)
  for (let s = 0; s < 4; s++) {
    const sy = GRADE - 1 - s * 2;
    const hw = 22 + s * 2;
    const z0 = D_WALL + 5 + s * 3;
    g.box(MID_X - hw, 0, z0, MID_X + hw, sy, z0 + 2, s % 2 === 0 ? SURF.stoneTrim : SURF.basaltLight, 'ashlar');
  }

  // 2. Main 2-Story Dark Ashlar Gothic Chapel Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, SURF.basaltMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, SURF.basaltMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, SURF.basaltMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, SURF.basaltMid, 'ashlar');

  // Interior polished basalt nave floor with crimson sacred aisle carpet
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.basaltDark, 'stone');
  g.box(MID_X - 10, FLOOR1_Y, C + 20, MID_X + 10, FLOOR1_Y, D_WALL - 4, SURF.crimsonAisle, 'fabric');

  // Bold horizontal stone string-courses & cornice bands on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 8, SURF.stoneTrim, 3],
    [FLOOR2_Y - 2, SURF.stoneTrim, 4],
    [PLATE - 4, SURF.stoneTrim, 5],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, 'ashlar');
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, 'ashlar');
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
  }

  // 3. Dense Stepped Flying Buttresses Along Left, Right & Rear Apse (grounded to gy = 0)
  const sidePierZs = [C + 4, 58, 92, 126, 158, D_WALL - 4];
  const sideBayZs = [42, 75, 109, 142];

  for (const pz of sidePierZs) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 3, stone: SURF.basaltDark, trim: SURF.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 3, stone: SURF.basaltDark, trim: SURF.stoneTrim });
    // Outer freestanding Gothic flying-buttress piers + stepped flying arch flyers (gy = 0)
    g.box(A - 14, 0, pz - 3, A - 8, FLOOR2_Y + 12, pz + 3, SURF.basaltDark, 'stone');
    g.box(A - 13, FLOOR2_Y + 13, pz - 2, A - 9, PLATE - 6, pz + 2, SURF.basaltLight, 'stone');
    g.box(A - 12, PLATE - 5, pz - 1, A - 10, PLATE + 4, pz + 1, SURF.stoneTrim, 'ashlar');
    // Flying arch strut bridging outer pier to upper nave wall
    for (let dx = 0; dx <= 8; dx++) {
      const fy = FLOOR2_Y + 16 + Math.round(dx * 1.4);
      g.box(A - 9 + dx, fy, pz - 1, A - 8 + dx, fy + 3, pz + 1, SURF.stoneTrim, 'ashlar');
    }

    g.box(B + 8, 0, pz - 3, B + 14, FLOOR2_Y + 12, pz + 3, SURF.basaltDark, 'stone');
    g.box(B + 9, FLOOR2_Y + 13, pz - 2, B + 13, PLATE - 6, pz + 2, SURF.basaltLight, 'stone');
    g.box(B + 10, PLATE - 5, pz - 1, B + 12, PLATE + 4, pz + 1, SURF.stoneTrim, 'ashlar');
    for (let dx = 0; dx <= 8; dx++) {
      const fy = FLOOR2_Y + 16 + Math.round(dx * 1.4);
      g.box(B + 8 - dx, fy, pz - 1, B + 9 - dx, fy + 3, pz + 1, SURF.stoneTrim, 'ashlar');
    }
  }

  // Rear apse stepped buttresses & organ-loft projections (gy = 0)
  for (const px of [A + 4, A + 34, MID_X - 18, MID_X + 18, B - 34, B - 4]) {
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 3, stone: SURF.basaltDark, trim: SURF.stoneTrim });
    g.box(px - 2, 0, C - 8, px + 2, FLOOR2_Y + 10, C - 2, SURF.basaltDark, 'stone');
    g.box(px - 1, FLOOR2_Y + 11, C - 6, px + 1, PLATE - 2, C - 1, SURF.stoneTrim, 'ashlar');
  }

  // 4. Twin Front Gothic Bell Towers & Pointed Spires Flanking Rose-Window Portal (gy = 0 .. SPIRE_TOP)
  const tw = 26;
  for (const [tx0, tx1] of [
    [A - 2, A + tw],
    [B - tw, B + 2],
  ]) {
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    // Tower base & shaft grounded to gy = 0, soaring to TOWER_TOP
    g.box(tx0, 0, D_WALL - 24, tx1, GRADE, D_WALL + 4, SURF.basaltDark, 'stone');
    g.box(tx0, PLATE, D_WALL - 24, tx1, TOWER_TOP, D_WALL - 20, SURF.basaltMid, 'ashlar');
    g.box(tx0, PLATE, D_WALL, tx1, TOWER_TOP, D_WALL + 4, SURF.basaltMid, 'ashlar');
    g.box(tx0, PLATE, D_WALL - 24, tx0 + 4, TOWER_TOP, D_WALL + 4, SURF.basaltMid, 'ashlar');
    g.box(tx1 - 4, PLATE, D_WALL - 24, tx1, TOWER_TOP, D_WALL + 4, SURF.basaltMid, 'ashlar');
    // Tower cornice & corner Gothic pinnacles
    g.box(tx0 - 2, TOWER_TOP - 3, D_WALL - 26, tx1 + 2, TOWER_TOP, D_WALL + 6, SURF.stoneTrim, 'ashlar');
    for (const [px, pz] of [
      [tx0, D_WALL - 24],
      [tx1, D_WALL - 24],
      [tx0, D_WALL + 4],
      [tx1, D_WALL + 4],
    ]) {
      g.box(px - 2, TOWER_TOP + 1, pz - 2, px + 2, TOWER_TOP + 10, pz + 2, SURF.stoneTrim, 'ashlar');
    }
    // Steep pointed copper-slate Gothic bell spire (TOWER_TOP .. SPIRE_TOP)
    const spireSteps = SPIRE_TOP - TOWER_TOP; // 44
    const tcz = D_WALL - 10;
    for (let dy = 0; dy <= spireSteps; dy++) {
      const y = TOWER_TOP + dy;
      const half = Math.max(1, Math.round(14 * (1 - dy / spireSteps)));
      const mat = dy % 3 === 0 ? SURF.copperSpire : SURF.slateDark;
      g.box(tcx - half, y, tcz - half, tcx + half, y, tcz + half, mat, dy % 3 === 0 ? 'metal' : 'tile');
    }
    g.box(tcx, SPIRE_TOP + 1, tcz, tcx, SPIRE_TOP + 6, tcz, SURF.goldPipe, 'metal');

    // Front & outer belfry lancet windows on each twin tower (2 per tower = 4)
    buildGothicLancetWindow(g, { face: 'front', plane: D_WALL + 4, centerU: tcx, y0: PLATE + 14, halfW: 5, height: 26, paneRecords, tint: 0xd4c8e8 });
    buildGothicLancetWindow(g, {
      face: tx0 < MID_X ? 'left' : 'right',
      plane: tx0 < MID_X ? tx0 : tx1,
      centerU: D_WALL - 10,
      y0: PLATE + 14,
      halfW: 5,
      height: 26,
      paneRecords,
      tint: 0xd4c8e8,
    });
  }

  // Front monumental pointed-arch open walkable portal + flanking piers
  for (const px of [A + 4, MID_X - 20, MID_X + 20, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 3, stone: SURF.basaltDark, trim: SURF.stoneTrim });
  }
  for (let dx = -13; dx <= 13; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 169 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 7, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: SURF.stoneTrim,
    joint: SURF.stoneJoint,
    key: SURF.goldPipe,
  });

  // Grand Front Gothic Rose Window above the portal (y = FLOOR2_Y + 10 .. FLOOR2_Y + 38)
  const roseY = FLOOR2_Y + 24;
  const roseR = 12;
  for (let dx = -roseR; dx <= roseR; dx++) {
    for (let dy = -roseR; dy <= roseR; dy++) {
      if (dx * dx + dy * dy <= roseR * roseR) {
        g.clearBox(MID_X + dx, roseY + dy, D_WALL - 6, MID_X + dx, roseY + dy, D_WALL + 3);
      }
    }
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: roseY,
    radius: roseR,
    thickness: 3,
    depth: 3,
    stone: SURF.stoneTrim,
    joint: SURF.stoneJoint,
    key: SURF.goldPipe,
  });
  // Radial bronze rose-window tracery spokes
  g.box(MID_X, roseY - roseR, D_WALL, MID_X, roseY + roseR, D_WALL + 2, SURF.bronzeMid, 'metal');
  g.box(MID_X - roseR, roseY, D_WALL, MID_X + roseR, roseY, D_WALL + 2, SURF.bronzeMid, 'metal');
  g.box(MID_X - 3, roseY - 3, D_WALL, MID_X + 3, roseY + 3, D_WALL + 2, SURF.goldPipe, 'metal');
  paneRecords.push({
    x: MID_X,
    y: roseY,
    z: D_WALL + 1.1,
    w: +((roseR * 2 - 2) * VS).toFixed(4),
    h: +((roseR * 2 - 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc9b4e3,
  });

  // 5. Steep Gothic Pitched Slate-Tile Nave Roof (PLATE .. RIDGE)
  const halfSpan = Math.floor((B - A) * 0.5) + 4; // 66
  const roofSteps = RIDGE - PLATE; // 52
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / roofSteps) * halfSpan);
    const xL = A - 4 + inset;
    const xR = B + 4 - inset;
    if (xL > xR) break;

    const tileMat = dy % 2 === 0 ? SURF.slateDark : PALETTE.slateMid;
    g.box(xL, y, C - 4, Math.min(xL + 4, xR), y, D_WALL + 4, tileMat, 'tile');
    g.box(Math.max(xR - 4, xL), y, C - 4, xR, y, D_WALL + 4, tileMat, 'tile');

    // Front & Rear solid Gothic gable walls
    if (xL + 4 <= xR - 4) {
      g.box(xL + 4, y, C, xR - 4, y, C + 4, SURF.basaltMid, 'ashlar');
      g.box(xL + 4, y, D_WALL - 4, xR - 4, y, D_WALL, SURF.basaltMid, 'ashlar');
      if (dy % 12 === 0) {
        g.box(xL + 3, y, C - 2, xR - 3, y + 1, C, SURF.stoneTrim, 'ashlar');
        g.box(xL + 3, y, D_WALL, xR - 3, y + 1, D_WALL + 2, SURF.stoneTrim, 'ashlar');
      }
    }
  }
  // Ornate gilded-bronze Gothic roof ridge crest
  g.box(MID_X - 2, RIDGE, C - 4, MID_X + 2, RIDGE + 3, D_WALL + 4, SURF.bronzeDark, 'metal');
  for (const fz of [C + 6, 75, 109, 142, D_WALL - 6]) {
    g.box(MID_X, RIDGE + 4, fz, MID_X, RIDGE + 10, fz, SURF.goldPipe, 'metal');
  }

  // 6. Gothic Lancet Pass-Through Real Glass Windows Across All 4 Facades (29 total >= 22)
  // Left & Right 1F + 2F tall narrow lancet windows (4 bays * 2 stories * 2 sides = 16)
  for (const cz of sideBayZs) {
    buildGothicLancetWindow(g, { face: 'left', plane: A, centerU: cz, y0: FLOOR1_Y + 16, halfW: 5, height: 34, paneRecords, tint: 0xcfdce8 });
    buildGothicLancetWindow(g, { face: 'left', plane: A, centerU: cz, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
    buildGothicLancetWindow(g, { face: 'right', plane: B, centerU: cz, y0: FLOOR1_Y + 16, halfW: 5, height: 34, paneRecords, tint: 0xcfdce8 });
    buildGothicLancetWindow(g, { face: 'right', plane: B, centerU: cz, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
  }
  // Rear apse 1F & 2F lancet windows (3 * 2 = 6)
  for (const rx of [A + 18, MID_X, B - 18]) {
    buildGothicLancetWindow(g, { face: 'rear', plane: C, centerU: rx, y0: FLOOR1_Y + 16, halfW: 5, height: 32, paneRecords, tint: 0xc9b4e3 });
    buildGothicLancetWindow(g, { face: 'rear', plane: C, centerU: rx, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xcfdce8 });
  }
  // Front lower tower-base flanking lancet windows (2) -> total = 4 tower + 1 rose + 16 side + 6 rear + 2 front = 29!
  for (const fx of [A + 12, B - 12]) {
    buildGothicLancetWindow(g, { face: 'front', plane: D_WALL, centerU: fx, y0: FLOOR1_Y + 18, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
  }

  // 7. Hanging Deep-Purple & Gold Acoustic Tapestries & Sacred Choir Banners (16 clothParts >= 14, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 4 Front twin-tower & portal sacred choir banners
    [A + 12, PLATE - 18, D_WALL + 5, 10, 38, 0x522857],
    [MID_X - 20, PLATE - 18, D_WALL + 5, 9, 36, 0xd1ab54],
    [MID_X + 20, PLATE - 18, D_WALL + 5, 9, 36, 0xd1ab54],
    [B - 12, PLATE - 18, D_WALL + 5, 10, 38, 0x522857],
    // 4 Exterior side eave banners
    [A - 6, PLATE - 16, 58, 9, 30, 0x522857],
    [A - 6, PLATE - 16, 126, 9, 30, 0xd1ab54],
    [B + 6, PLATE - 16, 58, 9, 30, 0x522857],
    [B + 6, PLATE - 16, 126, 9, 30, 0xd1ab54],
    // 2 Rear apse banners
    [A + 34, PLATE - 16, C - 6, 9, 32, 0x522857],
    [B - 34, PLATE - 16, C - 6, 9, 32, 0x522857],
    // 6 Tall interior acoustic dampening tapestries flanking the nave & giant pipe organ
    [A + 10, PLATE - 18, 58, 11, 42, 0x522857],
    [A + 10, PLATE - 18, 109, 11, 42, 0xd1ab54],
    [A + 10, PLATE - 18, 150, 11, 42, 0x522857],
    [B - 10, PLATE - 18, 58, 11, 42, 0x522857],
    [B - 10, PLATE - 18, 109, 11, 42, 0xd1ab54],
    [B - 10, PLATE - 18, 150, 11, 42, 0x522857],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 8. True 2-Story Walkable Interior: Giant Rear Pipe Organ, 1F Nave Pews, Staircase & 2F Choir Mezzanine
  // Giant 2-story bronze/gilded cathedral pipe-organ array at the rear apse (C + 6 .. C + 20)
  g.box(MID_X - 38, FLOOR1_Y + 1, C + 6, MID_X + 38, FLOOR1_Y + 26, C + 18, PALETTE.oakDark, 'timber');
  g.box(MID_X - 36, FLOOR1_Y + 27, C + 7, MID_X + 36, FLOOR1_Y + 30, C + 19, SURF.bronzeMid, 'metal');
  // 15 towering symmetrical bronze & gilded-gold organ pipes soaring past 2F into the vault!
  for (let i = -7; i <= 7; i++) {
    const px = MID_X + i * 5;
    const pipeH = 88 - Math.abs(i) * 6;
    const pipeMat = i % 2 === 0 ? SURF.goldPipe : SURF.bronzeMid;
    g.box(px - 1, FLOOR1_Y + 31, C + 9, px + 1, FLOOR1_Y + 31 + pipeH, C + 13, pipeMat, 'metal');
  }
  // Organ keyboard console manuals & bench directly in front of the pipe array
  g.box(MID_X - 14, FLOOR1_Y + 1, C + 20, MID_X + 14, FLOOR1_Y + 12, C + 28, SURF.oakDark, 'timber');
  g.box(MID_X - 12, FLOOR1_Y + 13, C + 21, MID_X + 12, FLOOR1_Y + 15, C + 27, SURF.stoneTrim, 'ashlar');
  g.box(MID_X - 10, FLOOR1_Y + 1, C + 32, MID_X + 10, FLOOR1_Y + 7, C + 36, SURF.oakMid, 'timber');
  // Organ music-stand candelabra lamps flanking the keyboard console
  buildCandelabraLamp(g, MID_X - 18, FLOOR1_Y + 1, C + 24, 16);
  buildCandelabraLamp(g, MID_X + 18, FLOOR1_Y + 1, C + 24, 16);

  // Story 1: Dark-oak chapel pews lining both sides of the crimson central aisle
  for (const pz of [70, 92, 114, 136]) {
    g.box(A + 14, FLOOR1_Y + 1, pz, MID_X - 14, FLOOR1_Y + 8, pz + 6, PALETTE.oakDark, 'timber');
    g.box(A + 14, FLOOR1_Y + 9, pz, MID_X - 14, FLOOR1_Y + 13, pz + 2, SURF.oakMid, 'timber');
    g.box(MID_X + 14, FLOOR1_Y + 1, pz, B - 14, FLOOR1_Y + 8, pz + 6, PALETTE.oakDark, 'timber');
    g.box(MID_X + 14, FLOOR1_Y + 9, pz, B - 14, FLOOR1_Y + 13, pz + 2, SURF.oakMid, 'timber');
  }

  // Story 2: U-Shaped Walkable Choir Gallery Mezzanine & Organ Bellows Consoles (y = FLOOR2_Y)
  // Left & Right side choir galleries + Front rose-window loft bridge
  g.box(A + 5, FLOOR2_Y - 2, C + 32, A + 28, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark, 'timber');
  g.box(B - 28, FLOOR2_Y - 2, C + 32, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark, 'timber');
  g.box(A + 5, FLOOR2_Y - 2, D_WALL - 30, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark, 'timber');
  // Carved stone & oak choir gallery railings overlooking the central nave
  g.box(A + 27, FLOOR2_Y + 1, C + 32, A + 28, FLOOR2_Y + 11, D_WALL - 30, SURF.stoneTrim, 'ashlar');
  g.box(B - 28, FLOOR2_Y + 1, C + 32, B - 27, FLOOR2_Y + 11, D_WALL - 30, SURF.stoneTrim, 'ashlar');
  g.box(A + 28, FLOOR2_Y + 1, D_WALL - 30, B - 28, FLOOR2_Y + 11, D_WALL - 29, SURF.stoneTrim, 'ashlar');
  // Twin wooden organ bellows & wind-chest control consoles on the 2F side choir galleries
  g.box(A + 8, FLOOR2_Y + 1, C + 38, A + 22, FLOOR2_Y + 14, C + 58, SURF.oakMid, 'timber');
  g.box(A + 10, FLOOR2_Y + 15, C + 42, A + 20, FLOOR2_Y + 18, C + 54, SURF.bronzeMid, 'metal');
  g.box(B - 22, FLOOR2_Y + 1, C + 38, B - 8, FLOOR2_Y + 14, C + 58, SURF.oakMid, 'timber');
  g.box(B - 20, FLOOR2_Y + 15, C + 42, B - 10, FLOOR2_Y + 18, C + 54, SURF.bronzeMid, 'metal');

  // Open walkable stone staircase ascending along South-West wall from 1F to 2F choir gallery
  for (let step = 0; step < 29; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 112 + step * 2;
    if (sz <= D_WALL - 14 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, SURF.basaltLight, 'ashlar');
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 2, 136, A + 19, FLOOR2_Y + 2, D_WALL - 12);

  // 9. Suspended Bronze Chandeliers & Exterior Portal Candelabra Lamps
  buildBronzeChandelier(g, MID_X, PLATE - 18, 66, 16);
  buildBronzeChandelier(g, MID_X, PLATE - 18, 108, 16);
  buildBronzeChandelier(g, MID_X, PLATE - 18, 148, 16);
  buildCandelabraLamp(g, MID_X - 18, FLOOR1_Y + 1, D_WALL + 4, 20);
  buildCandelabraLamp(g, MID_X + 18, FLOOR1_Y + 1, D_WALL + 4, 20);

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
        amplitude: 0.048,
        phase: idx * 0.47,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'abyssal_basalt_gothic_chapel_plinth_and_flying_buttress_footings',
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
