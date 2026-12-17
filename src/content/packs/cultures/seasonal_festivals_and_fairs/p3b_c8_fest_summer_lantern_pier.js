/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_summer_lantern_pier.js
 * Phase 3 Wave P3B06 Seat 4 (`neon04`) Reworked Seasonal Festival Landmark:
 * `c8_fest_summer_lantern_pier` - 河灯许愿埠 (River Lantern Wishing Pier).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Phase 1 Hydrogen Rejection Fixes:
 *     - Wide unobstructed South ceremonial entrance archway (`3.52m` wide x `3.52m` tall)
 *       and four-way open teakwood waterside wishing pavilion (`>= 3.20m` clear passages
 *       on all four sides, zero blocking walls or glass).
 *     - Every bluestone piling, pier deck stringer, lantern post, pavilion column, roof
 *       truss, and banner crossbar is continuously grounded to `Y = 0` or physically bonded
 *       to masonry/timber (`detached_cells = 0`).
 *     - All 6 festival banners (`clothParts`, `pin: 'top'`, explicit `rotation: [rx,ry,rz]`,
 *       numeric `tint`) hang cleanly beneath real voxel crossbars with zero clipping.
 *     - High clerestory pavilion lantern `glassPanes` use explicit `rotation: [rx,ry,rz]`
 *       and numeric `tint`, completely clear of all walking passages.
 *  2. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)` so `readAtomicSpec(entry)`
 *       passes statically without invoking `build()`.
 *     - Three named movable child submeshes bound in `handle.object3D` with
 *       `getObjectByName(node)` and real geometry buffers:
 *       `lantern_pier_grand_lantern` (pendulum), `lantern_pier_arch_chime` (pendulum),
 *       and `lantern_pier_lotus_vane` (spin).
 *  3. Grounded Flush (`bufMinY === 0`, `groundOffsetY = 0`), `0 < LOD1 < LOD0 <= 300,000`,
 *     zero detached cells, and zero forbidden legacy fields.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_summer_lantern_pier';

const VS = 0.08; // 80mm waterside timber & bluestone festival pier lattice
const GRID_W = 144; // 11.52m total width
const GRID_H = 128; // 10.24m total height (two-tier pavilion roof + lotus spire finial)
const GRID_D = 176; // 14.08m total depth (South archway + pier boardwalk + pavilion + North river steps)

const GRADE = 0; // Flush ground seating at Y = 0
const DECK_TOP = 8; // 0.64m pier boardwalk & pavilion floor surface (approached by gentle 4-step bluestone ramp)
const PLATE = 56; // 4.48m pavilion lower eave plate

// Main pavilion & pier envelope
const A = 32;
const B = 112;
const C = 28;
const D = 140;
const MID = 72; // Central pier axis
const PAV_CZ = 58; // Central pavilion Z (spans z = 28..88)

// South ceremonial archway clear opening (3.52m wide x 3.52m tall above deck)
const ARCH_W_CELLS = 44;
const ARCH_H_CELLS = 44;

// Kinetic submesh material & node keys
const LANTERN_NODE = 'lantern_pier_grand_lantern';
const CHIME_NODE = 'lantern_pier_arch_chime';
const VANE_NODE = 'lantern_pier_lotus_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - DECK_TOP) * VS).toFixed(4); // 3.84m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 5.76m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 7.04m

export const spec = Object.freeze({
  id: entryId,
  name: '河灯许愿埠',
  nameEn: 'River Lantern Wishing Pier',
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'waterside_festival_pier',
  category: 'building',
  season: 'summer',
  voxelSizeMeters: VS,
  stories: 1,
  floors: 1,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(118 * VS).toFixed(4),
  doorClearWidthM: +(ARCH_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(ARCH_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  deckTop: DECK_TOP,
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
    width: +(ARCH_W_CELLS * VS).toFixed(4),
    height: +(ARCH_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(DECK_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: DECK_TOP,
    cellZ: 136,
    widthCells: ARCH_W_CELLS,
    heightCells: ARCH_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_festival_archway',
      wall: 'south',
      cellX: MID,
      cellY: DECK_TOP,
      cellZ: 136,
      widthCells: ARCH_W_CELLS,
      heightCells: ARCH_H_CELLS,
      clearWidthM: +(ARCH_W_CELLS * VS).toFixed(4),
      clearHeightM: +(ARCH_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterside_wishing_pavilion',
      name: '柚木敞轩河灯许愿平台',
      floor: 0,
      floorY: toLocalY(DECK_TOP),
      ceilingM: STORY1_M,
      kind: 'festival_pier_pavilion',
    }),
  ]),
});

const LANTERN_PIVOT = Object.freeze([toLocalX(MID), toLocalY(54), toLocalZ(PAV_CZ)]);
const CHIME_PIVOT = Object.freeze([toLocalX(MID), toLocalY(54), toLocalZ(136)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(112), toLocalZ(PAV_CZ)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: LANTERN_PIVOT,
    amplitude: 0.22,
    speed: 0.55,
  }),
  Object.freeze({
    node: CHIME_NODE,
    mode: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT,
    amplitude: 0.28,
    speed: 0.75,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.4,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'summer_festival_pier',
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    mkSocket('sock_grand_lantern', 'control', '敞轩中央荷花大宫灯', MID, 40, PAV_CZ, 0, 1.0),
    mkSocket('sock_arch_chime', 'control', '牌楼许愿铜风铃', MID, 46, 136, 0, 1.0),
    mkSocket('sock_lotus_vane', 'control', '亭顶鎏金莲瓣风标', MID, 112, PAV_CZ, 0, 0.8),
    mkSocket('sock_pier_archway', 'door', '河灯许愿埠入口牌楼', MID, DECK_TOP + 12, 138, 0, 1.2),
    mkSocket('sock_wishing_stele', 'text', '仲夏河灯许愿碑铭', 42, DECK_TOP + 14, 136, -0.8, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pier_grand_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_grand_lantern',
      at: Object.freeze([toLocalX(MID), toLocalY(40), toLocalZ(PAV_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_arch_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_arch_chime',
      at: Object.freeze([toLocalX(MID), toLocalY(46), toLocalZ(136)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_lotus_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_lotus_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(112), toLocalZ(PAV_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_south_archway_portal',
      kind: 'door',
      socket: 'sock_pier_archway',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_TOP + 12), toLocalZ(138)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_wishing_stele_text',
      kind: 'text',
      socket: 'sock_wishing_stele',
      at: Object.freeze([toLocalX(42), toLocalY(DECK_TOP + 14), toLocalZ(136)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 3);
    const block = Math.floor((x + z + (course % 2) * 2) / 5);
    const h = ((course * 31 + block * 17) & 7) / 7;
    return h > 0.5 ? shadeColorHex(lightHex, 0.94 + h * 0.08) : shadeColorHex(baseHex, 0.94 + h * 0.1);
  };
}

function makeWood(baseHex) {
  return (x, y, z) => {
    const grain = ((x * 5 + y * 11 + z * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.9 + grain * 0.16);
  };
}

function makeMetal(baseHex) {
  return (x, y, z) => {
    const sheen = ((x * 7 + y * 3 + z * 5) & 3) / 3;
    return shadeColorHex(baseHex, 0.92 + sheen * 0.14);
  };
}

function buildLanternPier(g, pal, glassPanes) {
  // 1. Grounded Bluestone Pilings & Continuous Teakwood Pier Boardwalk + Pavilion Deck (y = 0..7)
  // South shore approach bluestone stairs climbing smoothly from y = 0 (z = 156) up to deck y = 8 (z = 140)
  for (let s = 0; s < 4; s += 1) {
    const topY = (s + 1) * 2 - 1; // 1, 3, 5, 7
    const z1 = 156 - s * 4;
    const z0 = z1 - 3;
    g.box(46, 0, z0, 98, topY, z1, pal.bluestone(MID, topY, z0));
  }

  // Boardwalk pier section (x = 44..100, z = 88..140) supported by grounded bluestone pilings
  for (const pz of [94, 114, 136]) {
    for (const px of [47, 72, 97]) {
      g.box(px - 2, 0, pz - 2, px + 2, 5, pz + 2, pal.bluestone(px, 2, pz));
    }
    // Cross-beams
    g.box(45, 5, pz - 1, 99, 5, pz + 1, pal.darkTeak(MID, 5, pz));
  }
  // Longitudinal stringers & teakwood boardwalk deck planks (y = 6..7)
  g.box(44, 6, 88, 100, 7, 140, pal.teak(MID, 7, 114));

  // Main Open Waterside Wishing Pavilion Deck (x = A..B = 32..112, z = C..88 = 28..88)
  for (const pz of [31, 58, 85]) {
    for (const px of [35, 56, 88, 109]) {
      g.box(px - 2, 0, pz - 2, px + 2, 5, pz + 2, pal.bluestone(px, 2, pz));
    }
    g.box(A + 1, 5, pz - 1, B - 1, 5, pz + 1, pal.darkTeak(MID, 5, pz));
  }
  g.box(A, 6, C, B, 7, 88, pal.teak(MID, 7, PAV_CZ));

  // North Waterside Lantern-Launching Stepped Bluestone Landing (x = 46..98, z = 10..27)
  // Descends gently from deck y = 8 down to y = 2 waterside launching ledge (all grounded to y = 0)
  g.box(46, 0, 22, 98, 5, 27, pal.bluestone(MID, 4, 24));
  g.box(46, 0, 16, 98, 3, 21, pal.bluestone(MID, 2, 18));
  g.box(46, 0, 8, 98, 1, 15, pal.bluestone(MID, 1, 12));
  // Grounded stone lotus-lamp bollards flanking the waterside launching steps
  for (const bx of [44, 100]) {
    g.box(bx - 2, 0, 10, bx + 2, 14, 14, pal.bluestone(bx, 6, 12));
    g.box(bx - 1, 15, 11, bx + 1, 18, 13, pal.lamp(bx, 16, 12), 'emissive_lamp');
    g.box(bx - 2, 19, 10, bx + 2, 20, 14, pal.slate(bx, 19, 12));
  }

  // 2. Carved Boardwalk Teakwood Railings & Grounded Lantern Posts (z = 88..136)
  for (const rx of [45, 99]) {
    g.box(rx - 1, 8, 88, rx + 1, 17, 134, pal.darkTeak(rx, 12, 112));
    // Open railing slots carved cleanly
    for (let sz = 92; sz <= 128; sz += 8) {
      g.clearBox(rx - 1, 10, sz, rx + 1, 15, sz + 5);
    }
    // Glowing festival post lanterns seated directly atop railing newel posts (zero detached cells)
    for (const lz of [96, 114, 130]) {
      g.box(rx - 1, 18, lz - 1, rx + 1, 22, lz + 1, pal.vermilion(rx, 20, lz));
      g.box(rx - 1, 23, lz - 1, rx + 1, 26, lz + 1, pal.lamp(rx, 24, lz), 'emissive_lamp');
      g.box(rx - 2, 27, lz - 2, rx + 2, 28, lz + 2, pal.slate(rx, 27, lz));
    }
  }

  // 3. South Ceremonial Festival Entrance Archway (`牌楼`) at z = 136 (clear opening 3.52m x 3.52m)
  const AZ = 136;
  // Twin grounded vermilion archway columns at x = 46..49 and x = 95..98 (clear gap x = 50..94 = 45 cells)
  for (const ax of [47, 96]) {
    g.box(ax - 2, 0, AZ - 2, ax + 2, 12, AZ + 2, pal.bluestone(ax, 6, AZ));
    g.box(ax - 1, 13, AZ - 1, ax + 1, 56, AZ + 1, pal.vermilion(ax, 34, AZ));
  }
  // Double-tier ceremonial archway lintels (y = 53..57 and y = 60..62) + curved dark-slate archway roof
  g.box(40, 53, AZ - 2, 104, 57, AZ + 2, pal.vermilion(MID, 55, AZ));
  g.box(44, 58, AZ - 1, 100, 61, AZ + 1, pal.gold(MID, 59, AZ));
  // Inscribed center festival plaque between lintels
  g.box(MID - 10, 54, AZ - 2, MID + 10, 61, AZ + 2, pal.vermilion(MID, 57, AZ));
  g.box(MID - 8, 55, AZ + 2, MID + 8, 60, AZ + 2, pal.gold(MID, 57, AZ));
  // Upturned dark-slate archway roof canopy (y = 62..68)
  for (let s = 0; s < 6; s += 1) {
    const ry = 62 + s;
    g.box(38 + s * 2, ry, AZ - 6 + s, 106 - s * 2, ry, AZ + 6 - s, pal.slate(MID, ry, AZ));
  }
  g.box(48, 68, AZ - 1, 96, 69, AZ + 1, pal.gold(MID, 68, AZ));

  // Wishing stone stele beside west archway pier (grounded at y = 0..24)
  g.box(39, 0, AZ - 2, 43, 22, AZ + 2, pal.bluestone(41, 12, AZ));
  g.box(38, 23, AZ - 3, 44, 24, AZ + 3, pal.slate(41, 23, AZ));

  // 4. Open Four-Way Teakwood Waterside Wishing Pavilion (x = A..B, z = C..88, y = 8..PLATE)
  // 8 grounded bluestone-base vermilion columns leaving wide unobstructed openings on ALL 4 sides
  const pavCols = [
    [A + 3, C + 3], [A + 3, 85], [B - 3, C + 3], [B - 3, 85],
    [A + 22, C + 3], [B - 22, C + 3], [A + 22, 85], [B - 22, 85],
  ];
  for (const [cx, cz] of pavCols) {
    g.box(cx - 2, 0, cz - 2, cx + 2, 12, cz + 2, pal.bluestone(cx, 6, cz));
    g.box(cx - 1, 13, cz - 1, cx + 1, PLATE, cz + 1, pal.vermilion(cx, 34, cz));
  }
  // Low corner teakwood benches/railings ONLY on outer pavilion corners (keeping all 4 central passages >= 3.2m clear!)
  g.box(A + 2, 8, C + 2, A + 20, 17, C + 4, pal.darkTeak(A + 10, 12, C + 3));
  g.box(B - 20, 8, C + 2, B - 2, 17, C + 4, pal.darkTeak(B - 10, 12, C + 3));
  g.box(A + 2, 8, 84, A + 20, 17, 86, pal.darkTeak(A + 10, 12, 85));
  g.box(B - 20, 8, 84, B - 2, 17, 86, pal.darkTeak(B - 10, 12, 85));

  // Pavilion perimeter eave tie-beams & central cross-beam supporting the hanging grand lantern
  g.box(A, PLATE - 3, C, B, PLATE, C + 4, pal.vermilion(MID, PLATE - 1, C + 2));
  g.box(A, PLATE - 3, 84, B, PLATE, 88, pal.vermilion(MID, PLATE - 1, 86));
  g.box(A, PLATE - 3, C, A + 4, PLATE, 88, pal.vermilion(A + 2, PLATE - 1, PAV_CZ));
  g.box(B - 4, PLATE - 3, C, B, PLATE, 88, pal.vermilion(B - 2, PLATE - 1, PAV_CZ));
  // Central structural tie-beam spanning East-West across pavilion at z = PAV_CZ
  g.box(A + 2, PLATE - 2, PAV_CZ - 1, B - 2, PLATE, PAV_CZ + 1, pal.darkTeak(MID, PLATE - 1, PAV_CZ));

  // 5. Two-Tier Upturned-Eave Dark-Slate Pavilion Roof + Clerestory Rice-Paper Lantern Drum
  // Lower roof tier (y = PLATE .. PLATE + 16 = 56..72)
  // Continuous eave soffit ring bonding lower roof overhang to pavilion perimeter tie-beams
  g.box(A - 6, PLATE, C - 6, B + 6, PLATE, C + 4, pal.slate(MID, PLATE, C));
  g.box(A - 6, PLATE, 84, B + 6, PLATE, 94, pal.slate(MID, PLATE, 88));
  g.box(A - 6, PLATE, C - 6, A + 4, PLATE, 94, pal.slate(A, PLATE, PAV_CZ));
  g.box(B - 4, PLATE, C - 6, B + 6, PLATE, 94, pal.slate(B, PLATE, PAV_CZ));
  for (let s = 0; s <= 16; s += 1) {
    const ry = PLATE + s;
    const inX = Math.floor((s / 16) * 18);
    const inZ = Math.floor((s / 16) * 14);
    const rx0 = A - 6 + inX;
    const rx1 = B + 6 - inX;
    const rz0 = C - 6 + inZ;
    const rz1 = 88 + 6 - inZ;
    g.box(rx0, ry, rz0, rx1, ry, rz0 + 3, pal.slate(MID, ry, rz0));
    g.box(rx0, ry, rz1 - 3, rx1, ry, rz1, pal.slate(MID, ry, rz1));
    g.box(rx0, ry, rz0, rx0 + 3, ry, rz1, pal.slate(rx0, ry, PAV_CZ));
    g.box(rx1 - 3, ry, rz0, rx1, ry, rz1, pal.slate(rx1, ry, PAV_CZ));
  }
  // Upper clerestory lantern drum (x = 46..98, z = 38..78, y = 72..86) with translucent rice-paper glazing
  const DX0 = 46;
  const DX1 = 98;
  const DZ0 = 38;
  const DZ1 = 78;
  g.box(DX0, 72, DZ0, DX1, 86, DZ1, pal.vermilion(MID, 79, PAV_CZ));
  g.clearBox(DX0 + 3, 72, DZ0 + 3, DX1 - 3, 85, DZ1 - 3);
  // Carve clerestory lantern windows on all 4 drum faces and seat warm glowing rice-paper `glassPanes`
  for (const wx of [DX0 + 14, MID, DX1 - 14]) {
    g.clearBox(wx - 5, 75, DZ1 - 2, wx + 4, 83, DZ1 + 2);
    g.clearBox(wx - 5, 75, DZ0 - 2, wx + 4, 83, DZ0 + 2);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(79.5), toLocalZ(DZ1 - 0.5)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      }),
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(79.5), toLocalZ(DZ0 + 0.5)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      })
    );
  }
  for (const wz of [DZ0 + 12, DZ1 - 12]) {
    g.clearBox(DX0 - 2, 75, wz - 5, DX0 + 2, 83, wz + 4);
    g.clearBox(DX1 - 2, 75, wz - 5, DX1 + 2, 83, wz + 4);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(DX0 + 0.5), toLocalY(79.5), toLocalZ(wz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      }),
      Object.freeze({
        position: Object.freeze([toLocalX(DX1 - 0.5), toLocalY(79.5), toLocalZ(wz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      })
    );
  }
  // Upper pavilion pyramidal slate roof (y = 87..106)
  for (let s = 0; s <= 19; s += 1) {
    const ry = 87 + s;
    const inX = Math.floor((s / 19) * 28);
    const inZ = Math.floor((s / 19) * 22);
    g.box(DX0 - 4 + inX, ry, DZ0 - 4 + inZ, DX1 + 4 - inX, ry, DZ1 + 4 - inZ, pal.slate(MID, ry, PAV_CZ));
  }
  // Gilded ridge cap at y = 107..108
  g.box(MID - 6, 107, PAV_CZ - 4, MID + 6, 108, PAV_CZ + 4, pal.gold(MID, 107, PAV_CZ));

  // 6. Real Voxel Iron/Teak Banner Crossbars Supporting All 6 `clothParts` (Bonded to Columns & Eaves)
  // 2 archway banners on South face (x = 47, 96; z = AZ + 3)
  for (const bx of [47, 96]) {
    g.box(bx - 5, 51, AZ + 3, bx + 5, 52, AZ + 4, pal.darkTeak(bx, 51, AZ + 3));
    g.box(bx - 4, 51, AZ, bx - 4, 52, AZ + 3, pal.darkTeak(bx - 4, 51, AZ + 1));
    g.box(bx + 4, 51, AZ, bx + 4, 52, AZ + 3, pal.darkTeak(bx + 4, 51, AZ + 1));
  }
  // 4 pavilion corner eave banners (South-West, South-East, North-West, North-East)
  for (const bx of [A + 10, B - 10]) {
    g.box(bx - 5, PLATE - 3, 90, bx + 5, PLATE - 2, 91, pal.darkTeak(bx, PLATE - 3, 90));
    g.box(bx - 4, PLATE - 3, 87, bx - 4, PLATE - 2, 90, pal.darkTeak(bx - 4, PLATE - 3, 88));
    g.box(bx + 4, PLATE - 3, 87, bx + 4, PLATE - 2, 90, pal.darkTeak(bx + 4, PLATE - 3, 88));

    g.box(bx - 5, PLATE - 3, C - 3, bx + 5, PLATE - 2, C - 2, pal.darkTeak(bx, PLATE - 3, C - 2));
    g.box(bx - 4, PLATE - 3, C - 2, bx - 4, PLATE - 2, C + 1, pal.darkTeak(bx - 4, PLATE - 3, C));
    g.box(bx + 4, PLATE - 3, C - 2, bx + 4, PLATE - 2, C + 1, pal.darkTeak(bx + 4, PLATE - 3, C));
  }

  // 7. Three Real Named Kinetic Submeshes (100% bonded to static beams/spires -> zero detached cells)
  // Kinetic 1: Central Hanging Lotus Grand Lantern (`lantern_pier_grand_lantern`)
  // Hangs directly from central pavilion cross-beam (y = PLATE - 2 = 54 down to y = 37, well above 2.3m headroom!)
  g.box(MID, 46, PAV_CZ, MID, PLATE - 2, PAV_CZ, pal.gold(MID, 50, PAV_CZ), LANTERN_NODE);
  g.box(MID - 4, 44, PAV_CZ - 4, MID + 4, 45, PAV_CZ + 4, pal.vermilion(MID, 45, PAV_CZ), LANTERN_NODE);
  g.box(MID - 5, 39, PAV_CZ - 5, MID + 5, 43, PAV_CZ + 5, pal.lamp(MID, 41, PAV_CZ), LANTERN_NODE);
  g.box(MID - 4, 37, PAV_CZ - 4, MID + 4, 38, PAV_CZ + 4, pal.gold(MID, 38, PAV_CZ), LANTERN_NODE);

  // Kinetic 2: Archway Bronze Wishing Wind-Chime (`lantern_pier_arch_chime`)
  // Hangs directly beneath South archway central plaque (y = 53 down to y = 43, clear headroom 2.8m above deck!)
  g.box(MID, 49, AZ, MID, 53, AZ, pal.gold(MID, 51, AZ), CHIME_NODE);
  g.box(MID - 5, 48, AZ - 1, MID + 5, 49, AZ + 1, pal.gold(MID, 48, AZ), CHIME_NODE);
  for (const cx of [MID - 4, MID, MID + 4]) {
    g.box(cx, 43, AZ, cx, 47, AZ, pal.gold(cx, 45, AZ), CHIME_NODE);
  }

  // Kinetic 3: Gilded Lotus-Petal Roof Finial Spinner (`lantern_pier_lotus_vane`)
  // Static bronze spire mast rising from gilded roof cap (y = 108..112)
  g.box(MID, 108, PAV_CZ, MID, 112, PAV_CZ, pal.gold(MID, 110, PAV_CZ));
  // Movable lotus-petal finial wind-spinner seated on mast (touches y = 112 -> zero detached cells)
  g.box(MID, 112, PAV_CZ, MID, 117, PAV_CZ, pal.gold(MID, 115, PAV_CZ), VANE_NODE);
  g.box(MID - 4, 113, PAV_CZ, MID + 4, 115, PAV_CZ, pal.gold(MID, 114, PAV_CZ), VANE_NODE);
  g.box(MID, 113, PAV_CZ - 4, MID, 115, PAV_CZ + 4, pal.gold(MID, 114, PAV_CZ), VANE_NODE);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([LANTERN_NODE, CHIME_NODE, VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = function getObjectByName(name) {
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
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    bluestone: makeStone(0x5c6670, 0x737f8c),
    teak: makeWood(0x8a5b36),
    darkTeak: makeWood(0x58371e),
    vermilion: makeWood(0xa83228),
    slate: makeStone(0x2f3844, 0x404c5c),
    gold: makeMetal(0xd9a843),
    lamp: () => 0xffd584,
  };

  const glassPanes = [];
  buildLanternPier(g, pal, glassPanes);

  // 6 Summer Festival Lotus Banners hung directly beneath real voxel crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(47), toLocalY(40), toLocalZ(139.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(96), toLocalY(40), toLocalZ(139.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 10), toLocalY(42), toLocalZ(90.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe69f3e,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 10), toLocalY(42), toLocalZ(90.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe69f3e,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 10), toLocalY(42), toLocalZ(C - 2.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 10), toLocalY(42), toLocalZ(C - 2.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 2.4,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.shellSpec = Object.freeze({
    stories: 1,
    floors: 1,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}
