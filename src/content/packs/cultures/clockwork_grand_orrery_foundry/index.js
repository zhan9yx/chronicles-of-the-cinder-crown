/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/index.js
 * Track C4-09 Lazy Cultural Asset Pack: `pack_c4_culture_clockwork_grand_orrery_foundry`
 * Domain: `cultures`
 * Polity: `neutral_clockwork_relic_expedition` (发条遗迹考工学会)
 *
 * Exports 12 cross-category cultural micro-voxel assets:
 *   1-2. 1 Grand Brass Orrery Rotunda (`ArchitecturalBuildingBase`, min.y -2.6) & 1 Leasable Tinker Shop (`LeasablePremisesArchetypeBase`, min.y -2.2, 68 GP/wk)
 *   3-4. 2 Precision Furnishings (`PlaceableInteriorFurnishingBase`, 2x1 pedal gear lathe & 2x1 punchcard archive chest)
 *   5-6. 2 Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, `face_accessory` layer 3 @ 0.034m & `cloak_backpiece` layer 4 @ 0.058m)
 *   7-8. 2 Surveyor Tool & Instrument (`IsekaiRelicAndGuildArtifactBase`, telescopic halberd rod & handcrank hurdy-gurdy lute)
 *   9-10. 2 Tea-Break Culinary Dishes (`MonsterCulinaryIngredientAndDishBase`, cogwheel waffle plate & vacuum-flask Earl Grey milk tea, 1 draw call)
 *   11. 1 Tame Ferret Pocket Companion (`TameablePetArchetypeBase`, strictly plain name '白鼬', 0 raw affinity leak)
 *   12. 1 Three-Stage Decryption Quest & Cipher Box (`QuestChainGraphBase`, 《沉没古天文钟擒纵复原考》)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ROTUNDA_AND_PREMISES_ENTRIES,
  PRECISION_FURNISHING_ENTRIES,
} from './rotundaPremisesAndFurnishings.js';
import {
  OrreryCulturalArtifact,
  ATTIRE_ENTRIES,
  TOOL_AND_INSTRUMENT_ENTRIES,
  PASTRY_AND_TEA_ENTRIES,
  COMPANION_AND_QUEST_ENTRIES,
} from './attireToolsDishesAndQuest.js';

export {
  ROTUNDA_AND_PREMISES_ENTRIES,
  PRECISION_FURNISHING_ENTRIES,
  OrreryCulturalArtifact,
  ATTIRE_ENTRIES,
  TOOL_AND_INSTRUMENT_ENTRIES,
  PASTRY_AND_TEA_ENTRIES,
  COMPANION_AND_QUEST_ENTRIES,
};

const ALL_ENTRIES = Object.freeze([
  ...ROTUNDA_AND_PREMISES_ENTRIES,
  ...PRECISION_FURNISHING_ENTRIES,
  ...ATTIRE_ENTRIES,
  ...TOOL_AND_INSTRUMENT_ENTRIES,
  ...PASTRY_AND_TEA_ENTRIES,
  ...COMPANION_AND_QUEST_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_clockwork_grand_orrery_foundry',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: Object.freeze(['neutral_clockwork_relic_expedition']),
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'LeasablePremisesArchetypeBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'TameablePetArchetypeBase',
    'QuestChainGraphBase',
  ]),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c4_culture_clockwork_grand_orrery_foundry',
      entries: ALL_ENTRIES,
      instances: Object.freeze(instances),
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(inst);
      } else if (entry.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
        registry.registerMonsterCulinaryEntry(inst);
      } else if (entry.baseClass === 'TameablePetArchetypeBase') {
        registry.registerTameablePetArchetype(inst);
      } else if (entry.baseClass === 'QuestChainGraphBase') {
        registry.registerQuestChain(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
