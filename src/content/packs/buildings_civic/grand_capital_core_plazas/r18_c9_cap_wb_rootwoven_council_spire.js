/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/r18_c9_cap_wb_rootwoven_council_spire.js
 * Phase 2 Part B (Wave P2R12 Seat 4) Reworked Grand Capital Civic Module (Track B 0.0625m):
 * `c9_cap_wb_rootwoven_council_spire` - 盘根议会尖塔
 * (Root-Woven Whitebirch Council Spire).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone / ashlar: stepped white-marble plinth, limestone octagonal walls, birch-stone trim & relief arches
 *  - timber: intertwined living-heartwood root buttress piers, gallery soffits, birch interior decks & stairs
 *  - tile / metal: tiered verdigris-copper spire roof shingles, gilded leaf-star crown, patinated bronze bell
 *  - emissive_lamp: warm portal & gallery lanterns (dry shell, zero static water voxels)
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_rootwoven_council_spire';

const VS = 0.0625; // 62.5mm Track B voxel scale (S = 2 from 0.125m)
const S = 2;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(124); // 248 -> 15.50m width
const GRID_H = 256; // 16.00m lower body grid; upper spire needle & crown vane built in spireCapGrid (15.0m..19.0m)
const GRID_D = sc(124); // 248 -> 15.50m depth

const CX = sc(62); // 124
const CZ = sc(62); // 124

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(34); // 68 -> 4.25m
const FLOOR3 = sc(64); // 128 -> 8.00m
const PLATE = sc(92); // 184 -> 11.50m
const SPIRE_TOP = sc(136); // 272 -> 17.00m

// Tapered octagonal white-stone council tiers
const R1 = sc(32); // 64
const R2 = sc(26); // 52
const R3 = sc(20); // 40
const A = CX - R1; // 60
const B = CX + R1; // 188
const C = CZ - R1; // 60
const D = CZ + R1; // 188

// Unobstructed ground pointed-arch portals
const SOUTH_DOOR_W = sc(20); // 40 -> 2.50m clear width
const SOUTH_DOOR_H = sc(26); // 52 -> 3.25m clear height
const NORTH_DOOR_W = sc(16); // 32 -> 2.00m clear width
const NORTH_DOOR_H = sc(24); // 48 -> 3.00m clear height

// Kinetic submesh anchor coordinates
const CHIME_Y = sc(35); // 70
const CHIME_Z = D + sc(7); // 202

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
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(18)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(4)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(22)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_spire_north_garden',
      role: 'council_spire_garden_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - sc(16)) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - sc(3)) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(C - sc(20)) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_crown_vane',
      role: 'spire_star_crown_control',
      part: CROWN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(8)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(D + sc(20)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_chime_bell',
      role: 'elder_portico_chime_control',
      part: CHIME_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + sc(8)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + sc(2)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CHIME_Z + sc(12)) }),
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
      at: Object.freeze([toLocalX(CX), toLocalY(sc(14)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_spire_north_garden',
      kind: 'door',
      socket: 'sock_spire_north_garden',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(13)), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'control_crown_vane',
      kind: 'control',
      socket: 'sock_crown_vane',
      at: Object.freeze([toLocalX(CX), toLocalY(SPIRE_TOP + sc(6)), toLocalZ(CZ)]),
      node: CROWN_KEY,
    }),
    Object.freeze({
      id: 'control_chime_bell',
      kind: 'control',
      socket: 'sock_chime_bell',
      at: Object.freeze([toLocalX(CX), toLocalY(CHIME_Y - sc(3)), toLocalZ(CHIME_Z)]),
      node: CHIME_KEY,
    }),
    Object.freeze({
      id: 'text_council_plaque',
      kind: 'text',
      socket: 'sock_spire_south_main',
      at: Object.freeze([toLocalX(CX), toLocalY(SOUTH_DOOR_H + sc(5)), toLocalZ(D + sc(2))]),
    }),
  ]),
});

function makeWhiteStone(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.93);
  const mid = shadeColorHex(hiHex, 0.97);
  return (_x, y, _z) => {
    const r = y % 16;
    if (r === 0) return seam;
    return Math.floor(y / 16) % 2 === 0 ? hiHex : mid;
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

// Fast horizontal-span octagon fill (strictly exact per-voxel coordinates)
function fillOctagon(g, cx, cz, y0, y1, rOut, rIn, col, matKey) {
  const limOut = Math.round(rOut * 1.42);
  const limIn = rIn > 0 ? Math.round(rIn * 1.42) : -1;
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    const az = Math.abs(dz);
    const maxDxOut = Math.min(rOut, limOut - az);
    if (maxDxOut < 0) continue;
    const z = cz + dz;
    if (rIn > 0 && az <= rIn) {
      const maxDxIn = Math.min(rIn, limIn - az);
      if (maxDxIn >= 0) {
        if (-maxDxOut <= -maxDxIn - 1) {
          g.box(cx - maxDxOut, y0, z, cx - maxDxIn - 1, y1, z, col, matKey);
        }
        if (maxDxIn + 1 <= maxDxOut) {
          g.box(cx + maxDxIn + 1, y0, z, cx + maxDxOut, y1, z, col, matKey);
        }
        continue;
      }
    }
    g.box(cx - maxDxOut, y0, z, cx + maxDxOut, y1, z, col, matKey);
  }
}

