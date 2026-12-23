/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc09_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-09
 * Grand Processional 14m-Wide Stair Spine Module (仪仗主轴十四米宽大阶梯模块).
 *
 * Nominal size: 14m (W) x 16m (D) x 4m (H), Tier 0..4 Civic Processional Spine.
 * Single 0.0625m grid (224 x 64 x 256), bottom-center origin x in [-7, +7],
 * y in [0, 4], z in [-8, +8]. Two sub-flights climbing 2.0m each (10 steps x 0.1875m
 * + 1 transition curb x 0.125m, 0.375m tread) separated by a 2.75m mid-landing
 * and crowned by a 3.75m top landing. 12.0m clear central walkway flanked by 1.0m
 * curb/balustrade strips containing continuous 0.50m x 0.375m dry stepped rainwater
 * drainage gutters (closedShell: true, initialMass: 0, zero static water voxels).
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc09_grand_processional_stair_spine';
export const kitId = 'MC-09';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 0..4 Processional Masonry Palette
const PAL = Object.freeze({
  plinthStone: 0x565d66,
  flankStone: 0x7a756b,
  ashlarTread: 0xa49883,
  ashlarTrim: 0xb9ad97,
  ashlarRunner: 0x8f8574,
  gutterBed: 0x615d56,
  mortarDark: 0x45423c,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  lampGlow: 0xffd584,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_spine_rain_gutters',
      closedShell: true,
      initialMass: 0,
      capacityL: 4800,
      spillRimY: 3.9,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['upper_runoff_in', 'lower_culvert_out']),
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
  landmarkSlot: 'L12',
  tierRange: Object.freeze(['Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 14, depth: 16, height: 4 }),
  origin: 'bottom_center',
  stairGeometry: Object.freeze({
    subFlights: 2,
    risePerFlightM: 2.0,
    stepsPerFlight: 10,
    stepRiseM: 0.1875,
    transitionCurbRiseM: 0.125,
    treadDepthM: 0.375,
    localSlopeDeg: 26.57,
    effectiveSlopeDeg: 14.04,
    midLandingDepthM: 2.75,
    topLandingDepthM: 3.75,
    clearWalkwayWidthM: 12.0,
    sideCurbWidthM: 1.0,
    gutterWidthM: 0.5,
    gutterDepthM: 0.375,
  }),
  subParts: Object.freeze(['processional_stair_spine']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lower_lamp_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.25, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_lower_lamp_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.25, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_mid_lamp_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.25, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_mid_lamp_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.25, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_lower_drain_grate_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.0, y: 0.0, z: -7.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 0.0, z: -7.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.75, y: 0.0, z: -7.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_upper_runoff_in',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.0, y: 4.0, z: 7.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 4.0, z: 7.75 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.75, y: 4.0, z: 7.25 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_lower_lamp_west',
      kind: 'light',
      socket: 'sock_lower_lamp_west',
      at: Object.freeze([-6.75, 2.375, -7.375]),
    }),
    Object.freeze({
      id: 'port_lower_lamp_east',
      kind: 'light',
      socket: 'sock_lower_lamp_east',
      at: Object.freeze([6.6875, 2.375, -7.375]),
    }),
    Object.freeze({
      id: 'port_mid_lamp_west',
      kind: 'light',
      socket: 'sock_mid_lamp_west',
      at: Object.freeze([-6.75, 3.5, -1.25]),
    }),
    Object.freeze({
      id: 'port_mid_lamp_east',
      kind: 'light',
      socket: 'sock_mid_lamp_east',
      at: Object.freeze([6.6875, 3.5, -1.25]),
    }),
    Object.freeze({
      id: 'port_lower_drain_grate_west',
      kind: 'water',
      socket: 'sock_lower_drain_grate_west',
      at: Object.freeze([-6.25, 0.0625, -7.0]),
    }),
    Object.freeze({
      id: 'port_upper_runoff_in',
      kind: 'water',
      socket: 'sock_upper_runoff_in',
      at: Object.freeze([-6.25, 3.625, 7.75]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '仪仗主轴十四米宽大阶梯模块',
  nameEn: 'Grand Processional 14m-Wide Stair Spine Module',
  tierRange: Object.freeze(['Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4']),
  nominalSizeM: Object.freeze([14, 16, 4]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'undercroft_retaining_flanks_and_drainage_gutters', baseHex: '#7a756b', plinthHex: '#565d66' }),
    ashlar: Object.freeze({ role: 'coursed_stair_treads_balustrades_and_blind_arches', baseHex: '#a49883', trimHex: '#b9ad97' }),
    iron: Object.freeze({ role: 'drain_grates_and_streetlamp_cages', baseHex: '#2f343a' }),
    brass: Object.freeze({ role: 'landing_lamp_plinth_collars_and_finials', baseHex: '#b58d46' }),
    emissive_rune: Object.freeze({ role: 'processional_streetlamp_lantern_cores', baseHex: '#ffd584' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_south_lower_approach', side: 'south', position: Object.freeze({ x: 0, y: 0, z: -8 }), normal: Object.freeze([0, 0, -1]), spanM: 14 }),
    Object.freeze({ id: 'mate_north_upper_landing', side: 'north', position: Object.freeze({ x: 0, y: 4, z: 8 }), normal: Object.freeze([0, 0, 1]), spanM: 14 }),
    Object.freeze({ id: 'mate_west_flank', side: 'west', position: Object.freeze({ x: -7, y: 0, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 16 }),
    Object.freeze({ id: 'mate_east_flank', side: 'east', position: Object.freeze({ x: 7, y: 0, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 16 }),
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
    plinthStone: paint('ashlar', PAL.plinthStone),
    flankStone: paint('ashlar', PAL.flankStone),
    ashlarTread: paint('ashlar', PAL.ashlarTread),
    ashlarTrim: paint('ashlar', PAL.ashlarTrim),
    ashlarRunner: paint('ashlar', PAL.ashlarRunner),
    gutterBed: paint('ashlar', PAL.gutterBed),
    ironDark: paint('metal', PAL.ironDark),
    brassGold: paint('metal', PAL.brassGold),
  };
}

/**
 * Compute the exact walkable surface Y voxel index (0..63) for any Z voxel index (0..255).
 * Low approach at z=0..19 -> Flight 1 (z=20..85, 10x3 + 2 = 32 vox) ->
 * Mid landing (z=86..129, 44 vox = 2.75m) -> Flight 2 (z=130..195, 10x3 + 2 = 32 vox) ->
 * Top landing (z=196..255, 60 vox = 3.75m at y=63 => 4.0m).
 */
function walkwaySurfaceY(z) {
  if (z < 20) return 0;
  if (z < 80) {
    const step = Math.floor((z - 20) / 6); // 0..9
    return (step + 1) * 3 - 1; // 2, 5, 8, ..., 29
  }
  if (z < 86) return 31; // Flight 1 transition curb (+2 vox => 2.0m top)
  if (z < 130) return 31; // Mid-level resting landing (2.75m deep)
  if (z < 190) {
    const step = Math.floor((z - 130) / 6); // 0..9
    return 31 + (step + 1) * 3; // 34, 37, 40, ..., 61
  }
  return 63; // Flight 2 transition curb (z=190..195) + top landing (z=196..255 => 4.0m)
}

/**
 * Build a decorative bronze/brass streetlamp pedestal on a landing curb.
 */
function placeLandingLamp(g, cx, baseY, cz, topY, P) {
  const capY = Math.min(63, topY);
  const plinthTop = Math.min(capY - 12, baseY + 14);
  // Ashlar & brass pedestal base
  g.box(cx - 3, baseY, cz - 3, cx + 3, plinthTop, cz + 3, P.ashlarTrim, 'ashlar');
  g.box(cx - 4, plinthTop, cz - 4, cx + 4, plinthTop + 1, cz + 4, P.brassGold, 'brass');
  // Tapered wrought-iron lamp post
  const lanternBot = Math.max(plinthTop + 2, capY - 9);
  g.box(cx - 1, plinthTop + 2, cz - 1, cx + 1, lanternBot, cz + 1, P.ironDark, 'iron');
  // Brass lantern cradle & glowing emissive_rune core
  g.box(cx - 2, lanternBot, cz - 2, cx + 2, lanternBot, cz + 2, P.brassGold, 'brass');
  g.box(cx - 1, lanternBot + 1, cz - 1, cx + 1, Math.min(capY - 2, lanternBot + 5), cz + 1, PAL.lampGlow, 'emissive_rune');
  // Iron corner ribs around lantern
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, lanternBot + 1, cz + dz, cx + dx, Math.min(capY - 2, lanternBot + 5), cz + dz, P.ironDark, 'iron');
    }
  }
  // Hood & brass finial
  g.box(cx - 2, Math.max(lanternBot + 2, capY - 2), cz - 2, cx + 2, Math.max(lanternBot + 2, capY - 1), cz + 2, P.ironDark, 'iron');
  g.box(cx, capY, cz, cx, capY, cz, P.brassGold, 'brass');
}

function buildStairSpineGrid(P) {
  const g = new VoxelCraftGrid(224, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Structural Undercroft & Stepped Processional Mass (x: 4..219, z: 0..255)
  // Fast flat-filled interior core under the stair mass + 1-voxel painted exterior shells
  for (let z = 0; z < 256; z += 1) {
    const sy = walkwaySurfaceY(z);
    // Solid interior undercroft core (x: 10..213)
    if (sy >= 4) {
      g.box(10, 0, z, 213, sy - 3, z, PAL.flankStone, 'stone');
    }
    // Outer retaining flank walls (x: 4..9 and x: 214..219)
    const plinthTop = Math.min(sy, 7);
    g.box(4, 0, z, 9, plinthTop, z, P.plinthStone, 'stone');
    g.box(214, 0, z, 219, plinthTop, z, P.plinthStone, 'stone');
    if (sy > plinthTop) {
      g.box(4, plinthTop + 1, z, 9, sy, z, P.flankStone, 'stone');
      g.box(214, plinthTop + 1, z, 219, sy, z, P.flankStone, 'stone');
    }

    // 12.0m Clear Central Walkway Treads (x: 16..207)
    const treadBot = Math.max(0, sy - 2);
    g.box(16, treadBot, z, 207, sy, z, P.ashlarTread, 'ashlar');
    // Processional side runner borders (x: 18..25 and x: 198..205) & center spine accent (x: 108..115)
    g.box(18, sy, z, 25, sy, z, P.ashlarRunner, 'ashlar');
    g.box(198, sy, z, 205, sy, z, P.ashlarRunner, 'ashlar');
    g.box(108, sy, z, 115, sy, z, P.ashlarTrim, 'ashlar');
    // Crisp nosing trim along the leading riser edge of each step
    const isStepEdge = (z >= 20 && z < 86 && (z - 20) % 6 === 0) ||
      (z >= 130 && z < 196 && (z - 130) % 6 === 0);
    if (isStepEdge) {
      g.box(16, Math.max(0, sy - 1), z, 207, sy, z, P.ashlarTrim, 'ashlar');
    }

    // 2. Continuous Dry Closed-Shell Stepped Rainwater Drainage Gutters
    // 0.50m wide (8 vox: x 8..15 & x 208..215) x 0.375m deep (6 vox below sy)
    // Solid closed bottom & side walls, strictly empty air inside (zero static water voxels!)
    const gutterFloorY = Math.max(1, sy - 6);
    // Solid gutter bottom slab
    g.box(8, 0, z, 15, gutterFloorY - 1, z, PAL.flankStone, 'stone');
    g.box(8, gutterFloorY, z, 15, gutterFloorY, z, P.gutterBed, 'stone');
    g.box(208, 0, z, 215, gutterFloorY - 1, z, PAL.flankStone, 'stone');
    g.box(208, gutterFloorY, z, 215, gutterFloorY, z, P.gutterBed, 'stone');
    // Clear the dry gutter trough above gutterFloorY
    if (sy > gutterFloorY) {
      g.clearBox(8, gutterFloorY + 1, z, 15, sy, z);
      g.clearBox(208, gutterFloorY + 1, z, 215, sy, z);
    }
    // Inner dressed-ashlar curb lip separating gutter from walkway (x=15..16 edge reinforced)
    g.box(16, Math.max(0, gutterFloorY), z, 17, sy, z, P.ashlarTrim, 'ashlar');
    g.box(206, Math.max(0, gutterFloorY), z, 207, sy, z, P.ashlarTrim, 'ashlar');
  }

  // Paint exposed rear vertical back wall at z=255 (north seam)
  g.box(4, 0, 252, 219, 63, 255, P.flankStone, 'stone');
  g.box(16, 61, 252, 207, 63, 255, P.ashlarTread, 'ashlar');
  // Keep dry gutter channels open to z=255 for modular upper_runoff_in coupling
  g.clearBox(8, 58, 250, 15, 63, 255);
  g.clearBox(208, 58, 250, 215, 63, 255);
  g.box(8, 57, 250, 15, 57, 255, P.gutterBed, 'stone');
  g.box(208, 57, 250, 215, 57, 255, P.gutterBed, 'stone');

  // Wrought-iron gutter drain grates at landing transitions (z = 16, 88, 126, 198, 248)
  for (const gz of [16, 88, 126, 198, 248]) {
    const sy = walkwaySurfaceY(gz);
    const grateY = Math.max(1, sy);
    for (let dz = -2; dz <= 2; dz += 2) {
      g.box(8, grateY, gz + dz, 15, grateY, gz + dz, P.ironDark, 'iron');
      g.box(208, grateY, gz + dz, 215, grateY, gz + dz, P.ironDark, 'iron');
    }
  }

  // 3. Carved Stone Balustrades along Outer Curbs (x: 0..7 and x: 216..223)
  // Rises along approach, Flight 1, mid-landing, and Flight 2, merging cleanly at y=63 (4.0m)
  for (let z = 0; z < 256; z += 1) {
    const sy = walkwaySurfaceY(z);
    const railTop = Math.min(63, sy + 16);
    const plinthTop = Math.min(railTop, sy + 3);
    // Outer retaining curb wall up to plinthTop
    g.box(1, Math.max(0, sy - 6), z, 7, plinthTop, z, P.ashlarTrim, 'ashlar');
    g.box(216, Math.max(0, sy - 6), z, 222, plinthTop, z, P.ashlarTrim, 'ashlar');

    if (railTop - plinthTop >= 6) {
      // Moulded ashlar coping handrail (top 3 voxels)
      g.box(0, railTop - 2, z, 7, railTop, z, P.ashlarTrim, 'ashlar');
      g.box(216, railTop - 2, z, 223, railTop, z, P.ashlarTrim, 'ashlar');
      // Rhythmic carved balusters every 8 voxels in Z
      if (z % 8 >= 2 && z % 8 <= 4) {
        g.box(2, plinthTop + 1, z, 5, railTop - 3, z, P.ashlarTread, 'ashlar');
        g.box(218, plinthTop + 1, z, 221, railTop - 3, z, P.ashlarTread, 'ashlar');
      }
    } else {
      // Solid low coping parapet along top landing flush at y=63 (4.0m)
      g.box(0, Math.max(0, sy - 2), z, 7, 63, z, P.ashlarTrim, 'ashlar');
      g.box(216, Math.max(0, sy - 2), z, 223, 63, z, P.ashlarTrim, 'ashlar');
    }
  }

  // Solid stone newel piers at flight transitions
  for (const nz of [4, 86, 129, 196, 251]) {
    const sy = walkwaySurfaceY(nz);
    const top = Math.min(63, sy + 18);
    const z0 = Math.max(0, nz - 4);
    const z1 = Math.min(255, nz + 4);
    g.box(0, Math.max(0, sy - 6), z0, 7, top, z1, P.ashlarTrim, 'ashlar');
    g.box(216, Math.max(0, sy - 6), z0, 223, top, z1, P.ashlarTrim, 'ashlar');
  }

  // 4. Decorative Bronze/Brass Streetlamp Plinths at Lower & Mid Landings + Upper Curb Lanterns
  // Lower approach twin lamps (z=10, rising to y=46)
  placeLandingLamp(g, 4, 1, 10, 46, P);
  placeLandingLamp(g, 219, 1, 10, 46, P);
  // Mid-level resting landing twin tall lamps (z=108, rising to exact y=63 => 4.0m)
  placeLandingLamp(g, 4, 32, 108, 63, P);
  placeLandingLamp(g, 219, 32, 108, 63, P);
  // Top landing recessed brass-framed curb beacons (z=226, flush at y=63)
  for (const cx of [3, 220]) {
    g.box(cx - 2, 58, 223, cx + 2, 62, 229, P.brassGold, 'brass');
    g.box(cx - 1, 60, 224, cx + 1, 63, 228, PAL.lampGlow, 'emissive_rune');
    g.box(cx - 2, 63, 223, cx + 2, 63, 223, P.ironDark, 'iron');
    g.box(cx - 2, 63, 229, cx + 2, 63, 229, P.ironDark, 'iron');
  }

  // 5. Undercroft Side Flank ArchitecturalRelief: wallFrame (left/right) + blind archRing + steppedPier
  const leftRaw = wallFrame(g, 'left', 4);
  const rightRaw = wallFrame(g, 'right', 219);
  const stampLeft = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => leftRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRight = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rightRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Recess blind undercroft arch niches 2 voxels deep behind flank plane
  const blindArches = [
    { center: 108, spring: 10, radius: 11, thickness: 3, depth: 3 },
    { center: 168, spring: 14, radius: 15, thickness: 4, depth: 3 },
    { center: 224, spring: 18, radius: 19, thickness: 5, depth: 3 },
  ];

  for (const ba of blindArches) {
    // Carve 2-voxel shadow recess inside the blind arch opening
    const r2 = ba.radius * ba.radius;
    for (let z = ba.center - ba.radius; z <= ba.center + ba.radius; z += 1) {
      const dz = z - ba.center;
      const topY = ba.spring + Math.floor(Math.sqrt(Math.max(0, r2 - dz * dz)));
      g.clearBox(4, 2, z, 5, topY, z);
      g.clearBox(218, 2, z, 219, topY, z);
      // Paint shadowed backing stone inside niche
      g.box(6, 2, z, 6, topY, z, P.plinthStone, 'stone');
      g.box(217, 2, z, 217, topY, z, P.plinthStone, 'stone');
    }

    archRing(stampLeft, {
      center: ba.center,
      spring: ba.spring,
      radius: ba.radius,
      thickness: ba.thickness,
      depth: ba.depth,
      stone: P.ashlarTrim,
      joint: PAL.mortarDark,
      key: P.ashlarTrim,
    });
    archRing(stampRight, {
      center: ba.center,
      spring: ba.spring,
      radius: ba.radius,
      thickness: ba.thickness,
      depth: ba.depth,
      stone: P.ashlarTrim,
      joint: PAL.mortarDark,
      key: P.ashlarTrim,
    });
  }

  // Stepped undercroft pilasters separating the blind arches
  const flankPiers = [
    { center: 88, spring: 24 },
    { center: 136, spring: 28 },
    { center: 194, spring: 44 },
    { center: 250, spring: 52 },
  ];
  for (const fp of flankPiers) {
    steppedPier(stampLeft, {
      center: fp.center,
      base: 0,
      spring: fp.spring,
      half: 2,
      stone: P.flankStone,
      trim: P.ashlarTrim,
    });
    steppedPier(stampRight, {
      center: fp.center,
      base: 0,
      spring: fp.spring,
      half: 2,
      stone: P.flankStone,
      trim: P.ashlarTrim,
    });
  }

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const grid = buildStairSpineGrid(P);
  options.inspectGrid?.(grid, 'processional_stair_spine');
  const mainHandle = buildCraftAssetHandle(`${entryId}_main`, grid, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const localOffset = { x: 0, y: 0, z: 0 };
  const parts = [
    {
      name: 'processional_stair_spine',
      localOffset,
      isKinetic: false,
      bounds: mainHandle.bounds,
      stats: mainHandle.stats,
      handle: mainHandle,
    },
  ];

  const children = [
    {
      name: 'processional_stair_spine',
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,4,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.6,"hz":6.4,"floorY":0,"ceiling":3.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    // Rotate stair spine 180 deg around Y so ascending steps face +Z (FRONT)
    const rotObj = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node.buffers)) {
        for (const b of node.buffers) {
          if (b?.positions) {
            for (let i = 0; i < b.positions.length; i += 3) {
              b.positions[i] = -b.positions[i];
              b.positions[i + 2] = -b.positions[i + 2];
            }
          }
          if (b?.normals) {
            for (let i = 0; i < b.normals.length; i += 3) {
              b.normals[i] = -b.normals[i];
              b.normals[i + 2] = -b.normals[i + 2];
            }
          }
        }
      }
      if (Array.isArray(node.children)) node.children.forEach(rotObj);
    };
    rotObj(handle.object3D);
    if (Array.isArray(handle.buffers)) rotObj({ buffers: handle.buffers });
  }
  return handle;
}
