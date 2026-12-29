/**
 * @file src/content/packs/buildings_rural/la29_rur_lakeside_angler_net_boathouse.js
 * LA29 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c5_rur_lakeside_angler_net_boathouse` (Lakeside Stilted Net-Drying Angler Boathouse / 临水吊脚晒网渔屋)
 *
 * Signature Lakeside Stilted Timber Boathouse & Net-Drying Loft Architecture:
 *  1. Grounded Fieldstone Embankment & Dry-Carved Boathouse Boat Slip (STRICTLY ZERO BAKED WATER
 *     VOXELS): 16-cell (-1.00m) solid lakebed stone foundation skirt with zero ground-offset drift
 *     on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.00m`, `groundOffsetY = 0`), a cleanly
 *     carved dry cobblestone boat-slip berth and timber slipway rollers on the West flank beneath
 *     tarred-oak pilings (exact `floorY`, `rimY`, `waterLevelY`, inlet and outlet registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`), and a moored oak fishing skiff.
 *  2. Jettied Two-Story Weathered-Timber Facades & Draped Fishing Nets: open Front boat-slip arch
 *     portal, cantilevered Front & Rear 2F net-drying timber balconies, West oar-and-net rack,
 *     East fish-curing & firewood lean-to, stepped fieldstone corner piers (`steppedPier`),
 *     projecting 2F timber pilasters and belt-course moldings, deeply recessed shuttered lakeside
 *     windows & brass storm lanterns (`glassPanes`), and draped hemp fishing nets & sailcloth
 *     awnings (`clothParts`, strictly `pin: 'top'`).
 *  3. East Fish-Smoking Stone Hearth & True Vertical Unobstructed Flue: 1F stone smokehouse
 *     fireplace with glowing alder coals and a continuous 4x4 unobstructed vertical hollow flue
 *     rising straight through the 2F loft and shingle roof out the open stone chimney crown
 *     (+9.50m), registered in `interiorMeta.facilities.hearths`.
 *  4. Walkable Two-Story Boathouse Interior: 1F boat-slip catwalk, tackle workshop, rod racks,
 *     wicker fish creels, and solid oak staircase ascending to the 2F angler living and net-mending
 *     loft with bunk bed, mending table, and gable hoist beam.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels, empty `kineticParts`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_lakeside_angler_net_boathouse';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid lakebed stone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 180;
const DIM_Z = 168;

const A = 28;
const B = 188;
const C = 32;
const D = 128;
const MID_X = 108;
const MID_Z = 80;

const FLOOR1_Y = 20; // +0.25m timber pier & tackle workshop floor
const FLOOR2_Y = 72; // +3.50m jettied 2F angler loft & net-drying gallery
const PLATE_Y = 112; // +6.00m weathered shingle roof eave plate
const RIDGE_Y = 152; // +8.50m pitched lakeside gable ridge
const CHIMNEY_TOP_Y = 168; // +9.50m stone fish-smoker chimney crown

// West covered boathouse boat-slip channel (STRICTLY ZERO BAKED WATER VOXELS)
const SLIP_BASIN = Object.freeze({
  x0: 34,
  x1: 86,
  z0: 46,
  z1: 138,
  floorY: 12, // -0.25m dry carved stone slipway floor
  waterLevelY: 16, // 0.00m lakeside water surface level
  rimY: 20, // +0.25m timber dock catwalk rim
});

// Weathered lakeside timber, fieldstone, hemp-net & sea-slate palette
const PAL = Object.freeze({
  stoneDeep: 0x4c5259,
  plinthA: 0x616870,
  plinthB: 0x50565e,
  quoin: 0x7d858f,
  cobbleSlip: 0x5c5b56,
  timberTar: 0x3b2f26,
  timberWeathered: 0x6b5a4b,
  timberPlank: 0x8c735b,
  wallPlaster: 0xd9d2c3,
  wallAged: 0xc2baa9,
  shingleMain: 0x4b5c66,
  shingleAlt: 0x3b4a52,
  shutterTeal: 0x3c5f69,
  netHemp: 0xb8a482,
  sailCream: 0xe3dac8,
  sailBlue: 0x446b7d,
  corkFloat: 0xc97b42,
  iron: 0x343a42,
  brass: 0xc49543,
  lanternGlow: 0xffcf70,
  hearthGlow: 0xff6e29,
  skiffWood: 0x996d45,
  quiltRed: 0x943f38,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'boathouse_west_covered_boat_slip',
  bakedWaterVoxels: false,
  minX: toLocalX(SLIP_BASIN.x0 + 2),
  maxX: toLocalX(SLIP_BASIN.x1 - 2),
  minZ: toLocalZ(SLIP_BASIN.z0 + 2),
  maxZ: toLocalZ(SLIP_BASIN.z1 - 1),
  floorY: toLocalY(SLIP_BASIN.floorY),
  waterLevelY: toLocalY(SLIP_BASIN.waterLevelY),
  rimY: toLocalY(SLIP_BASIN.rimY),
  suggestedWaterSurfaceY: toLocalY(SLIP_BASIN.waterLevelY),
  inlet: Object.freeze({
    x: toLocalX(Math.floor((SLIP_BASIN.x0 + SLIP_BASIN.x1) / 2)),
    y: toLocalY(SLIP_BASIN.waterLevelY),
    z: toLocalZ(SLIP_BASIN.z1 - 2),
  }),
  outlet: Object.freeze({
    x: toLocalX(Math.floor((SLIP_BASIN.x0 + SLIP_BASIN.x1) / 2)),
    y: toLocalY(SLIP_BASIN.floorY + 1),
    z: toLocalZ(SLIP_BASIN.z0 + 3),
  }),
});

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'boathouse_east_fish_smoker_hearth',
    room: 'tackle_workshop_and_smoker_1f',
    fireboxCenter: Object.freeze({ x: toLocalX(174), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(78) }),
    flueBounds: Object.freeze({
      minX: toLocalX(174),
      maxX: toLocalX(177),
      minZ: toLocalZ(76),
      maxZ: toLocalZ(79),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 518,
  name: '临水吊脚晒网渔屋',
  nameEn: 'Lakeside Stilted Net-Drying Angler Boathouse',
  lore: '伸向湖湾浅滩的双层吊脚挑楼渔家船屋，下层粗木桩基与干砌船坞滑道旁系靠木舢板与鱼篓，上层外挑木廊垂挂晾晒渔网、浮标串与暖光防风马灯。',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'lakeside_angler_boathouse',
  massingTopology: 'jettied_upper',
  stories: 2,
  doorClearWidthM: 1.75,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  tags: Object.freeze(['rural', 'c5_rework', 'angler_boathouse', 'jettied_upper', 'weathered_commoner', 'greyharbor_south']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.5]),
  plan: Object.freeze({
    minX: toLocalX(A + 5),
    maxX: toLocalX(B - 5),
    minZ: toLocalZ(C + 5),
    maxZ: toLocalZ(D - 5),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_boat_slip_bay_1f',
      name: '一层船坞泊位与栈道',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(96),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['dry_carved_cobblestone_boat_slip', 'moored_wooden_skiff_and_oars', 'timber_dock_catwalk']),
    }),
    Object.freeze({
      id: 'tackle_workshop_and_smoker_1f',
      name: '一层渔具整理与熏鱼炉间',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(97),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['east_fish_smoker_hearth_with_true_flue', 'angler_rod_and_creel_bench', 'solid_oak_staircase']),
    }),
    Object.freeze({
      id: 'angler_net_mending_loft_2f',
      name: '二层晒网挑廊与渔夫寝阁',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['net_drying_balcony', 'net_mending_table', 'angler_bunk_bed', 'gable_hoist_beam']),
    }),
  ]),
});

const PAL_MAT_BY_COLOR = new Map([
  [PAL.stoneDeep, 'stone'],
  [PAL.plinthA, 'stone'],
  [PAL.plinthB, 'stone'],
  [PAL.cobbleSlip, 'stone'],
  [PAL.quoin, 'ashlar'],
  [PAL.timberTar, 'timber'],
  [PAL.timberWeathered, 'timber'],
  [PAL.timberPlank, 'timber'],
  [PAL.shutterTeal, 'timber'],
  [PAL.corkFloat, 'timber'],
  [PAL.skiffWood, 'timber'],
  [PAL.wallPlaster, 'plaster'],
  [PAL.wallAged, 'plaster'],
  [PAL.shingleMain, 'tile'],
  [PAL.shingleAlt, 'tile'],
  [PAL.netHemp, 'fabric'],
  [PAL.sailCream, 'fabric'],
  [PAL.sailBlue, 'fabric'],
  [PAL.quiltRed, 'fabric'],
  [PAL.iron, 'iron'],
  [PAL.brass, 'brass'],
  [PAL.lanternGlow, 'emissive_rune'],
  [PAL.hearthGlow, 'emissive_rune'],
]);

function inferPalMat(col) {
  return PAL_MAT_BY_COLOR.get(col) ?? 'ashlar';
}

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const resolvedMat = mat ?? inferPalMat(col);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, resolvedMat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

const P_LAKE_STONE = paint('ashlar', PAL.plinthA); // lakeside_fieldstone_embankment

function stoneTone(x, y, z) {
  return P_LAKE_STONE(x, y, z);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationDryBoatSlipAndSkiff(g) {
  // 1. Solid fieldstone lakebed foundation skirt (y = 0 .. GRADE) -> minY = -1.00m
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = C - 10; z <= D + 18; z += 1) {
      for (let x = A - 10; x <= B + 10; x += 1) {
        g.set(x, y, z, stoneTone(x, y, z), 'stone');
      }
    }
  }
  // Raised pier deck & workshop floor (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = C - 4; z <= D + 14; z += 1) {
      for (let x = A - 4; x <= B + 4; x += 1) {
        const plank = Math.floor(x / 4) % 2 === 0 ? PAL.timberPlank : PAL.timberWeathered;
        g.set(x, y, z, y === FLOOR1_Y ? plank : stoneTone(x, y, z), y === FLOOR1_Y ? 'timber' : 'stone');
      }
    }
  }

  // 2. Carve CLEAN DRY Cobblestone Boat-Slip Berth (STRICTLY ZERO BAKED WATER VOXELS!)
  clearBox(g, SLIP_BASIN.x0 + 2, SLIP_BASIN.x1 - 2, SLIP_BASIN.floorY + 1, FLOOR1_Y + 2, SLIP_BASIN.z0 + 2, SLIP_BASIN.z1 + 8);
  // Dry cobblestone slipway floor & timber slip rollers
  box(g, SLIP_BASIN.x0 + 2, SLIP_BASIN.x1 - 2, SLIP_BASIN.floorY, SLIP_BASIN.floorY, SLIP_BASIN.z0 + 2, SLIP_BASIN.z1 + 4, PAL.cobbleSlip);
  for (let rz = SLIP_BASIN.z0 + 10; rz <= SLIP_BASIN.z1 - 4; rz += 12) {
    box(g, SLIP_BASIN.x0 + 8, SLIP_BASIN.x1 - 8, SLIP_BASIN.floorY + 1, SLIP_BASIN.floorY + 2, rz, rz + 2, PAL.timberTar);
  }

  // Heavy tarred-oak dock pilings framing the dry boat slip & front pier apron
  for (const px of [A - 4, SLIP_BASIN.x0, SLIP_BASIN.x1, 128, 160, B + 4]) {
    box(g, px - 2, px + 2, GRADE - 4, FLOOR1_Y + 10, D + 11, D + 15, PAL.timberTar);
  }
  // Front-East timber dock steps & wooden bollard railing
  box(g, 118, 158, GRADE + 1, GRADE + 2, D + 14, D + 18, PAL.plinthA);
  box(g, 120, 156, GRADE + 3, FLOOR1_Y, D + 10, D + 14, PAL.timberPlank);
  box(g, SLIP_BASIN.x1 + 2, 118, FLOOR1_Y + 8, FLOOR1_Y + 10, D + 12, D + 13, PAL.timberWeathered);
  box(g, 158, B + 4, FLOOR1_Y + 8, FLOOR1_Y + 10, D + 12, D + 13, PAL.timberWeathered);

  // 3. Moored Wooden Fishing Skiff (舢板) resting neatly on dry slipway rollers (x = 48..72, z = 62..118)
  box(g, 50, 70, SLIP_BASIN.floorY + 3, SLIP_BASIN.floorY + 5, 66, 114, PAL.skiffWood);
  box(g, 54, 66, SLIP_BASIN.floorY + 3, SLIP_BASIN.floorY + 6, 60, 66, PAL.skiffWood);
  box(g, 54, 66, SLIP_BASIN.floorY + 3, SLIP_BASIN.floorY + 6, 114, 122, PAL.skiffWood);
  box(g, 49, 51, SLIP_BASIN.floorY + 5, SLIP_BASIN.floorY + 10, 66, 114, PAL.timberPlank);
  box(g, 69, 71, SLIP_BASIN.floorY + 5, SLIP_BASIN.floorY + 10, 66, 114, PAL.timberPlank);
  box(g, 51, 69, SLIP_BASIN.floorY + 8, SLIP_BASIN.floorY + 9, 84, 88, PAL.timberWeathered);
  box(g, 51, 69, SLIP_BASIN.floorY + 8, SLIP_BASIN.floorY + 9, 100, 104, PAL.timberWeathered);
}

function buildBoathouseShellAndNetGallery(g, glassRaw, clothRaw) {
  // 1. 1F Stone & Weathered-Timber Boathouse Walls (y = FLOOR1_Y + 1 .. FLOOR2_Y)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    const isStoneBase = y <= FLOOR1_Y + 14;
    for (let x = A; x <= B; x += 1) {
      const col = isStoneBase ? stoneTone(x, y, D) : (y % 5 === 0 ? PAL.timberTar : PAL.timberWeathered);
      const wallMat = isStoneBase ? 'stone' : 'timber';
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, C + t, col, wallMat);
        g.set(x, y, D - t, col, wallMat);
      }
    }
    for (let z = C; z <= D; z += 1) {
      const col = isStoneBase ? stoneTone(A, y, z) : (y % 5 === 0 ? PAL.timberTar : PAL.timberWeathered);
      const wallMat = isStoneBase ? 'stone' : 'timber';
      for (let t = 0; t < 5; t += 1) {
        g.set(A + t, y, z, col, wallMat);
        g.set(B - t, y, z, col, wallMat);
      }
    }
  }

  // Carve Wide Open Front (+Z) Boat-Slip Arch Portal (x = 36..84, y = FLOOR1_Y + 1 .. FLOOR1_Y + 38)
  clearBox(g, 36, 84, FLOOR1_Y + 1, FLOOR1_Y + 36, D - 7, D + 3);
  box(g, 34, 86, FLOOR1_Y + 36, FLOOR1_Y + 39, D - 2, D + 3, PAL.timberTar);
  // Front-East Landside Angler Workshop Doorway (x = 124..152, clear width 1.75m)
  clearBox(g, 124, 152, FLOOR1_Y + 1, FLOOR1_Y + 34, D - 7, D + 3);
  box(g, 122, 154, FLOOR1_Y + 34, FLOOR1_Y + 37, D - 1, D + 3, PAL.timberTar);
  // Hanging brass storm lanterns flanking both portals
  for (const lx of [34, 86, 121, 155]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 31, D + 2, D + 4, PAL.lanternGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 32, FLOOR1_Y + 33, D + 1, D + 5, PAL.brass, MAT_METAL);
    glassRaw.push({ gx: lx, gy: FLOOR1_Y + 28.5, gz: D + 4.5, rot: [0, 0, 0], size: [0.25, 0.3125], tint: 0xffcf70 });
  }
  // Rear (-Z) lakeside rear supply doorway
  clearBox(g, 124, 148, FLOOR1_Y + 1, FLOOR1_Y + 32, C - 2, C + 6);
  box(g, 122, 150, FLOOR1_Y + 32, FLOOR1_Y + 34, C - 3, C + 1, PAL.timberTar);

  // 2. Four-Way Jettied 2F Angler Living Loft & Wrap-Around Net-Drying Balconies
  const jA = A - 4;
  const jB = B + 4;
  const jC = C - 4;
  const jD = D + 4;
  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberTar);
  for (let z = C + 5; z <= D - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 6 === 0 ? PAL.timberTar : PAL.timberPlank, 'timber');
    }
  }
  // Carved oak jetty corbel brackets on all 4 elevations
  for (let x = A + 6; x <= B - 6; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? C : D;
      box(g, x - 1, x + 1, FLOOR2_Y - 7, FLOOR2_Y - 3, zBase, zBase + side * 4, PAL.timberTar);
    }
  }
  for (let z = C + 8; z <= D - 8; z += 16) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? A : B;
      box(g, xBase, xBase + side * 4, FLOOR2_Y - 7, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberTar);
    }
  }

  // 2F Lime-Plaster & Weathered-Timber Half-Framed Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 20 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 20) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isWood = isRail || isPost;
      const col = isWood ? PAL.timberWeathered : PAL.wallPlaster;
      const colMat = isWood ? 'timber' : 'plaster';
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallAged, t === 0 ? colMat : 'plaster');
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallAged, t === 0 ? colMat : 'plaster');
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isWood = isRail || isPost;
      const col = isWood ? PAL.timberWeathered : PAL.wallPlaster;
      const colMat = isWood ? 'timber' : 'plaster';
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallAged, t === 0 ? colMat : 'plaster');
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallAged, t === 0 ? colMat : 'plaster');
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Projecting 2F Front (+Z) & Rear (-Z) Net-Drying Gallery Balconies
  box(g, jA + 4, jB - 4, FLOOR2_Y - 2, FLOOR2_Y, jD + 1, jD + 11, PAL.timberTar);
  for (let bx = jA + 6; bx <= jB - 6; bx += 8) {
    box(g, bx, bx + 1, FLOOR2_Y + 1, FLOOR2_Y + 11, jD + 10, jD + 11, PAL.timberPlank);
  }
  box(g, jA + 4, jB - 4, FLOOR2_Y + 11, FLOOR2_Y + 13, jD + 9, jD + 11, PAL.timberTar);
  for (let cx = jA + 12; cx <= jB - 12; cx += 14) {
    box(g, cx - 1, cx + 1, FLOOR2_Y + 8, FLOOR2_Y + 10, jD + 12, jD + 13, PAL.corkFloat);
  }

  // Rear (-Z) 2F Net-Drying Balcony & 1F Fish-Cleaning Porch Bench
  box(g, jA + 12, jB - 12, FLOOR2_Y - 2, FLOOR2_Y, jC - 9, jC - 1, PAL.timberTar);
  for (let bx = jA + 14; bx <= jB - 14; bx += 8) {
    box(g, bx, bx + 1, FLOOR2_Y + 1, FLOOR2_Y + 11, jC - 9, jC - 8, PAL.timberPlank);
  }
  box(g, jA + 12, jB - 12, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 9, jC - 7, PAL.timberTar);
  for (const px of [jA + 16, 92, jB - 16]) {
    box(g, px - 1, px + 1, FLOOR1_Y + 1, FLOOR2_Y - 2, jC - 8, jC - 6, PAL.timberTar);
  }
  box(g, 42, 86, FLOOR1_Y + 1, FLOOR1_Y + 10, C - 8, C - 2, PAL.timberPlank);

  // West (-X) Exterior Oar-and-Net Drying Frame & East (+X) Fish-Curing Lean-To Rack
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    const xOut = sideX + dir * 8;
    const xMin = Math.min(sideX + dir * 2, xOut);
    const xMax = Math.max(sideX + dir * 2, xOut);
    for (const pz of [46, 80, 114]) {
      box(g, xOut - 1, xOut + 1, FLOOR1_Y + 1, FLOOR1_Y + 34, pz - 1, pz + 1, PAL.timberTar);
    }
    box(g, xMin, xMax, FLOOR1_Y + 33, FLOOR1_Y + 36, 44, 116, PAL.shingleAlt);
    box(g, xMin, xMax, FLOOR1_Y + 10, FLOOR1_Y + 12, 46, 114, PAL.timberPlank);
    box(g, xMin, xMax, FLOOR1_Y + 21, FLOOR1_Y + 23, 46, 114, PAL.timberPlank);
    // Projecting 2F side timber balconies / net rails
    const jSide = dir < 0 ? jA : jB;
    box(g, Math.min(jSide + dir, jSide + dir * 6), Math.max(jSide + dir, jSide + dir * 6), FLOOR2_Y - 2, FLOOR2_Y, 44, 116, PAL.timberTar);
    for (let bz = 46; bz <= 114; bz += 8) {
      box(g, jSide + dir * 5, jSide + dir * 6, FLOOR2_Y + 1, FLOOR2_Y + 10, bz, bz + 1, PAL.timberPlank);
    }
    box(g, jSide + dir * 5, jSide + dir * 6, FLOOR2_Y + 10, FLOOR2_Y + 12, 44, 116, PAL.timberTar);
  }

  // Projecting 2F Timber Pilasters & Horizontal Belt-Course Moldings across all 4 elevations
  for (const px of [jA + 4, 82, 134, jB - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberTar);
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberTar);
  }
  for (const pz of [jC + 4, MID_Z, jD - 4]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberTar);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberTar);
  }
  for (const sy of [FLOOR2_Y + 6, PLATE_Y - 4]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberPlank);
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.timberPlank);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberPlank);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberPlank);
  }

  // 3. Four-Facade Stepped Fieldstone Piers & Shuttered Lakeside Windows
  const matFrame = (face, plane) => {
    const wf = wallFrame(g, face, plane);
    return (u0, v0, d0, u1, v1, d1, c, k) => wf(u0, v0, d0, u1, v1, d1, c, k ?? inferPalMat(c));
  };
  const frontStamp = matFrame('front', D);
  const rearStamp = matFrame('rear', C);
  const leftStamp = matFrame('left', A);
  const rightStamp = matFrame('right', B);
  for (const px of [A + 4, 96, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }
  for (const pz of [C + 5, 62, 98, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }

  const addWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 2);
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, PAL.timberTar);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 3, PAL.timberTar);
      box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberPlank);
      box(g, center - wHalf - 4, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterTeal);
      box(g, center + wHalf + 2, center + wHalf + 4, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterTeal);
      glassRaw.push({
        gx: center,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffcf70,
      });
    } else {
      clearBox(g, plane - dir * 5, plane + dir * 2, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.timberTar);
      box(g, plane - dir * 1, plane + dir * 3, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.timberTar);
      box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberPlank);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 4, center - wHalf - 2, PAL.shutterTeal);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 4, PAL.shutterTeal);
      glassRaw.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffcf70,
      });
    }
  };

  for (const wx of [60, 108, 156]) {
    addWin('front', jD, wx, FLOOR2_Y + 10, 7, 19);
    addWin('rear', jC, wx, FLOOR2_Y + 10, 7, 19);
  }
  for (const wx of [60, 168]) {
    addWin('rear', C, wx, FLOOR1_Y + 16, 7, 20);
  }
  for (const wz of [56, 104]) {
    addWin('left', A, wz, FLOOR1_Y + 16, 6, 19);
    addWin('left', jA, wz, FLOOR2_Y + 10, 6, 19);
    addWin('right', jB, wz, FLOOR2_Y + 10, 6, 19);
  }
  addWin('right', B, 56, FLOOR1_Y + 16, 6, 19);
  addWin('right', B, 104, FLOOR1_Y + 16, 6, 19);

  // Draped Hemp Fishing Nets & Lakeside Sailcloth Canopies (`10 clothParts`, strictly `pin: 'top'`)
  const cloths = [
    { gx: 44, gy: FLOOR2_Y + 10, gz: jD + 12, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.netHemp, pin: 'top' },
    { gx: 76, gy: FLOOR2_Y + 10, gz: jD + 12, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.netHemp, pin: 'top' },
    { gx: 108, gy: FLOOR2_Y + 10, gz: jD + 12, rot: [0, 0, 0], size: [0.70, 1.75], tint: PAL.sailBlue, pin: 'top' },
    { gx: 140, gy: FLOOR2_Y + 10, gz: jD + 12, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.netHemp, pin: 'top' },
    { gx: 170, gy: FLOOR2_Y + 10, gz: jD + 12, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.sailCream, pin: 'top' },
    { gx: 60, gy: FLOOR2_Y + 10, gz: jC - 10, rot: [0, Math.PI, 0], size: [0.70, 1.75], tint: PAL.netHemp, pin: 'top' },
    { gx: 156, gy: FLOOR2_Y + 10, gz: jC - 10, rot: [0, Math.PI, 0], size: [0.70, 1.75], tint: PAL.sailBlue, pin: 'top' },
    { gx: jA - 7, gy: FLOOR2_Y + 10, gz: MID_Z, rot: [0, -Math.PI * 0.5, 0], size: [0.70, 1.75], tint: PAL.netHemp, pin: 'top' },
    { gx: jB + 7, gy: FLOOR2_Y + 10, gz: 56, rot: [0, Math.PI * 0.5, 0], size: [0.70, 1.62], tint: PAL.sailCream, pin: 'top' },
    { gx: jB + 7, gy: FLOOR2_Y + 10, gz: 104, rot: [0, Math.PI * 0.5, 0], size: [0.70, 1.62], tint: PAL.netHemp, pin: 'top' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildShingleRoofHoistAndSmokerChimney(g, glassRaw) {
  // 1. Weathered Blue-Grey Shingle Gable Roof with Gable Hoist Beam & Front/Rear Dormers
  const rA = A - 10;
  const rB = B + 10;
  const rC = C - 10;
  const rD = D + 10;
  const halfZ = Math.floor((rD - rC) / 2); // 58
  const rise = RIDGE_Y - PLATE_Y; // 40

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const col = dz % 4 === 0 ? PAL.shingleAlt : PAL.shingleMain;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      box(g, rA, rB, roofY - 1, roofY + 1, z, z, col);
      if (roofY > PLATE_Y + 1 && z >= C - 4 && z <= D + 4) {
        const isBeam = (roofY - PLATE_Y) % 14 === 0 || Math.abs(z - MID_Z) <= 1;
        const gCol = isBeam ? PAL.timberTar : PAL.wallPlaster;
        box(g, A - 4, A - 1, PLATE_Y + 1, roofY - 1, z, z, gCol);
        box(g, B + 1, B + 4, PLATE_Y + 1, roofY - 1, z, z, gCol);
      }
    }
  }
  box(g, rA - 1, rB + 1, RIDGE_Y + 1, RIDGE_Y + 3, MID_Z - 2, MID_Z + 2, PAL.timberTar);
  // Projecting West gable net-hoist beam & iron pulley hook
  box(g, rA - 10, A, RIDGE_Y - 10, RIDGE_Y - 7, MID_Z - 2, MID_Z + 2, PAL.timberTar);
  box(g, rA - 8, rA - 6, RIDGE_Y - 16, RIDGE_Y - 10, MID_Z - 1, MID_Z + 1, PAL.iron, MAT_METAL);

  // Front & Rear Gabled Roof Dormers (x = MID_X)
  for (const side of [-1, 1]) {
    const dz = side > 0 ? D + 2 : C - 2;
    box(g, MID_X - 11, MID_X + 11, PLATE_Y + 4, PLATE_Y + 20, Math.min(dz, dz - side * 12), Math.max(dz, dz - side * 12), PAL.wallPlaster);
    clearBox(g, MID_X - 7, MID_X + 7, PLATE_Y + 8, PLATE_Y + 17, Math.min(dz + side * 2, dz - side * 4), Math.max(dz + side * 2, dz - side * 4));
    box(g, MID_X, MID_X, PLATE_Y + 8, PLATE_Y + 17, dz, dz, PAL.timberTar);
    for (let k = 0; k < 9; k += 1) {
      box(g, MID_X - 13 + k, MID_X + 13 - k, PLATE_Y + 20 + k, PLATE_Y + 21 + k, Math.min(dz + side * 2, dz - side * 14), Math.max(dz + side * 2, dz - side * 14), PAL.shingleAlt);
    }
    glassRaw.push({
      gx: MID_X,
      gy: PLATE_Y + 12.5,
      gz: dz + side * 0.5,
      rot: [0, side > 0 ? 0 : Math.PI, 0],
      size: [0.70, 0.56],
      tint: 0xffcf70,
    });
  }

  // 2. East Fish-Smoking Stone Hearth & TRUE Vertical Unobstructed Flue (x = 174..177, z = 76..79)
  const hx0 = 166;
  const hx1 = 184;
  const hz0 = 70;
  const hz1 = 86;
  for (let y = FLOOR1_Y + 1; y <= FLOOR1_Y + 26; y += 1) {
    box(g, hx0, hx1, y, y, hz0, hz1, stoneTone(hx0, y, hz0));
  }
  clearBox(g, hx0 - 1, 177, FLOOR1_Y + 1, FLOOR1_Y + 16, 74, 82);
  box(g, hx0 + 2, 176, FLOOR1_Y + 1, FLOOR1_Y + 3, 75, 81, PAL.hearthGlow, MAT_LAMP);
  box(g, hx0 - 2, hx0, FLOOR1_Y + 19, FLOOR1_Y + 21, hz0 - 1, hz1 + 1, PAL.timberTar);

  for (let y = FLOOR1_Y + 27; y <= CHIMNEY_TOP_Y; y += 1) {
    const isBand = y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3;
    const pad = isBand ? 1 : 0;
    box(g, 171 - pad, 180 + pad, y, y, 73 - pad, 82 + pad, isBand ? PAL.quoin : stoneTone(175, y, 78));
  }
  // STRICTLY CLEAR continuous 4x4 vertical unobstructed flue straight from firebox throat out chimney crown
  clearBox(g, 174, 177, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 4, 76, 79);
}

function buildInteriorWorkshopAndLoft(g) {
  // 1. 1F Angler Tackle Bench, Wicker Fish Creels & Bait Barrels
  box(g, 100, 146, FLOOR1_Y + 1, FLOOR1_Y + 10, C + 10, C + 20, PAL.timberWeathered);
  box(g, 99, 147, FLOOR1_Y + 10, FLOOR1_Y + 11, C + 9, C + 21, PAL.timberPlank);
  for (const cx of [106, 122, 138]) {
    box(g, cx - 3, cx + 3, FLOOR1_Y + 12, FLOOR1_Y + 16, C + 12, C + 18, PAL.netHemp);
  }
  box(g, 94, 96, FLOOR1_Y + 1, FLOOR2_Y - 2, C + 5, 62, PAL.timberWeathered);

  // 2. Solid 6-Connected Interior Oak Staircase (x = 148..164, z = 44..88) ascending 1F -> 2F
  clearBox(g, 146, 166, FLOOR2_Y - 4, FLOOR2_Y + 2, 44, 88);
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 86 - Math.floor(s * 1.5);
    box(g, 148, 164, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberPlank : PAL.timberWeathered);
  }
  box(g, 146, 147, FLOOR2_Y + 1, FLOOR2_Y + 10, 44, 88, PAL.timberTar);

  // 3. 2F Angler Living & Net-Mending Loft Furnishings
  box(g, 52, 86, FLOOR2_Y + 1, FLOOR2_Y + 10, 72, 86, PAL.timberWeathered);
  box(g, 56, 82, FLOOR2_Y + 11, FLOOR2_Y + 13, 74, 84, PAL.netHemp);
  box(g, 48, 76, FLOOR2_Y + 1, FLOOR2_Y + 6, C + 10, C + 24, PAL.timberTar);
  box(g, 49, 75, FLOOR2_Y + 7, FLOOR2_Y + 9, C + 11, C + 23, PAL.quiltRed);
  box(g, 50, 56, FLOOR2_Y + 9, FLOOR2_Y + 11, C + 12, C + 22, PAL.sailCream);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationDryBoatSlipAndSkiff(g);
  buildBoathouseShellAndNetGallery(g, glassRaw, clothRaw);
  buildShingleRoofHoistAndSmokerChimney(g, glassRaw);
  buildInteriorWorkshopAndLoft(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffcf70,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.74).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift alignment on LOD0 & LOD1
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.paletteAccentHex = shadeColorHex(PAL.shingleMain, 0.94);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.26,"y":0.25,"z":0.15},"yaw":3.1416},"contactLocal":{"position":{"x":-1.26,"y":0.25,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":-1.26,"y":0.25,"z":0.15},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.26,"y":0.25,"z":-0.02},"yaw":3.1416},"contactLocal":{"position":{"x":1.26,"y":0.25,"z":-0.72},"yaw":3.1416},"exitLocal":{"position":{"x":1.26,"y":0.25,"z":-0.02},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.65},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.26,0.25,-0.6],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.26,0.25,-0.72],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.8]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8,11.3625,8.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5536,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1888,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.5536,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1888,"z":0,"hx":2.3712,"hz":3.04,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.4112,"z":0,"hx":2.1488,"hz":3.04,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1888,"z":0,"hx":2.3712,"hz":3.04,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.4112,"z":0,"hx":2.1488,"hz":3.04,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0032,0.25,0],[1.3368,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.0032,3.5,0],[1.3368,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1888,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.4112,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1888,3.5,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.4112,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.5536,"z":0,"hx":2.0064,"hz":3.04,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0464,"z":0,"hx":2.5136,"hz":3.04,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.5536,"z":0,"hx":2.0064,"hz":3.04,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0464,"z":0,"hx":2.5136,"hz":3.04,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.5504,0.25,0],[0.7896,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.5504,3.5,0],[0.7896,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.5536,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0464,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.5536,3.5,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0464,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_lakeside_angler_net_boathouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_lakeside_angler_net_boathouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