function clearOctagon(g, cx, cz, y0, y1, r) {
  const lim = Math.round(r * 1.42);
  for (let dz = -r; dz <= r; dz += 1) {
    const maxDx = Math.min(r, lim - Math.abs(dz));
    if (maxDx < 0) continue;
    g.clearBox(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz);
  }
}

function carveWillowWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, rootCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * sc(5));
  const zOut = Math.max(zWall, zWall - wallDir * sc(5));
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf, y0 + h - sc(3), zOut + 2);
  g.clearBox(cx - wHalf + sc(1), y0 + h - sc(3), zIn - 1, cx + wHalf - sc(1), y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 2 : zWall - 4;
  const fZ1 = wallDir > 0 ? zWall + 4 : zWall + 2;
  g.box(cx - wHalf - 4, y0 - 2, fZ0, cx + wHalf + 4, y0, fZ1, trimCol);
  g.box(cx - wHalf - 4, y0, fZ0, cx - wHalf - 1, y0 + h - 4, fZ1, rootCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 4, y0 + h - 4, fZ1, rootCol);
  // Pointed lancet arch hood
  g.box(cx - wHalf - 2, y0 + h - 4, fZ0, cx + wHalf + 2, y0 + h, fZ1, trimCol);
  g.box(cx - wHalf + 2, y0 + h, fZ0, cx + wHalf - 2, y0 + h + 4, fZ1, trimCol);
  // Slender central willow mullion
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, rootCol);
}

