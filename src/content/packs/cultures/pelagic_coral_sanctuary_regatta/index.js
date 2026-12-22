/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/index.js
 * Track C Subagent C4-10 (`cultures/pelagic_coral_sanctuary_regatta`) lazy-loadable
 * cultural micro-voxel asset pack (`pack_c4_culture_pelagic_coral_sanctuary_regatta`).
 *
 * Exports 12 Pelagic Eight Isles Wind-Regatta, Giant-Clam Carving & Geothermal Lagoon
 * cultural assets across 6 polymorphic base classes:
 * - 2 Buildings (`ArchitecturalMassingAndDecayBase`, T_junction boathall & jettied_upper pearl workshop)
 * - 2 Craft Furnishings (`PlaceableInteriorFurnishingBase`, 2x1 inlay bench & 1x1 giant-clam pearl lamp)
 * - 2 Festival Garments (`IsekaiRelicAndGuildArtifactBase`, pandanus sarong & turtle-carapace coir cape)
 * - 2 Reef Trident & Pahu Drum (`IsekaiRelicAndGuildArtifactBase`, unit-quaternion attachmentProfile)
 * - 2 Coastal Feast Dishes (`MonsterCulinaryIngredientAndDishBase`, single-draw-call platters)
 * - 1 Twin-Hull Star-Voyaging Catamaran (`SeafaringVesselArchetypeBase`, 0.85m draft, twin-mast brig rig)
 * - 1 Geothermal Emerald Lagoon Turtle Cove (`OffshoreIslandAndSeaEncounterBase`, 1.90m anchorage)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgradePelagicRegattaEntry } from './mastercraftPart1.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import {
  REGATTA_BUILDING_ENTRIES,
  REGATTA_FURNISHING_ENTRIES,
} from './regattaArchitectureAndCraft.js';
import {
  REGATTA_GARMENT_ENTRIES,
  REGATTA_WEAPON_INSTRUMENT_ENTRIES,
  REGATTA_DISH_ENTRIES,
  REGATTA_MARITIME_ENTRIES,
} from './regattaFestivalAndVoyage.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_taro_coconut_pudding_pandanus_tray.js';
import * as _p3Mod0 from './p3w_inst_sharkskin_pahu_festival_drum.js';
import * as _p3Mod1 from './p3w_wep_coral_pronged_reef_trident.js';
import * as _p45Mod0 from './p5d_citrus_marinated_tuna_giant_shell.js';
import * as _p45Mod1 from './p5f_giant_clam_pearl_lamp_pedestal.js';
import * as _p45Mod2 from './p5f_mother_of_pearl_inlay_bench.js';
import * as _w7Ves0 from './standalone/w7_vessel_c4_pi_vessel_twin_hull_voyaging_catamaran.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c4_pi_island_geothermal_lagoon_turtle_cove.js';
export const PACK_ID = 'pack_c4_culture_pelagic_coral_sanctuary_regatta';

export const PELAGIC_REGATTA_ENTRIES = Object.freeze(
  [
    ...REGATTA_BUILDING_ENTRIES,
    ...REGATTA_FURNISHING_ENTRIES,
    ...REGATTA_GARMENT_ENTRIES,
    ...REGATTA_WEAPON_INSTRUMENT_ENTRIES,
    ...REGATTA_DISH_ENTRIES,
    ...REGATTA_MARITIME_ENTRIES,
  ].map((entry) => upgradePelagicRegattaEntry(entry))
);

const KNOWN_ENTRY_IDS = new Set();
for (let i = 0; i < PELAGIC_REGATTA_ENTRIES.length; i += 1) {
  const id = PELAGIC_REGATTA_ENTRIES[i]?.id;
  if (typeof id !== 'string' || id.length === 0) {
    throw new TypeError(`Invalid entry id at index ${i} in ${PACK_ID}`);
  }
  if (KNOWN_ENTRY_IDS.has(id)) {
    throw new Error(`Duplicate entry id "${id}" in ${PACK_ID}`);
  }
  KNOWN_ENTRY_IDS.add(id);
}

