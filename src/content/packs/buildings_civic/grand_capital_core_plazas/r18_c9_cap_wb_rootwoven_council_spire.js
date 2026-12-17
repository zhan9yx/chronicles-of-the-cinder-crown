/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/r18_c9_cap_wb_rootwoven_council_spire.js
 * Phase 2 Part B (Wave P2R12 Seat 4) Reworked Grand Capital Civic Module:
 * `c9_cap_wb_rootwoven_council_spire` - 盘根议会尖塔
 * (Root-Woven Whitebirch Council Spire).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `rootwoven_spire_crown_vane`: gilded leaf-and-star rotating crown finial atop the
 *         tiered verdigris-copper spire peak (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `rootwoven_spire_chime_bell`: patinated bronze & gold elder council wind-chime bell
 *         suspended inside the South root-arch portico (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided sylvan white-stone & living-root council spire: grounded stepped
 *     plinth flush on Y = 0, 8 sweeping intertwined living-heartwood root buttress piers,
 *     white limestone inlaid octagonal walls, tiered cantilevered verdigris-copper canopy
 *     eaves & viewing galleries, tapered spire needle, and four-sided willow-leaf tall windows.
 *  3. Self-consistent 3-story walkable shell across `spec`, `facadePlan`, `interiorMeta`, and
 *     `furnishingMeta` (`stories: 3`, `floors: 3`, pure empty interior with zero baked elder
 *     thrones, council round-tables, or lecterns).
 *  4. True hollowed unobstructed South grand root-arch portal (`2.50m x 3.25m`) and North
 *     garden portal (`2.00m x 3.00m`), zero blocking glass or colliders, flush ground seating
 *     (`bufMinY === 0`, `groundOffsetY = 0`), zero `waterFeatures`, compliant `glassPanes`
 *     (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_rootwoven_council_spire';

const VS = 0.125; // 125mm voxel scale for towering 3-story sylvan council spire (LOD0 <= 240k)
const GRID_W = 124; // 15.50m width
const GRID_H = 152; // 19.00m height (3-story spire + tiered canopy roof + gilded star crown)
const GRID_D = 124; // 15.50m depth

const CX = 62;
const CZ = 62;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.125 = 4.25m
const FLOOR3 = 64; // Story 2 height = 30 * 0.125 = 3.75m
const PLATE = 92; // Story 3 height = 28 * 0.125 = 3.50m (eave at 11.50m)
const SPIRE_TOP = 136; // Spire needle peak at 17.00m

// Tapered octagonal white-stone council tiers
const R1 = 32;
const R2 = 26;
const R3 = 20;
const A = CX - R1; // 26
const B = CX + R1; // 98
const C = CZ - R1; // 26
const D = CZ + R1; // 98

// Unobstructed ground pointed-arch portals (>= 1.60m wide x >= 2.50m tall)
const SOUTH_DOOR_W = 20; // 2.50m clear width
const SOUTH_DOOR_H = 26; // 3.25m clear height
const NORTH_DOOR_W = 16; // 2.00m clear width
const NORTH_DOOR_H = 24; // 3.00m clear height

// Kinetic submesh anchor coordinates
const CHIME_Y = 35; // High inside South entrance portico arch (clear above 3.25m doorway)
const CHIME_Z = D + 7; // 105

const CROWN_KEY = 'rootwoven_spire_crown_vane';
const CHIME_KEY = 'rootwoven_spire_chime_bell';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 4.25m
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(4); // 3.75m
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(4); // 3.50m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(SOUTH_DOOR_W * VS).toFixed(4),
    height: +(SOUTH_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: SOUTH_DOOR_W,
    heightCells: SOUTH_DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'rootwoven_ground_council_hall',
      name: '一层盘根白石议政大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'sylvan_council_hall',
      walkable: true,
    }),
    Object.freeze({
      id: 'elder_canopy_gallery_hall',
      name: '二层林盟长老典籍回廊厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'sylvan_archive_chamber',
      walkable: true,
    }),
    Object.freeze({
      id: 'starlight_spire_rotunda',
      name: '三层星冠观星议事穹厅',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(4),
      ceilingM: STORY3_M,
      kind: 'starlight_rotunda',
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'rootwoven_council_spire',
  name: '盘根议会尖塔',
  nameEn: 'Root-Woven Whitebirch Council Spire',
  lore: '白桦王都核心广场的精灵盘根三层白石议会尖塔，八道交织巨木盘根支柱托举白石弧墙与层叠青铜翠瓦林冠挑檐，入口拱廊悬青铜长老风铃钟，尖塔顶设鎏金枝叶旋转星冠，室内为纯空三层议会壳体。',
  category: 'building',
  domain: 'grand_capital_core_plazas',
  polityId: 'concord_emerald_bough',
  buildingRole: 'sylvan_council_spire',
  massingTopology: 'tiered_octagonal_spire',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'grand_capital',
    'whitebirch',
    'council_spire',
    'rootwoven',
    'sylvan',
    'p2r12',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 3,
  floors: 3,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_spire_south_main',
      role: 'council_spire_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_spire_north_garden',
      role: 'council_spire_garden_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - 16) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - 3) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - 20) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_crown_vane',
      role: 'spire_star_crown_control',
      part: CROWN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_chime_bell',
      role: 'elder_portico_chime_control',
      part: CHIME_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_spire_south_main',
      kind: 'door',
      socket: 'sock_spire_south_main',
      at: Object.freeze([toLocalX(CX), toLocalY(14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_spire_north_garden',
      kind: 'door',
      socket: 'sock_spire_north_garden',
      at: Object.freeze([toLocalX(CX), toLocalY(13), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'control_crown_vane',
      kind: 'control',
      socket: 'sock_crown_vane',
      at: Object.freeze([toLocalX(CX), toLocalY(SPIRE_TOP + 6), toLocalZ(CZ)]),
      node: CROWN_KEY,
    }),
    Object.freeze({
      id: 'control_chime_bell',
      kind: 'control',
      socket: 'sock_chime_bell',
      at: Object.freeze([toLocalX(CX), toLocalY(CHIME_Y - 3), toLocalZ(CHIME_Z)]),
      node: CHIME_KEY,
    }),
    Object.freeze({
      id: 'text_council_plaque',
      kind: 'text',
      socket: 'sock_spire_south_main',
      at: Object.freeze([toLocalX(CX), toLocalY(SOUTH_DOOR_H + 5), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeWhiteStone(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.93);
  const mid = shadeColorHex(hiHex, 0.97);
  return (_x, y, _z) => {
    const r = y % 10;
    if (r === 0) return seam;
    return Math.floor(y / 10) % 2 === 0 ? hiHex : mid;
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

function fillOctagon(g, cx, cz, y0, y1, rOut, rIn, col, matKey) {
  for (let x = cx - rOut; x <= cx + rOut; x += 1) {
    const dx = x - cx;
    for (let z = cz - rOut; z <= cz + rOut; z += 1) {
      const dz = z - cz;
      if (!inOctagon(dx, dz, rOut)) continue;
      if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
      g.box(x, y0, z, x + 1, y1, z + 1, col, matKey);
    }
  }
}

function carveWillowWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, rootCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 5);
  const zOut = Math.max(zWall, zWall - wallDir * 5);
  // Carve main tall lancet body & pointed willow-leaf crown
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 3, zOut + 2);
  g.clearBox(cx - wHalf + 1, y0 + h - 3, zIn - 1, cx + wHalf, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h - 2, fZ1, rootCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h - 2, fZ1, rootCol);
  // Pointed lancet arch hood
  g.box(cx - wHalf - 1, y0 + h - 2, fZ0, cx + wHalf + 2, y0 + h, fZ1, trimCol);
  g.box(cx - wHalf + 1, y0 + h, fZ0, cx + wHalf, y0 + h + 2, fZ1, trimCol);
  // Slender central willow mullion
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, rootCol);
}

function carveWillowWindowX(g, xWall, y0, cz, wHalf, h, trimCol, rootCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 5);
  const xOut = Math.max(xWall, xWall - wallDir * 5);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf + 1);
  g.clearBox(xIn - 1, y0 + h - 3, cz - wHalf + 1, xOut + 2, y0 + h, cz + wHalf);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, trimCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h - 2, cz - wHalf, rootCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h - 2, cz + wHalf + 3, rootCol);
  g.box(fX0, y0 + h - 2, cz - wHalf - 1, fX1, y0 + h, cz + wHalf + 2, trimCol);
  g.box(fX0, y0 + h, cz - wHalf + 1, fX1, y0 + h + 2, cz + wHalf, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, rootCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthStone = makeWhiteStone(0x9ea59d, 0xb6bdb5);
  const whiteLimestone = makeWhiteStone(0xdcdad1, 0xeeeae0);
  const birchTrim = paint('ashlar', 0xf3efe6);
  const rootDark = 0x513b29;
  const rootWarm = 0x73563c;
  const birchFloor = 0xc5a880;
  const verdigrisMain = 0x3b7b68;
  const verdigrisDeep = 0x2a5c4e;
  const leafMoss = 0x4b7f48;
  const goldLeaf = paint('metal', 0xd8a846);
  const bronzeAged = paint('metal', 0x8f7348);

  // =========================================================================
  // 1. GROUNDED PLINTH & 3-STORY OCTAGONAL WHITE-STONE SPIRE (FLUSH Y = 0)
  // =========================================================================
  // Stepped mossy white-marble plinth (gy = 0..5)
  fillOctagon(g, CX, CZ, 0, 3, R1 + 4, 0, plinthStone);
  fillOctagon(g, CX, CZ, 3, 5, R1 + 2, R1 - 4, birchTrim);

  // Story 1 hollow white-stone octagon (gy = 2..FLOOR2) + flush birch floor deck (topY = 2 -> 0.25m)
  fillOctagon(g, CX, CZ, 2, FLOOR2, R1, R1 - 4, whiteLimestone);
  for (let x = CX - (R1 - 4); x <= CX + (R1 - 4); x += 1) {
    const dx = x - CX;
    for (let z = CZ - (R1 - 4); z <= CZ + (R1 - 4); z += 1) {
      if (inOctagon(dx, z - CZ, R1 - 4)) {
        g.clearBox(x, 2, z, x + 1, 3, z + 1);
      }
    }
  }
  fillOctagon(g, CX, CZ, 0, 1, R1 - 4, 0, birchFloor);

  // Story 2 tapered hollow white-stone octagon (gy = FLOOR2..FLOOR3) + floor deck (topY = 34 -> 4.25m)
  fillOctagon(g, CX, CZ, FLOOR2, FLOOR3, R2, R2 - 4, whiteLimestone);
  fillOctagon(g, CX, CZ, FLOOR2 - 2, FLOOR2 - 1, R2 - 3, 0, birchFloor);

  // Story 3 starlight council rotunda (gy = FLOOR3..PLATE) + floor deck (topY = 64 -> 8.00m)
  fillOctagon(g, CX, CZ, FLOOR3, PLATE, R3, R3 - 3, whiteLimestone);
  fillOctagon(g, CX, CZ, FLOOR3 - 2, FLOOR3 - 1, R3 - 2, 0, birchFloor);

  // =========================================================================
  // 2. EIGHT SWEEPING INTERTWINED LIVING-ROOT BUTTRESS PIERS & CANOPY GALLERIES
  // =========================================================================
  const OCT_DIRS = [
    [1, 0.42], [1, -0.42], [-1, 0.42], [-1, -0.42],
    [0.42, 1], [-0.42, 1], [0.42, -1], [-0.42, -1],
  ];
  for (const [dx, dz] of OCT_DIRS) {
    // Sweeping flared living-root piers rising from plinth (gy = 0..PLATE)
    for (let y = 0; y <= PLATE; y += 4) {
      const rTier = y < FLOOR2 ? R1 + 1 : (y < FLOOR3 ? R2 + 1 : R3 + 1);
      const flare = y < 12 ? Math.round((12 - y) * 0.45) : 0;
      const twist = Math.round(Math.sin(y * 0.14) * 1.4);
      const px = Math.round(CX + dx * (rTier + flare)) + twist;
      const pz = Math.round(CZ + dz * (rTier + flare)) - twist;
      const rCol = (y >> 2) & 1 ? rootDark : rootWarm;
      g.box(px - 2, y, pz - 2, px + 3, y + 4, pz + 3, rCol);
    }
  }

  // Story 2 cantilevered canopy viewing gallery (R_GAL2 = R1 + 3 = 39) & upturned verdigris eave
  const R_GAL2 = R1 + 3;
  fillOctagon(g, CX, CZ, FLOOR2 - 2, FLOOR2, R_GAL2, R2 - 1, rootDark);
  fillOctagon(g, CX, CZ, FLOOR2, FLOOR2 + 2, R_GAL2 + 2, R_GAL2 - 2, verdigrisMain);
  fillOctagon(g, CX, CZ, FLOOR2 + 6, FLOOR2 + 8, R_GAL2 - 1, R_GAL2 - 3, goldLeaf);
  // Gallery perimeter colonnettes
  for (const [dx, dz] of OCT_DIRS) {
    const px = Math.round(CX + dx * (R_GAL2 - 2));
    const pz = Math.round(CZ + dz * (R_GAL2 - 2));
    g.box(px - 1, FLOOR2, pz - 1, px + 2, FLOOR2 + 7, pz + 2, birchTrim);
  }

  // Story 3 cantilevered silver-moon gallery (R_GAL3 = R2 + 3 = 33) & upturned verdigris eave
  const R_GAL3 = R2 + 3;
  fillOctagon(g, CX, CZ, FLOOR3 - 2, FLOOR3, R_GAL3, R3 - 1, rootDark);
  fillOctagon(g, CX, CZ, FLOOR3, FLOOR3 + 2, R_GAL3 + 2, R_GAL3 - 2, verdigrisMain);
  fillOctagon(g, CX, CZ, FLOOR3 + 5, FLOOR3 + 7, R_GAL3 - 1, R_GAL3 - 3, goldLeaf);
  for (const [dx, dz] of OCT_DIRS) {
    const px = Math.round(CX + dx * (R_GAL3 - 2));
    const pz = Math.round(CZ + dz * (R_GAL3 - 2));
    g.box(px - 1, FLOOR3, pz - 1, px + 2, FLOOR3 + 6, pz + 2, birchTrim);
  }

  // Mossy root garlands hugging plinth base
  fillOctagon(g, CX, CZ, 5, 7, R1 + 1, R1, leafMoss);

  // =========================================================================
  // 3. SOUTH ROOT-ARCH PORTICO, UNOBSTRUCTED DOORWAYS & CHIME BELL SUBMESH
  // =========================================================================
  const southHalf = Math.floor(SOUTH_DOOR_W / 2); // 10 -> 2.50m clear width
  const northHalf = Math.floor(NORTH_DOOR_W / 2); // 8 -> 2.00m clear width

  // South projecting root-woven entrance portico framing the grand arch (z = D..D+10)
  const PORT_Z = D + 9;
  g.box(CX - southHalf - 5, 0, D, CX - southHalf - 1, 36, PORT_Z + 2, rootDark);
  g.box(CX + southHalf + 1, 0, D, CX + southHalf + 5, 36, PORT_Z + 2, rootDark);
  // Pointed living-root arch canopy spanning over the South portico (gy = 34..42)
  g.box(CX - southHalf - 6, 34, D - 1, CX + southHalf + 6, 37, PORT_Z + 3, rootWarm);
  g.box(CX - southHalf - 4, 37, D - 1, CX + southHalf + 4, 40, PORT_Z + 2, verdigrisMain);
  g.box(CX - southHalf, 40, D, CX + southHalf, 43, PORT_Z + 1, verdigrisDeep);
  g.box(CX - 4, 43, PORT_Z - 1, CX + 4, 45, PORT_Z + 2, goldLeaf);

  // True hollowed unobstructed South grand doorway (2.50m x 3.25m) & portico walkway
  g.clearBox(CX - southHalf, 2, D - 7, CX + southHalf, 2 + SOUTH_DOOR_H, PORT_Z + 4);
  // Flush white-stone ceremonial threshold step (topY = 2 -> 0.25m)
  g.box(CX - southHalf - 2, 0, D, CX + southHalf + 2, 1, PORT_Z + 5, birchTrim);
  // Carved council plaque above South arch lintel (matches text_council_plaque)
  g.box(CX - 8, 2 + SOUTH_DOOR_H + 1, D + 2, CX + 8, 2 + SOUTH_DOOR_H + 4, D + 4, goldLeaf);

  // True hollowed unobstructed North garden pointed-arch doorway (2.00m x 3.00m)
  g.clearBox(CX - northHalf, 2, C - 6, CX + northHalf, 2 + NORTH_DOOR_H, C + 7);
  g.box(CX - northHalf - 2, 0, C - 2, CX - northHalf, 2 + NORTH_DOOR_H + 2, C + 1, rootDark);
  g.box(CX + northHalf, 0, C - 2, CX + northHalf + 2, 2 + NORTH_DOOR_H + 2, C + 1, rootDark);
  g.box(CX - northHalf - 3, 2 + NORTH_DOOR_H, C - 2, CX + northHalf + 3, 2 + NORTH_DOOR_H + 3, C + 1, birchTrim);
  g.box(CX - northHalf - 2, 0, C - 5, CX + northHalf + 2, 1, C - 1, birchTrim);

  // Movable submesh 2: `rootwoven_spire_chime_bell` (bronze & gold elder council wind-chime bell in portico)
  // Static bronze suspension yoke at top of portico arch
  g.box(CX - 2, CHIME_Y, CHIME_Z - 1, CX + 3, CHIME_Y + 2, CHIME_Z + 2, bronzeAged);
  // Swinging patinated bronze bell body, gold rim & wind-sail clapper (`CHIME_KEY`, gy = 27..35)
  g.box(CX - 1, CHIME_Y - 2, CHIME_Z - 1, CX + 2, CHIME_Y, CHIME_Z + 2, goldLeaf, CHIME_KEY);
  g.box(CX - 3, CHIME_Y - 5, CHIME_Z - 3, CX + 4, CHIME_Y - 2, CHIME_Z + 4, bronzeAged, CHIME_KEY);
  g.box(CX - 4, CHIME_Y - 7, CHIME_Z - 4, CX + 5, CHIME_Y - 5, CHIME_Z + 5, goldLeaf, CHIME_KEY);
  // Hanging resonant chime rods below bell rim (stays clear above 3.25m entrance!)
  g.box(CX - 1, CHIME_Y - 9, CHIME_Z, CX + 1, CHIME_Y - 7, CHIME_Z + 1, goldLeaf, CHIME_KEY);

  // =========================================================================
  // 4. TIERED SYLVAN VERDIGRIS-COPPER SPIRE & GILDED STAR-CROWN VANE
  // =========================================================================
  // Lower flared canopy spire roof (gy = PLATE..112, R = 29 -> 13)
  for (let dy = 0; dy < 20; dy += 2) {
    const t = dy / 20;
    const r = Math.max(11, Math.round(25 - t * 14));
    const col = dy % 4 === 0 ? verdigrisDeep : verdigrisMain;
    fillOctagon(g, CX, CZ, PLATE + dy, PLATE + dy + 2, r, Math.max(0, r - 3), col);
  }
  // Upper starlight lantern drum (gy = 112..120, R = 13) with golden ribs
  fillOctagon(g, CX, CZ, 112, 120, 13, 10, whiteLimestone);
  fillOctagon(g, CX, CZ, 118, 121, 15, 11, goldLeaf);
  // Graceful upper spire needle (gy = 120..SPIRE_TOP = 136, R = 14 -> 2)
  for (let dy = 0; dy < SPIRE_TOP - 120; dy += 2) {
    const t = dy / (SPIRE_TOP - 120);
    const r = Math.max(2, Math.round(12 * (1 - t * 0.84)));
    const col = dy % 4 === 0 ? verdigrisDeep : verdigrisMain;
    fillOctagon(g, CX, CZ, 120 + dy, 122 + dy, r, Math.max(0, r - 2), col);
  }

  // Movable submesh 1: `rootwoven_spire_crown_vane` (gilded leaf-and-star rotating crown finial)
  const cY = SPIRE_TOP;
  g.box(CX - 1, cY, CZ - 1, CX + 2, cY + 13, CZ + 2, goldLeaf, CROWN_KEY);
  // Four gilded sylvan leaf-star vanes radiating from spire spindle
  for (const [vx, vz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let k = 2; k <= 8; k += 1) {
      const lx = CX + vx * k;
      const lz = CZ + vz * k;
      const ly = cY + 3 + Math.round(k * 0.6);
      g.box(lx - 1, ly, lz - 1, lx + 2, ly + 3, lz + 2, k >= 6 ? goldLeaf : bronzeAged, CROWN_KEY);
    }
  }
  // Crown starlight diamond finial at very tip (gy = 147..151)
  g.box(CX - 2, cY + 10, CZ - 2, CX + 3, cY + 12, CZ + 3, goldLeaf, CROWN_KEY);
  g.box(CX - 1, cY + 12, CZ - 1, CX + 2, cY + 15, CZ + 2, birchTrim, CROWN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED WILLOW-LEAF TALL WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // Story 1 West & East cardinal tall willow-leaf windows
  for (const wz of [CZ - 10, CZ + 10]) {
    carveWillowWindowX(g, A, 9, wz, 4, 16, birchTrim, rootDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(17), toLocalZ(wz)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8fd6c0,
      opacity: 0.42,
    }));
    carveWillowWindowX(g, B, 9, wz, 4, 16, birchTrim, rootDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(17), toLocalZ(wz)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8fd6c0,
      opacity: 0.42,
    }));
  }

  // Story 2 four-sided willow-leaf windows (South, North, West, East)
  carveWillowWindowZ(g, CX, FLOOR2 + 8, CZ + R2, 5, 16, birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR2 + 16), toLocalZ(CZ + R2 - 1)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowZ(g, CX, FLOOR2 + 8, CZ - R2, 5, 16, birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR2 + 16), toLocalZ(CZ - R2 + 1)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX - R2, FLOOR2 + 8, CZ, 5, 16, birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - R2 + 1), toLocalY(FLOOR2 + 16), toLocalZ(CZ)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX + R2, FLOOR2 + 8, CZ, 5, 16, birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + R2 - 1), toLocalY(FLOOR2 + 16), toLocalZ(CZ)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));

  // Story 3 four-sided starlight rotunda willow-leaf windows
  carveWillowWindowZ(g, CX, FLOOR3 + 7, CZ + R3, 4, 15, birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR3 + 14), toLocalZ(CZ + R3 - 1)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowZ(g, CX, FLOOR3 + 7, CZ - R3, 4, 15, birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR3 + 14), toLocalZ(CZ - R3 + 1)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX - R3, FLOOR3 + 7, CZ, 4, 15, birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - R3 + 1), toLocalY(FLOOR3 + 14), toLocalZ(CZ)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX + R3, FLOOR3 + 7, CZ, 4, 15, birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + R3 - 1), toLocalY(FLOOR3 + 14), toLocalZ(CZ)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));

  // Continuous LOD0/LOD1-walkable interior staircases (rise=2, run=2, width=8, even-aligned)
  // 1F (topY=2) -> 2F (topY=34): straight flight along West rotunda (x=50..57, z=79..48, 16 steps)
  g.clearBox(48, FLOOR2 - 2, 48, 59, FLOOR3 - 3, 81);
  for (let s = 0; s < 16; s += 1) {
    const zLo = 78 - s * 2;
    const zHi = zLo + 1;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(48, yTop, zLo, 59, Math.min(FLOOR3 - 3, yTop + 18), zHi);
    g.box(50, yBot, zLo, 57, yTop - 1, zHi, birchFloor);
  }

  // 2F (topY=34) -> 3F (topY=64): L-stair in East-North rotunda (15 steps total)
  // Flight 2A (East, x=64..71, z=75..58, 9 steps: 36..52)
  g.clearBox(62, FLOOR3 - 2, 50, 73, PLATE - 2, 77);
  for (let s = 0; s < 9; s += 1) {
    const zLo = 74 - s * 2;
    const zHi = zLo + 1;
    const yTop = 36 + s * 2;
    const yBot = Math.max(FLOOR2 - 2, yTop - 3);
    g.clearBox(62, yTop, zLo, 73, Math.min(PLATE - 2, yTop + 18), zHi);
    g.box(64, yBot, zLo, 71, yTop - 1, zHi, birchFloor);
  }
  // Mid-landing 2 (x=64..71, z=50..57, topY=52)
  g.clearBox(62, 52, 48, 73, PLATE - 2, 59);
  g.box(64, 50, 50, 71, 51, 57, birchFloor);
  g.box(70, FLOOR2, 50, 71, 49, 51, rootDark);
  // Flight 2B (North, z=50..57, x=63..52, 6 steps: 54..64)
  g.clearBox(50, FLOOR3 - 2, 48, 63, PLATE - 2, 59);
  for (let s = 0; s < 6; s += 1) {
    const xLo = 62 - s * 2;
    const xHi = xLo + 1;
    const yTop = 54 + s * 2;
    const yBot = yTop - 3;
    g.clearBox(xLo, yTop, 48, xHi, Math.min(PLATE - 2, yTop + 18), 59);
    g.box(xLo, yBot, 50, xHi, yTop - 1, 57, birchFloor);
  }

  // Warm emissive portal, 2F/3F tier & exterior wall lanterns (strictly inside bbox)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038);
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [CX - southHalf - 3, 22, PORT_Z + 3, 0, 1],
    [CX + southHalf + 3, 22, PORT_Z + 3, 0, 1],
    [CX - 10, FLOOR2 + 16, CZ + R2 + 3, 0, 1],
    [CX + 10, FLOOR2 + 16, CZ + R2 + 3, 0, 1],
    [CX - 10, FLOOR2 + 16, CZ - R2 - 3, 0, -1],
    [CX + 10, FLOOR2 + 16, CZ - R2 - 3, 0, -1],
    [CX + R2 + 3, FLOOR2 + 16, CZ - 10, 1, 0],
    [CX + R2 + 6, FLOOR2 + 16, CZ + 10, 1, 0],
    [CX - R2 - 3, FLOOR2 + 16, CZ - 10, -1, 0],
    [CX - R2 - 3, FLOOR2 + 16, CZ + 10, -1, 0],
    [CX - 8, FLOOR3 + 14, CZ + R3 + 3, 0, 1],
    [CX + 8, FLOOR3 + 14, CZ + R3 + 6, 0, 1],
    [CX + R3 + 3, FLOOR3 + 14, CZ - 8, 1, 0],
    [CX + R3 + 3, FLOOR3 + 14, CZ + 8, 1, 0],
    [CX - R3 - 3, FLOOR3 + 14, CZ - 8, -1, 0],
    [CX + 8, FLOOR3 + 14, CZ - R3 - 3, 0, -1],
    [CX + R1 + 3, 18, CZ, 1, 0],
    [CX - R1 - 3, 18, CZ, -1, 0],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Sylvan verdant & gold ceremonial council banners (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(CX - southHalf - 3), toLocalY(33), toLocalZ(PORT_Z + 3)]),
      size: Object.freeze([0.80, 2.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2f6b4b,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX + southHalf + 3), toLocalY(33), toLocalZ(PORT_Z + 3)]),
      size: Object.freeze([0.80, 2.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2f6b4b,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX - 14), toLocalY(FLOOR2 + 5), toLocalZ(CZ + R_GAL2 + 1)]),
      size: Object.freeze([0.75, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX + 14), toLocalY(FLOOR2 + 5), toLocalZ(CZ + R_GAL2 + 1)]),
      size: Object.freeze([0.75, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.0,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: CROWN_KEY,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(cY), toLocalZ(CZ)]),
      amplitude: 3.1416,
      speed: 0.32,
    }),
    Object.freeze({
      node: CHIME_KEY,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(CHIME_Y), toLocalZ(CHIME_Z)]),
      amplitude: 0.22,
      speed: 0.72,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.18,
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
      if (buf && (buf.materialKey === CROWN_KEY || buf.materialKey === CHIME_KEY)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
  }

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
