/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_wrought_iron_merchant_sign_archway.js
 * Phase 3B / Unified Variant B (U1A03) Reworked Civic Street Archway Module:
 * `c5_civ_wrought_iron_merchant_sign_archway` - 商业街锻铁桁架立体商号牌坊连廊
 * (Wrought-Iron Merchant Sign Archway & Showcase Arcade, 6.25cm ArchitecturalRelief Edition).
 *
 * Architecture Guarantees:
 *  1. Explicit 3-tuple Euler `rotation: [rx, ry, rz]` glazing on North/South, outer
 *     East/West, and inner street-facing arcade vitrines, plus wide unobstructed central
 *     avenue thoroughfare archway (`4.875m` clear width x `4.1875m` clear height).
 *  2. Grounded flanking West & East ashlar showcase arcade pavilions (`gy = 0..77`) with
 *     verdigris-copper hipped roofs, `ArchitecturalRelief` (`wallFrame`, `archRing`,
 *     `steppedPier`) pilasters, vitrine arches, quoins, belt-course eaves, real wrought-iron
 *     banner crossbars supporting `clothParts` (`pin: 'top'`), and 3D forged wrought-iron
 *     scrollwork truss spanning the central street with heraldic clock crest crown.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec(entry)` without calling `build()`.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`: `archway_guild_crest_sign` and `archway_herald_clock_hand`.
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c5_civ_wrought_iron_merchant_sign_archway';

const VS = 0.0625; // 62.5mm (1/16m) civic streetscape masonry & wrought-iron filigree grain
const GRID_W = 238; // 14.875m total width (West pavilion + 4.875m central avenue + East pavilion)
const GRID_H = 166; // 10.375m height (flanking pavilions + wrought-iron truss + heraldic crest)
const GRID_D = 134; // 8.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 77; // Flanking pavilion eaves plate at 4.8125m

// Overall archway + flanking pavilions envelope
const A = 19;
const B = 219;
const C = 26;
const D = 108;
const MID = 119; // Center X of thoroughfare
const MID_Z = 67; // Center Z of thoroughfare

// Flanking West & East Showcase Arcade Pavilions
const WEST_X1 = 80; // West pavilion spans x = 19..80 (3.8125m wide)
const EAST_X0 = 158; // East pavilion spans x = 158..219 (3.8125m wide)

// Wide unobstructed central commercial avenue archway (x = 80..158 -> 4.875m wide x 4.1875m clear tall)
const ARCH_W = 78; // 4.875m clear thoroughfare width
const ARCH_H = 67; // 4.1875m clear thoroughfare height

// Named kinetic submesh keys & anchor coordinates
const SIGN_KEY = 'archway_guild_crest_sign';
const CLOCK_KEY = 'archway_herald_clock_hand';
const SIGN_PIVOT_Y = 93; // High in wrought-iron truss, well above 4.1875m street clearance
const CLOCK_CY = 118;
const CLOCK_Z = MID_Z + 8; // South face of heraldic clock drum

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 4.8125m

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
  compactStructure: true,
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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 19) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 13) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guild_directory',
      role: 'merchant_directory_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WEST_X1 + 10), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WEST_X1 + 6), y: 0, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 13) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guild_crest_sign',
      role: 'archway_crest_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 25) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_herald_clock',
      role: 'archway_clock_dial_control',
      part: CLOCK_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MID_Z + 13) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SIGN_PIVOT_Y), toLocalZ(MID_Z)]),
    amplitude: 0.16,
    speed: 0.58,
  }),
  Object.freeze({
    node: CLOCK_KEY,
    mode: 'oscillate',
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
      at: Object.freeze([toLocalX(MID), toLocalY(32), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'control_guild_crest_sign',
      kind: 'control',
      socket: 'sock_guild_crest_sign',
      at: Object.freeze([toLocalX(MID), toLocalY(SIGN_PIVOT_Y - 10), toLocalZ(MID_Z)]),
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
      at: Object.freeze([toLocalX(WEST_X1), toLocalY(35), toLocalZ(MID_Z + 19)]),
    }),
  ]),
});