const METRICS_ROWS = Object.getOwnPropertyDescriptor(DESCRIPTOR_METRICS, 'rows')?.value;
if (!Array.isArray(METRICS_ROWS) || METRICS_ROWS.length !== KNOWN_ENTRY_IDS.size) {
  const extraIds = Array.isArray(METRICS_ROWS)
    ? METRICS_ROWS.map((row) => (row && typeof row.id === 'string' ? row.id : '<invalid>')).filter(
        (id) => !KNOWN_ENTRY_IDS.has(id)
      )
    : [];
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${KNOWN_ENTRY_IDS.size}, got ${Array.isArray(METRICS_ROWS) ? METRICS_ROWS.length : 'invalid'}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
for (let i = 0; i < METRICS_ROWS.length; i += 1) {
  const rowId = Object.getOwnPropertyDescriptor(METRICS_ROWS[i], 'id')?.value;
  if (!KNOWN_ENTRY_IDS.has(rowId)) {
    throw new Error(`Unexpected descriptorMetrics.json row id "${String(rowId)}" in ${PACK_ID}`);
  }
}

export const REGATTA_BASE_CLASSES_USED = Object.freeze([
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
  baseClassesUsed: REGATTA_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: PELAGIC_REGATTA_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      PELAGIC_REGATTA_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelScope = null;

    const dispose = () => {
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
          dispose();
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
      entries: PELAGIC_REGATTA_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < PELAGIC_REGATTA_ENTRIES.length; i += 1) {
      const entry = PELAGIC_REGATTA_ENTRIES[i];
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
    // Stateless pack descriptor; all runtime 3D meshes release via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_pi_dish_taro_coconut_pudding_pandanus_tray: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([60, 18, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.174, y: 0.078, z: 0.126 }) }) }),
  c4_pi_inst_sharkskin_pahu_festival_drum: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([46, 78, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.156 }), max: Object.freeze({ x: 0.156, y: 0.576, z: 0.156 }) }) }),
  c4_pi_wep_coral_pronged_reef_trident: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([58, 256, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.196, y: 2.008, z: 0.036 }) }) }),
  c4_pi_dish_citrus_marinated_tuna_giant_shell: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([66, 30, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.09, z: 0.117 }) }) }),
  c4_pi_furn_giant_clam_pearl_lamp_pedestal: Object.freeze({ mod: _p45Mod1, vs: 0.015, span: Object.freeze([60, 86, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.39, y: 0.0, z: -0.345 }), max: Object.freeze({ x: 0.39, y: 1.005, z: 0.345 }) }) }),
  c4_pi_furn_mother_of_pearl_inlay_bench: Object.freeze({ mod: _p45Mod2, vs: 0.015, span: Object.freeze([108, 92, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.33 }), max: Object.freeze({ x: 0.72, y: 1.335, z: 0.33 }) }) }),
  c4_pi_vessel_twin_hull_voyaging_catamaran: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([81, 139, 304]), bounds: Object.freeze({ min: Object.freeze({ x: -2.5313, y: 0, z: -9.5 }), max: Object.freeze({ x: 2.5313, y: 8.6875, z: 9.5 }) }) }),
  c4_pi_island_geothermal_lagoon_turtle_cove: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([65, 30, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -1.625, y: 0, z: -1.5 }), max: Object.freeze({ x: 1.625, y: 1.5, z: 1.5 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_pi_garment_turtle_carapace_navigator_cape.js';
import * as _w10cMod1 from '../../wardrobe/wave10c_v2/c4_pi_garment_pandanus_woven_sarong_skirt.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_pi_garment_turtle_carapace_navigator_cape: _w10cMod0,
  c4_pi_garment_pandanus_woven_sarong_skirt: _w10cMod1,
});
export const pack = applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES);

export default pack;