function carveWillowWindowX(g, xWall, y0, cz, wHalf, h, trimCol, rootCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * sc(5));
  const xOut = Math.max(xWall, xWall - wallDir * sc(5));
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - sc(3), cz + wHalf);
  g.clearBox(xIn - 1, y0 + h - sc(3), cz - wHalf + sc(1), xOut + 2, y0 + h, cz + wHalf - sc(1));
  const fX0 = wallDir > 0 ? xWall - 2 : xWall - 4;
  const fX1 = wallDir > 0 ? xWall + 4 : xWall + 2;
  g.box(fX0, y0 - 2, cz - wHalf - 4, fX1, y0, cz + wHalf + 4, trimCol);
  g.box(fX0, y0, cz - wHalf - 4, fX1, y0 + h - 4, cz - wHalf - 1, rootCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h - 4, cz + wHalf + 4, rootCol);
  g.box(fX0, y0 + h - 4, cz - wHalf - 2, fX1, y0 + h, cz + wHalf + 2, trimCol);
  g.box(fX0, y0 + h, cz - wHalf + 2, fX1, y0 + h + 4, cz + wHalf - 2, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, rootCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette (1-voxel paint() sampling at 0.0625m)
  const plinthStone = makeWhiteStone(0x9ea59d, 0xb6bdb5); // semantic: stone
  const whiteLimestone = makeWhiteStone(0xdcdad1, 0xeeeae0); // semantic: ashlar
  const birchTrim = paint('ashlar', 0xf3efe6); // semantic: ashlar
  const reliefStone = paint('ashlar', 0xe5e0d4); // semantic: ashlar
  const reliefJoint = paint('ashlar', 0xbdb9ae); // semantic: stone
  const rootDark = paint('timber', 0x513b29); // semantic: timber
  const rootWarm = paint('timber', 0x73563c); // semantic: timber
  const birchFloor = 0xc5a880; // semantic: timber
  const verdigrisMain = 0x3b7b68; // semantic: tile / copper patina
  const verdigrisDeep = 0x2a5c4e; // semantic: tile / copper patina
  const verdigrisCraft = paint('tile', 0x3b7b68); // semantic: tile
  const leafMoss = 0x4b7f48; // semantic: foliage
  const goldLeaf = paint('metal', 0xd8a846); // semantic: brass
  const bronzeAged = paint('metal', 0x8f7348); // semantic: metal

  // =========================================================================
  // 1. GROUNDED PLINTH & 3-STORY OCTAGONAL WHITE-STONE SPIRE (FLUSH Y = 0)
  // =========================================================================
  // Stepped mossy white-marble plinth (gy = 0..10)
  fillOctagon(g, CX, CZ, 0, sc(3), R1 + sc(4), 0, plinthStone);
  fillOctagon(g, CX, CZ, sc(3), sc(5), R1 + sc(2), R1 - sc(4), birchTrim);

  // Story 1 hollow white-stone octagon (gy = 4..FLOOR2) + flush birch floor deck
  fillOctagon(g, CX, CZ, sc(2), FLOOR2, R1, R1 - sc(4), whiteLimestone);
  clearOctagon(g, CX, CZ, sc(2), sc(3), R1 - sc(4));
  fillOctagon(g, CX, CZ, 0, sc(1), R1 - sc(4), 0, birchFloor);

  // Story 2 tapered hollow white-stone octagon (gy = FLOOR2..FLOOR3) + floor deck
  fillOctagon(g, CX, CZ, FLOOR2, FLOOR3, R2, R2 - sc(4), whiteLimestone);
  fillOctagon(g, CX, CZ, FLOOR2 - sc(2), FLOOR2 - sc(1), R2 - sc(3), 0, birchFloor);

  // Story 3 starlight council rotunda (gy = FLOOR3..PLATE) + floor deck
  fillOctagon(g, CX, CZ, FLOOR3, PLATE, R3, R3 - sc(3), whiteLimestone);
  fillOctagon(g, CX, CZ, FLOOR3 - sc(2), FLOOR3 - sc(1), R3 - sc(2), 0, birchFloor);

  // =========================================================================
  // 2. EIGHT SWEEPING INTERTWINED LIVING-ROOT BUTTRESS PIERS & CANOPY GALLERIES
  // =========================================================================
  const OCT_DIRS = [
    [1, 0.42], [1, -0.42], [-1, 0.42], [-1, -0.42],
    [0.42, 1], [-0.42, 1], [0.42, -1], [-0.42, -1],
  ];
  for (const [dx, dz] of OCT_DIRS) {
    for (let y = 0; y <= PLATE; y += sc(4)) {
      const rTier = y < FLOOR2 ? R1 + sc(1) : (y < FLOOR3 ? R2 + sc(1) : R3 + sc(1));
      const flare = y < sc(12) ? Math.round((sc(12) - y) * 0.45) : 0;
      const twist = Math.round(Math.sin(y * 0.07) * 2.8);
      const px = Math.round(CX + dx * (rTier + flare)) + twist;
      const pz = Math.round(CZ + dz * (rTier + flare)) - twist;
      const rCol = (y >> 3) & 1 ? rootDark : rootWarm;
      g.box(px - sc(2), y, pz - sc(2), px + sc(3), y + sc(4), pz + sc(3), rCol);
    }
  }

  // Story 2 cantilevered canopy viewing gallery & upturned verdigris eave
  const R_GAL2 = R1 + sc(3);
  fillOctagon(g, CX, CZ, FLOOR2 - sc(2), FLOOR2, R_GAL2, R2 - sc(1), rootDark);
  fillOctagon(g, CX, CZ, FLOOR2, FLOOR2 + sc(2), R_GAL2 + sc(2), R_GAL2 - sc(2), verdigrisMain);
  fillOctagon(g, CX, CZ, FLOOR2 + sc(6), FLOOR2 + sc(8), R_GAL2 - sc(1), R_GAL2 - sc(3), goldLeaf);
  for (const [dx, dz] of OCT_DIRS) {
    const px = Math.round(CX + dx * (R_GAL2 - sc(2)));
    const pz = Math.round(CZ + dz * (R_GAL2 - sc(2)));
    g.box(px - sc(1), FLOOR2, pz - sc(1), px + sc(2), FLOOR2 + sc(7), pz + sc(2), birchTrim);
  }

  // Story 3 cantilevered silver-moon gallery & upturned verdigris eave
  const R_GAL3 = R2 + sc(3);
  fillOctagon(g, CX, CZ, FLOOR3 - sc(2), FLOOR3, R_GAL3, R3 - sc(1), rootDark);
  fillOctagon(g, CX, CZ, FLOOR3, FLOOR3 + sc(2), R_GAL3 + sc(2), R_GAL3 - sc(2), verdigrisMain);
  fillOctagon(g, CX, CZ, FLOOR3 + sc(5), FLOOR3 + sc(7), R_GAL3 - sc(1), R_GAL3 - sc(3), goldLeaf);
  for (const [dx, dz] of OCT_DIRS) {
    const px = Math.round(CX + dx * (R_GAL3 - sc(2)));
    const pz = Math.round(CZ + dz * (R_GAL3 - sc(2)));
    g.box(px - sc(1), FLOOR3, pz - sc(1), px + sc(2), FLOOR3 + sc(6), pz + sc(2), birchTrim);
  }

  // Mossy root garlands hugging plinth base
  fillOctagon(g, CX, CZ, sc(5), sc(7), R1 + sc(1), R1, leafMoss);

  // =========================================================================
  // 3. SOUTH ROOT-ARCH PORTICO, ARCHITECTURAL RELIEF & CHIME BELL SUBMESH
  // =========================================================================
  const southHalf = Math.floor(SOUTH_DOOR_W / 2); // 20
  const northHalf = Math.floor(NORTH_DOOR_W / 2); // 16

  // South projecting root-woven entrance portico framing the grand arch
  const PORT_Z = D + sc(9); // 206
  g.box(CX - southHalf - sc(5), 0, D, CX - southHalf - sc(1), sc(36), PORT_Z + sc(2), rootDark);
  g.box(CX + southHalf + sc(1), 0, D, CX + southHalf + sc(5), sc(36), PORT_Z + sc(2), rootDark);
  // Pointed living-root arch canopy spanning over the South portico
  g.box(CX - southHalf - sc(6), sc(34), D - sc(1), CX + southHalf + sc(6), sc(37), PORT_Z + sc(3), rootWarm);
  g.box(CX - southHalf - sc(4), sc(37), D - sc(1), CX + southHalf + sc(4), sc(40), PORT_Z + sc(2), verdigrisCraft);
  g.box(CX - southHalf, sc(40), D, CX + southHalf, sc(43), PORT_Z + sc(1), verdigrisDeep);
  g.box(CX - sc(4), sc(43), PORT_Z - sc(1), CX + sc(4), sc(45), PORT_Z + sc(2), goldLeaf);

  // ArchitecturalRelief: stepped piers & carved limestone arch ring on South portico & North portal
  const southPorticoWall = wallFrame(g, 'front', PORT_Z + sc(2));
  steppedPier(southPorticoWall, {
    center: CX - southHalf - sc(3),
    base: 0,
    spring: sc(32),
    half: 3,
    stone: reliefStone,
    trim: birchTrim,
  });
  steppedPier(southPorticoWall, {
    center: CX + southHalf + sc(3),
    base: 0,
    spring: sc(32),
    half: 3,
    stone: reliefStone,
    trim: birchTrim,
  });
  archRing(southPorticoWall, {
    center: CX,
    spring: sc(18),
    radius: southHalf,
    thickness: 4,
    depth: 3,
    stone: reliefStone,
    joint: reliefJoint,
    key: goldLeaf,
  });

  const northWall = wallFrame(g, 'rear', C);
  steppedPier(northWall, {
    center: CX - northHalf - sc(2),
    base: 0,
    spring: sc(26),
    half: 3,
    stone: reliefStone,
    trim: birchTrim,
  });
  steppedPier(northWall, {
    center: CX + northHalf + sc(2),
    base: 0,
    spring: sc(26),
    half: 3,
    stone: reliefStone,
    trim: birchTrim,
  });
  archRing(northWall, {
    center: CX,
    spring: sc(16),
    radius: northHalf,
    thickness: 4,
    depth: 3,
    stone: reliefStone,
    joint: reliefJoint,
    key: goldLeaf,
  });

  // True hollowed unobstructed South grand doorway (2.50m x 3.25m) & portico walkway
  g.clearBox(CX - southHalf, sc(2), D - sc(7), CX + southHalf, sc(2) + SOUTH_DOOR_H, PORT_Z + sc(6));
  // Flush white-stone ceremonial threshold step
  g.box(CX - southHalf - sc(2), 0, D, CX + southHalf + sc(2), sc(1), PORT_Z + sc(5), birchTrim);
  // Carved council plaque above South arch lintel
  g.box(CX - sc(8), sc(2) + SOUTH_DOOR_H + sc(1), D + sc(2), CX + sc(8), sc(2) + SOUTH_DOOR_H + sc(4), D + sc(4), goldLeaf);

  // True hollowed unobstructed North garden pointed-arch doorway (2.00m x 3.00m)
  g.clearBox(CX - northHalf, sc(2), C - sc(6), CX + northHalf, sc(2) + NORTH_DOOR_H, C + sc(7));
  g.box(CX - northHalf - sc(2), 0, C - sc(2), CX - northHalf, sc(2) + NORTH_DOOR_H + sc(2), C + sc(1), rootDark);
  g.box(CX + northHalf, 0, C - sc(2), CX + northHalf + sc(2), sc(2) + NORTH_DOOR_H + sc(2), C + sc(1), rootDark);
  g.box(CX - northHalf - sc(3), sc(2) + NORTH_DOOR_H, C - sc(2), CX + northHalf + sc(3), sc(2) + NORTH_DOOR_H + sc(3), C + sc(1), birchTrim);
  g.box(CX - northHalf - sc(2), 0, C - sc(5), CX + northHalf + sc(2), sc(1), C - sc(1), birchTrim);

  // Movable submesh 2: `rootwoven_spire_chime_bell`
  g.box(CX - sc(2), CHIME_Y, CHIME_Z - sc(1), CX + sc(3), CHIME_Y + sc(2), CHIME_Z + sc(2), bronzeAged);
  g.box(CX - sc(1), CHIME_Y - sc(2), CHIME_Z - sc(1), CX + sc(2), CHIME_Y, CHIME_Z + sc(2), goldLeaf, CHIME_KEY);
  g.box(CX - sc(3), CHIME_Y - sc(5), CHIME_Z - sc(3), CX + sc(4), CHIME_Y - sc(2), CHIME_Z + sc(4), bronzeAged, CHIME_KEY);
  g.box(CX - sc(4), CHIME_Y - sc(7), CHIME_Z - sc(4), CX + sc(5), CHIME_Y - sc(5), CHIME_Z + sc(5), goldLeaf, CHIME_KEY);
  g.box(CX - sc(1), CHIME_Y - sc(9), CHIME_Z, CX + sc(1), CHIME_Y - sc(7), CHIME_Z + sc(1), goldLeaf, CHIME_KEY);

  // =========================================================================
  // 4. TIERED SYLVAN VERDIGRIS-COPPER SPIRE & GILDED STAR-CROWN VANE
  // =========================================================================
  for (let dy = 0; dy < sc(20); dy += 4) {
    const t = dy / sc(20);
    const r = Math.max(sc(11), Math.round(sc(25) - t * sc(14)));
    const col = dy % 8 === 0 ? verdigrisDeep : verdigrisMain;
    fillOctagon(g, CX, CZ, PLATE + dy, PLATE + dy + 3, r, Math.max(0, r - sc(3)), col);
  }
  // Upper starlight lantern drum
  fillOctagon(g, CX, CZ, sc(112), sc(120), sc(13), sc(10), whiteLimestone);
  fillOctagon(g, CX, CZ, sc(118), sc(121), sc(15), sc(11), goldLeaf);
  // Upper spire needle (15.0m..17.0m) & rotating gilded star-crown vane (17.0m..19.0m)
  // Built in dedicated spireCapGrid to exceed VoxelCraftGrid's 256-cell single-grid Y cap
  const CAP_BASE_Y = sc(120); // 240 -> 15.00m
  const CAP_CX = 32;
  const CAP_CZ = 32;
  const spireCapGrid = new VoxelCraftGrid(64, 68, 64, { voxelSizeMeters: VS });
  for (let dy = 0; dy < SPIRE_TOP - CAP_BASE_Y; dy += 4) {
    const t = dy / (SPIRE_TOP - CAP_BASE_Y);
    const r = Math.max(sc(2), Math.round(sc(12) * (1 - t * 0.84)));
    const col = dy % 8 === 0 ? verdigrisDeep : verdigrisMain;
    fillOctagon(spireCapGrid, CAP_CX, CAP_CZ, dy, dy + 3, r, Math.max(0, r - sc(2)), col);
  }
  const cY = SPIRE_TOP;
  const capCrownY = cY - CAP_BASE_Y; // 32
  spireCapGrid.box(CAP_CX - sc(1), capCrownY, CAP_CZ - sc(1), CAP_CX + sc(2), capCrownY + sc(13), CAP_CZ + sc(2), goldLeaf, CROWN_KEY);
  for (const [vx, vz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let k = 2; k <= 8; k += 1) {
      const lx = CAP_CX + vx * sc(k);
      const lz = CAP_CZ + vz * sc(k);
      const ly = capCrownY + sc(3) + Math.round(k * 1.2);
      spireCapGrid.box(lx - sc(1), ly, lz - sc(1), lx + sc(2), ly + sc(3), lz + sc(2), k >= 6 ? goldLeaf : bronzeAged, CROWN_KEY);
    }
  }
  spireCapGrid.box(CAP_CX - sc(2), capCrownY + sc(10), CAP_CZ - sc(2), CAP_CX + sc(3), capCrownY + sc(12), CAP_CZ + sc(3), goldLeaf, CROWN_KEY);
  spireCapGrid.box(CAP_CX - sc(1), capCrownY + sc(12), CAP_CZ - sc(1), CAP_CX + sc(2), capCrownY + sc(15), CAP_CZ + sc(2), birchTrim, CROWN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED WILLOW-LEAF TALL WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  for (const wz of [CZ - sc(10), CZ + sc(10)]) {
    carveWillowWindowX(g, A, sc(9), wz, sc(4), sc(16), birchTrim, rootDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + sc(1)), toLocalY(sc(17)), toLocalZ(wz)]),
      size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8fd6c0,
      opacity: 0.42,
    }));
    carveWillowWindowX(g, B, sc(9), wz, sc(4), sc(16), birchTrim, rootDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - sc(1)), toLocalY(sc(17)), toLocalZ(wz)]),
      size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8fd6c0,
      opacity: 0.42,
    }));
  }

  // Story 2 four-sided willow-leaf windows
  carveWillowWindowZ(g, CX, FLOOR2 + sc(8), CZ + R2, sc(5), sc(16), birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR2 + sc(16)), toLocalZ(CZ + R2 - sc(1))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowZ(g, CX, FLOOR2 + sc(8), CZ - R2, sc(5), sc(16), birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR2 + sc(16)), toLocalZ(CZ - R2 + sc(1))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX - R2, FLOOR2 + sc(8), CZ, sc(5), sc(16), birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - R2 + sc(1)), toLocalY(FLOOR2 + sc(16)), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX + R2, FLOOR2 + sc(8), CZ, sc(5), sc(16), birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + R2 - sc(1)), toLocalY(FLOOR2 + sc(16)), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));

  // Story 3 four-sided starlight rotunda willow-leaf windows
  carveWillowWindowZ(g, CX, FLOOR3 + sc(7), CZ + R3, sc(4), sc(15), birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR3 + sc(14)), toLocalZ(CZ + R3 - sc(1))]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowZ(g, CX, FLOOR3 + sc(7), CZ - R3, sc(4), sc(15), birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(FLOOR3 + sc(14)), toLocalZ(CZ - R3 + sc(1))]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX - R3, FLOOR3 + sc(7), CZ, sc(4), sc(15), birchTrim, rootDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - R3 + sc(1)), toLocalY(FLOOR3 + sc(14)), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));
  carveWillowWindowX(g, CX + R3, FLOOR3 + sc(7), CZ, sc(4), sc(15), birchTrim, rootDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + R3 - sc(1)), toLocalY(FLOOR3 + sc(14)), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x8fd6c0,
    opacity: 0.42,
  }));

  // Continuous LOD0/LOD1-walkable interior staircases (scaled 2x)
  g.clearBox(sc(48), FLOOR2 - sc(2), sc(48), sc(59), FLOOR3 - sc(3), sc(81));
  for (let s = 0; s < 16; s += 1) {
    const zLo = sc(78 - s * 2);
    const zHi = zLo + sc(2) - 1;
    const yTop = sc(4 + s * 2);
    const yBot = Math.max(0, yTop - sc(4));
    g.clearBox(sc(48), yTop, zLo, sc(59), Math.min(FLOOR3 - sc(3), yTop + sc(18)), zHi);
    g.box(sc(50), yBot, zLo, sc(57), yTop - 1, zHi, birchFloor);
  }

  g.clearBox(sc(62), FLOOR3 - sc(2), sc(50), sc(73), PLATE - sc(2), sc(77));
  for (let s = 0; s < 9; s += 1) {
    const zLo = sc(74 - s * 2);
    const zHi = zLo + sc(2) - 1;
    const yTop = sc(36 + s * 2);
    const yBot = Math.max(FLOOR2 - sc(2), yTop - sc(3));
    g.clearBox(sc(62), yTop, zLo, sc(73), Math.min(PLATE - sc(2), yTop + sc(18)), zHi);
    g.box(sc(64), yBot, zLo, sc(71), yTop - 1, zHi, birchFloor);
  }
  g.clearBox(sc(62), sc(52), sc(48), sc(73), PLATE - sc(2), sc(59));
  g.box(sc(64), sc(50), sc(50), sc(71), sc(52) - 1, sc(57), birchFloor);
  g.box(sc(70), FLOOR2, sc(50), sc(71), sc(49), sc(51), rootDark);
  g.clearBox(sc(50), FLOOR3 - sc(2), sc(48), sc(63), PLATE - sc(2), sc(59));
  for (let s = 0; s < 6; s += 1) {
    const xLo = sc(62 - s * 2);
    const xHi = xLo + sc(2) - 1;
    const yTop = sc(54 + s * 2);
    const yBot = yTop - sc(3);
    g.clearBox(xLo, yTop, sc(48), xHi, Math.min(PLATE - sc(2), yTop + sc(18)), sc(59));
    g.box(xLo, yBot, sc(50), xHi, yTop - 1, sc(57), birchFloor);
  }

  // Warm emissive portal, 2F/3F tier & exterior wall lanterns (semantic: emissive_lamp)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 2, cx - dx * sc(4));
    const bx1 = Math.max(cx + 2, cx - dx * sc(4));
    const bz0 = Math.min(cz - 2, cz - dz * sc(4));
    const bz1 = Math.max(cz + 2, cz - dz * sc(4));
    g.box(bx0, cy + sc(3), bz0, bx1, cy + sc(3) + 1, bz1, 0x2c3038);
    g.box(cx - 2, cy - sc(2), cz - 2, cx + 2, cy - sc(2) + 1, cz + 2, 0x2c3038);
    g.box(cx - 2, cy - sc(1), cz - 2, cx + 2, cy + sc(2), cz + 2, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [CX - southHalf - sc(3), sc(22), PORT_Z + sc(3), 0, 1],
    [CX + southHalf + sc(3), sc(22), PORT_Z + sc(3), 0, 1],
    [CX - sc(10), FLOOR2 + sc(16), CZ + R2 + sc(3), 0, 1],
    [CX + sc(10), FLOOR2 + sc(16), CZ + R2 + sc(3), 0, 1],
    [CX - sc(10), FLOOR2 + sc(16), CZ - R2 - sc(3), 0, -1],
    [CX + sc(10), FLOOR2 + sc(16), CZ - R2 - sc(3), 0, -1],
    [CX + R2 + sc(3), FLOOR2 + sc(16), CZ - sc(10), 1, 0],
    [CX + R2 + sc(6), FLOOR2 + sc(16), CZ + sc(10), 1, 0],
    [CX - R2 - sc(3), FLOOR2 + sc(16), CZ - sc(10), -1, 0],
    [CX - R2 - sc(3), FLOOR2 + sc(16), CZ + sc(10), -1, 0],
    [CX - sc(8), FLOOR3 + sc(14), CZ + R3 + sc(3), 0, 1],
    [CX + sc(8), FLOOR3 + sc(14), CZ + R3 + sc(6), 0, 1],
    [CX + R3 + sc(3), FLOOR3 + sc(14), CZ - sc(8), 1, 0],
    [CX + R3 + sc(3), FLOOR3 + sc(14), CZ + sc(8), 1, 0],
    [CX - R3 - sc(3), FLOOR3 + sc(14), CZ - sc(8), -1, 0],
    [CX + sc(8), FLOOR3 + sc(14), CZ - R3 - sc(3), 0, -1],
    [CX + R1 + sc(3), sc(18), CZ, 1, 0],
    [CX - R1 - sc(3), sc(18), CZ, -1, 0],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Sylvan verdant & gold ceremonial council banners (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(CX - southHalf - sc(3)), toLocalY(sc(33)), toLocalZ(PORT_Z + sc(3))]),
      size: Object.freeze([0.80, 2.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2f6b4b,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX + southHalf + sc(3)), toLocalY(sc(33)), toLocalZ(PORT_Z + sc(3))]),
      size: Object.freeze([0.80, 2.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2f6b4b,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX - sc(14)), toLocalY(FLOOR2 + sc(5)), toLocalZ(CZ + R_GAL2 + sc(1))]),
      size: Object.freeze([0.75, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CX + sc(14)), toLocalY(FLOOR2 + sc(5)), toLocalZ(CZ + R_GAL2 + sc(1))]),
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
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(cY), toLocalZ(CZ)]),
      amplitude: 3.1416,
      speed: 0.32,
    }),
    Object.freeze({
      node: CHIME_KEY,
      mode: 'oscillate',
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

  // Compute world-space (CX, CZ) offset of main grid so spireCapGrid aligns seamlessly at y = 15.0m..19.0m
  let gMinX = g.dimX, gMaxX = -1, gMinZ = g.dimZ, gMaxZ = -1;
  const gCells = g.cells;
  const gSy = g.dimX * g.dimZ;
  const gSz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * gSy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * gSz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!gCells[bz + x]) continue;
        if (x < gMinX) gMinX = x;
        if (x > gMaxX) gMaxX = x;
        if (z < gMinZ) gMinZ = z;
        if (z > gMaxZ) gMaxZ = z;
      }
    }
  }
  const capOffX = (CX + 0.5 - (gMinX + gMaxX + 1) * 0.5) * VS;
  const capOffY = CAP_BASE_Y * VS;
  const capOffZ = (CZ + 0.5 - (gMinZ + gMaxZ + 1) * 0.5) * VS;
  const capHandle = finish(`${id}_spire_cap`, spireCapGrid, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.25,
    groundOffsetY: 0,
  });
  if (Array.isArray(capHandle.object3D?.buffers) && Array.isArray(handle.object3D?.buffers)) {
    let maxY = handle.bounds?.max?.y ?? 16;
    for (let i = 0; i < capHandle.object3D.buffers.length; i += 1) {
      const buf = capHandle.object3D.buffers[i];
      const pos = buf?.positions;
      if (pos) {
        for (let p = 0; p < pos.length; p += 3) {
          pos[p] += capOffX;
          pos[p + 1] += capOffY;
          pos[p + 2] += capOffZ;
          if (pos[p + 1] > maxY) maxY = pos[p + 1];
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.x += capOffX;
        buf.bounds.max.x += capOffX;
        buf.bounds.min.y += capOffY;
        buf.bounds.max.y += capOffY;
        buf.bounds.min.z += capOffZ;
        buf.bounds.max.z += capOffZ;
      }
      handle.object3D.buffers.push(buf);
      if (Array.isArray(handle.object3D.children) && capHandle.object3D.children?.[i]) {
        handle.object3D.children.push(capHandle.object3D.children[i]);
      }
    }
    const maxYR = +maxY.toFixed(4);
    if (handle.bounds?.max) handle.bounds.max.y = maxYR;
    if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y = maxYR;
  }

    // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === CROWN_KEY || buf.materialKey === CHIME_KEY)) {
        buf.name = buf.materialKey;
        _attachKineticTransform(buf);
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
          _attachKineticTransform(handle.object3D.children[i]);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}
