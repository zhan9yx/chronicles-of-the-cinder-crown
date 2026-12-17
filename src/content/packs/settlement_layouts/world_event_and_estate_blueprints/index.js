/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/index.js
 * Wave 8 Round C9 Subagent 10/10 Isolated Lazy Asset Pack:
 * pack_c9_world_event_and_estate_blueprints
 *
 * 28 portable plot_local blueprints & world-event renewal architectural variants:
 * - 6 Pastoral & Estate Manors
 * - 8 Cross-City Commercial Branch Shop Blueprints
 * - 4 Portable Caravan & Expedition Base Camps
 * - 5 Post-War Reconstruction Renewal Variants
 * - 5 Four-Season & Grand Festival Renewal Variants
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names, zero Mithril
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 * - Zero hardcoded world coordinates or live-asset fields (100% plot_local PortableBlueprint)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ESTATE_AND_BRANCH_ENTRIES } from './estateAndBranchBlueprints.js';
import { RENEWAL_AND_FESTIVAL_ENTRIES } from './renewalAndFestivalVariants.js';
import {
  buildBlueprintDescriptorMetricsIndex,
  countUnsupportedFloatingVoxels,
} from './blueprintVoxelEngine.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c9_blp_baycliff_belvedere_villa.js';
import * as _p2Mod1 from './r18_c9_blp_rebraced_timber_granary.js';
import * as _p2Mod2 from './r18_c9_blp_reopened_hearth_smithy.js';
import * as _p2Mod3 from './r18_c9_blp_silk_dyehouse_branch.js';
import * as _p45Mod0 from './p5b_highland_hearth_manor.js';
import * as _p45Mod1 from './p4s2_steppe_felt_trade_camp.js';
import * as _p45Mod2 from './p4s2_twin_wagon_caravan_camp.js';

export const PACK_ID = 'pack_c9_world_event_and_estate_blueprints';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'SettlementLayoutPlannerBase',
]);

const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_W01_IDS = new Set([
  'c9_blp_antiquarian_tome_branch',
  'c9_blp_fountain_atrium_courtyard',
  'c9_blp_glasshouse_tea_parlor',
  'c9_blp_lantern_gala_tavern',
  'c9_blp_pennant_guild_exchange',
  'c9_blp_redredged_canal_watermill',
  'c9_blp_seaview_tavern_branch',
  'c9_blp_vineyard_estate_manor',
  'c9_blp_waterwheel_smithy_branch',
  'c9_blp_windmill_granary_estate',
]);

const DESCRIPTOR_METRICS_BY_ID = buildBlueprintDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function verifyBlueprintDescriptorMetrics(allEntries) {
  const knownIds = new Set();
  for (let i = 0; i < allEntries.length; i += 1) {
    const entry = allEntries[i];
    const baseEntry = entry.budgetVariant ?? entry;
    const id = entry.id;
    knownIds.add(id);
    const measured = DESCRIPTOR_METRICS_BY_ID.get(id);
    if (!measured) {
      throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${PACK_ID}`);
    }
    const budget = baseEntry.budget;
    if (
      !Number.isFinite(budget.voxelSizeMeters) ||
      Math.abs(measured.voxelSizeMeters - budget.voxelSizeMeters) > DESCRIPTOR_METRICS_VOXEL_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json voxelSizeMeters mismatch for "${id}": stored=${measured.voxelSizeMeters}, expected=${budget.voxelSizeMeters}`
      );
    }
    if (measured.declaredVertices !== budget.declaredVertices) {
      throw new Error(
        `descriptorMetrics.json declaredVertices mismatch for "${id}": stored=${measured.declaredVertices}, expected=${budget.declaredVertices}`
      );
    }
    if (measured.declaredPrimitives !== budget.declaredPrimitives) {
      throw new Error(
        `descriptorMetrics.json declaredPrimitives mismatch for "${id}": stored=${measured.declaredPrimitives}, expected=${budget.declaredPrimitives}`
      );
    }
    if (measured.declaredDrawCalls !== budget.declaredDrawCalls) {
      throw new Error(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${measured.declaredDrawCalls}, expected=${budget.declaredDrawCalls}`
      );
    }
    if (DESCRIPTOR_METRICS_W01_IDS.has(id) && !measured.mastercraftMeta) {
      throw new Error(`Missing descriptorMetrics.json mastercraftMeta for "${id}" in ${PACK_ID}`);
    }
  }
  if (DESCRIPTOR_METRICS_BY_ID.size !== knownIds.size) {
    const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
    throw new Error(
      `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${knownIds.size}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
    );
  }
}

