/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/r18_c8_war_refugee_relief_shelter.js
 * Phase 2 Part B (Wave P2R06 Seat 4) Reworked Warfront Civic Setpiece Module:
 * `c8_war_refugee_relief_shelter` - 战地难民赈济庇护棚
 * (Warfront Refugee Relief Shelter).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `relief_shelter_lantern_arm`: pivoting timber-and-iron entrance signal-lantern arm
 *         with suspended brass relief beacon (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `relief_shelter_vent_shutter`: hinged slatted-timber lateral ventilation louver
 *         shutter on the South-East upper bay (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided warfront timber & canvas shelter architecture: moisture-proof stone-
 *     brick dwarf plinth, reinforced external A-frame timber trusses, board-and-batten timber
 *     half-walls, canvas gable canopy with ridge vent, sanctuary lantern relief emblem, and
 *     compliant canvas side curtains & relief banners.
 *  3. Self-consistent 1 story across `spec`, `facadePlan`, and `interiorMeta` (`stories: 1`,
 *     `floors: 1`, `storyHeightsMeters: [3.84]`, 1 pure empty walkable long hall).
 *  4. True hollowed wide unobstructed entrance portal (`2.08m` wide x `2.56m` tall, zero
 *     blocking glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`),
 *     zero `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`)
 *     and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_refugee_relief_shelter';

const VS = 0.08; // 80mm timber trusses, board-and-batten siding & relief beacon details
const GRID_W = 160; // 12.80m width
const GRID_H = 92; // 7.36m height
const GRID_D = 104; // 8.32m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 48; // Single-story eaves height = 48 * 0.08 = 3.84m

// Main 1-story Refugee Relief Shelter envelope
const A = 16;
const B = 144;
const C = 18;
const D = 84;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 51

// Wide unobstructed main entrance portal on South wall (gz = D)
const DOOR_W_CELLS = 26; // 2.08m clear width (>= 1.40m)
const DOOR_H_CELLS = 32; // 2.56m clear height (>= 2.10m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 3.84m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'refugee_relief_long_hall',
      name: '灾后难民安置与赈济长厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'relief_shelter_hall',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'refugee_relief_shelter',
  name: '战地难民赈济庇护棚',
  nameEn: 'Warfront Refugee Relief Shelter',
  lore: '战地后方的应急难民赈济庇护长棚，石砖防潮矮基座承托加固原木人字桁架与防雨油帆布顶篷，入口悬圣灯赈济号灯臂与侧向通气百叶窗，内部为纯空净空长厅。',
  category: 'building',
  domain: 'buildings_civic_warfront_and_calamity_setpieces',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'warfront',
    'relief_shelter',
    'refugee_camp',
    'timber_canvas',
    'p2r06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'shelter_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 26) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_lantern_arm',
      role: 'relief_lantern_signal_arm',
      part: 'relief_shelter_lantern_arm',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 20), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 20), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 20), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_vent_shutter',
      role: 'lateral_vent_shutter_control',
      part: 'relief_shelter_vent_shutter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 24), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 24), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 24), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_relief_hall',
      role: 'relief_shelter_interior',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 18), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 18), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 18), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_lantern_arm',
      kind: 'control',
      node: 'relief_shelter_lantern_arm',
      socket: 'sock_lantern_arm',
      at: Object.freeze([toLocalX(MID - 20), toLocalY(34), toLocalZ(D + 10)]),
    }),
    Object.freeze({
      id: 'control_vent_shutter',
      kind: 'control',
      node: 'relief_shelter_vent_shutter',
      socket: 'sock_vent_shutter',
      at: Object.freeze([toLocalX(B - 24), toLocalY(32), toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'door_shelter_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(16), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_relief_hall',
      kind: 'station',
      domain: 'relief_shelter',
      socket: 'sock_relief_hall',
      at: Object.freeze([toLocalX(MID + 18), toLocalY(2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_relief_notice_board',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID + 20), toLocalY(22), toLocalZ(D + 4)]),
    }),
  ]),
});

function makePlankWall(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.88);
  return (x, _y, z) => ((x + z) % 5 === 0 ? seam : hiHex);
}

function makeShelterWindowGlow(y0, h) {
  const hi = 0xffcf70;
  const mid = 0xf2b050;
  const lo = 0xdc9238;
  return (_x, y, _z) => {
    const t = (y - y0) / Math.max(1, h - 1);
    if (t < 0.38) return hi;
    if (t < 0.72) return mid;
    return lo;
  };
}

function addShelterLantern(g, cx, cy, cz, ironCol, glowCol) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 3, cz + 1, ironCol);
  g.box(cx, cy + 4, cz, cx, cy + 5, cz, ironCol);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, glowCol, 'emissive_lamp');
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, ironCol);
}

function getOccupiedCenterXZ(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * _strideZ;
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
    midX: maxX >= minX ? (minX + maxX + 1) * 0.5 : dimX * 0.5,
    midZ: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : dimZ * 0.5,
  };
}

function carveShelterWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, wallDir, glowCol) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  if (glowCol) {
    const zGlow = zWall - wallDir * 2;
    g.box(cx - wHalf, y0, zGlow, cx + wHalf, y0 + h - 1, zGlow, glowCol, 'emissive_lamp');
  }
  g.box(cx - wHalf - 2, y0 - 2, zWall, cx + wHalf + 3, y0, zWall + wallDir * 2, frameCol);
  g.box(cx - wHalf - 2, y0 + h, zWall, cx + wHalf + 3, y0 + h + 2, zWall + wallDir * 2, frameCol);
  g.box(cx - wHalf - 2, y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * 2, frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 3, y0 + h, zWall + wallDir * 2, frameCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
}

function carveShelterWindowX(g, xWall, y0, cz, wHalf, h, frameCol, wallDir, glowCol) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  if (glowCol) {
    const xGlow = xWall - wallDir * 2;
    g.box(xGlow, y0, cz - wHalf, xGlow, y0 + h - 1, cz + wHalf, glowCol, 'emissive_lamp');
  }
  g.box(xWall, y0 - 2, cz - wHalf - 2, xWall + wallDir * 2, y0, cz + wHalf + 3, frameCol);
  g.box(xWall, y0 + h, cz - wHalf - 2, xWall + wallDir * 2, y0 + h + 2, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz - wHalf - 2, xWall + wallDir * 2, y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneBase = paint('ashlar', 0x5c6066);
  const timberDark = 0x47311e;
  const timberMain = makePlankWall(0x694a2d, 0x825e3c);
  const timberLight = 0x99744d;
  const canvasMain = 0xc9be9f;
  const canvasShade = 0xafa382;
  const reliefCrimson = 0x8e2c26;
  const reliefIvory = 0xe6dfd0;
  const ironDark = 0x262b32;
  const brassGold = paint('metal', 0xd6a543);
  const lampGlow = 0xffd875;
  const lanternCoreWarm = 0xffe594;
  const winGlow = makeShelterWindowGlow(27, 13);

  // =========================================================================
  // 1. MOISTURE-PROOF STONE-BRICK PLINTH & PURE EMPTY 1-STORY SHELL (Y = 0)
  // =========================================================================
  // Grounded stone-brick foundation skirt flush on Y = 0..10
  g.box(A - 2, 0, C - 2, B + 3, 10, D + 3, stoneBase);
  // Board-and-batten timber lower half-wall (gy = 10..26) & canvas-framed upper wall (gy = 26..PLATE)
  g.box(A, 10, C, B + 1, 26, D + 1, timberMain);
  g.box(A, 26, C, B + 1, PLATE + 1, D + 1, canvasMain);

  // Carve genuinely hollow empty 1-story relief long hall (zero baked cots, crates, or cauldrons!)
  g.clearBox(A + 3, 2, C + 3, B - 2, PLATE - 1, D - 2);

  // =========================================================================
  // 2. FOUR-SIDED REINFORCED A-FRAME TIMBER TRUSSES & STRUCTURAL BATTENS
  // =========================================================================
  // External reinforced timber structural piers & knee braces on Front (+Z = D) & Rear (-Z = C)
  for (const bx of [A, A + 26, MID - 17, MID + 14, B - 29, B - 3]) {
    for (const [zStart, zEnd] of [[D, D + 4], [C - 3, C + 1]]) {
      g.box(bx, 0, zStart, bx + 4, 12, zEnd, stoneBase);
      g.box(bx, 12, zStart, bx + 4, PLATE + 1, zEnd, timberDark);
    }
  }
  // External timber wall piers on Left (-X = A) & Right (+X = B)
  for (const bz of [C, C + 22, D - 24, D - 3]) {
    g.box(A - 3, 0, bz, A + 1, 12, bz + 4, stoneBase);
    g.box(A - 3, 12, bz, A + 1, PLATE + 1, bz + 4, timberDark);
    g.box(B, 0, bz, B + 4, 12, bz + 4, stoneBase);
    g.box(B, 12, bz, B + 4, PLATE + 1, bz + 4, timberDark);
  }
  // Wrapping horizontal timber wall-plate & waist rail
  for (const ty of [25, PLATE - 2]) {
    g.box(A - 2, ty, C - 2, B + 3, ty + 2, D + 3, timberDark);
    g.clearBox(A + 3, ty, C + 3, B - 2, ty + 2, D - 2);
  }

  // Front entrance timber reception canopy (gz = D..D+12, flanking posts well outside doorway!)
  for (const px of [MID - 20, MID + 18]) {
    g.box(px, 0, D + 8, px + 3, 8, D + 11, stoneBase);
    g.box(px, 8, D + 8, px + 3, 38, D + 11, timberDark);
  }
  g.box(MID - 22, 36, D + 1, MID + 23, 39, D + 13, timberDark);
  g.box(MID - 21, 39, D + 1, MID + 22, 41, D + 12, canvasShade);

  // =========================================================================
  // 3. WIDE UNOBSTRUCTED ENTRANCE PORTAL (2.08m wide x 2.56m tall, True Hollowed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 13
  g.clearBox(MID - doorHalfW, 0, D - 4, MID + doorHalfW, DOOR_H_CELLS, D + 7);
  // Heavy timber entrance frame & Sanctuary Lantern Relief Notice Board on East flank
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 3, timberDark);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 3, timberDark);
  g.box(MID - doorHalfW - 3, DOOR_H_CELLS, D, MID + doorHalfW + 3, DOOR_H_CELLS + 3, D + 3, timberDark);
  // Warfront Relief Notice Board mounted cleanly on East entrance flank (`text_relief_notice_board`)
  g.box(MID + 16, 16, D + 1, MID + 25, 28, D + 3, timberDark);
  g.box(MID + 17, 17, D + 2, MID + 24, 27, D + 4, reliefIvory);
  // Sanctuary Lantern Relief Emblem centered above canopy (warm illuminated beacon core with brass bezel)
  g.box(MID - 7, 41, D + 10, MID + 8, 49, D + 13, reliefCrimson);
  g.box(MID - 4, 43, D + 11, MID + 5, 47, D + 13, reliefIvory);
  g.box(MID - 3, 43, D + 12, MID + 4, 47, D + 13, brassGold);
  g.box(MID - 2, 44, D + 12, MID + 3, 46, D + 14, lampGlow, 'emissive_lamp');

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `relief_shelter_lantern_arm`
  // =========================================================================
  const LANTERN_KEY = 'relief_shelter_lantern_arm';
  const lX = MID - 20;
  const lY = 34;
  const lZ = D + 11;
  // Pivoting forged-iron & timber signal-lantern swing arm with suspended lit relief beacon
  g.box(lX, lY - 2, lZ, lX + 2, lY + 3, lZ + 2, ironDark, LANTERN_KEY);
  g.box(lX, lY + 1, lZ + 1, lX + 2, lY + 3, lZ + 9, timberLight, LANTERN_KEY);
  g.box(lX, lY - 1, lZ + 2, lX + 2, lY + 1, lZ + 6, ironDark, LANTERN_KEY);
  // Suspended warm relief signal lantern hanging from arm tip
  g.box(lX, lY - 4, lZ + 7, lX + 2, lY + 1, lZ + 9, ironDark, LANTERN_KEY);
  g.box(lX - 1, lY - 9, lZ + 6, lX + 3, lY - 4, lZ + 10, lanternCoreWarm, LANTERN_KEY);
  g.box(lX, lY - 10, lZ + 7, lX + 2, lY - 9, lZ + 9, ironDark, LANTERN_KEY);

  // Matching fixed `emissive_lamp` entrance lanterns (right porch post + canopy soffit flanks + interior)
  g.box(MID + 18, 35, D + 11, MID + 20, 36, D + 15, ironDark);
  addShelterLantern(g, MID + 19, 29, D + 14, ironDark, lampGlow);
  addShelterLantern(g, MID - 16, 31, D + 6, ironDark, lampGlow);
  addShelterLantern(g, MID + 16, 31, D + 6, ironDark, lampGlow);
  addShelterLantern(g, MID - 12, PLATE - 10, MID_Z, ironDark, lampGlow);
  addShelterLantern(g, MID + 12, PLATE - 10, MID_Z, ironDark, lampGlow);

  // =========================================================================
  // 5. FOUR-SIDED VENTILATION WINDOWS, `glassPanes` & SUBMESH #2: `relief_shelter_vent_shutter`
  // =========================================================================
  const glassPanes = [];

  // South front West bay window + East bay with hinged movable ventilation shutter
  carveShelterWindowZ(g, A + 14, 27, D, 7, 13, timberDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 14), toLocalY(33), toLocalZ(D - 1)]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));

  // Carve East-South ventilation opening & mount REAL NAMED SUBMESH #2: `relief_shelter_vent_shutter`
  const shutCx = B - 24;
  carveShelterWindowZ(g, shutCx, 27, D, 8, 13, timberDark, 1, winGlow);
  const SHUTTER_KEY = 'relief_shelter_vent_shutter';
  // Hinged slatted-timber ventilation shutter angled slightly open along top hinge (gy = 39)
  g.box(shutCx - 8, 38, D + 1, shutCx + 9, 40, D + 3, ironDark, SHUTTER_KEY);
  for (let sy = 28; sy <= 37; sy += 3) {
    const zOut = D + 2 + Math.floor((39 - sy) * 0.25);
    g.box(shutCx - 7, sy, zOut, shutCx + 8, sy + 2, zOut + 2, timberLight, SHUTTER_KEY);
  }
  g.box(shutCx - 8, 28, D + 2, shutCx - 6, 39, D + 4, timberDark, SHUTTER_KEY);
  g.box(shutCx + 7, 28, D + 2, shutCx + 9, 39, D + 4, timberDark, SHUTTER_KEY);

  // North rear windows (3 bays) + subtle rear eave lantern
  for (const wx of [A + 20, MID, B - 20]) {
    carveShelterWindowZ(g, wx, 27, C, 7, 13, timberDark, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(33), toLocalZ(C + 1)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdccaa4,
      opacity: 0.30,
    }));
  }
  g.box(MID - 1, 45, C - 4, MID + 1, 46, C, ironDark);
  addShelterLantern(g, MID, 43, C - 3, ironDark, lampGlow);
  // West (-X = A) & East (+X = B) side windows
  carveShelterWindowX(g, A, 27, MID_Z, 8, 13, timberDark, -1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 1), toLocalY(33), toLocalZ(MID_Z)]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));
  carveShelterWindowX(g, B, 27, MID_Z, 8, 13, timberDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B - 1), toLocalY(33), toLocalZ(MID_Z)]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));

  // =========================================================================
  // 6. OILED-CANVAS A-FRAME GABLE ROOF, RIDGE VENT & COMPLIANT `clothParts`
  // =========================================================================
  const roofH = 30;
  const roofPeakY = PLATE + roofH; // gy = 78
  const halfSpanZ = Math.floor((D - C) / 2); // 33
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - 5 + inset;
    const zB = D + 5 - inset;
    if (zF > zB) break;
    const col = dy % 4 === 0 ? canvasShade : canvasMain;
    g.box(A - 5, PLATE + dy, zF, B + 6, PLATE + dy + 2, zF + 3, col);
    g.box(A - 5, PLATE + dy, zB - 3, B + 6, PLATE + dy + 2, zB + 1, col);
    // West & East timber-framed canvas gable pediments
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, canvasMain);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, canvasMain);
    }
  }
  // Timber roof purlin ridge beam & raised canvas ridge vent cap (gy = 78..88)
  g.box(A - 6, roofPeakY, MID_Z - 2, B + 7, roofPeakY + 2, MID_Z + 3, timberDark);
  for (const vx of [A + 28, MID, B - 28]) {
    g.box(vx - 1, roofPeakY + 2, MID_Z - 4, vx + 2, roofPeakY + 6, MID_Z + 5, timberDark);
  }
  g.box(A + 22, roofPeakY + 6, MID_Z - 6, B - 21, roofPeakY + 8, MID_Z + 7, canvasShade);
  g.box(A + 24, roofPeakY + 8, MID_Z - 3, B - 23, roofPeakY + 9, MID_Z + 4, reliefCrimson);

  // Timber awning ledger bars & slanted support struts above front-left & rear-right windows
  const frontAwnCx = A + 14;
  g.box(frontAwnCx - 9, 45, D + 1, frontAwnCx + 9, 46, D + 2, timberDark);
  for (const sx of [frontAwnCx - 8, frontAwnCx + 8]) {
    g.box(sx, 44, D + 2, sx, 45, D + 5, timberLight);
    g.box(sx, 43, D + 5, sx, 43, D + 8, timberLight);
    g.box(sx, 41, D + 2, sx, 42, D + 4, timberDark);
  }
  const rearAwnCx = B - 20;
  g.box(rearAwnCx - 9, 45, C - 2, rearAwnCx + 9, 46, C - 1, timberDark);
  for (const sx of [rearAwnCx - 8, rearAwnCx + 8]) {
    g.box(sx, 44, C - 4, sx, 45, C - 2, timberLight);
    g.box(sx, 41, C - 4, sx, 42, C - 2, timberDark);
  }
  // Short canopy-flank horizontal crossbars holding the two crimson relief banners cleanly outside the lantern arm
  g.box(MID - 31, 38, D + 11, MID - 22, 38, D + 13, timberDark);
  g.box(MID + 22, 38, D + 11, MID + 31, 38, D + 13, timberDark);

  // Align `clothParts` directly to the occupied voxel bounding center so sheets never clip walls/eaves
  const { midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => +((vx - occMidX) * VS).toFixed(4);
  const mz = (vz) => +((vz - occMidZ) * VS).toFixed(4);

  // Pitched braced canvas window awnings & crimson relief banners (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mx(MID - 26.5), toLocalY(29.0), mz(D + 14.5)]),
      size: Object.freeze([0.72, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8e2c26,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mx(MID + 26.5), toLocalY(29.0), mz(D + 14.5)]),
      size: Object.freeze([0.72, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8e2c26,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mx(frontAwnCx + 0.5), toLocalY(45.2), mz(D + 8.6)]),
      size: Object.freeze([1.48, 0.72]),
      rotation: Object.freeze([-1.1, 0, 0]),
      tint: 0xc9be9f,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mx(rearAwnCx + 0.5), toLocalY(45.2), mz(C - 7.6)]),
      size: Object.freeze([1.48, 0.72]),
      rotation: Object.freeze([1.1, 0, 0]),
      tint: 0xc9be9f,
      pin: 'top',
      amplitude: 0.03,
      phase: 2.3,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: LANTERN_KEY,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(lX + 1), toLocalY(lY), toLocalZ(lZ + 1)]),
      amplitude: 0.65,
      speed: 0.45,
    }),
    Object.freeze({
      node: SHUTTER_KEY,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(shutCx), toLocalY(39), toLocalZ(D + 2)]),
      amplitude: 0.55,
      speed: 0.38,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.10,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === LANTERN_KEY || buf.materialKey === SHUTTER_KEY)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
  }

  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child.name === name) ?? null;

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
