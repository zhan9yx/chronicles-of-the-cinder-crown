/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_corner_horology.js
 * Standalone Skill 15 Mastercraft building module for LA08 (pack_c9_world_event_and_estate_blueprints):
 * c9_blp_corner_horology_branch (街角钟表分铺 / Corner Horology Branch).
 *
 * Architectural specification:
 * - Footprint ~12.5m x 9.0m, height ~12.4m at 1/16m (0.0625m) micro-voxel resolution.
 * - Solid grounded ashlar plinth (y = 0..8) with water-table molding and moss base accents.
 * - Two-story corner merchant clockmaker's shop anchored by a tall chamfered corner clocktower
 *   inlaid with giant square-framed bronze-hand clock dials on all four faces, crowned by a
 *   verdigris copper cupola and lathe-turned copper spire finial.
 * - Dual-street recessed brass-mullioned display bay windows (glassPanes) showcasing miniature
 *   clockwork gears, pendulums, and mantel chronometers beneath striped shop awnings (clothParts).
 * - Gilded brass doorway transom over a clear main corner portal (>= 2.2m x 3.0m) with a
 *   sculpted articulated forged-iron and brass street-lamp bracket.
 * - Mansard blue-slate roof with copper-roofed dormer windows and ornamental ridge cresting.
 * - True walkable two-story interior plus tower clockwork loft: ground double-frontage showroom
 *   with mahogany-and-brass sales counter and grandfather clock, carved oak staircase, second-floor
 *   watchmaker's assembly workshop, and corner clockwork gear chamber driving the tower dials.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_corner_horology_branch';

const VOXEL_SIZE = 1 / 16; // 0.0625m exact ceiling for building category
const DIM_X = 208;
const DIM_Y = 206;
const DIM_Z = 152;

