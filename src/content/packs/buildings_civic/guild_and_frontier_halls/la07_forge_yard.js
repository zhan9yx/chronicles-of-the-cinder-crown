/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_forge_yard.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_blacksmith_forge_yard` (铁匠锻院 / Blacksmith Forge Yard).
 *
 * Copperanvil Commonwealth two-story firebrick-and-granite blacksmith forge yard
 * featuring a heavy open timber-truss smithing shed porch, a recessed granite quench
 * trough cavity (waterCavities), twin bellows blast furnaces with true hollow vertical
 * chimney flues from ground hearth through the roof stacks (flueChannels), a pitched
 * dark-slate roof with vented ridge smoke monitor, mullioned workshop windows
 * (glassPanes), Copperanvil guild pennants (clothParts), and a walkable two-story
 * interior with carved staircase and upper armory finishing loft.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_blacksmith_forge_yard';

const VOXEL_M = 1 / 16;
const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 152;

// Fixed outer plinth bounds X=4..171 (10.50m), Z=4..147 (9.00m) for exact bottom-center pivot.
const PLINTH_X0 = 4;
const PLINTH_X1 = 171;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 147;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 88
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 76

const GRADE = 8;
const FLOOR2_Y = 66;
const PLATE = 112;

// Main two-story masonry hall wall planes:
// Leaves rear Z=4..17 for projecting twin blast-furnace chimney breasts,
// and front Z=113..147 for the open timber-truss smithing shed porch and yard.
const A = 14;
const B = 162;
const C = 18;
const D = 112;
const MAIN_CX = 88;
const MAIN_CZ = 65;

// Twin blast-furnace chimney centerlines
const CHIMNEY_W_X = 56;
const CHIMNEY_E_X = 120;
const CHIMNEY_Z = 17;
const CHIMNEY_TOP_Y = 150;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_smithing_yard_porch',
      name: 'Open Timber-Truss Smithing Shed Yard',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 14, y0: 9, z0: 113, x1: 162, y1: 62, z1: 145 }),
    }),
    Object.freeze({
      id: 'ground_forge_hall',
      name: 'Twin-Furnace Ground Forge Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 20, y0: 9, z0: 24, x1: 156, y1: 61, z1: 106 }),
    }),
    Object.freeze({
      id: 'upper_armory_finishing_loft',
      name: 'Upper Armory Finishing and Weapon-Rack Loft',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 20, y0: 66, z0: 24, x1: 156, y1: 111, z1: 106 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_armory_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 136, y0: 9, z0: 44, x1: 155, y1: 66, z1: 98 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_forge_hall_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(54 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 66, y0: 9, z0: 106, x1: 110, y1: 62, z1: 115 }),
    }),
    Object.freeze({
      id: 'front_yard_approach_bay',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(54 * VOXEL_M),
      clearHeightMeters: round4(52 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 61, y0: 9, z0: 138, x1: 115, y1: 60, z1: 147 }),
    }),
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(23 * VOXEL_M),
      clearHeightMeters: round4(40 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 77, y0: 9, z0: 14, x1: 99, y1: 48, z1: 24 }),
    }),
    Object.freeze({
      id: 'upper_loft_hoist_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: round4(21 * VOXEL_M),
      clearHeightMeters: round4(32 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 78, y0: 68, z0: 106, x1: 98, y1: 99, z1: 115 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'yard_stone_quench_trough',
      kind: 'quench_trough',
      bedY: round4(10 * VOXEL_M),
      lipY: round4(18 * VOXEL_M),
      surfaceY: round4(16.2 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 125, y0: 10, z0: 122, x1: 147, y1: 18, z1: 134 }),
      min: Object.freeze(localPos(125, 10, 122)),
      max: Object.freeze(localPos(148, 18.5, 135)),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 53, y0: 16, z0: 14, x1: 59, y1: CHIMNEY_TOP_Y, z1: 20 }),
      hearthFloors: Object.freeze([0]),
    }),
    Object.freeze({
      id: 'east_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 117, y0: 16, z0: 14, x1: 123, y1: CHIMNEY_TOP_Y, z1: 20 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁匠锻院',
  nameEn: 'Blacksmith Forge Yard',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  weeklyRentGp: 74,
  landlordNpcId: 'npc_copperanvil_forge_steward',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  footprintW: 10.5,
  footprintD: 9.0,
  wallHeightM: round4(PLATE * VOXEL_M),
  totalHeightM: round4((CHIMNEY_TOP_Y + 1) * VOXEL_M),
  doorClearWidthM: round4(45 * VOXEL_M),
  doorClearHeightM: round4(54 * VOXEL_M),
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'smithy', 'crafting', 'domain_workshop', 'leasable']),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course granite ashlar painter that greedy-meshes cleanly while keeping rich tonal variation.
function makeGranitePainter(baseHex) {
  const tones = [shiftHex(baseHex, -14), baseHex, shiftHex(baseHex, 11)];
  return (x, y, z) => {
    const course = Math.floor(y / 7);
    const block = Math.floor((x + z + (course % 2) * 9) / 18);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Kiln-fired refractory firebrick painter with soot weathering near chimney crowns.
function makeFirebrickPainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -13);
  const b = baseHex;
  const c = shiftHex(baseHex, 15);
  return (x, y, z) => {
    if (y > 134 && (x + z + y) % 4 === 0) return sootHex;
    const course = Math.floor(y / 4);
    const brick = Math.floor((x + z + (course % 2) * 4) / 8);
    const idx = ((brick * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

// Heavy dark slate shingle painter with staggered course lines.
function makeSlateRoofPainter(baseHex) {
  const dark = shiftHex(baseHex, -12);
  const mid = baseHex;
  const light = shiftHex(baseHex, 12);
  return (x, y, _z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

function makePainters() {
  return {
    plinthDark: makeGranitePainter(0x45474d),
    plinthAlt: makeGranitePainter(0x34363b),
    plinthTrim: 0x666970,
    mossStone: 0x524f44,
    graniteWall: makeGranitePainter(0x85807a),
    graniteMid: makeGranitePainter(0x6b6661),
    graniteShadow: 0x55514c,
    quoinLight: 0x9b968e,
    quoinDark: 0x5d6067,
    cornice: 0xa49e94,
    firebrick: makeFirebrickPainter(0x8c4632, 0x2a2726),
    firebrickDark: 0x6b3223,
    soot: 0x262426,
    plaster: paint('plaster', 0xb3a592),
    oak: paint('timber', 0x7d5636),
    oakFlat: 0x6d4a2d,
    oakDark: 0x4d331f,
    threshold: 0x8f6a43,
    floorA: 0x6e6b66,
    floorB: 0x54524e,
    wetStone: 0x383c40,
    roofMain: makeSlateRoofPainter(0x474340),
    roofAlt: makeSlateRoofPainter(0x595450),
    roofRidge: 0x9c6e44,
    shutter: 0x45484f,
    iron: 0x292b30,
    steel: 0xc2cad1,
    bronze: 0xb8763e,
    copperBright: 0xd98a45,
    emberBright: 0xff9429,
    emberDeep: 0xd94b1e,
    leather: 0x734229,
    coal: 0x1e1f22,
    bannerRust: 0x8f4626,
    bannerSand: 0xc7a983,
  };
}

function fillCheckeredFlagstone(g, x0, x1, y, z0, z1, colA, colB, tile = 8) {
  for (let z = z0; z <= z1; z += tile) {
    for (let x = x0; x <= x1; x += tile) {
      const alt = (Math.floor(x / tile) + Math.floor(z / tile)) % 2 === 0;
      g.box(x, y, z, Math.min(x1, x + tile - 1), y, Math.min(z1, z + tile - 1), alt ? colA : colB);
    }
  }
}

// Recessed arched mullioned workshop window with stone sill, archRing voussoirs,
// wrought-iron muntin bars, optional side shutters, and dynamic glassPane registration.
function stampWorkshopWindow(g, face, plane, uCenter, yBase, radius, P, glassPanes, shutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const springY = yBase + 13;
  const topY = springY + radius;

  // Clear deep opening through masonry wall (wall thickness = 6 voxels)
  for (let du = -radius; du <= radius; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
    const hi = springY + archH;
    const u = uCenter + du;
    if (side) {
      g.clearBox(plane - sign * 6, yBase, u, plane + sign * 2, hi, u);
    } else {
      g.clearBox(u, yBase, plane - sign * 6, u, hi, plane + sign * 2);
    }
  }

  // Deep projecting stone sill + corbel brackets below
  stamp(uCenter - radius - 4, yBase - 3, -3, uCenter + radius + 4, yBase - 1, 4, P.cornice);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (radius + 1), yBase - 6, 1, uCenter + s * (radius + 3), yBase - 4, 3, P.quoinDark);
  }

  // Stepped stone jambs
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (radius + 1), yBase, -2, uCenter + s * (radius + 2), springY, 2, P.quoinLight);
  }

  // Carved radial stone archRing above opening
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius,
    thickness: 3,
    depth: 3,
    stone: P.quoinLight,
    joint: P.graniteShadow,
    key: P.cornice,
  });

  // Recessed wrought-iron window frame and mullion grid
  stamp(uCenter, yBase, -3, uCenter, topY - 1, -2, P.iron, 'forged_metal');
  stamp(uCenter - radius + 1, yBase + 6, -3, uCenter + radius - 1, yBase + 7, -2, P.iron, 'forged_metal');
  stamp(uCenter - radius + 1, springY, -3, uCenter + radius - 1, springY, -2, P.iron, 'forged_metal');

  // Optional open iron-strapped workshop shutters flanking the bay
  if (shutters) {
    for (const s of [-1, 1]) {
      const su0 = uCenter + s * (radius + 3);
      const su1 = uCenter + s * (radius + 8);
      stamp(Math.min(su0, su1), yBase, 1, Math.max(su0, su1), springY + 1, 2, P.shutter);
      for (const bandY of [yBase + 3, springY - 2]) {
        stamp(Math.min(su0, su1), bandY, 3, Math.max(su0, su1), bandY, 3, P.iron, 'forged_metal');
      }
    }
  }

  // Register live glassPane behind the iron mullions
  const wM = round4((radius * 2) * VOXEL_M);
  const hM = round4((topY - yBase) * VOXEL_M);
  const yMid = (yBase + topY) * 0.5;
  if (side) {
    glassPanes.push({
      position: localPos(plane - sign * 3.5, yMid, uCenter),
      rotation: [0, Math.PI * 0.5, 0],
      size: [wM, hM],
      tint: 0xd99b56,
    });
  } else {
    glassPanes.push({
      position: localPos(uCenter, yMid, plane - sign * 3.5),
      size: [wM, hM],
      tint: 0xd99b56,
    });
  }
}

// Wall-mounted wrought-iron forge lantern sconce with glowing ember core.
function stampWallLantern(g, face, plane, u, y, P) {
  const stamp = wallFrame(g, face, plane);
  stamp(u - 1, y + 4, 1, u + 1, y + 6, 6, P.iron, 'forged_metal');
  stamp(u, y + 1, 5, u, y + 4, 5, P.iron, 'forged_metal');
  stamp(u - 2, y - 5, 4, u + 2, y - 4, 7, P.iron, 'forged_metal');
  stamp(u - 2, y + 1, 4, u + 2, y + 2, 7, P.iron, 'forged_metal');
  stamp(u - 1, y - 3, 5, u + 1, y, 6, P.emberBright, 'emissive_glass');
}

// Twin bellows blast-furnace hearth, chimney breast, stepped shoulder, and hollow vertical flue.
function stampBlastFurnaceAndChimney(g, cx, cz, P) {
  // Grounded granite footing from y=0..GRADE
  g.box(cx - 10, 0, cz - 8, cx + 10, GRADE, cz + 14, P.plinthDark);
  // Massive firebrick furnace hearth and breast (y=9..64)
  g.box(cx - 9, GRADE + 1, cz - 7, cx + 9, FLOOR2_Y - 2, cz + 12, P.firebrick);
  // Granite corner quoins on the exterior rear chimney breast
  for (let y = GRADE + 2; y <= FLOOR2_Y - 4; y += 8) {
    g.box(cx - 10, y, cz - 8, cx - 8, y + 4, cz - 6, P.quoinLight);
    g.box(cx + 8, y, cz - 8, cx + 10, y + 4, cz - 6, P.quoinLight);
  }
  // Stepped mid-height shoulder through 2nd floor (y=65..114)
  g.box(cx - 8, FLOOR2_Y - 1, cz - 6, cx + 8, PLATE + 2, cz + 9, P.firebrick);
  g.box(cx - 9, FLOOR2_Y - 1, cz - 7, cx + 9, FLOOR2_Y + 1, cz + 10, P.cornice);
  // Upper chimney stack rising through roof to CHIMNEY_TOP_Y (y=115..150)
  g.box(cx - 7, PLATE + 3, cz - 6, cx + 7, CHIMNEY_TOP_Y - 6, cz + 6, P.firebrick);
  // Wrought-iron structural tension bands around upper stack
  for (const by of [118, 128, 138]) {
    g.box(cx - 8, by, cz - 7, cx + 8, by + 1, cz + 7, P.iron, 'forged_metal');
  }
  // Corbeled granite-and-firebrick chimney crown (y=145..150)
  g.box(cx - 8, CHIMNEY_TOP_Y - 5, cz - 7, cx + 8, CHIMNEY_TOP_Y - 3, cz + 7, P.quoinDark);
  g.box(cx - 9, CHIMNEY_TOP_Y - 2, cz - 8, cx + 9, CHIMNEY_TOP_Y, cz + 8, P.cornice);
  // Corner crown merlons
  for (const sx of [-8, 6]) {
    for (const sz of [-7, 5]) {
      g.box(cx + sx, CHIMNEY_TOP_Y + 1, cz + sz, cx + sx + 2, CHIMNEY_TOP_Y + 2, cz + sz + 2, P.soot);
    }
  }

  // Carve arched furnace firebox mouth opening into the ground forge hall (+Z side)
  g.clearBox(cx - 5, GRADE + 5, cz + 3, cx + 5, GRADE + 20, cz + 13);
  g.box(cx - 6, GRADE + 1, cz + 8, cx + 6, GRADE + 5, cz + 15, P.plinthTrim);
  // Iron grate bars across firebox lip
  for (let gx = cx - 4; gx <= cx + 4; gx += 2) {
    g.box(gx, GRADE + 6, cz + 11, gx, GRADE + 10, cz + 12, P.iron, 'forged_metal');
  }
  // Glowing charcoal and ember bed inside firebox throat
  g.box(cx - 4, GRADE + 6, cz + 4, cx + 4, GRADE + 7, cz + 10, P.coal);
  g.box(cx - 3, GRADE + 8, cz + 5, cx + 3, GRADE + 9, cz + 9, P.emberDeep, 'emissive_glass');
  g.box(cx - 2, GRADE + 9, cz + 6, cx + 2, GRADE + 10, cz + 8, P.emberBright, 'emissive_glass');
  // Iron hood canopy over firebox mouth
  g.box(cx - 7, GRADE + 21, cz + 12, cx + 7, GRADE + 24, cz + 16, P.iron, 'forged_metal');
  g.box(cx - 6, GRADE + 25, cz + 12, cx + 6, GRADE + 27, cz + 15, P.firebrickDark);

  // Articulated leather-and-oak forge bellows beside the furnace (+X for west, -X for east)
  const bSide = cx < MAIN_CX ? -1 : 1;
  const bx0 = bSide < 0 ? cx - 20 : cx + 10;
  const bx1 = bSide < 0 ? cx - 10 : cx + 20;
  // Timber bellows frame trestle
  g.box(bx0 + 1, GRADE + 1, cz + 6, bx0 + 2, GRADE + 12, cz + 8, P.oakDark);
  g.box(bx1 - 2, GRADE + 1, cz + 6, bx1 - 1, GRADE + 12, cz + 8, P.oakDark);
  g.box(bx0, GRADE + 11, cz + 5, bx1, GRADE + 12, cz + 14, P.oakFlat);
  // Ribbed leather bellows chamber
  g.box(bx0 + 1, GRADE + 13, cz + 6, bx1 - 1, GRADE + 17, cz + 13, P.leather);
  g.box(bx0, GRADE + 18, cz + 5, bx1, GRADE + 19, cz + 14, P.oakFlat);
  // Bronze tuyere nozzle feeding into furnace side
  const nozzleX0 = bSide < 0 ? cx - 11 : cx + 8;
  const nozzleX1 = bSide < 0 ? cx - 8 : cx + 11;
  g.box(nozzleX0, GRADE + 14, cz + 8, nozzleX1, GRADE + 16, cz + 10, P.bronze, 'forged_metal');

  // TRUE hollow vertical flue shaft from hearth throat (y=16) all the way through the crown (y=152)
  g.clearBox(cx - 3, 16, cz - 3, cx + 3, CHIMNEY_TOP_Y + 3, cz + 3);
  // Clear horizontal throat connecting firebox chamber into the vertical flue shaft
  g.clearBox(cx - 3, 18, cz + 1, cx + 3, 27, cz + 5);
}

// Heavy smithing anvil on an iron-banded oak stump.
function stampAnvilStation(g, ax, az, floorY, P) {
  // Banded oak stump
  g.box(ax - 4, floorY, az - 4, ax + 4, floorY + 9, az + 4, P.oakDark);
  g.box(ax - 5, floorY + 3, az - 5, ax + 5, floorY + 4, az + 5, P.iron, 'forged_metal');
  g.box(ax - 5, floorY + 7, az - 5, ax + 5, floorY + 8, az + 5, P.iron, 'forged_metal');
  // Forged steel anvil base, waist, face, and tapered horn
  g.box(ax - 5, floorY + 10, az - 3, ax + 5, floorY + 11, az + 3, P.iron, 'forged_metal');
  g.box(ax - 3, floorY + 12, az - 2, ax + 3, floorY + 14, az + 2, P.iron, 'forged_metal');
  g.box(ax - 6, floorY + 15, az - 3, ax + 6, floorY + 17, az + 3, P.steel, 'forged_metal');
  g.box(ax + 7, floorY + 15, az - 2, ax + 10, floorY + 16, az + 2, P.steel, 'forged_metal');
  g.box(ax + 11, floorY + 16, az - 1, ax + 12, floorY + 16, az + 1, P.steel, 'forged_metal');
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  // 1. Solid Grounded Granite Foundation Plinth (y = 0..GRADE, zero floating parts)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthAlt);
  g.box(PLINTH_X0 + 1, 4, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE - 1, PLINTH_Z1 - 1, P.plinthDark);
  // Chamfered plinth coping around full perimeter
  g.box(PLINTH_X0 + 1, GRADE, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE, PLINTH_Z1 - 1, P.plinthTrim);
  // Weathering moss accents near base corners
  for (const mx of [PLINTH_X0, PLINTH_X1 - 5]) {
    g.box(mx, 0, PLINTH_Z0, mx + 5, 2, PLINTH_Z0 + 8, P.mossStone);
    g.box(mx, 0, PLINTH_Z1 - 8, mx + 5, 2, PLINTH_Z1, P.mossStone);
  }
  // Front entry threshold steps at yard approach (X=60..116, Z=144..147)
  g.box(60, 0, PLINTH_Z1 - 3, 116, 4, PLINTH_Z1, P.plinthTrim);
  g.box(62, 5, PLINTH_Z1 - 5, 114, GRADE, PLINTH_Z1 - 2, P.threshold);

  // Flagstone paving across both the open front smithing yard and ground forge hall
  fillCheckeredFlagstone(g, A + 1, B - 1, GRADE, C + 1, PLINTH_Z1 - 4, P.floorA, P.floorB, 8);

  // 2. Main Two-Story Masonry Shell (X = A..B, Z = C..D, Y = GRADE+1..PLATE)
  // Ground story: heavy granite ashlar (y = 9..65)
  g.box(A, GRADE + 1, C, B, FLOOR2_Y - 1, D, P.graniteWall);
  // Second story: warm firebrick-trimmed plaster and timber-framed armory loft (y = 66..112)
  g.box(A, FLOOR2_Y, C, B, PLATE, D, P.graniteMid);
  // Hollow out true two-story walkable interior
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Projecting stone belt course between ground and second story on all 4 walls
  g.box(A - 2, FLOOR2_Y - 3, C - 2, B + 2, FLOOR2_Y - 1, D + 2, P.cornice);
  g.clearBox(A + 6, FLOOR2_Y - 3, C + 6, B - 6, FLOOR2_Y - 1, D - 6);
  // Heavy corbeled roof-plate cornice around all 4 walls
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE, D + 2, P.quoinDark);
  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE, D + 3, P.cornice);
  g.clearBox(A + 6, PLATE - 3, C + 6, B - 6, PLATE, D - 6);

  // Corner rusticated quoins on all 4 vertical corners of the main hall
  for (let y = GRADE + 1; y <= PLATE - 4; y += 6) {
    const longX = Math.floor(y / 6) % 2 === 0;
    const dx = longX ? 7 : 4;
    const dz = longX ? 4 : 7;
    const col = longX ? P.quoinLight : P.quoinDark;
    g.box(A - 2, y, C - 2, A + dx, y + 4, C + dz, col);
    g.box(B - dx, y, C - 2, B + 2, y + 4, C + dz, col);
    g.box(A - 2, y, D - dz, A + dx, y + 4, D + 2, col);
    g.box(B - dx, y, D - dz, B + 2, y + 4, D + 2, col);
  }

  // 3. Four-Side True 3D Architectural Relief (Stepped Piers, Half-Timbering, Arches, Windows)
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // --- FRONT FACADE (Z = D = 112) ---
  // Main arched forge hall entrance (X = 66..110, Y = 9..62 => 2.81m x 3.37m clear!)
  const portalSpring = 40;
  const portalRadius = 22;
  for (let dx = -portalRadius; dx <= portalRadius; dx += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, portalRadius * portalRadius - dx * dx)));
    g.clearBox(MAIN_CX + dx, GRADE + 1, D - 7, MAIN_CX + dx, portalSpring + archH, D + 4);
  }
  // Flanking stepped stone piers and deep radial archRing around main entrance
  steppedPier(frontStamp, { center: 62, base: GRADE + 1, spring: portalSpring, half: 3, stone: P.quoinLight, trim: P.cornice });
  steppedPier(frontStamp, { center: 114, base: GRADE + 1, spring: portalSpring, half: 3, stone: P.quoinLight, trim: P.cornice });
  archRing(frontStamp, {
    center: MAIN_CX,
    spring: portalSpring,
    radius: portalRadius,
    thickness: 4,
    depth: 4,
    stone: P.quoinLight,
    joint: P.graniteShadow,
    key: P.cornice,
  });
  // Ground flanking arched windows on front wall
  stampWorkshopWindow(g, 'front', D, 38, 22, 7, P, glassPanes, true);
  stampWorkshopWindow(g, 'front', D, 138, 22, 7, P, glassPanes, true);

  // Upper floor front facade: heavy half-timbering bays + center hoist doorway + flanking arched windows
  for (const px of [24, 58, 74, 102, 118, 152]) {
    frontStamp(px - 2, FLOOR2_Y, 1, px + 2, PLATE - 4, 3, P.oakFlat);
  }
  frontStamp(A + 4, FLOOR2_Y + 14, 1, B - 4, FLOOR2_Y + 16, 2, P.oakFlat);
  frontStamp(A + 4, PLATE - 8, 1, B - 4, PLATE - 6, 3, P.oakFlat);
  // Diagonal timber braces on upper front bays
  for (let i = 0; i < 12; i += 1) {
    frontStamp(26 + i, FLOOR2_Y + 17 + i, 1, 28 + i, FLOOR2_Y + 19 + i, 2, P.oakDark);
    frontStamp(148 - i, FLOOR2_Y + 17 + i, 1, 150 - i, FLOOR2_Y + 19 + i, 2, P.oakDark);
  }
  // Upper center armory hoist opening (X = 78..98, Y = 68..99) with cantilevered crane beam
  g.clearBox(78, FLOOR2_Y + 2, D - 7, 98, FLOOR2_Y + 33, D + 3);
  frontStamp(76, FLOOR2_Y + 1, 0, 77, FLOOR2_Y + 34, 3, P.oakDark);
  frontStamp(99, FLOOR2_Y + 1, 0, 100, FLOOR2_Y + 34, 3, P.oakDark);
  frontStamp(75, FLOOR2_Y + 34, 0, 101, FLOOR2_Y + 37, 4, P.oakFlat);
  // Safety timber bar across hoist doorway
  frontStamp(78, FLOOR2_Y + 12, 0, 98, FLOOR2_Y + 13, 1, P.oakFlat);
  // Cantilevered heavy hoist crane beam + forged iron pulley wheel
  g.box(MAIN_CX - 2, FLOOR2_Y + 36, D - 4, MAIN_CX + 2, FLOOR2_Y + 39, D + 18, P.oakDark);
  g.box(MAIN_CX - 1, FLOOR2_Y + 31, D + 14, MAIN_CX + 1, FLOOR2_Y + 35, D + 16, P.iron, 'forged_metal');
  g.box(MAIN_CX, FLOOR2_Y + 32, D + 15, MAIN_CX, FLOOR2_Y + 34, D + 15, P.copperBright, 'forged_metal');

  // Upper front flanking windows
  stampWorkshopWindow(g, 'front', D, 41, FLOOR2_Y + 11, 7, P, glassPanes, true);
  stampWorkshopWindow(g, 'front', D, 135, FLOOR2_Y + 11, 7, P, glassPanes, true);

  // --- REAR FACADE (Z = C = 18) ---
  // Rear coke-yard service door at center (X = 77..99, Y = 9..48)
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MAIN_CX + dx, GRADE + 1, C - 4, MAIN_CX + dx, 37 + archH, C + 7);
  }
  archRing(rearStamp, {
    center: MAIN_CX,
    spring: 37,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P.quoinLight,
    joint: P.graniteShadow,
    key: P.cornice,
  });
  steppedPier(rearStamp, { center: 73, base: GRADE + 1, spring: 37, half: 2, stone: P.quoinLight, trim: P.cornice });
  steppedPier(rearStamp, { center: 103, base: GRADE + 1, spring: 37, half: 2, stone: P.quoinLight, trim: P.cornice });
  // Rear corner buttresses and flank windows outside the twin chimneys
  for (const px of [24, 152]) {
    steppedPier(rearStamp, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinDark, trim: P.cornice });
    rearStamp(px - 2, FLOOR2_Y, 1, px + 2, PLATE - 4, 3, P.oakFlat);
  }
  stampWorkshopWindow(g, 'rear', C, 35, 22, 6, P, glassPanes, true);
  stampWorkshopWindow(g, 'rear', C, 141, 22, 6, P, glassPanes, true);
  stampWorkshopWindow(g, 'rear', C, 35, FLOOR2_Y + 11, 6, P, glassPanes, true);
  stampWorkshopWindow(g, 'rear', C, 88, FLOOR2_Y + 11, 8, P, glassPanes, false);
  stampWorkshopWindow(g, 'rear', C, 141, FLOOR2_Y + 11, 6, P, glassPanes, true);
  // Horizontal timber ties on upper rear facade
  rearStamp(A + 4, FLOOR2_Y + 14, 1, B - 4, FLOOR2_Y + 16, 2, P.oakFlat);
  rearStamp(A + 4, PLATE - 8, 1, B - 4, PLATE - 6, 3, P.oakFlat);
  stampWallLantern(g, 'rear', C, 73, 44, P);
  stampWallLantern(g, 'rear', C, 103, 44, P);

  // --- LEFT (WEST) & RIGHT (EAST) FACADES (X = A = 14, X = B = 162) ---
  const sidePiers = [28, 52, 78, 102];
  const sideWinU = [40, 65, 90];
  for (const [face, stamp, plane] of [
    ['left', leftStamp, A],
    ['right', rightStamp, B],
  ]) {
    // Ground-story stepped masonry buttresses + recessed blind stone dado panels
    for (const pz of sidePiers) {
      steppedPier(stamp, {
        center: pz,
        base: GRADE + 1,
        spring: FLOOR2_Y - 4,
        half: 3,
        stone: P.quoinLight,
        trim: P.cornice,
      });
      // Upper-story heavy timber pilasters continuing the pier rhythm
      stamp(pz - 2, FLOOR2_Y, 1, pz + 2, PLATE - 4, 3, P.oakFlat);
    }
    // Horizontal timber girt and eave rails on upper floor
    stamp(C + 4, FLOOR2_Y + 12, 1, D - 4, FLOOR2_Y + 14, 2, P.oakFlat);
    stamp(C + 4, PLATE - 8, 1, D - 4, PLATE - 6, 3, P.oakFlat);
    // Ground and upper mullioned arched windows in all 3 side bays
    for (const uz of sideWinU) {
      stampWorkshopWindow(g, face, plane, uz, 22, 6, P, glassPanes, false);
      stampWorkshopWindow(g, face, plane, uz, FLOOR2_Y + 11, 6, P, glassPanes, false);
      // Recessed stone plinth panels below ground windows for deep vertical shadow breaks
      stamp(uz - 6, GRADE + 3, 1, uz + 6, GRADE + 11, 2, P.quoinDark);
      stamp(uz - 4, GRADE + 5, 2, uz + 4, GRADE + 9, 2, P.graniteShadow);
    }
    // Wrought-iron lanterns on outer piers
    stampWallLantern(g, face, plane, 52, 46, P);
    stampWallLantern(g, face, plane, 78, 46, P);
  }
  // West exterior covered coke-and-coal bin tucked against the west foundation (X=5..13, Z=54..76)
  g.box(5, GRADE + 1, 54, 13, GRADE + 12, 76, P.oakDark);
  g.clearBox(6, GRADE + 3, 56, 12, GRADE + 13, 74);
  g.box(6, GRADE + 2, 56, 12, GRADE + 9, 74, P.coal);
  // Sloped iron-trimmed coal-bin hood
  for (let i = 0; i <= 7; i += 1) {
    g.box(5 + i, GRADE + 13 + Math.floor(i * 0.6), 53, 6 + i, GRADE + 14 + Math.floor(i * 0.6), 77, P.iron, 'forged_metal');
  }
  // East exterior wrought-iron wagon-tire and bar-stock rack (X=163..169, Z=54..76)
  g.box(163, GRADE + 1, 55, 168, GRADE + 16, 57, P.oakFlat);
  g.box(163, GRADE + 1, 73, 168, GRADE + 16, 75, P.oakFlat);
  for (const ry of [GRADE + 5, GRADE + 11]) {
    g.box(165, ry, 56, 167, ry + 1, 74, P.steel, 'forged_metal');
  }

  // 4. Heavy Open Timber-Truss Smithing Shed Porch & Open Front Smithing Yard (Z = 113..145)
  // Low stone dwarf-walls framing the left and right edges of the open smithing yard
  g.box(A, GRADE + 1, D + 2, A + 4, GRADE + 14, 143, P.graniteWall);
  g.box(A - 1, GRADE + 15, D + 2, A + 5, GRADE + 16, 144, P.cornice);
  g.box(B - 4, GRADE + 1, D + 2, B, GRADE + 14, 143, P.graniteWall);
  g.box(B - 5, GRADE + 15, D + 2, B + 1, GRADE + 16, 144, P.cornice);

  // Four heavy front stone plinth bases + chamfered timber posts supporting the open shed truss
  const porchPostX = [18, 58, 118, 158];
  const porchFrontZ = 141;
  for (const px of porchPostX) {
    g.box(px - 4, GRADE + 1, porchFrontZ - 4, px + 4, GRADE + 15, porchFrontZ + 4, P.quoinLight);
    g.box(px - 5, GRADE + 15, porchFrontZ - 5, px + 5, GRADE + 16, porchFrontZ + 5, P.cornice);
    // Heavy chamfered oak post rising to shed eave plate (y = 58)
    g.box(px - 3, GRADE + 17, porchFrontZ - 3, px + 3, 58, porchFrontZ + 3, P.oak);
    // Wrought-iron post collars
    g.box(px - 4, GRADE + 18, porchFrontZ - 4, px + 4, GRADE + 19, porchFrontZ + 4, P.iron, 'forged_metal');
    g.box(px - 4, 54, porchFrontZ - 4, px + 4, 55, porchFrontZ + 4, P.iron, 'forged_metal');
    // Longitudinal tie-beam from front post back into front masonry wall
    g.box(px - 2, 56, D, px + 2, 60, porchFrontZ + 2, P.oakFlat);
    // Diagonal timber knee-braces along Z
    for (let k = 0; k < 10; k += 1) {
      g.box(px - 1, 46 + k, porchFrontZ - 3 - k, px + 1, 48 + k, porchFrontZ - 1 - k, P.oakDark);
    }
  }
  // Heavy front timber lintel beam across all 4 posts
  g.box(14, 57, porchFrontZ - 3, 162, 61, porchFrontZ + 3, P.oakFlat);
  // Diagonal knee-braces framing the wide center yard approach bay (X = 58..118)
  for (let k = 0; k < 11; k += 1) {
    g.box(61 + k, 46 + k, porchFrontZ - 2, 63 + k, 48 + k, porchFrontZ + 2, P.oakDark);
    g.box(113 - k, 46 + k, porchFrontZ - 2, 115 - k, 48 + k, porchFrontZ + 2, P.oakDark);
  }
  // Open forged-iron anvil guild sign suspended under center front porch beam
  g.box(MAIN_CX - 14, 52, porchFrontZ, MAIN_CX + 14, 53, porchFrontZ, P.iron, 'forged_metal');
  g.box(MAIN_CX - 10, 44, porchFrontZ, MAIN_CX + 10, 51, porchFrontZ, P.oakDark);
  g.box(MAIN_CX - 6, 46, porchFrontZ - 1, MAIN_CX + 6, 49, porchFrontZ + 1, P.copperBright, 'forged_metal');
  // Porch lanterns on inner front posts
  stampWallLantern(g, 'front', porchFrontZ + 3, 58, 42, P);
  stampWallLantern(g, 'front', porchFrontZ + 3, 118, 42, P);

  // Heavy Lean-To Timber-Truss Shed Roof over the Front Smithing Yard (Z = 113..146, Y = 59..76)
  for (let dz = 0; dz <= 33; dz += 1) {
    const z = 146 - dz;
    const yRoof = 59 + Math.floor(dz * 0.48);
    // Slate shed roof surface (3 voxels thick for clean overhang)
    g.box(11, yRoof, z, 165, yRoof + 2, z, dz % 4 === 0 ? P.roofAlt : P.roofMain);
    // Exposed rafters underneath every 14 voxels
    if (dz >= 3 && dz <= 31) {
      for (const rx of [18, 38, 58, 78, 98, 118, 138, 158]) {
        g.box(rx - 1, yRoof - 2, z, rx + 1, yRoof - 1, z, P.oakDark);
      }
    }
  }
  // Copper flashing where shed roof meets main front facade
  g.box(12, 75, D + 1, 164, 77, D + 3, P.bronze, 'forged_metal');

  // --- RECESSED STONE QUENCH TROUGH CAVITY (waterCavities, ZERO flat painted water voxels!) ---
  // East side of open front smithing yard: X = 122..150, Z = 119..137, Y = 9..18
  g.box(122, GRADE + 1, 119, 150, GRADE + 10, 137, P.quoinDark);
  g.box(121, GRADE + 9, 118, 151, GRADE + 10, 138, P.cornice);
  // Wrought-iron clamping straps around granite trough exterior
  g.box(121, GRADE + 4, 118, 151, GRADE + 5, 138, P.iron, 'forged_metal');
  // Carve TRUE recessed hollow cavity matching interiorMeta.waterCavities[0] (X=125..147, Y=10..18, Z=122..134)
  g.clearBox(125, GRADE + 2, 122, 147, GRADE + 14, 134);
  // Dark wet-stone trough bed at y = 9 (bedY = 10 * VOXEL_M)
  g.box(125, GRADE + 1, 122, 147, GRADE + 1, 134, P.wetStone);
  // Bronze water-fill spout and stone standpipe on west lip of trough
  g.box(119, GRADE + 1, 126, 123, GRADE + 15, 130, P.quoinLight);
  g.box(122, GRADE + 12, 127, 127, GRADE + 14, 129, P.bronze, 'forged_metal');

  // West side of open front smithing yard: Outdoor Master Anvil Station + Stacked Pig-Iron Rack
  stampAnvilStation(g, 38, 128, GRADE + 1, P);
  // Stacked iron ingot rack (X=22..32, Z=118..126)
  g.box(22, GRADE + 1, 118, 32, GRADE + 4, 126, P.oakDark);
  for (let row = 0; row < 2; row += 1) {
    for (let ix = 23; ix <= 30; ix += 3) {
      g.box(ix, GRADE + 5 + row * 2, 119, ix + 1, GRADE + 6 + row * 2, 125, P.steel, 'forged_metal');
    }
  }

  // 5. Ground Forge Hall Interior (X = 20..156, Z = 24..106, Y = 9..61)
  // Heavy interior ceiling joists supporting the 2nd floor armory loft
  for (let jz = 30; jz <= 102; jz += 12) {
    g.box(20, FLOOR2_Y - 6, jz - 1, 156, FLOOR2_Y - 5, jz + 1, P.oakDark);
  }
  // Second-floor timber plank deck (y = 62..65)
  g.box(20, FLOOR2_Y - 4, 24, 156, FLOOR2_Y - 1, 106, P.oak);

  // Carved East Workshop Staircase (X = 136..155, Z = 44..98, Y = 9..66, ascending -Z)
  // Clear stairwell opening in 2nd-floor deck
  g.clearBox(135, FLOOR2_Y - 6, 42, 156, FLOOR2_Y + 4, 96);
  const stairSteps = 19;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 1 + s * 3;
    const sz1 = 98 - s * 3;
    const sz0 = Math.max(44, sz1 - 2);
    // Solid stone lower stringer base for first 5 steps, heavy oak treads above
    if (s < 5) {
      g.box(137, GRADE + 1, sz0, 155, sy + 2, sz1, P.graniteMid);
    } else {
      g.box(137, sy, sz0, 155, sy + 2, sz1, P.oakFlat);
    }
    // Inner timber stringer and baluster handrail
    g.box(136, sy, sz0, 137, sy + 12, sz1, P.oakDark);
  }
  // Upper stairwell safety balustrade along west and south edge of loft stairwell
  g.box(134, FLOOR2_Y, 42, 135, FLOOR2_Y + 14, 97, P.oakDark);
  g.box(134, FLOOR2_Y + 13, 42, 156, FLOOR2_Y + 15, 98, P.oakFlat);
  g.clearBox(136, FLOOR2_Y, 44, 155, FLOOR2_Y + 16, 95);

  // Interior central master forging anvil + heavy smithing workbench + weapon quenching barrel
  stampAnvilStation(g, MAIN_CX, 66, GRADE + 1, P);
  // Heavy oak smithing workbench on west interior wall (X = 22..34, Z = 54..88)
  g.box(22, GRADE + 1, 54, 34, GRADE + 12, 88, P.oakDark);
  g.box(21, GRADE + 13, 53, 35, GRADE + 14, 89, P.oakFlat);
  g.clearBox(24, GRADE + 1, 58, 33, GRADE + 11, 84);
  // Forged iron vice and steel sword blanks laid on bench
  g.box(32, GRADE + 15, 62, 35, GRADE + 18, 66, P.iron, 'forged_metal');
  g.box(25, GRADE + 15, 70, 29, GRADE + 15, 84, P.steel, 'forged_metal');

  // 6. Second Floor Upper Armory Finishing Loft Interior (X = 20..156, Z = 24..106, Y = 66..111)
  // West wall weapon racks with forged steel broadswords and halberds
  g.box(21, FLOOR2_Y, 34, 24, FLOOR2_Y + 26, 96, P.oakDark);
  g.box(22, FLOOR2_Y + 8, 36, 26, FLOOR2_Y + 10, 94, P.oakFlat);
  g.box(22, FLOOR2_Y + 20, 36, 26, FLOOR2_Y + 22, 94, P.oakFlat);
  for (let wz = 40; wz <= 90; wz += 8) {
    g.box(25, FLOOR2_Y + 6, wz, 26, FLOOR2_Y + 28, wz + 1, P.steel, 'forged_metal');
    g.box(25, FLOOR2_Y + 10, wz - 1, 26, FLOOR2_Y + 11, wz + 2, P.bronze, 'forged_metal');
  }
  // Center armory finishing table and whetstone grinding wheel
  g.box(64, FLOOR2_Y, 58, 108, FLOOR2_Y + 12, 74, P.oakDark);
  g.box(63, FLOOR2_Y + 13, 57, 109, FLOOR2_Y + 14, 75, P.oakFlat);
  g.clearBox(68, FLOOR2_Y, 61, 104, FLOOR2_Y + 11, 71);
  // Grinding whetstone stand near front hoist bay
  g.box(50, FLOOR2_Y, 82, 58, FLOOR2_Y + 12, 90, P.oakDark);
  g.box(52, FLOOR2_Y + 8, 84, 56, FLOOR2_Y + 18, 88, P.quoinLight);
  // Armor cuirass display stands along the rear loft wall between the chimney breasts
  for (const ax of [78, 98]) {
    g.box(ax - 3, FLOOR2_Y, 30, ax + 3, FLOOR2_Y + 2, 36, P.oakDark);
    g.box(ax - 1, FLOOR2_Y + 3, 32, ax + 1, FLOOR2_Y + 22, 34, P.oakFlat);
    g.box(ax - 4, FLOOR2_Y + 12, 31, ax + 4, FLOOR2_Y + 21, 35, P.steel, 'forged_metal');
    g.box(ax - 2, FLOOR2_Y + 22, 31, ax + 2, FLOOR2_Y + 26, 35, P.bronze, 'forged_metal');
  }

  // 7. Heavy Pitched Dark-Slate Roof + Vented Smoke Monitor Cupola (Y = 112..145)
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const roofRise = 26;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.9);
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 > z1) break;
    // Outer slate roof slopes
    g.box(rx0, y, z0, rx1, y + 1, z1, dy % 3 === 0 ? P.roofAlt : P.roofMain);
    // Hollow attic volume under roof
    if (z0 + 5 < z1 - 5) {
      g.clearBox(A + 4, y, z0 + 5, B - 4, y + 1, z1 - 5);
    }
    // Fill East and West gable masonry/timber pediments
    const gz0 = Math.max(C, z0 + 2);
    const gz1 = Math.min(D, z1 - 2);
    if (gz0 <= gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, P.plaster);
      g.box(B - 5, y, gz0, B, y, gz1, P.plaster);
      // Exposed oak bargeboards at gable overhangs
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.oakFlat);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.oakFlat);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.oakFlat);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.oakFlat);
    }
  }
  // Gable pediment king-posts, collar beams, and circular iron attic vents
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + roofRise - 3, MAIN_CZ + 2, P.oakFlat);
    g.box(gx, PLATE + 8, MAIN_CZ - 16, gx, PLATE + 10, MAIN_CZ + 16, P.oakFlat);
    g.box(gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 18, MAIN_CZ + 5, P.iron, 'forged_metal');
  }

  // Raised Vented Smoke-Monitor Cupola along Main Roof Ridge (X = 48..128, Z = 54..76, Y = 132..145)
  const mx0 = 48;
  const mx1 = 128;
  const mz0 = 54;
  const mz1 = 76;
  g.box(mx0, 132, mz0, mx1, 134, mz1, P.oakFlat);
  g.clearBox(mx0 + 3, 131, mz0 + 3, mx1 - 3, 141, mz1 - 3);
  for (let x = mx0; x <= mx1; x += 10) {
    g.box(x, 135, mz0, x + 2, 140, mz0 + 2, P.oakFlat);
    g.box(x, 135, mz1 - 2, x + 2, 140, mz1, P.oakFlat);
  }
  // Iron smoke-vent louver slats
  for (const ly of [136, 138, 140]) {
    g.box(mx0 + 2, ly, mz0 + 1, mx1 - 2, ly, mz0 + 1, P.iron, 'forged_metal');
    g.box(mx0 + 2, ly, mz1 - 1, mx1 - 2, ly, mz1 - 1, P.iron, 'forged_metal');
  }
  // Monitor glazed end clerestories
  for (const mx of [mx0, mx1]) {
    g.box(mx, 135, mz0, mx, 140, mz1, P.oakFlat);
    g.clearBox(mx, 136, mz0 + 4, mx, 139, mz1 - 4);
    g.box(mx, 136, MAIN_CZ, mx, 139, MAIN_CZ, P.iron, 'forged_metal');
    glassPanes.push({
      position: localPos(mx, 137.5, MAIN_CZ),
      rotation: [0, Math.PI * 0.5, 0],
      size: [round4(14 * VOXEL_M), round4(4 * VOXEL_M)],
      tint: 0xd99b56,
    });
  }
  // Monitor pitched slate cap + bronze ridge cresting
  for (let dy = 0; dy <= 5; dy += 1) {
    const iz = dy * 2;
    g.box(mx0 - 3, 140 + dy, mz0 - 2 + iz, mx1 + 3, 141 + dy, mz1 + 2 - iz, dy % 2 === 0 ? P.roofMain : P.roofAlt);
  }
  g.box(mx0 - 2, 146, MAIN_CZ - 1, mx1 + 2, 147, MAIN_CZ + 1, P.roofRidge);
  // Bronze ridge finials at monitor ends
  for (const fx of [mx0 + 2, mx1 - 2]) {
    g.box(fx - 1, 148, MAIN_CZ - 1, fx + 1, 149, MAIN_CZ + 1, P.bronze, 'forged_metal');
    g.box(fx, 150, MAIN_CZ, fx, 151, MAIN_CZ, P.copperBright, 'forged_metal');
  }

  // 8. Copperanvil Guild Pennant Banners (clothParts) on Wrought-Iron Outrigger Arms
  const bannerSpecs = [
    { x: 58, y: 46, z: porchFrontZ + 6, size: [0.55, 1.35], tint: P.bannerRust },
    { x: 118, y: 46, z: porchFrontZ + 6, size: [0.55, 1.35], tint: P.bannerSand },
    { x: 24, y: 94, z: D + 6, size: [0.5, 1.2], tint: P.bannerRust },
    { x: 152, y: 94, z: D + 6, size: [0.5, 1.2], tint: P.bannerRust },
  ];
  for (let i = 0; i < bannerSpecs.length; i += 1) {
    const bs = bannerSpecs[i];
    // Iron banner arm anchored to post or facade
    g.box(bs.x - 1, bs.y + 11, bs.z - 5, bs.x + 1, bs.y + 12, bs.z + 1, P.iron, 'forged_metal');
    g.box(bs.x - 4, bs.y + 11, bs.z, bs.x + 4, bs.y + 12, bs.z, P.bronze, 'forged_metal');
    clothParts.push({
      position: localPos(bs.x, bs.y, bs.z),
      size: bs.size,
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: i * 1.15,
    });
  }

  // 9. Twin Bellows Blast Furnaces and Hollow Vertical Chimney Flues
  // Stamped after roof so hollow vertical flue shafts remain 100% continuous from hearth (y=16) to crown (y=150).
  stampBlastFurnaceAndChimney(g, CHIMNEY_W_X, CHIMNEY_Z, P);
  stampBlastFurnaceAndChimney(g, CHIMNEY_E_X, CHIMNEY_Z, P);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1025,"y":0,"z":0.0563},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1025,"y":0,"z":-0.6937},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1025,"y":0,"z":0.0563},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1025,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.1025,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.1025,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1025,0,-0.6937],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1025,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3,10.3625,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2344,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.9152,"z":0,"hx":2.0748,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.1148,"z":0,"hx":1.8752,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.8778,0,0],[1.1772,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.9152,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.1148,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.2344,"z":0,"hx":1.7556,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.7956,"z":0,"hx":2.1944,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.3566,0,0],[0.6984,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.2344,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.7956,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
