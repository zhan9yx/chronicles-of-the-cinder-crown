/**
 * @file src/content/packs/buildings_rural/la27_emeraldbough_apiary.js
 * Skill 15 Mastercraft standalone building module for LA27 Rural Buildings (Seat 7):
 * `c1_rural_emeraldbough_apiary_curved_lodge` (翠环林间养蜂曲檐角塔木庐 / Emeraldbough Sylvan Apiary Curved-Eave Turret Lodge).
 *
 * Sylvan curved-eave timber apiary lodge grounded at y = 0:
 * - Octagonal south-east corner observation turret crowned by a concave upturned emerald
 *   leaf-shingle spire roof, cantilevered gallery rail, and gilded finial.
 * - Curved sweeping cedar-and-leaf-shingle main roof with carved woodland eaves brackets,
 *   arched sylvan leaded windows (`glassPanes`), climbing vine trellises, and flowering
 *   wildflower planter boxes.
 * - Terraced wooden beehive skep galleries lined with woven golden straw skeps, south
 *   honey-extraction porch with workbench and amber beeswax jars, emerald-and-gold woven
 *   cloth pennants (`clothParts`), and walkable two-story interior (`interiorMeta.rooms`)
 *   with honey press, wax-melting hearth (hollow flue), stairs, and drying loft.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_emeraldbough_apiary_curved_lodge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 208; // 13.0m
const DIM_Y = 172; // 10.75m
const DIM_Z = 168; // 10.5m

export const facadePlan = Object.freeze({
  a: 24,
  b: 184,
  c: 22,
  d: 126,
  grade: 10,
  plate: 94,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 56; // 3.5m
const PLATE_Y = facadePlan.plate; // 94 -> 5.875m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_honey_extraction_hall',
      name: '一楼摇蜜炼蜡工坊大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 178, y0: 11, y1: 53, z0: 28, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_apiary_drying_loft',
      name: '二楼巢框晾蜜木阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 178, y0: 57, y1: 92, z0: 28, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'corner_turret_observation_room',
      name: '东南八角观林角塔室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 148, x1: 184, y0: 57, y1: 116, z0: 92, z1: 128 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_apiary_porch_gallery',
      name: '南侧采蜜长凳廊台',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 42, x1: 124, y0: 11, y1: 52, z0: 127, z1: 148 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lodge_north_cedar_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 50, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 38, z1: 84 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_lodge_arched_entry',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 68, x1: 95, y0: 11, y1: 48, z0: 120, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_garden_apiary_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 134, x1: 155, y0: 11, y1: 46, z0: 18, z1: 28 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_wax_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 84, x1: 102, y0: 11, y1: 32, z0: 22, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 90, x1: 96, y0: 16, y1: 144, z0: 21, z1: 27 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '翠环林间养蜂曲檐角塔木庐',
  nameZh: '翠环林间养蜂曲檐角塔木庐',
  nameEn: 'Emeraldbough Sylvan Apiary Curved-Eave Turret Lodge',
  lore: '林间苔石基座托起曲檐雪松木庐，东南八角观林塔顶覆翠叶翘檐尖瓦，阶梯蜂箱长廊、采蜜廊凳与金黄蜜蜡罐映衬繁花藤架。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 12.25,
  footprintD: 9.75,
  wallHeightM: 10.625,
  roofStyle: 'curved_eave_cedar_and_octagonal_leaf_spire',
  massingTopology: 'sylvan_curved_lodge_with_corner_turret',
  signatureFeature: 'octagonal_turret_spire_and_terraced_beehive_skep_galleries',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

function addSylvanLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, bronze, 'forged_metal');
}

// Arched sylvan leaded window with carved leaf-shutter panels and wildflower sill box
function addSylvanWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Warm leaded amber glow
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.windowGlow, 'emissive_glass');

  // Leaded lattice mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.cedarDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 5) {
    stamp(u0, v, -2, u1, v, -1, P.cedarDarkFlat);
  }

  // Carved timber jambs, stone sill + wildflower window box
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.cedarMidFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.cedarMidFlat);
  stamp(u0 - 4, vBase - 3, 0, u1 + 4, vBase - 1, 4, P.cedarDarkFlat);
  stamp(u0 - 3, vBase, 1, u1 + 3, vBase + 1, 4, P.foliageEmerald);
  stamp(u0 - 2, vBase + 2, 2, u0, vBase + 2, 4, P.bloomGold);
  stamp(u1, vBase + 2, 2, u1 + 2, vBase + 2, 4, P.bloomLavender);

  // Arched woodland timber header ring
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(4, halfW - 1),
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });

  // Carved emerald woodland shutters flanking the arched window
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.emeraldDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.emeraldShutter);
    stamp(su1, vBase, 2, su1, v1, 2, P.emeraldShutter);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.emeraldShutter);
    }
    stamp(
      dir < 0 ? su1 - 1 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 1,
      vBase + 4,
      3,
      P.bronze,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 1 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 1,
      v1 - 3,
      3,
      P.bronze,
      'forged_metal'
    );
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -1.8,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

// Woven straw dome beehive skep prop
function addBeehiveSkep(g, cx, yBase, cz, P) {
  clampBox(g, cx - 3, yBase, cz - 3, cx + 3, yBase + 2, cz + 3, P.skepGold);
  clampBox(g, cx - 3, yBase + 3, cz - 3, cx + 3, yBase + 3, cz + 3, P.skepBand);
  clampBox(g, cx - 2, yBase + 4, cz - 2, cx + 2, yBase + 6, cz + 2, P.skepGold);
  clampBox(g, cx - 1, yBase + 7, cz - 1, cx + 1, yBase + 7, cz + 1, P.skepBand);
  // Tiny dark bee entrance hole
  clampBox(g, cx, yBase + 1, cz + 3, cx, yBase + 1, cz + 3, P.cedarDarkFlat);
}

// Climbing woodland vine trellis clinging to a facade pier
function addVineTrellis(stamp, uCenter, v0, v1, P) {
  stamp(uCenter - 3, v0, 1, uCenter - 3, v1, 2, P.cedarDarkFlat);
  stamp(uCenter + 3, v0, 1, uCenter + 3, v1, 2, P.cedarDarkFlat);
  for (let v = v0 + 4; v <= v1 - 4; v += 6) {
    stamp(uCenter - 3, v, 2, uCenter + 3, v, 2, P.cedarMidFlat);
    const shift = (Math.floor(v / 6) % 2 === 0) ? -1 : 1;
    stamp(uCenter + shift - 2, v - 1, 2, uCenter + shift + 2, v + 2, 3, P.foliageEmerald);
    if (v % 12 === 0) {
      stamp(uCenter + shift, v, 3, uCenter + shift + 1, v + 1, 4, P.bloomGold);
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x52574d, 6),
    mossStone: coarsePaint('ashlar', 0x6b775e, 6),
    stoneQuoin: 0x959889,
    stoneCap: 0xaeafa0,
    plasterCream: coarsePaint('plaster', 0xeae1c8, 6),
    cedarDark: coarsePaint('timber', 0x4b3320, 6),
    cedarDarkFlat: 0x4b3320,
    cedarMid: coarsePaint('timber', 0x734d2e, 6),
    cedarMidFlat: 0x734d2e,
    cedarLight: coarsePaint('timber', 0x9c6e42, 6),
    cedarLightFlat: 0x9c6e42,
    floorPlank: coarsePaint('timber', 0x8d633d, 6),
    leafShingleA: coarsePaint('tile', 0x2c5c43, 6),
    leafShingleB: coarsePaint('tile', 0x3b7352, 6),
    leafShingleEdge: 0x214734,
    cedarShingleA: coarsePaint('tile', 0x634530, 6),
    cedarShingleB: coarsePaint('tile', 0x78553b, 6),
    emeraldShutter: 0x2c6649,
    emeraldDark: 0x1d4732,
    foliageEmerald: 0x397841,
    foliageMoss: 0x58944c,
    bloomGold: 0xf2c244,
    bloomLavender: 0xa47cc9,
    bloomRose: 0xe36b7d,
    skepGold: 0xdca840,
    skepBand: 0x9e7128,
    honeyAmber: 0xf5b32e,
    pennantEmerald: 0x246b4c,
    pennantGold: 0xdfa738,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff702c,
    iron: 0x363c42,
    bronze: 0xc9963e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED MOSSY SYLVAN PLINTH & WILDFLOWER GARDEN TERRACES (y = 0..10)
  // =========================================================================
  clampBox(g, 10, 0, 10, 198, 4, 156, P.plinthDark);
  clampBox(g, 18, 4, 16, 190, grade, 132, P.mossStone);

  // =========================================================================
  // 2. TWO-STORY SYLVAN APIARY LODGE SHELL & WALKABLE INTERIOR
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, d, P.mossStone);
  clampBox(g, a, FLOOR2_Y, c, b, plate, d, P.plasterCream);
  // Carve walkable 1F & 2F rooms
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F stone-and-timber floor & 2F cedar loft slab (y = 54..56)
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.floorPlank);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.floorPlank);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.cedarDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.cedarDarkFlat);
  }

  // Interior cedar staircase along west wall (x = 34..49, z = 40..84, y = 10..56)
  g.clearBox(34, FLOOR2_Y - 2, 38, 51, FLOOR2_Y + 1, 82);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 35, FLOOR1_Y + 1, sz - 1, 49, sy, sz, P.floorPlank);
    clampBox(g, 49, sy + 1, sz, 50, sy + 10, sz, P.cedarDarkFlat);
  }

  // Interior Honey-Extraction Press Vat & Golden Wax Jar Racks on 1F
  clampBox(g, 98, grade + 1, 66, 114, grade + 12, 82, P.cedarMidFlat);
  clampBox(g, 100, grade + 12, 68, 112, grade + 13, 80, P.honeyAmber, 'emissive_glass');
  clampBox(g, 105, grade + 13, 73, 107, grade + 22, 75, P.iron, 'forged_metal');
  // Golden honey jar shelves along east interior wall
  for (const jz of [44, 58, 72]) {
    clampBox(g, 168, grade + 1, jz - 4, 176, grade + 16, jz + 4, P.cedarDarkFlat);
    clampBox(g, 169, grade + 10, jz - 2, 173, grade + 14, jz + 2, P.honeyAmber, 'emissive_glass');
  }

  // North Wax-Melting Hearth & Hollow Chimney Flue (x = 90..96, z = 21..27)
  clampBox(g, 84, grade + 1, 18, 102, 34, 34, P.mossStone);
  g.clearBox(88, grade + 2, 26, 98, 26, 36);
  clampBox(g, 90, grade + 2, 27, 96, grade + 4, 31, P.hearthGlow, 'emissive_glass');
  clampBox(g, 83, 28, 25, 103, 31, 35, P.stoneCap);
  clampBox(g, 87, 34, 18, 99, 141, 30, P.mossStone);
  clampBox(g, 86, 140, 17, 100, 142, 31, P.stoneCap);
  g.clearBox(90, 16, 21, 96, 145, 27);

  // =========================================================================
  // 3. OCTAGONAL CORNER OBSERVATION TURRET & UPTURNED LEAF-SHINGLE SPIRE (SE)
  // =========================================================================
  const tcx = 166;
  const tcz = 110;
  // Grounded octagonal stone lower turret (y = 0..56) & timber upper observation turret (y = 57..118)
  for (let y = 0; y <= 118; y += 1) {
    const isStone = y <= 56;
    const baseR = y <= 6 ? 26 : (isStone ? 24 : 23);
    const isBand = y === 10 || y === 34 || y === 56 || y === 92 || y === 116;
    const outerR = isBand ? baseR + 1.5 : baseR;
    const innerR = baseR - 4.5;
    const col = isBand
      ? (isStone ? P.stoneCap : P.cedarDarkFlat)
      : (isStone ? P.mossStone : P.plasterCream);
    const rInt = Math.ceil(outerR);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= outerR && (y <= grade || od >= innerR)) {
          clampBox(g, tcx + dx, y, tcz + dz, tcx + dx, y, tcz + dz, col);
        }
      }
    }
  }
  // Open archway connecting 1F & 2F lodge rooms directly into octagonal corner turret
  g.clearBox(140, grade + 1, 96, 164, 48, 114);
  g.clearBox(140, FLOOR2_Y + 1, 96, 164, 90, 114);
  clampBox(g, 146, FLOOR2_Y - 2, 90, 186, FLOOR2_Y, 130, P.floorPlank);

  // Corner timber pilasters & observation windows on South and East faces of the turret (y = 66..110)
  for (const wy of [66, 98]) {
    g.clearBox(tcx - 5, wy, tcz + 17, tcx + 5, wy + 13, tcz + 28);
    clampBox(g, tcx - 4, wy + 1, tcz + 20, tcx + 4, wy + 12, tcz + 21, P.windowGlow, 'emissive_glass');
    clampBox(g, tcx - 6, wy - 2, tcz + 21, tcx + 6, wy - 1, tcz + 26, P.cedarDarkFlat);
    g.clearBox(tcx + 17, wy, tcz - 5, tcx + 28, wy + 13, tcz + 5);
    clampBox(g, tcx + 20, wy + 1, tcz - 4, tcx + 21, wy + 12, tcz + 4, P.windowGlow, 'emissive_glass');
    clampBox(g, tcx + 21, wy - 2, tcz - 6, tcx + 26, wy - 1, tcz + 6, P.cedarDarkFlat);
  }
  // Turret cantilevered timber observation gallery rail (y = 92..101)
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const od = octDist(dx, dz);
      if (od >= 22 && od <= 28) {
        clampBox(g, tcx + dx, 92, tcz + dz, tcx + dx, 93, tcz + dz, P.cedarMidFlat);
      }
      if (od >= 26.5 && od <= 28 && (Math.abs(dx) + Math.abs(dz)) % 4 === 0) {
        clampBox(g, tcx + dx, 94, tcz + dz, tcx + dx, 100, tcz + dz, P.cedarDarkFlat);
      }
      if (od >= 26.5 && od <= 28) {
        clampBox(g, tcx + dx, 101, tcz + dz, tcx + dx, 101, tcz + dz, P.cedarLightFlat);
      }
    }
  }

  // Concave Upturned Emerald Leaf-Shingle Spire Roof on Octagonal Turret (y = 117..164)
  for (let dy = 0; dy <= 45; dy += 1) {
    const t = dy / 45;
    // Concave flare at bottom (r = 30 -> 2 at spire tip)
    const rad = Math.max(1.5, 30 * Math.pow(1 - t, 1.42));
    const rInt = Math.ceil(rad);
    const col = dy < 3 ? P.leafShingleEdge : (Math.floor(dy / 3) % 2 === 0 ? P.leafShingleA : P.leafShingleB);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= rad && (dy > 38 || od >= rad - 3.5)) {
          // Upturned eave tips at the bottom 4 courses
          const lift = (dy < 4 && od > rad - 4) ? Math.round((od - (rad - 4)) * 0.7) : 0;
          clampBox(g, tcx + dx, 117 + dy + lift, tcz + dz, tcx + dx, 117 + dy + lift, tcz + dz, col);
        }
      }
    }
  }
  // Gilded honeycomb & leaf spire finial (y = 162..170)
  clampBox(g, tcx - 2, 162, tcz - 2, tcx + 2, 165, tcz + 2, P.bronze, 'forged_metal');
  clampBox(g, tcx - 1, 166, tcz - 1, tcx + 1, 170, tcz + 1, P.bronze, 'forged_metal');

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const [stamp, u0, u1] of [
    [fFront, a, 142],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, 90],
  ]) {
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthDark);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneCap);
    stamp(u0, 54, 1, u1, 56, 4, P.cedarDarkFlat);
    stamp(u0, 90, 1, u1, 94, 3, P.cedarDarkFlat);
    // Carved woodland curved eaves brackets every 8 voxels
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u - 1, 86, 1, u + 1, 89, 3, P.cedarMidFlat);
      stamp(u - 1, 90, 3, u + 1, 93, 5, P.cedarDarkFlat);
    }
  }

  // --- FRONT (SOUTH) FACADE: Arched entry, shuttered sylvan windows, vine trellises ---
  for (const px of [32, 64, 99, 132]) {
    steppedPier(fFront, { center: px, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fFront, { center: px, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  g.clearBox(68, grade + 1, d - 6, 95, 48, d + 6);
  archRing(fFront, {
    center: 82,
    spring: 36,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });
  for (const wx of [48, 116]) {
    addSylvanWindowBay(g, fFront, 'front', d, wx, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fFront, 'front', d, wx, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fFront, 'front', d, 82, 64, 7, 18, P, glassSpecs);
  addVineTrellis(fFront, 32, grade + 4, 88, P);

  // --- REAR (NORTH) FACADE: Garden doorway, shuttered windows, climbing vines ---
  for (const px of [32, 72, 112, 130, 159, 176]) {
    steppedPier(fRear, { center: px, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fRear, { center: px, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  g.clearBox(134, grade + 1, c - 4, 155, 46, c + 6);
  archRing(fRear, {
    center: 145,
    spring: 35,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });
  for (const wx of [52, 92]) {
    addSylvanWindowBay(g, fRear, 'rear', c, wx, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fRear, 'rear', c, wx, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fRear, 'rear', c, 145, 64, 6, 18, P, glassSpecs);
  addVineTrellis(fRear, 72, grade + 4, 88, P);
  addVineTrellis(fRear, 112, grade + 4, 88, P);

  // --- LEFT (WEST) FACADE: Terraced beehive gallery backdrop, arched windows, vines ---
  for (const pz of [30, 62, 94, 118]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fLeft, { center: pz, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  for (const wz of [46, 78, 106]) {
    addSylvanWindowBay(g, fLeft, 'left', a, wz, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fLeft, 'left', a, 78, 22, 6, 20, P, glassSpecs);
  addVineTrellis(fLeft, 30, grade + 4, 88, P);
  addVineTrellis(fLeft, 118, grade + 4, 88, P);

  // --- RIGHT (EAST) FACADE (north of turret, z = 22..90) ---
  for (const pz of [30, 60, 86]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fRight, { center: pz, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  for (const wz of [45, 73]) {
    addSylvanWindowBay(g, fRight, 'right', b, wz, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fRight, 'right', b, wz, 64, 6, 18, P, glassSpecs);
  }
  addVineTrellis(fRight, 60, grade + 4, 88, P);

  // =========================================================================
  // 5. TERRACED WOODEN BEEHIVE SKEP GALLERIES & HONEY-EXTRACTION PORCH
  // =========================================================================
  // West Terraced Beehive Skep Gallery (x = 12..23, z = 34..114, y = 0..42)
  clampBox(g, 12, 0, 34, 23, 10, 114, P.mossStone);
  // Two-tier cedar skep shelves + mini protective sloped cedar canopy
  clampBox(g, 13, 18, 36, 23, 19, 112, P.cedarMidFlat);
  clampBox(g, 15, 29, 36, 23, 30, 112, P.cedarMidFlat);
  for (const sz of [38, 62, 86, 110]) {
    clampBox(g, 13, 11, sz, 14, 40, sz + 1, P.cedarDarkFlat);
  }
  for (let z = 34; z <= 114; z += 1) {
    clampBox(g, 11, 39, z, 23, 41, z, z % 3 === 0 ? P.leafShingleA : P.leafShingleB);
  }
  // Golden straw beehive skeps arrayed along both terraced tiers
  for (const sz of [44, 54, 70, 80, 94, 104]) {
    addBeehiveSkep(g, 17, 11, sz, P);
    addBeehiveSkep(g, 18, 20, sz, P);
  }

  // South Honey-Extraction Porch & Workbench (x = 40..126, z = 127..149, y = 0..54)
  clampBox(g, 40, 0, d + 1, 126, 8, 149, P.plinthDark);
  clampBox(g, 40, 8, d + 1, 126, grade, 149, P.floorPlank);
  // Wide stepped timber porch entry steps (z = 150..155)
  clampBox(g, 68, 0, 150, 96, 6, 152, P.cedarMidFlat);
  clampBox(g, 68, 0, 153, 96, 3, 155, P.cedarMidFlat);
  // Carved porch posts & curved woodland porch awning roof
  for (const px of [42, 66, 98, 124]) {
    clampBox(g, px - 1, grade + 1, 146, px + 1, 51, 148, P.cedarDarkFlat);
    clampBox(g, px - 2, grade + 1, 145, px + 2, grade + 3, 149, P.stoneCap);
  }
  for (let z = d; z <= 152; z += 1) {
    const t = (z - d) / (152 - d);
    const lift = Math.pow(t, 2.2) * 2.5;
    const h = Math.round(58 - t * 8 + lift);
    clampBox(g, 38, h - 1, z, 128, h, z, z % 3 === 0 ? P.leafShingleA : P.leafShingleB);
  }
  // Honey-extraction porch workbench with glowing amber golden wax jars (x = 45..62, z = 132..142)
  clampBox(g, 45, grade + 1, 132, 62, grade + 8, 141, P.cedarLightFlat);
  for (const jx of [48, 54, 59]) {
    clampBox(g, jx - 1, grade + 9, 135, jx + 1, grade + 13, 138, P.honeyAmber, 'emissive_glass');
    clampBox(g, jx - 1, grade + 14, 135, jx + 1, grade + 14, 138, P.cedarDarkFlat);
  }
  // Porch beehives & wildflower planter boxes on east side of porch (x = 102..122)
  addBeehiveSkep(g, 108, grade + 1, 136, P);
  addBeehiveSkep(g, 118, grade + 1, 136, P);
  for (const [fx, fz] of [[48, 152], [116, 152], [52, 14], [118, 14]]) {
    clampBox(g, fx - 7, 4, fz - 3, fx + 7, 10, fz + 3, P.cedarMidFlat);
    clampBox(g, fx - 6, 11, fz - 2, fx + 6, 14, fz + 2, P.foliageEmerald);
    clampBox(g, fx - 4, 14, fz - 1, fx - 2, 16, fz + 1, P.bloomGold);
    clampBox(g, fx, 14, fz - 1, fx + 2, 16, fz + 1, P.bloomRose);
    clampBox(g, fx + 3, 14, fz - 1, fx + 5, 16, fz + 1, P.bloomLavender);
  }
  addSylvanLantern(g, 66, 50, 147, P.bronze, P.iron, P.lanternGlow);
  addSylvanLantern(g, 98, 50, 147, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. CURVED SWEEPING CEDAR & LEAF-SHINGLE MAIN ROOF (y = 94..136)
  // =========================================================================
  const over = 11;
  const rx0 = a - over; // 13
  const rx1 = b + over; // 195
  const rz0 = c - over; // 11
  const rz1 = d + over; // 137
  const rcx = (a + b) * 0.5; // 104
  const rcz = (c + d) * 0.5; // 74
  const halfSpanX = (b - a) * 0.5 + over; // 91
  const halfSpanZ = (d - c) * 0.5 + over; // 63
  const roofRise = 36;

  // Exposed curved cedar rafter tails under eaves
  for (let x = rx0 + 6; x <= rx1 - 6; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 2, x + 1, plate, c, P.cedarDarkFlat);
    clampBox(g, x, plate - 2, d, x + 1, plate, rz1 - 2, P.cedarDarkFlat);
  }
  for (let z = rz0 + 6; z <= rz1 - 6; z += 6) {
    clampBox(g, rx0 + 2, plate - 2, z, a, plate, z + 1, P.cedarDarkFlat);
    clampBox(g, b, plate - 2, z, rx1 - 2, plate, z + 1, P.cedarDarkFlat);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      // Skip cells inside the octagonal corner turret spire footprint
      if (octDist(x - tcx, z - tcz) < 22) continue;
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.42) / 0.58));
      if (hipT > 1.02) continue;
      const baseCurve = Math.pow(Math.max(0, 1 - hipT), 1.3);
      const cornerLift = Math.pow(Math.min(1, u) * Math.min(1, v), 2.3) * 8.0;
      const h = plate + Math.round(roofRise * baseCurve + cornerLift);
      const isEdge = hipT > 0.88;
      const alt = Math.floor(Math.abs(z - rcz) / 3) % 2;
      const col = isEdge ? P.leafShingleA : (alt ? P.cedarShingleA : P.cedarShingleB);
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + alt, z, col);
    }
  }
  // Ornate cedar & bronze roof ridge beam
  clampBox(g, 64, 130, rcz - 2, 144, 133, rcz + 2, P.cedarDarkFlat);
  clampBox(g, 66, 134, rcz - 1, 142, 135, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [66, 104, 142]) {
    clampBox(g, fx - 1, 135, rcz - 1, fx + 1, 139, rcz + 1, P.bronze, 'forged_metal');
  }

  // Re-assert clear doorways and hollow chimney flue
  g.clearBox(68, grade + 1, d - 6, 95, 48, d + 6);
  g.clearBox(134, grade + 1, c - 4, 155, 46, c + 6);
  g.clearBox(90, 16, 21, 96, 145, 27);

  // =========================================================================
  // 7. EMERALD-AND-GOLD WOVEN CLOTH PENNANTS (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    {
      pos: [54, 48, 151.5],
      size: [0.88, 0.44],
      rotation: [0.25, 0, 0],
      tint: P.pennantEmerald,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [110, 48, 151.5],
      size: [0.88, 0.44],
      rotation: [0.25, 0, 0],
      tint: P.pennantGold,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [tcx, 110, tcz + 28.5],
      size: [0.54, 1.32],
      rotation: [0, 0, 0],
      tint: P.pennantEmerald,
      pin: 'top',
      amplitude: 0.055,
    },
    {
      pos: [tcx + 28.5, 110, tcz],
      size: [0.54, 1.32],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.pennantGold,
      pin: 'top',
      amplitude: 0.055,
    },
    {
      pos: [a - 5.5, 86, 46],
      size: [0.48, 1.15],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.pennantEmerald,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.77),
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

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2403,"y":0,"z":0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2403,"y":0,"z":-0.6891},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2403,"y":0,"z":0.0609},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2403,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.2403,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.2403,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2403,0,-0.6891],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2403,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.6126,11.4875,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5138,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1546,"z":0,"hx":2.3342,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3742,"z":0,"hx":2.1146,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9875,0,0],[1.3169,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1546,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3742,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.5138,"z":0,"hx":1.9751,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0151,"z":0,"hx":2.4738,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.5262,0,0],[0.7782,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.5138,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0151,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