export const facadePlan = Object.freeze({
  a: 10,
  b: 198,
  c: 12,
  d: 140,
  grade: 8,
  plate: 120,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m
const FLOOR2_Y = 64; // 4.00m
const TOWER_LOFT_Y = 120; // 7.50m
const WALL_T = 6;

// Corner clocktower bounds (front-left / southwest street corner)
const TOWER_X0 = facadePlan.a; // 10
const TOWER_X1 = 68;
const TOWER_Z0 = 84;
const TOWER_Z1 = facadePlan.d; // 140
const TOWER_CHAMFER = 10;

// Clear main corner portal bounds (front facade beneath tower)
const PORTAL_X0 = 26;
const PORTAL_X1 = 63; // 38 voxels = 2.375m >= 2.2m
const PORTAL_Y0 = FLOOR1_Y + 1; // 9
const PORTAL_Y1 = 58; // 50 voxels = 3.125m >= 3.0m

// Rear courtyard delivery door bounds
const REAR_DOOR_X0 = 102;
const REAR_DOOR_X1 = 125; // 24 voxels = 1.50m
const REAR_DOOR_Y0 = FLOOR1_Y + 1;
const REAR_DOOR_Y1 = 48; // 40 voxels = 2.50m

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 3 - FLOOR1_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - 3 - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_horology_showroom',
      name: '一层双面钟表陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 17, x1: 191, y0: 9, y1: 60, z0: 19, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_watchmaker_workshop',
      name: '二层制表装配工坊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 70, x1: 191, y0: 65, y1: 116, z0: 19, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_corner_gear_chamber',
      name: '二层转角齿轮机芯室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 17, x1: 66, y0: 65, y1: 116, z0: 86, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_clockwork_loft',
      name: '塔楼钟面传动阁楼',
      floor: 3,
      floorYMeters: r3(TOWER_LOFT_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 17, x1: 62, y0: 121, y1: 168, z0: 88, z1: 133 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_northeast_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 146, x1: 189, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 20, z1: 64 }),
      direction: 'west_then_south',
    }),
    Object.freeze({
      id: 'stair_tower_f2_to_loft',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 52, x1: 64, y0: FLOOR2_Y, y1: TOWER_LOFT_Y, z0: 88, z1: 102 }),
      direction: 'tower_ladder_shaft',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_corner_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3((PORTAL_X1 - PORTAL_X0 + 1) * VOXEL_SIZE), // 2.375m >= 2.2m
      clearHeightMeters: r3((PORTAL_Y1 - PORTAL_Y0 + 1) * VOXEL_SIZE), // 3.125m >= 3.0m
      boundsVoxels: Object.freeze({
        x0: PORTAL_X0,
        x1: PORTAL_X1,
        y0: PORTAL_Y0,
        y1: PORTAL_Y1,
        z0: facadePlan.d - WALL_T - 1,
        z1: facadePlan.d + 9,
      }),
    }),
    Object.freeze({
      id: 'rear_courtyard_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3((REAR_DOOR_X1 - REAR_DOOR_X0 + 1) * VOXEL_SIZE), // 1.50m
      clearHeightMeters: r3((REAR_DOOR_Y1 - REAR_DOOR_Y0 + 1) * VOXEL_SIZE), // 2.50m
      boundsVoxels: Object.freeze({
        x0: REAR_DOOR_X0,
        x1: REAR_DOOR_X1,
        y0: REAR_DOOR_Y0,
        y1: REAR_DOOR_Y1,
        z0: facadePlan.c - 4,
        z1: facadePlan.c + WALL_T + 1,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '街角钟表分铺',
  nameEn: 'Corner Horology Branch',
  lore:
    '转角切面塔楼嵌方框铜针大挂钟，底层双面橱窗展示齿轮摆锤与发条座钟，黄铜门楣配折臂路灯。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'street_general_shop',
  weeklyRentGp: 98,
  polityId: 'commonwealth_copperanvil',
  blueprintGroup: 'commercial_branch_shop',
  paletteKey: 'vineyard_slate',
  rarityTier: 4,
  familyId: 'fam_c9_branch_shop',
  variantId: 'corner_horology_branch',
  stories: 2,
  roofStyle: 'mansard_slate_with_clocktower',
  massingTopology: 'corner_clocktower_shop',
  signatureFeature: 'chamfered_corner_clocktower',
  footprintW: 12.5,
  footprintD: 9.0,
  heightM: 12.4,
  doorClearWidthM: 2.375,
  doorClearHeightM: 3.125,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['branch_shop', 'horology', 'clockwork', 'corner_turret']),
});

function buildPalette() {
  const base = {
    plinthDark: 0x3b4048,
    plinthMid: 0x4f5661,
    plinthLight: 0x626a76,
    mossBase: 0x4b634b,
    ashlarMain: 0xcbc3b4,
    ashlarWarm: 0xd6cebe,
    ashlarCool: 0xbcb5a8,
    wallShadow: 0x8a8275,
    quoin: 0x7e8592,
    quoinLight: 0x9aa2b0,
    plasterUpper: 0xdcd4c2,
    plasterShade: 0xc7bfb0,
    slateBand: 0x4a586b,
    slateMain: 0x384554,
    slateAlt: 0x48586b,
    slateDark: 0x26303c,
    timberDark: 0x3d2a1e,
    timberMid: 0x5c3e2a,
    timberLight: 0x825a3c,
    mahogany: 0x59261d,
    floorStoneA: 0xaba292,
    floorStoneB: 0x7e7668,
    brassBright: 0xddb04a,
    brassAntique: 0xb58a38,
    brassDark: 0x7d5d24,
    copperVerdigris: 0x4c8276,
    copperBright: 0xb86e46,
    iron: 0x2a2f38,
    ironLight: 0x464e5c,
    dialIvory: 0xf2ead6,
    dialShade: 0xdcd2ba,
    dialTick: 0x222730,
    lanternGlow: 0xffd56e,
    warmGlass: 0xf2c262,
    glassTint: 0x8ac2d4,
    awningBurgundy: 0x7f2630,
    awningCream: 0xe6dcc8,
    awningSlate: 0x33475c,
    velvetGreen: 0x285642,
    parchment: 0xefe5c8,
    toolSteel: 0x8d97a6,
  };

  // Quantized course-based painters for crisp masonry and lean greedy-mesh vertex counts
  const ashlarShades = [base.ashlarMain, base.ashlarWarm, base.ashlarCool, base.plasterShade];
  const wallAshlar = (x, y, z) => {
    const course = Math.floor(y / 8);
    if (y % 8 === 0) return base.wallShadow;
    const block = Math.floor((x + z + (course % 2) * 8) / 18);
    return ashlarShades[((block * 3 + course * 5) % 4 + 4) % 4];
  };

  const upperShades = [base.plasterUpper, base.ashlarWarm, base.plasterShade];
  const upperWall = (x, y, z) => {
    const course = Math.floor(y / 10);
    if (y % 10 === 0) return base.wallShadow;
    const blk = Math.floor((x + z + (course % 2) * 7) / 20);
    return upperShades[((blk + course * 2) % 3 + 3) % 3];
  };

  const plinthShades = [base.plinthMid, base.plinthDark, base.plinthLight];
  const plinthStone = (x, y, z) => {
    if (y <= 2 && ((x + z) % 13 === 0 || (x * 3 + z) % 19 === 0)) return base.mossBase;
    const course = Math.floor(y / 4);
    const blk = Math.floor((x + z + (course % 2) * 6) / 14);
    return plinthShades[((blk + course) % 3 + 3) % 3];
  };

  const slateShades = [base.slateMain, base.slateAlt, base.slateDark];
  const roofSlate = (x, y, z) => {
    const row = Math.floor(y / 4);
    const col = Math.floor((x + z + (row % 2) * 5) / 10);
    return slateShades[((col + row * 2) % 3 + 3) % 3];
  };

  const floorChecker = (x, y, z) => {
    const tx = Math.floor(x / 8);
    const tz = Math.floor(z / 8);
    if (x % 8 === 0 || z % 8 === 0) return base.plinthDark;
    return (tx + tz) % 2 === 0 ? base.floorStoneA : base.floorStoneB;
  };

  const oakPlank = (x, y, z) => {
    const lane = Math.floor(x / 6);
    if (x % 6 === 0) return base.timberDark;
    return lane % 2 === 0 ? base.timberMid : base.timberLight;
  };

  // Surface-craft painters for specialized metallic and verdigris trim elements
  const brassSurface = paint('metal', base.brassAntique);
  const copperPatina = paint('metal', base.copperVerdigris);

  return {
    ...base,
    wallAshlar,
    upperWall,
    plinthStone,
    roofSlate,
    floorChecker,
    oakPlank,
    brassSurface,
    copperPatina,
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

/**
 * Carves a recessed brass-mullioned display bay window with velvet interior showcase,
 * miniature brass clockwork props, molded sill, pent hood, and glassPane descriptor.
 */
function buildDisplayBayWindow(g, stamp, face, plane, uCenter, yBottom, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const yTop = yBottom + height;

  // Carve full recessed showcase bay through exterior wall
  const p0 = toWorld(uCenter - halfW, yBottom, -WALL_T - 2);
  const p1 = toWorld(uCenter + halfW, yTop, 5);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2])
  );

  // Rusticated stone stallriser apron below bay window with recessed panel
  stamp(uCenter - halfW - 3, FLOOR1_Y + 1, 1, uCenter + halfW + 3, yBottom - 1, 3, P.quoin);
  stamp(uCenter - halfW + 2, FLOOR1_Y + 4, 2, uCenter + halfW - 2, yBottom - 4, 3, P.plinthMid);
  // Molded stone sill & corbel brackets
  stamp(uCenter - halfW - 4, yBottom - 2, -2, uCenter + halfW + 4, yBottom, 5, P.quoinLight);
  for (let cu = uCenter - halfW; cu <= uCenter + halfW; cu += 10) {
    stamp(cu - 1, yBottom - 5, 2, cu + 1, yBottom - 3, 4, P.quoin);
  }

  // Interior mahogany & velvet display shelf inside the bay window
  stamp(uCenter - halfW, yBottom + 1, -WALL_T - 1, uCenter + halfW, yBottom + 2, 2, P.mahogany);
  stamp(uCenter - halfW + 1, yBottom + 3, -WALL_T, uCenter + halfW - 1, yBottom + 3, 1, P.velvetGreen);

  // Miniature horology showcase props visible through the brass-mullioned display glass
  // 1) Central mantel chronometer clock with tiny ivory dial
  stamp(uCenter - 4, yBottom + 4, -4, uCenter + 4, yBottom + 15, -1, P.timberDark);
  stamp(uCenter - 3, yBottom + 16, -4, uCenter + 3, yBottom + 17, -1, P.brassAntique, 'forged_metal');
  stamp(uCenter - 2, yBottom + 9, -1, uCenter + 2, yBottom + 13, 0, P.dialIvory);
  stamp(uCenter, yBottom + 11, 0, uCenter, yBottom + 13, 0, P.dialTick);
  // 2) Left brass display gearwheel solidly mounted on pedestal stand
  const lu = uCenter - Math.floor(halfW * 0.55);
  stamp(lu - 2, yBottom + 4, -3, lu + 2, yBottom + 7, -1, P.brassDark, 'forged_metal');
  stamp(lu - 3, yBottom + 7, -2, lu + 3, yBottom + 13, -1, P.brassBright, 'forged_metal');
  stamp(lu - 1, yBottom + 9, -2, lu + 1, yBottom + 11, -1, P.timberDark);
  // 3) Right miniature glass-domed pendulum clock
  const ru = uCenter + Math.floor(halfW * 0.55);
  stamp(ru - 2, yBottom + 4, -3, ru + 2, yBottom + 6, -1, P.brassAntique, 'forged_metal');
  stamp(ru, yBottom + 7, -2, ru, yBottom + 14, -2, P.brassBright, 'forged_metal');
  stamp(ru - 1, yBottom + 7, -2, ru + 1, yBottom + 9, -1, P.lanternGlow, 'emissive_glass');

  // Projecting brass-framed bay side cheeks and mullion grid (depth = +3..+4)
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBottom, -1, uCenter + s * (halfW + 3), yTop + 2, 4, P.timberDark);
    stamp(uCenter + s * (halfW + 2), yBottom + 1, 3, uCenter + s * (halfW + 2), yTop + 1, 5, P.brassAntique, 'forged_metal');
  }
  // Vertical brass mullions dividing the bay into 4 display panes
  const stepU = Math.max(8, Math.floor((halfW * 2) / 4));
  for (let du = -halfW + stepU; du <= halfW - stepU + 2; du += stepU) {
    stamp(uCenter + du, yBottom + 1, 3, uCenter + du, yTop, 4, P.brassBright, 'forged_metal');
  }
  // Horizontal brass transom bar + bottom brass rail
  const transomY = yTop - 8;
  stamp(uCenter - halfW, transomY, 2, uCenter + halfW, transomY + 1, 4, P.brassBright, 'forged_metal');
  stamp(uCenter - halfW, yBottom + 1, 3, uCenter + halfW, yBottom + 2, 4, P.brassAntique, 'forged_metal');
  // Warm interior showroom glow strip anchored directly to the brass transom and hood
  stamp(uCenter - halfW + 1, transomY + 2, 2, uCenter + halfW - 1, yTop, 2, P.warmGlass, 'emissive_glass');

  // Molded slate & brass bay hood cornice
  stamp(uCenter - halfW - 4, yTop + 1, 0, uCenter + halfW + 4, yTop + 3, 5, P.slateMain);
  stamp(uCenter - halfW - 3, yTop + 4, 0, uCenter + halfW + 3, yTop + 5, 4, P.brassAntique, 'forged_metal');

  // Register translucent glassPane right behind the outer brass mullions
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (yBottom + yTop) * 0.5 + 0.5,
    d: 2.5,
    size: [r3((halfW * 2) * VOXEL_SIZE), r3(height * VOXEL_SIZE)],
    tint: P.glassTint,
  });
}

/**
 * Carves an arched second-story horology gallery / workshop window with archRing,
 * molded sill, brass mullions, optional shutters, and glassPane descriptor.
 */
