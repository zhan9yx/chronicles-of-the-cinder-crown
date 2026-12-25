/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc13_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-13
 * Colossal Terrace Blind-Arcade Retaining Wall (巨型台地盲拱挡墙).
 *
 * Nominal size: 16m (W) x 6m (D) x 24m (H), Tier 2..4 Terrace Retaining Bastion.
 * Two seamless 0.0625m sub-parts (256 x 192 x 96 each):
 *   1. retaining_wall_lower (y: 0..12m): heavy battered rusticated plinth sockle,
 *      stepped projecting buttresses at 4.0m (<= 6.0m) rhythm, dry recessed stormwater
 *      culvert with iron portcullis grate (`closedShell: true`, `initialMass: 0`, zero water),
 *      monumental lower blind relieving arches subdivided into twin sub-arches with
 *      carved voussoirs, keystones, tympanum rosette medallions, sculpted weep-hole
 *      drainage scuppers with physical-cause damp patina beneath.
 *   2. retaining_wall_upper (y: 12..24m): projecting mid-level cornice with drainage
 *      scuppers, rhythmic 4-bay (4.0m pitch) upper blind arcade with compound archivolts
 *      and alternating quoins, corbelled machicolation parapet with mini-arches, moulded
 *      coping merlons, integrated stone terrace planter niches with cascading foliage,
 *      and 3 brass/iron harbor lantern piers peaking at y = 24.0m.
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
  'foliage',
  'soil',
  'emissive_rune',
]);

// Tier 3 Warm Limestone/Sandstone Ashlar + Weathered Plinth & Cause-Driven Damp Patina Palette
const PAL = Object.freeze({
  plinthWet: 0x4f4b44,
  plinthDark: 0x676158,
  plinthMid: 0x7b7368,
  ashlarMain: 0xb0a38e,
  ashlarWarm: 0xbdb19b,
  ashlarLight: 0xcabca5,
  ashlarDamp: 0x7a7467,
  ashlarDampDeep: 0x5c5b50,
  nicheBack: 0x8b806f,
  mortarDark: 0x595249,
  ironDark: 0x2d3238,
  brassGold: 0xb99148,
  soilDark: 0x483728,
  mossDark: 0x3b5835,
  mossMid: 0x4e7041,
  ivyBright: 0x5d8449,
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
  buttressPitchM: 4.0,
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

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 6.0,
  storeyHeightsM: Object.freeze([4.0, 8.0, 10.0625, 1.9375]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 12.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 3.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'stepped_buttress_arcade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'terrace_back',
      planeCoordM: -3.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'counterfort_retaining_back',
    }),
    Object.freeze({
      side: 'left',
      kind: 'retaining_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'stepped_buttress_seam',
    }),
    Object.freeze({
      side: 'right',
      kind: 'retaining_seam',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'stepped_buttress_seam',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_storm_culvert_drain',
      portId: 'mc13_storm_culvert_drain',
      role: 'dry_storm_culvert_outfall',
      at: Object.freeze([0.0, 0.5, 2.8]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.25,
      clearHeightM: 2.5,
      thresholdY: 0.3125,
    }),
    Object.freeze({
      socketId: 'sock_upper_terrace_overlook',
      portId: 'mc13_upper_terrace_overlook',
      role: 'upper_terrace_promenade_access',
      at: Object.freeze([0.0, 22.0625, -1.5]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 16.0,
      clearHeightM: 4.0,
      thresholdY: 22.0625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_retaining_bastion_base',
      minX: -8.0,
      maxX: 8.0,
      minZ: -3.0,
      maxZ: 3.0,
      baseY: 0.0,
      topY: 4.0,
      profile: 'battered_retaining_sockle',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'battered_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_battered_harbor_rubble_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 4.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'blind_arcade_ashlar_tiers',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([4.125, 22.0625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'terrace_parapet_coping',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_carved_parapet_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([22.0625, 24.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_parapet_beacon_west', kind: 'lantern', at: Object.freeze([-7.375, 23.5, 2.625]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0625 }),
    Object.freeze({ id: 'fix_parapet_beacon_center', kind: 'lantern', at: Object.freeze([0.0, 23.5, 2.625]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0625 }),
    Object.freeze({ id: 'fix_parapet_beacon_east', kind: 'lantern', at: Object.freeze([7.375, 23.5, 2.625]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0625 }),
    Object.freeze({ id: 'fix_weep_scupper_lower_w1', kind: 'drain_scupper', at: Object.freeze([-5.75, 3.8125, 2.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_weep_scupper_lower_e1', kind: 'drain_scupper', at: Object.freeze([5.75, 3.8125, 2.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_parapet_planter_w1', kind: 'planter_niche', at: Object.freeze([-6.0, 22.5, 2.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 22.0625 }),
    Object.freeze({ id: 'fix_parapet_planter_e1', kind: 'planter_niche', at: Object.freeze([6.0, 22.5, 2.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 22.0625 }),
  ]),
});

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
    stone: Object.freeze({ role: 'weathered_battered_plinth_and_retaining_core', baseHex: '#676158', midHex: '#7b7368' }),
    ashlar: Object.freeze({ role: 'warm_dressed_limestone_blind_arcades_and_parapet', baseHex: '#b0a38e', trimHex: '#cabca5' }),
    iron: Object.freeze({ role: 'forged_storm_culvert_grates_scuppers_and_lantern_cages', baseHex: '#2d3238' }),
    brass: Object.freeze({ role: 'terrace_lantern_collars_and_finials', baseHex: '#b99148' }),
    foliage: Object.freeze({ role: 'terrace_planter_cascading_ivy_and_scupper_moss', baseHex: '#4e7041' }),
    soil: Object.freeze({ role: 'terrace_parapet_planter_niche_earth', baseHex: '#483728' }),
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
  frontageSpec,
});

export const spec = moduleMeta;

function makePainters() {
  return {
    plinthWet: paint('ashlar', PAL.plinthWet, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.045 }),
    plinthWetSide: paint('ashlar', PAL.plinthWet, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.045 }),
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
    ashlarDamp: paint('ashlar', PAL.ashlarDamp, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.04 }),
    ashlarDampDeep: paint('ashlar', PAL.ashlarDampDeep, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.035 }),
    nicheBack: paint('ashlar', PAL.nicheBack, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.05 }),
    nicheBackSide: paint('ashlar', PAL.nicheBack, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.05 }),
    ironDark: paint('metal', PAL.ironDark),
    brassGold: paint('metal', PAL.brassGold),
    soilDark: paint('ashlar', PAL.soilDark, { mortar: false, variance: 0.03 }),
    mossDark: paint('fur', PAL.mossDark),
    mossMid: paint('fur', PAL.mossMid),
    ivyBright: paint('fur', PAL.ivyBright),
  };
}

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
 * Sculpt a carved stone weep-hole / drainage scupper with recessed iron outfall trough
 * and cause-driven tapering vertical damp patina streak directly underneath (zero random confetti).
 */
