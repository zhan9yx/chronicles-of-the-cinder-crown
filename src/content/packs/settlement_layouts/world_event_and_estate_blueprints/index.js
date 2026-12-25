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
import * as _p4bMod0 from './p4b_antiquarian_tome_branch.js';
import * as _p4bMod1 from './p4b_brickoven_bakery_branch.js';
import * as _p4bMod2 from './p4b_corner_horology_branch.js';
import * as _p4bMod3 from './p4b_deepwell_outpost_stockade.js';
import * as _p4bMod4 from './p4b_fountain_atrium_courtyard.js';
import * as _p4bMod5 from './p4b_glasshouse_tea_parlor.js';
import * as _p4bMod6 from './p4b_huntgear_tannery_branch.js';
import * as _p4bMod7 from './p4b_lantern_gala_tavern.js';
import * as _p4bMod8 from './p4b_pennant_guild_exchange.js';
import * as _p4bMod9 from './p4b_pinebough_lantern_waystation.js';
import * as _p4bMod10 from './p4b_redredged_canal_watermill.js';
import * as _p4bMod11 from './p4b_renewed_stone_watchtower.js';
import * as _p4bMod12 from './p4b_riverbank_amphibious_depot.js';
import * as _p4bMod13 from './p4b_seaview_tavern_branch.js';
import * as _p4bMod14 from './p4b_vineyard_estate_manor.js';
import * as _p4bMod15 from './p4b_waterwheel_smithy_branch.js';
import * as _p4bMod16 from './p4b_wheatsheaf_festive_hall.js';
import * as _p4bMod17 from './p4b_whitebirch_spring_villa.js';
import * as _p4bMod18 from './p4b_windmill_granary_estate.js';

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
  c9_blp_reopened_hearth_smithy: Object.freeze({ mod: _p2Mod2, vs: 0.0625, span: Object.freeze([204, 153, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -6.375, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 6.375, y: 9.5625, z: 5.0 }) }), kineticParts: _p2Mod2.kineticParts, furnishingMeta: _p2Mod2.furnishingMeta }),
  c9_blp_silk_dyehouse_branch: Object.freeze({ mod: _p2Mod3, vs: 0.1, span: Object.freeze([140, 114, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -6.15, y: 0.0, z: -5.1 }), max: Object.freeze({ x: 6.15, y: 10.7, z: 5.1 }) }), kineticParts: [{"node": "dyehouse_branch_drying_rack", "mode": "translate", "axis": [0, 1, 0]}, {"node": "dyehouse_branch_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c9_blp_highland_hearth_manor: Object.freeze({ mod: _p45Mod0, vs: 0.0625, span: Object.freeze([204, 155, 153]), bounds: Object.freeze({ min: Object.freeze({ x: -6.375, y: 0, z: -4.7813 }), max: Object.freeze({ x: 6.375, y: 9.6875, z: 4.7813 }) }) }),
  c9_blp_steppe_felt_trade_camp: Object.freeze({ mod: _p45Mod1, vs: 0.0625, span: Object.freeze([180, 128, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -6.75, y: 0, z: -5.4688 }), max: Object.freeze({ x: 6.75, y: 8.5, z: 5.4688 }) }) }),
  c9_blp_twin_wagon_caravan_camp: Object.freeze({ mod: _p45Mod2, vs: 0.0625, span: Object.freeze([160, 104, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -7.5938, y: 0, z: -7 }), max: Object.freeze({ x: 7.5938, y: 9.25, z: 7 }) }) }),
  c9_blp_antiquarian_tome_branch: Object.freeze({ mod: _p4bMod0, vs: 0.0625, span: Object.freeze([220, 184, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -6.3125, y: -0.875, z: -4.625 }), max: Object.freeze({ x: 6.3125, y: 9.375, z: 4.625 }) }) }),
  c9_blp_brickoven_bakery_branch: Object.freeze({ mod: _p4bMod1, vs: 0.0625, span: Object.freeze([178, 176, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5625, y: 0, z: -4.375 }), max: Object.freeze({ x: 5.5625, y: 11, z: 4.375 }) }), kineticParts: _p4bMod1.kineticParts, furnishingMeta: _p4bMod1.furnishingMeta }),
  c9_blp_corner_horology_branch: Object.freeze({ mod: _p4bMod2, vs: 0.0625, span: Object.freeze([208, 206, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -6.3438, y: 0, z: -4.5625 }), max: Object.freeze({ x: 6.3438, y: 12.125, z: 4.5625 }) }) }),
  c9_blp_deepwell_outpost_stockade: Object.freeze({ mod: _p4bMod3, vs: 0.0625, span: Object.freeze([216, 188, 204]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0938, y: 0, z: -5.9375 }), max: Object.freeze({ x: 6.0938, y: 11.25, z: 5.9375 }) }) }),
  c9_blp_fountain_atrium_courtyard: Object.freeze({ mod: _p4bMod4, vs: 0.0625, span: Object.freeze([224, 192, 254]), bounds: Object.freeze({ min: Object.freeze({ x: -5.9688, y: -0.875, z: -7.5938 }), max: Object.freeze({ x: 5.9688, y: 8.875, z: 7.5938 }) }) }),
  c9_blp_glasshouse_tea_parlor: Object.freeze({ mod: _p4bMod5, vs: 0.0625, span: Object.freeze([244, 176, 172]), bounds: Object.freeze({ min: Object.freeze({ x: -6.9375, y: 0, z: -4.8438 }), max: Object.freeze({ x: 6.9375, y: 10, z: 4.8438 }) }) }),
  c9_blp_huntgear_tannery_branch: Object.freeze({ mod: _p4bMod6, vs: 0.0625, span: Object.freeze([202, 152, 143]), bounds: Object.freeze({ min: Object.freeze({ x: -6.3125, y: 0, z: -4.4688 }), max: Object.freeze({ x: 6.3125, y: 9.5, z: 4.4688 }) }), kineticParts: _p4bMod6.kineticParts, furnishingMeta: _p4bMod6.furnishingMeta }),
  c9_blp_lantern_gala_tavern: Object.freeze({ mod: _p4bMod7, vs: 0.0625, span: Object.freeze([224, 214, 206]), bounds: Object.freeze({ min: Object.freeze({ x: -6.3125, y: 0, z: -5.875 }), max: Object.freeze({ x: 6.3125, y: 12.8125, z: 5.875 }) }) }),
  c9_blp_pennant_guild_exchange: Object.freeze({ mod: _p4bMod8, vs: 0.0625, span: Object.freeze([226, 223, 158]), bounds: Object.freeze({ min: Object.freeze({ x: -7.0625, y: -0.875, z: -4.9375 }), max: Object.freeze({ x: 7.0625, y: 13.0625, z: 4.9375 }) }), kineticParts: _p4bMod8.kineticParts, furnishingMeta: _p4bMod8.furnishingMeta }),
  c9_blp_pinebough_lantern_waystation: Object.freeze({ mod: _p4bMod9, vs: 0.0625, span: Object.freeze([188, 172, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -4.7813, y: 0, z: -3.2813 }), max: Object.freeze({ x: 4.7813, y: 10.25, z: 3.2813 }) }) }),
  c9_blp_redredged_canal_watermill: Object.freeze({ mod: _p4bMod10, vs: 0.0625, span: Object.freeze([248, 196, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -7.2813, y: -0.875, z: -4.6875 }), max: Object.freeze({ x: 7.2813, y: 9.4375, z: 4.6875 }) }) }),
  c9_blp_renewed_stone_watchtower: Object.freeze({ mod: _p4bMod11, vs: 0.0625, span: Object.freeze([144, 228, 146]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4375, y: 0, z: -4.4063 }), max: Object.freeze({ x: 4.4375, y: 11.6875, z: 4.4063 }) }) }),
  c9_blp_riverbank_amphibious_depot: Object.freeze({ mod: _p4bMod12, vs: 0.0625, span: Object.freeze([188, 176, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4688, y: -1, z: -3.8438 }), max: Object.freeze({ x: 5.4688, y: 10, z: 3.8438 }) }) }),
  c9_blp_seaview_tavern_branch: Object.freeze({ mod: _p4bMod13, vs: 0.0625, span: Object.freeze([252, 184, 192]), bounds: Object.freeze({ min: Object.freeze({ x: -7.5313, y: 0, z: -5.7188 }), max: Object.freeze({ x: 7.5313, y: 10.0625, z: 5.7188 }) }) }),
  c9_blp_vineyard_estate_manor: Object.freeze({ mod: _p4bMod14, vs: 0.0625, span: Object.freeze([233, 165, 177]), bounds: Object.freeze({ min: Object.freeze({ x: -7.2813, y: -0.875, z: -5.5313 }), max: Object.freeze({ x: 7.2813, y: 9.4375, z: 5.5313 }) }), kineticParts: [], furnishingMeta: _p4bMod14.furnishingMeta }),
  c9_blp_waterwheel_smithy_branch: Object.freeze({ mod: _p4bMod15, vs: 0.0625, span: Object.freeze([236, 188, 178]), bounds: Object.freeze({ min: Object.freeze({ x: -6.4063, y: 0, z: -4.7188 }), max: Object.freeze({ x: 6.4063, y: 10.5, z: 4.7188 }) }) }),
  c9_blp_wheatsheaf_festive_hall: Object.freeze({ mod: _p4bMod16, vs: 0.0625, span: Object.freeze([216, 186, 186]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6563, y: -1, z: -5.1875 }), max: Object.freeze({ x: 5.6563, y: 10.0625, z: 5.1875 }) }) }),
  c9_blp_whitebirch_spring_villa: Object.freeze({ mod: _p4bMod17, vs: 0.0625, span: Object.freeze([200, 154, 154]), bounds: Object.freeze({ min: Object.freeze({ x: -6, y: 0, z: -4.5938 }), max: Object.freeze({ x: 6, y: 9.1875, z: 4.5938 }) }) }),
  c9_blp_windmill_granary_estate: Object.freeze({ mod: _p4bMod18, vs: 0.0625, span: Object.freeze([252, 224, 184]), bounds: Object.freeze({ min: Object.freeze({ x: -7.3125, y: -0.875, z: -4.7188 }), max: Object.freeze({ x: 7.3125, y: 11.3125, z: 4.7188 }) }) }),
});
function _splitMatteBufferSemantic(buf, classify) {
  const pos = buf.positions;
  const nrm = buf.normals;
  const col = buf.colors;
  const idx = buf.indices;
  if (!pos || !col || !idx || idx.length === 0) return [buf];
  const buckets = new Map();
  const triCount = idx.length / 3;
  for (let t = 0; t < triCount; t += 1) {
    const i0 = idx[t * 3];
    const i1 = idx[t * 3 + 1];
    const i2 = idx[t * 3 + 2];
    const r = Math.round(((col[i0 * 3] + col[i1 * 3] + col[i2 * 3]) / 3) * 255);
    const gr = Math.round(((col[i0 * 3 + 1] + col[i1 * 3 + 1] + col[i2 * 3 + 1]) / 3) * 255);
    const b = Math.round(((col[i0 * 3 + 2] + col[i1 * 3 + 2] + col[i2 * 3 + 2]) / 3) * 255);
    const y = (pos[i0 * 3 + 1] + pos[i1 * 3 + 1] + pos[i2 * 3 + 1]) / 3;
    const key = classify(y, r, gr, b);
    let bk = buckets.get(key);
    if (!bk) {
      bk = { pos: [], nrm: [], col: [], idx: [], map: new Map() };
      buckets.set(key, bk);
    }
    for (const vi of [i0, i1, i2]) {
      let nvi = bk.map.get(vi);
      if (nvi === undefined) {
        nvi = bk.pos.length / 3;
        bk.map.set(vi, nvi);
        bk.pos.push(pos[vi * 3], pos[vi * 3 + 1], pos[vi * 3 + 2]);
        if (nrm) bk.nrm.push(nrm[vi * 3], nrm[vi * 3 + 1], nrm[vi * 3 + 2]);
        bk.col.push(col[vi * 3], col[vi * 3 + 1], col[vi * 3 + 2]);
      }
      bk.idx.push(nvi);
    }
  }
  const out = [];
  for (const [key, bk] of buckets) {
    out.push({
      ...buf,
      materialKey: key,
      name: buf.name ? buf.name.replace('matte_voxel', key) : key,
      positions: new Float32Array(bk.pos),
      normals: nrm ? new Float32Array(bk.nrm) : undefined,
      colors: new Float32Array(bk.col),
      indices: bk.pos.length / 3 > 65535 ? new Uint32Array(bk.idx) : new Uint16Array(bk.idx),
    });
  }
  return out;
}

