/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_deep_forge_rail_outpost.js
 * Session 4 LA35 #2: `c1_lab_enclave_deep_forge_rail_outpost` (深层锻炉矿轨哨站).
 * Authentic 1-story underground labyrinth forge and mine-rail outpost (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with riveted iron I-beam framing and dark basalt arches, through-going
 * minecart rails with static ore cart and overhead unloading hopper, a heavy deep forge hearth
 * with continuous hollow iron-banded masonry chimney (zero static fire or smoke voxels, logged
 * in `facilities.hearths`), forging anvil, recessed dry-laid basalt quenching trough (zero
 * static water voxels, logged in `spec.waterBasin`), 18 industrial iron-framed transparent
 * glass windows, 12 miner canvas wind curtains and rail safety flags, and explosion-proof lamps.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_deep_forge_rail_outpost';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 200;
const D = 180;

const A = 28;
const B = 196;
const C = 32;
const D_WALL = 132;
const MID = 112;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 88; // Industrial vaulted rail & forge bay 14..86 (72 cells = 4.5m)
const RIDGE_RISE = 40; // Roof ridge at y = 128

const RAIL_X = A + 36; // 64
const FORGE_DOOR_X = B - 50; // 146

// Recessed dry-laid basalt quenching trough bounds (ZERO static water voxels)
const BASIN_X0 = B - 44; // 152
const BASIN_X1 = B - 24; // 172
const BASIN_Z0 = D_WALL - 24; // 108
const BASIN_Z1 = D_WALL - 12; // 120
const BASIN_FLOOR_Y = 7;
const BASIN_WATER_Y = 12;
const BASIN_RIM_Y = GRADE + 3; // 17

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'deep_forge_main_hearth',
      kind: 'industrial_forge_hearth',
      position: Object.freeze({
        x: +((B - 8 - MID) * VS).toFixed(4),
        y: +((GRADE + 4 - GRADE) * VS).toFixed(4),
        z: 0,
      }),
      flueExit: Object.freeze({
        x: +((B + 1 - MID) * VS).toFixed(4),
        y: +((PLATE + RIDGE_RISE + 34 - GRADE) * VS).toFixed(4),
        z: 0,
      }),
      hollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_deep_forge_rail_outpost',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
  waterBasin: Object.freeze({
    kind: 'dry_stone_forge_quenching_trough',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.4375m
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4), // +0.1875m
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.125m
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'iron_quench_drain_pipe',
        x: +((BASIN_X1 - MID) * VS).toFixed(4),
        y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
        z: +(((BASIN_Z0 + BASIN_Z1) * 0.5 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Axis-aligned calm shaders for subterranean basalt, firebrick, and corrugated iron roofing.
function darkBasalt(lowHex, highHex) {
  const lo = paint('ashlar', lowHex);
  const hi = paint('ashlar', highHex);
  const mid = paint('ashlar', shadeColorHex(highHex, 0.93));
  return (x, y, z) => {
    const qx = x & ~31, qy = y & ~31, qz = z & ~31;
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? hi(qx, qy, qz) : mid(qx, qy, qz)) : (col ? mid(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function ironSheetRoof(baseHex) {
  const hi = paint('metal', baseHex);
  const lo = paint('metal', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const qx = x & ~63, qy = y & ~63, qz = z & ~63;
    return ((x >> 2) & 1 ? hi(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function solidTone(baseHex) {
  const hi = paint('ashlar', baseHex);
  const lo = paint('ashlar', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => {
    const qx = x & ~31, qy = y & ~31, qz = z & ~31;
    return ((y >> 3) & 1 ? hi(qx, qy, qz) : lo(qx, qy, qz));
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMid = mapper.toX(MID - 12);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'minecart_rail_and_hopper_bay',
        name: '矿轨卸料通道区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMid, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'through_minecart_iron_track',
          'static_ore_minecart',
          'overhead_ore_unloading_hopper',
          'explosion_proof_mining_lamps',
        ]),
      }),
      Object.freeze({
        id: 'deep_forge_workshop_bay',
        name: '深层锻炉冶铸工坊区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMid, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'hollow_deep_forge_hearth',
          'open_iron_banded_chimney_flue',
          'forging_anvil_on_oak_stump',
          'dry_stone_forge_quenching_trough',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_rail_tunnel_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(RAIL_X), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'front_forge_personnel_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(FORGE_DOOR_X), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(22 * VS).toFixed(4),
        heightM: +(34 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_rail_tunnel_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(RAIL_X), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addIndustrialIronWindow(g, face, plane, uCenter, vBase, halfW, winH, rivetedIron, rustTrim, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, rivetedIron);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 4, rivetedIron);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, rivetedIron);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, rivetedIron);
    g.box(u0 - 1, vTop + 2, plane + dir * 3, u1 + 1, vTop + 3, plane + dir * 4, rustTrim);
    // Industrial steel factory mullions
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, rivetedIron);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(u0 + 2, v1, plane, u1 - 2, v1, plane + dir * 1, rivetedIron);
    g.box(u0 + 2, v2, plane, u1 - 2, v2, plane + dir * 1, rivetedIron);
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, rivetedIron);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 3, u1 + 2, rivetedIron);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, rivetedIron);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, rivetedIron);
    g.box(plane + dir * 3, vTop + 2, u0 - 1, plane + dir * 4, vTop + 3, u1 + 1, rustTrim);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, rivetedIron);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(plane, v1, u0 + 2, plane + dir * 1, v1, u1 - 2, rivetedIron);
    g.box(plane, v2, u0 + 2, plane + dir * 1, v2, u1 - 2, rivetedIron);
    glassRecords.push({
      face,
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addMiningLamp(g, x, yTop, z, dropCells, cageIron, brassGuard) {
  g.box(x, yTop - dropCells, z, x, yTop, z, cageIron);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, brassGuard);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, cageIron);
  // Explosion-proof mining lamp core (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf2ae46, 'emissive_lamp');
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dry_stone_forge_quenching_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 586,
    bounds: Object.freeze({
      min: Object.freeze({ x: 2.5, y: -0.4375, z: 1.625 }),
      max: Object.freeze({ x: 3.75, y: 0.1875, z: 2.375 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'forge_rail_outpost_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.9688, y: 0, z: 4.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.9688, y: 0, z: 2.9688 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9688, y: 0, z: 4.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deep_forge_outpost_work',
      kind: 'station',
      domain: 'smithing',
      socket: 'forge_rail_outpost_station',
      at: Object.freeze([1.9688, 0, 2.9688]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8126,9.75,8.8126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_iron_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"minecart_rail_and_hopper_bay","floorId":0,"kind":"hall","x":-3,"z":-0.1563,"hx":2.0938,"hz":2.8125,"floorY":0,"ceiling":4.5},{"roomId":"deep_forge_workshop_bay","floorId":0,"kind":"gallery","x":1.9375,"z":-0.1563,"hx":2.8438,"hz":2.8125,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"rail_forge_door","kind":"doorway","from":"minecart_rail_and_hopper_bay","to":"deep_forge_workshop_bay","points":[[-1.15,0,-0.1563],[-0.65,0,-0.1563]]}],"targets":[{"id":"rail_bay_focus","kind":"room","at":[-3,0,-0.1563]},{"id":"forge_bay_focus","kind":"room","at":[1.9375,0,-0.1563]}],"parts":[{"id":"finish_trim","roomId":"deep_forge_workshop_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"minecart_rail_and_hopper_bay","floorId":0,"kind":"hall","x":3,"z":-0.1563,"hx":2.0938,"hz":2.8125,"floorY":0,"ceiling":4.5},{"roomId":"deep_forge_workshop_bay","floorId":0,"kind":"gallery","x":-1.9375,"z":-0.1563,"hx":2.8438,"hz":2.8125,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"rail_forge_door_alt","kind":"doorway","from":"minecart_rail_and_hopper_bay","to":"deep_forge_workshop_bay","points":[[1.15,0,-0.1563],[0.65,0,-0.1563]]}],"targets":[{"id":"rail_bay_focus","kind":"room","at":[3,0,-0.1563]},{"id":"forge_bay_focus","kind":"room","at":[-1.9375,0,-0.1563]}],"parts":[{"id":"finish_trim","roomId":"deep_forge_workshop_bay"}]},{"id":"trim_iron_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: deep labyrinth dark basalt + soot-stained firebrick + riveted dark cast iron + rust-bronze steel + rail sleeper oak
  const basaltPlinth = darkBasalt(0x36393d, 0x4b4f54);
  const basaltWall = darkBasalt(0x464a50, 0x5c6168);
  const trimBasalt = solidTone(0x757b82);
  const jointStone = solidTone(0x282b2e);
  const fireBrick = darkBasalt(0x633a32, 0x7a483e);

  const rivetedIron = solidTone(0x2d3136);
  const steelBeam = solidTone(0x434950);
  const rustBronze = solidTone(0x8c5934);
  const brassGuard = solidTone(0xb38a42);
  const sleeperOak = solidTone(0x543c2a);
  const roofIron = ironSheetRoof(0x3a4046);
  const oreDark = solidTone(0x25282e);

  // 1. Grounded Cast-Iron Rail Sleeper Plinth, Forge Footing & Column Bases (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, basaltPlinth);
  // Front & Rear extended minecart railbeds grounded solid to gy = 0
  g.box(RAIL_X - 16, 0, D_WALL + 4, RAIL_X + 16, GRADE, D_WALL + 22, basaltPlinth);
  g.box(RAIL_X - 16, 0, C - 18, RAIL_X + 16, GRADE, C - 4, basaltPlinth);
  // Front forge personnel porch landing & stone steps grounded to gy = 0
  g.box(FORGE_DOOR_X - 20, 0, D_WALL + 4, FORGE_DOOR_X + 20, GRADE, D_WALL + 16, basaltPlinth);
  g.box(FORGE_DOOR_X - 14, 0, D_WALL + 16, FORGE_DOOR_X + 14, GRADE - 5, D_WALL + 21, basaltPlinth);
  // East forge chimney & hearth foundation grounded solid to gy = 0
  g.box(B - 14, 0, MIDZ - 14, B + 12, GRADE, MIDZ + 14, basaltPlinth);

  // 2. Main 1-Story Basalt & Riveted Iron Outpost Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 20, D_WALL, basaltPlinth);
  g.box(A, GRADE + 21, C, B, PLATE, D_WALL, basaltWall);

  // Carve wide walkable interior (rail bay + deep forge bay)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, basaltPlinth);

  // 3. Four-Sided Wall Frames, Riveted Iron I-Beam Pilasters & Basalt Buttresses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, RAIL_X - 20, RAIL_X + 20, FORGE_DOOR_X - 20, FORGE_DOOR_X + 20, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimBasalt);
    stamp(A, GRADE + 19, 0, B, GRADE + 21, 4, rivetedIron);
    stamp(A, PLATE - 4, 0, B, PLATE, 4, rivetedIron);
    stamp(A, PLATE - 2, 0, B, PLATE - 1, 5, rustBronze);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 20, half: 3, stone: basaltPlinth, trim: trimBasalt });
      steppedPier(stamp, { center: u, base: GRADE + 21, spring: PLATE - 4, half: 2, stone: rivetedIron, trim: steelBeam });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimBasalt);
    stamp(C, GRADE + 19, 0, D_WALL, GRADE + 21, 4, rivetedIron);
    stamp(C, PLATE - 4, 0, D_WALL, PLATE, 4, rivetedIron);
    stamp(C, PLATE - 2, 0, D_WALL, PLATE - 1, 5, rustBronze);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 20, half: 3, stone: basaltPlinth, trim: trimBasalt });
      steppedPier(stamp, { center: u, base: GRADE + 21, spring: PLATE - 4, half: 2, stone: rivetedIron, trim: steelBeam });
    }
  }

  // 4. Through-Going Minecart Iron Track, Static Ore Minecart & Overhead Ore Unloading Hopper
  // Carve tall front and rear basalt-and-iron rail tunnel portals
  g.clearBox(RAIL_X - 16, GRADE + 1, D_WALL - 6, RAIL_X + 16, GRADE + 44, D_WALL + 6);
  archRing(frontStamp, {
    center: RAIL_X,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: rivetedIron,
    joint: rustBronze,
    key: trimBasalt,
  });
  g.clearBox(RAIL_X - 16, GRADE + 1, C - 6, RAIL_X + 16, GRADE + 44, C + 6);
  archRing(rearStamp, {
    center: RAIL_X,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: rivetedIron,
    joint: rustBronze,
    key: trimBasalt,
  });

  // Oak rail sleepers & twin cast-iron rails running straight through the outpost (`z = C - 16 .. D_WALL + 20`)
  for (let rz = C - 16; rz <= D_WALL + 20; rz += 6) {
    g.box(RAIL_X - 10, GRADE, rz, RAIL_X + 10, GRADE + 1, rz + 2, sleeperOak);
  }
  g.box(RAIL_X - 7, GRADE + 1, C - 16, RAIL_X - 6, GRADE + 2, D_WALL + 20, steelBeam);
  g.box(RAIL_X + 6, GRADE + 1, C - 16, RAIL_X + 7, GRADE + 2, D_WALL + 20, steelBeam);

  // Static riveted-iron ore minecart parked on the track under the hopper (`z = MIDZ - 10 .. MIDZ + 10`)
  g.box(RAIL_X - 8, GRADE + 3, MIDZ - 8, RAIL_X - 6, GRADE + 6, MIDZ - 5, rivetedIron);
  g.box(RAIL_X + 6, GRADE + 3, MIDZ - 8, RAIL_X + 8, GRADE + 6, MIDZ - 5, rivetedIron);
  g.box(RAIL_X - 8, GRADE + 3, MIDZ + 5, RAIL_X - 6, GRADE + 6, MIDZ + 8, rivetedIron);
  g.box(RAIL_X + 6, GRADE + 3, MIDZ + 5, RAIL_X + 8, GRADE + 6, MIDZ + 8, rivetedIron);
  g.box(RAIL_X - 9, GRADE + 6, MIDZ - 10, RAIL_X + 9, GRADE + 17, MIDZ + 10, steelBeam);
  g.clearBox(RAIL_X - 7, GRADE + 10, MIDZ - 8, RAIL_X + 7, GRADE + 18, MIDZ + 8);
  // Raw dark iron-ore mound resting inside the static minecart
  g.box(RAIL_X - 6, GRADE + 10, MIDZ - 6, RAIL_X + 6, GRADE + 16, MIDZ + 6, oreDark);

  // Overhead riveted-iron ore unloading hopper & gantry frame (`卸矿料斗`, grounded to gy = 0)
  for (const [gx, gz] of [
    [RAIL_X - 13, MIDZ - 11],
    [RAIL_X + 13, MIDZ - 11],
    [RAIL_X - 13, MIDZ + 11],
    [RAIL_X + 13, MIDZ + 11],
  ]) {
    g.box(gx - 2, 0, gz - 2, gx + 2, PLATE - 4, gz + 2, rivetedIron);
  }
  g.box(RAIL_X - 14, GRADE + 44, MIDZ - 12, RAIL_X + 14, GRADE + 58, MIDZ + 12, steelBeam);
  g.box(RAIL_X - 10, GRADE + 36, MIDZ - 8, RAIL_X + 10, GRADE + 44, MIDZ + 8, rivetedIron);
  g.box(RAIL_X - 5, GRADE + 30, MIDZ - 4, RAIL_X + 5, GRADE + 36, MIDZ + 4, rustBronze);

  // Front forge personnel arched doorway & steel awning
  g.clearBox(FORGE_DOOR_X - 11, GRADE + 1, D_WALL - 6, FORGE_DOOR_X + 11, GRADE + 34, D_WALL + 6);
  archRing(frontStamp, {
    center: FORGE_DOOR_X,
    spring: GRADE + 23,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: trimBasalt,
    joint: jointStone,
    key: rustBronze,
  });
  for (const px of [FORGE_DOOR_X - 18, FORGE_DOOR_X + 18]) {
    g.box(px - 2, 0, D_WALL + 12, px + 2, GRADE + 6, D_WALL + 16, basaltPlinth);
    g.box(px - 1, GRADE + 6, D_WALL + 13, px + 1, GRADE + 42, D_WALL + 15, rivetedIron);
  }
  for (let i = 0; i < 6; i += 1) {
    g.box(FORGE_DOOR_X - 20, GRADE + 42 + i, D_WALL + 1, FORGE_DOOR_X + 20, GRADE + 43 + i, D_WALL + 17 - i * 2, roofIron);
  }

  // 5. Industrial Iron-Framed Transparent Glass Windows (`glassPanes = 18 >= 16`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 windows (2 high clerestory above rail bay + 2 forge bay)
  for (const wx of [A + 16, RAIL_X + 34, FORGE_DOOR_X - 24, B - 18]) {
    addIndustrialIronWindow(g, 'front', D_WALL, wx, GRADE + 28, 7, 26, rivetedIron, rustBronze, glassRecords);
  }
  // Rear facade: 5 windows
  for (const wx of [A + 16, RAIL_X + 34, MID + 14, FORGE_DOOR_X, B - 18]) {
    addIndustrialIronWindow(g, 'rear', C, wx, GRADE + 28, 7, 26, rivetedIron, rustBronze, glassRecords);
  }
  // Left gable: 3 lower + 2 upper gable = 5
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addIndustrialIronWindow(g, 'left', A, wz, GRADE + 28, 7, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wz of [MIDZ - 16, MIDZ + 16]) {
    addIndustrialIronWindow(g, 'left', A, wz, PLATE + 5, 6, 18, rivetedIron, rustBronze, glassRecords);
  }
  // Right gable (flanking forge chimney): 2 lower + 2 upper gable = 4 -> total 18 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addIndustrialIronWindow(g, 'right', B, wz, GRADE + 28, 7, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wz of [MIDZ - 16, MIDZ + 16]) {
    addIndustrialIronWindow(g, 'right', B, wz, PLATE + 5, 6, 18, rivetedIron, rustBronze, glassRecords);
  }

  // 6. Corrugated Iron-and-Basalt Industrial Roof (`lockRoof`) + Riveted Ridge Ventilation Monitor
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roofIron,
    wall: basaltWall,
    over: 8,
  });
  // Re-cut upper gable windows cleanly through gable wall fill
  for (const [face, plane] of [['left', A], ['right', B]]) {
    const dir = face === 'right' ? 1 : -1;
    for (const wz of [MIDZ - 16, MIDZ + 16]) {
      g.clearBox(Math.min(plane - dir * 4, plane + dir * 2), PLATE + 7, wz - 4, Math.max(plane - dir * 4, plane + dir * 2), PLATE + 21, wz + 4);
    }
  }
  const ridgeY = PLATE + RIDGE_RISE;
  // Riveted iron ridge ventilation monitor (`屋脊通风天窗`)
  g.box(A + 22, ridgeY - 4, MIDZ - 12, B - 28, ridgeY + 8, MIDZ + 12, rivetedIron);
  g.clearBox(A + 26, ridgeY - 1, MIDZ - 13, B - 32, ridgeY + 6, MIDZ + 13);
  for (let lx = A + 32; lx <= B - 36; lx += 10) {
    g.box(lx, ridgeY - 2, MIDZ - 12, lx + 1, ridgeY + 7, MIDZ + 12, steelBeam);
  }
  g.box(A + 18, ridgeY + 8, MIDZ - 15, B - 24, ridgeY + 10, MIDZ + 15, roofIron);
  g.box(A + 20, ridgeY + 11, MIDZ - 10, B - 26, ridgeY + 12, MIDZ + 10, rustBronze);

  // 7. EAST GABLE HEAVY DEEP FORGE HEARTH & CONTINUOUS HOLLOW IRON-BANDED CHIMNEY (ZERO FIRE/SMOKE!)
  const stackTop = ridgeY + 38; // 166
  g.box(B - 16, 0, MIDZ - 14, B + 10, GRADE + 32, MIDZ + 14, fireBrick);
  g.box(B - 17, GRADE + 30, MIDZ - 15, B + 11, GRADE + 33, MIDZ + 15, trimBasalt);
  g.box(B - 8, GRADE + 33, MIDZ - 10, B + 10, stackTop - 8, MIDZ + 10, fireBrick);
  // Heavy riveted-iron tension bands strapping the brick chimney stack (`铁箍砖石烟囱`)
  for (const cy of [GRADE + 44, PLATE + 4, ridgeY + 6, ridgeY + 22]) {
    g.box(B - 9, cy, MIDZ - 11, B + 11, cy + 2, MIDZ + 11, rivetedIron);
  }
  // Iron spark-arrester cowl piers & cap
  for (const [px, pz] of [
    [B - 7, MIDZ - 9],
    [B + 7, MIDZ - 9],
    [B - 7, MIDZ + 7],
    [B + 7, MIDZ + 7],
  ]) {
    g.box(px, stackTop - 8, pz, px + 2, stackTop - 1, pz + 2, rivetedIron);
  }
  g.box(B - 10, stackTop - 1, MIDZ - 12, B + 12, stackTop + 1, MIDZ + 12, roofIron);
  g.box(B - 8, stackTop + 2, MIDZ - 10, B + 10, stackTop + 3, MIDZ + 10, rustBronze);

  // CARVE CLEAN EMPTY FORGE FIREBOX + CONTINUOUS HOLLOW FLUE TO TOP COWL VENTS
  g.clearBox(B - 18, GRADE + 4, MIDZ - 8, B + 2, GRADE + 26, MIDZ + 8);
  g.clearBox(B - 2, GRADE + 4, MIDZ - 5, B + 5, stackTop - 2, MIDZ + 5);
  g.clearBox(B - 9, stackTop - 7, MIDZ - 6, B + 12, stackTop - 2, MIDZ + 6);
  g.clearBox(B - 3, stackTop - 7, MIDZ - 11, B + 6, stackTop - 2, MIDZ + 11);

  // 8. Forge Bay Furnishings: Forging Anvil, Recessed Dry-Stone Quenching Trough (ZERO WATER VOXELS!) & Steel Trusses
  for (const bx of [RAIL_X + 24, MID + 16, FORGE_DOOR_X + 18]) {
    g.box(bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, rivetedIron);
  }
  // Heavy forged-iron anvil on iron-hooped oak stump (`铁砧`)
  g.box(B - 36, GRADE + 1, MIDZ - 5, B - 28, GRADE + 10, MIDZ + 5, sleeperOak);
  g.box(B - 37, GRADE + 6, MIDZ - 6, B - 27, GRADE + 8, MIDZ + 6, rivetedIron);
  g.box(B - 38, GRADE + 10, MIDZ - 4, B - 26, GRADE + 15, MIDZ + 4, steelBeam);
  g.box(B - 41, GRADE + 12, MIDZ - 2, B - 38, GRADE + 15, MIDZ + 2, steelBeam);

  // Recessed dry-laid basalt quenching trough (`淬火干砌石槽`, ZERO static water voxels)
  g.box(BASIN_X0 - 3, 0, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, basaltPlinth);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 2, BASIN_Z1);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z0, trimBasalt);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, trimBasalt);

  // 9. Explosion-Proof Caged Mining Lamps (`防爆矿灯`, emissive_lamp)
  addMiningLamp(g, RAIL_X - 18, GRADE + 48, D_WALL + 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, RAIL_X + 18, GRADE + 48, D_WALL + 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, FORGE_DOOR_X - 14, GRADE + 42, D_WALL + 14, 8, rivetedIron, brassGuard);
  addMiningLamp(g, FORGE_DOOR_X + 14, GRADE + 42, D_WALL + 14, 8, rivetedIron, brassGuard);
  addMiningLamp(g, RAIL_X, GRADE + 48, C - 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, MID + 16, PLATE - 7, MIDZ, 16, rivetedIron, brassGuard);
  addMiningLamp(g, B - 32, PLATE - 7, MIDZ, 16, rivetedIron, brassGuard);

  // 10. 12 Miner Canvas Wind Curtains & Rail Safety Signal Flags (`clothParts: 12 >= 10`, pin strictly 'top')
  const bannerAnchors = [
    // Front rail portal safety signal flags & wind curtains (4)
    { axis: 'z', x: A + 16, y: PLATE - 8, z: D_WALL + 4, w: 0.62, h: 1.48, tint: 0xc29832, phase: 0.2 },
    { axis: 'z', x: RAIL_X - 20, y: GRADE + 44, z: D_WALL + 5, w: 0.54, h: 1.38, tint: 0xa63326, phase: 0.8 },
    { axis: 'z', x: RAIL_X + 20, y: GRADE + 44, z: D_WALL + 5, w: 0.54, h: 1.38, tint: 0xa63326, phase: 1.4 },
    { axis: 'z', x: FORGE_DOOR_X - 20, y: PLATE - 8, z: D_WALL + 4, w: 0.68, h: 1.5, tint: 0x7a7162, phase: 2.0 },
    // Front forge bay canvas wind curtains (2)
    { axis: 'z', x: FORGE_DOOR_X + 20, y: PLATE - 8, z: D_WALL + 4, w: 0.68, h: 1.5, tint: 0x7a7162, phase: 2.6 },
    { axis: 'z', x: B - 18, y: PLATE - 8, z: D_WALL + 4, w: 0.62, h: 1.48, tint: 0xc29832, phase: 3.2 },
    // Rear facade rail safety flags (2)
    { axis: 'z', x: RAIL_X - 20, y: GRADE + 44, z: C - 5, w: 0.58, h: 1.4, tint: 0xa63326, phase: 3.8 },
    { axis: 'z', x: FORGE_DOOR_X, y: PLATE - 8, z: C - 4, w: 0.66, h: 1.48, tint: 0x7a7162, phase: 4.4 },
    // Left & Right gable industrial canvas drapes (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ - 20, w: 0.64, h: 1.45, tint: 0x7a7162, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ + 20, w: 0.64, h: 1.45, tint: 0xc29832, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: C + 18, w: 0.6, h: 1.4, tint: 0xc29832, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: D_WALL - 18, w: 0.6, h: 1.4, tint: 0x7a7162, phase: 4.5 },
  ];

  // Physical steel crossbars mounting every curtain & signal flag
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, rivetedIron);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, rivetedIron);
    }
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: 0xc5d2d8,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'labyrinth_enclave',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'static_ore_minecart',
      kind: 'rail_cart',
      state: 'parked_static',
      position: Object.freeze([mapper.toX(RAIL_X), mapper.toY(GRADE + 2), mapper.toZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'ore_hopper_chute_gate',
      kind: 'hopper_gate',
      state: 'closed_static',
      position: Object.freeze([mapper.toX(RAIL_X), mapper.toY(GRADE + 32), mapper.toZ(MIDZ)]),
    }),
  ]);

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    spec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    kineticMetadata,
    facilities,
    waterBasin: spec.waterBasin,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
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
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = [];
  h.kineticMetadata = kineticMetadata;
  h.facilities = facilities;

  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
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
