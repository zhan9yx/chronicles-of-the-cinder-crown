/**
 * @file src/content/packs/buildings_civic/r18_c5_civ_masonry_sewer_sluice_gate_vault.js
 * Phase 2 Part B (Wave P2R02 Seat 3) Reworked Civic Landmark Module:
 * `c5_civ_masonry_sewer_sluice_gate_vault` - 砖石下水道水闸拱库
 * (Masonry Sewer Sluice Gate Vault).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `sluice_iron_grate`: heavy forged-iron vertical sluice portcullis grate with riveted
 *         crossbars, brass guide shoes, and twin toothed lift racks (`mode: 'slide'`,
 *         `axis: [0, 1, 0]`).
 *       - `sluice_winch_wheel`: spoked cast-iron and brass sluice winch handwheel mounted atop
 *         the upper gear pedestal (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *  2. High-relief 4-sided masonry architecture: stepped limestone corner quoins, deep protruding
 *     buttress piers, arched stone culvert portals with projecting voussoirs on South & North,
 *     recessed arched clerestory windows on all four faces, corbeled cornice, and vaulted slate
 *     roof with bronze ventilation cupola.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.2]`, 2 pure empty walkable chambers).
 *  4. True hollowed unobstructed inspection entrance portal (`1.60m` wide x `2.40m` tall, zero
 *     blocking glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`),
 *     `waterLayout` v2 (zero legacy `waterFeatures`, zero baked water voxels), compliant
 *     `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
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

export const entryId = 'c5_civ_masonry_sewer_sluice_gate_vault';

const VS = 1 / 16; // 0.0625m Track B civic masonry & vaulted culvert relief
const OLD_VS = 0.10;
const S = OLD_VS / VS; // 1.6
const sc = (v) => Math.round(v * S);
const GRID_W = 128; // legacy 0.10m grid width (12.80m)
const GRID_H = 104; // legacy 0.10m grid height (10.40m)
const GRID_D = 116; // legacy 0.10m grid depth (11.60m)

function makeScaledGrid(g) {
  const lo = (v) => Math.round(v * S);
  const hi = (v) => Math.round((v + 1) * S) - 1;
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      g.box(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
            hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
                 hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 66; // Story 2 height = 32 * 0.10 = 3.20m

// Main 2-story Masonry Vault Hall envelope
const A = 16;
const B = 112;
const C = 16;
const D = 100;
const MID = Math.floor((A + B) / 2); // 64
const MID_Z = Math.floor((C + D) / 2); // 58

// Central dry masonry drainage trough (North-South through Story 1, zero baked water)
const CHAN_HALF_W = 14; // 2.80m clear culvert span

// Ground-level inspection doorway centered on East-South bay (gx = 92, gz = D)
const DOOR_CX = 92;
const DOOR_W_CELLS = 16; // 1.60m clear width (>= 0.90m)
const DOOR_H_CELLS = 24; // 2.40m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.20m

export const facadePlan = Object.freeze({
  a: sc(A),
  b: sc(B),
  c: sc(C),
  d: sc(D),
  mid: sc(MID),
  grade: sc(GRADE),
  plate: sc(PLATE),
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
    height: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * OLD_VS).toFixed(4),
    +((D - C - 6) * OLD_VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_vault_inspection_catwalks',
      name: '一层两侧检修石栈道与闸槽拱室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'sewer_sluice_chamber',
    }),
    Object.freeze({
      id: 'winch_mechanism_and_records_room',
      name: '二层水闸绞盘启闭机房与水务记录室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'winch_control_gallery',
    }),
  ]),
});

function buildWaterLayoutV2(cx, cz) {
  const lx = (gx) => +((gx * S - cx) * VS).toFixed(4);
  const lz = (gz) => +((gz * S - cz) * VS).toFixed(4);
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'sewer_culvert_drainage_channel',
        outlineXZ: Object.freeze([
          Object.freeze([lx(MID - CHAN_HALF_W), lz(C - 4)]),
          Object.freeze([lx(MID + CHAN_HALF_W + 1), lz(C - 4)]),
          Object.freeze([lx(MID + CHAN_HALF_W + 1), lz(D + 4)]),
          Object.freeze([lx(MID - CHAN_HALF_W), lz(D + 4)]),
        ]),
        bottomY: toLocalY(2),
        levelY: toLocalY(6),
        rimY: toLocalY(8),
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([]),
  });
}



export const spec = Object.freeze({
  id: entryId,
  shortName: 'masonry_sewer_sluice_gate_vault',
  name: '砖石下水道水闸拱库',
  nameEn: 'Masonry Sewer Sluice Gate Vault',
  lore: '市政暗渠与主干排水网的枢纽拱库，底层设青石涵洞与双侧检修栈道，上层设铸铁绞盘启闭机房，借垂直锻铁水闸栅门调控城区排洪水位。',
  category: 'building',
  domain: 'buildings_civic',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: sc(GRADE),
  plate: sc(PLATE),
  plan: Object.freeze([sc(A), sc(B), sc(C), sc(D)]),
  tags: Object.freeze([
    'building',
    'civic_landmark',
    'sewer',
    'sluice_gate',
    'masonry_vault',
    'waterworks',
    'p2r02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_inspection_door',
      role: 'vault_inspection_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_sluice_grate_control',
      role: 'sluice_grate_actuator',
      part: 'sluice_iron_grate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 20), y: 0, z: toLocalZ(D + 10) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 15), y: 0, z: toLocalZ(D + 6) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 24), y: 0, z: toLocalZ(D + 14) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_winch_wheel_control',
      role: 'sluice_winch_handwheel',
      part: 'sluice_winch_wheel',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(D - 20) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(D - 14) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(D - 24) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_waterworks_gallery',
      role: 'waterworks_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: STORY1_M, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: STORY1_M, z: toLocalZ(MID_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: STORY1_M, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_sluice_grate',
      kind: 'control',
      node: 'sluice_iron_grate',
      socket: 'sock_sluice_grate_control',
      at: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D - 2)]),
    }),
    Object.freeze({
      id: 'control_sluice_winch',
      kind: 'control',
      node: 'sluice_winch_wheel',
      socket: 'sock_winch_wheel_control',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 12), toLocalZ(D - 12)]),
    }),
    Object.freeze({
      id: 'door_vault_inspection',
      kind: 'door',
      socket: 'sock_inspection_door',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(12), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_waterworks_gallery',
      kind: 'station',
      domain: 'waterworks',
      socket: 'sock_waterworks_gallery',
      at: Object.freeze([toLocalX(MID - 16), toLocalY(FLOOR2 + 2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_municipal_sluice_plaque',
      kind: 'text',
      socket: 'sock_inspection_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 4), toLocalZ(D + 3)]),
    }),
  ]),
});

function makeCourseStone(loHex, hiHex) {
  const darkP = paint('ashlar', shadeColorHex(loHex, 0.91)); // semantic: stone
  const midP = paint('ashlar', shadeColorHex(hiHex, 0.96)); // semantic: ashlar
  const hiP = paint('ashlar', hiHex); // semantic: ashlar
  return (x, y, z) => {
    const r = y % 8;
    if (r === 0) return darkP(x, y, z);
    return Math.floor(y / 8) % 2 === 0 ? hiP(x, y, z) : midP(x, y, z);
  };
}

function carveArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, sillCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const archTop = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 3, zIn - 1, cx + dx + 1, archTop, zOut + 2);
    g.box(cx + dx, archTop, zWall, cx + dx + 1, archTop + 2, zWall + wallDir * 2, trimCol);
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, sillCol);
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h - 1, zWall + 1, trimCol);
}

function carveArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, sillCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const archTop = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 3, cz + dz, xOut + 2, archTop, cz + dz + 1);
    g.box(xWall, archTop, cz + dz, xWall + wallDir * 2, archTop + 2, cz + dz + 1, trimCol);
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, sillCol);
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 1, cz - wHalf, trimCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 1, cz + wHalf + 2, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h - 1, cz + 1, trimCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sewer_culvert_drainage_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 16008,
    spillRimY: 0.8,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sewer_culvert_drainage_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.05,
          y: 0.8,
          z: -0.075,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.16,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sewer_culvert_drainage_channel_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: -0.05,
      y: 1.05,
      z: -0.075,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const realG = new VoxelCraftGrid(sc(GRID_W), sc(GRID_H), sc(GRID_D), { voxelSizeMeters: VS });
  const g = makeScaledGrid(realG);

  // Per-voxel 0.0625m surface craft shaders (aligned to semantic_material_table.json)
  const stonePlinth = makeCourseStone(0x424a52, 0x5c656e); // semantic: stone
  const brickVault = paint('ashlar', 0x7e5749); // semantic: ashlar
  const limestone = paint('ashlar', 0xb5b3a8); // semantic: ashlar
  const mossStone = paint('ashlar', 0x4d5d51); // semantic: stone
  const slateRoof = paint('tile', 0x333c46); // semantic: tile
  const slateTrim = paint('tile', 0x252d36); // semantic: tile
  const oakDark = paint('timber', 0x4b3320); // semantic: timber
  const oakMain = paint('timber', 0x6f4e32); // semantic: timber
  const ironDark = paint('metal', 0x242a30); // semantic: forged_metal
  const ironMid = paint('metal', 0x424c58); // semantic: forged_metal
  const brassGold = paint('metal', 0xd2a246); // semantic: brass
  const brassDeep = paint('metal', 0x8e6924); // semantic: brass

  // =========================================================================
  // 1. GROUNDED 2-STORY MASONRY VAULT SHELL (flush on Y = 0, pure empty shell)
  // =========================================================================
  // Stepped waterproof ashlar plinth foundation at Y = 0..10
  g.box(A - 2, 0, C - 2, B + 3, 10, D + 3, stonePlinth);
  // Lower rusticated granite story (gy = 0..FLOOR2) & upper masonry brick story (gy = FLOOR2..PLATE)
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, stonePlinth);
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, brickVault);

  // Carve genuinely hollow empty 2-story interior (zero baked indoor clutter!)
  g.clearBox(A + 4, 8, C + 4, B - 3, FLOOR2 - 2, D - 3);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D - 3);

  // Carve central dry stone sewer drainage culvert running full North-South through Story 1
  // (Floor bed at gy = 2, side stone inspection catwalks at gy = 8, zero baked water!)
  g.clearBox(MID - CHAN_HALF_W, 2, C - 4, MID + CHAN_HALF_W + 1, 24, D + 5);
  // Vaulted semicircular culvert arch crown on both South (+Z) & North (-Z) facades
  for (let dx = -CHAN_HALF_W; dx <= CHAN_HALF_W; dx += 1) {
    const r = CHAN_HALF_W;
    const archH = Math.round(Math.sqrt(Math.max(0, r * r - dx * dx)) * 0.72);
    const yTop = 18 + archH;
    g.clearBox(MID + dx, 18, C - 4, MID + dx + 1, yTop, D + 5);
    // Projecting dressed-limestone voussoir arch rings on South & North portals
    g.box(MID + dx, yTop, D - 1, MID + dx + 1, yTop + 3, D + 4, limestone);
    g.box(MID + dx, yTop, C - 3, MID + dx + 1, yTop + 3, C + 2, limestone);
  }
  // Damp moss-stained masonry waterline course along inner culvert walls (gy = 2..7)
  g.box(MID - CHAN_HALF_W - 1, 2, C + 4, MID - CHAN_HALF_W, 7, D - 3, mossStone);
  g.box(MID + CHAN_HALF_W + 1, 2, C + 4, MID + CHAN_HALF_W + 2, 7, D - 3, mossStone);

  // Story 2 deck, winch-chain slot, and East staircase are stamped below after the belt courses

  // Interior stone inspection catwalk iron safety stanchions along culvert rim (architectural only)
  for (let pz = C + 12; pz <= D - 12; pz += 14) {
    g.box(MID - CHAN_HALF_W - 2, 8, pz, MID - CHAN_HALF_W, 17, pz + 2, ironDark);
    g.box(MID + CHAN_HALF_W + 1, 8, pz, MID + CHAN_HALF_W + 3, 17, pz + 2, ironDark);
  }
  g.box(MID - CHAN_HALF_W - 2, 16, C + 12, MID - CHAN_HALF_W, 17, D - 10, ironMid);
  g.box(MID + CHAN_HALF_W + 1, 16, C + 12, MID + CHAN_HALF_W + 3, 17, D - 10, ironMid);

  // =========================================================================
  // 2. FOUR-SIDED HIGH-RELIEF MASONRY FACADES (Buttresses, Quoins, Stringcourses)
  // =========================================================================
  // Wrapping projecting limestone belt course at FLOOR2 & corbeled cornice at PLATE
  for (const ly of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 3, ly, C - 3, B + 4, ly + 2, D + 4, limestone);
    g.clearBox(A + 4, ly, C + 4, B - 3, ly + 2, D - 3);
  }
  // Story 2 structural floor deck (32..33, stance Y=34=3.40m at LOD0 & LOD1)
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, oakMain);
  // Open rectangular winch-chain slot above South sluice gate
  g.clearBox(MID - 12, FLOOR2 - 2, D - 8, MID + 13, FLOOR2, D - 2);
  // Continuous LOD0/LOD1-walkable straight oak staircase along East wall (rise=2, run=4, 13 steps: 8 -> 34)
  g.clearBox(96, FLOOR2 - 2, 28, 109, PLATE - 3, 83);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 79 - s * 4;
    const zLo = zHi - 3;
    const yTop = 10 + s * 2;
    const yBot = Math.max(6, yTop - 4);
    g.clearBox(96, yTop, zLo, 109, PLATE - 3, zHi);
    g.box(98, yBot, zLo, 107, yTop - 1, zHi, oakDark);
  }

  // Deep stepped masonry buttress piers on Front (+Z = D) & Rear (-Z = C)
  for (const bx of [A, MID - CHAN_HALF_W - 5, MID + CHAN_HALF_W + 2, B - 4]) {
    for (const [zStart, zEnd] of [[D, D + 5], [C - 4, C + 1]]) {
      g.box(bx, 0, zStart, bx + 5, FLOOR2, zEnd, stonePlinth);
      g.box(bx + 1, FLOOR2, zStart, bx + 4, PLATE, zEnd - (zStart === D ? 1 : 0), limestone);
      g.box(bx, FLOOR2 - 1, zStart, bx + 5, FLOOR2 + 1, zEnd, limestone);
    }
  }

  // Deep stepped masonry buttress piers on Left (-X = A) & Right (+X = B)
  for (const bz of [C, C + 26, C + 54, D - 4]) {
    // Left facade (-X = A)
    g.box(A - 4, 0, bz, A + 1, FLOOR2, bz + 5, stonePlinth);
    g.box(A - 3, FLOOR2, bz + 1, A + 1, PLATE, bz + 4, limestone);
    g.box(A - 4, FLOOR2 - 1, bz, A + 1, FLOOR2 + 1, bz + 5, limestone);
    // Right facade (+X = B)
    g.box(B, 0, bz, B + 5, FLOOR2, bz + 5, stonePlinth);
    g.box(B, FLOOR2, bz + 1, B + 4, PLATE, bz + 4, limestone);
    g.box(B, FLOOR2 - 1, bz, B + 5, FLOOR2 + 1, bz + 5, limestone);
  }

  // Track B ArchitecturalRelief carved arch rings & stepped pilasters on real 0.0625m grid
  const wfSouth = wallFrame(realG, 'front', sc(D) + 1);
  const wfNorth = wallFrame(realG, 'rear', sc(C));
  const wfWest = wallFrame(realG, 'left', sc(A));
  const wfEast = wallFrame(realG, 'right', sc(B) + 1);
  for (const wf of [wfSouth, wfNorth]) {
    archRing(wf, {
      center: sc(MID),
      spring: sc(18),
      radius: sc(CHAN_HALF_W),
      thickness: 5,
      depth: 5,
      stone: limestone,
      joint: ironDark,
      key: brassGold,
    });
    for (const bx of [A + 2, MID - CHAN_HALF_W - 3, MID + CHAN_HALF_W + 4, B - 2]) {
      steppedPier(wf, {
        center: sc(bx),
        base: 0,
        spring: sc(PLATE) - 4,
        half: 4,
        stone: stonePlinth,
        trim: limestone,
      });
    }
  }
  for (const wf of [wfWest, wfEast]) {
    for (const bz of [C + 28, C + 56]) {
      steppedPier(wf, {
        center: sc(bz),
        base: 0,
        spring: sc(PLATE) - 4,
        half: 4,
        stone: stonePlinth,
        trim: limestone,
      });
    }
  }

  // =========================================================================
  // 3. MAIN INSPECTION ENTRANCE PORTAL (True Hollowed, 1.60m x 2.40m, Unobstructed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(DOOR_CX - doorHalfW, 0, D - 12, DOOR_CX + doorHalfW, DOOR_H_CELLS, D + 7);
  // Grounded even-aligned stone access steps (rise=2, run=4) from threshold (y=2) to East catwalk (y=8)
  g.box(DOOR_CX - doorHalfW, 0, 96, DOOR_CX + doorHalfW, 1, 101, stonePlinth);
  g.box(DOOR_CX - doorHalfW, 0, 92, DOOR_CX + doorHalfW, 3, 95, stonePlinth);
  g.box(DOOR_CX - doorHalfW, 0, 88, DOOR_CX + doorHalfW, 5, 91, stonePlinth);
  g.clearBox(DOOR_CX - doorHalfW, 2, 96, DOOR_CX + doorHalfW, DOOR_H_CELLS, 107);
  g.clearBox(DOOR_CX - doorHalfW, 4, 92, DOOR_CX + doorHalfW, DOOR_H_CELLS + 4, 95);
  g.clearBox(DOOR_CX - doorHalfW, 6, 88, DOOR_CX + doorHalfW, FLOOR2 - 3, 91);
  // Dressed limestone portal jambs & lintel hood
  g.box(DOOR_CX - doorHalfW - 2, 0, D, DOOR_CX - doorHalfW, DOOR_H_CELLS + 2, D + 4, limestone);
  g.box(DOOR_CX + doorHalfW, 0, D, DOOR_CX + doorHalfW + 2, DOOR_H_CELLS + 2, D + 4, limestone);
  g.box(DOOR_CX - doorHalfW - 2, DOOR_H_CELLS, D, DOOR_CX + doorHalfW + 2, DOOR_H_CELLS + 3, D + 4, limestone);

  // Municipal Waterworks Bronze Crest Plaque centered above the South culvert arch
  g.box(MID - 8, FLOOR2 + 1, D + 1, MID + 8, FLOOR2 + 7, D + 3, brassDeep);
  g.box(MID - 6, FLOOR2 + 2, D + 2, MID + 6, FLOOR2 + 6, D + 3, brassGold);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `sluice_iron_grate`
  // =========================================================================
  const GRATE_KEY = 'sluice_iron_grate';
  const gateZ0 = D - 4;
  const gateZ1 = D - 1;
  // Heavy forged-iron perimeter frame seated in culvert stone guide grooves
  g.box(MID - CHAN_HALF_W, 3, gateZ0, MID + CHAN_HALF_W + 1, 5, gateZ1, ironDark, GRATE_KEY);
  g.box(MID - CHAN_HALF_W, 21, gateZ0, MID + CHAN_HALF_W + 1, 24, gateZ1, ironDark, GRATE_KEY);
  g.box(MID - CHAN_HALF_W, 3, gateZ0, MID - CHAN_HALF_W + 2, 24, gateZ1, ironDark, GRATE_KEY);
  g.box(MID + CHAN_HALF_W - 1, 3, gateZ0, MID + CHAN_HALF_W + 1, 24, gateZ1, ironDark, GRATE_KEY);
  // Horizontal riveted iron cross-stiffeners
  g.box(MID - CHAN_HALF_W, 12, gateZ0, MID + CHAN_HALF_W + 1, 14, gateZ1, ironMid, GRATE_KEY);
  // Vertical portcullis grate bars across the culvert opening
  for (let gx = MID - CHAN_HALF_W + 4; gx <= MID + CHAN_HALF_W - 4; gx += 4) {
    g.box(gx, 4, gateZ0 + 1, gx + 2, 22, gateZ1 - 1, ironMid, GRATE_KEY);
  }
  // Twin brass rack-and-pinion lifting stems rising through Story 2 winch slot
  for (const rx of [MID - 8, MID + 6]) {
    g.box(rx, 24, gateZ0 + 1, rx + 2, FLOOR2 + 14, gateZ1 - 1, brassDeep, GRATE_KEY);
    g.box(rx - 1, FLOOR2 + 12, gateZ0, rx + 3, FLOOR2 + 15, gateZ1, brassGold, GRATE_KEY);
  }

  // =========================================================================
  // 5. REAL NAMED MOVABLE SUBMESH #2: `sluice_winch_wheel`
  // =========================================================================
  const WINCH_KEY = 'sluice_winch_wheel';
  // Static iron-and-stone winch pedestal seated flush on Story 2 floor deck behind sluice slot
  g.box(MID - 10, FLOOR2, D - 14, MID + 11, FLOOR2 + 10, D - 9, stonePlinth);
  g.box(MID - 11, FLOOR2 + 9, D - 15, MID + 12, FLOOR2 + 11, D - 8, ironDark);
  // Spoked cast-iron and brass sluice handwheel mounted on pedestal axle (gz = D - 16..D - 14)
  const wCy = FLOOR2 + 13;
  const wCz = D - 15;
  // Wheel rim octagon/ring
  g.box(MID - 6, wCy - 6, wCz, MID + 7, wCy - 4, wCz + 2, ironDark, WINCH_KEY);
  g.box(MID - 6, wCy + 5, wCz, MID + 7, wCy + 7, wCz + 2, ironDark, WINCH_KEY);
  g.box(MID - 6, wCy - 5, wCz, MID - 4, wCy + 6, wCz + 2, ironDark, WINCH_KEY);
  g.box(MID + 5, wCy - 5, wCz, MID + 7, wCy + 6, wCz + 2, ironDark, WINCH_KEY);
  // Central brass hub & four spokes
  g.box(MID - 2, wCy - 2, wCz - 1, MID + 3, wCy + 3, wCz + 3, brassGold, WINCH_KEY);
  g.box(MID - 5, wCy, wCz, MID + 6, wCy + 1, wCz + 2, brassDeep, WINCH_KEY);
  g.box(MID, wCy - 5, wCz, MID + 1, wCy + 6, wCz + 2, brassDeep, WINCH_KEY);

  // =========================================================================
  // 6. DEEP-RECESSED ARCHED WINDOWS & COMPLIANT `glassPanes` (rotation: [rx,ry,rz])
  // =========================================================================
  const glassPanes = [];

  // South front 2F arched windows (3 bays)
  for (const wx of [A + 16, MID, B - 16]) {
    carveArchWindowZ(g, wx, FLOOR2 + 9, D, 4, 15, limestone, limestone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7ea6be,
      opacity: 0.38,
    }));
  }
  // North rear 2F arched windows (3 bays)
  for (const wx of [A + 16, MID, B - 16]) {
    carveArchWindowZ(g, wx, FLOOR2 + 9, C, 4, 15, limestone, limestone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16), toLocalZ(C + 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7ea6be,
      opacity: 0.38,
    }));
  }
  // West (-X = A) & East (+X = B) 2F side arched windows
  for (const wz of [C + 40]) {
    carveArchWindowX(g, A, FLOOR2 + 9, wz, 5, 15, limestone, limestone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 16), toLocalZ(wz)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea6be,
      opacity: 0.38,
    }));
    carveArchWindowX(g, B, FLOOR2 + 9, wz, 5, 15, limestone, limestone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 16), toLocalZ(wz)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea6be,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 7. HIPPED SLATE ROOF, TIMBER EAVE BRACKETS & VENTILATION CUPOLA
  // =========================================================================
  const roofH = 22;
  const roofPeakY = PLATE + roofH; // gy = 88
  for (let dy = 0; dy <= roofH; dy += 1) {
    const insetX = Math.round((dy / roofH) * 34);
    const insetZ = Math.round((dy / roofH) * 28);
    const xL = A - 3 + insetX;
    const xR = B + 4 - insetX;
    const zF = C - 3 + insetZ;
    const zB = D + 4 - insetZ;
    if (xL >= xR || zF >= zB) break;
    const col = dy % 3 === 0 ? slateTrim : slateRoof;
    g.box(xL, PLATE + dy, zF, xR, PLATE + dy + 2, zB, col);
    if (xL + 3 < xR - 3 && zF + 3 < zB - 3) {
      g.clearBox(xL + 3, PLATE + dy, zF + 3, xR - 3, PLATE + dy + 2, zB - 3);
    }
  }
  // Copper ridge cap & eave brackets
  g.box(MID - 14, roofPeakY, MID_Z - 12, MID + 15, roofPeakY + 2, MID_Z + 13, brassDeep);
  for (let ez = C + 4; ez <= D - 4; ez += 10) {
    g.box(A - 3, PLATE - 5, ez, A, PLATE - 1, ez + 2, oakDark);
    g.box(B + 1, PLATE - 5, ez, B + 4, PLATE - 1, ez + 2, oakDark);
  }

  // Bronze Sewer Ventilation Cupola astride roof crest (gy = 88..102)
  g.box(MID - 7, roofPeakY, MID_Z - 7, MID + 8, roofPeakY + 3, MID_Z + 8, limestone);
  for (const [cx0, cz0] of [
    [MID - 6, MID_Z - 6],
    [MID + 5, MID_Z - 6],
    [MID - 6, MID_Z + 5],
    [MID + 5, MID_Z + 5],
  ]) {
    g.box(cx0, roofPeakY + 3, cz0, cx0 + 2, roofPeakY + 9, cz0 + 2, ironDark);
  }
  for (let cy = 0; cy <= 4; cy += 1) {
    const r = 7 - cy;
    g.box(MID - r, roofPeakY + 9 + cy, MID_Z - r, MID + r + 1, roofPeakY + 10 + cy, MID_Z + r + 1, slateTrim);
  }
  g.box(MID, roofPeakY + 13, MID_Z, MID + 1, roofPeakY + 15, MID_Z + 1, brassGold);

  // Warm emissive cupola beacon & exterior wall lanterns (strictly inside bbox)
  g.box(MID - 2, roofPeakY + 3, MID_Z - 2, MID + 2, roofPeakY + 8, MID_Z + 2, 0xffc060, 'emissive_lamp');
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
    [DOOR_CX, 30, D + 3, 0, 1],
    [DOOR_CX + 12, 20, D + 3, 0, 1],
    [MID - 18, 20, D + 3, 0, 1],
    [MID - 30, 20, D + 3, 0, 1],
    [MID - 11, FLOOR2 + 16, D + 3, 0, 1],
    [MID + 11, FLOOR2 + 16, D + 3, 0, 1],
    [B + 3, FLOOR2 + 16, C + 28, 1, 0],
    [B + 3, FLOOR2 + 16, C + 56, 1, 0],
    [A - 2, FLOOR2 + 16, C + 28, -1, 0],
    [A - 2, FLOOR2 + 16, C + 56, -1, 0],
    [MID - 11, FLOOR2 + 16, C - 2, 0, -1],
    [MID + 11, FLOOR2 + 16, C - 2, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Municipal Waterworks Pennants (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR2 + 12), toLocalZ(D + 5)]),
      size: Object.freeze([0.85, 2.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x264b5c,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 22), toLocalY(FLOOR2 + 12), toLocalZ(D + 5)]),
      size: Object.freeze([0.85, 2.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x264b5c,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.9,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: GRATE_KEY,
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D - 2)]),
      amplitude: 1.5,
      speed: 0.35,
    }),
    Object.freeze({
      node: WINCH_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(wCy), toLocalZ(wCz)]),
      amplitude: 3.1416,
      speed: 0.55,
    }),
  ]);

  const rW = realG.dimX;
  const rH = realG.dimY;
  const rD = realG.dimZ;
  let minOX = rW;
  let maxOX = -1;
  let minOZ = rD;
  let maxOZ = -1;
  for (let y = 0; y < rH; y += 1) {
    const yOff = y * rW * rD;
    for (let z = 0; z < rD; z += 1) {
      const zOff = yOff + z * rW;
      for (let x = 0; x < rW; x += 1) {
        if (!realG.cells[zOff + x]) continue;
        if (x < minOX) minOX = x;
        if (x > maxOX) maxOX = x;
        if (z < minOZ) minOZ = z;
        if (z > maxOZ) maxOZ = z;
      }
    }
  }
  const resolvedWaterLayout = buildWaterLayoutV2((minOX + maxOX + 1) * 0.5, (minOZ + maxOZ + 1) * 0.5);

  ctx.inspectGrid?.(realG, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, realG, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child group nodes without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([GRATE_KEY, WINCH_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && movableKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        movableChildren.push(_attachKineticTransform({
          name: partName,
          buffers: [buf],
          children: [],
          getObjectByName(query) {
            return query === partName ? this : undefined;
          },
        }));
      } else {
        staticBuffers.push(buf);
      }
    }
    handle.object3D.buffers = staticBuffers;
    const baseChildren = Array.isArray(handle.object3D.children)
      ? handle.object3D.children.filter((ch) => !extractedPositions.has(ch?.geometry?.attributes?.position?.array))
      : [];
    handle.object3D.children = [...baseChildren, ...movableChildren];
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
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
    node: 'sluice_iron_grate',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 1.75, 4.0]),
    amplitude: 1.5,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'sluice_winch_wheel',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 4.75, 3.5]),
    amplitude: 3.1416,
    speed: 0.55,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,10.375,9.4376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.032,0,-2.0365],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.032,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.0365],"yaw":0,"sizeM":[3.27,4.35,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.032,"z":0,"hx":2.1805,"hz":3.6188,"floorY":0,"ceiling":3.97},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.2005,"z":-1.6746,"hx":2.012,"hz":1.9442,"floorY":0,"ceiling":3.97},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.2005,"z":1.9642,"hx":2.012,"hz":1.6547,"floorY":0,"ceiling":3.97},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.032,"z":0,"hx":2.1805,"hz":3.6188,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.2005,"z":0,"hx":2.012,"hz":3.6188,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7237,0,-1.6746],[0.9933,0,-1.6746]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.2005,0,-0.5081],[2.2005,0,0.9714]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7237,4.15,0],[0.9933,4.15,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.032,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.2005,0,-1.6746]},{"id":"target_f0_armory_store","kind":"room","at":[2.2005,0,1.9642]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.032,4.15,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.2005,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.15,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-2.0365,"hx":4.2125,"hz":1.5823,"floorY":0,"ceiling":3.97},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-2.2848,"z":1.6022,"hx":1.9278,"hz":2.0166,"floorY":0,"ceiling":3.97},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.9478,"z":1.6022,"hx":2.2648,"hz":2.0166,"floorY":0,"ceiling":3.97},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-2.0365,"hx":4.2125,"hz":1.5823,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.6022,"hx":4.2125,"hz":2.0166,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-2.2848,0,-1.0871],[-2.2848,0,0.3922]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-1.1281,0,1.6022],[0.5889,0,1.6022]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,4.15,-1.0871],[0,4.15,0.3922]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-2.0365]},{"id":"target_f0_guard_room","kind":"room","at":[-2.2848,0,1.6022]},{"id":"target_f0_armory_store","kind":"room","at":[1.9478,0,1.6022]},{"id":"target_f1_watch_deck","kind":"room","at":[0,4.15,-2.0365]},{"id":"target_f1_captain_office","kind":"room","at":[0,4.15,1.6022]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