function _retagHandleMatte(handle, classify) {
  const o3d = handle?.object3D;
  if (!o3d || !Array.isArray(o3d.buffers)) return handle;
  const nextBuffers = [];
  for (const buf of o3d.buffers) {
    if (buf && buf.materialKey === 'matte_voxel') {
      nextBuffers.push(..._splitMatteBufferSemantic(buf, classify));
    } else {
      nextBuffers.push(buf);
    }
  }
  o3d.buffers = nextBuffers;
  if (Array.isArray(o3d.children) && o3d.children.length > 0) {
    const nextChildren = [];
    for (const ch of o3d.children) {
      if (ch?.name === 'voxel_craft_matte_voxel') continue;
      if (ch && Array.isArray(ch.buffers) && ch.buffers.some((b) => b?.materialKey === 'matte_voxel')) {
        const chBufs = [];
        for (const b of ch.buffers) {
          if (b?.materialKey === 'matte_voxel') chBufs.push(..._splitMatteBufferSemantic(b, classify));
          else chBufs.push(b);
        }
        nextChildren.push({ ...ch, buffers: chBufs });
      } else {
        nextChildren.push(ch);
      }
    }
    o3d.children = nextChildren;
  }
  return handle;
}

function _classifyCampMaterial(y, r, gr, b) {
  if (y <= 0.45 && Math.abs(r - gr) < 28 && Math.abs(gr - b) < 28) return 'ashlar';
  if (b > r + 15 && b > gr - 5) return 'fabric';
  if (r > gr + 35 && r > b + 35) return y > 4.2 ? 'tile' : 'fabric';
  if (r > 190 && gr > 180 && b > 165) return y > 3.8 ? 'fabric' : 'plaster';
  if (r > gr + 10 && gr > b + 12) return 'timber';
  return 'ashlar';
}

