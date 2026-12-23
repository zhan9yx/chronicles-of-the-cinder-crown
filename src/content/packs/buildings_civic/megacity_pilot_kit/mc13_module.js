/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc13_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-13
 * Colossal Terrace Blind-Arcade Retaining Wall (巨型台地盲拱挡墙).
 *
 * Nominal size: 16m (W) x 6m (D) x 24m (H), Tier 2..4 Terrace Retaining Bastion.
 * Two seamless 0.0625m sub-parts (256 x 192 x 96 each):
 *   1. retaining_wall_lower (y: 0..12m): battered plinth, dry recessed stormwater
 *      culvert with iron grate (closedShell: true, initialMass: 0, zero water),
 *      and monumental 2-bay lower blind arcade with massive steppedPier buttresses.
 *   2. retaining_wall_upper (y: 12..24m): projecting mid-level cornice, rhythmic
 *      4-bay (4m pitch) upper blind arcade, corbelled machicolation parapet,
 *      crenellated terrace balustrade, and 3 brass/iron lantern piers at y = 24.0m.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc13_colossal_blind_arcade_retaining_wall';
export const kitId = 'MC-13';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 3 Warm Limestone/Sandstone Ashlar + Weathered Plinth Palette
const PAL = Object.freeze({
  plinthDark: 0x6c655c,
  plinthMid: 0x7e766b,
  ashlarMain: 0xb0a38e,
  ashlarWarm: 0xbcb09a,
  ashlarLight: 0xc8bba4,
  nicheBack: 0x8f8473,
  mortarDark: 0x5c554c,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  lanternGlow: 0xffd27a,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_retaining_wall_storm_culvert',
      closedShell: true,
      initialMass: 0,
      capacityL: 18000,
      spillRimY: 2.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['upper_terrace_drain_in', 'lower_weir_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zones: Object.freeze(['Zone D', 'Zone E']),
  landmarkSlots: Object.freeze(['L15', 'L16']),
  tierRange: Object.freeze(['Tier 2', 'Tier 3', 'Tier 4']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 6, height: 24 }),
  origin: 'bottom_center',
  lowerArcadeBays: 2,
  upperArcadeBays: 4,
  subParts: Object.freeze(['retaining_wall_lower', 'retaining_wall_upper']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_storm_culvert_drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_parapet_beacon_center',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 22.0625, z: 1.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 23.5, z: 2.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 22.0625, z: 1.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_upper_terrace_overlook',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 22.0625, z: -3.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 22.0625, z: -1.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 22.0625, z: -3.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc13_storm_culvert_drain',
      kind: 'water',
      socket: 'sock_storm_culvert_drain',
      at: Object.freeze([0, 0.5, 2.8]),
    }),
    Object.freeze({
      id: 'mc13_parapet_beacon_center',
      kind: 'light',
      socket: 'sock_parapet_beacon_center',
      at: Object.freeze([0, 23.5, 2.625]),
    }),
    Object.freeze({
      id: 'mc13_upper_terrace_overlook',
      kind: 'clue',
      socket: 'sock_upper_terrace_overlook',
      at: Object.freeze([0, 22.0625, -1.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '巨型台地盲拱挡墙',
  nameEn: 'Colossal Terrace Blind-Arcade Retaining Wall',
  tierRange: Object.freeze(['Tier 2', 'Tier 3', 'Tier 4']),
  nominalSizeM: Object.freeze([16, 6, 24]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'weathered_battered_plinth_and_retaining_core', baseHex: '#6c655c', midHex: '#7e766b' }),
    ashlar: Object.freeze({ role: 'warm_dressed_limestone_blind_arcades_and_parapet', baseHex: '#b0a38e', trimHex: '#c8bba4' }),
    iron: Object.freeze({ role: 'forged_storm_culvert_grates_and_lantern_cages', baseHex: '#2f343a' }),
    brass: Object.freeze({ role: 'terrace_lantern_collars_and_finials', baseHex: '#b58d46' }),
    emissive_rune: Object.freeze({ role: 'terrace_parapet_beacon_lanterns', baseHex: '#ffd27a' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_west_wall_seam', side: 'west', position: Object.freeze({ x: -8, y: 0, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 24 }),
    Object.freeze({ id: 'mate_east_wall_seam', side: 'east', position: Object.freeze({ x: 8, y: 0, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 24 }),
    Object.freeze({ id: 'mate_upper_terrace_back', side: 'north', position: Object.freeze({ x: 0, y: 22, z: -3 }), normal: Object.freeze([0, 0, -1]), spanM: 16 }),
    Object.freeze({ id: 'mate_lower_plaza_front', side: 'south', position: Object.freeze({ x: 0, y: 0, z: 3 }), normal: Object.freeze([0, 0, 1]), spanM: 16 }),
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
    plinthDark: paint('ashlar', PAL.plinthDark, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }),
    plinthDarkSide: paint('ashlar', PAL.plinthDark, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.05 }),
    plinthMid: paint('ashlar', PAL.plinthMid, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }),
    plinthMidSide: paint('ashlar', PAL.plinthMid, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.05 }),
    ashlarMain: paint('ashlar', PAL.ashlarMain, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.055 }),
    ashlarMainSide: paint('ashlar', PAL.ashlarMain, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.055 }),
    ashlarWarm: paint('ashlar', PAL.ashlarWarm, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }),
    ashlarWarmSide: paint('ashlar', PAL.ashlarWarm, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.05 }),
    ashlarWarmDeck: paint('ashlar', PAL.ashlarWarm, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.045 }),
    ashlarLight: paint('ashlar', PAL.ashlarLight, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.045 }),
    ashlarLightSide: paint('ashlar', PAL.ashlarLight, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.045 }),
    nicheBack: paint('ashlar', PAL.nicheBack, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.05 }),
    nicheBackSide: paint('ashlar', PAL.nicheBack, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.05 }),
    ironDark: paint('metal', PAL.ironDark),
    brassGold: paint('metal', PAL.brassGold),
  };
}

