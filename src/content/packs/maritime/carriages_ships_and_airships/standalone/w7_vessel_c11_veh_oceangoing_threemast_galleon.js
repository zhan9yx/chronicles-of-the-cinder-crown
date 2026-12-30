/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_oceangoing_threemast_galleon.js
 * Wave S2W7-P2-02 Standalone Phase 2 Vessel (V-FLAG):
 * `c11_veh_oceangoing_threemast_galleon` - Oceangoing Three-Mast Galleon.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m, segmented into stern / mid / bow sub-nodes:
 *  - Length: 42.00m total (3 x 14.00m segments, target V-FLAG band 38-55m)
 *  - Beam: 11.00m (176 voxels across X, target V-FLAG band 9.5-13m)
 *  - Walkable multi-deck layout with headroom >= 2.4m (cargo hold, gun deck, main deck, quarterdeck)
 *  - Dry hollow planked oak hull (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD square & lateen sails in clothParts + standing rigging in riggingLines
 *  - Physical windPropulsion metadata + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';
import {
  paint,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_oceangoing_threemast_galleon';

const VS = 0.0625;
const SEG_Z = 224; // 14.00m per segment x 3 = 42.00m total length (V-FLAG: 38-55m)
const SEG_X = 176; // 11.00m beam (V-FLAG: 9.5-13m)
const SEG_Y = 144; // 9.00m hull/castles/lower-mast stub height per segment

const CX = 88;
const DECK_Y = 56; // 3.50m main weather deck
const HOLD_Y = 16; // 1.00m lower cargo hold deck
const QDECK_Y = 96; // 6.00m aft quarterdeck (headroom 2.50m >= 2.4m)

const toLocalZ = (gzGlobal) => +((gzGlobal - 336) * VS).toFixed(4);
const toX = (gx) => +((gx - CX) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Oceangoing Three-Mast Galleon',
  nameEn: 'Oceangoing Three-Mast Galleon',
  lore: 'A flagship three-masted galleon built from planked oak in three segmented hull sections (stern, midship, bow), with multi-deck walkways, 2.5m cabin headroom, iron-banded gunports, a dry bilge hold, and full square-and-lateen sailcloth rigging.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'oceangoing_galleon',
  vesselClass: 'V-FLAG',
  voxelSizeMeters: VS,
  lengthM: 42.0,
  beamM: 11.0,
  heightM: 28.0,
  headroomM: 2.5,
  requiresFrontAccessClearance: true,
  segments: Object.freeze(['stern', 'mid', 'bow']),
  tags: Object.freeze(['c11', 'vessel', 'galleon', 'threemast', 'flagship', 'v_flag', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 410.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.89,
  rudderTorqueNm: 42000,
  maxHullSpeedMps: 11.8,
  draftM: 3.4,
  displacementTons: 620.0,
  propulsionMode: 'three_mast_square_and_lateen_sail',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'galleon_bilge_stern_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 18000,
    note: 'Dry hollow stern hull bilge compartment.',
  }),
  Object.freeze({
    id: 'galleon_bilge_mid_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 24000,
    note: 'Dry hollow midship cargo hold bilge compartment.',
  }),
  Object.freeze({
    id: 'galleon_bilge_bow_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 12000,
    note: 'Dry hollow bow hull bilge compartment.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'fore_course_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, 12.5, 11.0]),
    size: Object.freeze([9.4, 7.6]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xf0e4c8,
    pin: 'top',
    amplitude: 0.16,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'main_course_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, 14.0, 0.0]),
    size: Object.freeze([11.2, 8.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xf4ead2,
    pin: 'top',
    amplitude: 0.18,
    phase: 0.4,
  }),
  Object.freeze({
    id: 'main_topsail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, 20.6, 0.0]),
    size: Object.freeze([8.6, 5.6]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xefe2c2,
    pin: 'top',
    amplitude: 0.15,
    phase: 0.8,
  }),
  Object.freeze({
    id: 'mizzen_lateen_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, 13.6, -15.2]),
    size: Object.freeze([6.8, 5.6]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xe9dab8,
    pin: 'leading_edge',
    amplitude: 0.14,
    phase: 1.1,
  }),
  Object.freeze({
    id: 'bowsprit_jib_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, 9.2, 19.6]),
    size: Object.freeze([4.8, 4.6]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xede0c2,
    pin: 'leading_edge',
    amplitude: 0.12,
    phase: 1.4,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay_bow', from: Object.freeze([0, 24.0, 11.0]), to: Object.freeze([0, 6.5, 20.5]), radiusM: 0.032, material: 'tarred_hemp' }),
  Object.freeze({ id: 'mainstay_fore', from: Object.freeze([0, 26.5, 0.0]), to: Object.freeze([0, 8.0, 11.0]), radiusM: 0.036, material: 'tarred_hemp' }),
  Object.freeze({ id: 'mizzenstay_main', from: Object.freeze([0, 20.5, -11.5]), to: Object.freeze([0, 7.0, 0.0]), radiusM: 0.03, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_main_port', from: Object.freeze([0, 25.5, 0.0]), to: Object.freeze([-5.1, 4.5, 0.0]), radiusM: 0.028, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_main_starboard', from: Object.freeze([0, 25.5, 0.0]), to: Object.freeze([5.1, 4.5, 0.0]), radiusM: 0.028, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_fore_port', from: Object.freeze([0, 23.0, 11.0]), to: Object.freeze([-4.6, 4.5, 11.0]), radiusM: 0.026, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_fore_starboard', from: Object.freeze([0, 23.0, 11.0]), to: Object.freeze([4.6, 4.5, 11.0]), radiusM: 0.026, material: 'tarred_hemp' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_helm_wheel',
    node: 'galleon_helm_wheel',
    kind: 'rotor',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 6.2832,
    pivot: Object.freeze([0.0313, 7.1563, -19.7188]),
    axis: Object.freeze([0, 0, 1]),
    rangeDeg: Object.freeze([0, 360]),
  }),
  Object.freeze({
    id: 'kp_stern_rudder',
    node: 'galleon_rudder',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.5585,
    pivot: Object.freeze([0.0313, 2.1563, -20.4688]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-32, 32]),
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([11.0, 9.0, 42.0]),
      options: Object.freeze(['galleon_multideck_plan']),
    }),
    Object.freeze({
      id: 'quarterdeck_bulkhead',
      kind: 'wall',
      at: Object.freeze([0, toY(DECK_Y), -10.5]),
      yaw: 0,
      sizeM: Object.freeze([6.0, 2.2, 0.3]),
      options: Object.freeze(['oak_bulkhead']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'galleon_multideck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'lower_cargo_hold',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.5,
          kind: 'hold',
          x: 0,
          z: 9.0,
          hx: 3.6,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'main_weather_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.5,
          kind: 'deck',
          x: 0,
          z: -2.0,
          hx: 4.2,
          hz: 5.5,
        }),
        Object.freeze({
          roomId: 'stern_captains_cabin',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.5,
          kind: 'cabin',
          x: 0,
          z: -11.5,
          hx: 3.4,
          hz: 3.5,
        }),
        Object.freeze({
          roomId: 'aft_quarterdeck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.6,
          kind: 'helm',
          x: 0,
          z: -17.0,
          hx: 3.0,
          hz: 2.2,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'hold_to_main_hatch',
          kind: 'doorway',
          from: 'lower_cargo_hold',
          to: 'main_weather_deck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), 4.0]),
            Object.freeze([0, toY(DECK_Y), 2.0]),
          ]),
        }),
        Object.freeze({
          id: 'main_to_cabin',
          kind: 'doorway',
          from: 'main_weather_deck',
          to: 'stern_captains_cabin',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), -6.5]),
            Object.freeze([0, toY(DECK_Y), -9.0]),
          ]),
        }),
        Object.freeze({
          id: 'cabin_to_quarterdeck',
          kind: 'doorway',
          from: 'stern_captains_cabin',
          to: 'aft_quarterdeck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), -14.0]),
            Object.freeze([0, toY(DECK_Y), -16.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_hold_cargo', kind: 'cargo', at: Object.freeze([0, toY(DECK_Y), 9.0]) }),
        Object.freeze({ id: 't_main_deck', kind: 'deck', at: Object.freeze([0, toY(DECK_Y), -2.0]) }),
        Object.freeze({ id: 't_cabin_map', kind: 'desk', at: Object.freeze([0, toY(DECK_Y), -11.5]) }),
        Object.freeze({ id: 't_quarter_helm', kind: 'helm', at: Object.freeze([0, toY(DECK_Y), -17.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'quarterdeck_bulkhead', roomId: 'stern_captains_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'oak_bulkhead',
      kind: 'wall',
      material: 'seasoned_oak',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'buoyancy_datum',
    role: 'datum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.0, z: 0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.0, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.0, z: 0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'waterline_ref',
    role: 'reference',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.4, z: 0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.4, z: 0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bilge_drain',
    role: 'drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: toY(HOLD_Y), z: -4.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: toY(HOLD_Y), z: -4.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: toY(HOLD_Y), z: -4.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'helm_wheel',
    role: 'helm_control',
    part: 'galleon_helm_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -11.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -12.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -10.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cargo_bay',
    role: 'cargo_hold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 3.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'boarding_gangway',
    role: 'boarding',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.2, y: toY(DECK_Y), z: 3.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.8, y: toY(DECK_Y), z: 3.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.6, y: toY(DECK_Y), z: 3.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'mooring_cleat',
    role: 'mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.4, y: toY(DECK_Y), z: 12.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.2, y: toY(DECK_Y + 8), z: 12.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.8, y: toY(DECK_Y), z: 12.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'nav_table',
    role: 'navigation_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: -13.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: -14.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: -12.5 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helm_flagship_wheel',
      kind: 'helm',
      socket: 'helm_wheel',
      node: 'galleon_helm_wheel',
      at: Object.freeze([0, toY(QDECK_Y + 18), -13.0]),
    }),
    Object.freeze({
      id: 'cargo_main_hold',
      kind: 'cargo',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(HOLD_Y), 0.0]),
      accepts: Object.freeze(['cargo_crate', 'barrel', 'supply_sack', 'chest']),
      clearanceM: Object.freeze([4.8, 2.2, 6.0]),
    }),
    Object.freeze({
      id: 'boarding_starboard_waist',
      kind: 'door',
      socket: 'boarding_gangway',
      at: Object.freeze([4.8, toY(DECK_Y), 3.0]),
    }),
    Object.freeze({
      id: 'control_bilge_pump',
      kind: 'control',
      socket: 'bilge_drain',
      at: Object.freeze([-0.5, toY(HOLD_Y), -4.0]),
    }),
    Object.freeze({
      id: 'control_bow_cleat',
      kind: 'control',
      socket: 'mooring_cleat',
      at: Object.freeze([-4.2, toY(DECK_Y + 8), 12.0]),
    }),
    Object.freeze({
      id: 'station_nav_table',
      kind: 'station',
      socket: 'nav_table',
      domain: 'maritime',
      at: Object.freeze([0, toY(DECK_Y), -14.0]),
    }),
  ]),
});

function buildSegment(segmentName, zStartGlobal, lodLevel, ctx, offset) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass', 'fabric'],
  });
  const oakLightRaw = paint('timber', 0x8f6239);
  const oakDarkRaw = paint('timber', 0x4b321d);
  // Longitudinal plank-aligned timber grain along Z (authentic long deck/hull planks + clean greedy merges)
  const oakLight = (x, y, z) => oakLightRaw(x, y, (z >> 3) << 3);
  const oakDark = (x, y, z) => oakDarkRaw(x, y, (z >> 3) << 3);
  const oakHullLight = (x, y, z) => oakLightRaw(x, y, (z >> 2) << 2);
  const oakHullDark = (x, y, z) => oakDarkRaw(x, y, (z >> 2) << 2);
  // Solid base timber strictly for hidden interior core / unseen deck undersides
  const oakCoreDark = 0x462e1b;
  const oakCoreMid = 0x6f4b2c;
  const ironDark = paint('metal', 0x3b3f46);
  const brass = paint('metal', 0xcba14a);
  const ironBand = (x, y, z) => ironDark(x, y, (z >> 3) << 3);

  for (let lz = 0; lz < SEG_Z; lz++) {
    const gz = zStartGlobal + lz;
    const t = gz / (3 * SEG_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.45);
    const halfBeam = Math.max(4, Math.round(taper * 87)); // max outer span 174 vox = 10.875m, plus wales = 11.0m
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 14));
    const isSternCastle = gz < 168;
    const isForeCastle = gz > 528;
    const gunwaleY = isSternCastle ? QDECK_Y + 18 : isForeCastle ? DECK_Y + 34 : DECK_Y + 16;

    // Deep oak keel & flat bottom shell (unseen interior core solid, painted outer faces)
    g.box(CX - 3, botY, lz, CX + 3, botY + 4, lz, oakCoreDark, 'timber');
    g.box(CX - Math.max(4, halfBeam - 6), botY + 2, lz, CX + Math.max(4, halfBeam - 6), botY + 5, lz, oakCoreDark, 'timber');

    // Solid closed bow stempost & solid closed aft stern transom (zero open holes or split prow!)
    const isSternTransom = segmentName === 'stern' && lz <= 4;
    const isBowStem = segmentName === 'bow' && (lz >= SEG_Z - 8 || halfBeam <= 10);
    if (isBowStem) {
      g.box(CX - halfBeam, botY, lz, CX + halfBeam, gunwaleY, lz, oakHullDark, 'timber');
      continue;
    }
    if (isSternTransom) {
      g.box(CX - halfBeam, botY, lz, CX + halfBeam, gunwaleY, lz, oakHullDark, 'timber');
      g.box(CX - Math.max(4, halfBeam - 6), QDECK_Y + 2, lz, CX + Math.max(4, halfBeam - 6), QDECK_Y + 14, lz, brass, 'brass');
      continue;
    }

    // Dry hollow hull sides: inner structural backing solid + crisp painted exterior planking
    const wallMat = (lz % 16 < 2) ? oakHullDark : oakHullLight;
    const wallCore = (lz % 16 < 2) ? oakCoreDark : oakCoreMid;
    g.box(CX - halfBeam, botY + 2, lz, CX - Math.max(3, halfBeam - 4), gunwaleY, lz, wallCore, 'timber');
    g.box(CX + Math.max(3, halfBeam - 4), botY + 2, lz, CX + halfBeam, gunwaleY, lz, wallCore, 'timber');
    // Outer painted hull strakes (100% preserved wood-plank texture on visible exterior!)
    g.box(CX - halfBeam, botY + 2, lz, CX - halfBeam, gunwaleY, lz, wallMat, 'timber');
    g.box(CX + halfBeam, botY + 2, lz, CX + halfBeam, gunwaleY, lz, wallMat, 'timber');
    // Iron strake wales along waterline (plank-aligned metal grain)
    g.box(CX - halfBeam, 34, lz, CX - halfBeam, 38, lz, ironBand, 'iron');
    g.box(CX + halfBeam, 34, lz, CX + halfBeam, 38, lz, ironBand, 'iron');

    // Lower cargo hold floor (unseen underside solid, planked painted top surface)
    if (halfBeam > 18) {
      g.box(CX - (halfBeam - 4), HOLD_Y - 2, lz, CX + (halfBeam - 4), HOLD_Y - 1, lz, oakCoreMid, 'timber');
      g.box(CX - (halfBeam - 4), HOLD_Y, lz, CX + (halfBeam - 4), HOLD_Y, lz, oakLight, 'timber');
    }
    // Main weather deck (leave central hatch open on midship; painted top planks, solid underside)
    if (halfBeam > 14) {
      const hatchOpen = segmentName === 'mid' && lz > 92 && lz < 132;
      if (!hatchOpen) {
        g.box(CX - (halfBeam - 4), DECK_Y - 2, lz, CX + (halfBeam - 4), DECK_Y - 1, lz, oakCoreMid, 'timber');
        g.box(CX - (halfBeam - 4), DECK_Y, lz, CX + (halfBeam - 4), DECK_Y, lz, oakLight, 'timber');
      } else {
        g.box(CX - (halfBeam - 4), DECK_Y - 2, lz, CX - 14, DECK_Y - 1, lz, oakCoreMid, 'timber');
        g.box(CX - (halfBeam - 4), DECK_Y, lz, CX - 14, DECK_Y, lz, oakLight, 'timber');
        g.box(CX + 14, DECK_Y - 2, lz, CX + (halfBeam - 4), DECK_Y - 1, lz, oakCoreMid, 'timber');
        g.box(CX + 14, DECK_Y, lz, CX + (halfBeam - 4), DECK_Y, lz, oakLight, 'timber');
      }
    }
    // Stern quarterdeck ceiling/floor
    if (isSternCastle && halfBeam > 14) {
      g.box(CX - (halfBeam - 4), QDECK_Y - 2, lz, CX + (halfBeam - 4), QDECK_Y - 1, lz, oakCoreDark, 'timber');
      g.box(CX - (halfBeam - 4), QDECK_Y, lz, CX + (halfBeam - 4), QDECK_Y, lz, oakDark, 'timber');
    }
    // Forecastle raised deck
    if (isForeCastle && halfBeam > 10) {
      g.box(CX - (halfBeam - 4), DECK_Y + 20, lz, CX + (halfBeam - 4), DECK_Y + 21, lz, oakCoreDark, 'timber');
      g.box(CX - (halfBeam - 4), DECK_Y + 22, lz, CX + (halfBeam - 4), DECK_Y + 22, lz, oakDark, 'timber');
    }
  }

  // Segment-specific features
  if (segmentName === 'stern') {
    // Stern transom gilded window gallery, 3 stern lanterns & rudder
    g.box(CX - 34, QDECK_Y + 4, 2, CX + 34, QDECK_Y + 14, 6, brass, 'brass');
    for (let wi = -2; wi <= 2; wi++) {
      g.box(CX + wi * 12 - 4, QDECK_Y + 6, 1, CX + wi * 12 + 4, QDECK_Y + 12, 5, paint('glaze', 0xebb854), 'brass');
    }
    for (const lx of [CX - 20, CX, CX + 20]) {
      g.box(lx - 3, QDECK_Y + 16, 2, lx + 3, QDECK_Y + 24, 6, brass, 'brass');
    }
    // Rudder blade and brass helm wheel move into pivoted child sub-grids (zero duplicates).
    // Mizzen mast lower step & helm pedestal
    g.box(CX - 4, DECK_Y, 36, CX + 4, SEG_Y - 1, 44, oakDark, 'timber');
    g.box(CX - 4, QDECK_Y, 12, CX + 4, QDECK_Y + 18, 18, oakDark, 'timber');
  } else if (segmentName === 'mid') {
    // Main mast lower step
    g.box(CX - 5, HOLD_Y, 108, CX + 5, SEG_Y - 1, 116, oakDark, 'timber');
    // Brass waist mooring bollards
    g.box(CX - 76, DECK_Y, 150, CX - 70, DECK_Y + 8, 156, brass, 'brass');
    g.box(CX + 70, DECK_Y, 150, CX + 76, DECK_Y + 8, 156, brass, 'brass');
  } else if (segmentName === 'bow') {
    // Fore mast lower step & bowsprit heel
    g.box(CX - 4, DECK_Y, 56, CX + 4, SEG_Y - 1, 64, oakDark, 'timber');
    g.box(CX - 4, DECK_Y + 26, 164, CX + 4, DECK_Y + 32, SEG_Z - 1, oakDark, 'timber');
    g.box(CX - 3, DECK_Y + 24, SEG_Z - 4, CX + 3, DECK_Y + 34, SEG_Z - 1, brass, 'brass');
  }

  ctx?.inspectGrid?.(g, segmentName, offset);
  return buildCraftAssetHandle(`${entryId}_${segmentName}`, g, { lodLevel });
}

