/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_bell_drum_platform.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Living Town Streets and Squares:
 * `c8_str_bell_drum_platform` (钟鼓报时台 / Morning-Bell and Dusk-Drum Terrace).
 *
 * Elevated two-tier civic stone-and-timber bell and drum timekeeping terrace:
 * - Tier 1: Grounded civic plaza apron (y = 0) and battered ashlar stone podium with
 *   rusticated corner quoins, stepped buttress piers, recessed relieving arches, twin
 *   wide ceremonial South stairways, and a walkable arched ground timekeeper vault
 *   housing a water-clock table and striker racks (`interiorMeta.rooms[0]`).
 * - Tier 2: Walkable stone-balustrade upper terrace (`interiorMeta.rooms[1]`) crowned
 *   by an open-colonnade crimson-timber pavilion housing a suspended cast-bronze morning
 *   bell with horizontal striking ram in the West bay and a large crimson-lacquered
 *   ceremonial dusk-drum on its carved cradle in the East bay.
 * - Double-tiered upturned blue-grey clay-tile roof with carved dougong eave brackets,
 *   lit clerestory lattice gallery (`glassPanes`), bronze ridge finials, and fluttering
 *   town timekeeper pennants (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_bell_drum_platform';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 192; // 12.00m (occupied x = 4..187 -> 184 voxels = 11.5m)
const DIM_Y = 160; // 10.00m (occupied y = 0..153 -> 154 voxels = 9.625m)
const DIM_Z = 152; // 9.50m (occupied z = 4..147 -> 144 voxels = 9.0m)

export const facadePlan = Object.freeze({
  a: 20,
  b: 172,
  c: 16,
  d: 108,
  grade: 8,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m (ground vault floor)
const TERRACE_Y = 56; // 3.50m (upper bell and drum terrace floor)
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m (lower eave plate)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((TERRACE_Y - 3 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - TERRACE_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_timekeeper_vault',
      name: '一层更漏司时石拱厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 28, x1: 164, y0: FLOOR1_Y + 1, y1: TERRACE_Y - 4, z0: 24, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_bell_drum_terrace',
      name: '二层晨钟暮鼓报时台',
      floor: 2,
      floorYMeters: r3(TERRACE_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 168, y0: TERRACE_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 104 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_ceremonial_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 28, x1: 64, y0: FLOOR1_Y, y1: TERRACE_Y, z0: 109, z1: 143 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'east_ceremonial_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 128, x1: 164, y0: FLOOR1_Y, y1: TERRACE_Y, z0: 109, z1: 143 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_vault_arch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 78, x1: 113, y0: FLOOR1_Y + 1, y1: 42, z0: 100, z1: 112 }),
    }),
    Object.freeze({
      id: 'north_vault_arch_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 80, x1: 111, y0: FLOOR1_Y + 1, y1: 40, z0: 12, z1: 24 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '钟鼓报时台',
  nameZh: '钟鼓报时台',
  nameEn: 'Morning-Bell and Dusk-Drum Terrace',
  lore: '城镇中轴高筑的收分青石二层报时高台，双侧仪礼石阶登临朱漆敞轩，西悬青铜晨钟配撞木，东置朱漆大鼓安木架，重檐青瓦飞角悬司时风旗。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  sectionGroup: 'civic_squares_and_landmarks',
  networkRole: 'civic_timekeeping_terrace',
  stories: 2,
  footprintW: r3(184 * VOXEL_SIZE),
  footprintD: r3(144 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(154 * VOXEL_SIZE),
  roofStyle: 'double_tier_upturned_clay_tile',
  massingTopology: 'two_tier_podium_open_belfry',
  signatureFeature: 'morning_bronze_bell_and_dusk_ceremonial_drum',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['civic', 'square', 'bell_drum_tower', 'timekeeper_terrace']),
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addCivicLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.lacquerRed);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.timberDarkFlat);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.bronze, 'forged_metal');
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinLight);
  }
}

function addStoneBelt(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.stoneCap);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.mortarDark);
    }
  }
}

function addVaultWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm vault lantern glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Forged iron grille bars
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.iron, 'forged_metal');
  }
  stamp(u0, Math.round((vBase + v1) * 0.5), -2, u1, Math.round((vBase + v1) * 0.5), -1, P.iron, 'forged_metal');
  // Carved stone surround & sill
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.quoinLight);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.stoneCap);
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 3,
    stone: P.quoinLight,
    joint: P.mortarDark,
    key: P.lacquerRed,
  });

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a0,
  });
}

