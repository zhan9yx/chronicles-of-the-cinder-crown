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

  async load(resourceScope) {
    const instances = WARFRONT_ALL_ENTRIES.map((entry) => {
      const instance = entry.createInstance();
      const visual = entry.buildVisual({ scope: resourceScope, variantSeed: 808 });
      const vertexCount = (visual.object3D.userData.voxelStats || visual.stats).vertexCount;
      visual.dispose();
      return Object.freeze({
        id: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        eventTrack: entry.worldEventStageMeta.eventTrack,
        escalationPhase: entry.worldEventStageMeta.escalationPhase,
        instance,
        verifiedVertexCount: vertexCount,
      });
    });

    return Object.freeze({
      packId: 'pack_c8_warfront_and_calamity_setpieces',
      packVersion: '1.0.0',
      domain: 'buildings_civic',
      entryCount: WARFRONT_ALL_ENTRIES.length,
      instances: Object.freeze(instances),
    });
  },
});

export function verifyWarfrontSetpiecesPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c8_war_beacon_signal_tower: Object.freeze({ mod: _p2Mod0, vs: 0.125, span: Object.freeze([88, 120, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -3.8125, y: 0.0, z: -4.1875 }), max: Object.freeze({ x: 3.8125, y: 14.375, z: 4.1875 }) }), kineticParts: [{"node": "beacon_signal_semaphore", "mode": "oscillate", "axis": [0, 0, 1]}, {"node": "beacon_brazier_shutter", "mode": "hinge", "axis": [1, 0, 0]}] }),
  c8_war_refugee_relief_shelter: Object.freeze({ mod: _p2Mod1, vs: 0.08, span: Object.freeze([160, 92, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.68, y: 0.0, z: -3.64 }), max: Object.freeze({ x: 5.68, y: 7.04, z: 3.64 }) }), kineticParts: [{"node": "relief_shelter_lantern_arm", "mode": "rotate", "axis": [0, 1, 0]}, {"node": "relief_shelter_vent_shutter", "mode": "rotate", "axis": [1, 0, 0]}] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