function buildUpperMastRig(rigName, heightVox, lowerYardHW, topYardHW, lodLevel, ctx, offset) {
  const gx = Math.min(240, lowerYardHW * 2 + 12);
  const gy = Math.min(256, heightVox);
  const gz = 32;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass', 'fabric'],
  });
  const oakDark = paint('timber', 0x4b321d);
  const oakLight = paint('timber', 0x8f6239);
  const ironDark = paint('metal', 0x3b3f46);
  const brass = paint('metal', 0xcba14a);
  const nestY = Math.round(gy * 0.52);
  const topY = Math.round(gy * 0.84);
  g.box(cx - 4, 0, cz - 4, cx + 4, nestY + 6, cz + 4, oakDark, 'timber');
  g.box(cx - 3, nestY, cz - 3, cx + 3, topY + 6, cz + 3, oakLight, 'timber');
  g.box(cx - 2, topY, cz - 2, cx + 2, gy - 6, cz + 2, oakLight, 'timber');
  g.box(cx - 4, gy - 6, cz - 4, cx + 4, gy - 2, cz + 4, brass, 'brass');
  // Fighting-top crow's nest
  g.box(cx - 15, nestY - 2, cz - 12, cx + 15, nestY + 1, cz + 12, oakDark, 'timber');
  g.box(cx - 15, nestY + 2, cz - 12, cx + 15, nestY + 6, cz + 12, brass, 'brass');
  g.clearBox(cx - 12, nestY + 2, cz - 9, cx + 12, nestY + 7, cz + 9);
  g.box(cx - 4, nestY - 2, cz - 4, cx + 4, nestY + 8, cz + 4, oakDark, 'timber');
  // Lower course & topsail yardarms aligned directly to XPBD sail top edges
  g.box(cx - lowerYardHW, nestY - 8, cz + 3, cx + lowerYardHW, nestY - 3, cz + 8, oakDark, 'timber');
  g.box(cx - topYardHW, topY - 4, cz + 3, cx + topYardHW, topY, cz + 7, oakDark, 'timber');
  g.box(cx - Math.round(topYardHW * 0.68), gy - 14, cz + 3, cx + Math.round(topYardHW * 0.68), gy - 11, cz + 6, oakLight, 'timber');
  g.box(cx - 5, nestY - 7, cz - 2, cx + 5, nestY - 4, cz + 5, ironDark, 'iron');
  ctx?.inspectGrid?.(g, rigName, offset);
  return buildCraftAssetHandle(`${entryId}_${rigName}`, g, { lodLevel });
}