function buildArchedWindow(g, stamp, face, plane, uCenter, yBottom, halfW, rectH, P, glassSpecs, shutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const spring = yBottom + rectH;
  const archR = halfW;

  for (let du = -halfW; du <= halfW; du += 1) {
    const topH = Math.floor(Math.sqrt(Math.max(0, archR * archR - du * du)));
    const a = toWorld(uCenter + du, yBottom, -WALL_T - 1);
    const b = toWorld(uCenter + du, spring + topH, 3);
    g.clearBox(
      Math.min(a[0], b[0]),
      Math.min(a[1], b[1]),
      Math.min(a[2], b[2]),
      Math.max(a[0], b[0]),
      Math.max(a[1], b[1]),
      Math.max(a[2], b[2])
    );
  }

  // Molded stone sill & corbel lugs
  stamp(uCenter - halfW - 3, yBottom - 3, 0, uCenter + halfW + 3, yBottom - 1, 4, P.quoinLight);
  stamp(uCenter - halfW - 2, yBottom - 5, 1, uCenter - halfW, yBottom - 4, 3, P.quoin);
  stamp(uCenter + halfW, yBottom - 5, 1, uCenter + halfW + 2, yBottom - 4, 3, P.quoin);

  // Molded stone jambs
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBottom, -1, uCenter + s * (halfW + 2), spring, 2, P.quoin);
  }

  // Arch ring with gilded brass keystone
  archRing(stamp, {
    center: uCenter,
    spring,
    radius: archR,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.wallShadow,
    key: P.brassBright,
  });

  // Recessed brass mullions + warm interior glow in arch fanlight
  for (let du = -halfW + 4; du <= halfW - 4; du += 4) {
    const topH = Math.floor(Math.sqrt(Math.max(0, archR * archR - du * du)));
    stamp(uCenter + du, yBottom, 0, uCenter + du, spring + Math.max(0, topH - 1), 1, P.brassAntique, 'forged_metal');
  }
  stamp(uCenter - halfW, yBottom + Math.floor(rectH * 0.5), 0, uCenter + halfW, yBottom + Math.floor(rectH * 0.5), 1, P.brassAntique, 'forged_metal');
  stamp(uCenter - halfW, spring, 0, uCenter + halfW, spring, 1, P.brassBright, 'forged_metal');

  // Subtle warm fanlight backing seated at d = -1 directly against the mullions and arch ring
  for (let du = -halfW + 2; du <= halfW - 2; du += 1) {
    const topH = Math.floor(Math.sqrt(Math.max(0, (archR - 1) * (archR - 1) - du * du)));
    if (topH > 2) {
      stamp(uCenter + du, spring + 1, -1, uCenter + du, spring + topH - 1, -1, P.warmGlass, 'emissive_glass');
    }
  }

  if (shutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 7 : uCenter + halfW + 3;
      const su1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 7;
      stamp(su0, yBottom, 1, su1, spring, 2, P.slateMain);
      for (let ly = yBottom + 3; ly <= spring - 2; ly += 4) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 2, P.slateAlt);
      }
      stamp(su0, yBottom + 4, 2, su1, yBottom + 5, 3, P.brassDark, 'forged_metal');
      stamp(su0, spring - 5, 2, su1, spring - 4, 3, P.brassDark, 'forged_metal');
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: yBottom + (rectH + archR * 0.65) * 0.5,
    d: -0.5,
    size: [r3((halfW * 2) * VOXEL_SIZE), r3((rectH + archR * 0.65) * VOXEL_SIZE)],
    tint: P.glassTint,
  });
}

/**
 * Stamps a giant square-framed bronze-hand clock dial onto a tower face,
 * complete with corner rosette bosses, 12 hour markers, sculpted bronze hands,
 * central gear hub, and protective crystal glassPane.
 */
function stampTowerClockDial(g, face, plane, uCenter, vCenter, halfSize, P, glassSpecs) {
  const stamp = wallFrame(g, face, plane);
  const frameOuter = halfSize + 4;

  // Deep square bronze outer frame (+4 voxels relief) with stepped molding
  stamp(uCenter - frameOuter, vCenter - frameOuter, -1, uCenter + frameOuter, vCenter + frameOuter, 3, P.brassDark, 'forged_metal');
  stamp(uCenter - frameOuter + 1, vCenter - frameOuter + 1, 2, uCenter + frameOuter - 1, vCenter + frameOuter - 1, 4, P.brassSurface, 'forged_metal');

  // Corner rosette bosses
  for (const su of [-1, 1]) {
    for (const sv of [-1, 1]) {
      stamp(
        uCenter + su * (frameOuter - 1) - 1,
        vCenter + sv * (frameOuter - 1) - 1,
        3,
        uCenter + su * (frameOuter - 1) + 1,
        vCenter + sv * (frameOuter - 1) + 1,
        5,
        P.brassBright,
        'forged_metal'
      );
    }
  }

  // Recessed ivory enamel dial face (at d = 0..1) inside the square bronze frame
  stamp(uCenter - halfSize, vCenter - halfSize, -1, uCenter + halfSize, vCenter + halfSize, 0, P.dialIvory);
  // Dark circular chapter ring inscribed in the square dial
  const dialR = halfSize - 1;
  for (let dv = -dialR; dv <= dialR; dv += 1) {
    for (let du = -dialR; du <= dialR; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist >= dialR - 1.2 && dist <= dialR + 0.4) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 1, P.dialTick);
      } else if (dist >= dialR - 3.6 && dist <= dialR - 2.6) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 1, P.brassAntique, 'forged_metal');
      }
    }
  }

  // 12 radial hour tick marks around the dial
  for (let h = 0; h < 12; h += 1) {
    const ang = (h * Math.PI) / 6;
    const cardinal = h % 3 === 0;
    const r0 = cardinal ? dialR - 4 : dialR - 3;
    const r1 = dialR - 1;
    for (let r = r0; r <= r1; r += 1) {
      const du = Math.round(Math.sin(ang) * r);
      const dv = Math.round(Math.cos(ang) * r);
      stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 2, cardinal ? P.brassBright : P.dialTick, cardinal ? 'forged_metal' : undefined);
    }
  }

  // Sculpted bronze clock hands: hour hand toward 10 o'clock, minute hand toward 2 o'clock
  const drawHand = (angleRad, length, thickness) => {
    for (let t = 1; t <= length; t += 1) {
      const du = Math.round(Math.sin(angleRad) * t);
      const dv = Math.round(Math.cos(angleRad) * t);
      stamp(
        uCenter + du,
        vCenter + dv,
        1,
        uCenter + du + (thickness > 1 ? 1 : 0),
        vCenter + dv,
        3,
        P.brassBright,
        'forged_metal'
      );
    }
  };
  drawHand((-60 * Math.PI) / 180, Math.floor(dialR * 0.58), 2);
  drawHand((55 * Math.PI) / 180, Math.floor(dialR * 0.84), 1);

  // Central domed brass arbor hub
  stamp(uCenter - 2, vCenter - 2, 1, uCenter + 2, vCenter + 2, 4, P.brassBright, 'forged_metal');

  // Subtle backlit glow ring behind the upper dial rim for night readability
  stamp(uCenter - 1, vCenter + dialR - 2, 1, uCenter + 1, vCenter + dialR - 2, 1, P.lanternGlow, 'emissive_glass');

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vCenter + 0.5,
    d: 3.6,
    size: [r3((halfSize * 2) * VOXEL_SIZE), r3((halfSize * 2) * VOXEL_SIZE)],
    tint: P.glassTint,
  });
}

/**
 * Stamps a decorative projecting brass clockwork gear medallion on a wall face.
 */
function stampWallGearMedallion(stamp, uCenter, vCenter, radius, P) {
  for (let dv = -radius; dv <= radius; dv += 1) {
    for (let du = -radius; du <= radius; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist <= radius && dist >= radius - 2.2) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 3, P.brassAntique, 'forged_metal');
      } else if (dist <= 2.2) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 4, P.brassBright, 'forged_metal');
      }
    }
  }
  // Spokes and gear teeth
  stamp(uCenter - radius - 1, vCenter, 1, uCenter + radius + 1, vCenter, 3, P.brassBright, 'forged_metal');
  stamp(uCenter, vCenter - radius - 1, 1, uCenter, vCenter + radius + 1, 3, P.brassBright, 'forged_metal');
  for (const su of [-1, 1]) {
    for (const sv of [-1, 1]) {
      const tu = Math.round(su * (radius + 0.5) * 0.72);
      const tv = Math.round(sv * (radius + 0.5) * 0.72);
      stamp(uCenter + tu, vCenter + tv, 1, uCenter + tu, vCenter + tv, 3, P.brassBright, 'forged_metal');
    }
  }
}

/**
 * Stamps a 3D brass clockwork gearwheel inside the interior gear chamber.
 */