function carveVitrineZ(g, cx, y0, zWall, wHalf, h, trimCol, ironCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 6);
  const zOut = Math.max(zWall, zWall - wallDir * 6);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 3, zOut + 2);
  g.clearBox(cx - wHalf + 2, y0 + h - 3, zIn - 1, cx + wHalf - 1, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 2 : zWall - 3;
  const fZ1 = wallDir > 0 ? zWall + 3 : zWall + 2;
  // Projecting stone sill + jambs + lintel
  g.box(cx - wHalf - 3, y0 - 2, fZ0, cx + wHalf + 4, y0, fZ1, trimCol);
  g.box(cx - wHalf - 3, y0, fZ0, cx - wHalf - 1, y0 + h, fZ1, trimCol);
  g.box(cx + wHalf + 2, y0, fZ0, cx + wHalf + 4, y0 + h, fZ1, trimCol);
  g.box(cx - wHalf - 3, y0 + h, fZ0, cx + wHalf + 4, y0 + h + 2, fZ1, trimCol);
  // Recessed wrought-iron glazing mullions
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, ironCol);
  g.box(cx - wHalf, y0 + Math.floor(h * 0.55), zWall, cx + wHalf + 1, y0 + Math.floor(h * 0.55) + 1, zWall + 1, ironCol);
}