function buildGalleonBowsprit(lodLevel, ctx, offset) {
  const gx = 72;
  const gy = 88;
  const gz = 144;
  const cx = Math.floor(gx / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass', 'fabric'],
  });
  const oakDark = paint('timber', 0x4b321d);
  const brass = paint('metal', 0xcba14a);
  for (let lz = 0; lz < gz - 4; lz++) {
    const t = lz / (gz - 5);
    const y = Math.round(6 + t * 66);
    const r = t < 0.55 ? 3 : 2;
    g.box(cx - r, y - r, lz, cx + r, y + r, lz + 1, oakDark, 'timber');
  }
  g.box(cx - 28, 40, 74, cx + 28, 43, 77, oakDark, 'timber');
  g.box(cx - 3, 68, gz - 6, cx + 3, 74, gz - 1, brass, 'brass');
  ctx?.inspectGrid?.(g, 'bowsprit', offset);
  return buildCraftAssetHandle(`${entryId}_bowsprit`, g, { lodLevel });
}

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = safeCtx.lodLevel ?? safeCtx.lod ?? 0;
  const segSpecs = [
    { name: 'stern', zStartGlobal: 0, zOffsetM: -14.0 },
    { name: 'mid', zStartGlobal: SEG_Z, zOffsetM: 0.0 },
    { name: 'bow', zStartGlobal: SEG_Z * 2, zOffsetM: 14.0 },
  ];

  const mergedBuffers = [];
  const unionMin = { x: Infinity, y: Infinity, z: Infinity };
  const unionMax = { x: -Infinity, y: -Infinity, z: -Infinity };
  const distinctColors = new Set();
  let totalVerts = 0;
  let totalTris = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let effVoxelSize = VS;

  function appendPart(h, ox, oy, oz) {
    const bufs = h.object3D?.buffers || [];
    for (const buf of bufs) {
      const pos = buf.positions || buf.position;
      if (pos) {
        for (let i = 0; i < pos.length; i += 3) {
          pos[i] += ox;
          pos[i + 1] += oy;
          pos[i + 2] += oz;
        }
        totalVerts += pos.length / 3;
      }
      if (buf.colors) {
        const cols = buf.colors;
        for (let i = 0; i < cols.length; i += 3) {
          const r = Math.max(0, Math.min(255, Math.round(cols[i] * 255)));
          const g = Math.max(0, Math.min(255, Math.round(cols[i + 1] * 255)));
          const b = Math.max(0, Math.min(255, Math.round(cols[i + 2] * 255)));
          distinctColors.add((r << 16) | (g << 8) | b);
        }
      }
      mergedBuffers.push(buf);
    }
    if (h.stats) {
      if (Number.isFinite(h.stats.triangleCount)) totalTris += h.stats.triangleCount;
      if (Number.isFinite(h.stats.quadCount)) totalQuads += h.stats.quadCount;
      if (Number.isFinite(h.stats.solidVoxels)) totalSolidVoxels += h.stats.solidVoxels;
      if (Number.isFinite(h.stats.voxelSizeMeters)) effVoxelSize = h.stats.voxelSizeMeters;
    }
    const b = h.bounds;
    if (b) {
      unionMin.x = Math.min(unionMin.x, b.min.x + ox);
      unionMin.y = Math.min(unionMin.y, b.min.y + oy);
      unionMin.z = Math.min(unionMin.z, b.min.z + oz);
      unionMax.x = Math.max(unionMax.x, b.max.x + ox);
      unionMax.y = Math.max(unionMax.y, b.max.y + oy);
      unionMax.z = Math.max(unionMax.z, b.max.z + oz);
    }
  }

  for (const s of segSpecs) {
    appendPart(buildSegment(s.name, s.zStartGlobal, lodLevel, safeCtx, [0, 0, s.zOffsetM]), 0, 0, s.zOffsetM);
  }
  // Full-height stepped galleon masts (mizzen, main, fore) + angled bowsprit anchored cleanly to all XPBD sails
  const mizzenZ = -14.0 + (40 - 112) * VS;
  const mainZ = (112 - 112) * VS;
  const foreZ = 14.0 + (60 - 112) * VS;
  appendPart(buildUpperMastRig('mizzen_rig', 180, 56, 42, lodLevel, safeCtx, [0, 8.75, mizzenZ]), 0, 8.75, mizzenZ);
  appendPart(buildUpperMastRig('main_rig', 256, 98, 76, lodLevel, safeCtx, [0, 8.75, mainZ]), 0, 8.75, mainZ);
  appendPart(buildUpperMastRig('fore_rig', 228, 86, 66, lodLevel, safeCtx, [0, 8.75, foreZ]), 0, 8.75, foreZ);
  appendPart(buildGalleonBowsprit(lodLevel, safeCtx, [0, 4.6, 20.5]), 0, 4.6, 20.5);

  const measureOcc = (grid) => {
    const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
    let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
    const strideY = X * Z;
    for (let y = 0; y < Y; y++) {
      const yOff = y * strideY;
      for (let z = 0; z < Z; z++) {
        const zOff = yOff + z * X;
        for (let x = 0; x < X; x++) {
          if (!cells[zOff + x]) continue;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
    return { minX, maxX, minY, maxY, minZ, maxZ };
  };
  const shiftHandlePos = (hnd, dx, dy, dz) => {
    if (dx === 0 && dy === 0 && dz === 0) return;
    const seen = new Set();
    for (const buf of hnd.object3D?.buffers ?? []) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
    }
    if (hnd.bounds?.min && hnd.bounds?.max) {
      hnd.bounds.min.x = +(hnd.bounds.min.x + dx).toFixed(4);
      hnd.bounds.min.y = +(hnd.bounds.min.y + dy).toFixed(4);
      hnd.bounds.min.z = +(hnd.bounds.min.z + dz).toFixed(4);
      hnd.bounds.max.x = +(hnd.bounds.max.x + dx).toFixed(4);
      hnd.bounds.max.y = +(hnd.bounds.max.y + dy).toFixed(4);
      hnd.bounds.max.z = +(hnd.bounds.max.z + dz).toFixed(4);
    }
  };

  const oakDark = paint('timber', 0x4b321d);
  const brass = paint('metal', 0xcba14a);
  const rudderSub = new VoxelCraftGrid(5, 45, 9, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudderSub.box(0, 0, 0, 4, 44, 8, oakDark, 'timber');
  const wheelSub = new VoxelCraftGrid(17, 17, 3, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  wheelSub.box(0, 7, 0, 16, 9, 2, brass, 'brass');
  wheelSub.box(7, 0, 0, 9, 16, 2, brass, 'brass');

  const sternOffZ = -14.0 - (SEG_Z * 0.5) * VS;
  const partSpecs = [
    { id: 'kp_helm_wheel', node: 'galleon_helm_wheel', kind: 'rotor', axis: [0, 0, 1], amplitude: 6.2832, rangeDeg: Object.freeze([0, 360]), originCell: [CX - 8, QDECK_Y + 10, 19], pivotCell: [CX + 0.5, QDECK_Y + 18.5, 20.5], sub: wheelSub },
    { id: 'kp_stern_rudder', node: 'galleon_rudder', kind: 'hinge', axis: [0, 1, 0], amplitude: 0.5585, rangeDeg: Object.freeze([-32, 32]), originCell: [CX - 2, 12, 0], pivotCell: [CX + 0.5, 34.5, 8.5], sub: rudderSub },
  ];
  const children = [];
  const subHandles = [];
  const resolvedKineticParts = [];
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - CX) * VS).toFixed(4),
      +(p.pivotCell[1] * VS).toFixed(4),
      +(p.pivotCell[2] * VS + sternOffZ).toFixed(4),
    ];
    safeCtx?.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenter = [(sb.minX + sb.maxX + 1) * 0.5, (sb.minY + sb.maxY + 1) * 0.5, (sb.minZ + sb.maxZ + 1) * 0.5];
    shiftHandlePos(
      subHandle,
      (subCenter[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenter[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenter[2] + p.originCell[2] - p.pivotCell[2]) * VS
    );
    children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...pivot]) },
    });
    subHandles.push(subHandle);
    totalVerts += subHandle.stats?.vertexCount || 0;
    totalTris += subHandle.stats?.triangleCount || 0;
    totalQuads += subHandle.stats?.quadCount || 0;
    totalSolidVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      id: p.id,
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      pivot: Object.freeze([...pivot]),
      axis: Object.freeze([...p.axis]),
      rangeDeg: p.rangeDeg,
    }));
  }

  const stats = {
    vertexCount: totalVerts,
    triangleCount: totalTris,
    quadCount: totalQuads,
    solidVoxels: totalSolidVoxels,
    voxelSizeMeters: effVoxelSize,
    drawCalls: mergedBuffers.length + subHandles.length,
    distinctColorCount: distinctColors.size,
    segmentCount: 3,
    hasBakedAO: true,
  };

  let disposed = false;
  const bounds = { min: unionMin, max: unionMax };
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${resolvedId}_craft_v2`,
    assetId: resolvedId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    bounds,
    buffers: mergedBuffers,
    children,
    stats,
    userData: { assetId: resolvedId, craftTier: 'v2_sculpted', hasBakedAO: true, segmentCount: 3 },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      for (const sh of subHandles) sh.dispose?.();
    },
  };

  return {
    assetId: resolvedId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds,
    stats,
    spec,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    kineticParts: Object.freeze(resolvedKineticParts),
    groundOffsetY: 0,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_oceangoing_threemast_galleon', 'flagship_ocean'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
