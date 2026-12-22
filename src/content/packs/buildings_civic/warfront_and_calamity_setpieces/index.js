/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/index.js
 * Wave 8 Round C8 Agent 7 / Session 2 Voxel V3 Wave 01 (Carbon-06):
 * pack_c8_warfront_and_calamity_setpieces
 *
 * 24 world-event frontline, calamity-tide, and postwar-rebuilding micro-voxel setpieces
 * (10 civic/warfront/relief structures + 14 grounded setpiece props/relics/vessels/wonders)
 * designed so slow-life players are never forced into combat while distant warfront logistics,
 * cyclical calamity warnings, and civilian mutual-aid reconstruction are tangibly visible.
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses / validators and local ./ modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives, zero legacy metal jargon,
 *   zero high-risk IP terms, and zero top-level Three.js instantiations.
 */

import { validateAssetPackDescriptor } from '../../../../contracts/validators.js';
import { WARFRONT_BUILDING_ENTRIES } from './warfrontBuildings.js';
import { WARFRONT_SETPIECE_PROP_ENTRIES } from './warfrontSetpieceProps.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c8_war_beacon_signal_tower.js';
import * as _p2Mod1 from './r18_c8_war_refugee_relief_shelter.js';
import * as _p3s2Mod0 from './p3b_c8_war_alarm_bronze_belfry.js';
import * as _p45Mod0 from './p5p_calamity_rift_stele.js';
import * as _p45Mod1 from './p5p_leyline_stabilizer_anchor.js';
import * as _p45Mod2 from './p5p_warding_seal_pillar.js';
import * as _p6bMod0 from './p6b_c8_war_ash_quarantine_barrier.js';
import * as _p4bMod0 from './p4b_calamity_observatory_pavilion.js';
import * as _p6bMod1 from './p6b_c8_war_counterweight_trebuchet.js';
import * as _p4bMod1 from './p4b_donation_supply_depot.js';
import * as _p6bMod2 from './p6b_c8_war_fallen_heroes_memorial.js';
import * as _p6bMod3 from './p6b_c8_war_homecoming_waypost.js';
import * as _p6bMod4 from './p6b_c8_war_iron_spike_chevaux.js';
import * as _p6bMod5 from './p6b_c8_war_ordnance_crate_stack.js';
import * as _p4bMod2 from './p4b_patrol_watch_post.js';
import * as _p4bMod3 from './p4b_postwar_repair_scaffolding.js';
import * as _p6bMod6 from './p6b_c8_war_purifying_brazier_array.js';
import * as _p6bMod7 from './p6b_c8_war_wall_repair_hoist_frame.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c8_war_amethyst_erosion_cluster.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_war_temporary_timber_pontoon.js';
export { WARFRONT_BUILDING_ENTRIES, WARFRONT_SETPIECE_PROP_ENTRIES };

export const WARFRONT_EVENT_TRACKS = Object.freeze([
  'realm_war',
  'calamity_tide',
  'postwar_rebuild',
]);

const TRACK_ORDER = Object.freeze({
  realm_war: 0,
  calamity_tide: 1,
  postwar_rebuild: 2,
});

const combinedEntries = [
  ...WARFRONT_BUILDING_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'realm_war'),
  ...WARFRONT_SETPIECE_PROP_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'realm_war'),
  ...WARFRONT_BUILDING_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'calamity_tide'),
  ...WARFRONT_SETPIECE_PROP_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'calamity_tide'),
  ...WARFRONT_BUILDING_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'postwar_rebuild'),
  ...WARFRONT_SETPIECE_PROP_ENTRIES.filter((e) => e.worldEventStageMeta.eventTrack === 'postwar_rebuild'),
].sort(
  (a, b) =>
    TRACK_ORDER[a.worldEventStageMeta.eventTrack] - TRACK_ORDER[b.worldEventStageMeta.eventTrack]
);

export const WARFRONT_ALL_ENTRIES = Object.freeze(combinedEntries);