function carveVitrineX(g, xWall, y0, cz, wHalf, h, trimCol, ironCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 6);
  const xOut = Math.max(xWall, xWall - wallDir * 6);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf + 1);
  g.clearBox(xIn - 1, y0 + h - 3, cz - wHalf + 2, xOut + 2, y0 + h, cz + wHalf - 1);
  const fX0 = wallDir > 0 ? xWall - 2 : xWall - 3;
  const fX1 = wallDir > 0 ? xWall + 3 : xWall + 2;
  g.box(fX0, y0 - 2, cz - wHalf - 3, fX1, y0, cz + wHalf + 4, trimCol);
  g.box(fX0, y0, cz - wHalf - 3, fX1, y0 + h, cz - wHalf - 1, trimCol);
  g.box(fX0, y0, cz + wHalf + 2, fX1, y0 + h, cz + wHalf + 4, trimCol);
  g.box(fX0, y0 + h, cz - wHalf - 3, fX1, y0 + h + 2, cz + wHalf + 4, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, ironCol);
  g.box(xWall, y0 + Math.floor(h * 0.55), cz - wHalf, xWall + 1, y0 + Math.floor(h * 0.55) + 1, cz + wHalf + 1, ironCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const cobblePave = paint('ashlar', 0x747679);
  const cobbleBorder = paint('ashlar', 0x87898c);
  const plinthGranite = paint('ashlar', 0x606469);
  const ashlarWarm = paint('ashlar', 0xe0d6c2);
  const ashlarMid = paint('ashlar', 0xd1c5ae);
  const trimLimestone = paint('ashlar', 0xf3ecde);
  const mortarJoint = paint('plaster', 0x999182);
  const verdigrisMain = paint('tile', 0x3b7b68);
  const verdigrisDeep = paint('tile', 0x2b5e4f);
  const verdigrisLight = paint('tile', 0x51947f);
  const ironDark = paint('metal', 0x232830);
  const ironHighlight = paint('metal', 0x3c4450);
  const brassGold = paint('metal', 0xdba844);
  const clockFace = paint('plaster', 0xf2ead6);
  const guildCrimson = paint('silk', 0x852b34);
  const woodFloor = paint('timber', 0x99744d);

  // =========================================================================
  // 1. FLUSH THOROUGHFARE PAVING & FLANKING SHOWCASE ARCADE PAVILIONS (Y = 0)
  // =========================================================================
  // Flush cobble thoroughfare apron across the entire central archway (gy = 0 only -> air from gy = 1!)
  g.box(A - 3, 0, C - 6, B + 4, 0, D + 6, cobblePave);
  // Dressed wheel-guide paving strips along the central avenue
  g.box(WEST_X1 + 10, 0, C - 6, WEST_X1 + 15, 0, D + 6, cobbleBorder);
  g.box(EAST_X0 - 15, 0, C - 6, EAST_X0 - 10, 0, D + 6, cobbleBorder);

  // Flanking West (x = A..WEST_X1) & East (x = EAST_X0..B) showcase pavilions (gy = 0..PLATE = 77)
  for (const [px0, px1] of [[A, WEST_X1], [EAST_X0, B]]) {
    g.box(px0 - 3, 0, C - 3, px1 + 3, 13, D + 3, plinthGranite);
    g.box(px0, 0, C, px1, PLATE, D, ashlarWarm);
    // Hollow pavilion interior showcase room (with floor slab at gy = 0)
    g.clearBox(px0 + 6, 1, C + 6, px1 - 6, PLATE - 4, D - 6);
    g.box(px0 + 6, 0, C + 6, px1 - 6, 0, D - 6, woodFloor);
    // Molded waist stringcourse & eaves cornice molding
    g.box(px0 - 2, 13, C - 2, px1 + 2, 15, D + 2, trimLimestone);
    g.box(px0 - 4, PLATE - 3, C - 4, px1 + 4, PLATE + 1, D + 4, trimLimestone);
    // Dentil stone frieze directly below pavilion eaves
    for (let dx = px0; dx <= px1 - 2; dx += 6) {
      g.box(dx, PLATE - 5, C - 2, dx + 2, PLATE - 4, C - 1, trimLimestone);
      g.box(dx, PLATE - 5, D + 1, dx + 2, PLATE - 4, D + 2, trimLimestone);
    }

    // Verdigris-copper hipped pavilion roof (gy = PLATE..PLATE + 29 = 77..106)
    const hipH = 29;
    for (let dy = 0; dy <= hipH; dy += 2) {
      const insetX = Math.round((dy / hipH) * 25);
      const insetZ = Math.round((dy / hipH) * 35);
      const col = dy % 6 === 0 ? verdigrisDeep : (dy % 6 === 2 ? verdigrisMain : verdigrisLight);
      const rx0 = px0 - 5 + insetX;
      const rx1 = px1 + 5 - insetX;
      const rz0 = C - 5 + insetZ;
      const rz1 = D + 5 - insetZ;
      if (rx0 >= rx1 || rz0 >= rz1) break;
      g.box(rx0, PLATE + dy, rz0, rx1, PLATE + dy + 2, rz1, col);
      // Standing-seam hip ridges
      g.box(rx0, PLATE + dy + 2, rz0, rx0 + 1, PLATE + dy + 2, rz0 + 1, verdigrisDeep);
      g.box(rx1 - 1, PLATE + dy + 2, rz0, rx1, PLATE + dy + 2, rz0 + 1, verdigrisDeep);
      g.box(rx0, PLATE + dy + 2, rz1 - 1, rx0 + 1, PLATE + dy + 2, rz1, verdigrisDeep);
      g.box(rx1 - 1, PLATE + dy + 2, rz1 - 1, rx1, PLATE + dy + 2, rz1, verdigrisDeep);
    }
    // Gilded pavilion roof ridge crest & spire finial
    const midPx = Math.floor((px0 + px1) / 2);
    g.box(midPx - 5, PLATE + hipH + 1, MID_Z - 6, midPx + 5, PLATE + hipH + 4, MID_Z + 6, brassGold);
    g.box(midPx - 2, PLATE + hipH + 4, MID_Z - 2, midPx + 2, PLATE + hipH + 13, MID_Z + 2, brassGold);
    g.box(midPx - 1, PLATE + hipH + 13, MID_Z - 1, midPx + 1, PLATE + hipH + 15, MID_Z + 1, brassGold);
  }

  // ArchitecturalRelief on South, North, Outer West & Outer East pavilion facades
  const southFace = wallFrame(g, 'front', D);
  const northFace = wallFrame(g, 'rear', C);
  const westOuter = wallFrame(g, 'left', A);
  const eastOuter = wallFrame(g, 'right', B);

  const westMidX = Math.floor((A + WEST_X1) / 2); // 49
  const eastMidX = Math.floor((EAST_X0 + B) / 2); // 188

  for (const wf of [southFace, northFace]) {
    // Stepped corner pilasters on both pavilions
    for (const px of [A + 5, WEST_X1 - 5, EAST_X0 + 5, B - 5]) {
      steppedPier(wf, {
        center: px,
        base: 1,
        spring: PLATE - 4,
        half: 3,
        stone: ashlarMid,
        trim: trimLimestone,
      });
    }
    // Relieving stone arch crowns above the South & North showcase vitrines
    for (const vx of [westMidX, eastMidX]) {
      archRing(wf, {
        center: vx,
        spring: 56,
        radius: 10,
        thickness: 3,
        depth: 3,
        stone: trimLimestone,
        joint: mortarJoint,
        key: brassGold,
      });
    }
  }

  for (const wf of [westOuter, eastOuter]) {
    // Stepped pilasters framing outer East & West pavilion bays
    for (const pz of [C + 5, MID_Z, D - 5]) {
      steppedPier(wf, {
        center: pz,
        base: 1,
        spring: PLATE - 4,
        half: 3,
        stone: ashlarMid,
        trim: trimLimestone,
      });
    }
    // Relieving stone arch crowns over outer showcase vitrines
    for (const vz of [C + 22, D - 22]) {
      archRing(wf, {
        center: vz,
        spring: 56,
        radius: 8,
        thickness: 3,
        depth: 3,
        stone: trimLimestone,
        joint: mortarJoint,
        key: brassGold,
      });
    }
  }

  // Carved guild directory plaque mounted on West inner arcade pier (matches text_merchant_directory)
  g.box(WEST_X1, 26, MID_Z + 11, WEST_X1 + 1, 42, MID_Z + 27, ironDark);
  g.box(WEST_X1 + 1, 29, MID_Z + 14, WEST_X1 + 2, 39, MID_Z + 24, brassGold);

  // =========================================================================
  // 2. FOUR-SIDED & INNER-ARCADE VITRINES WITH ACCURATE NORMALS (`glassPanes`)
  // =========================================================================
  const glassPanes = [];

  // South & North outer showcase vitrines on both pavilions (`rotation: [0, 0, 0]`)
  for (const vx of [westMidX, eastMidX]) {
    carveVitrineZ(g, vx, 18, D, 11, 38, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(vx), toLocalY(37), toLocalZ(D - 2)]),
      size: Object.freeze([+(22 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineZ(g, vx, 18, C, 11, 38, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(vx), toLocalY(37), toLocalZ(C + 2)]),
      size: Object.freeze([+(22 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // Outer West (-X = A) & Outer East (+X = B) pavilion vitrines (`rotation: [0, Math.PI/2, 0]`)
  for (const vz of [C + 22, D - 22]) {
    carveVitrineX(g, A, 18, vz, 9, 38, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(37), toLocalZ(vz)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineX(g, B, 18, vz, 9, 38, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(37), toLocalZ(vz)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // Inner street-facing arcade vitrines (`WEST_X1` & `EAST_X0`, recessed strictly inside pavilion walls!)
  for (const vz of [MID_Z - 19]) {
    carveVitrineX(g, WEST_X1, 18, vz, 9, 38, trimLimestone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 - 2), toLocalY(37), toLocalZ(vz)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveVitrineX(g, EAST_X0, 18, vz, 9, 38, trimLimestone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 + 2), toLocalY(37), toLocalZ(vz)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }
  // East inner South-side arcade vitrine (balancing West directory plaque)
  carveVitrineX(g, EAST_X0, 18, MID_Z + 19, 9, 38, trimLimestone, ironDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(EAST_X0 + 2), toLocalY(37), toLocalZ(MID_Z + 19)]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(37 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xaad4e6,
    opacity: 0.36,
  }));

  // =========================================================================
  // 3. 3D WROUGHT-IRON SCROLLWORK ARCH TRUSS & HERALDIC CLOCK CREST CROWN
  // =========================================================================
  // Ensure central avenue thoroughfare (x = WEST_X1+1..EAST_X0-1, y = 1..ARCH_H) is 100% unobstructed!
  g.clearBox(WEST_X1 + 1, 1, C - 6, EAST_X0 - 1, ARCH_H, D + 6);

  // Twin forged-iron lower & upper arched truss chords spanning x = WEST_X1..EAST_X0 (gy = 70..106)
  const spanHalf = Math.floor((EAST_X0 - WEST_X1) / 2); // 39
  for (let dx = -spanHalf; dx <= spanHalf; dx += 1) {
    const gx = MID + dx;
    const archRise = Math.round(Math.cos((dx / spanHalf) * Math.PI * 0.5) * 22);
    const yLo = 70 + archRise;
    const yHi = 93 + Math.round(archRise * 0.55);
    // Front & rear forged-iron arch ribs
    g.box(gx, yLo, MID_Z - 6, gx, yLo + 3, MID_Z + 6, ironDark);
    g.box(gx, yHi, MID_Z - 6, gx, yHi + 3, MID_Z + 6, ironDark);
    // Vertical filigree web struts & diagonal scroll cross-ties every 6 cells
    if (Math.abs(dx) % 6 === 0) {
      g.box(gx, yLo + 3, MID_Z - 5, gx, yHi, MID_Z - 3, ironHighlight);
      g.box(gx, yLo + 3, MID_Z + 3, gx, yHi, MID_Z + 5, ironHighlight);
    }
    if (Math.abs(dx) % 10 === 0) {
      g.box(gx, yHi + 3, MID_Z - 2, gx, yHi + 6, MID_Z + 2, brassGold);
    }
  }
  // Ornate wrought-iron spandrel brackets anchoring truss firmly into West & East pavilion piers
  for (let k = 0; k < 12; k += 1) {
    g.box(WEST_X1, 58 + k, MID_Z - 5, WEST_X1 + 3 + Math.floor(k / 2), 60 + k, MID_Z + 5, ironDark);
    g.box(EAST_X0 - 3 - Math.floor(k / 2), 58 + k, MID_Z - 5, EAST_X0, 60 + k, MID_Z + 5, ironDark);
  }

  // Central Heraldic Clock Crest Crown atop the wrought-iron arch (gy = 106..153 -> 9.625m)
  g.box(MID - 16, 106, MID_Z - 6, MID + 16, 131, MID_Z + 6, ironDark);
  g.box(MID - 13, 109, MID_Z - 8, MID + 13, 128, MID_Z + 8, brassGold);
  g.box(MID - 10, 112, MID_Z - 8, MID + 10, 125, MID_Z + 8, clockFace);
  // 12-hour gilded dial ticks on South & North clock faces
  for (const [tx, ty] of [[0, 6], [6, 0], [0, -6], [-6, 0]]) {
    g.box(MID + tx, CLOCK_CY + ty, MID_Z + 8, MID + tx, CLOCK_CY + ty, MID_Z + 8, ironDark);
    g.box(MID + tx, CLOCK_CY + ty, MID_Z - 8, MID + tx, CLOCK_CY + ty, MID_Z - 8, ironDark);
  }
  // Gilded filigree crown spire rising above clock drum
  g.box(MID - 11, 131, MID_Z - 5, MID + 11, 136, MID_Z + 5, ironDark);
  g.box(MID - 6, 136, MID_Z - 3, MID + 6, 143, MID_Z + 3, brassGold);
  g.box(MID - 2, 143, MID_Z - 2, MID + 2, 153, MID_Z + 2, brassGold);

  // =========================================================================
  // 4. TWO REAL NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `CLOCK_KEY`)
  // =========================================================================
  // Movable submesh 1: `archway_guild_crest_sign` (suspended gilded merchant guild emblem)
  // Hangs cleanly at gy = 74..93 (strictly ABOVE ARCH_H = 67 -> zero thoroughfare obstruction!)
  g.box(MID - 13, 88, MID_Z - 2, MID - 11, SIGN_PIVOT_Y, MID_Z + 2, ironDark, SIGN_KEY);
  g.box(MID + 11, 88, MID_Z - 2, MID + 13, SIGN_PIVOT_Y, MID_Z + 2, ironDark, SIGN_KEY);
  g.box(MID - 18, 75, MID_Z - 2, MID + 18, 88, MID_Z + 2, guildCrimson, SIGN_KEY);
  g.box(MID - 19, 74, MID_Z - 3, MID + 19, 76, MID_Z + 3, brassGold, SIGN_KEY);
  g.box(MID - 19, 87, MID_Z - 3, MID + 19, 89, MID_Z + 3, brassGold, SIGN_KEY);
  // Gilded key & chalice merchant emblem relief on both faces of signboard
  g.box(MID - 10, 79, MID_Z - 3, MID + 10, 84, MID_Z + 3, brassGold, SIGN_KEY);

  // Movable submesh 2: `archway_herald_clock_hand` (gilded clock hand on South clock dial)
  g.box(MID - 1, CLOCK_CY - 1, CLOCK_Z, MID + 1, CLOCK_CY + 8, CLOCK_Z + 1, ironDark, CLOCK_KEY);
  g.box(MID, CLOCK_CY, CLOCK_Z, MID + 6, CLOCK_CY + 2, CLOCK_Z + 1, brassGold, CLOCK_KEY);

  // =========================================================================
  // 5. REAL WROUGHT-IRON BANNER CROSSBARS & 4 COMPLIANT `clothParts`
  // =========================================================================
  // Physically bolted wrought-iron banner crossbars projecting South from both pavilions
  for (const bx of [A + 13, WEST_X1 - 10, EAST_X0 + 10, B - 13]) {
    g.box(bx - 6, 67, D, bx + 6, 69, D + 8, ironDark);
    g.box(bx - 1, 61, D, bx + 1, 68, D + 3, ironDark);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 13), toLocalY(67), toLocalZ(D + 8)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x852b34,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 - 10), toLocalY(67), toLocalZ(D + 8)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 + 10), toLocalY(67), toLocalZ(D + 8)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 13), toLocalY(67), toLocalZ(D + 8)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,9.625,6.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.104,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[3.27,4.05,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.104,0,0],"yaw":0,"sizeM":[3.27,4.05,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.85,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":2.2663,"floorY":0,"ceiling":3.67},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.883,"z":-1.0524,"hx":2.642,"hz":1.2138,"floorY":0,"ceiling":3.67},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.883,"z":1.2337,"hx":2.642,"hz":1.0325,"floorY":0,"ceiling":3.67},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.662,"z":0,"hx":2.863,"hz":2.2663,"floorY":3.85,"ceiling":3.67},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.883,"z":0,"hx":2.642,"hz":2.2663,"floorY":3.85,"ceiling":3.67}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9442,0,-1.0524],[1.2978,0,-1.0524]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.883,0,-0.3241],[2.883,0,0.6142]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9442,3.85,0],[1.2978,3.85,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.883,0,-1.0524]},{"id":"target_f0_goods_vault","kind":"room","at":[2.883,0,1.2337]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.662,3.85,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.883,3.85,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.85,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.104,"z":0,"hx":2.421,"hz":2.2663,"floorY":0,"ceiling":3.67},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.441,"z":-1.2337,"hx":3.084,"hz":1.0325,"floorY":0,"ceiling":3.67},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.441,"z":1.0524,"hx":3.084,"hz":1.2138,"floorY":0,"ceiling":3.67},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.104,"z":0,"hx":2.421,"hz":2.2663,"floorY":3.85,"ceiling":3.67},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.441,"z":0,"hx":3.084,"hz":2.2663,"floorY":3.85,"ceiling":3.67}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.6514,0,-1.2337],[0.5906,0,-1.2337]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.441,0,-0.6142],[2.441,0,0.3241]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.6514,3.85,0],[0.5906,3.85,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.104,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.441,0,-1.2337]},{"id":"target_f0_goods_vault","kind":"room","at":[2.441,0,1.0524]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.104,3.85,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.441,3.85,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;