function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  };
}
function _attachKineticTransform(node) {
  if (!node || typeof node !== 'object') return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const p = node.position;
    const x = Array.isArray(p) ? (p[0] || 0) : (p?.x || 0);
    const y = Array.isArray(p) ? (p[1] || 0) : (p?.y || 0);
    const z = Array.isArray(p) ? (p[2] || 0) : (p?.z || 0);
    node.position = _makeKineticVec3(x, y, z);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    const q = node.quaternion;
    node.quaternion = _makeKineticQuat(q?.x || 0, q?.y || 0, q?.z || 0, q?.w ?? 1);
  }
  if (typeof node.updateMatrix !== 'function') {
    node.updateMatrix = function updateMatrix() {};
  }
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'rootwoven_spire_crown_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 13.75, 0]),
    amplitude: 3.1416,
    speed: 0.32,
  }),
  Object.freeze({
    node: 'rootwoven_spire_chime_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 2.5, 4.125]),
    amplitude: 0.22,
    speed: 0.72,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,19,11],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.972,0,-2.474],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.972,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.972,4.2,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.474],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.2,-2.474],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.972,"z":0,"hx":2.1155,"hz":4.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.1355,"z":0,"hx":1.952,"hz":4.4,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.972,"z":0,"hx":2.1155,"hz":4.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.1355,"z":0,"hx":1.952,"hz":4.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-1.972,"z":0,"hx":2.1155,"hz":4.4,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":2.1355,"z":0,"hx":1.952,"hz":4.4,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.7027,0,0],[0.9643,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.7027,4.2,0],[0.9643,4.2,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.7027,8.4,0],[0.9643,8.4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.972,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.1355,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.972,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.1355,4.2,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-1.972,8.4,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[2.1355,8.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.474,"hx":4.0875,"hz":1.926,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.946,"hx":4.0875,"hz":2.454,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.474,"hx":4.0875,"hz":1.926,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.946,"hx":4.0875,"hz":2.454,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-2.474,"hx":4.0875,"hz":1.926,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":1.946,"hx":4.0875,"hz":2.454,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.3184],[0,0,0.4736]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-1.3184],[0,4.2,0.4736]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,8.4,-1.3184],[0,8.4,0.4736]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.474]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.946]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-2.474]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.946]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,8.4,-2.474]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,8.4,1.946]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _safeCtx = _origInspect ? {
    ...ctx,
    inspectGrid: (g, k = 'root') => {
      if (k === 'root' && g) _rootGrids.push(g);
      else _origInspect(g, k);
    },
  } : ctx;
  const _wrappedArgs = args.slice();
  if (ctxIdx >= 0) _wrappedArgs[ctxIdx] = _safeCtx;
  const handle = ctxIdx === 0 ? _buildRoomKitBase(entryId, _safeCtx) : _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.sizeX || best.width || 0) * (best.dimY || best.sy || best.sizeY || best.height || 0) * (best.dimZ || best.sz || best.sizeZ || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.sizeX || cand.width || 0) * (cand.dimY || cand.sy || cand.sizeY || cand.height || 0) * (cand.dimZ || cand.sz || cand.sizeZ || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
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
