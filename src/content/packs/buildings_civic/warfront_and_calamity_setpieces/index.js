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

export const pack = Object.freeze({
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

export default pack;
