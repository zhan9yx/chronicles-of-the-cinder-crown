/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc05_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-05
 * Three-Arch Main Stone River/Harbor Bridge Module (跨河三拱主石桥模块).
 *
 * Nominal size: 16m (W) x 12m (D) x 12m (H), Tier 1/2 Masonry Arch Bridge.
 * Single 0.0625m grid (256 x 192 x 192), bottom-center origin x in [-8, +8],
 * y in [0, 12], z in [-6, +6]. Grand central navigational arch (>= 8.5m clear
 * height) flanked by twin relieving flood arches and starling cutwater piers.
 * Dry rainwater scupper gutters with side stone waterspout outlets (zero static water).
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc05_three_arch_stone_bridge';
export const kitId = 'MC-05';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 1/2 Masonry Arch Bridge Palette
const PAL = Object.freeze({
  wetBase: 0x545c66,
  stoneMain: 0x877e6f,
  ashlarWarm: 0x9c8e78,
  ashlarTrim: 0xb5a68e,
  mortarDark: 0x4b4740,
  cobbleDeck: 0x767067,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  lanternGlow: 0xffd27a,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_bridge_deck_scuppers',
      closedShell: true,
      initialMass: 0,
      capacityL: 2400,
      spillRimY: 10.6,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['deck_gutter_inlet', 'side_spout_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zones: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkSlots: Object.freeze(['L05', 'L11', 'L14']),
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 12, height: 12 }),
  origin: 'bottom_center',
  arches: Object.freeze([
    Object.freeze({ id: 'west_flood_arch', centerX: -6.0625, clearWidthM: 2.875, springHeightM: 5.75, crownHeightM: 7.1875 }),
    Object.freeze({ id: 'center_nav_arch', centerX: 0.0, clearWidthM: 7.0, springHeightM: 5.25, crownHeightM: 8.75 }),
    Object.freeze({ id: 'east_flood_arch', centerX: 6.0625, clearWidthM: 2.875, springHeightM: 5.75, crownHeightM: 7.1875 }),
  ]),
  roadwayDeckY: 10.25,
  balustradeTopY: 11.5,
  lanternTopY: 12.0,
  subParts: Object.freeze(['bridge_main_structure']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deck_gutter_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -3.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -4.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -3.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_side_spout_out',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 3.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 3.25 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_lantern_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 10.25, z: -4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 11.5, z: -5.125 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 10.25, z: -4.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deck_gutter_inlet',
      kind: 'water',
      socket: 'sock_deck_gutter_inlet',
      at: Object.freeze([0.0, 10.25, -4.25]),
    }),
    Object.freeze({
      id: 'side_spout_out',
      kind: 'water',
      socket: 'sock_side_spout_out',
      at: Object.freeze([0.0, 10.25, 4.25]),
    }),
    Object.freeze({
      id: 'bridge_lantern_control',
      kind: 'light',
      socket: 'sock_bridge_lantern_control',
      at: Object.freeze([-4.0625, 11.5, -5.125]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '跨河三拱主石桥模块',
  nameEn: 'Three-Arch Main Stone River and Harbor Bridge Module',
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  nominalSizeM: Object.freeze([16, 12, 12]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'river_pier_basalt_and_spandrel_masonry', baseHex: '#877e6f', wetHex: '#545c66' }),
    ashlar: Object.freeze({ role: 'dressed_limestone_voussoirs_balustrades_and_gutters', baseHex: '#9c8e78', trimHex: '#b5a68e' }),
    iron: Object.freeze({ role: 'wrought_iron_lantern_stanchions_and_scupper_grates', baseHex: '#2f343a' }),
    brass: Object.freeze({ role: 'lantern_collars_and_finials', baseHex: '#b58d46' }),
    emissive_rune: Object.freeze({ role: 'warm_bridge_lantern_cores', baseHex: '#ffd27a' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_west_roadway', side: 'west', position: Object.freeze({ x: -8, y: 10.25, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 12 }),
    Object.freeze({ id: 'mate_east_roadway', side: 'east', position: Object.freeze({ x: 8, y: 10.25, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 12 }),
    Object.freeze({ id: 'mate_north_channel', side: 'north', position: Object.freeze({ x: 0, y: 0, z: -6 }), normal: Object.freeze([0, 0, -1]), spanM: 16 }),
    Object.freeze({ id: 'mate_south_channel', side: 'south', position: Object.freeze({ x: 0, y: 0, z: 6 }), normal: Object.freeze([0, 0, 1]), spanM: 16 }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = moduleMeta;

function makePainters() {
  return {
    wetBase: paint('ashlar', PAL.wetBase),
    stoneMain: paint('ashlar', PAL.stoneMain),
    ashlarWarm: paint('ashlar', PAL.ashlarWarm),
    ashlarTrim: paint('ashlar', PAL.ashlarTrim),
    cobbleDeck: paint('ashlar', PAL.cobbleDeck),
    ironDark: paint('metal', PAL.ironDark),
    brassGold: paint('metal', PAL.brassGold),
  };
}

/**
 * Paint a solid masonry block with a fast flat-filled occluded interior core
 * and full 1-voxel paint() on all 6 exterior shells.
 */
function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painter, flatCoreHex, matKey, shell = 5) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);

  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painter, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painter, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painter, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painter, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painter, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painter, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painter, matKey);
  }
}

/**
 * Build the complete 16m x 12m x 12m three-arch stone bridge in a single 256 x 192 x 192 grid.
 */
function buildBridgeGrid(P) {
  const g = new VoxelCraftGrid(256, 192, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const zN = 16;   // North main spandrel face
  const zS = 175;  // South main spandrel face

  // 1. Modular End Abutment Half-Piers (x: 0..7 and x: 248..255) touching X boundaries
  for (const [ax0, ax1] of [[0, 7], [248, 255]]) {
    paintMasonryBlock(g, ax0, 0, zN - 4, ax1, 28, zS + 4, P.wetBase, PAL.wetBase, 'stone', 3);
    paintMasonryBlock(g, ax0, 29, zN, ax1, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 3);
  }

  // 2. Twin Inner Starling Cutwater Piers (west: x 54..71, center 63; east: x 184..201, center 192)
  const pierCenters = [63, 192];
  for (const pc of pierCenters) {
    paintMasonryBlock(g, pc - 9, 0, zN - 2, pc + 8, 28, zS + 2, P.wetBase, PAL.wetBase, 'stone', 4);
    paintMasonryBlock(g, pc - 9, 29, zN, pc + 8, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 4);

    // Pointed triangular cutwater starling prows projecting to z=0 (north) and z=191 (south)
    for (let step = 0; step < 16; step += 1) {
      const halfW = Math.max(0, 8 - Math.floor(step * 0.55));
      const zNorth = 15 - step;
      const zSouth = 176 + step;
      const hoodTop = 84 + Math.floor((15 - step) * 0.65);

      g.box(pc - halfW, 0, zNorth, pc + halfW, 28, zNorth, P.wetBase, 'stone');
      g.box(pc - halfW, 29, zNorth, pc + halfW, 83, zNorth, P.stoneMain, 'stone');
      g.box(pc - halfW, 84, zNorth, pc + halfW, hoodTop, zNorth, P.ashlarTrim, 'ashlar');

      g.box(pc - halfW, 0, zSouth, pc + halfW, 28, zSouth, P.wetBase, 'stone');
      g.box(pc - halfW, 29, zSouth, pc + halfW, 83, zSouth, P.stoneMain, 'stone');
      g.box(pc - halfW, 84, zSouth, pc + halfW, hoodTop, zSouth, P.ashlarTrim, 'ashlar');
    }

    // Pier refuge buttress columns rising up to roadway cornice (y: 92..164)
    g.box(pc - 7, 92, zN - 6, pc + 7, 164, zN - 1, P.ashlarWarm, 'ashlar');
    g.box(pc - 7, 92, zS + 1, pc + 7, 164, zS + 6, P.ashlarWarm, 'ashlar');
  }

  // 3. Solid Deck Slab above Arch Crowns (y: 144..163)
  paintMasonryBlock(g, 0, 144, zN, 255, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 5);

  // 4. Spandrel Masonry & Barrel Vault Soffits for all 3 arches
  const archDefs = [
    { x0: 8, x1: 53, cx: 31, spring: 92, radius: 23, ribZs: [40, 96, 152] },
    { x0: 72, x1: 183, cx: 128, spring: 84, radius: 56, ribZs: [36, 72, 120, 156] },
    { x0: 202, x1: 247, cx: 224, spring: 92, radius: 23, ribZs: [40, 96, 152] },
  ];

  for (const a of archDefs) {
    const r2 = a.radius * a.radius;
    for (let x = a.x0; x <= a.x1; x += 1) {
      const dx = x - a.cx;
      const archY = a.spring + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
      if (archY <= 143) {
        // Front & rear spandrel faces
        g.box(x, archY, zS - 4, x, 143, zS, P.stoneMain, 'stone');
        g.box(x, archY, zN, x, 143, zN + 4, P.stoneMain, 'stone');
        // Barrel vault soffit shell
        const soffitTop = Math.min(143, archY + 3);
        g.box(x, archY, zN + 5, x, soffitTop, zS - 5, P.ashlarWarm, 'ashlar');
        if (soffitTop + 1 <= 143) {
          g.box(x, soffitTop + 1, zN + 5, x, 143, zS - 5, PAL.stoneMain, 'stone');
        }
      }
    }

    // Transverse dressed-ashlar vault ribs inside the barrel vault
    for (const rz of a.ribZs) {
      for (let x = a.x0; x <= a.x1; x += 1) {
        const dx = x - a.cx;
        const archY = a.spring + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
        if (archY - 2 >= a.spring && archY <= 143) {
          g.box(x, archY - 2, rz - 2, x, archY + 1, rz + 2, P.ashlarTrim, 'ashlar');
        }
      }
    }
  }

  // 5. ArchitecturalRelief Facades: wallFrame + archRing + steppedPier on North & South faces
  const frontRaw = wallFrame(g, 'front', zS);
  const rearRaw = wallFrame(g, 'rear', zN);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Central main navigational archRing
  archRing(stampFront, {
    center: 128,
    spring: 84,
    radius: 56,
    thickness: 8,
    depth: 5,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarTrim,
  });
  archRing(stampRear, {
    center: 128,
    spring: 84,
    radius: 56,
    thickness: 8,
    depth: 5,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarTrim,
  });

  // Twin flanking flood archRings
  for (const fx of [31, 224]) {
    archRing(stampFront, {
      center: fx,
      spring: 92,
      radius: 23,
      thickness: 6,
      depth: 5,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarTrim,
    });
    archRing(stampRear, {
      center: fx,
      spring: 92,
      radius: 23,
      thickness: 6,
      depth: 5,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarTrim,
    });
  }

  // Stepped piers flanking the main navigational arch
  for (const pc of pierCenters) {
    steppedPier(stampFront, {
      center: pc,
      base: 0,
      spring: 84,
      half: 8,
      stone: P.stoneMain,
      trim: P.ashlarTrim,
    });
    steppedPier(stampRear, {
      center: pc,
      base: 0,
      spring: 84,
      half: 8,
      stone: P.stoneMain,
      trim: P.ashlarTrim,
    });
  }

  // 6. Projecting Stringcourse & Corbel Cornice along Roadway Level (y: 155..165)
  g.box(0, 160, zN - 6, 255, 165, zN - 1, P.ashlarTrim, 'ashlar');
  g.box(0, 160, zS + 1, 255, 165, zS + 6, P.ashlarTrim, 'ashlar');
  for (let x = 6; x <= 250; x += 12) {
    g.box(x - 2, 155, zN - 4, x + 2, 159, zN - 1, P.ashlarWarm, 'ashlar');
    g.box(x - 2, 155, zS + 1, x + 2, 159, zS + 4, P.ashlarWarm, 'ashlar');
  }

  // 7. Broad Cobble/Ashlar Roadway Deck at y = 164 (10.25m) + Raised Curb Walks
  // Main carriageway (z: 32..159 => 8.0m wide)
  g.box(0, 163, 32, 255, 164, 159, P.cobbleDeck, 'stone');
  // Subtle ashlar wheel-track bands along the carriageway
  g.box(0, 164, 62, 255, 164, 69, P.ashlarWarm, 'ashlar');
  g.box(0, 164, 122, 255, 164, 129, P.ashlarWarm, 'ashlar');
  // Raised stone pedestrian curb walks flanking the gutters (z: 16..23 & z: 168..175)
  g.box(0, 164, 16, 255, 166, 23, P.ashlarTrim, 'ashlar');
  g.box(0, 164, 168, 255, 166, 175, P.ashlarTrim, 'ashlar');

  // 8. Dry Rainwater Scupper Gutters (0.5m = 8 vox wide recessed channels along both curbs)
  // North gutter: z 24..31, South gutter: z 160..167, dry air down to y=160 (zero water voxels!)
  g.clearBox(0, 160, 24, 255, 166, 31);
  g.clearBox(0, 160, 160, 255, 166, 167);
  // Dressed stone gutter bed & inner curb lip
  g.box(0, 159, 24, 255, 159, 31, P.ashlarWarm, 'ashlar');
  g.box(0, 159, 160, 255, 159, 167, P.ashlarWarm, 'ashlar');
  // Periodic wrought-iron gutter drain grates
  for (const gx of [31, 63, 96, 128, 160, 192, 224]) {
    for (let dx = -3; dx <= 3; dx += 2) {
      g.box(gx + dx, 163, 25, gx + dx, 163, 30, P.ironDark, 'iron');
      g.box(gx + dx, 163, 161, gx + dx, 163, 166, P.ironDark, 'iron');
    }
  }

  // Side Stone Waterspout Outlets (dry drainage chutes projecting from north & south cornices)
  for (const sx of [31, 128, 224]) {
    // North waterspout (z: 4..23)
    g.box(sx - 3, 157, 4, sx + 3, 161, 23, P.ashlarTrim, 'ashlar');
    g.clearBox(sx - 1, 159, 4, sx + 1, 161, 24);
    // South waterspout (z: 168..187)
    g.box(sx - 3, 157, 168, sx + 3, 161, 187, P.ashlarTrim, 'ashlar');
    g.clearBox(sx - 1, 159, 167, sx + 1, 161, 187);
  }

  // 9. Carved Stone Balustrades along North (z: 11..17) and South (z: 174..180) peaking at y = 184 (11.5m)
  for (const [bz0, bz1] of [[11, 17], [174, 180]]) {
    // Lower balustrade plinth rail (y: 166..169)
    g.box(0, 166, bz0, 255, 169, bz1, P.ashlarWarm, 'ashlar');
    // Upper moulded coping handrail (y: 181..184 => 11.5m)
    g.box(0, 181, bz0 - 1, 255, 184, bz1 + 1, P.ashlarTrim, 'ashlar');
    // Carved hourglass stone balusters spaced every 8 voxels
    for (let x = 4; x < 252; x += 8) {
      const bzMid = Math.floor((bz0 + bz1) * 0.5);
      g.box(x - 1, 170, bzMid - 1, x + 1, 180, bzMid + 1, P.ashlarTrim, 'ashlar');
      g.box(x - 2, 173, bzMid - 2, x + 2, 176, bzMid + 2, P.ashlarWarm, 'ashlar');
    }
    // End & center stone newel posts
    for (const nx of [4, 128, 251]) {
      const nx0 = Math.max(0, nx - 4);
      const nx1 = Math.min(255, nx + 4);
      g.box(nx0, 166, bz0 - 1, nx1, 185, bz1 + 1, P.ashlarTrim, 'ashlar');
    }
  }

  // 10. Four Wrought-Iron & Brass Bridge Lantern Piers peaking at exact y = 191 (12.0m)
  for (const lx of pierCenters) {
    for (const lz of [14, 177]) {
      // Heavy ashlar pedestal rising above balustrade coping (y: 166..182)
      g.box(lx - 6, 166, lz - 5, lx + 6, 181, lz + 5, P.ashlarWarm, 'ashlar');
      g.box(lx - 7, 182, lz - 6, lx + 7, 183, lz + 6, P.ashlarTrim, 'ashlar');
      // Brass base collar (y: 184)
      g.box(lx - 4, 184, lz - 4, lx + 4, 184, lz + 4, P.brassGold, 'brass');
      // Wrought-iron corner lantern cage posts (y: 185..189)
      for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
          g.box(lx + dx, 185, lz + dz, lx + dx, 189, lz + dz, P.ironDark, 'iron');
        }
      }
      // Warm emissive_rune lantern core (y: 185..188)
      g.box(lx - 2, 185, lz - 2, lx + 2, 188, lz + 2, PAL.lanternGlow, 'emissive_rune');
      // Wrought-iron lantern roof hood & brass finial reaching exact y = 191 (12.0m)
      g.box(lx - 4, 189, lz - 4, lx + 4, 189, lz + 4, P.ironDark, 'iron');
      g.box(lx - 2, 190, lz - 2, lx + 2, 190, lz + 2, P.ironDark, 'iron');
      g.box(lx - 1, 191, lz - 1, lx + 1, 191, lz + 1, P.brassGold, 'brass');
    }
  }

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const grid = buildBridgeGrid(P);
  options.inspectGrid?.(grid, 'bridge_main_structure');
  const mainHandle = buildCraftAssetHandle(`${entryId}_main`, grid, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const localOffset = { x: 0, y: 0, z: 0 };
  const parts = [
    {
      name: 'bridge_main_structure',
      localOffset,
      isKinetic: false,
      bounds: mainHandle.bounds,
      stats: mainHandle.stats,
      handle: mainHandle,
    },
  ];

  const children = [
    {
      name: 'bridge_main_structure',
      position: localOffset,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      buffers: mainHandle.object3D.buffers || mainHandle.buffers,
      children: mainHandle.object3D.children || [],
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds: mainHandle.bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
    },
    dispose() {
      mainHandle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: mainHandle.bounds,
    stats: mainHandle.stats,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,12,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":4.8,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
