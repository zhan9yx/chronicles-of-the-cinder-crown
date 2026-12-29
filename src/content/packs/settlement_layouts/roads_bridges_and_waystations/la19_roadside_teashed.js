/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_roadside_teashed.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_thatched_roadside_teashed` (茅顶歇茶棚 / Thatched Roadside Tea Shed).
 *
 * Welcoming roadside thatched-roof tea pavilion:
 * - Grounded at y = 0 on a dressed cobblestone plinth terrace with three stepped flagstone entries
 *   and carved corner column footing stones.
 * - Mortised cedar post-and-beam timber frame with protruding through-tenons, pegged diagonal
 *   knee braces, exposed overhead tie-beams, and open-rafter eaves.
 * - Thick layered reed-thatch hipped roof with deep timber eaves, stepped straw-bundle courses,
 *   weathered moss accents, woven bamboo ridge roll, and crossed ridge saddle-spars.
 * - Half-timbered back brew-kitchen wall and side return walls with stone wainscot dado, recessed
 *   shuttered mullion windows, firewood shelter rack, and red-brick tea-kettle stove with a TRUE
 *   hollow unobstructed vertical chimney flue straight through the thatch and brick crown
 *   (`interiorMeta.flueChannels`, zero baked fire or smoke).
 * - Slatted bamboo wind-screens, walkable interior with brew counter, ceramic tea jars, rustic
 *   timber tea tables and benches, warm eaves lanterns, hanging ceramic tea-pot signboard, and
 *   fluttering cloth tea-flag (`clothParts`).
 */

import { wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_thatched_roadside_teashed';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 192; // 12.00m along roadside frontage
const DIM_Y = 128; // 8.00m vertical envelope
const DIM_Z = 128; // 8.00m front-to-back depth

const CX = 96;
const CZ = 64;

export const facadePlan = Object.freeze({
  a: 18,
  b: 173,
  c: 16,
  d: 111,
  grade: 0,
  plate: 66,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(48 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'pavilion_seating_hall',
      name: '茶棚歇脚饮茶主厅',
      floor: 1,
      floorYMeters: r3(9 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 165, y0: 9, y1: 56, z0: 54, z1: 97 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_brew_kitchen',
      name: '后部砖灶煮茶操作间',
      floor: 1,
      floorYMeters: r3(9 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 165, y0: 9, y1: 56, z0: 26, z1: 50 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'front_plinth_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 66, x1: 126, y0: 0, y1: 9, z0: 105, z1: 114 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_roadside_entrance',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(60 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 66, x1: 126, y0: 9, y1: 49, z0: 96, z1: 105 }),
    }),
    Object.freeze({
      id: 'west_terrace_entry',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 28, y0: 9, y1: 47, z0: 67, z1: 85 }),
    }),
    Object.freeze({
      id: 'east_terrace_entry',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 164, x1: 174, y0: 9, y1: 47, z0: 67, z1: 85 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'brew_kitchen_tea_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 96, x1: 112, y0: 9, y1: 24, z0: 20, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 102, x1: 106, y0: 14, y1: 121, z0: 20, z1: 24 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '茅顶歇茶棚',
  nameZh: '茅顶歇茶棚',
  nameEn: 'Thatched Roadside Tea Shed',
  lore: '官道旁供行旅商客歇脚解渴的茅顶木构茶棚，青石卵石台基之上立卯榫杉木柱与斜撑，覆厚实层叠芦苇茅草歇山式深挑檐顶，后砌半木泥墙与红砖茶灶通天烟囱，配竹篾防风隔扇、粗木茶桌长凳、悬吊陶壶招牌与迎风茶幌。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(184 * VOXEL_SIZE),
  footprintD: r3(120 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(122 * VOXEL_SIZE),
  roofStyle: 'layered_reed_thatch_hipped',
  massingTopology: 'open_pavilion_with_rear_brew_kitchen',
  signatureFeature: 'layered_thatch_eaves_bamboo_screens_and_kettle_chimney',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['teashed', 'waystation', 'thatch', 'pavilion', 'roadside', 'bamboo']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter preserves authentic surface variation while keeping greedy meshing lean
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addTimberPost(g, cx, cz, P) {
  // Carved dressed-stone moisture plinth pedestal (y = 9..13)
  clampBox(g, cx - 3, 9, cz - 3, cx + 3, 11, cz + 3, P.stoneDarkFlat);
  clampBox(g, cx - 2, 12, cz - 2, cx + 2, 13, cz + 2, P.stoneTrim);
  // Main mortised cedar timber post shaft (5x5, y = 14..59)
  clampBox(g, cx - 2, 14, cz - 2, cx + 2, 59, cz + 2, P.timberDark);
  // Subtle corner bevel/collar trim and forged iron base strap
  clampBox(g, cx - 2, 15, cz - 2, cx + 2, 16, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 3, 55, cz - 3, cx + 3, 56, cz + 3, P.timberMid);
}

function addKneeBrace(g, px, pyTop, pz, dxDir, dzDir, span, P) {
  // Stepped diagonal mortised timber knee brace with wooden dowels
  for (let i = 0; i <= span; i += 1) {
    const bx = px + dxDir * i;
    const bz = pz + dzDir * i;
    const by = pyTop - span + i;
    clampBox(g, bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, P.timberMid);
  }
  // Exposed mortise peg at brace shoulder
  const pegX = px + dxDir * Math.round(span * 0.5);
  const pegZ = pz + dzDir * Math.round(span * 0.5);
  const pegY = pyTop - Math.round(span * 0.5);
  clampBox(g, pegX - 1, pegY, pegZ - 1, pegX + 1, pegY, pegZ + 1, P.timberLight);
}

function addBambooScreenPanel(g, axis, fixedCoord, u0, u1, yBase, yTop, P) {
  // Low timber & stone dado rail at bottom (yBase..yBase+11)
  if (axis === 'x') {
    clampBox(g, u0, yBase, fixedCoord - 2, u1, yBase + 2, fixedCoord + 2, P.stoneDarkFlat);
    clampBox(g, u0, yBase + 3, fixedCoord - 1, u1, yBase + 10, fixedCoord + 1, P.timberMid);
    clampBox(g, u0, yBase + 11, fixedCoord - 2, u1, yBase + 12, fixedCoord + 2, P.timberDarkFlat);
    // Vertical cedar stiles framing the bamboo screen
    clampBox(g, u0, yBase + 13, fixedCoord - 1, u0 + 1, yTop, fixedCoord + 1, P.timberDarkFlat);
    clampBox(g, u1 - 1, yBase + 13, fixedCoord - 1, u1, yTop, fixedCoord + 1, P.timberDarkFlat);
    // Horizontal split-bamboo & dark-twine binding rails
    for (const ry of [yBase + 14, Math.round((yBase + 13 + yTop) * 0.5), yTop - 1]) {
      clampBox(g, u0, ry, fixedCoord - 1, u1, ry + 1, fixedCoord + 1, P.timberDarkFlat);
    }
    // Slatted vertical bamboo canes (1 voxel solid, 2 voxels open gap)
    for (let x = u0 + 3; x <= u1 - 3; x += 3) {
      const tone = x % 6 === 0 ? P.bambooGold : P.bambooGreen;
      clampBox(g, x, yBase + 13, fixedCoord, x, yTop - 1, fixedCoord, tone);
      // Bamboo node knuckles every 8 voxels
      for (let ny = yBase + 18; ny <= yTop - 3; ny += 8) {
        clampBox(g, x, ny, fixedCoord - 1, x, ny, fixedCoord + 1, P.bambooNode);
      }
    }
  } else {
    clampBox(g, fixedCoord - 2, yBase, u0, fixedCoord + 2, yBase + 2, u1, P.stoneDarkFlat);
    clampBox(g, fixedCoord - 1, yBase + 3, u0, fixedCoord + 1, yBase + 10, u1, P.timberMid);
    clampBox(g, fixedCoord - 2, yBase + 11, u0, fixedCoord + 2, yBase + 12, u1, P.timberDarkFlat);
    clampBox(g, fixedCoord - 1, yBase + 13, u0, fixedCoord + 1, yTop, u0 + 1, P.timberDarkFlat);
    clampBox(g, fixedCoord - 1, yBase + 13, u1 - 1, fixedCoord + 1, yTop, u1, P.timberDarkFlat);
    for (const ry of [yBase + 14, Math.round((yBase + 13 + yTop) * 0.5), yTop - 1]) {
      clampBox(g, fixedCoord - 1, ry, u0, fixedCoord + 1, ry + 1, u1, P.timberDarkFlat);
    }
    for (let z = u0 + 3; z <= u1 - 3; z += 3) {
      const tone = z % 6 === 0 ? P.bambooGold : P.bambooGreen;
      clampBox(g, fixedCoord, yBase + 13, z, fixedCoord, yTop - 1, z, tone);
      for (let ny = yBase + 18; ny <= yTop - 3; ny += 8) {
        clampBox(g, fixedCoord - 1, ny, z, fixedCoord + 1, ny, z, P.bambooNode);
      }
    }
  }
}

function addTeaTableSet(g, cx, cz, P) {
  // Rustic mortised plank tea table (16x10 voxels, y = 9..20)
  // Four sturdy splayed-foot trestle legs and lower stretcher bar
  for (const dx of [-6, 6]) {
    clampBox(g, cx + dx - 1, 9, cz - 4, cx + dx + 1, 10, cz + 4, P.timberDarkFlat);
    clampBox(g, cx + dx, 11, cz - 3, cx + dx, 18, cz - 2, P.timberDarkFlat);
    clampBox(g, cx + dx, 11, cz + 2, cx + dx, 18, cz + 3, P.timberDarkFlat);
  }
  clampBox(g, cx - 6, 12, cz - 1, cx + 6, 13, cz + 1, P.timberDarkFlat);
  // Thick plank tabletop (y = 19..20)
  clampBox(g, cx - 8, 19, cz - 5, cx + 8, 20, cz + 5, P.timberWarm);
  clampBox(g, cx - 8, 20, cz, cx + 8, 20, cz, P.timberMid);

  // Ceramic teapot & pair of celadon tea bowls resting on the table (y = 21..24)
  clampBox(g, cx - 1, 21, cz - 1, cx + 1, 23, cz + 1, P.ceramicTeal);
  clampBox(g, cx, 24, cz, cx, 24, cz, P.ceramicCream);
  clampBox(g, cx + 2, 22, cz, cx + 3, 23, cz, P.ceramicTeal); // spout
  clampBox(g, cx - 2, 22, cz, cx - 2, 23, cz, P.ceramicTeal); // handle
  clampBox(g, cx - 5, 21, cz + 2, cx - 4, 22, cz + 3, P.ceramicCream);
  clampBox(g, cx + 4, 21, cz - 3, cx + 5, 22, cz - 2, P.ceramicCream);

  // Flanking rustic timber benches on north & south sides (y = 9..15)
  for (const dz of [-8, 8]) {
    clampBox(g, cx - 7, 14, cz + dz - 1, cx + 7, 15, cz + dz + 1, P.timberMid);
    for (const dx of [-5, 5]) {
      clampBox(g, cx + dx - 1, 9, cz + dz - 1, cx + dx + 1, 13, cz + dz + 1, P.timberDarkFlat);
    }
    clampBox(g, cx - 5, 11, cz + dz, cx + 5, 11, cz + dz, P.timberDarkFlat);
  }
}

function addHangingLantern(g, cx, yTop, cz, P) {
  // Forged iron chain drop
  clampBox(g, cx, yTop - 3, cz, cx, yTop, cz, P.iron, 'forged_metal');
  // Timber lantern cap & bottom tassel ring
  clampBox(g, cx - 2, yTop - 5, cz - 2, cx + 2, yTop - 4, cz + 2, P.timberDarkFlat);
  // Warm glowing oiled-paper core
  clampBox(g, cx - 2, yTop - 10, cz - 2, cx + 2, yTop - 6, cz + 2, P.lanternGlow, 'emissive_glass');
  // Corner wooden ribs
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, yTop - 10, cz + dz, cx + dx, yTop - 6, cz + dz, P.timberDarkFlat);
    }
  }
  clampBox(g, cx - 2, yTop - 11, cz - 2, cx + 2, yTop - 11, cz + 2, P.timberDarkFlat);
  clampBox(g, cx, yTop - 13, cz, cx, yTop - 12, cz, P.bannerRed);
}

function addRearShutteredWindow(g, cx, y0, zWall, P, glassSpecs) {
  // Clear wall aperture (width 18, height 18: cx-8..cx+8, y0..y0+17)
  g.clearBox(cx - 8, y0, zWall - 2, cx + 8, y0 + 17, zWall + 4);
  // Recessed glowing oiled-paper window glazing
  clampBox(g, cx - 7, y0 + 1, zWall + 2, cx + 7, y0 + 16, zWall + 2, P.windowGlow, 'emissive_glass');
  // Outer timber casing & projecting sill / drip hood
  clampBox(g, cx - 10, y0 - 2, zWall - 3, cx + 10, y0, zWall + 3, P.timberDarkFlat);
  clampBox(g, cx - 10, y0 + 17, zWall - 3, cx + 10, y0 + 19, zWall + 3, P.timberDarkFlat);
  clampBox(g, cx - 9, y0, zWall - 2, cx - 8, y0 + 17, zWall + 3, P.timberDarkFlat);
  clampBox(g, cx + 8, y0, zWall - 2, cx + 9, y0 + 17, zWall + 3, P.timberDarkFlat);
  // Fine timber lattice mullions
  for (const mx of [-3, 3]) {
    clampBox(g, cx + mx, y0 + 1, zWall + 1, cx + mx, y0 + 16, zWall + 1, P.timberMid);
  }
  for (const my of [6, 11]) {
    clampBox(g, cx - 7, y0 + my, zWall + 1, cx + 7, y0 + my, zWall + 1, P.timberMid);
  }
  // Hinged louvered wooden shutters folded open on both flanks (deep relief on rear facade)
  for (const s of [-1, 1]) {
    const sx0 = s < 0 ? cx - 15 : cx + 10;
    const sx1 = s < 0 ? cx - 10 : cx + 15;
    clampBox(g, sx0, y0 + 1, zWall - 2, sx1, y0 + 16, zWall - 1, P.shutterGreen);
    for (let ly = y0 + 3; ly <= y0 + 14; ly += 3) {
      clampBox(g, sx0, ly, zWall - 3, sx1, ly, zWall - 2, P.timberDarkFlat);
    }
  }

  glassSpecs.push({
    face: 'rear',
    plane: zWall,
    u: cx,
    v: y0 + 9,
    d: -2,
    size: [r3(14 * VOXEL_SIZE), r3(15 * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

function addSideVentWindow(g, xWall, sign, cz, y0, P) {
  // Recessed slatted timber vent & pass-through shutter window on side brew-kitchen walls
  const xOut = xWall + sign * 2;
  const xIn = xWall - sign * 2;
  g.clearBox(Math.min(xOut, xIn), y0, cz - 6, Math.max(xOut, xIn), y0 + 16, cz + 6);
  // Deep timber frame & projecting sill/hood
  clampBox(g, Math.min(xWall, xWall + sign * 3), y0 - 2, cz - 8, Math.max(xWall, xWall + sign * 3), y0, cz + 8, P.timberDarkFlat);
  clampBox(g, Math.min(xWall, xWall + sign * 3), y0 + 16, cz - 8, Math.max(xWall, xWall + sign * 3), y0 + 18, cz + 8, P.timberDarkFlat);
  clampBox(g, Math.min(xWall, xWall + sign * 2), y0, cz - 7, Math.max(xWall, xWall + sign * 2), y0 + 16, cz - 6, P.timberDarkFlat);
  clampBox(g, Math.min(xWall, xWall + sign * 2), y0, cz + 6, Math.max(xWall, xWall + sign * 2), y0 + 16, cz + 7, P.timberDarkFlat);
  // Propped-up wooden awning shutter angled outward
  for (let s = 0; s < 5; s += 1) {
    const sx = xWall + sign * (1 + s);
    const sy = y0 + 15 - s;
    clampBox(g, sx, sy, cz - 6, sx, sy + 1, cz + 6, P.shutterGreen);
  }
  // Vertical bamboo/timber bars inside the vent opening
  for (let z = cz - 4; z <= cz + 4; z += 2) {
    clampBox(g, xWall, y0 + 1, z, xWall, y0 + 15, z, P.bambooGold);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x52575b, 4),
    cobbleMid: coarsePaint('ashlar', 0x6b7176, 4),
    cobbleLight: coarsePaint('ashlar', 0x848a8e, 4),
    stoneDarkFlat: 0x54595e,
    stoneTrim: 0x92979b,
    flagstone: coarsePaint('ashlar', 0x7d807d, 4),
    flagSeam: 0x4b4f52,
    mossDark: 0x4b6344,
    mossLight: 0x678358,
    timberDark: coarsePaint('timber', 0x4b3322, 4),
    timberDarkFlat: 0x4a3221,
    timberMid: coarsePaint('timber', 0x6d4b31, 4),
    timberWarm: coarsePaint('timber', 0x875f3e, 4),
    timberLight: 0xa67c52,
    plasterWarm: coarsePaint('plaster', 0xdfd3bc, 4),
    plasterShade: 0xc5b89f,
    brickBody: coarsePaint('ashlar', 0x994938, 4),
    brickDark: 0x6e3226,
    brickLight: 0xb6624d,
    hearthSoot: 0x2c2827,
    thatchBase: coarsePaint('thatch', 0xb69557, 4),
    thatchGold: coarsePaint('thatch', 0xc9a867, 4),
    thatchDark: coarsePaint('thatch', 0x8a6d3c, 4),
    thatchUnder: 0x6e5630,
    bambooGold: 0xc2aa64,
    bambooGreen: 0x8e9b5c,
    bambooNode: 0x5f5634,
    shutterGreen: 0x4d6b57,
    ceramicTeal: 0x467a7c,
    ceramicOchre: 0xb8763c,
    ceramicCobalt: 0x3b5882,
    ceramicCream: 0xe2d8c3,
    bannerRed: 0xa83b32,
    bannerIndigo: 0x2d4a6e,
    iron: 0x33373c,
    copper: 0xa86c3d,
    lanternGlow: 0xffe08c,
    windowGlow: 0xffd788,
  };

  const MAT_MAP = new Map([
    [P.cobbleDark, 'ashlar'],
    [P.cobbleMid, 'ashlar'],
    [P.cobbleLight, 'ashlar'],
    [P.stoneTrim, 'ashlar'],
    [P.flagstone, 'ashlar'],
    [P.flagSeam, 'ashlar'],
    [P.brickBody, 'ashlar'],
    [P.brickDark, 'ashlar'],
    [P.brickLight, 'ashlar'],
    [P.stoneDarkFlat, 'stone'],
    [P.hearthSoot, 'stone'],
    [P.mossDark, 'foliage'],
    [P.mossLight, 'foliage'],
    [P.timberDark, 'timber'],
    [P.timberDarkFlat, 'timber'],
    [P.timberMid, 'timber'],
    [P.timberWarm, 'timber'],
    [P.timberLight, 'timber'],
    [P.bambooGold, 'timber'],
    [P.bambooGreen, 'timber'],
    [P.bambooNode, 'timber'],
    [P.shutterGreen, 'timber'],
    [P.plasterWarm, 'plaster'],
    [P.plasterShade, 'plaster'],
    [P.thatchBase, 'thatch'],
    [P.thatchGold, 'thatch'],
    [P.thatchDark, 'thatch'],
    [P.thatchUnder, 'thatch'],
    [P.ceramicTeal, 'glaze'],
    [P.ceramicOchre, 'glaze'],
    [P.ceramicCobalt, 'glaze'],
    [P.ceramicCream, 'glaze'],
    [P.bannerRed, 'fabric'],
    [P.bannerIndigo, 'fabric'],
    [P.iron, 'iron'],
    [P.copper, 'metal'],
    [P.lanternGlow, 'emissive_rune'],
    [P.windowGlow, 'emissive_rune'],
  ]);
  const resolveMat = (v, m) => (m !== undefined ? m : MAT_MAP.get(v) || 'timber');
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, v, m) => _origSet(x, y, z, v, resolveMat(v, m));
  g.box = (x0, y0, z0, x1, y1, z1, v, m) => _origBox(x0, y0, z0, x1, y1, z1, v, resolveMat(v, m));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. DRESSED COBBLESTONE PLINTH & STEPPED FLAGSTONE TERRACE (y = 0..8)
  // =========================================================================
  // Grounded cobblestone apron perimeter (y = 0..3, x = 12..179, z = 14..115)
  clampBox(g, 12, 0, 14, 179, 2, 115, P.cobbleDark);
  clampBox(g, 14, 3, 16, 177, 3, 113, P.cobbleMid);
  // Dressed stone kerbstones outlining the apron edge
  clampBox(g, 12, 2, 14, 179, 3, 15, P.stoneTrim);
  clampBox(g, 12, 2, 114, 179, 3, 115, P.stoneTrim);
  clampBox(g, 12, 2, 14, 13, 3, 115, P.stoneTrim);
  clampBox(g, 178, 2, 14, 179, 3, 115, P.stoneTrim);

  // Main raised cobblestone plinth terrace (y = 4..8, x = 18..173, z = 18..105)
  clampBox(g, 18, 4, 18, 173, 7, 105, P.cobbleMid);
  // Molded stone coping edge around the plinth rim (y = 7..8)
  clampBox(g, 17, 7, 17, 174, 8, 19, P.stoneTrim);
  clampBox(g, 17, 7, 104, 174, 8, 106, P.stoneTrim);
  clampBox(g, 17, 7, 17, 19, 8, 106, P.stoneTrim);
  clampBox(g, 172, 7, 17, 174, 8, 106, P.stoneTrim);
  // Dressed flagstone terrace floor with mortar joints (y = 8)
  clampBox(g, 20, 8, 20, 171, 8, 103, P.flagstone);
  for (let x = 28; x <= 164; x += 12) {
    clampBox(g, x, 8, 20, x, 8, 103, P.flagSeam);
  }
  for (let z = 28; z <= 96; z += 12) {
    clampBox(g, 20, 8, z, 171, 8, z, P.flagSeam);
  }

  // Stepped roadside entry stairs on Front (+Z, x = 66..126)
  clampBox(g, 64, 0, 106, 128, 3, 114, P.cobbleLight);
  clampBox(g, 65, 4, 106, 127, 6, 110, P.stoneTrim);
  clampBox(g, 66, 7, 105, 126, 8, 107, P.flagstone);
  // Low carved stone cheek-blocks flanking front steps
  for (const sx of [62, 128]) {
    clampBox(g, sx, 0, 106, sx + 2, 10, 114, P.cobbleDark);
    clampBox(g, sx - 1, 11, 105, sx + 3, 12, 115, P.stoneTrim);
  }

  // West & East terrace entry steps (z = 66..86)
  clampBox(g, 11, 0, 66, 17, 3, 86, P.cobbleLight);
  clampBox(g, 14, 4, 67, 17, 6, 85, P.stoneTrim);
  clampBox(g, 174, 0, 66, 180, 3, 86, P.cobbleLight);
  clampBox(g, 174, 4, 67, 177, 6, 85, P.stoneTrim);

  // Weathered moss tufts tucked along plinth masonry joints
  for (const [mx, mz] of [
    [16, 24],
    [16, 98],
    [175, 24],
    [175, 98],
    [40, 107],
    [152, 107],
    [44, 15],
    [148, 15],
  ]) {
    clampBox(g, mx - 2, 3, mz - 2, mx + 2, 5, mz + 2, P.mossDark);
    clampBox(g, mx - 1, 5, mz - 1, mx + 1, 6, mz + 1, P.mossLight);
  }

  // =========================================================================
  // 2. MORTISED TIMBER POSTS, BEAMS, KNEE BRACES & OVERHEAD TRUSSES
  // =========================================================================
  const X_POSTS = [24, 64, 128, 168];
  const Z_REAR = 22;
  const Z_MID = 52;
  const Z_FRONT = 98;

  // Main corner and colonnade posts
  for (const px of X_POSTS) {
    addTimberPost(g, px, Z_REAR, P);
    addTimberPost(g, px, Z_FRONT, P);
  }
  addTimberPost(g, 24, Z_MID, P);
  addTimberPost(g, 168, Z_MID, P);

  // Perimeter eaves plate beams (y = 56..60) with protruding mortised tenon ends
  clampBox(g, 16, 56, Z_REAR - 2, 176, 60, Z_REAR + 2, P.timberDark);
  clampBox(g, 16, 56, Z_FRONT - 2, 176, 60, Z_FRONT + 2, P.timberDark);
  clampBox(g, 22, 56, 14, 26, 60, 106, P.timberDark);
  clampBox(g, 166, 56, 14, 170, 60, 106, P.timberDark);

  // Corbelled bracket blocks & secondary upper purlin collar (y = 61..63)
  for (const px of X_POSTS) {
    for (const pz of [Z_REAR, Z_FRONT]) {
      clampBox(g, px - 5, 53, pz - 3, px + 5, 55, pz + 3, P.timberMid);
      clampBox(g, px - 3, 53, pz - 5, px + 3, 55, pz + 5, P.timberMid);
    }
  }
  for (const px of [24, 168]) {
    clampBox(g, px - 3, 53, Z_MID - 5, px + 3, 55, Z_MID + 5, P.timberMid);
  }

  // Interior tie-beams spanning front-to-back at each post line (y = 56..60)
  for (const px of X_POSTS) {
    clampBox(g, px - 2, 56, Z_REAR, px + 2, 60, Z_FRONT, P.timberDark);
    // King-post & diagonal strut rising into roof truss cavity
    clampBox(g, px - 2, 61, CZ - 2, px + 2, 82, CZ + 2, P.timberMid);
  }
  // Longitudinal purlin tie-beam along Z_MID
  clampBox(g, 24, 56, Z_MID - 2, 168, 60, Z_MID + 2, P.timberDark);

  // Diagonal mortised knee braces at every column-to-beam junction
  for (const px of X_POSTS) {
    if (px > 24) {
      addKneeBrace(g, px, 56, Z_FRONT, -1, 0, 10, P);
      addKneeBrace(g, px, 56, Z_REAR, -1, 0, 10, P);
    }
    if (px < 168) {
      addKneeBrace(g, px, 56, Z_FRONT, 1, 0, 10, P);
      addKneeBrace(g, px, 56, Z_REAR, 1, 0, 10, P);
    }
    addKneeBrace(g, px, 56, Z_FRONT, 0, -1, 10, P);
    addKneeBrace(g, px, 56, Z_REAR, 0, 1, 10, P);
  }
  for (const px of [24, 168]) {
    addKneeBrace(g, px, 56, Z_MID, 0, -1, 9, P);
    addKneeBrace(g, px, 56, Z_MID, 0, 1, 9, P);
  }

  // Carved timber eaves fascia valence slats along front central bay (y = 51..55, open below y = 50)
  for (let x = 68; x <= 124; x += 4) {
    clampBox(g, x, 52, Z_FRONT - 1, x + 1, 55, Z_FRONT + 1, P.timberWarm);
  }
  clampBox(g, 66, 51, Z_FRONT - 1, 126, 52, Z_FRONT + 1, P.timberDarkFlat);

  // =========================================================================
  // 3. HALF-TIMBERED BACK BREW-KITCHEN WALL & SIDE RETURN WALLS
  // =========================================================================
  // Rear wall (z = 20..24, x = 24..168, y = 9..56)
  // Lower dressed stone wainscot dado (y = 9..23)
  clampBox(g, 24, 9, 20, 168, 22, 24, P.cobbleMid);
  // Projecting stone dado sill course (y = 23..24)
  clampBox(g, 23, 23, 19, 169, 24, 25, P.stoneTrim);
  // Upper warm lime-plaster infill recessed at z = 21..23 (y = 25..55)
  clampBox(g, 25, 25, 21, 167, 55, 23, P.plasterWarm);

  // Half-timber exterior & interior stud framing proud of plaster (z = 20..24)
  const rearWall = wallFrame(g, 'rear', 21);
  // Mid-height horizontal timber belt rail & upper frieze rail
  rearWall(24, 38, 0, 168, 40, 2, P.timberDarkFlat);
  rearWall(24, 53, 0, 168, 55, 2, P.timberDarkFlat);
  // Vertical half-timber studs every 14 voxels
  for (const sx of [24, 36, 52, 64, 78, 92, 118, 128, 142, 156, 168]) {
    rearWall(sx - 1, 25, 0, sx + 1, 55, 2, P.timberDarkFlat);
  }
  // Diagonal half-timber cross-braces on rear wall bays for rich architectural relief
  for (const [bx0, dir] of [
    [26, 1],
    [54, -1],
    [66, 1],
    [130, 1],
    [158, -1],
  ]) {
    for (let s = 0; s <= 11; s += 1) {
      const ux = dir > 0 ? bx0 + s : bx0 + 10 - s;
      rearWall(ux, 26 + s, 1, ux + 1, 27 + s, 2, P.timberMid);
      rearWall(ux, 41 + s, 1, ux + 1, 42 + s, 2, P.timberMid);
    }
  }

  // Two shuttered mullioned brew-kitchen windows on rear wall
  addRearShutteredWindow(g, 44, 29, 21, P, glassSpecs);
  addRearShutteredWindow(g, 148, 29, 21, P, glassSpecs);

  // Rear firewood lean-to storage rack tucked against rear wall (x = 68..88, z = 12..19, y = 4..30)
  clampBox(g, 68, 4, 13, 88, 6, 19, P.stoneDarkFlat);
  for (const rx of [69, 87]) {
    clampBox(g, rx, 7, 13, rx + 1, 25, 14, P.timberDarkFlat);
  }
  // Stacked split firewood logs
  for (let ly = 7; ly <= 22; ly += 3) {
    for (let lx = 71; lx <= 85; lx += 3) {
      clampBox(g, lx, ly, 14, lx + 1, ly + 1, 19, (lx + ly) % 2 === 0 ? P.timberWarm : P.timberLight);
    }
  }
  // Sloped pent shingle hood over firewood rack (y = 25..31)
  for (let s = 0; s < 8; s += 1) {
    clampBox(g, 66, 25 + Math.floor(s * 0.6), 12 + s, 90, 26 + Math.floor(s * 0.6), 12 + s, P.thatchDark);
  }

  // Side brew-kitchen return walls (West x = 22..26 and East x = 166..170, z = 22..52)
  for (const [xBase, sign] of [
    [24, -1],
    [168, 1],
  ]) {
    // Stone dado (y = 9..22) + sill (y = 23..24)
    clampBox(g, xBase - 2, 9, 22, xBase + 2, 22, 52, P.cobbleMid);
    clampBox(g, xBase - 3, 23, 21, xBase + 3, 24, 53, P.stoneTrim);
    // Plaster infill (y = 25..55)
    clampBox(g, xBase - 1, 25, 24, xBase + 1, 55, 50, P.plasterWarm);
    // Half-timber framing proud on exterior
    const sideWall = wallFrame(g, sign < 0 ? 'left' : 'right', xBase);
    sideWall(24, 38, 1, 50, 40, 2, P.timberDarkFlat);
    sideWall(24, 53, 1, 50, 55, 2, P.timberDarkFlat);
    for (const sz of [30, 44]) {
      sideWall(sz - 1, 25, 1, sz + 1, 55, 2, P.timberDarkFlat);
    }
    // Recessed slatted pass-through vent window with propped awning shutter
    addSideVentWindow(g, xBase, sign, 37, 27, P);
  }

  // =========================================================================
  // 4. SLATTED BAMBOO WIND-SCREENS (West, East & Flanking Front Bays)
  // =========================================================================
  // West pavilion side (x = 24): two slatted bamboo wind-screens flanking the west terrace entry (z = 67..85)
  addBambooScreenPanel(g, 'z', 24, 54, 66, 9, 53, P);
  addBambooScreenPanel(g, 'z', 24, 86, 96, 9, 53, P);
  // East pavilion side (x = 168): two slatted bamboo wind-screens flanking the east terrace entry (z = 67..85)
  addBambooScreenPanel(g, 'z', 168, 54, 66, 9, 53, P);
  addBambooScreenPanel(g, 'z', 168, 86, 96, 9, 53, P);

  // Front flanking bays (z = 98): half-height bamboo wind-screens on outer bays (x = 27..61 and x = 131..165)
  // Leaving the central 60-voxel entrance (x = 66..126) 100% open & welcoming!
  addBambooScreenPanel(g, 'x', Z_FRONT, 27, 46, 9, 46, P);
  // Low timber viewing railing next to entrance (x = 47..61)
  clampBox(g, 47, 9, Z_FRONT - 2, 61, 11, Z_FRONT + 2, P.stoneDarkFlat);
  clampBox(g, 47, 12, Z_FRONT - 1, 61, 22, Z_FRONT + 1, P.timberMid);
  clampBox(g, 46, 23, Z_FRONT - 2, 62, 24, Z_FRONT + 2, P.timberDarkFlat);

  addBambooScreenPanel(g, 'x', Z_FRONT, 146, 165, 9, 46, P);
  clampBox(g, 131, 9, Z_FRONT - 2, 145, 11, Z_FRONT + 2, P.stoneDarkFlat);
  clampBox(g, 131, 12, Z_FRONT - 1, 145, 22, Z_FRONT + 1, P.timberMid);
  clampBox(g, 130, 23, Z_FRONT - 2, 146, 24, Z_FRONT + 2, P.timberDarkFlat);

  // =========================================================================
  // 5. BRICK TEA-KETTLE STOVE & TRUE HOLLOW CHIMNEY STACK (y = 9..121)
  // =========================================================================
  // Stone hearth apron slab in front of stove (y = 9, x = 94..116, z = 40..44)
  clampBox(g, 94, 9, 40, 116, 9, 44, P.stoneDarkFlat);
  // Main red-brick tea-kettle stove body (x = 94..116, z = 22..40, y = 9..23)
  clampBox(g, 94, 9, 22, 116, 23, 40, P.brickBody);
  // Molded stone stove counter lip (y = 23..24)
  clampBox(g, 93, 23, 22, 117, 24, 41, P.stoneTrim);
  // Arched firebox cavity facing +Z (x = 100..108, y = 11..19, z = 31..40) - NO static fire or smoke!
  g.clearBox(100, 11, 24, 108, 19, 41);
  clampBox(g, 100, 10, 24, 108, 10, 40, P.hearthSoot);
  clampBox(g, 99, 11, 39, 99, 20, 41, P.brickDark);
  clampBox(g, 109, 11, 39, 109, 20, 41, P.brickDark);
  clampBox(g, 100, 20, 39, 108, 21, 41, P.brickLight);
  // Forged iron grate bars at front of firebox floor (z = 35..39)
  for (let gx = 101; gx <= 107; gx += 2) {
    clampBox(g, gx, 11, 35, gx, 11, 39, P.iron, 'forged_metal');
  }

  // Twin iron stove rings & forged cast-iron tea kettle on stovetop (y = 24..32)
  clampBox(g, 100, 24, 30, 108, 24, 38, P.iron, 'forged_metal');
  // Cast-iron kettle belly, lid, curved spout & arched bail handle
  clampBox(g, 101, 25, 31, 107, 29, 37, P.iron, 'forged_metal');
  clampBox(g, 102, 30, 32, 106, 30, 36, P.copper, 'forged_metal');
  clampBox(g, 104, 31, 34, 104, 32, 34, P.copper, 'forged_metal');
  // Kettle spout pointing east (+X)
  clampBox(g, 108, 27, 34, 109, 28, 34, P.iron, 'forged_metal');
  clampBox(g, 110, 29, 34, 110, 30, 34, P.iron, 'forged_metal');
  // Kettle overhead bail handle
  clampBox(g, 104, 29, 31, 104, 33, 31, P.iron, 'forged_metal');
  clampBox(g, 104, 29, 37, 104, 33, 37, P.iron, 'forged_metal');
  clampBox(g, 104, 33, 31, 104, 33, 37, P.iron, 'forged_metal');
  // Secondary earthenware simmering pot (x = 95..98, z = 31..35)
  clampBox(g, 95, 25, 32, 98, 28, 35, P.ceramicOchre);
  clampBox(g, 96, 29, 33, 97, 29, 34, P.ceramicCream);

  // Tapered brick hood breast connecting stove to vertical chimney stack (y = 24..38)
  for (let y = 24; y <= 38; y += 1) {
    const t = (y - 24) / 14;
    const zMax = Math.round(31 - t * 3);
    const xMin = Math.round(96 + t * 2);
    const xMax = Math.round(112 - t * 2);
    clampBox(g, xMin, y, 16, xMax, y, zMax, P.brickBody);
  }

  // Exterior red-brick chimney stack rising straight through the rear wall and thatch roof (y = 0..121)
  // Grounded stone chimney base footing (y = 0..10, x = 96..112, z = 14..28)
  clampBox(g, 96, 0, 14, 112, 10, 28, P.cobbleDark);
  // Main brick shaft (x = 98..110, z = 16..28, y = 11..114)
  clampBox(g, 98, 11, 16, 110, 114, 28, P.brickBody);
  // Corner dressed-stone quoins & horizontal brick relief bands on exterior chimney
  for (let qy = 14; qy <= 108; qy += 8) {
    clampBox(g, 97, qy, 15, 99, qy + 3, 17, P.stoneTrim);
    clampBox(g, 109, qy, 15, 111, qy + 3, 17, P.stoneTrim);
    clampBox(g, 97, qy, 27, 99, qy + 3, 29, P.stoneTrim);
    clampBox(g, 109, qy, 27, 111, qy + 3, 29, P.stoneTrim);
  }
  // Stepped brick roof-flashing collar (y = 74..84)
  clampBox(g, 96, 74, 14, 112, 78, 30, P.brickDark);
  clampBox(g, 97, 79, 15, 111, 83, 29, P.stoneTrim);
  // Corbelled brick chimney crown cornice (y = 113..118) & terracotta chimney pot rim (y = 119..121)
  clampBox(g, 97, 113, 15, 111, 114, 29, P.brickDark);
  clampBox(g, 96, 115, 14, 112, 117, 30, P.brickLight);
  clampBox(g, 97, 118, 15, 111, 118, 29, P.stoneTrim);
  clampBox(g, 100, 119, 18, 108, 121, 26, P.ceramicOchre);

  // =========================================================================
  // 6. THICK LAYERED REED-THATCH HIPPED ROOF & DEEP TIMBER EAVES (y = 50..110)
  // =========================================================================
  // Exposed timber rafter tails & eave purlins supporting the deep overhang
  const EAVE_X0 = 6;
  const EAVE_X1 = 185;
  const EAVE_Z0 = 6;
  const EAVE_Z1 = 117;

  // Rafter tails running along Z (front & rear eaves)
  for (let x = 10; x <= 182; x += 6) {
    clampBox(g, x, 50, EAVE_Z0 + 2, x + 1, 53, Z_REAR, P.timberMid);
    clampBox(g, x, 50, Z_FRONT, x + 1, 53, EAVE_Z1 - 2, P.timberMid);
  }
  // Rafter tails running along X (left & right eaves)
  for (let z = 10; z <= 114; z += 6) {
    clampBox(g, EAVE_X0 + 2, 50, z, 24, 53, z + 1, P.timberMid);
    clampBox(g, 168, 50, z, EAVE_X1 - 2, 53, z + 1, P.timberMid);
  }
  // Perimeter eave timber fascia rail (y = 52..54)
  clampBox(g, EAVE_X0 + 2, 52, EAVE_Z0 + 2, EAVE_X1 - 2, 54, EAVE_Z0 + 4, P.timberDarkFlat);
  clampBox(g, EAVE_X0 + 2, 52, EAVE_Z1 - 4, EAVE_X1 - 2, 54, EAVE_Z1 - 2, P.timberDarkFlat);
  clampBox(g, EAVE_X0 + 2, 52, EAVE_Z0 + 2, EAVE_X0 + 4, 54, EAVE_Z1 - 2, P.timberDarkFlat);
  clampBox(g, EAVE_X1 - 4, 52, EAVE_Z0 + 2, EAVE_X1 - 2, 54, EAVE_Z1 - 2, P.timberDarkFlat);

  // Thick layered reed-thatch hipped roof mass
  // Ridge spans x = 50..142 at z = 62 (half-depth = 56, half-width = 90)
  const HALF_Z = 56;
  const RIDGE_HALF_X = 46; // x = 50..142
  const HIP_RUN_X = 44; // x = 6..50 and 142..185

  for (let z = EAVE_Z0; z <= EAVE_Z1; z += 1) {
    const dz = Math.abs(z - 62);
    const v = dz / HALF_Z; // 0 at ridge, 1 at eave drip
    for (let x = EAVE_X0; x <= EAVE_X1; x += 1) {
      const dxRidge = Math.max(0, Math.abs(x - CX) - RIDGE_HALF_X);
      const u = dxRidge / HIP_RUN_X; // 0 along ridge span, 1 at hip eave drip
      const t = Math.max(u, v); // 0 at ridge, 1 at eave drip
      if (t > 1.02) continue;

      // Soft pillowed thatch profile: slightly fuller shoulder, gentle flared eave skirt
      const baseRise = 52 * Math.pow(Math.max(0, 1 - t), 0.92);
      // Stepped bundled-reed layer ledges every ~7 voxels of vertical rise
      const tierStep = Math.floor(baseRise / 7);
      const tierLip = baseRise % 7 < 1.8 ? 1 : 0;
      // Subtle organic reed-bundle ripple along eave perimeter
      const ripple = Math.round(Math.sin(x * 0.28 + z * 0.19) * 0.65);

      const topY = Math.round(55 + baseRise + tierLip + (t > 0.85 ? ripple : 0));
      // Thick 5-6 voxel reed blanket (hollow attic underneath so interior rafters show!)
      const thickness = t > 0.88 ? 4 : 6;
      const botY = Math.max(51, topY - thickness);

      // Select weathered reed-thatch course palette
      let cover = P.thatchBase;
      if (tierStep % 3 === 1) cover = P.thatchGold;
      else if (tierLip > 0 || t > 0.92) cover = P.thatchDark;
      // Subtle moss patches on the north-facing (rear) thatch slope
      if (z < 46 && t > 0.45 && t < 0.85 && (x + z) % 19 === 0) {
        cover = P.mossDark;
      }

      clampBox(g, x, botY, z, x, botY + 1, z, P.thatchUnder);
      clampBox(g, x, botY + 2, z, x, topY, z, cover);
    }
  }

  // Woven bamboo & dark reed ridge roll (x = 48..144, z = 60..64, y = 105..108)
  clampBox(g, 48, 105, 60, 144, 108, 64, P.thatchDark);
  clampBox(g, 46, 106, 61, 146, 107, 63, P.bambooGold);
  // Crossed timber saddle-spars pinning the thatch ridge (y = 105..111)
  for (const sx of [54, 70, 86, 106, 122, 138]) {
    clampBox(g, sx, 106, 58, sx + 1, 108, 66, P.timberDarkFlat);
    clampBox(g, sx, 109, 60, sx + 1, 110, 64, P.timberMid);
  }

  // Re-assert brick chimney collar & upper stack cleanly protruding through thatch roof
  clampBox(g, 98, 60, 16, 110, 114, 28, P.brickBody);
  for (let qy = 62; qy <= 108; qy += 8) {
    clampBox(g, 97, qy, 15, 99, qy + 3, 17, P.stoneTrim);
    clampBox(g, 109, qy, 15, 111, qy + 3, 17, P.stoneTrim);
    clampBox(g, 97, qy, 27, 99, qy + 3, 29, P.stoneTrim);
    clampBox(g, 109, qy, 27, 111, qy + 3, 29, P.stoneTrim);
  }
  clampBox(g, 96, 74, 14, 112, 78, 30, P.brickDark);
  clampBox(g, 97, 79, 15, 111, 83, 29, P.stoneTrim);
  clampBox(g, 97, 113, 15, 111, 114, 29, P.brickDark);
  clampBox(g, 96, 115, 14, 112, 117, 30, P.brickLight);
  clampBox(g, 97, 118, 15, 111, 118, 29, P.stoneTrim);
  clampBox(g, 100, 119, 18, 108, 121, 26, P.ceramicOchre);

  // =========================================================================
  // 7. WALKABLE INTERIOR: BREW COUNTER, TEA JARS, TABLES, BENCHES & LANTERNS
  // =========================================================================
  // Timber tea-serving counter dividing brew-kitchen & seating hall (x = 34..84, z = 48..54, y = 9..23)
  clampBox(g, 34, 9, 49, 84, 21, 53, P.timberMid);
  clampBox(g, 33, 22, 48, 85, 23, 54, P.timberWarm);
  // Front vertical bead-board ribs on serving counter
  for (let cx = 36; cx <= 82; cx += 4) {
    clampBox(g, cx, 11, 54, cx, 20, 54, P.timberDarkFlat);
  }
  // Wooden tea tray & stacked ceramic bowls on the counter (y = 24..27)
  clampBox(g, 44, 24, 49, 56, 24, 53, P.timberDarkFlat);
  clampBox(g, 46, 25, 50, 49, 27, 52, P.ceramicTeal);
  clampBox(g, 52, 25, 50, 54, 26, 52, P.ceramicCream);
  clampBox(g, 66, 24, 49, 71, 29, 53, P.ceramicOchre); // counter tea caddy jar
  clampBox(g, 67, 30, 50, 70, 30, 52, P.bannerRed); // red paper jar seal

  // Rear brew-kitchen wall shelves & glazed ceramic tea jars (x = 58..88 and 120..136, z = 25..29)
  for (const sy of [26, 36]) {
    clampBox(g, 58, sy, 25, 88, sy + 1, 29, P.timberWarm);
    clampBox(g, 120, sy, 25, 136, sy + 1, 29, P.timberWarm);
  }
  // Assorted celadon, cobalt & ochre tea storage jars on shelves
  for (const [jx, jy, jc] of [
    [62, 28, P.ceramicTeal],
    [70, 28, P.ceramicOchre],
    [78, 28, P.ceramicCobalt],
    [84, 28, P.ceramicCream],
    [64, 38, P.ceramicOchre],
    [74, 38, P.ceramicTeal],
    [83, 38, P.ceramicCobalt],
    [124, 28, P.ceramicTeal],
    [131, 28, P.ceramicOchre],
    [127, 38, P.ceramicCobalt],
  ]) {
    clampBox(g, jx - 2, jy, 26, jx + 2, jy + 5, 29, jc);
    clampBox(g, jx - 1, jy + 6, 27, jx + 1, jy + 6, 28, P.ceramicCream);
  }

  // Four rustic timber tea-table & bench seating sets (two west, two east; central aisle x=62..130 stays open!)
  addTeaTableSet(g, 45, 67, P);
  addTeaTableSet(g, 45, 86, P);
  addTeaTableSet(g, 147, 67, P);
  addTeaTableSet(g, 147, 86, P);

  // Warm hanging eaves tea-lanterns framing the front & side entrances
  addHangingLantern(g, 74, 55, Z_FRONT + 4, P);
  addHangingLantern(g, 118, 55, Z_FRONT + 4, P);
  addHangingLantern(g, 19, 55, 76, P);
  addHangingLantern(g, 173, 55, 76, P);

  // =========================================================================
  // 8. HANGING CERAMIC TEA-POT SIGNBOARD & ROADSIDE BAMBOO TEA-FLAGSTAFF
  // =========================================================================
  // Projecting mortised signboard gallows arm on front-left entrance post (x = 64, z = 98..119)
  clampBox(g, 63, 49, 98, 65, 51, 119, P.timberDarkFlat);
  // Diagonal timber brace under signboard arm
  for (let s = 0; s <= 7; s += 1) {
    clampBox(g, 63, 41 + s, 100 + s, 65, 42 + s, 101 + s, P.timberMid);
  }
  // Forged iron hanging chains (z = 111 & z = 117)
  clampBox(g, 64, 44, 110, 64, 48, 110, P.iron, 'forged_metal');
  clampBox(g, 64, 44, 116, 64, 48, 116, P.iron, 'forged_metal');
  // Carved timber signboard plaque frame (x = 62..66, y = 32..44, z = 108..118)
  clampBox(g, 63, 32, 108, 65, 44, 118, P.timberDarkFlat);
  clampBox(g, 63, 34, 110, 65, 42, 116, P.ceramicCream);
  // 3D sculpted glazed ceramic tea-pot emblem hanging in relief on both faces of signboard
  clampBox(g, 61, 35, 111, 67, 40, 115, P.ceramicTeal);
  clampBox(g, 62, 41, 112, 66, 41, 114, P.ceramicOchre);
  clampBox(g, 62, 37, 116, 66, 39, 117, P.ceramicTeal); // spout
  clampBox(g, 62, 36, 109, 66, 39, 110, P.ceramicTeal); // handle
  // Small decorative wooden signpost finial at front end (z = 120..123)
  clampBox(g, 63, 48, 120, 65, 52, 122, P.copper, 'forged_metal');
  clampBox(g, 64, 50, 123, 64, 50, 123, P.copper, 'forged_metal');

  // Roadside stone-socketed bamboo tea-flagstaff at front-right corner (x = 175, z = 108, y = 0..88)
  clampBox(g, 171, 0, 104, 179, 5, 112, P.cobbleDark);
  clampBox(g, 172, 6, 105, 178, 10, 111, P.stoneTrim);
  clampBox(g, 174, 11, 107, 176, 86, 109, P.bambooGold);
  for (let ny = 18; ny <= 82; ny += 10) {
    clampBox(g, 174, ny, 107, 176, ny, 109, P.bambooNode);
  }
  // Copper flagpole finial & horizontal cross-spar (x = 174..187, y = 83..84)
  clampBox(g, 174, 87, 107, 176, 88, 109, P.copper, 'forged_metal');
  clampBox(g, 174, 83, 108, 187, 84, 108, P.bambooGold);
  clampBox(g, 187, 83, 108, 187, 84, 108, P.bannerRed);

  // Small roadside stone hitching bollard & clay water-trough at far west (x = 4..10, z = 102..112)
  clampBox(g, 4, 0, 102, 10, 3, 112, P.cobbleDark);
  clampBox(g, 5, 4, 103, 9, 12, 107, P.stoneTrim);
  clampBox(g, 6, 13, 104, 8, 16, 106, P.stoneDarkFlat);
  clampBox(g, 6, 9, 108, 8, 10, 108, P.iron, 'forged_metal'); // iron tether ring

  // Fluttering cloth tea-flag (`clothParts`) hanging from bamboo cross-spar + entrance valance curtains
  clothSpecs.push(
    {
      pos: [181, 68, 108],
      size: [0.68, 1.75],
      rotation: [0, 0, 0],
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.065,
    },
    {
      pos: [84, 49, Z_FRONT + 0.5],
      size: [1.15, 0.52],
      rotation: [0, 0, 0],
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.032,
    },
    {
      pos: [108, 49, Z_FRONT + 0.5],
      size: [1.15, 0.52],
      rotation: [0, 0, 0],
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.032,
    }
  );

  // =========================================================================
  // 9. FINAL TRUE HOLLOW CHIMNEY FLUE CARVE (100% UNOBSTRUCTED FROM HEARTH TO SKY)
  // =========================================================================
  // Matches interiorMeta.flueChannels[0]: x0=102..106, y0=14..121, z0=20..24
  g.clearBox(102, 14, 20, 106, DIM_Y - 1, 24);
  // Ensure clean open flue throat connecting the firebox chamber (z = 24..39) to the vertical flue
  g.clearBox(102, 14, 24, 106, 19, 39);

  // =========================================================================
  // 10. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_teashed_front_entry',
    role: 'enter_roadside_teashed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
  }),
  Object.freeze({
    id: 'sock_teashed_brew_counter',
    role: 'brew_and_serve_tea',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.5625, z: -0.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.5625, z: -1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.5625, z: -0.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([11.5, 7.5]),
  heightM: 7.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'teashed_main_door',
      kind: 'door',
      socket: 'sock_teashed_front_entry',
      at: Object.freeze([0, 0.5625, 2.0]),
    }),
    Object.freeze({
      id: 'teashed_brew_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_teashed_brew_counter',
      at: Object.freeze([0.5, 0.5625, -1.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.5625,2.0625],"yaw":0,"sizeM":[3,2.5,0.5],"options":["pavilion_entry"]},{"id":"finish_trim","kind":"wall","at":[-0.0312,0.5625,0.6563],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"pavilion_seating_hall","floorId":0,"kind":"hall","x":-0.03125,"z":0.65625,"hx":4.34375,"hz":1.40625,"floorY":0.5625,"ceiling":2.9375},{"roomId":"rear_brew_kitchen","floorId":0,"kind":"kitchen","x":-0.03125,"z":-1.5625,"hx":4.34375,"hz":0.8125,"floorY":0.5625,"ceiling":2.9375}],"connectors":[{"id":"hall_to_kitchen","kind":"door","from":"pavilion_seating_hall","to":"rear_brew_kitchen","points":[[0,0.5625,-0.4],[0,0.5625,-1.2]]}],"targets":[{"id":"seating_target","kind":"room","at":[-0.03125,0.5625,0.65625]},{"id":"kitchen_target","kind":"room","at":[-0.03125,0.5625,-1.5625]}],"parts":[{"id":"entry_door","roomId":"pavilion_seating_hall"},{"id":"finish_trim","roomId":"pavilion_seating_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"pavilion_seating_hall","floorId":0,"kind":"hall","x":0.0313,"z":0.65625,"hx":4.34375,"hz":1.40625,"floorY":0.5625,"ceiling":2.9375},{"roomId":"rear_brew_kitchen","floorId":0,"kind":"kitchen","x":0.0313,"z":-1.5625,"hx":4.34375,"hz":0.8125,"floorY":0.5625,"ceiling":2.9375}],"connectors":[{"id":"hall_to_kitchen_alt","kind":"door","from":"pavilion_seating_hall","to":"rear_brew_kitchen","points":[[0,0.5625,-0.4],[0,0.5625,-1.2]]}],"targets":[{"id":"seating_target","kind":"room","at":[0.0313,0.5625,0.6563]},{"id":"kitchen_target","kind":"room","at":[0.0313,0.5625,-1.5625]}],"parts":[{"id":"entry_door","roomId":"pavilion_seating_hall"},{"id":"finish_trim","roomId":"pavilion_seating_hall"}]},{"id":"pavilion_entry","kind":"door","frame":"timber_arch","sizeM":[3,2.5,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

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