function _wrapPodSB4Entry(entry) {
  if (entry.id === 'c9_blp_steppe_felt_trade_camp') {
    const wrappedBuild = (ctx = {}) => {
      const h = _p45Mod1.build(ctx);
      if (h && Array.isArray(h.clothParts)) {
        // Shift inner front saffron banners outward slightly so front arch plaque stays clean
        h.clothParts = Object.freeze(
          h.clothParts.map((cp, idx) => {
            if (idx === 1 && cp.position?.[2] > 4) {
              return Object.freeze({ ...cp, position: Object.freeze([-1.95, 3.8125, 4.6563]), size: Object.freeze([0.58, 1.45]) });
            }
            if (idx === 2 && cp.position?.[2] > 4) {
              return Object.freeze({ ...cp, position: Object.freeze([1.85, 3.8125, 4.6563]), size: Object.freeze([0.58, 1.45]) });
            }
            return cp;
          })
        );
      }
      _retagHandleMatte(h, _classifyCampMaterial);
      if (h && h.spec) {
        h.spec = Object.freeze({ ...h.spec, voxelSizeMeters: 0.0625 });
      }
      return h;
    };
    return Object.freeze({
      ...entry,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: 0.0625 }),
      buildVisual: wrappedBuild,
    });
  }
  if (entry.id === 'c9_blp_twin_wagon_caravan_camp') {
    const wrappedBuild = (ctx = {}) => {
      const h = _p45Mod2.build(ctx);
      if (h && Array.isArray(h.clothParts)) {
        // Restore two hanging teal cloth banners/flaps snapped cleanly beneath the front entry arch beam
        const tealArchBanners = [
          Object.freeze({
            position: Object.freeze([-1.15, 3.02, 6.625]),
            size: Object.freeze([0.62, 1.08]),
            rotation: Object.freeze([0, 0, 0]),
            tint: 0x236a78,
            pin: 'top',
            amplitude: 0.06,
            phase: 0.4,
          }),
          Object.freeze({
            position: Object.freeze([1.21, 3.02, 6.625]),
            size: Object.freeze([0.62, 1.08]),
            rotation: Object.freeze([0, 0, 0]),
            tint: 0x236a78,
            pin: 'top',
            amplitude: 0.06,
            phase: 1.5,
          }),
        ];
        h.clothParts = Object.freeze([...h.clothParts, ...tealArchBanners]);
      }
      _retagHandleMatte(h, _classifyCampMaterial);
      if (h && h.spec) {
        h.spec = Object.freeze({ ...h.spec, voxelSizeMeters: 0.0625 });
      }
      return h;
    };
    return Object.freeze({
      ...entry,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: 0.0625 }),
      buildVisual: wrappedBuild,
    });
  }
  return entry;
}

const _phase2AppliedPack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);
export const pack = Object.freeze({
  ..._phase2AppliedPack,
  entries: Object.freeze(_phase2AppliedPack.entries.map(_wrapPodSB4Entry)),
});

export default pack;