function addDrainageScupper(g, cx, ySpout, zFace, streakDrop, P, withMoss = false) {
  const zOut = Math.min(95, zFace + 5);
  // Moulded projecting carved stone scupper trough (5 vox wide x 4 vox tall)
  g.box(cx - 3, ySpout - 1, zFace - 1, cx + 3, ySpout + 2, zOut, P.ashlarLight, 'ashlar');
  // Carved chamfered underside corbel bracket
  g.box(cx - 2, ySpout - 3, zFace, cx + 2, ySpout - 2, zFace + 3, P.ashlarWarm, 'ashlar');
  // Recessed dark water-channel throat + forged iron grate/lip
  g.clearBox(cx - 1, ySpout, zFace, cx + 1, ySpout + 1, zOut);
  g.box(cx - 1, ySpout, zFace - 2, cx + 1, ySpout + 1, zFace - 1, P.ironDark, 'iron');
  g.box(cx - 2, ySpout, zOut, cx + 2, ySpout, zOut, P.ironDark, 'iron');

  // Physical-cause tapering vertical damp patina streak directly below the scupper outfall
  for (let dy = 1; dy <= streakDrop; dy += 1) {
    const py = ySpout - 3 - dy;
    if (py < 0) break;
    const t = dy / streakDrop;
    // Slight natural lateral spread near middle, tapering off below
    const halfW = Math.max(1, Math.round(2.4 * Math.sin(t * Math.PI * 0.85 + 0.25)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const px = cx + dx;
      if (px < 0 || px >= 256) continue;
      // Find the outermost solid front surface voxel at (px, py)
      for (let z = 95; z >= 68; z -= 1) {
        if (g.isSolid(px, py, z)) {
          const isCore = Math.abs(dx) <= 1 && t < 0.65;
          const col = isCore ? P.ashlarDampDeep : P.ashlarDamp;
          g.set(px, py, z, col, py < 62 ? 'stone' : 'ashlar');
          // Subtle mossy lichen tufts right beneath the wet drip lip
          if (withMoss && dy <= 5 && Math.abs(dx) <= 2 && ((px + dy) % 3 === 0) && z + 1 < 96) {
            g.set(px, py, z + 1, (dy <= 2 ? P.mossDark : P.mossMid), 'foliage');
          }
          break;
        }
      }
    }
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

  // 1. Heavy Battered Weathered-Stone Plinth Sockle (y: 0..64 => 0..4.0m) with rising-damp base band
  paintMasonryBlock(g, 0, 0, 0, 255, 16, 94, P.plinthWet, PAL.plinthWet, 'stone', 5);
  paintMasonryBlock(g, 0, 17, 0, 255, 30, 91, P.plinthDark, PAL.plinthDark, 'stone', 5);
  paintMasonryBlock(g, 0, 31, 0, 255, 46, 88, P.plinthDark, PAL.plinthDark, 'stone', 5);
  paintMasonryBlock(g, 0, 47, 0, 255, 61, 86, P.plinthMid, PAL.plinthMid, 'stone', 5);
  // Subtle recessed cyclopean rustication joints across battered plinth tiers
  for (const ry of [16, 30, 46]) {
    g.box(0, ry, 84, 255, ry, 94, P.plinthWet, 'stone');
  }
  // Dressed ashlar moulded water-table plinth cap with chamfered drip edge (y: 62..67)
  g.box(0, 62, 82, 255, 64, 88, P.ashlarWarm, 'ashlar');
  g.box(0, 65, 82, 255, 67, 90, P.ashlarLight, 'ashlar');

  // 2. Main Lower Retaining Wall Mass (y: 66..191 => 4.1..12.0m, wall face at z = 83)
  paintMasonryBlock(g, 0, 66, 0, 255, 191, 83, P.ashlarMain, PAL.ashlarMain, 'ashlar', 5);

  // 2B. Heavy Stepped Projecting Plinth Buttress Toes at 4.0m (<= 6.0m!) rhythm: x = 12, 64, 128, 192, 243
  for (const [pc, hw, isPrimary] of [
    [12, 10, true],
    [64, 6, false],
    [128, 10, true],
    [192, 6, false],
    [243, 10, true],
  ]) {
    if (pc === 128) continue; // Center culvert sits at x = 128 in plinth; primary pier resumes above culvert arch at y = 46!
    const x0 = Math.max(0, pc - hw);
    const x1 = Math.min(255, pc + hw);
    // Stepped battered buttress foot projecting out to z = 95 (93 for secondary)
    const zBase = isPrimary ? 95 : 93;
    g.box(x0, 0, 84, x1, 20, zBase, P.plinthWet, 'stone');
    g.box(x0 + 1, 21, 84, x1 - 1, 42, zBase - 2, P.plinthDark, 'stone');
    g.box(x0 + 1, 43, 84, x1 - 1, 61, zBase - 4, P.plinthMid, 'stone');
    // Sloped dressed-stone buttress weatherings (caps)
    g.box(x0, 21, zBase - 2, x1, 22, zBase, P.ashlarWarm, 'ashlar');
    g.box(x0 + 1, 43, zBase - 4, x1 - 1, 44, zBase - 2, P.ashlarWarm, 'ashlar');
    g.box(x0, 62, 84, x1, 67, zBase - 2, P.ashlarLight, 'ashlar');
  }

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
    // Dry stone interior lining (solid closed shell, ZERO water voxels!)
    g.box(x, 0, 56, x, 4, 95, P.plinthWet, 'stone');
    g.box(x, 5, 54, x, archTop, 55, P.plinthDark, 'stone');
  }
  // Stepped splayed stone culvert wing-walls flanking the dry outfall apron (z: 86..95)
  g.box(culvCx - culvR - 6, 0, 86, culvCx - culvR - 1, 16, 95, P.plinthDark, 'stone');
  g.box(culvCx + culvR + 1, 0, 86, culvCx + culvR + 6, 16, 95, P.plinthDark, 'stone');
  g.box(culvCx - culvR - 6, 17, 86, culvCx - culvR - 1, 19, 95, P.ashlarWarm, 'ashlar');
  g.box(culvCx + culvR + 1, 17, 86, culvCx + culvR + 6, 19, 95, P.ashlarWarm, 'ashlar');
  // Forged wrought-iron portcullis culvert grate bars at z = 84..85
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
    depth: 5,
    stone: P.ashlarWarm,
    joint: PAL.mortarDark,
    key: P.ashlarLight,
  });

  // 4. Lower Monumental 2-Bay Compound Blind Relieving Arcade (y: 68..191)
  // Each grand arch is subdivided by a stepped projecting stone sub-buttress (creating 4.0m <= 6.0m rhythm!)
  // carrying twin recessed Romanesque sub-arches and a carved circular tympanum medallion boss!
  const frontRaw = wallFrame(g, 'front', 83);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);

  const lowerArchCenters = [64, 192];
  const lowerSpring = 136;
  const lowerR = 40;
  const lowerR2 = lowerR * lowerR;

  for (const cx of lowerArchCenters) {
    // Deep recessed outer blind arcade niche (15 voxels deep: z = 69..83)
    for (let x = cx - lowerR; x <= cx + lowerR; x += 1) {
      const dx = x - cx;
      const topY = lowerSpring + Math.floor(Math.sqrt(Math.max(0, lowerR2 - dx * dx)));
      g.clearBox(x, 68, 70, x, topY, 83);
      g.box(x, 68, 67, x, topY, 69, P.nicheBack, 'ashlar');
    }

    // Twin recessed inner sub-arches (centered at cx - 19 & cx + 19, r = 14, spring = 114, recessed even deeper to z = 64!)
    for (const scx of [cx - 19, cx + 19]) {
      const subR = 14;
      const subR2 = subR * subR;
      const subSpring = 114;
      for (let x = scx - subR; x <= scx + subR; x += 1) {
        const dx = x - scx;
        const subTop = subSpring + Math.floor(Math.sqrt(Math.max(0, subR2 - dx * dx)));
        g.clearBox(x, 70, 65, x, subTop, 70);
        g.box(x, 70, 62, x, subTop, 64, P.nicheBack, 'ashlar');
      }
      // Sub-arch carved sill & voussoir ring recessed cleanly inside main bay
      g.box(scx - subR, 68, 65, scx + subR, 71, 74, P.ashlarLight, 'ashlar');
      const subFrameRaw = wallFrame(g, 'front', 70);
      const stampSub = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => subFrameRaw(u0, v0, d0, u1, v1, d1, color, key);
      archRing(stampSub, {
        center: scx,
        spring: subSpring,
        radius: subR,
        thickness: 4,
        depth: 4,
        stone: P.ashlarWarm,
        joint: PAL.mortarDark,
        key: P.ashlarLight,
      });
    }

    // Central stepped stone sub-buttress pier at cx (aligns with plinth toe & upper pilaster => 4.0m rhythm!)
    g.box(cx - 5, 68, 70, cx + 5, 134, 83, P.ashlarMain, 'ashlar');
    g.box(cx - 6, 68, 72, cx + 6, 75, 85, P.ashlarLight, 'ashlar');
    g.box(cx - 6, 112, 72, cx + 6, 116, 85, P.ashlarLight, 'ashlar');
    g.box(cx - 7, 131, 72, cx + 7, 136, 86, P.ashlarLight, 'ashlar');

    // Moulded impost belt spanning full grand arch
    g.box(cx - lowerR, lowerSpring - 2, 70, cx + lowerR, lowerSpring + 1, 74, P.ashlarLight, 'ashlar');

    // Carved circular stone rosette / heraldic oculus medallion in upper tympanum (y = 148..164)
    const medY = 155;
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dy = -9; dy <= 9; dy += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 81 && d2 >= 36) {
          g.box(cx + dx, medY + dy, 70, cx + dx, medY + dy, 74, P.ashlarLight, 'ashlar');
        } else if (d2 < 36 && d2 >= 12) {
          g.box(cx + dx, medY + dy, 70, cx + dx, medY + dy, 72, P.ashlarWarm, 'ashlar');
        } else if (d2 < 12) {
          g.box(cx + dx, medY + dy, 70, cx + dx, medY + dy, 75, P.ashlarLight, 'ashlar');
        }
      }
    }

    // Monumental outer compound archRing with deep radial voussoirs & triple keystone
    archRing(stampFront, {
      center: cx,
      spring: lowerSpring,
      radius: lowerR,
      thickness: 8,
      depth: 6,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarLight,
    });
  }

  // 3 Colossal primary steppedPier buttresses flanking and dividing the twin grand arches (x = 12, 128, 243)
  for (const pc of [12, 128, 243]) {
    steppedPier(stampFront, {
      center: pc,
      base: 64,
      spring: 184,
      half: 8,
      stone: P.ashlarMain,
      trim: P.ashlarLight,
    });
    // Alternating stepped rustication quoins along the primary buttress shafts
    for (let qy = 74; qy <= 174; qy += 12) {
      g.box(pc - 9, qy, 84, pc + 9, qy + 4, 92, P.ashlarLight, 'ashlar');
    }
  }

  // Continuous upper frieze band at y = 185..191 meeting retaining_wall_upper
  g.box(0, 185, 80, 255, 191, 89, P.ashlarWarm, 'ashlar');

  // 4B. Sculpted Lower Weep-Hole Drainage Scuppers + Physical-Cause Damp Patina & Moss Streaks
  for (const sx of [36, 92, 164, 220]) {
    addDrainageScupper(g, sx, 62, 87, 36, P, true);
  }

  // 5. SIDE FLANK ARTICULATION (-X and +X): wrap plinth cap, pilasters & recessed blind arch bay
  for (const isRight of [false, true]) {
    const face = isRight ? 'right' : 'left';
    const xOuter = isRight ? 255 : 0;
    const xIn = isRight ? 249 : 6;
    const xMin = Math.min(xOuter, xIn);
    const xMax = Math.max(xOuter, xIn);

    g.box(xOuter, 0, 0, xOuter, 16, 94, P.plinthWetSide, 'stone');
    g.box(xOuter, 17, 0, xOuter, 46, 90, P.plinthDarkSide, 'stone');
    g.box(xOuter, 47, 0, xOuter, 61, 86, P.plinthMidSide, 'stone');
    g.box(xMin, 62, 0, xMax, 67, 86, P.ashlarLightSide, 'ashlar');

    g.box(xOuter, 68, 0, xOuter, 184, 17, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 68, 65, xOuter, 184, 83, P.ashlarMainSide, 'ashlar');
    for (const ty of [68, 134, 182]) {
      g.box(xMin, ty, 0, xMax, ty + 2, 19, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 63, xMax, ty + 2, 83, P.ashlarLightSide, 'ashlar');
    }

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
      g.clearBox(xClear0, 68, z, xClear1, topY, z);
      g.box(xBack, 68, z, xBack, topY, z, P.nicheBackSide, 'ashlar');
    }
    g.box(isRight ? 250 : 3, 68, 20, isRight ? 252 : 5, 70, 62, P.ashlarLightSide, 'ashlar');
    g.box(isRight ? 250 : 3, sideSpring - 2, 20, isRight ? 252 : 5, sideSpring + 1, 62, P.ashlarLightSide, 'ashlar');
    g.box(isRight ? 250 : 3, 71, 40, isRight ? 252 : 5, sideSpring - 3, 42, P.ashlarWarmSide, 'ashlar');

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

    g.box(xOuter, 185, 0, xOuter, 191, 86, P.ashlarWarmSide, 'ashlar');
    g.box(xOuter, 183, 18, xOuter, 184, 64, P.nicheBackSide, 'ashlar');
  }

  // 6. BACK (-Z) WALL ARTICULATION: 5 counterfort buttresses & 4 recessed masonry bays
  g.box(0, 62, 0, 255, 66, 6, P.ashlarLight, 'ashlar');
  const rearButtresses = [[0, 16], [58, 74], [120, 136], [182, 198], [239, 255]];
  for (let i = 0; i < rearButtresses.length - 1; i += 1) {
    const b0 = rearButtresses[i][1] + 1;
    const b1 = rearButtresses[i + 1][0] - 1;
    g.clearBox(b0, 18, 0, b1, 59, 3);
    g.box(b0, 18, 4, b1, 59, 5, P.plinthDark, 'stone');
    g.box(b0, 38, 2, b1, 41, 4, P.plinthMid, 'stone');
    g.clearBox(b0, 67, 0, b1, 183, 5);
    g.box(b0, 67, 6, b1, 183, 7, P.nicheBack, 'ashlar');
    g.box(b0, 67, 2, b1, 70, 5, P.ashlarWarm, 'ashlar');
    g.box(b0, 118, 2, b1, 122, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 162, 3, b1, 165, 5, P.ashlarWarm, 'ashlar');
    const mid = Math.floor((b0 + b1) / 2);
    g.box(mid - 2, 71, 4, mid + 2, 161, 5, P.ashlarMain, 'ashlar');
  }
  for (const [bx0, bx1] of rearButtresses) {
    g.box(bx0, 0, 0, bx1, 61, 3, P.plinthMid, 'stone');
    g.box(bx0, 62, 0, bx1, 66, 3, P.ashlarLight, 'ashlar');
    g.box(bx0, 67, 0, bx1, 184, 3, P.ashlarMain, 'ashlar');
    g.box(bx0, 118, 0, bx1, 122, 2, P.ashlarLight, 'ashlar');
    g.box(bx0, 182, 0, bx1, 184, 2, P.ashlarLight, 'ashlar');
  }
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

  // 3. Rhythmic 4-Bay (4.0m pitch) Upper Blind Arcade via wallFrame + compound archRing + steppedPier
  const frontRaw = wallFrame(g, 'front', 83);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);

  const upperArchCenters = [32, 96, 160, 224];
  const upperSpring = 110;
  const upperR = 20;
  const upperR2 = upperR * upperR;

  for (const cx of upperArchCenters) {
    // Deep recessed 4m-bay blind arch niche (14 voxels deep: z = 70..83)
    for (let x = cx - upperR; x <= cx + upperR; x += 1) {
      const dx = x - cx;
      const topY = upperSpring + Math.floor(Math.sqrt(Math.max(0, upperR2 - dx * dx)));
      g.clearBox(x, 14, 70, x, topY, 83);
      g.box(x, 14, 67, x, topY, 69, P.nicheBack, 'ashlar');
    }
    // Inner stepped stone reveal frame inside each upper blind bay
    const innerR = 14;
    const innerR2 = innerR * innerR;
    for (let x = cx - innerR; x <= cx + innerR; x += 1) {
      const dx = x - cx;
      const innerTop = (upperSpring - 2) + Math.floor(Math.sqrt(Math.max(0, innerR2 - dx * dx)));
      g.clearBox(x, 22, 66, x, innerTop, 70);
      g.box(x, 22, 63, x, innerTop, 65, P.nicheBack, 'ashlar');
    }
    // Moulded lower sloped sill, corbelled mid-height shelf & impost bar
    g.box(cx - upperR, 12, 70, cx + upperR, 16, 84, P.ashlarLight, 'ashlar');
    g.box(cx - upperR + 2, 17, 70, cx + upperR - 2, 21, 76, P.ashlarWarm, 'ashlar');
    g.box(cx - upperR, upperSpring - 3, 69, cx + upperR, upperSpring, 76, P.ashlarLight, 'ashlar');
    // Sculpted stone pedestal niche, carved vertical lancet relief ribs & upper heraldic shield boss inside each upper blind bay
    g.box(cx - 6, 22, 66, cx + 6, 32, 74, P.ashlarWarm, 'ashlar');
    g.box(cx - 7, 33, 66, cx + 7, 35, 76, P.ashlarLight, 'ashlar');
    // Subtle carved recessed stone panel molding & central crest shield at mid-height (y = 58..82)
    g.box(cx - 9, 56, 65, cx + 9, 82, 68, P.ashlarWarm, 'ashlar');
    g.clearBox(cx - 6, 59, 67, cx + 6, 79, 69);
    g.box(cx - 3, 63, 67, cx + 3, 75, 70, P.ashlarLight, 'ashlar');
    g.box(cx - 5, 113, 68, cx + 5, 123, 74, P.ashlarLight, 'ashlar');

    archRing(stampFront, {
      center: cx,
      spring: upperSpring,
      radius: upperR,
      thickness: 6,
      depth: 5,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarLight,
    });
  }

  // 5 steppedPier pilasters dividing the 4 bays at exact 4.0m rhythm (x = 6, 64, 128, 192, 249) + alternating quoins
  for (const pc of [6, 64, 128, 192, 249]) {
    steppedPier(stampFront, {
      center: pc,
      base: 12,
      spring: 142,
      half: 4,
      stone: P.ashlarMain,
      trim: P.ashlarLight,
    });
    for (let qy = 22; qy <= 132; qy += 12) {
      const qx0 = Math.max(0, pc - 5);
      const qx1 = Math.min(255, pc + 5);
      g.box(qx0, qy, 84, qx1, qy + 3, 89, P.ashlarLight, 'ashlar');
    }
  }

  // 4. Corbelled Machicolation Parapet with Mini Bridging Stone Arches (y: 142..161 => 20.875..22.06m)
  g.box(0, 156, 84, 255, 161, 95, P.ashlarLight, 'ashlar');
  for (let x = 6; x <= 250; x += 12) {
    g.box(x - 2, 152, 84, x + 2, 155, 94, P.ashlarLight, 'ashlar');
    g.box(x - 2, 148, 84, x + 2, 151, 91, P.ashlarWarm, 'ashlar');
    g.box(x - 2, 144, 84, x + 2, 147, 88, P.ashlarMain, 'ashlar');
    // Corbelled machicolation mini-arch bridging to next corbel
    if (x + 12 <= 250) {
      const mid = x + 6;
      g.box(mid - 3, 154, 91, mid + 3, 155, 94, P.ashlarWarm, 'ashlar');
      g.box(mid - 4, 152, 91, mid - 3, 154, 93, P.ashlarWarm, 'ashlar');
      g.box(mid + 3, 152, 91, mid + 4, 154, 93, P.ashlarWarm, 'ashlar');
    }
  }

  // Sculpted Parapet Gargoyle Drainage Scuppers + Mid-Cornice Weep-Hole Scuppers + Subtle Vertical Damp Patina Streaks beneath
  for (const sx of upperArchCenters) {
    addDrainageScupper(g, sx, 154, 90, 26, P, false);
    addDrainageScupper(g, sx, 6, 90, 6, P, false);
  }

  // Upper terrace walkway paving flush at y = 161 (z: 0..84) with orthogonal xz slabs
  g.box(0, 159, 0, 255, 161, 84, P.ashlarWarmDeck, 'ashlar');

  // 5. Moulded Projecting Parapet Coping with Merlons, Balusters & Integrated Planter Niches (y: 162..183, z: 85..95)
  g.box(0, 162, 85, 255, 166, 95, P.ashlarWarm, 'ashlar');
  // Merlons aligned cleanly over pilasters and between the 4 planter niches
  const merlonSpans = [[0, 20], [44, 84], [108, 148], [172, 212], [236, 255]];
  for (const [m0, m1] of merlonSpans) {
    g.box(m0, 167, 86, m1, 179, 95, P.ashlarMain, 'ashlar');
    // Moulded projecting saddle coping cap on each merlon
    g.box(Math.max(0, m0 - 1), 180, 85, Math.min(255, m1 + 1), 181, 95, P.ashlarLight, 'ashlar');
    g.box(m0 + 1, 182, 87, m1 - 1, 183, 93, P.ashlarLight, 'ashlar');
    // Carved recessed relief shield panel on wide merlons
    if (m1 - m0 >= 30) {
      const mid = Math.floor((m0 + m1) / 2);
      g.clearBox(mid - 8, 170, 94, mid + 8, 177, 95);
      g.box(mid - 7, 171, 93, mid + 7, 176, 93, P.nicheBack, 'ashlar');
      g.box(mid - 3, 172, 94, mid + 3, 175, 94, P.ashlarLight, 'ashlar');
    }
  }
  // 4 Carved Terrace Planter Niches centered over the 4 upper arcade bays (x = 32, 96, 160, 224) with cascading foliage!
  for (const px of upperArchCenters) {
    const p0 = px - 11;
    const p1 = px + 11;
    // Recessed stone planter trough wall + coping sill
    g.box(p0, 167, 86, p1, 173, 95, P.ashlarWarm, 'ashlar');
    g.box(p0, 174, 85, p1, 175, 95, P.ashlarLight, 'ashlar');
    g.clearBox(p0 + 2, 169, 88, p1 - 2, 175, 93);
    // Rich dark soil bed inside planter niche
    g.box(p0 + 2, 169, 88, p1 - 2, 173, 93, P.soilDark, 'soil');
    // Sculpted layered cliff shrubs & cascading ivy trailing organically down over the front parapet lip
    for (let dx = -9; dx <= 9; dx += 1) {
      const xPos = px + dx;
      const bushH = 4 + Math.round(2.5 * Math.cos(dx * 0.28) + 1.2 * Math.sin(dx * 0.7 + px));
      const leafCol = ((dx + px) & 1) === 0 ? P.mossMid : P.ivyBright;
      g.box(xPos, 174, 88, xPos, 174 + Math.max(2, bushH), 94, leafCol, 'foliage');
      // Natural draping ivy vines spilling 3..9 voxels down front face z = 95
      const drapeLen = Math.max(0, Math.round(5.5 * Math.cos(dx * 0.45 + px * 0.1) + 3.0));
      if (drapeLen > 1 && Math.abs(dx) % 2 === 0) {
        g.box(xPos, Math.max(162, 174 - drapeLen), 95, xPos, 175, 95, (drapeLen > 5 ? P.mossDark : P.mossMid), 'foliage');
      }
    }
  }

  // 6. Three Corner & Center Harbor Beacon Lantern Piers peaking at exact y = 191 (24.0m total height)
  for (const lx of [10, 128, 245]) {
    const lz = 90;
    g.box(lx - 5, 162, lz - 5, lx + 5, 179, lz + 5, P.ashlarWarm, 'ashlar');
    g.box(lx - 6, 180, lz - 5, lx + 6, 181, lz + 5, P.ashlarLight, 'ashlar');
    g.box(lx - 4, 182, lz - 4, lx + 4, 182, lz + 4, P.brassGold, 'brass');
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        g.box(lx + dx, 183, lz + dz, lx + dx, 188, lz + dz, P.ironDark, 'iron');
      }
    }
    g.box(lx - 2, 183, lz - 2, lx + 2, 187, lz + 2, PAL.lanternGlow, 'emissive_rune');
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

    g.box(xMin, 0, 0, xMax, 3, 86, P.ashlarWarmSide, 'ashlar');
    g.box(xMin, 4, 0, xMax, 11, 95, P.ashlarLightSide, 'ashlar');
    g.box(xOuter, 12, 0, xOuter, 143, 13, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 12, 37, xOuter, 143, 47, P.ashlarMainSide, 'ashlar');
    g.box(xOuter, 12, 71, xOuter, 143, 83, P.ashlarMainSide, 'ashlar');
    for (const ty of [12, 108, 140]) {
      g.box(xMin, ty, 0, xMax, ty + 2, 14, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 36, xMax, ty + 2, 48, P.ashlarLightSide, 'ashlar');
      g.box(xMin, ty, 70, xMax, ty + 2, 83, P.ashlarLightSide, 'ashlar');
    }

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

    g.box(xMin, 156, 0, xMax, 161, 95, P.ashlarLightSide, 'ashlar');
    for (let z = 6; z <= 78; z += 12) {
      g.box(xOuter, 152, z - 2, xOuter, 155, z + 2, P.ashlarLightSide, 'ashlar');
      g.box(xOuter, 148, z - 2, xOuter, 151, z + 2, P.ashlarWarmSide, 'ashlar');
      g.box(xOuter, 144, z - 2, xOuter, 147, z + 2, P.ashlarMainSide, 'ashlar');
    }

    g.box(xMin, 162, 8, xMax, 173, 84, P.ashlarMainSide, 'ashlar');
    g.box(xMin, 174, 8, xMax, 176, 84, P.ashlarLightSide, 'ashlar');
    g.box(xMin, 162, 37, xMax, 178, 47, P.ashlarWarmSide, 'ashlar');
    g.box(xMin, 179, 36, xMax, 180, 48, P.ashlarLightSide, 'ashlar');
  }

  // 8. UPPER BACK (-Z) WALL ARTICULATION: counterfort pilasters + recessed masonry bays
  const rearButtresses = [[0, 16], [58, 74], [120, 136], [182, 198], [239, 255]];
  g.box(0, 0, 0, 255, 3, 6, P.ashlarWarm, 'ashlar');
  g.box(0, 4, 0, 255, 11, 6, P.ashlarLight, 'ashlar');
  for (let i = 0; i < rearButtresses.length - 1; i += 1) {
    const b0 = rearButtresses[i][1] + 1;
    const b1 = rearButtresses[i + 1][0] - 1;
    g.clearBox(b0, 12, 0, b1, 143, 5);
    g.box(b0, 12, 6, b1, 143, 7, P.nicheBack, 'ashlar');
    g.box(b0, 12, 2, b1, 15, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 76, 2, b1, 80, 5, P.ashlarLight, 'ashlar');
    g.box(b0, 138, 2, b1, 143, 5, P.ashlarWarm, 'ashlar');
    const mid = Math.floor((b0 + b1) / 2);
    g.box(mid - 2, 16, 4, mid + 2, 137, 5, P.ashlarMain, 'ashlar');
  }
  for (const [bx0, bx1] of rearButtresses) {
    g.box(bx0, 12, 0, bx1, 143, 3, P.ashlarMain, 'ashlar');
    g.box(bx0, 76, 0, bx1, 80, 2, P.ashlarLight, 'ashlar');
    g.box(bx0, 140, 0, bx1, 143, 2, P.ashlarLight, 'ashlar');
  }
  g.box(0, 156, 0, 255, 161, 6, P.ashlarLight, 'ashlar');
  for (let x = 8; x <= 248; x += 12) {
    g.box(x - 2, 150, 0, x + 2, 155, 4, P.ashlarWarm, 'ashlar');
  }

  // 9. REAR TOP DECK PARAPET & STEPPED STONE COPING (z: 0..8, y: 162..180)
  g.box(0, 162, 0, 255, 172, 7, P.ashlarMain, 'ashlar');
  g.box(0, 173, 0, 255, 174, 8, P.ashlarWarm, 'ashlar');
  g.box(0, 175, 1, 255, 176, 7, P.ashlarLight, 'ashlar');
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
      frontageSpec,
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
    frontageSpec,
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
