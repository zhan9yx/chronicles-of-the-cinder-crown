/**
 * @file src/content/packs/cultures/pelagic_eight_isles/index.js
 * Track C Subagent C3-10 / Session 2 Voxel V3 Wave 14 Carbon-07 Full-Pack 12/12 Mastercraft
 * (`pack_c3_culture_pelagic_eight_isles`).
 *
 * Exports 12 Pelagic Eight Isles cultural assets across 6 polymorphic base classes:
 * - 2 Buildings (`ArchitecturalMassingAndDecayBase`, submerged -2.4m plinth, 2-story enterable)
 * - 2 Interior Furnishings (`PlaceableInteriorFurnishingBase`, 3x1 counter & 1x3 daybed)
 * - 2 Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, shellLayer 2 dual-dye attire)
 * - 2 Voyager Arms & Instrument (`IsekaiRelicAndGuildArtifactBase`, unit-quaternion grips & stow)
 * - 2 Island Feast Dishes (`MonsterCulinaryIngredientAndDishBase`, single-draw-call platters)
 * - 1 Twin-Outrigger Crab-Claw Proa (`SeafaringVesselArchetypeBase`, 0.65m shallow draft)
 * - 1 Sunken Navigator Monolith Atoll (`OffshoreIslandAndSeaEncounterBase`, 1.50m lagoon anchorage)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  PELAGIC_BUILDING_ENTRIES,
  PELAGIC_FURNISHING_ENTRIES,
} from './pelagicArchitectureAndHome.js';
import {
  PELAGIC_GARMENT_ENTRIES,
  PELAGIC_WEAPON_INSTRUMENT_ENTRIES,
  PELAGIC_DISH_ENTRIES,
  PELAGIC_MARITIME_ENTRIES,
} from './pelagicAttireArmsAndFeast.js';
import { upgradePelagicEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_koa_wood_four_string_ukulele.js';
import * as _p3Mod1 from './p3w_wep_obsidian_tooth_shark_paddle_club.js';

export const PACK_ID = 'pack_c3_culture_pelagic_eight_isles';

export const PELAGIC_EIGHT_ISLES_ENTRIES = Object.freeze(
  [
    ...PELAGIC_BUILDING_ENTRIES,
    ...PELAGIC_FURNISHING_ENTRIES,
    ...PELAGIC_GARMENT_ENTRIES,
    ...PELAGIC_WEAPON_INSTRUMENT_ENTRIES,
    ...PELAGIC_DISH_ENTRIES,
    ...PELAGIC_MARITIME_ENTRIES,
  ].map((entry) => upgradePelagicEntry(entry))
);

export const PELAGIC_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
  'OffshoreIslandAndSeaEncounterBase',
]);

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  SeafaringVesselArchetypeBase: 'registerSeafaringVesselArchetype',
  OffshoreIslandAndSeaEncounterBase: 'registerOffshoreIslandOrSeaEncounter',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'cultures',
  polityIds: Object.freeze(['kingdom_greyharbor_south']),
  baseClassesUsed: PELAGIC_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: PELAGIC_EIGHT_ISLES_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      PELAGIC_EIGHT_ISLES_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: PELAGIC_EIGHT_ISLES_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    });

    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(() => {
        loadedHandle.dispose();
      });
    }

    return loadedHandle;
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < PELAGIC_EIGHT_ISLES_ENTRIES.length; i += 1) {
      const entry = PELAGIC_EIGHT_ISLES_ENTRIES[i];
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      if (!methodName || typeof registry[methodName] !== 'function') {
        throw new Error(
          `WorldContentRegistry is missing method "${methodName}" for baseClass "${entry.baseClass}"`
        );
      }
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless descriptor; all runtime 3D meshes release via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_pi_inst_koa_wood_four_string_ukulele: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([44, 108, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.039 }), max: Object.freeze({ x: 0.099, y: 0.618, z: 0.039 }) }) }),
  c3_pi_wep_obsidian_tooth_shark_paddle_club: Object.freeze({ mod: _p3Mod1, vs: 0.007, span: Object.freeze([48, 166, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1365, y: 0.0, z: -0.0315 }), max: Object.freeze({ x: 0.1365, y: 1.127, z: 0.0315 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
