/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_wrought_iron_merchant_sign_archway.js
 * Phase 3B (Wave P3B03 Seat 1) Reworked Civic Street Archway Module:
 * `c5_civ_wrought_iron_merchant_sign_archway` - 商业街锻铁桁架立体商号牌坊连廊
 * (Wrought-Iron Merchant Sign Archway & Showcase Arcade).
 *
 * Phase 3B Architecture & Batch 3 Review Repairs:
 *  1. Batch 3 `vitrine_normal` & `arch_clear` repairs:
 *       - Replaced all deprecated `axis` glazing fields with explicit 3-tuple Euler
 *         `rotation: [rx, ry, rz]` (`[0, 0, 0]` on North/South vitrines, `[0, Math.PI/2, 0]`
 *         on outer East/West and inner street-facing arcade vitrines) and numeric `tint`.
 *       - Wide unobstructed central avenue thoroughfare archway (`4.80m` clear width x `4.20m`
 *         clear height, zero blocking glass or hanging obstructions in the passage).
 *  2. Grounded flanking West & East ashlar showcase arcade pavilions (`gy = 0..48`) with
 *     verdigris-copper hipped roofs, arched stone vitrine bays on outer and inner arcade
 *     faces, real wrought-iron banner crossbars supporting `clothParts` (`pin: 'top'`),
 *     and a 3D forged wrought-iron scrollwork truss spanning the central street with a
 *     heraldic clock crest crown.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `archway_guild_crest_sign`: suspended forged-iron & gilded merchant guild emblem
 *         hung high inside the wrought-iron arch truss (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `archway_herald_clock_hand`: gilded brass clock pointer mounted on the central
 *         archway heraldic clock dial (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *  5. Flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), `new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS })`,
 *     zero `portal_obstructed`, zero `glass_in_passage`, zero `detached_cells`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_wrought_iron_merchant_sign_archway';

const VS = 0.10; // 100mm civic streetscape masonry & wrought-iron filigree grain
const GRID_W = 148; // 14.80m total width (West pavilion + 4.80m central avenue + East pavilion)
const GRID_H = 104; // 10.40m height (flanking pavilions + wrought-iron truss + heraldic crest)
const GRID_D = 84; // 8.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 48; // Flanking pavilion eaves plate at 4.80m

// Overall archway + flanking pavilions envelope
const A = 12;
const B = 136;
const C = 16;
const D = 68;
const MID = 74; // Center X of thoroughfare
const MID_Z = 42; // Center Z of thoroughfare

// Flanking West & East Showcase Arcade Pavilions
const WEST_X1 = 50; // West pavilion spans x = 12..50 (3.80m wide)
const EAST_X0 = 98; // East pavilion spans x = 98..136 (3.80m wide)

// Wide unobstructed central commercial avenue archway (x = 50..98 -> 4.80m wide x 4.20m clear tall)
const ARCH_W = 48; // 4.80m clear thoroughfare width
const ARCH_H = 42; // 4.20m clear thoroughfare height

// Named kinetic submesh keys & anchor coordinates
const SIGN_KEY = 'archway_guild_crest_sign';
const CLOCK_KEY = 'archway_herald_clock_hand';
const SIGN_PIVOT_Y = 58; // High in wrought-iron truss, well above 4.20m street clearance
const CLOCK_CY = 74;
const CLOCK_Z = MID_Z + 5; // South face of heraldic clock drum

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 4.80m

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
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'merchant_arcade',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0]),
  stories: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  furnitureZones: Object.freeze([]),
  doorClearanceMeters: Object.freeze({
    width: +(ARCH_W * VS).toFixed(4),
    height: +(ARCH_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: ARCH_W,
    heightCells: ARCH_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'merchant_archway_thoroughfare',
      name: '商业大道主拱连廊与双侧展亭',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'merchant_arcade',
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'wrought_iron_merchant_sign_archway',
  name: '商业街锻铁桁架立体商号牌坊连廊',
  nameEn: 'Wrought-Iron Merchant Sign Archway & Showcase Arcade',
  lore: '横跨商业主街的石砌双亭与锻铁桁架商号牌坊，两侧展亭四向及内街均嵌拱形琉璃橱窗与铜绿四坡亭顶，中央宽阔车马通廊上悬锻铁卷草拱桁、鎏金商号立体徽牌与市政钟徽冠。',
  category: 'building',
  domain: 'buildings_civic_landmarks',
  polityId: 'kingdom_morningstar',
  buildingRole: 'merchant_sign_archway',
  massingTopology: 'twin_pavilion_street_archway',
  throughPassage: true,
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'civic',
    'commercial',
    'archway',
    'wrought_iron',
    'streetscape',
    'p3b03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_archway_south_passage',
      role: 'archway_thoroughfare_south',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 8) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guild_directory',
      role: 'merchant_directory_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WEST_X1 + 6), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WEST_X1 + 4), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guild_crest_sign',
      role: 'archway_crest_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_herald_clock',
      role: 'archway_clock_dial_control',
      part: CLOCK_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SIGN_PIVOT_Y), toLocalZ(MID_Z)]),
    amplitude: 0.16,
    speed: 0.58,
  }),
  Object.freeze({
    node: CLOCK_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(CLOCK_Z)]),
    amplitude: 3.1416,
    speed: 0.25,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_archway_thoroughfare',
      kind: 'door',
      socket: 'sock_archway_south_passage',
      at: Object.freeze([toLocalX(MID), toLocalY(20), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'control_guild_crest_sign',
      kind: 'control',
      socket: 'sock_guild_crest_sign',
      at: Object.freeze([toLocalX(MID), toLocalY(SIGN_PIVOT_Y - 6), toLocalZ(MID_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_herald_clock_hand',
      kind: 'control',
      socket: 'sock_herald_clock',
      at: Object.freeze([toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(CLOCK_Z)]),
      node: CLOCK_KEY,
    }),
    Object.freeze({
      id: 'text_merchant_directory',
      kind: 'text',
      socket: 'sock_guild_directory',
      at: Object.freeze([toLocalX(WEST_X1), toLocalY(22), toLocalZ(MID_Z + 12)]),
    }),
  ]),
});

function makeAshlarCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.92);
  const mid = shadeColorHex(hiHex, 0.96);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveVitrineZ(g, cx, y0, zWall, wHalf, h, trimCol, ironCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  g.clearBox(cx - wHalf + 1, y0 + h - 2, zIn - 1, cx + wHalf, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h, fZ1, trimCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0 + h, fZ0, cx + wHalf + 3, y0 + h + 2, fZ1, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, ironCol);
  g.box(cx - wHalf, y0 + Math.floor(h * 0.55), zWall, cx + wHalf + 1, y0 + Math.floor(h * 0.55) + 1, zWall + 1, ironCol);
}

function carveVitrineX(g, xWall, y0, cz, wHalf, h, trimCol, ironCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  g.clearBox(xIn - 1, y0 + h - 2, cz - wHalf + 1, xOut + 2, y0 + h, cz + wHalf);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, trimCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h, cz - wHalf, trimCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h, cz - wHalf - 2, fX1, y0 + h + 2, cz + wHalf + 3, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, ironCol);
  g.box(xWall, y0 + Math.floor(h * 0.55), cz - wHalf, xWall + 1, y0 + Math.floor(h * 0.55) + 1, cz + wHalf + 1, ironCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const cobblePave = makeAshlarCourse(0x6c6e70, 0x7e8082);
  const plinthGranite = makeAshlarCourse(0x575b5f, 0x6c7075);
  const ashlarWarm = makeAshlarCourse(0xd7ccb7, 0xe8decb);
  const trimLimestone = paint('ashlar', 0xf3ecde);
  const verdigrisMain = 0x3b7b68;
  const verdigrisDeep = 0x2b5e4f;
  const ironDark = 0x1f242b;
  const ironHighlight = 0x363e49;
  const brassGold = paint('metal', 0xdba844);
  const clockFace = 0xf2ead6;
  const guildCrimson = 0x852b34;
  const woodFloor = 0x99744d;

  // =========================================================================
  // 1. FLUSH THOROUGHFARE PAVING & FLANKING SHOWCASE ARCADE PAVILIONS (Y = 0)
  // =========================================================================
  // Flush cobble thoroughfare apron across the entire central archway (gy = 0 only -> air from gy = 1!)
  g.box(A - 2, 0, C - 4, B + 3, 0, D + 4, cobblePave);

  // Flanking West (x = A..WEST_X1) & East (x = EAST_X0..B) showcase pavilions (gy = 0..PLATE = 48)
  for (const [px0, px1] of [[A, WEST_X1], [EAST_X0, B]]) {
    g.box(px0 - 2, 0, C - 2, px1 + 2, 8, D + 2, plinthGranite);
    g.box(px0, 0, C, px1, PLATE, D, ashlarWarm);
    // Hollow pavilion interior showcase room (with floor slab at gy = 0)
    g.clearBox(px0 + 4, 1, C + 4, px1 - 4, PLATE - 3, D - 4);
    g.box(px0 + 4, 0, C + 4, px1 - 4, 0, D - 4, woodFloor);
    // Classical corner quoins & eaves cornice molding
    for (let qy = 8; qy < PLATE; qy += 5) {
      g.box(px0 - 1, qy, C - 1, px0 + 3, qy + 3, C + 3, trimLimestone);
      g.box(px1 - 3, qy, C - 1, px1 + 1, qy + 3, C + 3, trimLimestone);
      g.box(px0 - 1, qy, D - 3, px0 + 3, qy + 3, D + 1, trimLimestone);
      g.box(px1 - 3, qy, D - 3, px1 + 1, qy + 3, D + 1, trimLimestone);
    }
    g.box(px0 - 3, PLATE - 2, C - 3, px1 + 3, PLATE + 1, D + 3, trimLimestone);

    // Verdigris-copper hipped pavilion roof (gy = PLATE..PLATE + 18 = 48..66)
    const hipH = 18;
    for (let dy = 0; dy <= hipH; dy += 2) {
      const insetX = Math.round((dy / hipH) * 16);
      const insetZ = Math.round((dy / hipH) * 22);
      const col = dy % 4 === 0 ? verdigrisDeep : verdigrisMain;
      g.box(px0 - 3 + insetX, PLATE + dy, C - 3 + insetZ, px1 + 3 - insetX, PLATE + dy + 2, D + 3 - insetZ, col);
    }
    // Gilded pavilion roof ridge crest & corner finials
    const midPx = Math.floor((px0 + px1) / 2);
    g.box(midPx - 3, PLATE + hipH + 1, MID_Z - 4, midPx + 3, PLATE + hipH + 3, MID_Z + 4, brassGold);
    g.box(midPx - 1, PLATE + hipH + 3, MID_Z - 1, midPx + 1, PLATE + hipH + 9, MID_Z + 1, brassGold);
  }

  // Carved guild directory plaque mounted on West inner arcade pier (matches text_merchant_directory)
  g.box(WEST_X1, 16, MID_Z + 7, WEST_X1 + 1, 26, MID_Z + 17, ironDark);
  g.box(WEST_X1 + 1, 18, MID_Z + 9, WEST_X1 + 2, 24, MID_Z + 15, brassGold);

  // =========================================================================
  // 2. FOUR-SIDED & INNER-ARCADE VITRINES WITH ACCURATE NORMALS (`glassPanes`)
  // =========================================================================
  const glassPanes = [];
  const westMidX = Math.floor((A + WEST_X1) / 2); // 31
  const eastMidX = Math.floor((EAST_X0 + B) / 2); // 117

  // South & North outer showcase vitrines on both pavilions (`rotation: [0, 0, 0]`)
  for (const vx of [westMidX, eastMidX]) {
    carveVitrineZ(g, vx, 11, D, 7, 24, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(vx), toLocalY(23), toLocalZ(D - 1)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineZ(g, vx, 11, C, 7, 24, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(vx), toLocalY(23), toLocalZ(C + 1)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // Outer West (-X = A) & Outer East (+X = B) pavilion vitrines (`rotation: [0, Math.PI/2, 0]`)
  for (const vz of [C + 14, D - 14]) {
    carveVitrineX(g, A, 11, vz, 6, 24, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(23), toLocalZ(vz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineX(g, B, 11, vz, 6, 24, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(23), toLocalZ(vz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // Inner street-facing arcade vitrines (`WEST_X1` & `EAST_X0`, recessed strictly inside pavilion walls!)
  // Batch 3 `vitrine_normal` fix: explicit `[0, Math.PI/2, 0]` rotation, clear outside central thoroughfare!
  for (const vz of [MID_Z - 12]) {
    carveVitrineX(g, WEST_X1, 11, vz, 6, 24, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 - 1), toLocalY(23), toLocalZ(vz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineX(g, EAST_X0, 11, vz, 6, 24, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 + 1), toLocalY(23), toLocalZ(vz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }
  // East inner South-side arcade vitrine (balancing West directory plaque)
  carveVitrineX(g, EAST_X0, 11, MID_Z + 12, 6, 24, trimLimestone, ironDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(EAST_X0 + 1), toLocalY(23), toLocalZ(MID_Z + 12)]),
    size: Object.freeze([+(12 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xaad4e6,
    opacity: 0.36,
  }));

  // =========================================================================
  // 3. 3D WROUGHT-IRON SCROLLWORK ARCH TRUSS & HERALDIC CLOCK CREST CROWN
  // =========================================================================
  // Ensure central avenue thoroughfare (x = WEST_X1+1..EAST_X0-1, y = 1..ARCH_H) is 100% unobstructed!
  g.clearBox(WEST_X1 + 1, 1, C - 4, EAST_X0 - 1, ARCH_H, D + 4);

  // Twin forged-iron lower & upper arched truss chords spanning x = WEST_X1..EAST_X0 (gy = 44..66)
  const spanHalf = Math.floor((EAST_X0 - WEST_X1) / 2); // 24
  for (let dx = -spanHalf; dx <= spanHalf; dx += 1) {
    const gx = MID + dx;
    const archRise = Math.round(Math.cos((dx / spanHalf) * Math.PI * 0.5) * 14);
    const yLo = 44 + archRise;
    const yHi = 58 + Math.round(archRise * 0.55);
    // Front & rear forged-iron arch ribs
    g.box(gx, yLo, MID_Z - 4, gx, yLo + 2, MID_Z + 4, ironDark);
    g.box(gx, yHi, MID_Z - 4, gx, yHi + 2, MID_Z + 4, ironDark);
    // Vertical filigree web struts every 4 cells
    if (Math.abs(dx) % 4 === 0) {
      g.box(gx, yLo + 2, MID_Z - 3, gx, yHi, MID_Z - 2, ironHighlight);
      g.box(gx, yLo + 2, MID_Z + 2, gx, yHi, MID_Z + 3, ironHighlight);
    }
    // Gilded scrollwork beads along upper crest chord
    if (Math.abs(dx) % 6 === 0) {
      g.box(gx, yHi + 2, MID_Z - 1, gx, yHi + 4, MID_Z + 1, brassGold);
    }
  }
  // Ornate wrought-iron spandrel brackets anchoring truss firmly into West & East pavilion piers
  for (let k = 0; k < 8; k += 1) {
    g.box(WEST_X1, 36 + k, MID_Z - 3, WEST_X1 + 2 + Math.floor(k / 2), 38 + k, MID_Z + 3, ironDark);
    g.box(EAST_X0 - 2 - Math.floor(k / 2), 36 + k, MID_Z - 3, EAST_X0, 38 + k, MID_Z + 3, ironDark);
  }

  // Central Heraldic Clock Crest Crown atop the wrought-iron arch (gy = 66..92)
  g.box(MID - 10, 66, MID_Z - 4, MID + 10, 82, MID_Z + 4, ironDark);
  g.box(MID - 8, 68, MID_Z - 5, MID + 8, 80, MID_Z + 5, brassGold);
  g.box(MID - 6, 70, MID_Z - 5, MID + 6, 78, MID_Z + 5, clockFace);
  // Gilded filigree crown spire rising above clock drum
  g.box(MID - 7, 82, MID_Z - 3, MID + 7, 85, MID_Z + 3, ironDark);
  g.box(MID - 4, 85, MID_Z - 2, MID + 4, 89, MID_Z + 2, brassGold);
  g.box(MID - 1, 89, MID_Z - 1, MID + 1, 95, MID_Z + 1, brassGold);

  // =========================================================================
  // 4. TWO REAL NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `CLOCK_KEY`)
  // =========================================================================
  // Movable submesh 1: `archway_guild_crest_sign` (suspended gilded merchant guild emblem)
  // Hangs cleanly at gy = 46..58 (strictly ABOVE ARCH_H = 42 -> zero thoroughfare obstruction!)
  g.box(MID - 8, 55, MID_Z - 1, MID - 7, SIGN_PIVOT_Y, MID_Z + 1, ironDark, SIGN_KEY);
  g.box(MID + 7, 55, MID_Z - 1, MID + 8, SIGN_PIVOT_Y, MID_Z + 1, ironDark, SIGN_KEY);
  g.box(MID - 11, 47, MID_Z - 1, MID + 11, 55, MID_Z + 1, guildCrimson, SIGN_KEY);
  g.box(MID - 12, 46, MID_Z - 2, MID + 12, 47, MID_Z + 2, brassGold, SIGN_KEY);
  g.box(MID - 12, 55, MID_Z - 2, MID + 12, 56, MID_Z + 2, brassGold, SIGN_KEY);
  // Gilded key & chalice merchant emblem relief on both faces of signboard
  g.box(MID - 6, 49, MID_Z - 2, MID + 6, 53, MID_Z + 2, brassGold, SIGN_KEY);

  // Movable submesh 2: `archway_herald_clock_hand` (gilded clock hand on South clock dial)
  g.box(MID - 1, CLOCK_CY - 1, CLOCK_Z, MID + 1, CLOCK_CY + 5, CLOCK_Z + 1, ironDark, CLOCK_KEY);
  g.box(MID, CLOCK_CY, CLOCK_Z, MID + 4, CLOCK_CY + 1, CLOCK_Z + 1, brassGold, CLOCK_KEY);

  // =========================================================================
  // 5. REAL WROUGHT-IRON BANNER CROSSBARS & 4 COMPLIANT `clothParts`
  // =========================================================================
  // Physically bolted wrought-iron banner crossbars projecting South from both pavilions
  for (const bx of [A + 8, WEST_X1 - 6, EAST_X0 + 6, B - 8]) {
    g.box(bx - 4, 42, D, bx + 4, 43, D + 5, ironDark);
    g.box(bx - 1, 38, D, bx + 1, 43, D + 2, ironDark);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 8), toLocalY(42), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x852b34,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 - 6), toLocalY(42), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 + 6), toLocalY(42), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 8), toLocalY(42), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x852b34,
      pin: 'top',
      amplitude: 0.13,
      phase: 3.0,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.24,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGN_KEY || buf.materialKey === CLOCK_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  return handle;
}