/**
 * Paint a solid masonry volume with a fast flat-filled occluded core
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
 * Part 1: retaining_wall_lower (16m x 12m x 6m = 256 x 192 x 96, localOffset y = 0).
 * Touches x in [0..255], y in [0..191], z in [0..95] for exact bottom-center alignment.
 */
function buildLowerRetainingWall(P, options) {
  const g = new VoxelCraftGrid(256, 192, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Heavy Battered Weathered-Stone Plinth (y: 0..64 => 0..4.0m)
  paintMasonryBlock(g, 0, 0, 0, 255, 22, 95, P.plinthDark, PAL.plinthDark, 'stone', 5);
  paintMasonryBlock(g, 0, 23, 0, 255, 44, 90, P.plinthDark, PAL.plinthDark, 'stone', 5);
  paintMasonryBlock(g, 0, 45, 0, 255, 61, 86, P.plinthMid, PAL.plinthMid, 'stone', 5);
  // Dressed ashlar water-table plinth cap (y: 62..66)
  g.box(0, 62, 82, 255, 66, 89, P.ashlarLight, 'ashlar');

  // 2. Main Lower Retaining Wall Mass (y: 65..191 => 4.0..12.0m, wall face at z = 83)
  paintMasonryBlock(g, 0, 65, 0, 255, 191, 83, P.ashlarMain, PAL.ashlarMain, 'ashlar', 5);

  // 3. Recessed Dry Arched Stormwater Drainage Culvert (closedShell: true, initialMass: 0)
  // Centered at x = 128, y: 4..44, recessed into plinth to z = 54, dry stone apron out to z = 95
  const culvCx = 128;
  const culvSpring = 24;
  const culvR = 18;
  const culvR2 = culvR * culvR;
  for (let x = culvCx - culvR; x <= culvCx + culvR; x += 1) {
    const dx = x - culvCx;
    const archTop = culvSpring + Math.floor(Math.sqrt(Math.max(0, culvR2 - dx * dx)));
    g.clearBox(x, 5, 56, x, archTop, 95);
    // Dry stone interior lining (solid closed shell)
    g.box(x, 0, 56, x, 4, 95, P.plinthDark, 'stone');
    g.box(x, 5, 54, x, archTop, 55, P.plinthDark, 'stone');
  }
  // Sloped stone culvert apron curbs flanking the outfall (z: 86..95)
  g.box(culvCx - culvR - 5, 0, 86, culvCx - culvR - 1, 14, 95, P.plinthMid, 'stone');
  g.box(culvCx + culvR + 1, 0, 86, culvCx + culvR + 5, 14, 95, P.plinthMid, 'stone');
  // Forged wrought-iron culvert grate bars at z = 84..85
  for (let x = culvCx - culvR + 3; x <= culvCx + culvR - 3; x += 5) {
    const dx = x - culvCx;
    const archTop = culvSpring + Math.floor(Math.sqrt(Math.max(0, culvR2 - dx * dx)));
    g.box(x, 5, 84, x + 1, archTop - 1, 85, P.ironDark, 'iron');
  }
  for (const gy of [14, 26, 36]) {
    const halfSpan = gy <= culvSpring ? culvR : Math.floor(Math.sqrt(Math.max(0, culvR2 - (gy - culvSpring) ** 2)));
    if (halfSpan > 2) {
      g.box(culvCx - halfSpan, gy, 84, culvCx + halfSpan, gy + 1, 85, P.ironDark, 'iron');
    }
  }
  // Culvert surround archRing via wallFrame on plinth plane z = 86
  const plinthFrontRaw = wallFrame(g, 'front', 86);
  const stampPlinth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => plinthFrontRaw(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampPlinth, {
    center: culvCx,
    spring: culvSpring,
    radius: culvR,
    thickness: 5,
    depth: 4,
    stone: P.ashlarWarm,
    joint: PAL.mortarDark,
    key: P.ashlarLight,
  });

  // 4. Lower Monumental 2-Bay Blind Arcade (y: 67..191) via wallFrame + archRing + steppedPier
  const frontRaw = wallFrame(g, 'front', 83);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);

  const lowerArchCenters = [64, 192];
  const lowerSpring = 136;
  const lowerR = 40;
  const lowerR2 = lowerR * lowerR;

  for (const cx of lowerArchCenters) {
    // Recess blind arcade niche 13 voxels deep (z: 71..83) with painted backing stone at z=68..70
    for (let x = cx - lowerR; x <= cx + lowerR; x += 1) {
      const dx = x - cx;
      const topY = lowerSpring + Math.floor(Math.sqrt(Math.max(0, lowerR2 - dx * dx)));
      g.clearBox(x, 67, 71, x, topY, 83);
      g.box(x, 67, 68, x, topY, 70, P.nicheBack, 'ashlar');
    }
    // Moulded impost belt inside the blind arch niche
    g.box(cx - lowerR, lowerSpring - 2, 70, cx + lowerR, lowerSpring + 1, 73, P.ashlarLight, 'ashlar');
    // Subtle recessed vertical stone relief ribs inside the niche
    for (const rx of [cx - 18, cx, cx + 18]) {
      g.box(rx - 1, 67, 71, rx + 1, lowerSpring - 3, 72, P.ashlarWarm, 'ashlar');
    }

    archRing(stampFront, {
      center: cx,
      spring: lowerSpring,
      radius: lowerR,
      thickness: 8,
      depth: 5,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarLight,
    });
  }

  // 3 Massive steppedPier buttresses flanking and dividing the twin grand arches
  for (const pc of [12, 128, 243]) {
    steppedPier(stampFront, {
      center: pc,
      base: 64,
      spring: 184,
      half: 8,
      stone: P.ashlarMain,
      trim: P.ashlarLight,
    });
  }

  // Continuous upper frieze band at y = 185..191 meeting retaining_wall_upper
  g.box(0, 185, 80, 255, 191, 89, P.ashlarWarm, 'ashlar');

  // 5. SIDE FLANK ARTICULATION (-X and +X): wrap plinth cap, pilasters & recessed blind arch bay
  for (const isRight of [false, true]) {
    const face = isRight ? 'right' : 'left';
    const xOuter = isRight ? 255 : 0;
    const xIn = isRight ? 249 : 6;
    const xMin = Math.min(xOuter, xIn);
    const xMax = Math.max(xOuter, xIn);

    // Repaint plinth flank shells with orthogonal zy masonry (zero barcode striping)
    g.box(xOuter, 0, 0, xOuter, 22, 95, P.plinthDarkSide, 'stone');
    g.box(xOuter, 23, 0, xOuter, 44, 90, P.plinthDarkSide, 'stone');
    g.box(xOuter, 45, 0, xOuter, 61, 86, P.plinthMidSide, 'stone');
    // Dressed water-table plinth cap wrapping down both sides
    g.box(xMin, 62, 0, xMax, 66, 86, P.ashlarLightSide, 'ashlar');

    // Repaint corner return piers with orthogonal zy ashlar
    g.box(xOuter, 67, 0, xOuter, 184, 17, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 67, 65, xOuter, 184, 83, P.ashlarMainSide, 'ashlar');
    // Stepped ashlar trim bands on corner return piers
    for (const ty of [67, 134, 182]) {
      g.box(xMin, ty, 0, xMax, ty + 2, 19, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 63, xMax, ty + 2, 83, P.ashlarLightSide, 'ashlar');
    }

    // Carved 3D recessed blind-arch relief bay (z: 20..62, y: 67..174)
    const sideCx = 41;
    const sideSpring = 136;
    const sideR = 21;
    const sideR2 = sideR * sideR;
    const xClear0 = isRight ? 250 : 0;
    const xClear1 = isRight ? 255 : 5;
    const xBack = isRight ? 249 : 6;
    for (let z = sideCx - sideR; z <= sideCx + sideR; z += 1) {
      const dz = z - sideCx;
      const topY = sideSpring + Math.floor(Math.sqrt(Math.max(0, sideR2 - dz * dz)));
      g.clearBox(xClear0, 67, z, xClear1, topY, z);
      g.box(xBack, 67, z, xBack, topY, z, P.nicheBackSide, 'ashlar');
    }
    // Moulded sill, impost belt, and central vertical stone rib inside side niche
    g.box(isRight ? 250 : 3, 67, 20, isRight ? 252 : 5, 69, 62, P.ashlarLightSide, 'ashlar');
    g.box(isRight ? 250 : 3, sideSpring - 2, 20, isRight ? 252 : 5, sideSpring + 1, 62, P.ashlarLightSide, 'ashlar');
    g.box(isRight ? 250 : 3, 70, 40, isRight ? 252 : 5, sideSpring - 3, 42, P.ashlarWarmSide, 'ashlar');

    // Side archRing framed onto the flank plane (offset by 4 so crown stays inside [0..255])
    const sideRaw = wallFrame(g, face, isRight ? 251 : 4);
    const stampSide = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => sideRaw(u0, v0, d0, u1, v1, d1, color, key);
    archRing(stampSide, {
      center: sideCx,
      spring: sideSpring,
      radius: sideR,
      thickness: 5,
      depth: 3,
      stone: P.ashlarWarmSide,
      joint: PAL.mortarDark,
      key: P.ashlarLightSide,
    });

    // Side upper frieze wrap (y: 185..191)
    g.box(xOuter, 185, 0, xOuter, 191, 86, P.ashlarWarmSide, 'ashlar');
    // Subtle dark shadow groove directly under frieze
    g.box(xOuter, 183, 18, xOuter, 184, 64, P.nicheBackSide, 'ashlar');
  }

  // 6. BACK (-Z) WALL ARTICULATION: 5 counterfort buttresses & 4 recessed masonry bays
  // Wrap water-table plinth cap across the entire rear wall
  g.box(0, 62, 0, 255, 66, 6, P.ashlarLight, 'ashlar');
  // Subtle battered plinth rustication panels between rear buttresses
  const rearButtresses = [[0, 16], [58, 74], [120, 136], [182, 198], [239, 255]];
  for (let i = 0; i < rearButtresses.length - 1; i += 1) {
    const b0 = rearButtresses[i][1] + 1;
    const b1 = rearButtresses[i + 1][0] - 1;
    // Lower plinth recessed panel
    g.clearBox(b0, 18, 0, b1, 59, 3);
    g.box(b0, 18, 4, b1, 59, 5, P.plinthDark, 'stone');
    g.box(b0, 38, 2, b1, 41, 4, P.plinthMid, 'stone');
    // Tall recessed rear masonry bay (z: 0..5 carved back to z = 6)
    g.clearBox(b0, 67, 0, b1, 183, 5);
    g.box(b0, 67, 6, b1, 183, 7, P.nicheBack, 'ashlar');
    // Horizontal masonry courses & impost belt inside each rear bay
    g.box(b0, 67, 2, b1, 70, 5, P.ashlarWarm, 'ashlar');
    g.box(b0, 118, 2, b1, 122, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 162, 3, b1, 165, 5, P.ashlarWarm, 'ashlar');
    // Twin vertical relieving pilasters inside wider lower rear bays
    const mid = Math.floor((b0 + b1) / 2);
    g.box(mid - 2, 71, 4, mid + 2, 161, 5, P.ashlarMain, 'ashlar');
  }
  // Stepped stone caps & mid-belts on the 5 rear counterfort buttresses
  for (const [bx0, bx1] of rearButtresses) {
    g.box(bx0, 0, 0, bx1, 61, 3, P.plinthMid, 'stone');
    g.box(bx0, 62, 0, bx1, 66, 3, P.ashlarLight, 'ashlar');
    g.box(bx0, 67, 0, bx1, 184, 3, P.ashlarMain, 'ashlar');
    g.box(bx0, 118, 0, bx1, 122, 2, P.ashlarLight, 'ashlar');
    g.box(bx0, 182, 0, bx1, 184, 2, P.ashlarLight, 'ashlar');
  }
  // Rear upper frieze wrap (y: 185..191)
  g.box(0, 185, 0, 255, 191, 6, P.ashlarWarm, 'ashlar');

  options.inspectGrid?.(g, 'retaining_wall_lower');
  return buildCraftAssetHandle(`${entryId}_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Part 2: retaining_wall_upper (16m x 12m x 6m = 256 x 192 x 96, localOffset y = 12).
 * Touches x in [0..255], y in [0..191], z in [0..95] for exact alignment with lower part.
 */
function buildUpperRetainingWall(P, options) {
  const g = new VoxelCraftGrid(256, 192, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Mid-Level Projecting Stringcourse Cornice (y: 0..11 => 12.0..12.75m, reaches z = 95)
  paintMasonryBlock(g, 0, 0, 0, 255, 11, 84, P.ashlarWarm, PAL.ashlarWarm, 'ashlar', 4);
  g.box(0, 4, 84, 255, 11, 95, P.ashlarLight, 'ashlar');
  for (let x = 6; x <= 250; x += 12) {
    g.box(x - 2, 0, 84, x + 2, 3, 92, P.ashlarWarm, 'ashlar');
  }

  // 2. Upper Retaining Wall Core (y: 12..161 => 12.75..22.06m, facade plane at z = 83)
  paintMasonryBlock(g, 0, 12, 0, 255, 161, 83, P.ashlarMain, PAL.ashlarMain, 'ashlar', 5);

  // 3. Rhythmic 4-Bay (4m pitch) Upper Blind Arcade via wallFrame + archRing + steppedPier
  const frontRaw = wallFrame(g, 'front', 83);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);

  const upperArchCenters = [32, 96, 160, 224];
  const upperSpring = 110;
  const upperR = 20;
  const upperR2 = upperR * upperR;

  for (const cx of upperArchCenters) {
    // Recess 4m-bay blind arch niche 11 voxels deep (z: 73..83)
    for (let x = cx - upperR; x <= cx + upperR; x += 1) {
      const dx = x - cx;
      const topY = upperSpring + Math.floor(Math.sqrt(Math.max(0, upperR2 - dx * dx)));
      g.clearBox(x, 14, 73, x, topY, 83);
      g.box(x, 14, 70, x, topY, 72, P.nicheBack, 'ashlar');
    }
    // Lower sill & mid-height carved stone medallion/impost bar
    g.box(cx - upperR, 12, 72, cx + upperR, 15, 83, P.ashlarLight, 'ashlar');
    g.box(cx - upperR, upperSpring - 2, 72, cx + upperR, upperSpring, 75, P.ashlarLight, 'ashlar');
    // Central vertical mullion flute inside blind niche
    g.box(cx - 1, 16, 72, cx + 1, upperSpring - 3, 74, P.ashlarWarm, 'ashlar');

    archRing(stampFront, {
      center: cx,
      spring: upperSpring,
      radius: upperR,
      thickness: 5,
      depth: 4,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarLight,
    });
  }

  // 5 steppedPier pilasters dividing the 4 bays (x = 6, 64, 128, 192, 249)
  for (const pc of [6, 64, 128, 192, 249]) {
    steppedPier(stampFront, {
      center: pc,
      base: 12,
      spring: 140,
      half: 4,
      stone: P.ashlarMain,
      trim: P.ashlarLight,
    });
  }

  // 4. Corbelled Machicolation Parapet (y: 144..161 => 21.0..22.06m, projecting to z = 95)
  g.box(0, 156, 84, 255, 161, 95, P.ashlarLight, 'ashlar');
  for (let x = 6; x <= 250; x += 12) {
    g.box(x - 2, 152, 84, x + 2, 155, 93, P.ashlarLight, 'ashlar');
    g.box(x - 2, 148, 84, x + 2, 151, 90, P.ashlarWarm, 'ashlar');
    g.box(x - 2, 144, 84, x + 2, 147, 87, P.ashlarMain, 'ashlar');
  }

  // Upper terrace walkway paving flush at y = 161 (z: 0..84) with orthogonal xz slabs
  g.box(0, 159, 0, 255, 161, 84, P.ashlarWarmDeck, 'ashlar');

  // 5. Upper Terrace Crenellated Balustrade (y: 162..181 => 22.125..23.31m, z: 85..95)
  g.box(0, 162, 85, 255, 166, 95, P.ashlarWarm, 'ashlar');
  for (let x = 0; x < 256; x += 24) {
    const m0 = x;
    const m1 = Math.min(255, x + 13);
    // Solid crenellated merlon
    g.box(m0, 167, 86, m1, 179, 95, P.ashlarMain, 'ashlar');
    g.box(m0, 180, 85, m1, 181, 95, P.ashlarLight, 'ashlar');
    // Baluster embrasure between merlons
    const e0 = m1 + 1;
    const e1 = Math.min(255, x + 23);
    if (e0 < e1) {
      g.box(e0, 175, 86, e1, 177, 94, P.ashlarLight, 'ashlar');
      for (let bx = e0 + 2; bx <= e1 - 2; bx += 4) {
        g.box(bx, 167, 88, bx + 1, 174, 92, P.ashlarLight, 'ashlar');
      }
    }
  }

  // 6. Three Corner & Center Lantern Piers peaking at exact y = 191 (24.0m total height)
  for (const lx of [10, 128, 245]) {
    const lz = 90;
    g.box(lx - 5, 162, lz - 5, lx + 5, 179, lz + 5, P.ashlarWarm, 'ashlar');
    g.box(lx - 6, 180, lz - 5, lx + 6, 181, lz + 5, P.ashlarLight, 'ashlar');
    g.box(lx - 4, 182, lz - 4, lx + 4, 182, lz + 4, P.brassGold, 'brass');
    // Wrought-iron lantern cage posts
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        g.box(lx + dx, 183, lz + dz, lx + dx, 188, lz + dz, P.ironDark, 'iron');
      }
    }
    // Emissive harbor/terrace lantern core
    g.box(lx - 2, 183, lz - 2, lx + 2, 187, lz + 2, PAL.lanternGlow, 'emissive_rune');
    // Iron hood & brass finial reaching exact y = 191 (24.0m)
    g.box(lx - 4, 188, lz - 4, lx + 4, 189, lz + 4, P.ironDark, 'iron');
    g.box(lx - 2, 190, lz - 2, lx + 2, 190, lz + 2, P.ironDark, 'iron');
    g.box(lx - 1, 191, lz - 1, lx + 1, 191, lz + 1, P.brassGold, 'brass');
  }

  // 7. UPPER SIDE FLANK ARTICULATION (-X and +X): twin recessed relief bays + pilasters + cornice return
  for (const isRight of [false, true]) {
    const face = isRight ? 'right' : 'left';
    const xOuter = isRight ? 255 : 0;
    const xIn = isRight ? 249 : 6;
    const xMin = Math.min(xOuter, xIn);
    const xMax = Math.max(xOuter, xIn);

    // Mid-level projecting stringcourse cornice wrapped down both sides
    g.box(xMin, 0, 0, xMax, 3, 86, P.ashlarWarmSide, 'ashlar');
    g.box(xMin, 4, 0, xMax, 11, 95, P.ashlarLightSide, 'ashlar');
    // Corner return piers and central flank pilaster painted with orthogonal zy ashlar
    g.box(xOuter, 12, 0, xOuter, 143, 13, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 12, 37, xOuter, 143, 47, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 12, 71, xOuter, 143, 83, P.ashlarMainSide, 'ashlar');
    for (const ty of [12, 108, 140]) {
      g.box(xMin, ty, 0, xMax, ty + 2, 14, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 36, xMax, ty + 2, 48, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 70, xMax, ty + 2, 83, P.ashlarLightSide, 'ashlar');
    }

    // Twin carved recessed vertical flank bays (z: 15..35 and z: 49..69)
    const xClear0 = isRight ? 250 : 0;
    const xClear1 = isRight ? 255 : 5;
    const xBack = isRight ? 249 : 6;
    const sideRaw = wallFrame(g, face, isRight ? 251 : 4);
    const stampSide = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => sideRaw(u0, v0, d0, u1, v1, d1, color, key);

    for (const scz of [25, 59]) {
      const sr = 10;
      const sr2 = sr * sr;
      const sSpring = 110;
      for (let z = scz - sr; z <= scz + sr; z += 1) {
        const dz = z - scz;
        const topY = sSpring + Math.floor(Math.sqrt(Math.max(0, sr2 - dz * dz)));
        g.clearBox(xClear0, 14, z, xClear1, topY, z);
        g.box(xBack, 14, z, xBack, topY, z, P.nicheBackSide, 'ashlar');
      }
      g.box(isRight ? 250 : 3, 12, scz - sr, isRight ? 252 : 5, 15, scz + sr, P.ashlarLightSide, 'ashlar');
      g.box(isRight ? 250 : 3, sSpring - 2, scz - sr, isRight ? 252 : 5, sSpring, scz + sr, P.ashlarLightSide, 'ashlar');
      archRing(stampSide, {
        center: scz,
        spring: sSpring,
        radius: sr,
        thickness: 3,
        depth: 3,
        stone: P.ashlarWarmSide,
        joint: PAL.mortarDark,
        key: P.ashlarLightSide,
      });
    }

    // Corbelled machicolation parapet wrap along both side flanks
    g.box(xMin, 156, 0, xMax, 161, 95, P.ashlarLightSide, 'ashlar');
    for (let z = 6; z <= 78; z += 12) {
      g.box(xOuter, 152, z - 2, xOuter, 155, z + 2, P.ashlarLightSide, 'ashlar');
      g.box(xOuter, 148, z - 2, xOuter, 151, z + 2, P.ashlarWarmSide, 'ashlar');
      g.box(xOuter, 144, z - 2, xOuter, 147, z + 2, P.ashlarMainSide, 'ashlar');
    }

    // Side return parapet walls connecting front crenellation to rear parapet (z: 8..84)
    g.box(xMin, 162, 8, xMax, 173, 84, P.ashlarMainSide, 'ashlar');
    g.box(xMin, 174, 8, xMax, 176, 84, P.ashlarLightSide, 'ashlar');
    // Intermediate side parapet pier cap
    g.box(xMin, 162, 37, xMax, 178, 47, P.ashlarWarmSide, 'ashlar');
    g.box(xMin, 179, 36, xMax, 180, 48, P.ashlarLightSide, 'ashlar');
  }

  // 8. UPPER BACK (-Z) WALL ARTICULATION: counterfort pilasters + recessed masonry bays
  const rearButtresses = [[0, 16], [58, 74], [120, 136], [182, 198], [239, 255]];
  // Mid-level stringcourse wrapping continuously across the rear wall
  g.box(0, 0, 0, 255, 3, 6, P.ashlarWarm, 'ashlar');
  g.box(0, 4, 0, 255, 11, 6, P.ashlarLight, 'ashlar');
  // 4 recessed rear masonry bays
  for (let i = 0; i < rearButtresses.length - 1; i += 1) {
    const b0 = rearButtresses[i][1] + 1;
    const b1 = rearButtresses[i + 1][0] - 1;
    g.clearBox(b0, 12, 0, b1, 143, 5);
    g.box(b0, 12, 6, b1, 143, 7, P.nicheBack, 'ashlar');
    // Crisp sill, mid-height stringcourse, and upper frieze band inside each bay
    g.box(b0, 12, 2, b1, 15, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 76, 2, b1, 80, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 138, 2, b1, 143, 5, P.ashlarWarm, 'ashlar');
    // Vertical relieving pilaster dividing each rear bay
    const mid = Math.floor((b0 + b1) / 2);
    g.box(mid - 2, 16, 4, mid + 2, 137, 5, P.ashlarMain, 'ashlar');
  }
  // 5 matching upper counterfort pilasters aligned over lower buttresses
  for (const [bx0, bx1] of rearButtresses) {
    g.box(bx0, 12, 0, bx1, 143, 3, P.ashlarMain, 'ashlar');
    g.box(bx0, 76, 0, bx1, 80, 2, P.ashlarLight, 'ashlar');
    g.box(bx0, 140, 0, bx1, 143, 2, P.ashlarLight, 'ashlar');
  }
  // Rear upper corbelled frieze (y: 144..161)
  g.box(0, 156, 0, 255, 161, 6, P.ashlarLight, 'ashlar');
  for (let x = 8; x <= 248; x += 12) {
    g.box(x - 2, 150, 0, x + 2, 155, 4, P.ashlarWarm, 'ashlar');
  }

  // 9. REAR TOP DECK PARAPET & STEPPED STONE COPING (z: 0..8, y: 162..180)
  g.box(0, 162, 0, 255, 172, 7, P.ashlarMain, 'ashlar');
  // Stepped projecting coping stones along the entire rear parapet rim
  g.box(0, 173, 0, 255, 174, 8, P.ashlarWarm, 'ashlar');
  g.box(0, 175, 1, 255, 176, 7, P.ashlarLight, 'ashlar');
  // 5 raised stepped parapet piers aligned over the rear counterfort buttresses
  for (const [bx0, bx1] of rearButtresses) {
    g.box(bx0, 162, 0, bx1, 177, 8, P.ashlarWarm, 'ashlar');
    g.box(bx0, 178, 0, bx1, 180, 9, P.ashlarLight, 'ashlar');
  }

  options.inspectGrid?.(g, 'retaining_wall_upper');
  return buildCraftAssetHandle(`${entryId}_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const ox = part.localOffset.x;
    const oy = part.localOffset.y;
    const oz = part.localOffset.z;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }

  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();

  const lowerHandle = buildLowerRetainingWall(P, options);
  const upperHandle = buildUpperRetainingWall(P, options);

  const specs = [
    { name: 'retaining_wall_lower', localOffset: { x: 0, y: 0, z: 0 }, handle: lowerHandle },
    { name: 'retaining_wall_upper', localOffset: { x: 0, y: 12, z: 0 }, handle: upperHandle },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,24,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":2.4,"floorY":0,"ceiling":20.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
