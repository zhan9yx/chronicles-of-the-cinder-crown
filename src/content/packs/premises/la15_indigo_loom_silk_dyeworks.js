import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_prem_indigo_loom_silk_dyeworks';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 44;
const PLAN_B = 184;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 114;

const BASIN_X0 = 20;
const BASIN_X1 = 34;
const BASIN_Z0 = 58;
const BASIN_Z1 = 114;
const BASIN_FLOOR_Y = GRADE - 4; // 10 (-0.25m)
const BASIN_SURFACE_Y = GRADE + 6; // 20 (+0.375m)
const BASIN_RIM_Y = GRADE + 9; // 23 (+0.5625m)

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR_2 - FLOOR_1) * VS,
    (PLATE - FLOOR_2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 20 * VS,
    heightMeters: 32 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silk_brocade_showroom_counter',
      name: '一层绸缎匹料展售厅与裁布柜台',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'jacquard_loom_weaving_workshop',
      name: '二层大型木制提花织布机工坊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  placement: 'left_courtyard',
  voxels: Object.freeze({
    x0: BASIN_X0,
    x1: BASIN_X1,
    z0: BASIN_Z0,
    z1: BASIN_Z1,
    floorY: BASIN_FLOOR_Y,
    surfaceY: BASIN_SURFACE_Y,
    rimY: BASIN_RIM_Y,
  }),
  surfaceHeightMeters: (BASIN_SURFACE_Y - GRADE) * VS,
  floorHeightMeters: (BASIN_FLOOR_Y - GRADE) * VS,
  rimHeightMeters: (BASIN_RIM_Y - GRADE) * VS,
  widthMeters: (BASIN_X1 - BASIN_X0 + 1) * VS,
  lengthMeters: (BASIN_Z1 - BASIN_Z0 + 1) * VS,
  depthMeters: (BASIN_SURFACE_Y - BASIN_FLOOR_Y) * VS,
  tint: 0x223d66,
  vats: Object.freeze([
    Object.freeze({ id: 'north_indigo_vat', z0: BASIN_Z0, z1: 83, tint: 0x1e3a6e }),
    Object.freeze({ id: 'south_crimson_vat', z0: 89, z1: BASIN_Z1, tint: 0x7c2432 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'indigo_loom_silk_dyeworks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  dryShell: true,
  waterBasin: waterBasinMeta,
});

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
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
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle) return;
  if (handle.bounds) {
    handle.bounds.min.y -= gradeMeters;
    handle.bounds.max.y -= gradeMeters;
  }
  if (Array.isArray(handle.buffers)) {
    for (const buf of handle.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
    }
  }
  if (handle.object3D) {
    handle.object3D.traverse?.((obj) => {
      const posAttr = obj?.geometry?.attributes?.position;
      if (!posAttr) return;
      const arr = posAttr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= gradeMeters;
      }
      posAttr.needsUpdate = true;
      obj.geometry.computeBoundingBox?.();
      obj.geometry.computeBoundingSphere?.();
    });
  }
}

function addShopLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'metal');
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.brass, 'metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'metal');
}

function carveSilkWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim, 'ashlar');
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark, 'ashlar');
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark, 'ashlar');

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timberDark, 'timber');
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timberDark, 'timber');
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.trim, 'ashlar');

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark, 'timber');
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.55), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.55), barZ, mat.timberDark, 'timber');

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xadc8d8,
      opacity: 0.4,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim, 'ashlar');
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.trimDark, 'ashlar');
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.trimDark, 'ashlar');

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timberDark, 'timber');
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timberDark, 'timber');
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.trim, 'ashlar');

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark, 'timber');
    g.box(barX, y0 + Math.floor(height * 0.55), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.55), centerAlong + halfW - 1, mat.timberDark, 'timber');

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xadc8d8,
      opacity: 0.4,
    });
  }
}

function addIndigoDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 7;
  const h = 15;
  const depth = 12;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster, 'plaster');
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.trim, 'ashlar');
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark, 'timber');
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofIndigo, 'tile');
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark, 'timber');
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0xadc8d8,
    opacity: 0.4,
  });
}

function addTerracottaJar(g, cx, cz, baseY, mat) {
  g.box(cx - 3, baseY + 1, cz - 3, cx + 3, baseY + 9, cz + 3, mat.terracotta, 'ceramic');
  g.box(cx - 2, baseY + 10, cz - 2, cx + 2, baseY + 11, cz + 2, mat.terracottaDark, 'ceramic');
  g.clearBox(cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 12, cz + 1);
}

function addJacquardLoom(g, x0, z0, floorY, mat, warpColor) {
  const x1 = x0 + 20;
  const z1 = z0 + 18;
  // 4 tall timber loom frame posts & overhead Jacquard harness crown.
  for (const px of [x0, x1]) {
    for (const pz of [z0, z1]) {
      g.box(px, floorY + 1, pz, px + 1, floorY + 26, pz + 1, mat.timberDark, 'timber');
    }
  }
  g.box(x0, floorY + 25, z0, x1 + 1, floorY + 27, z1 + 1, mat.timber, 'timber');
  g.clearBox(x0 + 2, floorY + 25, z0 + 2, x1 - 1, floorY + 27, z1 - 1);
  // Warp cloth beam, heddle frame & taut silk warp threads.
  g.box(x0 + 2, floorY + 10, z0 + 2, x1 - 1, floorY + 11, z1 - 2, warpColor, 'silk');
  g.box(x0 + 2, floorY + 12, z0 + 9, x1 - 1, floorY + 20, z0 + 10, mat.timberLight, 'timber');
  g.box(x0 + 4, floorY + 1, z1 + 3, x1 - 3, floorY + 7, z1 + 6, mat.timber, 'timber');
}

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'north_indigo_vat',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 1190,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5938, y: BASIN_FLOOR_Y * VS, z: -1.75 }),
      max: Object.freeze({ x: -4.6563, y: BASIN_RIM_Y * VS, z: -0.1875 }),
    }),
  }),
  Object.freeze({
    id: 'south_crimson_vat',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 1190,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5938, y: BASIN_FLOOR_Y * VS, z: 0.1875 }),
      max: Object.freeze({ x: -4.6563, y: BASIN_RIM_Y * VS, z: 1.75 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'indigo_dyeworks_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'silk_dyeworks_craft',
      kind: 'station',
      domain: 'crafting',
      socket: 'indigo_dyeworks_station',
      at: Object.freeze([0, 0, 3.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1876,9.875,8.875],"options":["plan_primary","plan_alt"]},{"id":"dyeworks_stair","kind":"stair","at":[-3,0,0],"yaw":0,"sizeM":[1.5,3.5,4.5],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"silk_brocade_showroom_counter","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.125,"hz":3,"floorY":0,"ceiling":3.0625},{"roomId":"jacquard_loom_weaving_workshop","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.125,"hz":3,"floorY":3.25,"ceiling":2.9375}],"connectors":[{"id":"dyeworks_stair","kind":"stair","from":"silk_brocade_showroom_counter","to":"jacquard_loom_weaving_workshop"}],"targets":[{"id":"showroom_focus","kind":"room","at":[0,0,0]},{"id":"loom_workshop_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"silk_brocade_showroom_counter"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"silk_brocade_showroom_counter","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.0625},{"roomId":"jacquard_loom_weaving_workshop","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.125,"hz":3,"floorY":3.25,"ceiling":2.9375}],"connectors":[{"id":"dyeworks_stair","kind":"stair","from":"silk_brocade_showroom_counter","to":"jacquard_loom_weaving_workshop"}],"targets":[{"id":"showroom_focus","kind":"room","at":[0.25,0,0]},{"id":"loom_workshop_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"silk_brocade_showroom_counter"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.25,1.75]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(236, 190, 186, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });

  const mat = {
    plinth: paint('ashlar', 0x525761),
    plinthCap: paint('ashlar', 0x707580),
    stone: paint('ashlar', 0x999388),
    stoneDark: paint('ashlar', 0x7b766c),
    plaster: paint('plaster', 0xdcd4c4),
    trim: 0xc2bab0,
    trimDark: 0x948d83,
    timber: 0x5c3e26,
    timberDark: 0x3d2817,
    timberLight: 0x805a39,
    bamboo: 0xb59a62,
    iron: 0x2c313a,
    copper: 0x43706a,
    brass: 0xd4a438,
    terracotta: 0x9c553b,
    terracottaDark: 0x783d28,
    roofIndigo: 0x294466,
    roofRidge: 0x1a2d45,
    floorStone: 0x7d7972,
    floorWood: 0x6e4e32,
    silkIndigo: 0x224478,
    silkCrimson: 0xa82a2a,
    silkGold: 0xd4a432,
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. CUT-STONE SHOP PLINTH, FRONT STEPS & LEFT COURTYARD HOLLOW DYE BASIN (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinth, 'ashlar');
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinth, 'ashlar');
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap, 'ashlar');

  // Front stone porch landing & entry steps grounded to gy=0.
  g.box(PLAN_MID - 18, 0, PLAN_D + 1, PLAN_MID + 18, GRADE, PLAN_D + 11, mat.plinth, 'ashlar');
  g.box(PLAN_MID - 19, GRADE - 1, PLAN_D + 1, PLAN_MID + 19, GRADE, PLAN_D + 11, mat.trim, 'ashlar');
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 15, 0, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinth, 'ashlar');
    g.box(PLAN_MID - 15, sy, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinthCap, 'ashlar');
  }
  for (const sx of [PLAN_MID - 18, PLAN_MID + 16]) {
    g.box(sx, 0, PLAN_D + 11, sx + 2, GRADE + 5, PLAN_D + 24, mat.plinthCap, 'ashlar');
  }

  // Left Courtyard Recessed Stone Dye-Vat Basin (100% solid cofferdam to gy=0, EMPTY HOLLOW TROUGH!).
  g.box(12, 0, 42, PLAN_A - 1, GRADE, 130, mat.plinth, 'ashlar');
  g.box(12, GRADE - 1, 42, PLAN_A - 1, GRADE, 130, mat.plinthCap, 'ashlar');
  // Outer stone basin cofferdam curb rising to BASIN_RIM_Y.
  g.box(BASIN_X0 - 4, 0, BASIN_Z0 - 4, BASIN_X1 + 4, BASIN_RIM_Y, BASIN_Z1 + 4, mat.plinth, 'ashlar');
  g.box(BASIN_X0 - 5, BASIN_RIM_Y - 1, BASIN_Z0 - 5, BASIN_X1 + 5, BASIN_RIM_Y, BASIN_Z1 + 5, mat.trim, 'ashlar');
  // Carve completely EMPTY hollow dye-vat stone troughs (STRICTLY ZERO static blue/indigo water blocks!).
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 2, 83);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y + 1, 89, BASIN_X1, BASIN_RIM_Y + 2, BASIN_Z1);
  // Stone floor of empty vats at BASIN_FLOOR_Y.
  g.box(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_FLOOR_Y, BASIN_Z1, mat.stoneDark, 'ashlar');
  // Central stone catwalk divider between the two hollow dye vats.
  g.box(BASIN_X0 - 4, BASIN_FLOOR_Y, 84, BASIN_X1 + 4, BASIN_RIM_Y, 88, mat.plinthCap, 'ashlar');

  // Terracotta dye jars lined at north & south ends of dye courtyard.
  for (const [jx, jz] of [[20, 47], [30, 47], [20, 124], [30, 124]]) {
    addTerracottaJar(g, jx, jz, GRADE, mat);
  }

  // Tall 2-Tier Timber Silk-Drying Rack grounded on stone piers to gy=0.
  for (const rz of [54, 86, 118]) {
    g.box(13, 0, rz - 2, 17, GRADE + 6, rz + 2, mat.plinthCap, 'ashlar');
    g.box(14, GRADE + 6, rz - 1, 16, 102, rz + 1, mat.timberDark, 'timber');
    g.box(37, 0, rz - 2, 41, GRADE + 6, rz + 2, mat.plinthCap, 'ashlar');
    g.box(38, GRADE + 6, rz - 1, 40, 102, rz + 1, mat.timberDark, 'timber');
    // Horizontal cross-beams & drying poles at lower tier (y=64) & upper tier (y=98).
    g.box(14, 62, rz - 1, 40, 64, rz + 1, mat.timber, 'timber');
    g.box(14, 96, rz - 1, 40, 98, rz + 1, mat.timber, 'timber');
  }
  // Longitudinal bamboo silk-hanging poles along Z on both tiers.
  for (const px of [15, 27, 39]) {
    g.box(px, 64, 52, px, 65, 120, mat.bamboo, 'timber');
    g.box(px, 98, 52, px, 99, 120, mat.bamboo, 'timber');
  }

  // Rear service stone landing grounded to gy=0.
  g.box(PLAN_MID - 14, 0, PLAN_C - 12, PLAN_MID + 14, GRADE, PLAN_C - 1, mat.plinth, 'ashlar');
  g.box(PLAN_MID - 15, GRADE - 1, PLAN_C - 12, PLAN_MID + 15, GRADE, PLAN_C - 1, mat.plinthCap, 'ashlar');

  // =========================================================================
  // 2. MAIN 2-STORY STONE & HALF-TIMBER SILK DYEWORKS SHELL + FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone, 'ashlar');
  // Dressed limestone corner quoins on all 4 corners of the 1F stone shop storey
  for (let yq = GRADE + 4; yq <= FLOOR_2 - 8; yq += 8) {
    const qw = (yq / 8) % 2 === 0 ? 5 : 3;
    g.box(PLAN_A - 1, yq, PLAN_C - 1, PLAN_A + qw, yq + 4, PLAN_C + 4, mat.trim, 'ashlar');
    g.box(PLAN_B - qw, yq, PLAN_C - 1, PLAN_B + 1, yq + 4, PLAN_C + 4, mat.trim, 'ashlar');
    g.box(PLAN_A - 1, yq, PLAN_D - 4, PLAN_A + qw, yq + 4, PLAN_D + 1, mat.trim, 'ashlar');
    g.box(PLAN_B - qw, yq, PLAN_D - 4, PLAN_B + 1, yq + 4, PLAN_D + 1, mat.trim, 'ashlar');
  }
  // Subtle damp moss tufts hugging the stone dye-basin courtyard plinth
  const dyeMoss = paint('plaster', 0x4b6340, { variance: 0.08 });
  g.box(BASIN_X0 - 5, GRADE - 2, BASIN_Z0 + 6, BASIN_X0 - 4, GRADE + 1, BASIN_Z0 + 22, dyeMoss, 'foliage');
  g.box(BASIN_X0 - 5, GRADE - 2, BASIN_Z1 - 22, BASIN_X0 - 4, GRADE + 1, BASIN_Z1 - 6, dyeMoss, 'foliage');
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster, 'plaster');

  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, 'ashlar');
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark, 'timber');
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark, 'timber');
  }

  // Belt course & eaves cornice with projecting timber brackets.
  for (const by of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark, 'timber');
    g.clearBox(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');

  for (let jx = PLAN_A + 6; jx <= PLAN_B - 6; jx += 10) {
    g.box(jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber, 'timber');
    g.box(jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber, 'timber');
    g.box(jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 2, PLAN_D + 5, mat.timberDark, 'timber');
    g.box(jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark, 'timber');
  }
  for (let jz = PLAN_C + 6; jz <= PLAN_D - 6; jz += 10) {
    g.box(PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber, 'timber');
    g.box(PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber, 'timber');
    g.box(PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 2, jz + 1, mat.timberDark, 'timber');
    g.box(PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 2, jz + 1, mat.timberDark, 'timber');
  }

  // 2F Vertical half-timber studs around all 4 facades.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 23) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark, 'timber');
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark, 'timber');
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark, 'timber');
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark, 'timber');
  }

  // =========================================================================
  // 3. GRADUATED STEPPED-PIER BUTTRESSES (SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_B - 10]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bx of [PLAN_A + 10, PLAN_A + 44, PLAN_B - 44, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT ARCHED SHOP PORTAL, BROCADE DISPLAY WINDOWS, SHUTTLE SIGN & 2F DRYING GALLERY
  // =========================================================================
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 2);
  }
  for (const wx of [PLAN_A + 30, PLAN_B - 30]) {
    archRing(stampFront, {
      center: wx,
      spring: FLOOR_1 + 26,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.trim,
      joint: mat.trimDark,
      key: mat.brass,
    });
  }
  addShopLantern(g, PLAN_MID - 15, FLOOR_1 + 24, PLAN_D + 3, mat);
  addShopLantern(g, PLAN_MID + 15, FLOOR_1 + 24, PLAN_D + 3, mat);

  // Projecting Wrought-Iron & Brass Weaving Shuttle Signboard.
  const signX = PLAN_B - 10;
  const signY = FLOOR_2 - 4;
  g.box(signX - 1, signY - 2, PLAN_D + 1, signX + 1, signY + 7, PLAN_D + 3, mat.iron, 'metal');
  g.box(signX, signY + 5, PLAN_D + 2, signX, signY + 6, PLAN_D + 22, mat.iron, 'metal');
  g.box(signX, signY - 1, PLAN_D + 10, signX, signY + 5, PLAN_D + 10, mat.iron, 'metal');
  g.box(signX, signY - 1, PLAN_D + 18, signX, signY + 5, PLAN_D + 18, mat.iron, 'metal');
  // Boat-shaped wooden/brass weaving shuttle emblem.
  g.box(signX - 1, signY - 6, PLAN_D + 7, signX + 1, signY - 1, PLAN_D + 21, mat.brass, 'metal');
  g.box(signX - 1, signY - 5, PLAN_D + 10, signX + 1, signY - 2, PLAN_D + 18, mat.silkIndigo, 'silk');

  // 2F Projecting Front Silk-Drying Gallery Balcony.
  const galX0 = PLAN_A + 14;
  const galX1 = PLAN_B - 14;
  const galZ1 = PLAN_D + 12;
  g.box(galX0, FLOOR_2 - 2, PLAN_D + 1, galX1, FLOOR_2, galZ1, mat.floorWood, 'timber');
  g.box(galX0 - 1, FLOOR_2 - 2, galZ1 - 1, galX1 + 1, FLOOR_2, galZ1 + 1, mat.timberDark, 'timber');
  // Gallery posts, balustrade & overhead bamboo silk-drying pole.
  for (const gx of [galX0 + 2, PLAN_MID - 24, PLAN_MID + 24, galX1 - 2]) {
    g.box(gx - 1, FLOOR_2 + 1, galZ1 - 2, gx + 1, PLATE - 2, galZ1, mat.timber, 'timber');
    for (let s = 0; s < 8; s += 1) {
      g.box(gx - 1, FLOOR_2 - 10 + s, PLAN_D + 1 + s, gx + 1, FLOOR_2 - 9 + s, PLAN_D + 2 + s, mat.timberDark, 'timber');
    }
  }
  g.box(galX0, FLOOR_2 + 1, galZ1 - 1, galX1, FLOOR_2 + 2, galZ1, mat.timberDark, 'timber');
  g.box(galX0, FLOOR_2 + 11, galZ1 - 1, galX1, FLOOR_2 + 12, galZ1, mat.timberLight, 'timber');
  for (let rx = galX0 + 5; rx <= galX1 - 5; rx += 6) {
    g.box(rx, FLOOR_2 + 2, galZ1 - 1, rx, FLOOR_2 + 11, galZ1, mat.timber, 'timber');
  }
  g.box(galX0, PLATE - 5, galZ1 - 1, galX1, PLATE - 4, galZ1 + 1, mat.bamboo, 'timber');

  // Rear delivery arch.
  g.clearBox(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 9, FLOOR_1 + 22, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 20,
    radius: 10,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -9; dx <= 9; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 20, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 20 + dyMax, PLAN_C + 4);
  }

  // =========================================================================
  // 5. REAL 2-STORY WALKABLE INTERIOR (SILK SHOWROOM + JACQUARD LOOMS + STAIRS)
  // =========================================================================
  for (const px of [82, 146]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark, 'timber');
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber, 'timber');
    }
  }

  // 1F Silk Showroom: Long Fabric-Cutting Counter & Bolt Display Shelves.
  g.box(92, FLOOR_1 + 1, 78, 136, FLOOR_1 + 12, 86, mat.timberDark, 'timber');
  g.box(91, FLOOR_1 + 12, 77, 137, FLOOR_1 + 13, 87, mat.timberLight, 'timber');
  g.box(96, FLOOR_1 + 14, 80, 114, FLOOR_1 + 14, 84, mat.silkCrimson, 'silk');
  g.box(118, FLOOR_1 + 14, 80, 132, FLOOR_1 + 14, 84, mat.silkIndigo, 'silk');

  const boltColors = [mat.silkIndigo, mat.silkCrimson, mat.silkGold];
  for (const [sx0, sx1] of [[PLAN_A + 5, PLAN_A + 12], [PLAN_B - 12, PLAN_B - 5]]) {
    g.box(sx0, FLOOR_1 + 1, 96, sx1, FLOOR_1 + 34, 128, mat.timberDark, 'timber');
    for (let sy = FLOOR_1 + 5; sy <= FLOOR_1 + 29; sy += 8) {
      g.box(sx0 + 1, sy, 98, sx1 - 1, sy + 5, 126, boltColors[(sy / 8 | 0) % boltColors.length], 'silk');
    }
  }

  // Interior timber staircase (1F -> 2F) in northwest bay with stairwell cutout.
  g.clearBox(52, FLOOR_2 - 3, 46, 68, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    g.box(52, FLOOR_1 + 1, sz, 66, sy, sz + 1, mat.timberDark, 'timber');
    g.box(52, sy, sz, 66, sy + 1, sz + 1, mat.timberLight, 'timber');
  }
  g.box(67, FLOOR_2 + 1, 46, 68, FLOOR_2 + 13, 84, mat.timber, 'timber');
  g.clearBox(67, FLOOR_2 + 2, 48, 68, FLOOR_2 + 10, 82);

  // 2F Large Wooden Jacquard Loom Workshop.
  addJacquardLoom(g, 90, 62, FLOOR_2, mat, mat.silkIndigo);
  addJacquardLoom(g, 132, 62, FLOOR_2, mat, mat.silkGold);
  // Yarn spool storage rack along east wall.
  g.box(PLAN_B - 14, FLOOR_2 + 1, 96, PLAN_B - 6, FLOOR_2 + 26, 124, mat.timberDark, 'timber');
  g.box(PLAN_B - 13, FLOOR_2 + 6, 98, PLAN_B - 7, FLOOR_2 + 11, 122, mat.silkCrimson, 'silk');
  g.box(PLAN_B - 13, FLOOR_2 + 15, 98, PLAN_B - 7, FLOOR_2 + 20, 122, mat.silkGold, 'silk');

  // =========================================================================
  // 6. INDIGO-BLUE GLAZED TILED HIP ROOF & FLUSH APEX CAP
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 38,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofIndigo,
    wall: mat.plaster,
    over: 5,
  });
  // Flush ridge finial cap seated directly on the pyramid hip peak (zero overhang).
  g.box(PLAN_MID - 6, PLATE + 39, 84, PLAN_MID + 6, PLATE + 41, 88, mat.roofRidge, 'tile');
  g.box(PLAN_MID - 3, PLATE + 42, 85, PLAN_MID + 3, PLATE + 43, 87, mat.brass, 'metal');

  // =========================================================================
  // 7. COMPUTE OCCUPIED CENTER & CARVE 26 TRUE GLASS WINDOWS + 14 BILLOWING SILK CLOTHS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    gy * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows (5 panes: 1F wide brocade display windows x2 + 2F x3).
  for (const wx of [PLAN_A + 30, PLAN_B - 30]) {
    carveSilkWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 10, 8, 22, mat, glassPanes, local);
    carveSilkWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveSilkWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassPanes, local);

  // Rear windows (5 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveSilkWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveSilkWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveSilkWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassPanes, local);

  // Left & Right flank 3-bay windows across 1F & 2F (12 panes).
  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveSilkWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveSilkWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
    carveSilkWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveSilkWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }

  // 4 Indigo-Tile Roof Dormers (2 front + 2 rear -> total 26 glassPanes >= 18).
  addIndigoDormer(g, PLAN_A + 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addIndigoDormer(g, PLAN_B - 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addIndigoDormer(g, PLAN_A + 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);
  addIndigoDormer(g, PLAN_B - 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);

  // 6 Long silk bolts hanging from the tall 2-tier left-courtyard silk-drying rack.
  for (const [rx, ry, rz, tint] of [
    [15, 81, 68, 0x224478],
    [27, 81, 70, 0xa82a2a],
    [39, 81, 68, 0xd4a432],
    [15, 48, 102, 0xd4a432],
    [27, 48, 104, 0x224478],
    [39, 48, 102, 0xa82a2a],
  ]) {
    clothParts.push({
      position: local(rx, ry, rz),
      size: [0.70, 1.85],
      tint,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 4 Billowing silk bolts hanging cleanly between gallery posts on the 2F front drying pole.
  for (const [fx, tint] of [
    [PLAN_A + 22, 0x224478],
    [PLAN_MID - 18, 0xa82a2a],
    [PLAN_MID + 18, 0xd4a432],
    [PLAN_B - 22, 0x224478],
  ]) {
    clothParts.push({
      position: local(fx, PLATE - 20, galZ1 + 1),
      size: [0.68, 1.80],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Shopfront side-flank banners hanging clear of the arched window trims.
  for (const [ax, tint] of [
    [PLAN_A + 16, 0x224478],
    [PLAN_A + 44, 0xd4a432],
    [PLAN_B - 44, 0xd4a432],
    [PLAN_B - 16, 0x224478],
  ]) {
    clothParts.push({
      position: local(ax, FLOOR_1 + 42, PLAN_D + 5),
      size: [0.56, 1.10],
      tint,
      pin: 'top',
      amplitude: 0.05,
    });
  }

  // Prune any disconnected floating voxel islands before meshing.
  g.pruneFloatingVoxels();

  // =========================================================================
  // 8. FINALIZE V3 MASTERCRAFT HANDLE (GROUNDED AT y = 0, DRY SHELL)
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: 0,
    slopeSkirt: true,
    solidFootings: true,
    dyeBasinCofferdamFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    dryShell: true,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    waterBasin: waterBasinMeta,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const handle = finish(id, g, ctx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    dryShell: true,
    groundOffsetY: 0,
  });

  handle.dryShell = true;
  handle.fluidContainers = fluidContainers;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
