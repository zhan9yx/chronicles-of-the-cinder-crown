/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_open_timber_stage.js
 * Skill 15 Mastercraft standalone building module for LA20 Living Town Streets and Squares:
 * `c8_str_open_timber_stage` (露天木戏台 / Open-Air Camphor Timber Stage).
 *
 * Raised carved stone-and-camphor-wood open-air town performance stage grounded at y = 0:
 * - Dressed-stone stage podium with blind relieving arches, carved quoins, gilded bosses,
 *   stepped west/east side access stairs, polished camphor plank deck, and warm front
 *   footlight lantern boxes.
 * - Four heavy crimson-lacquered stage pillars on carved stone drum bases supporting
 *   multi-tiered eaves bracket clusters and a sweeping upturned glazed-tile canopy roof
 *   with carved ridge finials.
 * - Richly carved camphor timber backdrop screen with twin arched actor portals, gilded
 *   center frieze plaque, enclosed walkable backstage dressing hall and wings (`interiorMeta.rooms`),
 *   shuttered backstage lattice windows (`glassPanes`), and crimson stage curtains plus
 *   festival banners (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_open_timber_stage';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 208; // 13.0m
const DIM_Y = 144; // 9.0m
const DIM_Z = 148; // 9.25m

export const facadePlan = Object.freeze({
  a: 26,
  b: 181,
  c: 22,
  d: 118,
  grade: 4,
  plate: 92,
});

const STAGE_Y = 24; // 1.5m raised stage deck above plaza y = 0
const PLATE_Y = facadePlan.plate; // 92 -> 5.75m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PLATE_Y - STAGE_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_camphor_performance_stage',
      name: '前部樟木露天主戏台',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 177, y0: 25, y1: 88, z0: 64, z1: 114 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'backstage_dressing_hall',
      name: '后台检场与化妆通廊',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 175, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_dressing_wing',
      name: '西侧出将候场厢房',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_dressing_wing',
      name: '东侧入相候场厢房',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 139, x1: 175, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_stage_access_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 8, x1: 25, y0: 0, y1: STAGE_Y, z0: 56, z1: 84 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_stage_access_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 182, x1: 199, y0: 0, y1: STAGE_Y, z0: 56, z1: 84 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_actor_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 46, x1: 63, y0: 25, y1: 62, z0: 58, z1: 64 }),
    }),
    Object.freeze({
      id: 'east_actor_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 144, x1: 161, y0: 25, y1: 62, z0: 58, z1: 64 }),
    }),
    Object.freeze({
      id: 'rear_backstage_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 93, x1: 114, y0: 25, y1: 60, z0: 18, z1: 28 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '露天木戏台',
  nameZh: '露天木戏台',
  nameEn: 'Open-Air Camphor Timber Stage',
  lore: '高台青石雕基承托樟木戏台，四根朱漆大柱撑起飞檐瓦顶与斗拱，雕花照壁左右分设出将入相门，绛红戏帘与前缘脚灯箱映亮广场。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: 12.0,
  footprintD: 8.5,
  wallHeightM: 8.875,
  roofStyle: 'upturned_tiled_canopy_hip_gable',
  massingTopology: 'open_pavilion_stage_with_backstage',
  signatureFeature: 'camphor_backdrop_screen_lacquered_pillars_upturned_eaves',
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

// Coarse-quantized painter keeps rich tonal variation while enabling greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addStageLantern(g, cx, topY, cz, gold, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, gold, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, gold, 'forged_metal');
}

// Carved camphor lattice backstage window with warm interior glazing and louvered shutters
function addBackstageLatticeWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Warm recessed backstage glow at d = -3
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.windowGlow, 'emissive_glass');

  // Fine camphor lattice mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.camphorDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 5) {
    stamp(u0, v, -2, u1, v, -1, P.camphorDarkFlat);
  }

  // Carved crimson-and-camphor outer window casing + gilded sill corbels
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.lacquerRed);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.lacquerRed);
  stamp(u0 - 4, vBase - 2, -1, u1 + 4, vBase - 1, 4, P.camphorMidFlat);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.goldTrim, 'forged_metal');
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.goldTrim, 'forged_metal');
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.lacquerRed);

  // Carved wooden folding shutters flanking the window
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.camphorDarkFlat);
    stamp(su0, vBase, 2, su0, v1, 2, P.camphorMidFlat);
    stamp(su1, vBase, 2, su1, v1, 2, P.camphorMidFlat);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.camphorLightFlat);
    }
    stamp(
      dir < 0 ? su1 - 1 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 1,
      vBase + 4,
      3,
      P.goldTrim,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 1 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 1,
      v1 - 3,
      3,
      P.goldTrim,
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

// Heavy lacquered stage pillar with stone drum base, bronze collar bands, and multi-tiered eaves bracket cluster
function addLacqueredStagePillar(g, px, pz, yBase, yTop, P) {
  // Carved octagonal stone drum plinth (y = yBase+1..yBase+6)
  clampBox(g, px - 4, yBase + 1, pz - 4, px + 4, yBase + 3, pz + 4, P.stoneCap);
  clampBox(g, px - 3, yBase + 4, pz - 3, px + 3, yBase + 6, pz + 3, P.stoneQuoin);
  // Heavy crimson-lacquered cylindrical-profile pillar shaft
  clampBox(g, px - 2, yBase + 7, pz - 3, px + 2, yTop, pz + 3, P.lacquerRed);
  clampBox(g, px - 3, yBase + 7, pz - 2, px + 3, yTop, pz + 2, P.lacquerRed);
  // Gilded bronze decorative collar rings at lower & upper shaft
  clampBox(g, px - 3, yBase + 12, pz - 3, px + 3, yBase + 13, pz + 3, P.goldTrim, 'forged_metal');
  clampBox(g, px - 3, yTop - 14, pz - 3, px + 3, yTop - 13, pz + 3, P.goldTrim, 'forged_metal');
  // Multi-tiered carved camphor bracket cluster (dougong corbel capital, y = yTop-10..yTop)
  clampBox(g, px - 4, yTop - 10, pz - 4, px + 4, yTop - 8, pz + 4, P.camphorDarkFlat);
  clampBox(g, px - 6, yTop - 7, pz - 6, px + 6, yTop - 5, pz + 6, P.camphorMidFlat);
  clampBox(g, px - 8, yTop - 4, pz - 8, px + 8, yTop - 2, pz + 8, P.goldTrim, 'forged_metal');
  clampBox(g, px - 9, yTop - 1, pz - 9, px + 9, yTop, pz + 9, P.camphorDarkFlat);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x525558, 4),
    podiumStone: coarsePaint('ashlar', 0x767a7e, 4),
    stoneQuoin: 0x989b9c,
    stoneCap: 0xb3b4b0,
    mortarJoint: 0x5d6062,
    camphorDark: coarsePaint('timber', 0x4f311f, 4),
    camphorDarkFlat: 0x4f311f,
    camphorMid: coarsePaint('timber', 0x784b2d, 4),
    camphorMidFlat: 0x784b2d,
    camphorLight: coarsePaint('timber', 0xa66e43, 4),
    camphorLightFlat: 0xa66e43,
    stageDeck: coarsePaint('timber', 0x96663f, 4),
    wallPlaster: coarsePaint('plaster', 0xe8ddc6, 6),
    lacquerRed: 0x8e2420,
    lacquerDark: 0x641816,
    goldTrim: 0xd4a442,
    tileBlueGrey: coarsePaint('tile', 0x3b4a59, 4),
    tileSlate: coarsePaint('tile', 0x4d5e6e, 4),
    tileJadeTrim: 0x2f6b5e,
    curtainCrimson: 0x9e2124,
    bannerGold: 0xdda83c,
    bannerTeal: 0x265c63,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    iron: 0x343a40,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. RAISED CARVED STONE-AND-CAMPHOR STAGE PODIUM & SIDE STAIRS (y = 0..24)
  // =========================================================================
  // Broad grounded plaza stone apron (x = 12..195, z = 12..132, y = 0..4)
  clampBox(g, 12, 0, 12, 195, 4, 132, P.plinthDark);
  // Main raised dressed-stone podium base (x = 24..183, z = 20..120, y = 4..22)
  clampBox(g, a - 2, 4, c - 2, b + 2, STAGE_Y - 2, d + 2, P.podiumStone);
  // Carved projecting stone podium plinth cap & molded drip lip (y = 21..23)
  clampBox(g, a - 4, STAGE_Y - 3, c - 4, b + 4, STAGE_Y - 2, d + 4, P.stoneQuoin);
  clampBox(g, a - 5, STAGE_Y - 1, c - 5, b + 5, STAGE_Y - 1, d + 5, P.stoneCap);

  // Recessed carved stone relieving arches & gilded bosses around the podium skirt (y = 6..19)
  for (const ax of [42, 72, 104, 136, 166]) {
    // Front podium relief niches
    g.clearBox(ax - 8, 7, d + 1, ax + 8, 17, d + 4);
    clampBox(g, ax - 9, 17, d + 1, ax + 9, 19, d + 4, P.stoneCap);
    clampBox(g, ax - 2, 11, d, ax + 2, 14, d + 2, P.goldTrim, 'forged_metal');
    // Rear podium relief niches
    g.clearBox(ax - 8, 7, c - 4, ax + 8, 17, c - 1);
    clampBox(g, ax - 9, 17, c - 4, ax + 9, 19, c - 1, P.stoneCap);
  }
  for (const az of [36, 100]) {
    g.clearBox(a - 4, 7, az - 8, a - 1, 17, az + 8);
    clampBox(g, a - 4, 17, az - 9, a - 1, 19, az + 9, P.stoneCap);
    g.clearBox(b + 1, 7, az - 8, b + 4, 17, az + 8);
    clampBox(g, b + 1, 17, az - 9, b + 4, 19, az + 9, P.stoneCap);
  }

  // Polished camphor-wood plank performance stage deck (y = 23..24)
  for (let x = a; x <= b; x += 4) {
    clampBox(g, x, STAGE_Y - 1, c, Math.min(b, x + 3), STAGE_Y, d, (Math.floor(x / 4) % 2 === 0) ? P.stageDeck : P.camphorLight);
  }

  // West & East Stepped Side Access Stairs (6 crisp 3-voxel-deep stone steps, z = 58..82)
  const stairFlights = 6;
  for (let s = 0; s < stairFlights; s += 1) {
    const stepH = Math.min(STAGE_Y, Math.round(((s + 1) / stairFlights) * STAGE_Y));
    const wx0 = 8 + s * 3;
    const wx1 = wx0 + 2;
    const ex1 = 199 - s * 3;
    const ex0 = ex1 - 2;
    clampBox(g, wx0, 0, 58, wx1, stepH - 1, 82, s % 2 === 0 ? P.podiumStone : P.plinthDark);
    clampBox(g, Math.max(8, wx0 - 1), stepH, 58, wx1, stepH, 82, P.stoneCap);
    clampBox(g, ex0, 0, 58, ex1, stepH - 1, 82, s % 2 === 0 ? P.podiumStone : P.plinthDark);
    clampBox(g, ex0, stepH, 58, Math.min(199, ex1 + 1), stepH, 82, P.stoneCap);
    // Flanking stone cheek walls & lacquered camphor stair handrails
    for (const cz of [54, 83]) {
      clampBox(g, wx0, 0, cz, wx1, stepH + 6, cz + 3, P.podiumStone);
      clampBox(g, wx0, stepH + 7, cz, wx1, stepH + 8, cz + 3, P.lacquerRed);
      clampBox(g, ex0, 0, cz, ex1, stepH + 6, cz + 3, P.podiumStone);
      clampBox(g, ex0, stepH + 7, cz, ex1, stepH + 8, cz + 3, P.lacquerRed);
    }
  }

  // Front Footlight Lantern Boxes along the south lip of the stage deck (z = 117..122, y = 24..30)
  for (const fx of [46, 74, 104, 134, 162]) {
    clampBox(g, fx - 5, STAGE_Y, d + 1, fx + 5, STAGE_Y + 6, d + 4, P.camphorDarkFlat);
    clampBox(g, fx - 4, STAGE_Y + 1, d, fx + 4, STAGE_Y + 5, d + 2, P.lanternGlow, 'emissive_glass');
    clampBox(g, fx - 6, STAGE_Y + 6, d + 1, fx + 6, STAGE_Y + 7, d + 5, P.goldTrim, 'forged_metal');
  }

  // Low carved camphor-wood side balustrades along front-stage flanks (x = a+1 and x = b-1, z = 86..110)
  for (const rx of [a + 2, b - 2]) {
    clampBox(g, rx - 1, STAGE_Y + 1, 86, rx + 1, STAGE_Y + 3, 110, P.camphorDarkFlat);
    clampBox(g, rx - 1, STAGE_Y + 12, 86, rx + 1, STAGE_Y + 13, 110, P.lacquerRed);
    for (let z = 88; z <= 108; z += 4) {
      clampBox(g, rx, STAGE_Y + 4, z, rx, STAGE_Y + 11, z + 1, P.camphorLightFlat);
    }
  }

  // =========================================================================
  // 2. BACKSTAGE DRESSING HALL, CARVED CAMPHOR BACKDROP SCREEN, & PROPS
  // =========================================================================
  // Backstage outer shell (x = 26..181, z = 22..62, y = 25..92)
  clampBox(g, a, STAGE_Y + 1, c, b, PLATE_Y, 62, P.wallPlaster);
  // Carve walkable backstage hall (x = 32..175, y = 25..88, z = 28..58)
  g.clearBox(a + 6, STAGE_Y + 1, c + 6, b - 6, PLATE_Y - 4, 58);

  // Interior backstage dressing-wing partition screens (leaving wide walk-throughs)
  for (const px of [70, 137]) {
    clampBox(g, px, STAGE_Y + 1, c + 6, px + 2, 76, 44, P.camphorMidFlat);
  }
  // Backstage props: costume racks, dressing mirror tables, and ceremonial stage drum
  for (const tx of [42, 158]) {
    clampBox(g, tx - 6, STAGE_Y + 1, 30, tx + 6, STAGE_Y + 9, 36, P.camphorDarkFlat);
    clampBox(g, tx - 4, STAGE_Y + 10, 31, tx + 4, STAGE_Y + 18, 32, P.goldTrim, 'forged_metal');
  }
  // Central backstage ceremonial drum on lacquered stand
  clampBox(g, 99, STAGE_Y + 1, 40, 108, STAGE_Y + 7, 46, P.lacquerRed);
  clampBox(g, 100, STAGE_Y + 8, 39, 107, STAGE_Y + 15, 47, P.camphorLightFlat);

  // Richly Carved Camphor Timber Backdrop Screen facing the stage (z = 59..64)
  // Twin arched actor portals: West ("Chujiàng" x = 46..63) & East ("Rùxiàng" x = 144..161)
  g.clearBox(46, STAGE_Y + 1, 56, 63, 62, 66);
  g.clearBox(144, STAGE_Y + 1, 56, 161, 62, 66);
  const fScreen = wallFrame(g, 'front', 62);
  for (const pcx of [55, 153]) {
    archRing(fScreen, {
      center: pcx,
      spring: 50,
      radius: 9,
      thickness: 3,
      depth: 4,
      stone: P.lacquerRed,
      joint: P.camphorDarkFlat,
      key: P.goldTrim,
    });
    // Flanking lacquered portal jambs
    fScreen(pcx - 11, STAGE_Y + 1, 1, pcx - 9, 62, 3, P.lacquerRed);
    fScreen(pcx + 9, STAGE_Y + 1, 1, pcx + 11, 62, 3, P.lacquerRed);
  }

  // Central carved camphor relief screen panels between the portals (x = 70..137, y = 25..88)
  fScreen(68, STAGE_Y + 1, 1, 139, 88, 2, P.camphorDarkFlat);
  // Three recessed gilded camphor lattice relief bays
  for (const bx of [82, 104, 126]) {
    fScreen(bx - 8, 30, 2, bx + 8, 70, 3, P.camphorMidFlat);
    for (let u = bx - 6; u <= bx + 6; u += 4) {
      fScreen(u, 32, 3, u + 1, 68, 4, P.camphorLightFlat);
    }
    for (let v = 34; v <= 66; v += 6) {
      fScreen(bx - 7, v, 3, bx + 7, v + 1, 4, P.camphorLightFlat);
    }
    // Central gilded medallion boss in each screen bay
    fScreen(bx - 3, 47, 4, bx + 3, 53, 5, P.goldTrim, 'forged_metal');
  }
  // Ornate carved theatrical signboard plaque above center stage (x = 80..128, y = 74..86)
  fScreen(78, 74, 2, 130, 86, 4, P.lacquerRed);
  fScreen(82, 76, 4, 126, 84, 5, P.goldTrim, 'forged_metal');
  fScreen(86, 78, 5, 122, 82, 5, P.lacquerDark);
  // Horizontal carved screen stringcourses & cornice
  fScreen(a + 4, 25, 1, b - 4, 28, 3, P.camphorDarkFlat);
  fScreen(a + 4, 71, 1, b - 4, 73, 4, P.camphorMidFlat);
  fScreen(a + 4, 87, 1, b - 4, 91, 4, P.lacquerRed);

  // =========================================================================
  // 3. FOUR HEAVY LACQUERED STAGE PILLARS & OPEN PAVILION PROSCENIUM FRAME
  // =========================================================================
  // Four grand front lacquered pillars + two mid-side flank pillars supporting the canopy
  for (const px of [30, 62, 145, 177]) {
    addLacqueredStagePillar(g, px, 114, STAGE_Y, PLATE_Y, P);
  }
  for (const px of [30, 177]) {
    addLacqueredStagePillar(g, px, 88, STAGE_Y, PLATE_Y, P);
  }

  // Overhead perimeter lacquered lintel beams & carved gilded spandrel fretwork (y = 78..92)
  // Front proscenium lintel (z = 112..116)
  clampBox(g, 28, 86, 112, 179, PLATE_Y, 116, P.lacquerRed);
  clampBox(g, 28, 84, 111, 179, 85, 117, P.goldTrim, 'forged_metal');
  // Carved hanging lattice valence apron under the front lintel (y = 77..83)
  for (let x = 36; x <= 171; x += 6) {
    clampBox(g, x, 77, 113, x + 2, 83, 115, P.camphorLightFlat);
  }
  // West & East open-stage side lintel beams & fretwork (z = 62..114)
  for (const sx of [28, 175]) {
    clampBox(g, sx, 86, 62, sx + 4, PLATE_Y, 114, P.lacquerRed);
    clampBox(g, sx - 1, 84, 62, sx + 5, 85, 114, P.goldTrim, 'forged_metal');
    for (let z = 68; z <= 108; z += 6) {
      clampBox(g, sx + 1, 77, z, sx + 3, 83, z + 2, P.camphorLightFlat);
    }
  }
  // Exposed coffered stage ceiling beams over the performance apron (y = 88..91)
  for (let x = 44; x <= 164; x += 24) {
    clampBox(g, x - 1, 88, 62, x + 1, 91, 112, P.camphorDarkFlat);
  }
  for (const bz of [78, 96]) {
    clampBox(g, 32, 88, bz - 1, 175, 91, bz + 1, P.camphorDarkFlat);
  }

  // Hanging stage lanterns suspended beneath the front & side proscenium lintels
  for (const lx of [46, 84, 124, 162]) {
    addStageLantern(g, lx, 84, 114, P.goldTrim, P.iron, P.lanternGlow);
  }
  addStageLantern(g, 30, 84, 101, P.goldTrim, P.iron, P.lanternGlow);
  addStageLantern(g, 177, 84, 101, P.goldTrim, P.iron, P.lanternGlow);

  // =========================================================================
  // 4. REAR, LEFT & RIGHT BACKSTAGE FACADE RELIEF (wallFrame, steppedPier)
  // =========================================================================
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Rear backstage facade (z = 22, x = 26..181): piers, service door, lattice windows, stringcourses
  fRear(a, STAGE_Y, 1, b, STAGE_Y + 3, 3, P.camphorDarkFlat);
  fRear(a, 62, 1, b, 64, 3, P.lacquerRed);
  fRear(a, 86, 1, b, PLATE_Y, 4, P.lacquerRed);
  for (let u = a + 4; u <= b - 4; u += 8) {
    fRear(u - 1, 82, 1, u + 1, 86, 3, P.camphorMidFlat);
    fRear(u - 1, 87, 3, u + 1, 91, 5, P.goldTrim, 'forged_metal');
  }
  for (const px of [32, 68, 89, 118, 139, 175]) {
    steppedPier(fRear, { center: px, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRed, trim: P.goldTrim });
  }
  // Rear backstage service portal (x = 93..114, y = 25..60)
  g.clearBox(93, STAGE_Y + 1, c - 4, 114, 60, c + 6);
  archRing(fRear, {
    center: 104,
    spring: 48,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.camphorDarkFlat,
    joint: P.lacquerDark,
    key: P.goldTrim,
  });
  for (const wx of [50, 157]) {
    addBackstageLatticeWindow(g, fRear, 'rear', c, wx, 38, 8, 22, P, glassSpecs);
  }
  addBackstageLatticeWindow(g, fRear, 'rear', c, 104, 67, 8, 14, P, glassSpecs);

  // Left (West) & Right (East) backstage wing walls (z = 22..62)
  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    stamp(c, STAGE_Y, 1, 62, STAGE_Y + 3, 3, P.camphorDarkFlat);
    stamp(c, 62, 1, 62, 64, 3, P.lacquerRed);
    stamp(c, 86, 1, 62, PLATE_Y, 4, P.lacquerRed);
    for (let u = c + 4; u <= 58; u += 8) {
      stamp(u - 1, 82, 1, u + 1, 86, 3, P.camphorMidFlat);
      stamp(u - 1, 87, 3, u + 1, 91, 5, P.goldTrim, 'forged_metal');
    }
    steppedPier(stamp, { center: c + 4, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRed, trim: P.goldTrim });
    steppedPier(stamp, { center: 58, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRed, trim: P.goldTrim });
    addBackstageLatticeWindow(g, stamp, face, plane, 42, 38, 7, 22, P, glassSpecs);
  }

  // =========================================================================
  // 5. SWEEPING UPTURNED TILED CANOPY ROOF WITH FLYING EAVES (y = 92..141)
  // =========================================================================
  const overX = 14;
  const overZ = 14;
  const rx0 = a - overX; // 12
  const rx1 = b + overX; // 195
  const rz0 = c - overZ; // 8
  const rz1 = d + overZ; // 132
  const rcx = (a + b) * 0.5; // 103.5
  const rcz = (c + d) * 0.5; // 70
  const halfSpanX = (b - a) * 0.5 + overX; // 91.5
  const halfSpanZ = (d - c) * 0.5 + overZ; // 62
  const roofRise = 39; // main ridge peaks at y = 92 + 39 = 131

  // Exposed carved camphor rafter tails under all 4 canopy eaves
  for (let x = rx0 + 6; x <= rx1 - 6; x += 6) {
    clampBox(g, x, PLATE_Y - 2, rz0 + 3, x + 1, PLATE_Y, c, P.camphorDarkFlat);
    clampBox(g, x, PLATE_Y - 2, d, x + 1, PLATE_Y, rz1 - 3, P.camphorDarkFlat);
  }
  for (let z = rz0 + 6; z <= rz1 - 6; z += 6) {
    clampBox(g, rx0 + 3, PLATE_Y - 2, z, a, PLATE_Y, z + 1, P.camphorDarkFlat);
    clampBox(g, b, PLATE_Y - 2, z, rx1 - 3, PLATE_Y, z + 1, P.camphorDarkFlat);
  }

  // Sweeping concave hip-and-gable ceramic tile canopy with upturned flying corners!
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      // Elongated ridge along X (ridge spans central 48% of X)
      const hipT = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      if (hipT > 1.02) continue;
      // Concave East-Asian roof curve + dramatic upturned flying corner lift!
      const baseCurve = Math.pow(Math.max(0, 1 - hipT), 1.35);
      const cornerLift = Math.pow(Math.min(1, u) * Math.min(1, v), 2.4) * 9.5;
      const h = PLATE_Y + Math.round(roofRise * baseCurve + cornerLift);
      const isEaveEdge = hipT > 0.91;
      const rib = (Math.floor(x / 4) % 2 === 0 && v > 0.06) ? 1 : 0;
      const tileCol = isEaveEdge ? P.tileJadeTrim : (rib ? P.tileBlueGrey : P.tileSlate);
      clampBox(g, x, Math.max(PLATE_Y, h - 2), z, x, h + rib, z, tileCol);
    }
  }

  // Ornate ridge beam with gilded dragon-scroll finials & central lotus spire (y = 131..141)
  clampBox(g, 62, 131, rcz - 2, 145, 134, rcz + 2, P.tileJadeTrim);
  clampBox(g, 64, 135, rcz - 1, 143, 136, rcz + 1, P.goldTrim, 'forged_metal');
  // Twin upturned gable-end scroll finials (chiwen)
  for (const fx of [62, 145]) {
    clampBox(g, fx - 2, 134, rcz - 2, fx + 2, 139, rcz + 2, P.goldTrim, 'forged_metal');
    clampBox(g, fx - 1, 140, rcz - 1, fx + 1, 141, rcz + 1, P.lacquerRed);
  }
  // Central stage canopy lotus crest spire
  clampBox(g, 102, 135, rcz - 2, 105, 139, rcz + 2, P.goldTrim, 'forged_metal');
  clampBox(g, 103, 140, rcz - 1, 104, 142, rcz + 1, P.goldTrim, 'forged_metal');

  // Re-assert clear actor portals & rear service doorway
  g.clearBox(46, STAGE_Y + 1, 56, 63, 62, 66);
  g.clearBox(144, STAGE_Y + 1, 56, 161, 62, 66);
  g.clearBox(93, STAGE_Y + 1, c - 4, 114, 60, c + 6);

  // =========================================================================
  // 6. HANGING CRIMSON STAGE CURTAINS & FESTIVAL BANNERS (`clothParts`)
  // =========================================================================
  // Draped crimson theatrical proscenium valance & side stage curtains across front pillars
  for (const [cx, cw, ch, col] of [
    [46, 1.55, 0.72, P.curtainCrimson],
    [104, 4.4, 0.78, P.curtainCrimson],
    [161, 1.55, 0.72, P.curtainCrimson],
  ]) {
    clothSpecs.push({
      pos: [cx, 78, 114.5],
      size: [cw, ch],
      rotation: [0, 0, 0],
      tint: col,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Flanking vertical crimson side stage curtains tied inside front outer pillars
  clothSpecs.push(
    {
      pos: [67, 56, 113.5],
      size: [0.68, 2.8],
      rotation: [0, 0, 0],
      tint: P.curtainCrimson,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [140, 56, 113.5],
      size: [0.68, 2.8],
      rotation: [0, 0, 0],
      tint: P.curtainCrimson,
      pin: 'top',
      amplitude: 0.04,
    }
  );
  // Twin backstage actor-portal doorway curtains ("Chujiàng" / "Rùxiàng")
  for (const pcx of [55, 153]) {
    clothSpecs.push({
      pos: [pcx, 56, 63.5],
      size: [1.1, 0.62],
      rotation: [0, 0, 0],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // Festival vertical banners hanging from the front-west & front-east corner eaves
  clothSpecs.push(
    {
      pos: [22, 68, 118],
      size: [0.55, 1.75],
      rotation: [0, -Math.PI * 0.25, 0],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      pos: [185, 68, 118],
      size: [0.55, 1.75],
      rotation: [0, Math.PI * 0.25, 0],
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
    }
  );

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stage_front_apron',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'open_timber_stage',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stage_station',
      kind: 'station',
      domain: 'performance',
      socket: 'stage_front_apron',
      at: Object.freeze([0, 0, 3.1]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8.94,7.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_camphor_performance_stage","floorId":0,"floorY":0,"ceiling":4,"kind":"stage","x":0,"z":0,"hx":4.5,"hz":2.8}],"connectors":[],"targets":[{"id":"target_timber_stage","kind":"performance","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_camphor_performance_stage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_camphor_performance_stage","floorId":0,"floorY":0,"ceiling":4,"kind":"stage","x":-2.0425,"z":0,"hx":2.4575,"hz":2.8},{"roomId":"main_camphor_performance_stage_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":2.8}],"connectors":[{"id":"door_alt_main_camphor_performance_stage_alcove","kind":"doorway","from":"main_camphor_performance_stage","to":"main_camphor_performance_stage_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"target_timber_stage","kind":"performance","at":[-2.0425,0,0]},{"id":"main_camphor_performance_stage_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_camphor_performance_stage"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