export const WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES = Object.freeze([
  ...ESTATE_AND_BRANCH_ENTRIES,
  ...RENEWAL_AND_FESTIVAL_ENTRIES,
]);

verifyBlueprintDescriptorMetrics(WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES);

export const entries = WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelScope = null;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        const cancel = scope.onDispose(() => {
          cancelScope = null;
          disposeLoaded();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES,
      instances,
      dispose: disposeLoaded,
      get disposed() {
        return disposed;
      },
    });
  },

  dispose() {},
});

export {
  ESTATE_AND_BRANCH_ENTRIES,
  RENEWAL_AND_FESTIVAL_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c9_blp_baycliff_belvedere_villa: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([220, 192, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0313, y: 0.0, z: -4.5625 }), max: Object.freeze({ x: 6.0313, y: 11.0, z: 4.5625 }) }), kineticParts: [{"node": "belvedere_villa_iron_gate", "mode": "hinge", "axis": "y"}, {"node": "belvedere_villa_weathervane", "mode": "hinge", "axis": "y"}], furnishingMeta: {"entryId": "c9_blp_baycliff_belvedere_villa", "interactionSockets": [{"id": "socket_villa_main_portal", "actionId": "enter_baycliff_belvedere_villa", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1875, "z": 2.125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.1875, "z": 3}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.1875, "z": 3}, "yawRad": 3.141592653589793}}, {"id": "socket_villa_iron_gate", "actionId": "toggle_villa_iron_gate", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.25}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.75}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.75}, "yawRad": 3.141592653589793}}, {"id": "socket_villa_weathervane", "actionId": "inspect_villa_weathervane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 3.5, "z": 2.75}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 3.5, "z": 3.25}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 3.5, "z": 3.25}, "yawRad": 3.141592653589793}}, {"id": "socket_villa_estate_crest", "actionId": "read_villa_estate_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.5, "y": 0, "z": 4.25}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.5, "y": 0, "z": 4.75}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.5, "y": 0, "z": 4.75}, "yawRad": 3.141592653589793}}]} }),
  c9_blp_rebraced_timber_granary: Object.freeze({ mod: _p2Mod1, vs: 0.08, span: Object.freeze([168, 158, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.88, y: 0.0, z: -4.6 }), max: Object.freeze({ x: 5.88, y: 11.6, z: 4.6 }) }), kineticParts: [{"node": "timber_granary_hoist_arm", "mode": "pendulum", "axis": [0, 1, 0]}, {"node": "timber_granary_ridge_vent", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "timber_granary_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c9_blp_reopened_hearth_smithy: Object.freeze({ mod: _p2Mod2, vs: 0.1, span: Object.freeze([136, 112, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -6.1, y: 0.0, z: -4.15 }), max: Object.freeze({ x: 6.1, y: 11.0, z: 4.15 }) }), kineticParts: [{"node": "hearth_smithy_flue_damper", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "hearth_smithy_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c9_blp_silk_dyehouse_branch: Object.freeze({ mod: _p2Mod3, vs: 0.1, span: Object.freeze([140, 114, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -6.15, y: 0.0, z: -5.1 }), max: Object.freeze({ x: 6.15, y: 10.7, z: 5.1 }) }), kineticParts: [{"node": "dyehouse_branch_drying_rack", "mode": "translate", "axis": [0, 1, 0]}, {"node": "dyehouse_branch_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c9_blp_highland_hearth_manor: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([132, 110, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -6.2, y: 0.0, z: -5.2 }), max: Object.freeze({ x: 6.2, y: 10.8, z: 5.2 }) }) }),
  c9_blp_steppe_felt_trade_camp: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([180, 128, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -6.76, y: 0.0, z: -5.48 }), max: Object.freeze({ x: 6.76, y: 8.56, z: 5.48 }) }) }),
  c9_blp_twin_wagon_caravan_camp: Object.freeze({ mod: _p45Mod2, vs: 0.1, span: Object.freeze([160, 104, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -7.6, y: 0.0, z: -7.0 }), max: Object.freeze({ x: 7.6, y: 9.3, z: 7.0 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