function stampInteriorGear(g, cx, cy, cz, radius, axis, color, P) {
  for (let a = -radius - 1; a <= radius + 1; a += 1) {
    for (let b = -radius - 1; b <= radius + 1; b += 1) {
      const dist = Math.hypot(a, b);
      const tooth =
        dist >= radius - 1.2 &&
        dist <= radius + 1.0 &&
        ((Math.round((Math.atan2(b, a) + Math.PI) * 4) % 2) === 0);
      const rim = dist <= radius && dist >= radius - 2.4;
      const spoke = dist < radius - 2 && (Math.abs(a) <= 1 || Math.abs(b) <= 1);
      const hub = dist <= 2.4;
      if (!(tooth || rim || spoke || hub)) continue;
      const col = hub ? P.brassBright : color;
      if (axis === 'z') {
        g.box(cx + a, cy + b, cz - 1, cx + a, cy + b, cz + 1, col, 'forged_metal');
      } else if (axis === 'x') {
        g.box(cx - 1, cy + b, cz + a, cx + 1, cy + b, cz + a, col, 'forged_metal');
      } else {
        g.box(cx + a, cy - 1, cz + b, cx + a, cy + 1, cz + b, col, 'forged_metal');
      }
    }
  }
}

/**
 * Builds the Corner Horology Branch mastercraft building handle.
 */