function addEaveBracket(g, x, y, z, dx, dz, P) {
  clampBox(g, x - 1, y, z - 1, x + 1, y + 1, z + 1, P.timberDarkFlat);
  clampBox(g, x - 1 + dx * 2, y + 2, z - 1 + dz * 2, x + 1 + dx * 2, y + 3, z + 1 + dz * 2, P.lacquerRed);
  clampBox(g, x - 2 + dx * 4, y + 4, z - 2 + dz * 4, x + 2 + dx * 4, y + 5, z + 2 + dz * 4, P.timberOakFlat);
  clampBox(g, x - 1 + dx * 6, y + 6, z - 1 + dz * 6, x + 1 + dx * 6, y + 7, z + 1 + dz * 6, P.timberDarkFlat);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x474b52, 5),
    podiumStone: coarsePaint('ashlar', 0x646a73, 5),
    podiumUpper: coarsePaint('ashlar', 0x7a8088, 5),
    quoinLight: 0xa19e96,
    stoneCap: 0xb8b3a8,
    mortarDark: 0x454648,
    cobblePlaza: coarsePaint('ashlar', 0x898880, 5),
    terraceFlagstone: coarsePaint('ashlar', 0x99958a, 5),
    timberDark: coarsePaint('timber', 0x3e291b, 4),
    timberDarkFlat: 0x3e291b,
    timberOak: coarsePaint('timber', 0x6b482c, 4),
    timberOakFlat: 0x6b482c,
    lacquerRed: 0x9e2922,
    lacquerDark: 0x6f1a15,
    lacquerBright: 0xb8352b,
    drumHeadCream: 0xe8ddc2,
    roofTile: coarsePaint('tile', 0x3f4a56, 4),
    roofTileAlt: coarsePaint('tile', 0x515f6e, 4),
    roofRidge: 0x7b8590,
    bronzeDark: 0x6f5a33,
    bronze: 0xb98d3e,
    bronzeBright: 0xd8ae56,
    bronzePatina: 0x4f7468,
    iron: 0x2f353d,
    windowGlow: 0xffd780,
    lanternGlow: 0xffe49c,
    bannerCrimson: 0xa92d25,
    bannerGold: 0xdda23b,
    bannerLinen: 0xebe3ce,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CIVIC PLAZA APRON & BATTERED ASHLAR STONE PODIUM (y = 0..56)
  // =========================================================================
  // Full grounded plaza apron (x = 4..187, z = 4..147, y = 0..8)
  clampBox(g, 4, 0, 4, 187, 4, 147, P.plinthDark);
  clampBox(g, 8, 5, 8, 183, grade, 143, P.cobblePlaza);
  // Perimeter stepped plaza curbs & corner bronze brazier pedestals
  clampBox(g, 4, 4, 4, 187, 7, 7, P.quoinLight);
  clampBox(g, 4, 4, 144, 187, 7, 147, P.quoinLight);
  clampBox(g, 4, 4, 4, 7, 7, 147, P.quoinLight);
  clampBox(g, 184, 4, 4, 187, 7, 147, P.quoinLight);
  for (const [bx, bz] of [[12, 138], [179, 138], [12, 12], [179, 12]]) {
    clampBox(g, bx - 3, 5, bz - 3, bx + 3, 14, bz + 3, P.quoinLight);
    clampBox(g, bx - 2, 15, bz - 2, bx + 2, 17, bz + 2, P.bronze, 'forged_metal');
    clampBox(g, bx - 1, 18, bz - 1, bx + 1, 19, bz + 1, P.lanternGlow, 'emissive_glass');
  }

  // Battered ashlar stone podium (x = 20..172, z = 16..108, y = 8..56)
  clampBox(g, a, grade, c, b, 34, d, P.podiumStone);
  clampBox(g, a + 1, 35, c + 1, b - 1, TERRACE_Y, d - 1, P.podiumUpper);
  // Carve walkable Ground Timekeeper Vault (x = 28..164, y = 9..51, z = 24..100)
  g.clearBox(a + 8, grade + 1, c + 8, b - 8, TERRACE_Y - 5, d - 8);
  // Vault floor stone checker & interior masonry arcade piers
  for (let z = c + 8; z <= d - 8; z += 8) {
    for (let x = a + 8; x <= b - 8; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 8, x + 7), grade, Math.min(d - 8, z + 7), alt ? P.cobblePlaza : P.terraceFlagstone);
    }
  }
  for (const px of [62, 130]) {
    for (const pz of [44, 80]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, TERRACE_Y - 5, pz + 3, P.quoinLight);
      clampBox(g, px - 4, TERRACE_Y - 6, pz - 4, px + 4, TERRACE_Y - 5, pz + 4, P.stoneCap);
    }
  }
  // Upper terrace flagstone slab (y = 52..56)
  clampBox(g, a, TERRACE_Y - 4, c, b, TERRACE_Y, d, P.terraceFlagstone);

  // Interior ground vault furnishings: bronze water-clock / incense timekeeper table & striker rack
  clampBox(g, 82, grade + 1, 56, 110, grade + 10, 68, P.timberDarkFlat);
  clampBox(g, 86, grade + 11, 59, 96, grade + 18, 65, P.bronze, 'forged_metal');
  clampBox(g, 100, grade + 11, 60, 106, grade + 15, 64, P.bronzeBright, 'forged_metal');
  clampBox(g, 34, grade + 1, 52, 42, grade + 18, 72, P.timberOakFlat);

  // =========================================================================
  // 2. TWIN WIDE CEREMONIAL SOUTH STAIRWAYS (z = 109..143, y = 8..56)
  // =========================================================================
  const stairSteps = 24; // rises 48 voxels (2 voxels per step, 1.4 voxels run)
  for (const [sx0, sx1] of [[28, 64], [128, 164]]) {
    for (let s = 0; s < stairSteps; s += 1) {
      const sy = grade + 2 + s * 2;
      const sz = 143 - Math.round((s / (stairSteps - 1)) * 34);
      clampBox(g, sx0, grade, sz - 2, sx1, sy, sz, P.podiumStone);
      clampBox(g, sx0, sy, sz - 2, sx1, sy, sz, P.stoneCap);
      // Stepped stone stair cheek-walls
      clampBox(g, sx0 - 3, grade, sz - 2, sx0, sy + 9, sz, P.quoinLight);
      clampBox(g, sx1, grade, sz - 2, sx1 + 3, sy + 9, sz, P.quoinLight);
    }
    // Lower stone newel posts & bronze cap finials at stair foot
    for (const nx of [sx0 - 2, sx1 + 2]) {
      clampBox(g, nx - 2, grade, 141, nx + 2, 24, 146, P.quoinLight);
      clampBox(g, nx - 1, 25, 142, nx + 1, 27, 145, P.bronze, 'forged_metal');
    }
  }
  // Relief niches carved into outer flanks of stair substructures
  for (const nx of [25, 167]) {
    g.clearBox(nx - 2, 12, 114, nx + 2, 32, 128);
    clampBox(g, nx - 1, 12, 114, nx + 1, 14, 128, P.stoneCap);
  }

  // =========================================================================
  // 3. PODIUM 4-FACE ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    addStoneBelt(stamp, u0, u1, 15, P, true);
    addStoneBelt(stamp, u0, u1, 34, P, true);
    addStoneBelt(stamp, u0, u1, 52, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 2, TERRACE_Y - 4, P);
    addCornerQuoins(stamp, u1, -1, grade + 2, TERRACE_Y - 4, P);
  }

  // Front (South) Podium Face: Grand central arched vault portal + stepped piers
  for (const px of [24, 70, 122, 168]) {
    steppedPier(fFront, { center: px, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinLight, trim: P.stoneCap });
  }
  g.clearBox(78, grade + 1, d - 8, 113, 42, d + 4);
  archRing(fFront, {
    center: 96,
    spring: 26,
    radius: 17,
    thickness: 4,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarDark,
    key: P.lacquerRed,
  });

  // Rear (North) Podium Face: Rear arched portal + flanking vault windows + piers
  for (const px of [26, 62, 76, 116, 130, 166]) {
    steppedPier(fRear, { center: px, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinLight, trim: P.stoneCap });
  }
  g.clearBox(80, grade + 1, c - 4, 111, 40, c + 8);
  archRing(fRear, {
    center: 96,
    spring: 25,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarDark,
    key: P.lacquerRed,
  });
  addVaultWindow(g, fRear, 'rear', c, 44, 20, 6, 18, P, glassSpecs);
  addVaultWindow(g, fRear, 'rear', c, 148, 20, 6, 18, P, glassSpecs);

  // Left (West) & Right (East) Podium Faces: 3-bay arched vault windows & stepped piers
  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    for (const pz of [24, 48, 76, 100]) {
      steppedPier(stamp, { center: pz, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinLight, trim: P.stoneCap });
    }
    addVaultWindow(g, stamp, face, plane, 36, 20, 5, 18, P, glassSpecs);
    addVaultWindow(g, stamp, face, plane, 62, 20, 6, 20, P, glassSpecs);
    addVaultWindow(g, stamp, face, plane, 88, 20, 5, 18, P, glassSpecs);
  }

  // =========================================================================
  // 4. TIER 2: STONE BALUSTRADE & OPEN-COLONNADE TIMBER BELFRY PAVILION (y = 57..104)
  // =========================================================================
  // Perimeter carved stone balustrade around the terrace edge (y = 57..68)
  const balZ0 = c + 1;
  const balZ1 = d - 1;
  const balX0 = a + 1;
  const balX1 = b - 1;
  // North, West, East continuous railings
  clampBox(g, balX0, TERRACE_Y + 1, balZ0, balX1, TERRACE_Y + 3, balZ0 + 1, P.quoinLight);
  clampBox(g, balX0, TERRACE_Y + 11, balZ0, balX1, TERRACE_Y + 12, balZ0 + 1, P.stoneCap);
  for (let x = balX0 + 2; x <= balX1 - 2; x += 6) {
    clampBox(g, x, TERRACE_Y + 4, balZ0, x + 1, TERRACE_Y + 10, balZ0 + 1, P.quoinLight);
  }
  for (const rx of [balX0, balX1 - 1]) {
    clampBox(g, rx, TERRACE_Y + 1, balZ0, rx + 1, TERRACE_Y + 3, balZ1, P.quoinLight);
    clampBox(g, rx, TERRACE_Y + 11, balZ0, rx + 1, TERRACE_Y + 12, balZ1, P.stoneCap);
    for (let z = balZ0 + 2; z <= balZ1 - 2; z += 6) {
      clampBox(g, rx, TERRACE_Y + 4, z, rx + 1, TERRACE_Y + 10, z + 1, P.quoinLight);
    }
  }
  // South railing with wide landings left open for the West (x=28..64) and East (x=128..164) stairs
  for (const [rx0, rx1] of [[balX0, 27], [65, 127], [165, balX1]]) {
    clampBox(g, rx0, TERRACE_Y + 1, balZ1 - 1, rx1, TERRACE_Y + 3, balZ1, P.quoinLight);
    clampBox(g, rx0, TERRACE_Y + 11, balZ1 - 1, rx1, TERRACE_Y + 12, balZ1, P.stoneCap);
    for (let x = rx0 + 2; x <= rx1 - 2; x += 6) {
      clampBox(g, x, TERRACE_Y + 4, balZ1 - 1, x + 1, TERRACE_Y + 10, balZ1, P.quoinLight);
    }
  }
  // Balustrade corner & stair-landing stone posts with bronze lotus caps
  for (const [px, pz] of [
    [balX0 + 1, balZ0 + 1], [balX1 - 1, balZ0 + 1],
    [balX0 + 1, balZ1 - 1], [balX1 - 1, balZ1 - 1],
    [28, balZ1 - 1], [64, balZ1 - 1], [128, balZ1 - 1], [164, balZ1 - 1],
  ]) {
    clampBox(g, px - 2, TERRACE_Y + 1, pz - 2, px + 2, TERRACE_Y + 14, pz + 2, P.stoneCap);
    clampBox(g, px - 1, TERRACE_Y + 15, pz - 1, px + 1, TERRACE_Y + 16, pz + 1, P.bronze, 'forged_metal');
  }

  // Open-colonnade crimson-lacquered pavilion columns (x = 28..164, z = 24..100, y = 57..104)
  const pavX0 = 28;
  const pavX1 = 164;
  const pavZ0 = 24;
  const pavZ1 = 100;
  const colXs = [28, 62, 96, 130, 164];
  const colZs = [24, 62, 100];
  for (const cx of colXs) {
    for (const cz of colZs) {
      // Skip the two interior center-bay columns so the Morning Bell (West) and Dusk Drum (East) stay open!
      if (cz === 62 && (cx === 62 || cx === 130)) continue;
      // Carved stone drum column plinth (`柱础`)
      clampBox(g, cx - 3, TERRACE_Y + 1, cz - 3, cx + 3, TERRACE_Y + 5, cz + 3, P.stoneCap);
      // Crimson-lacquered timber column shaft
      clampBox(g, cx - 2, TERRACE_Y + 6, cz - 2, cx + 2, plate, cz + 2, P.lacquerRed);
      // Bronze base collar & dark-oak capital band
      clampBox(g, cx - 2, TERRACE_Y + 6, cz - 2, cx + 2, TERRACE_Y + 7, cz + 2, P.bronze, 'forged_metal');
      clampBox(g, cx - 3, plate - 6, cz - 3, cx + 3, plate - 3, cz + 3, P.timberDarkFlat);
    }
  }
  // Upper colonnade tie-beams & ornate carved timber lattice transom frieze (y = 88..104)
  clampBox(g, pavX0 - 2, 95, pavZ0 - 2, pavX1 + 2, plate, pavZ0 + 2, P.timberDarkFlat);
  clampBox(g, pavX0 - 2, 95, pavZ1 - 2, pavX1 + 2, plate, pavZ1 + 2, P.timberDarkFlat);
  clampBox(g, pavX0 - 2, 95, pavZ0 - 2, pavX0 + 2, plate, pavZ1 + 2, P.timberDarkFlat);
  clampBox(g, pavX1 - 2, 95, pavZ0 - 2, pavX1 + 2, plate, pavZ1 + 2, P.timberDarkFlat);
  // Transverse heavy oak roof tie-beams spanning North-South across the pavilion
  for (const cx of colXs) {
    clampBox(g, cx - 2, 94, pavZ0, cx + 2, 99, pavZ1, P.timberDarkFlat);
  }
  // Ornamental openwork lattice frieze (y = 87..94) around all 4 colonnade faces
  for (const fz of [pavZ0, pavZ1]) {
    clampBox(g, pavX0, 87, fz - 1, pavX1, 88, fz + 1, P.lacquerDark);
    for (let x = pavX0 + 4; x <= pavX1 - 4; x += 5) {
      clampBox(g, x, 89, fz - 1, x + 1, 94, fz + 1, P.timberOakFlat);
    }
  }
  for (const fx of [pavX0, pavX1]) {
    clampBox(g, fx - 1, 87, pavZ0, fx + 1, 88, pavZ1, P.lacquerDark);
    for (let z = pavZ0 + 4; z <= pavZ1 - 4; z += 5) {
      clampBox(g, fx - 1, 89, z, fx + 1, 94, z + 1, P.timberOakFlat);
    }
  }
  // Inscribed imperial timekeeper plaque centered over South colonnade bay
  clampBox(g, 82, 86, pavZ1 + 1, 110, 96, pavZ1 + 3, P.lacquerDark);
  clampBox(g, 84, 88, pavZ1 + 3, 108, 94, pavZ1 + 4, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 5. WEST BAY: SUSPENDED CAST-BRONZE MORNING BELL (`晨钟`) & STRIKING RAM
  // =========================================================================
  const bellX = 62;
  const bellZ = 62;
  // Heavy longitudinal timber bell-yoke beam spanning between x = 28 and x = 96 at y = 92..96
  clampBox(g, 28, 92, bellZ - 3, 96, 96, bellZ + 3, P.timberDarkFlat);
  clampBox(g, bellX - 4, 90, bellZ - 4, bellX + 4, 97, bellZ + 4, P.iron, 'forged_metal');
  // Cast-bronze bell crown loop (`钟钮`)
  clampBox(g, bellX - 3, 87, bellZ - 3, bellX + 3, 91, bellZ + 3, P.bronzeBright, 'forged_metal');
  // Sculpted flared cast-bronze morning bell body (y = 66..87, radius flaring from 6 to 11 voxels)
  for (let y = 66; y <= 87; y += 1) {
    const t = (87 - y) / 21; // 0 at crown -> 1 at lip
    const r = Math.round(6 + 5.5 * Math.pow(t, 1.35));
    const isBand = y === 67 || y === 68 || y === 75 || y === 83;
    const col = isBand ? P.bronzeBright : y % 5 === 0 ? P.bronzePatina : P.bronze;
    g.ellipsoid(bellX, y, bellZ, r, 0.6, r, col, 'forged_metal');
  }
  // Hollow bell interior + forged iron clapper suspended inside
  g.ellipsoid(bellX, 71, bellZ, 7, 7, 7, 0);
  clampBox(g, bellX - 1, 65, bellZ - 1, bellX + 1, 74, bellZ + 1, P.iron, 'forged_metal');
  // Suspended horizontal lacquered-oak striking ram log (`撞木`) hanging on South side of bell
  clampBox(g, bellX - 2, 71, bellZ + 14, bellX + 2, 75, bellZ + 28, P.timberOakFlat);
  clampBox(g, bellX - 2, 71, bellZ + 13, bellX + 2, 75, bellZ + 14, P.bronzeBright, 'forged_metal');
  clampBox(g, bellX, 76, bellZ + 17, bellX, 94, bellZ + 17, P.iron, 'forged_metal');
  clampBox(g, bellX, 76, bellZ + 25, bellX, 94, bellZ + 25, P.iron, 'forged_metal');

  // =========================================================================
  // 6. EAST BAY: LACQUERED CEREMONIAL DUSK-DRUM (`暮鼓`) ON CARVED CRADLE
  // =========================================================================
  const drumX = 130;
  const drumZ = 62;
  // Carved dark-oak four-post ceremonial drum cradle (y = 57..69)
  clampBox(g, drumX - 14, TERRACE_Y + 1, drumZ - 12, drumX + 14, TERRACE_Y + 3, drumZ + 12, P.timberDarkFlat);
  for (const dx of [-12, 12]) {
    for (const dz of [-10, 10]) {
      clampBox(g, drumX + dx - 2, TERRACE_Y + 4, drumZ + dz - 2, drumX + dx + 2, 69, drumZ + dz + 2, P.timberOakFlat);
    }
  }
  clampBox(g, drumX - 13, 66, drumZ - 11, drumX + 13, 69, drumZ + 11, P.lacquerDark);
  // Barrel-bodied crimson-lacquered ceremonial dusk-drum (axis along Z, y = 68..90)
  for (let dz = -13; dz <= 13; dz += 1) {
    const bulge = Math.cos((dz / 13) * (Math.PI * 0.42));
    const r = Math.round(9 + 3.5 * bulge);
    const isRim = Math.abs(dz) === 11 || Math.abs(dz) === 12;
    const col = isRim ? P.bronzeBright : Math.abs(dz) === 13 ? P.drumHeadCream : P.lacquerBright;
    const mat = isRim ? 'forged_metal' : 1;
    g.ellipsoid(drumX, 79, drumZ + dz, r, r, 0.7, col, mat);
  }
  // Stretched pale-parchment drumheads with painted crimson center bullseye on North & South faces
  for (const faceZ of [drumZ - 13, drumZ + 13]) {
    g.ellipsoid(drumX, 79, faceZ, 9, 9, 0.6, P.drumHeadCream);
    g.ellipsoid(drumX, 79, faceZ, 3, 3, 0.6, P.lacquerRed);
  }
  // Drumstick trestle rack on East side of cradle
  clampBox(g, drumX + 17, TERRACE_Y + 1, drumZ - 4, drumX + 20, TERRACE_Y + 12, drumZ + 4, P.timberDarkFlat);
  clampBox(g, drumX + 18, TERRACE_Y + 13, drumZ - 6, drumX + 19, TERRACE_Y + 14, drumZ + 6, P.lacquerRed);

  // Hanging civic lanterns at all four colonnade corners & center bays
  for (const [lx, lz] of [
    [pavX0 - 4, pavZ1 + 4], [pavX1 + 4, pavZ1 + 4],
    [pavX0 - 4, pavZ0 - 4], [pavX1 + 4, pavZ0 - 4],
    [80, pavZ1 + 4], [112, pavZ1 + 4],
  ]) {
    addCivicLantern(g, lx, 98, lz, P);
  }

  // =========================================================================
  // 7. DOUBLE-TIERED UPTURNED CLAY-TILE ROOF WITH CARVED BRACKETS (y = 96..153)
  // =========================================================================
  // Lower eave dougong-style carved timber brackets (y = 96..103)
  for (let bx = pavX0 + 6; bx <= pavX1 - 6; bx += 16) {
    addEaveBracket(g, bx, 96, pavZ1, 0, 1, P);
    addEaveBracket(g, bx, 96, pavZ0, 0, -1, P);
  }
  for (let bz = pavZ0 + 6; bz <= pavZ1 - 6; bz += 16) {
    addEaveBracket(g, pavX0, 96, bz, -1, 0, P);
    addEaveBracket(g, pavX1, 96, bz, 1, 0, P);
  }

  const rcx = 96;
  const rcz = 62;

  // Lower Tier Upturned Clay-Tile Skirt Roof (x = 12..180, z = 8..116, y = 103..119)
  const lrHalfX = 84;
  const lrHalfZ = 54;
  for (let z = 8; z <= 116; z += 1) {
    for (let x = 12; x <= 180; x += 1) {
      const u = Math.abs(x - rcx) / lrHalfX;
      const v = Math.abs(z - rcz) / lrHalfZ;
      // Leave central clerestory core open above y = 117
      if (u < 0.56 && v < 0.46) continue;
      const t = Math.max(v, Math.max(0, (u - 0.35) / 0.65));
      const cornerKick = 7.0 * Math.pow(u * v, 2.2);
      const h = plate + Math.round(16 * Math.max(0, 1 - t) + cornerKick);
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }

  // Upper Clerestory Neck & Lit Lattice Gallery (x = 44..148, z = 34..90, y = 115..126)
  clampBox(g, 44, 114, 34, 148, 126, 90, P.lacquerDark);
  g.clearBox(49, 115, 39, 143, 125, 85);
  // Clerestory lit lattice slits & corner brackets
  for (let x = 52; x <= 140; x += 12) {
    clampBox(g, x, 118, 89, x + 6, 123, 89, P.windowGlow, 'emissive_glass');
    clampBox(g, x, 118, 35, x + 6, 123, 35, P.windowGlow, 'emissive_glass');
    clampBox(g, x + 3, 118, 90, x + 3, 123, 91, P.timberDarkFlat);
    clampBox(g, x + 3, 118, 33, x + 3, 123, 34, P.timberDarkFlat);
  }
  for (let z = 42; z <= 82; z += 12) {
    clampBox(g, 45, 118, z, 45, 123, z + 6, P.windowGlow, 'emissive_glass');
    clampBox(g, 147, 118, z, 147, 123, z + 6, P.windowGlow, 'emissive_glass');
  }
  // Upper eave brackets under crown roof
  for (let bx = 50; bx <= 142; bx += 18) {
    addEaveBracket(g, bx, 120, 90, 0, 1, P);
    addEaveBracket(g, bx, 120, 34, 0, -1, P);
  }

  // Upper Tier Crown Upturned Hip-and-Gable Clay-Tile Roof (x = 30..162, z = 20..104, y = 125..147)
  const urHalfX = 66;
  const urHalfZ = 42;
  for (let z = 20; z <= 104; z += 1) {
    for (let x = 30; x <= 162; x += 1) {
      const u = Math.abs(x - rcx) / urHalfX;
      const v = Math.abs(z - rcz) / urHalfZ;
      const t = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      const sag = 2.5 * (1 - t) * t;
      const cornerKick = 6.5 * Math.pow(u * v, 2.2);
      const h = 125 + Math.round(21 * Math.max(0, 1 - t) - sag + cornerKick);
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(125, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  // Ornate upper ridge beam, upturned chiwen end finials, & central civic timekeeper spire (y = 146..153)
  clampBox(g, 64, 145, rcz - 2, 128, 147, rcz + 2, P.roofRidge);
  clampBox(g, 66, 148, rcz - 1, 126, 149, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [64, 128]) {
    clampBox(g, fx - 2, 147, rcz - 2, fx + 2, 151, rcz + 2, P.bronzeBright, 'forged_metal');
  }
  // Central spire mast rising to y = 153
  clampBox(g, rcx - 1, 148, rcz - 1, rcx + 1, 150, rcz + 1, P.bronzeBright, 'forged_metal');
  clampBox(g, rcx, 150, rcz, rcx, 153, rcz, P.iron, 'forged_metal');

  // Re-assert clear ground vault portals
  g.clearBox(78, grade + 1, d - 8, 113, 42, d + 4);
  g.clearBox(80, grade + 1, c - 4, 111, 40, c + 8);

  // =========================================================================
  // 8. FLUTTERING TOWN TIMEKEEPER PENNANTS & CIVIC BANNERS (`clothParts`)
  // =========================================================================
  // Main civic timekeeper pennant flying from central spire
  clothSpecs.push({
    pos: [rcx + 9.0, 150.5, rcz],
    size: [0.70, 0.45],
    tint: P.bannerCrimson,
    pin: 'left',
    amplitude: 0.085,
  });
  // Flanking ridge end pennants (Dawn-Gold on West Bell side, Dusk-Crimson on East Drum side)
  clothSpecs.push(
    {
      pos: [71.5, 149.5, rcz],
      size: [0.70, 0.36],
      tint: P.bannerGold,
      pin: 'left',
      amplitude: 0.075,
    },
    {
      pos: [135.5, 149.5, rcz],
      size: [0.70, 0.36],
      tint: P.bannerCrimson,
      pin: 'left',
      amplitude: 0.075,
    }
  );
  // Four vertical timekeeper banners hanging along the South & North colonnade eaves
  for (const [bx, bz, tint] of [
    [45, pavZ1 + 5.0, P.bannerGold],
    [147, pavZ1 + 5.0, P.bannerCrimson],
    [45, pavZ0 - 5.0, P.bannerGold],
    [147, pavZ0 - 5.0, P.bannerCrimson],
  ]) {
    clothSpecs.push({
      pos: [bx, 84, bz],
      size: [0.46, 1.48],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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

  const handle = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bell_drum_vault_entry',
    role: 'enter_timekeeper_vault',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
  }),
  Object.freeze({
    id: 'sock_bell_drum_upper_station',
    role: 'strike_bell_and_drum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.5, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.5, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.5, z: 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([11.5, 9.0]),
  heightM: 9.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bell_drum_vault_door',
      kind: 'door',
      socket: 'sock_bell_drum_vault_entry',
      at: Object.freeze([0, 0.5, 2.375]),
    }),
    Object.freeze({
      id: 'bell_drum_control',
      kind: 'control',
      socket: 'sock_bell_drum_upper_station',
      at: Object.freeze([0, 4.5, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,9.625,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.5,2.375],"yaw":0,"sizeM":[1.8,2.4,0.5],"options":["vault_arch"]},{"id":"vault_to_terrace_stairs","kind":"stair","at":[-2.5,0.5,0],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["terrace_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_timekeeper_vault","floorId":0,"kind":"vault","x":0,"z":0,"hx":4.25,"hz":2.375,"floorY":0.5,"ceiling":2.75},{"roomId":"upper_bell_drum_terrace","floorId":1,"kind":"terrace","x":0,"z":0,"hx":4.5,"hz":2.625,"floorY":3.5,"ceiling":2.875}],"connectors":[{"id":"vault_to_terrace_stairs","kind":"stair","from":"ground_timekeeper_vault","to":"upper_bell_drum_terrace"}],"targets":[{"id":"vault_target","kind":"room","at":[0,0.5,0]},{"id":"terrace_target","kind":"room","at":[0,3.5,0]}],"parts":[{"id":"entry_door","roomId":"ground_timekeeper_vault"},{"id":"finish_trim","roomId":"ground_timekeeper_vault"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_timekeeper_vault","floorId":0,"kind":"vault","x":0,"z":0,"hx":4.125,"hz":2.375,"floorY":0.5,"ceiling":2.75},{"roomId":"upper_bell_drum_terrace","floorId":1,"kind":"terrace","x":0,"z":0,"hx":4.5,"hz":2.625,"floorY":3.5,"ceiling":2.875}],"connectors":[{"id":"vault_to_terrace_stairs","kind":"stair","from":"ground_timekeeper_vault","to":"upper_bell_drum_terrace"}],"targets":[{"id":"vault_target","kind":"room","at":[0.25,0.5,0]},{"id":"terrace_target","kind":"room","at":[0,3.5,0]}],"parts":[{"id":"entry_door","roomId":"ground_timekeeper_vault"},{"id":"finish_trim","roomId":"ground_timekeeper_vault"}]},{"id":"vault_arch","kind":"door","frame":"stone_arch","sizeM":[1.8,2.4,0.5]},{"id":"terrace_stair","kind":"stair","widthM":1,"points":[[0,0,1.3],[0,3,-1.3]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