export const WARFRONT_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalMassingAndDecayBase',
  'FactionTerritoryBase',
  'IsekaiRelicAndGuildArtifactBase',
  'SeafaringVesselArchetypeBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c8_warfront_and_calamity_setpieces',
  packVersion: '1.0.0',
  domain: 'buildings_civic',
  lazyLoadable: true,
  baseClassesUsed: WARFRONT_BASE_CLASSES_USED,
  entries: WARFRONT_ALL_ENTRIES,

  async load(resourceScope = null) {
    // Lazy: no buildVisual() on load; geometry is built on demand per entry.
    const instances = WARFRONT_ALL_ENTRIES.map((entry) =>
      Object.freeze({
        id: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        eventTrack: entry.worldEventStageMeta.eventTrack,
        escalationPhase: entry.worldEventStageMeta.escalationPhase,
        instance: entry.createInstance(),
      })
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (resourceScope && !resourceScope.disposed && typeof resourceScope.onDispose === 'function') {
      resourceScope.onDispose(disposeLoaded);
    }

    return Object.freeze({
      packId: 'pack_c8_warfront_and_calamity_setpieces',
      packVersion: '1.0.0',
      domain: 'buildings_civic',
      entryCount: WARFRONT_ALL_ENTRIES.length,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },
});

export function verifyWarfrontSetpiecesPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c8_war_beacon_signal_tower: Object.freeze({ mod: _p2Mod0, vs: 0.125, span: Object.freeze([88, 120, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -3.8125, y: 0.0, z: -4.1875 }), max: Object.freeze({ x: 3.8125, y: 14.375, z: 4.1875 }) }), kineticParts: [{"node": "beacon_signal_semaphore", "mode": "oscillate", "axis": [0, 0, 1]}, {"node": "beacon_brazier_shutter", "mode": "hinge", "axis": [1, 0, 0]}] }),
  c8_war_refugee_relief_shelter: Object.freeze({ mod: _p2Mod1, vs: 0.08, span: Object.freeze([160, 92, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.68, y: 0.0, z: -3.64 }), max: Object.freeze({ x: 5.68, y: 7.04, z: 3.64 }) }), kineticParts: [{"node": "relief_shelter_lantern_arm", "mode": "rotate", "axis": [0, 1, 0]}, {"node": "relief_shelter_vent_shutter", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c8_war_alarm_bronze_belfry: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([104, 148, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.65, y: 0.0, z: -4.65 }), max: Object.freeze({ x: 4.65, y: 14.7, z: 4.65 }) }), kineticParts: [], furnishingMeta: {"style": "warfront_alarm_bronze_belfry", "storageProfile": {"kind": "belfry_signal_arsenal", "slots": 20}, "interactionSockets": [{"id": "door_south_belfry_arch", "kind": "door", "label": "钟楼底层加固拱门", "approachLocal": {"position": {"x": 0, "y": 0.2, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.2, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0.2, "z": 3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "storage_signal_arsenal_chest", "kind": "storage", "label": "二层传令讯号与火油补给箱", "approachLocal": {"position": {"x": 0.2, "y": 3.4, "z": 1.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -0.6, "y": 3.9, "z": 1.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.6, "y": 3.4, "z": 1.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "station_bronze_alarm_bell", "kind": "station", "label": "顶层青铜警报巨钟撞木", "approachLocal": {"position": {"x": 0, "y": 6.6, "z": 1.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 8.1, "z": 1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 6.6, "z": 2.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "station_winch_capstan", "kind": "station", "label": "一层司钟拉索绞盘架", "approachLocal": {"position": {"x": 0, "y": 0.2, "z": 1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 1, "z": 0}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0.2, "z": 1.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "text_warfront_alarm_code", "kind": "text", "label": "战线鸣钟警讯号令铜牌", "approachLocal": {"position": {"x": 1, "y": 0.2, "z": 1.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 2, "y": 1.1, "z": 1.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.6, "y": 0.2, "z": 1.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "light_belfry_warning_braziers", "kind": "light", "label": "塔顶四角警世烽火盆", "approachLocal": {"position": {"x": -2, "y": 6.6, "z": 2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -3.2, "y": 7.7, "z": 3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.6, "y": 6.6, "z": 1.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}], "props": ["battered_stone_buttress_plinth", "forged_iron_hoop_bands", "bell_rope_winch_capstan", "courier_signal_dispatch_desk", "colossal_cast_bronze_alarm_bell", "iron_capped_striking_ram", "rooftop_warning_fire_braziers", "patinated_copper_pyramid_spire"]} }),
  c8_war_calamity_rift_stele: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([66, 104, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7125, y: 0.0, z: -0.6125 }), max: Object.freeze({ x: 0.7125, y: 2.475, z: 0.6125 }) }) }),
  c8_war_leyline_stabilizer_anchor: Object.freeze({ mod: _p45Mod1, vs: 0.03125, span: Object.freeze([42, 78, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5781, y: 0.0, z: -0.5781 }), max: Object.freeze({ x: 0.5781, y: 2.3125, z: 0.5781 }) }) }),
  c8_war_warding_seal_pillar: Object.freeze({ mod: _p45Mod2, vs: 0.025, span: Object.freeze([56, 104, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5625, y: 0.0, z: -0.5625 }), max: Object.freeze({ x: 0.5625, y: 2.5, z: 0.5625 }) }) }),
  c8_war_ash_quarantine_barrier: Object.freeze({ mod: _p6bMod0, vs: 0.022, span: Object.freeze([124, 76, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.276, y: 0, z: -0.363 }), max: Object.freeze({ x: 1.276, y: 1.606, z: 0.363 }) }) }),
  c8_war_calamity_observatory_pavilion: Object.freeze({ mod: _p4bMod0, vs: 0.0625, span: Object.freeze([160, 186, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -3.9063, y: -0.875, z: -3.9063 }), max: Object.freeze({ x: 3.9063, y: 10.6875, z: 3.9063 }) }) }),
  c8_war_counterweight_trebuchet: Object.freeze({ mod: _p6bMod1, vs: 0.032, span: Object.freeze([84, 114, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -1.264, y: 0, z: -1.84 }), max: Object.freeze({ x: 1.264, y: 3.584, z: 1.84 }) }) }),
  c8_war_donation_supply_depot: Object.freeze({ mod: _p4bMod1, vs: 0.0625, span: Object.freeze([200, 178, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7188, y: 0, z: -4.3438 }), max: Object.freeze({ x: 5.7188, y: 10.8125, z: 4.3438 }) }) }),
  c8_war_fallen_heroes_memorial: Object.freeze({ mod: _p6bMod2, vs: 0.015, span: Object.freeze([118, 150, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7125, y: 0, z: -0.6825 }), max: Object.freeze({ x: 0.7125, y: 2.25, z: 0.6825 }) }) }),
  c8_war_homecoming_waypost: Object.freeze({ mod: _p6bMod3, vs: 0.016, span: Object.freeze([118, 150, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -0.792, y: 0, z: -0.68 }), max: Object.freeze({ x: 0.792, y: 2.4, z: 0.68 }) }) }),
  c8_war_iron_spike_chevaux: Object.freeze({ mod: _p6bMod4, vs: 0.024, span: Object.freeze([128, 64, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.476, y: 0, z: -0.588 }), max: Object.freeze({ x: 1.476, y: 1.416, z: 0.588 }) }) }),
  c8_war_ordnance_crate_stack: Object.freeze({ mod: _p6bMod5, vs: 0.02, span: Object.freeze([112, 82, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -0.78 }), max: Object.freeze({ x: 1.02, y: 1.38, z: 0.78 }) }) }),
  c8_war_patrol_watch_post: Object.freeze({ mod: _p4bMod2, vs: 0.0625, span: Object.freeze([160, 192, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -3.7813, y: -0.875, z: -4.4688 }), max: Object.freeze({ x: 3.7813, y: 11.125, z: 4.4688 }) }) }),
  c8_war_postwar_repair_scaffolding: Object.freeze({ mod: _p4bMod3, vs: 0.0625, span: Object.freeze([224, 188, 184]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6563, y: 0, z: -5.2188 }), max: Object.freeze({ x: 5.6563, y: 9.5, z: 5.2188 }) }) }),
  c8_war_purifying_brazier_array: Object.freeze({ mod: _p6bMod6, vs: 0.022, span: Object.freeze([116, 88, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -1.155, y: 0, z: -1.155 }), max: Object.freeze({ x: 1.155, y: 1.848, z: 1.155 }) }) }),
  c8_war_wall_repair_hoist_frame: Object.freeze({ mod: _p6bMod7, vs: 0.032, span: Object.freeze([88, 112, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.232, y: 0, z: -1.232 }), max: Object.freeze({ x: 1.232, y: 3.552, z: 1.232 }) }) }),
  c8_war_amethyst_erosion_cluster: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([118, 116, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -2.95, y: 0, z: -2.85 }), max: Object.freeze({ x: 2.95, y: 5.8, z: 2.85 }) }) }),
  c8_war_temporary_timber_pontoon: Object.freeze({ mod: _w8aMod0, vs: 0.03, span: Object.freeze([65, 19, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.975, y: 0, z: -0.72 }), max: Object.freeze({ x: 0.975, y: 0.57, z: 0.72 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