function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const glassSpecs = [];
  const clothSpecs = [];

  const { a, b, c, d, grade, plate } = facadePlan;

  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  // =========================================================================
  // 1. SOLID GROUNDED ASHLAR FOUNDATION & WATER-TABLE PLINTH (y = 0..8)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 3, d + 4, P.plinthStone);
  g.box(a - 2, 4, c - 2, b + 2, grade - 1, d + 2, P.plinthStone);
  g.box(a - 1, grade, c - 1, b + 1, grade, d + 1, P.quoinLight); // chamfered water-table cap
  // Chamfer the outer front-left plinth corner slightly to match tower geometry
  for (let i = 0; i < TOWER_CHAMFER - 2; i += 1) {
    g.clearBox(a - 4, 4, d + 4 - (TOWER_CHAMFER - 2 - i), a - 4 + i, grade, d + 4);
  }
  // Entry stone threshold apron stepping down from the main corner portal
  g.box(PORTAL_X0 - 4, 0, d + 1, PORTAL_X1 + 4, grade, d + 7, P.quoin);
  g.box(PORTAL_X0 - 2, 0, d + 8, PORTAL_X1 + 2, 4, d + 10, P.quoinLight);
  // Rear delivery stone threshold pad
  g.box(REAR_DOOR_X0 - 3, 0, c - 7, REAR_DOOR_X1 + 3, grade, c - 1, P.quoin);

  // =========================================================================
  // 2. PRIMARY TWO-STORY SHELL & WALKABLE FLOOR SLABS
  // =========================================================================
  // Ground story exterior masonry shell (y = 8..63)
  g.box(a, grade, c, b, FLOOR2_Y - 1, d, P.wallAshlar);
  // Carve ground floor interior showroom
  g.clearBox(a + WALL_T, FLOOR1_Y + 1, c + WALL_T, b - WALL_T, FLOOR2_Y - 4, d - WALL_T);

  // Ground floor checkerboard stone-and-oak showroom pavement
  g.box(a + WALL_T, FLOOR1_Y, c + WALL_T, b - WALL_T, FLOOR1_Y, d - WALL_T, P.floorChecker);

  // Second story exterior masonry shell (y = 64..120)
  g.box(a, FLOOR2_Y, c, b, plate, d, P.upperWall);
  // Carve second floor watchmaker workshop & corner gear chamber
  g.clearBox(a + WALL_T, FLOOR2_Y + 1, c + WALL_T, b - WALL_T, plate - 3, d - WALL_T);

  // Structural oak floor slab & exposed ceiling beams between story 1 and story 2
  g.box(a + WALL_T, FLOOR2_Y - 3, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.oakPlank);
  for (let bx = a + 20; bx <= b - 16; bx += 22) {
    g.box(bx - 1, FLOOR2_Y - 5, c + WALL_T, bx + 1, FLOOR2_Y - 3, d - WALL_T, P.timberDark);
  }
  // Open stairwell cutout in northeast corner (x = 148..188, z = 20..62)
  g.clearBox(148, FLOOR2_Y - 5, 20, 188, FLOOR2_Y, 62);

  // Structural timber ceiling deck at plate (y = 117..120)
  g.box(a + WALL_T, plate - 2, c + WALL_T, b - WALL_T, plate, d - WALL_T, P.oakPlank);
  // Carve tower loft access hatch in corner tower ceiling
  g.clearBox(52, plate - 2, 88, 64, plate, 102);

  // =========================================================================
  // 3. CHAMFERED CORNER CLOCKTOWER (x = 10..68, z = 84..140, y = 8..201)
  // =========================================================================
  // Chamfer the outer front-left corner of the tower from y = 9..174
  for (let dx = 0; dx < TOWER_CHAMFER; dx += 1) {
    const cutZ = TOWER_CHAMFER - dx;
    g.clearBox(TOWER_X0 + dx, FLOOR1_Y + 1, TOWER_Z1 - cutZ + 1, TOWER_X0 + dx, 174, TOWER_Z1);
    // Re-seal diagonal chamfer masonry face (3 voxels thick inward) so interior stays enclosed
    g.box(
      TOWER_X0 + dx,
      FLOOR1_Y + 1,
      TOWER_Z1 - cutZ - 3,
      TOWER_X0 + dx + 2,
      plate,
      TOWER_Z1 - cutZ,
      P.quoin
    );
    // Vertical bronze corner rib along the chamfer centerline
    if (dx === Math.floor(TOWER_CHAMFER * 0.5)) {
      g.box(
        TOWER_X0 + dx,
        FLOOR1_Y + 2,
        TOWER_Z1 - cutZ,
        TOWER_X0 + dx + 1,
        172,
        TOWER_Z1 - cutZ + 1,
        P.brassAntique,
        'forged_metal'
      );
    }
  }
  // Alternating chamfer edge quoins on both sides of the 45-degree corner cut
  for (let qy = FLOOR1_Y + 2; qy <= plate - 4; qy += 8) {
    const wide = (Math.floor(qy / 8) % 2) === 0 ? 4 : 2;
    front(TOWER_X0 + TOWER_CHAMFER, qy, 1, TOWER_X0 + TOWER_CHAMFER + wide, qy + 5, 3, P.quoinLight);
    left(TOWER_Z1 - TOWER_CHAMFER - wide, qy, 1, TOWER_Z1 - TOWER_CHAMFER, qy + 5, 3, P.quoinLight);
  }

  // =========================================================================
  // 4. MANSARD SLATE ROOF WITH COPPER DORMERS & RIDGE CRESTING (y = 121..159)
  // =========================================================================
  // Steep lower mansard slate slope (y = 121..146)
  for (let dy = 0; dy <= 25; dy += 1) {
    const inset = Math.floor(dy * 0.55);
    const rx0 = a - 3 + inset;
    const rx1 = b + 3 - inset;
    const rz0 = c - 3 + inset;
    const rz1 = d + 3 - inset;
    g.box(rx0, plate + 1 + dy, rz0, rx1, plate + 1 + dy, rz1, P.roofSlate);
    // Hollow attic space inside mansard roof for low interior weight
    if (dy >= 2 && dy <= 22 && rx1 - rx0 > 14 && rz1 - rz0 > 14) {
      g.clearBox(rx0 + 4, plate + 1 + dy, rz0 + 4, rx1 - 4, plate + 1 + dy, rz1 - 4);
    }
    // Standing-seam copper ribs along the mansard slope
    if (dy <= 24) {
      for (let sx = rx0 + 12; sx <= rx1 - 12; sx += 18) {
        g.box(sx, plate + 1 + dy, rz1, sx, plate + 1 + dy, rz1 + 1, P.copperVerdigris, 'forged_metal');
        g.box(sx, plate + 1 + dy, rz0 - 1, sx, plate + 1 + dy, rz0, P.copperVerdigris, 'forged_metal');
      }
    }
  }
  // Upper mansard curb cornice + shallow crown deck (y = 147..153)
  g.box(a + 9, 147, c + 9, b - 9, 149, d - 9, P.brassAntique, 'forged_metal');
  for (let dy = 0; dy <= 4; dy += 1) {
    const ins = 12 + dy * 2;
    g.box(a + ins, 150 + dy, c + ins, b - ins, 150 + dy, d - ins, P.slateDark);
  }
  // Ornamental wrought-iron & brass ridge cresting along the mansard crown (y = 154..159)
  for (let cx = a + 24; cx <= b - 24; cx += 6) {
    g.box(cx, 154, c + 24, cx, 158, c + 24, P.iron, 'forged_metal');
    g.box(cx, 154, d - 24, cx, 158, d - 24, P.iron, 'forged_metal');
    if (cx % 12 === 0) {
      g.box(cx, 159, c + 24, cx, 159, c + 24, P.brassBright, 'forged_metal');
      g.box(cx, 159, d - 24, cx, 159, d - 24, P.brassBright, 'forged_metal');
    }
  }
  g.box(a + 24, 156, c + 24, b - 24, 156, c + 24, P.brassDark, 'forged_metal');
  g.box(a + 24, 156, d - 24, b - 24, 156, d - 24, P.brassDark, 'forged_metal');

  // Upper clocktower shaft rising cleanly through the mansard roof (y = 121..174)
  g.box(TOWER_X0, plate + 1, TOWER_Z0, TOWER_X1, 174, TOWER_Z1, P.upperWall);
  // Hollow tower clockwork loft interior (y = 121..168)
  g.clearBox(TOWER_X0 + 6, plate + 1, TOWER_Z0 + 6, TOWER_X1 - 6, 168, TOWER_Z1 - 6);
  // Apply chamfer to upper tower shaft
  for (let dx = 0; dx < TOWER_CHAMFER - 2; dx += 1) {
    const cutZ = TOWER_CHAMFER - 2 - dx;
    g.clearBox(TOWER_X0 + dx, plate + 1, TOWER_Z1 - cutZ + 1, TOWER_X0 + dx, 174, TOWER_Z1);
    g.box(TOWER_X0 + dx, plate + 1, TOWER_Z1 - cutZ - 3, TOWER_X0 + dx + 2, 174, TOWER_Z1 - cutZ, P.quoin);
  }

  // Tower horizontal stone stringcourses & upper belfry cornice
  g.box(TOWER_X0 - 2, 126, TOWER_Z0 - 2, TOWER_X1 + 2, 129, TOWER_Z1 + 2, P.quoinLight);
  g.box(TOWER_X0 - 3, 170, TOWER_Z0 - 3, TOWER_X1 + 3, 174, TOWER_Z1 + 3, P.quoinLight);
  // Dentil blocks under tower cornice
  for (let du = TOWER_X0; du <= TOWER_X1; du += 5) {
    g.box(du, 167, TOWER_Z1 + 1, du + 2, 169, TOWER_Z1 + 3, P.quoin);
    g.box(du, 167, TOWER_Z0 - 3, du + 2, 169, TOWER_Z0 - 1, P.quoin);
  }
  for (let dz = TOWER_Z0; dz <= TOWER_Z1; dz += 5) {
    g.box(TOWER_X0 - 3, 167, dz, TOWER_X0 - 1, 169, dz + 2, P.quoin);
    g.box(TOWER_X1 + 1, 167, dz, TOWER_X1 + 3, 169, dz + 2, P.quoin);
  }

  // FOUR giant square-framed bronze-hand clock dials on the upper clocktower (y = 134..166)
  const dialCenterX = Math.floor((TOWER_X0 + TOWER_X1) * 0.5) + 3; // 42
  const dialCenterZ = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5) - 3; // 109
  const dialCenterY = 150;
  stampTowerClockDial(g, 'front', TOWER_Z1, dialCenterX, dialCenterY, 12, P, glassSpecs);
  stampTowerClockDial(g, 'left', TOWER_X0, dialCenterZ, dialCenterY, 12, P, glassSpecs);
  stampTowerClockDial(g, 'rear', TOWER_Z0, dialCenterX - 2, dialCenterY, 11, P, glassSpecs);
  stampTowerClockDial(g, 'right', TOWER_X1, dialCenterZ + 2, dialCenterY, 11, P, glassSpecs);

  // Flared verdigris copper cupola & louvered bell turret (y = 175..186)
  const tcx = Math.floor((TOWER_X0 + TOWER_X1) * 0.5);
  const tcz = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5);
  for (let dy = 0; dy <= 11; dy += 1) {
    const shrink = Math.floor(dy * 1.45);
    const rx = Math.max(8, 28 - shrink);
    const rz = Math.max(8, 28 - shrink);
    g.box(tcx - rx, 175 + dy, tcz - rz, tcx + rx, 175 + dy, tcz + rz, P.copperPatina, 'forged_metal');
    if (dy % 3 === 0) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.box(tcx + sx * rx - 1, 175 + dy, tcz + sz * rz - 1, tcx + sx * rx + 1, 175 + dy, tcz + sz * rz + 1, P.brassBright, 'forged_metal');
        }
      }
    }
  }
  // Gilded lantern drum & lathe-turned copper spire finial (y = 187..201 -> 12.56m)
  g.box(tcx - 6, 187, tcz - 6, tcx + 6, 190, tcz + 6, P.brassAntique, 'forged_metal');
  g.box(tcx - 4, 188, tcz - 4, tcx + 4, 189, tcz + 4, P.lanternGlow, 'emissive_glass');
  for (let sy = 191; sy <= 201; sy += 1) {
    const r = Math.max(0, Math.round((201 - sy) * 0.45));
    g.box(tcx - r, sy, tcz - r, tcx + r, sy, tcz + r, sy >= 198 ? P.brassBright : P.copperBright, 'forged_metal');
  }
  // Armillary brass ring around the copper spire at y = 196
  g.box(tcx - 4, 196, tcz, tcx + 4, 196, tcz, P.brassBright, 'forged_metal');
  g.box(tcx, 196, tcz - 4, tcx, 196, tcz + 4, P.brassBright, 'forged_metal');

  // Copper-roofed arched mansard dormer windows (2 front, 2 rear, 1 right)
  const buildDormer = (face, uCenter) => {
    const isFront = face === 'front';
    const isRear = face === 'rear';
    if (isFront || isRear) {
      const zFace = isFront ? d - 4 : c + 4;
      const zSign = isFront ? 1 : -1;
      const zOuter = zFace + zSign * 6;
      const zMin = Math.min(zFace, zOuter);
      const zMax = Math.max(zFace, zOuter);
      g.box(uCenter - 9, 124, zMin, uCenter + 9, 141, zMax, P.quoin);
      g.box(uCenter - 6, 126, zOuter, uCenter + 6, 138, zOuter, P.warmGlass, 'emissive_glass');
      g.box(uCenter, 126, zOuter + zSign, uCenter, 138, zOuter + zSign, P.brassAntique, 'forged_metal');
      g.box(uCenter - 6, 132, zOuter + zSign, uCenter + 6, 132, zOuter + zSign, P.brassAntique, 'forged_metal');
      g.box(uCenter - 10, 142, zMin - 1, uCenter + 10, 144, zMax + 1, P.copperPatina, 'forged_metal');
      g.box(uCenter - 7, 145, zMin, uCenter + 7, 146, zMax, P.copperPatina, 'forged_metal');
      g.box(uCenter - 3, 147, zMin + 1, uCenter + 3, 148, zMax - 1, P.brassBright, 'forged_metal');
    } else {
      const xFace = b - 4;
      const xOuter = xFace + 6;
      g.box(xFace, 124, uCenter - 9, xOuter, 141, uCenter + 9, P.quoin);
      g.box(xOuter, 126, uCenter - 6, xOuter, 138, uCenter + 6, P.warmGlass, 'emissive_glass');
      g.box(xOuter + 1, 126, uCenter, xOuter + 1, 138, uCenter, P.brassAntique, 'forged_metal');
      g.box(xOuter + 1, 132, uCenter - 6, xOuter + 1, 132, uCenter + 6, P.brassAntique, 'forged_metal');
      g.box(xFace - 1, 142, uCenter - 10, xOuter + 1, 144, uCenter + 10, P.copperPatina, 'forged_metal');
      g.box(xFace, 145, uCenter - 7, xOuter, 146, uCenter + 7, P.copperPatina, 'forged_metal');
      g.box(xFace + 1, 147, uCenter - 3, xOuter - 1, 148, uCenter + 3, P.brassBright, 'forged_metal');
    }
  };
  buildDormer('front', 104);
  buildDormer('front', 160);
  buildDormer('rear', 96);
  buildDormer('rear', 156);
  buildDormer('right', 76);

  // =========================================================================
  // 5. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (ALL FACES >= 0.45, blankM <= 1.4m)
  // =========================================================================
  const applyHorizontalCourses = (stamp, u0, u1) => {
    for (let ry = grade + 6; ry <= 54; ry += 8) {
      stamp(u0, ry, 1, u1, ry + 3, 2, P.wallAshlar);
    }
    stamp(u0, 60, 1, u1, 61, 2, P.quoin);
    stamp(u0, 62, 1, u1, 64, 4, P.quoinLight);
    stamp(u0, 65, 1, u1, 66, 3, P.brassDark, 'forged_metal');
    for (let du = u0 + 2; du <= u1 - 2; du += 5) {
      stamp(du, 59, 1, du + 2, 60, 3, P.quoinLight);
    }
    stamp(u0, 90, 1, u1, 91, 2, P.quoin);
    stamp(u0, 114, 1, u1, 115, 2, P.quoin);
    stamp(u0, 116, 1, u1, 117, 3, P.slateBand);
    stamp(u0, 118, 1, u1, 120, 5, P.quoinLight);
    for (let du = u0 + 3; du <= u1 - 3; du += 7) {
      stamp(du, 111, 1, du + 2, 117, 4, P.quoin);
    }
  };

  applyHorizontalCourses(front, a + TOWER_CHAMFER + 1, b - 1);
  applyHorizontalCourses(rear, a + 1, b - 1);
  applyHorizontalCourses(left, c + 1, d - TOWER_CHAMFER - 1);
  applyHorizontalCourses(right, c + 1, d - 1);

  // Corner quoins on the three orthogonal corners (front-right, rear-left, rear-right)
  for (let qy = grade + 2; qy <= plate - 6; qy += 8) {
    const w = (Math.floor(qy / 8) % 2) === 0 ? 6 : 3;
    front(b - w, qy, 1, b, qy + 5, 3, P.quoinLight);
    right(d - w, qy, 1, d, qy + 5, 3, P.quoinLight);
    rear(a, qy, 1, a + w, qy + 5, 3, P.quoinLight);
    left(c, qy, 1, c + w, qy + 5, 3, P.quoinLight);
    rear(b - w, qy, 1, b, qy + 5, 3, P.quoinLight);
    right(c, qy, 1, c + w, qy + 5, 3, P.quoinLight);
  }

  // --- FRONT FACADE (South, z = d = 140) ---
  for (const px of [21, 68, 132, 189]) {
    steppedPier(front, { center: px, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(front, { center: px, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }

  // Main Corner Portal (x = 26..63, y = 9..58) with gilded brass transom & spoked gear crest
  g.clearBox(PORTAL_X0, PORTAL_Y0, d - WALL_T - 2, PORTAL_X1, PORTAL_Y1, d + 9);
  front(PORTAL_X0 - 2, PORTAL_Y0, -2, PORTAL_X0 - 1, PORTAL_Y1, 3, P.timberDark);
  front(PORTAL_X1 + 1, PORTAL_Y0, -2, PORTAL_X1 + 2, PORTAL_Y1, 3, P.timberDark);
  front(PORTAL_X0 - 3, 59, -1, PORTAL_X1 + 3, 61, 4, P.brassAntique, 'forged_metal');
  front(PORTAL_X0 - 2, 62, 1, PORTAL_X1 + 2, 63, 5, P.brassBright, 'forged_metal');
  for (let tx = PORTAL_X0 + 2; tx <= PORTAL_X1 - 2; tx += 6) {
    front(tx, 59, 4, tx + 1, 62, 5, P.brassBright, 'forged_metal');
  }
  stampWallGearMedallion(front, 44, 73, 6, P);

  // Articulated forged-iron & brass street-lamp bracket projecting from the corner pier
  front(19, 42, 3, 22, 54, 4, P.iron, 'forged_metal');
  front(20, 52, 4, 21, 53, 8, P.iron, 'forged_metal');
  front(20, 44, 4, 21, 45, 7, P.iron, 'forged_metal');
  front(20, 46, 7, 21, 51, 8, P.brassDark, 'forged_metal');
  front(18, 42, 7, 23, 43, 10, P.brassAntique, 'forged_metal');
  front(19, 36, 7, 22, 41, 10, P.lanternGlow, 'emissive_glass');
  front(18, 35, 7, 23, 35, 10, P.brassBright, 'forged_metal');

  // Dual front display bay windows (u = 100, u = 160)
  buildDisplayBayWindow(g, front, 'front', d, 100, 20, 22, 32, P, glassSpecs);
  buildDisplayBayWindow(g, front, 'front', d, 160, 20, 22, 32, P, glassSpecs);

  // Front second-story arched horology gallery windows
  buildArchedWindow(g, front, 'front', d, 44, 82, 9, 16, P, glassSpecs, false);
  buildArchedWindow(g, front, 'front', d, 100, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, front, 'front', d, 160, 76, 11, 20, P, glassSpecs, true);
  stampWallGearMedallion(front, 132, 92, 5, P);

  // --- LEFT FACADE (West cross-street, x = a = 10) ---
  for (const pz of [20, 82, 126]) {
    steppedPier(left, { center: pz, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(left, { center: pz, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  buildDisplayBayWindow(g, left, 'left', a, 51, 20, 21, 32, P, glassSpecs);
  archRing(left, {
    center: 104,
    spring: 42,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.wallShadow,
    key: P.brassBright,
  });
  left(96, 16, -2, 112, 42, 0, P.slateBand);
  stampWallGearMedallion(left, 104, 32, 6, P);
  buildArchedWindow(g, left, 'left', a, 51, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, left, 'left', a, 104, 76, 9, 20, P, glassSpecs, false);

  // --- RIGHT FACADE (East alley, x = b = 198) ---
  for (const pz of [20, 62, 104, 132]) {
    steppedPier(right, { center: pz, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(right, { center: pz, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  buildArchedWindow(g, right, 'right', b, 41, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, right, 'right', b, 118, 22, 9, 20, P, glassSpecs, false);
  buildArchedWindow(g, right, 'right', b, 41, 76, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, right, 'right', b, 118, 76, 9, 20, P, glassSpecs, false);
  right(74, grade, 1, 92, 62, 5, P.wallAshlar);
  right(76, 63, 1, 90, 120, 4, P.upperWall);
  right(78, 121, 1, 88, 152, 4, P.quoin);
  right(76, 152, 0, 90, 155, 5, P.quoinLight);
  for (const by of [28, 52, 82, 106, 136]) {
    right(74, by, 4, 92, by + 1, 6, P.brassDark, 'forged_metal');
  }
  right(82, 110, 4, 84, 112, 8, P.iron, 'forged_metal');
  right(82, 106, 7, 84, 109, 8, P.brassBright, 'forged_metal');

  // --- REAR FACADE (North courtyard, z = c = 12) ---
  for (const px of [20, 68, 136, 188]) {
    steppedPier(rear, { center: px, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(rear, { center: px, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  g.clearBox(REAR_DOOR_X0, REAR_DOOR_Y0, c - 4, REAR_DOOR_X1, REAR_DOOR_Y1, c + WALL_T + 1);
  archRing(rear, {
    center: 113,
    spring: 44,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.wallShadow,
    key: P.brassAntique,
  });
  rear(REAR_DOOR_X0 - 2, REAR_DOOR_Y0, 0, REAR_DOOR_X0 - 1, 44, 3, P.quoinLight);
  rear(REAR_DOOR_X1 + 1, REAR_DOOR_Y0, 0, REAR_DOOR_X1 + 2, 44, 3, P.quoinLight);
  buildArchedWindow(g, rear, 'rear', c, 44, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 162, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 44, 76, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 102, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 162, 76, 10, 20, P, glassSpecs, true);
  stampWallGearMedallion(rear, 136, 92, 5, P);

  // =========================================================================
  // 6. SHOP AWNINGS (clothParts) & FORGED-IRON AWNING ARMS
  // =========================================================================
  for (const ax of [100, 160]) {
    front(ax - 24, 57, 2, ax + 24, 58, 3, P.iron, 'forged_metal');
    for (const s of [-1, 1]) {
      front(ax + s * 23, 50, 2, ax + s * 23, 57, 6, P.iron, 'forged_metal');
    }
    clothSpecs.push({
      pos: [ax + 0.5, 54.5, d + 7.5],
      size: [3.0, 0.96],
      rotation: [-0.46, 0, 0],
      tint: ax === 100 ? P.awningBurgundy : P.awningSlate,
      pin: 'top',
      amplitude: 0.042,
    });
  }
  left(51 - 23, 57, 2, 51 + 23, 58, 3, P.iron, 'forged_metal');
  for (const s of [-1, 1]) {
    left(51 + s * 22, 50, 2, 51 + s * 22, 57, 6, P.iron, 'forged_metal');
  }
  clothSpecs.push({
    pos: [a - 7.5, 54.5, 51.5],
    size: [2.88, 0.96],
    rotation: [0, Math.PI * 0.5, -0.46],
    tint: P.awningBurgundy,
    pin: 'top',
    amplitude: 0.042,
  });
  front(66, 96, 2, 74, 97, 6, P.brassAntique, 'forged_metal');
  clothSpecs.push({
    pos: [70.5, 84, d + 6.5],
    size: [0.58, 1.56],
    tint: P.awningCream,
    pin: 'top',
    amplitude: 0.055,
  });

  // =========================================================================
  // 7. WALKABLE TWO-STORY INTERIOR + TOWER CLOCKWORK LOFT FURNISHINGS
  // =========================================================================
  // --- Ground Floor: Double-Frontage Horology Showroom (y = 9..60) ---
  g.box(88, FLOOR1_Y + 1, 66, 134, FLOOR1_Y + 14, 78, P.mahogany);
  g.box(87, FLOOR1_Y + 15, 65, 135, FLOOR1_Y + 16, 79, P.timberLight);
  g.box(92, FLOOR1_Y + 17, 68, 128, FLOOR1_Y + 21, 76, P.brassAntique, 'forged_metal');
  g.clearBox(94, FLOOR1_Y + 17, 70, 126, FLOOR1_Y + 20, 74);
  for (let wx = 97; wx <= 123; wx += 8) {
    g.box(wx, FLOOR1_Y + 17, 71, wx + 2, FLOOR1_Y + 18, 73, P.brassBright, 'forged_metal');
  }

  // Tall mahogany Grandfather Pendulum Clock standing against the north showroom wall
  g.box(74, FLOOR1_Y + 1, 20, 88, FLOOR1_Y + 42, 29, P.timberDark);
  g.box(76, FLOOR1_Y + 10, 26, 86, FLOOR1_Y + 28, 29, P.timberMid);
  g.box(80, FLOOR1_Y + 12, 28, 82, FLOOR1_Y + 26, 29, P.brassBright, 'forged_metal');
  g.box(77, FLOOR1_Y + 31, 28, 85, FLOOR1_Y + 38, 29, P.dialIvory);
  g.box(81, FLOOR1_Y + 35, 29, 81, FLOOR1_Y + 37, 29, P.dialTick);
  g.box(73, FLOOR1_Y + 43, 19, 89, FLOOR1_Y + 45, 30, P.brassAntique, 'forged_metal');

  // Ground-floor hanging brass showroom chandeliers (solidly anchored to floor-2 oak deck)
  for (const [cx, cz] of [[68, 100], [120, 100]]) {
    g.box(cx, FLOOR2_Y - 15, cz, cx, FLOOR2_Y - 3, cz, P.brassDark, 'forged_metal');
    g.box(cx - 5, FLOOR2_Y - 15, cz - 5, cx + 5, FLOOR2_Y - 14, cz + 5, P.brassAntique, 'forged_metal');
    g.clearBox(cx - 3, FLOOR2_Y - 15, cz - 3, cx + 3, FLOOR2_Y - 14, cz + 3);
    // Cross spokes linking central suspension rod to chandelier ring
    g.box(cx - 5, FLOOR2_Y - 14, cz, cx + 5, FLOOR2_Y - 14, cz, P.brassDark, 'forged_metal');
    g.box(cx, FLOOR2_Y - 14, cz - 5, cx, FLOOR2_Y - 14, cz + 5, P.brassDark, 'forged_metal');
    for (const [ox, oz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      g.box(cx + ox, FLOOR2_Y - 13, cz + oz, cx + ox, FLOOR2_Y - 11, cz + oz, P.lanternGlow, 'emissive_glass');
    }
  }

  // Carved Oak Staircase in northeast corner ascending cleanly from FLOOR1_Y (8) to FLOOR2_Y (64)
  for (let s = 0; s < 14; s += 1) {
    const sx = 186 - s * 2;
    const sy = FLOOR1_Y + 1 + s * 2;
    g.box(sx - 1, FLOOR1_Y + 1, 22, sx, sy, 36, P.timberMid);
    g.box(sx - 1, sy, 22, sx, sy, 36, P.timberLight);
    if (s % 3 === 0) {
      g.box(sx, sy + 1, 36, sx, sy + 10, 36, P.timberDark);
    }
  }
  g.box(148, FLOOR1_Y + 1, 22, 158, 36, 44, P.timberDark);
  g.box(148, 36, 22, 158, 36, 44, P.timberLight);
  for (let s = 0; s < 14; s += 1) {
    const sx = 158 + s * 2;
    const sy = 38 + s * 2;
    g.box(sx, sy - 2, 45, sx + 1, sy, 60, P.timberMid);
    g.box(sx, sy, 45, sx + 1, sy, 60, P.timberLight);
    if (s % 3 === 0) {
      g.box(sx, sy + 1, 60, sx, sy + 10, 60, P.timberDark);
    }
  }
  g.box(146, FLOOR2_Y + 1, 20, 147, FLOOR2_Y + 12, 62, P.timberDark);
  g.box(146, FLOOR2_Y + 1, 61, 188, FLOOR2_Y + 12, 62, P.timberDark);
  g.clearBox(148, FLOOR2_Y + 3, 61, 186, FLOOR2_Y + 10, 62);

  // --- Second Floor: Watchmaker's Assembly Workshop (x = 70..191, y = 65..116) ---
  for (const bz of [118, 24]) {
    g.box(82, FLOOR2_Y + 1, bz, 140, FLOOR2_Y + 13, bz + 10, P.timberMid);
    g.clearBox(85, FLOOR2_Y + 1, bz + 1, 137, FLOOR2_Y + 10, bz + 9);
    g.box(81, FLOOR2_Y + 13, bz - 1, 141, FLOOR2_Y + 14, bz + 11, P.timberLight);
    g.box(90, FLOOR2_Y + 15, bz + 3, 102, FLOOR2_Y + 18, bz + 7, P.brassAntique, 'forged_metal');
    g.box(106, FLOOR2_Y + 15, bz + 3, 114, FLOOR2_Y + 15, bz + 8, P.parchment);
    g.box(122, FLOOR2_Y + 15, bz + 4, 124, FLOOR2_Y + 21, bz + 6, P.brassDark, 'forged_metal');
    g.box(121, FLOOR2_Y + 21, bz + 4, 125, FLOOR2_Y + 23, bz + 6, P.lanternGlow, 'emissive_glass');
  }
  g.box(180, FLOOR2_Y + 1, 74, 190, FLOOR2_Y + 34, 110, P.timberDark);
  for (let sy = FLOOR2_Y + 6; sy <= FLOOR2_Y + 28; sy += 7) {
    g.box(179, sy, 76, 181, sy + 1, 108, P.brassAntique, 'forged_metal');
  }

  // --- Second Floor: Corner Clockwork Gear Chamber (x = 17..66, z = 86..133, y = 65..116) ---
  g.box(67, FLOOR2_Y + 1, 86, 69, plate - 3, 133, P.timberDark);
  g.clearBox(67, FLOOR2_Y + 1, 96, 69, FLOOR2_Y + 36, 122);
  // Giant interlocking brass escapement gearwheels mounted on floor-anchored steel A-frame
  g.box(37, FLOOR2_Y + 1, 110, 41, FLOOR2_Y + 26, 113, P.iron, 'forged_metal');
  g.box(50, FLOOR2_Y + 1, 102, 54, FLOOR2_Y + 18, 106, P.iron, 'forged_metal');
  stampInteriorGear(g, 38, FLOOR2_Y + 26, 112, 13, 'z', P.brassAntique, P);
  stampInteriorGear(g, 52, FLOOR2_Y + 18, 104, 9, 'x', P.brassBright, P);
  // Vertical brass drive shaft rising from gear chamber straight into the tower clockwork loft
  g.box(38, FLOOR2_Y + 24, 110, 40, 152, 112, P.brassDark, 'forged_metal');
  // Suspended bronze pendulum weight casing anchored to floor 2 deck
  g.box(26, FLOOR2_Y + 1, 108, 30, FLOOR2_Y + 46, 112, P.brassAntique, 'forged_metal');

  // Wooden ladder ascending from gear chamber to tower clockwork loft (x = 54..62, z = 89..91)
  for (const lx of [54, 62]) {
    g.box(lx, FLOOR2_Y + 1, 89, lx + 1, TOWER_LOFT_Y + 10, 90, P.timberDark);
  }
  for (let ly = FLOOR2_Y + 4; ly <= TOWER_LOFT_Y + 8; ly += 6) {
    g.box(55, ly, 89, 61, ly + 1, 90, P.timberLight);
  }

  // --- Tower Clockwork Loft (y = 121..168) ---
  stampInteriorGear(g, 39, 150, 111, 10, 'y', P.brassBright, P);
  g.box(38, 149, TOWER_Z0 + 5, 40, 151, TOWER_Z1 - 5, P.brassAntique, 'forged_metal');
  g.box(TOWER_X0 + 5, 149, 110, TOWER_X1 - 5, 151, 112, P.brassAntique, 'forged_metal');

  // =========================================================================
  // 8. FINAL SAFETY CLEARANCE & WORLD-SPACE SURFACE MAPPING
  // =========================================================================
  g.clearBox(PORTAL_X0, PORTAL_Y0, d - WALL_T - 2, PORTAL_X1, PORTAL_Y1, d + 9);
  g.clearBox(REAR_DOOR_X0, REAR_DOOR_Y0, c - 4, REAR_DOOR_X1, REAR_DOOR_Y1, c + WALL_T + 1);

  // Clear solid backing voxels inside each window glass opening
  for (const gs of glassSpecs) {
    const side = gs.face === 'left' || gs.face === 'right';
    const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
    const vx = Math.round(side ? gs.plane + sign * gs.d : gs.u);
    const vy = Math.round(gs.v);
    const vz = Math.round(side ? gs.u : gs.plane + sign * gs.d);
    const hw = Math.max(1, Math.ceil((gs.size[0] * 0.45) / VOXEL_SIZE));
    const hh = Math.max(1, Math.ceil((gs.size[1] * 0.45) / VOXEL_SIZE));
    if (!side) g.clearBox(vx - hw, vy - hh, vz - 2, vx + hw, vy + hh, vz + 2);
    else g.clearBox(vx - 2, vy - hh, vz - hw, vx + 2, vy + hh, vz + hw);
  }
  // Anchor every clothPart top pin line with notched forged-iron & brass brackets
  for (const cs of clothSpecs) {
    const ry = cs.rotation?.[1] || 0;
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const hwM = cs.size[0] * 0.5;
    const hhM = cs.size[1] * 0.5;
    for (const t of [-0.4, 0, 0.4]) {
      const px = Math.round(cs.pos[0] + (t * cs.size[0] * cosY) / VOXEL_SIZE);
      const py = Math.round(cs.pos[1] + hhM / VOXEL_SIZE);
      const pz = Math.round(cs.pos[2] - (t * cs.size[0] * sinY) / VOXEL_SIZE);
      if (px >= 1 && px < g.dimX - 1 && py >= 1 && py < g.dimY - 1 && pz >= 1 && pz < g.dimZ - 1) {
        g.box(px - 1, py - 1, pz - 1, px + 1, py + 1, pz + 1, P.iron, 'forged_metal');
        g.box(px, py, pz, px, py, pz, P.brassAntique, 'forged_metal');
      }
    }
  }

  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      +((x - cx) * VOXEL_SIZE).toFixed(4),
      +((y - minVY) * VOXEL_SIZE).toFixed(4),
      +((z - cz) * VOXEL_SIZE).toFixed(4),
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
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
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
        phase: +(idx * 0.83).toFixed(3),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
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
    id: 'sock_horology_main_entry',
    role: 'enter_horology_showroom',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 3.5625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_horology_workbench',
    role: 'assemble_clockwork_chronometers',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 0.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 1.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.5, 9.0]),
  heightM: 12.4,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'horology_main_door',
      kind: 'door',
      socket: 'sock_horology_main_entry',
      at: Object.freeze([0, 0.5, 3.5625]),
    }),
    Object.freeze({
      id: 'horology_bench_station',
      kind: 'station',
      domain: 'clockmaking',
      socket: 'sock_horology_workbench',
      at: Object.freeze([1.5, 4.0, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,12.875,9.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.5,3.5625],"yaw":0,"sizeM":[2.375,3,0.5],"options":["horology_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0.5,0],"yaw":0,"sizeM":[1,3.75,4],"options":["showroom_stair"]},{"id":"stair_2_3","kind":"stair","at":[-4,4,2.15625],"yaw":0,"sizeM":[1,3.75,2.6],"options":["clocktower_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[-1.5,0.5,0],"yaw":0,"sizeM":[1,3.75,4],"options":["showroom_stair_alt"]},{"id":"stair_2_3_alt","kind":"stair","at":[4,4,2.1563],"yaw":0,"sizeM":[1,3.75,2.6],"options":["clocktower_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_horology_showroom","floorId":0,"kind":"shop","x":0,"z":0,"hx":5.4375,"hz":3.5625,"floorY":0.5,"ceiling":3.25},{"roomId":"second_watchmaker_workshop","floorId":1,"kind":"workshop","x":1.65625,"z":0,"hx":3.78125,"hz":3.5625,"floorY":4,"ceiling":3.25},{"roomId":"second_corner_gear_chamber","floorId":1,"kind":"chamber","x":-3.90625,"z":2.09375,"hx":1.53125,"hz":1.46875,"floorY":4,"ceiling":3.25},{"roomId":"tower_clockwork_loft","floorId":2,"kind":"loft","x":-4.03125,"z":2.15625,"hx":1.40625,"hz":1.40625,"floorY":7.5,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_horology_showroom","to":"second_watchmaker_workshop"},{"id":"workshop_to_gear","kind":"door","from":"second_watchmaker_workshop","to":"second_corner_gear_chamber","points":[[-1.8,4,2],[-2.7,4,2]]},{"id":"stair_2_3","kind":"stair","from":"second_corner_gear_chamber","to":"tower_clockwork_loft"}],"targets":[{"id":"showroom_target","kind":"room","at":[0,0.5,0]},{"id":"workshop_target","kind":"room","at":[1.65625,4,0]},{"id":"gear_target","kind":"room","at":[-3.90625,4,2.09375]},{"id":"loft_target","kind":"room","at":[-4.03125,7.5,2.15625]}],"parts":[{"id":"entry_door","roomId":"ground_horology_showroom"},{"id":"finish_trim","roomId":"ground_horology_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_horology_showroom","floorId":0,"kind":"shop","x":0,"z":0,"hx":5.4375,"hz":3.5625,"floorY":0.5,"ceiling":3.25},{"roomId":"second_watchmaker_workshop","floorId":1,"kind":"workshop","x":-1.6562,"z":0,"hx":3.78125,"hz":3.5625,"floorY":4,"ceiling":3.25},{"roomId":"second_corner_gear_chamber","floorId":1,"kind":"chamber","x":3.9063,"z":2.09375,"hx":1.53125,"hz":1.46875,"floorY":4,"ceiling":3.25},{"roomId":"tower_clockwork_loft","floorId":2,"kind":"loft","x":4.0313,"z":2.15625,"hx":1.40625,"hz":1.40625,"floorY":7.5,"ceiling":3}],"connectors":[{"id":"stair_1_2_alt","kind":"stair","from":"ground_horology_showroom","to":"second_watchmaker_workshop"},{"id":"workshop_to_gear_alt","kind":"door","from":"second_watchmaker_workshop","to":"second_corner_gear_chamber","points":[[1.8,4,2],[2.7,4,2]]},{"id":"stair_2_3_alt","kind":"stair","from":"second_corner_gear_chamber","to":"tower_clockwork_loft"}],"targets":[{"id":"showroom_target","kind":"room","at":[0,0.5,0]},{"id":"workshop_target","kind":"room","at":[-1.6562,4,0]},{"id":"gear_target","kind":"room","at":[3.9063,4,2.0938]},{"id":"loft_target","kind":"room","at":[4.0313,7.5,2.1563]}],"parts":[{"id":"entry_door","roomId":"ground_horology_showroom"},{"id":"finish_trim","roomId":"ground_horology_showroom"}]},{"id":"horology_portal","kind":"door","frame":"timber_arch","sizeM":[2.375,3,0.5]},{"id":"showroom_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.5,-1.5]]},{"id":"clocktower_stair","kind":"stair","widthM":0.5,"points":[[0,0,0.8],[0,3.5,-0.8]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"showroom_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.5,-1.5]]},{"id":"clocktower_stair_alt","kind":"stair","widthM":0.5,"points":[[0,0,0.8],[0,3.5,-0.8]]}]};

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

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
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
