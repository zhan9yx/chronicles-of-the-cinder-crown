/**
 * @file src/content/packs/buildings_civic/index.js
 * Track C C1-05 + Round C5-07 + V3.2 W01 Carbon-02 Lazy-Loadable Asset Pack: pack_c1_buildings_civic_landmarks
 * 20 Royal-Capital, Harbor, Fortification, and Urban Streetscape Civic Micro-Voxel Buildings:
 * - 12 preserved `c1_civic_*` civic/commercial landmarks upgraded with 10-layer facade relief
 * - 8 new `c5_civ_*` city defense and streetscape civic facilities
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all geometry/meshes created inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { CIVIC_POLITY_IDS, resolveCivicPolityPalette } from './palettes.js';
import { CIVIC_ORIGINAL_LANDMARK_ENTRIES } from './civicLandmarks.js';
import { CIVIC_STREET_FACILITY_ENTRIES } from './civicStreetFacilities.js';
import { countUnsupportedFloatingVoxels, computeFacadeReliefStats } from './voxelMesher.js';
import {
  TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
  buildTwinBelfrySanctuaryMonumentSlice,
} from './mastercraftPart1.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './r18_c1_civic_astral_orrery_alchemical_spire.js';
import * as _p2Mod1 from './r18_c1_civic_dawn_crown_twin_belfry_sanctuary.js';
import * as _p2Mod2 from './r18_c1_civic_emeraldbough_conservatory_herbarium.js';
import * as _p2Mod3 from './r18_c1_civic_greyharbor_gantry_drydock_shipyard.js';
import * as _p2Mod4 from './r18_c1_civic_ironthorn_bastion_magistrate_ward.js';
import * as _p2Mod5 from './r18_c1_civic_morningstar_stepped_vault_auction_hall.js';
import * as _p2Mod6 from './r18_c5_civ_bridgehead_customs_guardhouse.js';
import * as _p2Mod7 from './r18_c5_civ_carillon_astronomic_clocktower.js';
import * as _p2Mod8 from './r18_c5_civ_masonry_sewer_sluice_gate_vault.js';
import * as _p2Mod9 from './r18_c5_civ_twin_turret_portcullis_gatehouse.js';

export const CIVIC_LANDMARK_ENTRIES = Object.freeze([
  ...CIVIC_ORIGINAL_LANDMARK_ENTRIES,
  ...CIVIC_STREET_FACILITY_ENTRIES,
]);

export {
  CIVIC_POLITY_IDS,
  CIVIC_ORIGINAL_LANDMARK_ENTRIES,
  CIVIC_STREET_FACILITY_ENTRIES,
  TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
  buildTwinBelfrySanctuaryMonumentSlice,
  resolveCivicPolityPalette,
  countUnsupportedFloatingVoxels,
  computeFacadeReliefStats,
};

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalComplexBase',
  'ArchitecturalMassingAndDecayBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_buildings_civic_landmarks',
  packVersion: '1.1.0',
  craftTier: 'v3_mastercraft',
  domain: 'buildings_civic',
  polityIds: CIVIC_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: CIVIC_LANDMARK_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      CIVIC_LANDMARK_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c1_buildings_civic_landmarks',
      entries: CIVIC_LANDMARK_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_civic_astral_orrery_alchemical_spire: Object.freeze({ mod: _p2Mod0, vs: 0.125, span: Object.freeze([96, 160, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.625, y: 0.0, z: -4.875 }), max: Object.freeze({ x: 4.625, y: 19.375, z: 4.875 }) }), kineticParts: [{"node": "orrery_spire_brass_ring", "mode": "spin", "axis": [0, 1, 0]}, {"node": "orrery_spire_dome_shutter", "mode": "hinge", "axis": [1, 0, 0]}] }),
  c1_civic_dawn_crown_twin_belfry_sanctuary: Object.freeze({ mod: _p2Mod1, vs: 0.125, span: Object.freeze([148, 166, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -7.9375, y: 0.0, z: -7.375 }), max: Object.freeze({ x: 7.9375, y: 20.375, z: 7.375 }) }), kineticParts: [{"node": "belfry_bell_west", "mode": "pendulum", "axis": [0, 0, 1]}, {"node": "belfry_bell_east", "mode": "pendulum", "axis": [0, 0, 1]}] }),
  c1_civic_emeraldbough_conservatory_herbarium: Object.freeze({ mod: _p2Mod2, vs: 0.0625, span: Object.freeze([192, 180, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0938, y: 0.0, z: -4.4688 }), max: Object.freeze({ x: 5.0938, y: 11.0625, z: 4.4688 }) }), kineticParts: [{"node": "conservatory_dome_vent_east", "mode": "hinge", "axis": [0, 0, 1]}, {"node": "conservatory_dome_vent_west", "mode": "hinge", "axis": [0, 0, 1]}], furnishingMeta: {"id": "c1_civic_emeraldbough_conservatory_herbarium", "name": "翡翠枝植物温室标本馆", "nameEn": "Emerald Bough Botanical Conservatory and Herbarium", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_conservatory_main_portal", "actionId": "enter_emeraldbough_conservatory", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.3125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.8125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.8125}, "yawRad": 3.141592653589793}}, {"id": "socket_conservatory_plaque", "actionId": "read_conservatory_dedication_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.375, "y": 0, "z": 4.3125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.375, "y": 0, "z": 4.8125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.375, "y": 0, "z": 4.8125}, "yawRad": 3.141592653589793}}, {"id": "socket_vent_crank_east", "actionId": "toggle_conservatory_dome_vent_east", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 3.875, "y": 3.375, "z": -0.25}, "yawRad": -1.5707963267948966}, "approachLocal": {"position": {"x": 3.5, "y": 3.375, "z": -0.25}, "yawRad": -1.5707963267948966}, "exitLocal": {"position": {"x": 3.5, "y": 3.375, "z": -0.25}, "yawRad": -1.5707963267948966}}, {"id": "socket_vent_crank_west", "actionId": "toggle_conservatory_dome_vent_west", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -3.875, "y": 3.375, "z": -0.25}, "yawRad": 1.5707963267948966}, "approachLocal": {"position": {"x": -3.5, "y": 3.375, "z": -0.25}, "yawRad": 1.5707963267948966}, "exitLocal": {"position": {"x": -3.5, "y": 3.375, "z": -0.25}, "yawRad": 1.5707963267948966}}]} }),
  c1_civic_greyharbor_gantry_drydock_shipyard: Object.freeze({ mod: _p2Mod3, vs: 0.12, span: Object.freeze([144, 126, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -8.46, y: 0.0, z: -5.64 }), max: Object.freeze({ x: 8.46, y: 15.12, z: 5.64 }) }), kineticParts: [{"node": "gantry_crane_trolley", "mode": "slide", "axis": [0, 0, 1]}, {"node": "drydock_sluice_gate", "mode": "slide", "axis": [0, 1, 0]}] }),
  c1_civic_ironthorn_bastion_magistrate_ward: Object.freeze({ mod: _p2Mod4, vs: 0.1, span: Object.freeze([148, 120, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -6.75, y: 0.0, z: -4.85 }), max: Object.freeze({ x: 6.75, y: 12.0, z: 4.85 }) }), kineticParts: [{"node": "magistrate_ward_iron_gate", "mode": "slide", "axis": [0, 1, 0]}, {"node": "magistrate_ward_civic_bell", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c1_civic_morningstar_stepped_vault_auction_hall: Object.freeze({ mod: _p2Mod5, vs: 0.125, span: Object.freeze([128, 128, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.5625, y: 0.0, z: -6.8125 }), max: Object.freeze({ x: 6.5625, y: 15.5, z: 6.8125 }) }), kineticParts: [{"node": "morningstar_auction_bell", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "morningstar_vault_grille", "mode": "slide", "axis": [0, 1, 0]}] }),
  c5_civ_bridgehead_customs_guardhouse: Object.freeze({ mod: _p2Mod6, vs: 0.0625, span: Object.freeze([196, 166, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4063, y: 0.0, z: -3.75 }), max: Object.freeze({ x: 5.4063, y: 10.3125, z: 3.75 }) }), kineticParts: [{"node": "customs_barrier_arm", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "customs_portcullis_grate", "mode": "slide", "axis": [0, -1, 0]}], furnishingMeta: {"id": "c5_civ_bridgehead_customs_guardhouse", "name": "桥头关税哨楼", "nameEn": "Bridgehead Customs Guardhouse", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_guardhouse_south_portal", "actionId": "enter_customs_guardhouse", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": -0.125, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -0.125, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.125, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}, {"id": "socket_guardhouse_east_door", "actionId": "enter_customs_checkpoint_side", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 4.625, "y": 0, "z": 0.6875}, "yawRad": -1.5707963267948966}, "approachLocal": {"position": {"x": 5.125, "y": 0, "z": 0.6875}, "yawRad": -1.5707963267948966}, "exitLocal": {"position": {"x": 5.125, "y": 0, "z": 0.6875}, "yawRad": -1.5707963267948966}}, {"id": "socket_customs_barrier_control", "actionId": "operate_bridgehead_toll_barrier", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 4.5, "y": 0, "z": -1.125}, "yawRad": 0}, "approachLocal": {"position": {"x": 4.5, "y": 0, "z": -1.625}, "yawRad": 0}, "exitLocal": {"position": {"x": 4.5, "y": 0, "z": -1.625}, "yawRad": 0}}, {"id": "socket_portcullis_winch_control", "actionId": "operate_guardhouse_portcullis", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -0.125, "y": 3.375, "z": 2}, "yawRad": 0}, "approachLocal": {"position": {"x": -0.125, "y": 3.375, "z": 1.5}, "yawRad": 0}, "exitLocal": {"position": {"x": -0.125, "y": 3.375, "z": 1.5}, "yawRad": 0}}, {"id": "socket_customs_tariff_board", "actionId": "read_bridgehead_tariff_notice", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.625, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.625, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.625, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}]} }),
  c5_civ_carillon_astronomic_clocktower: Object.freeze({ mod: _p2Mod7, vs: 0.125, span: Object.freeze([96, 148, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8125, y: 0.0, z: -5.125 }), max: Object.freeze({ x: 4.8125, y: 18.375, z: 5.125 }) }), kineticParts: [{"node": "clocktower_dial_hand", "mode": "clock", "axis": [0, 0, 1]}, {"node": "clocktower_hour_hand", "mode": "clock", "axis": [0, 0, 1]}, {"node": "carillon_bell_main", "mode": "pendulum", "axis": [1, 0, 0]}] }),
  c5_civ_masonry_sewer_sluice_gate_vault: Object.freeze({ mod: _p2Mod8, vs: 0.1, span: Object.freeze([128, 104, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3, y: 0.0, z: -4.7 }), max: Object.freeze({ x: 5.3, y: 10.4, z: 4.7 }) }), kineticParts: [{"node": "sluice_iron_grate", "mode": "slide", "axis": [0, 1, 0]}, {"node": "sluice_winch_wheel", "mode": "rotate", "axis": [0, 0, 1]}] }),
  c5_civ_twin_turret_portcullis_gatehouse: Object.freeze({ mod: _p2Mod9, vs: 0.078125, span: Object.freeze([216, 180, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -7.2656, y: 0.0, z: -3.5547 }), max: Object.freeze({ x: 7.2656, y: 13.9844, z: 3.5547 }) }), kineticParts: [{"node": "gatehouse_iron_portcullis", "mode": "slide", "axis": [0, -1, 0]}, {"node": "portcullis_winch_drum", "mode": "hinge", "axis": [1, 0, 0]}], furnishingMeta: {"id": "c5_civ_twin_turret_portcullis_gatehouse", "name": "双塔吊闸城门楼", "nameEn": "Twin-Turret Portcullis Gatehouse", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_gatehouse_main_arch", "actionId": "pass_portcullis_gatehouse", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.9063}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6875}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.6875}, "yawRad": 3.141592653589793}}, {"id": "socket_west_guardroom_door", "actionId": "enter_west_guardroom", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": -2.6562, "y": 0, "z": -3.9062}, "yawRad": 0}, "approachLocal": {"position": {"x": -2.6562, "y": 0, "z": -4.6875}, "yawRad": 0}, "exitLocal": {"position": {"x": -2.6562, "y": 0, "z": -4.6875}, "yawRad": 0}}, {"id": "socket_east_guardroom_door", "actionId": "enter_east_guardroom", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 2.6563, "y": 0, "z": -3.9062}, "yawRad": 0}, "approachLocal": {"position": {"x": 2.6563, "y": 0, "z": -4.6875}, "yawRad": 0}, "exitLocal": {"position": {"x": 2.6563, "y": 0, "z": -4.6875}, "yawRad": 0}}, {"id": "socket_portcullis_control", "actionId": "toggle_gatehouse_portcullis", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -0.9375, "y": 4.2188, "z": 2.0313}, "yawRad": 0}, "approachLocal": {"position": {"x": -0.9375, "y": 4.2188, "z": 1.25}, "yawRad": 0}, "exitLocal": {"position": {"x": -0.9375, "y": 4.2188, "z": 1.25}, "yawRad": 0}}, {"id": "socket_winch_drum_control", "actionId": "crank_portcullis_winch_drum", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0.9375, "y": 4.2188, "z": 2.0313}, "yawRad": 0}, "approachLocal": {"position": {"x": 0.9375, "y": 4.2188, "z": 1.25}, "yawRad": 0}, "exitLocal": {"position": {"x": 0.9375, "y": 4.2188, "z": 1.25}, "yawRad": 0}}, {"id": "socket_gatehouse_crest_plaque", "actionId": "read_gatehouse_city_crest", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.875, "y": 0, "z": 3.9063}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.875, "y": 0, "z": 4.6875}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.875, "y": 0, "z": 4.6875}, "yawRad": 3.141592653589793}}]} }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
