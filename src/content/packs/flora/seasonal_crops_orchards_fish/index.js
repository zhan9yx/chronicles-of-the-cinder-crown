/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/index.js
 * Wave 7 Round C7 Agent 7 — Resculpt Wave R1-01 (`pack_c7_seasonal_crops_orchards_fish`):
 *   - 24 Seasonal Crops & Orchard Trees (`flora` -> `BiomeAndLandformBase`, 3-stage `cropGrowthMeta`)
 *   - 24 Stream, Lake, Coastal & Abyssal Fish / Shellfish (`fauna` -> `NaturalFaunaSizeTierArchetypeBase`)
 *   - 6 Angling & Livestock Husbandry Interactive Props (`prop` -> `IsekaiRelicAndGuildArtifactBase`)
 * Total: 54 entries, all declaring `domain: 'flora'`, stable `i18nKey` / `i18nLoreKey`,
 * with Part 1 (18) + Part 2 (18) + Part 3 (18) upgraded to V3 Mastercraft (`54/54` full pack).
 */

import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { AQUATIC_FISH_SPECS } from './aquaticFishCatalog.js';
import { CROPS_ORCHARDS_SPECS } from './cropsOrchardsCatalog.js';
import { SLOW_LIFE_SCULPTORS } from './slowLifeSculptors.js';
import { SLOW_LIFE_TOOLS_SPECS } from './slowLifeToolsCatalog.js';
import { upgradeSlowLifePart1Entry } from './mastercraftPart1.js';
import { upgradeSlowLifePart2Entry } from './mastercraftPart2.js';
import { upgradeSlowLifePart3Entry } from './mastercraftPart3.js';
import {
  SHARED_SLOW_LIFE_MATERIALS,
  VALID_GROWTH_STAGES,
  buildSlowLifeVisualHandle,
  measureSlowLifeDefaultLod0,
} from './voxelSlowLifeMesher.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_blind_cave_whitefish.js';
import * as _p2Mod1 from './b6_p2_blueback_mackerel.js';
import * as _p2Mod2 from './b6_p2_broadback_black_carp.js';
import * as _p2Mod3 from './b6_p2_coldspring_taimen.js';
import * as _p2Mod4 from './b6_p2_goldfin_sea_bream.js';
import * as _p2Mod5 from './b6_p2_goldwhisker_river_carp.js';
import * as _p2Mod6 from './b6_p2_largemouth_black_bass.js';
import * as _p2Mod7 from './b6_p2_longwhisker_catfish.js';
import * as _p2Mod8 from './b6_p2_mottled_swimming_crab.js';
import * as _p2Mod9 from './b6_p2_redspot_brook_trout.js';
import * as _p2Mod10 from './b6_p2_silverbelly_sea_bass.js';
import * as _p2Mod11 from './b6_p2_silverscale_minnow.js';
import * as _p2Mod12 from './b6_p2_yellowbelly_pond_loach.js';
import * as _p3Mod0 from './p3f_blueback_river_eel.js';
import * as _p3Mod1 from './p3f_cavern_glass_shrimp.js';
import * as _p3Mod2 from './p3f_deeppool_snakehead.js';
import * as _p3Mod3 from './p3f_deepsea_flat_flounder.js';
import * as _p3Mod4 from './p3f_glow_coldwater_squid.js';
import * as _p3Mod5 from './p3f_greenback_softshell_turtle.js';
import * as _p3Mod6 from './p3f_greenshell_river_mussel.js';
import * as _p3Mod7 from './p3f_ironshell_creek_crab.js';
import * as _p3Mod8 from './p3f_redshell_sea_prawn.js';
import * as _p3Mod9 from './p3f_reedbed_grass_shrimp.js';
import * as _p3Mod10 from './p3f_thickmeat_sea_scallop.js';

export { VALID_GROWTH_STAGES };

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'BiomeAndLandformBase',
  'NaturalFaunaSizeTierArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_54_SPECS = Object.freeze([
  ...CROPS_ORCHARDS_SPECS,
  ...AQUATIC_FISH_SPECS,
  ...SLOW_LIFE_TOOLS_SPECS,
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function createPolymorphicSlowLifeInstance(entry, spec) {
  if (spec.baseClass === 'BiomeAndLandformBase') {
    const p = spec.palette;
    const inst = new BiomeAndLandformBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      biomeKey: `slow_life_${entry.id}`,
      elevationRange: [0.5, 28.0],
      moistureRange: [0.35, 0.85],
      temperatureRange: [0.15, 0.82],
      topTurfPalette: [p.soilTop, p.leafMid, p.fruitMain],
      subSoilPalette: [p.soilDark, p.soilTop],
      cliffStrataPalette: [p.soilDark, p.stemWood],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'pastoral_bloom',
      floraTypes: [entry.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.25) * Math.cos(wz * 0.25) * 0.08 * 1000) / 1000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.addBox === 'function') {
          painter.addBox(wx - 0.4, wy, wz - 0.4, 0.8, 0.4, 0.8, p.fruitMain);
        } else if (painter && typeof painter.box === 'function') {
          painter.box(wx - 1, wy, wz - 1, wx + 1, wy + 2, wz + 1, p.fruitMain);
        }
      },
    });
    inst.cropGrowthMeta = entry.cropGrowthMeta;
    return inst;
  }

  if (spec.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
    const inst = new NaturalFaunaSizeTierArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
    });
    inst.aquaticEcologyMeta = entry.aquaticEcologyMeta;
    return inst;
  }

  if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
    const tm = spec.toolRoleMeta;
    return new IsekaiRelicAndGuildArtifactBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: tm.requiredGuildPlateRank,
      appraisalDifficultyDc: 8,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: entry.name,
        maskedLoreZh: entry.lore,
        apparentRarity: 'common',
        disguisedStats: { durabilityMax: tm.durabilityMax },
        suspiciousAuraHintZh: '手感扎实顺手的农渔常备器具',
      },
      revealedTrueState: {
        trueNameZh: entry.name,
        trueLoreZh: entry.lore,
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: {
          toolKind: tm.toolKind,
          durabilityMax: tm.durabilityMax,
          skillBonusTag: tm.skillBonusTag,
        },
        passivePowers: [tm.skillBonusTag],
      },
    });
  }

  throw new Error(`Unsupported baseClass "${spec.baseClass}" on "${spec.id}"`);
}

function createSlowLifeEntryDescriptor(spec) {
  const sculptFn = SLOW_LIFE_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const measured = measureSlowLifeDefaultLod0(spec, sculptFn);
  const staticBounds = Object.freeze({
    min: Object.freeze({
      x: round4(measured.bounds.min.x),
      y: 0,
      z: round4(measured.bounds.min.z),
    }),
    max: Object.freeze({
      x: round4(measured.bounds.max.x),
      y: round4(measured.bounds.max.y),
      z: round4(measured.bounds.max.z),
    }),
  });

  const cap = ASSET_BUDGETS[spec.category];
  const sharedMaterials = SHARED_SLOW_LIFE_MATERIALS[spec.category];
  const isFlora = spec.category === 'flora';

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: isFlora && !spec.cropGrowthMeta?.isOrchardTree ? 2 : 1,
    isTrigger: isFlora && !spec.cropGrowthMeta?.isOrchardTree,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    bounds: staticBounds,
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: isFlora ? 'instanced_micro_voxel' : 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: measured.vertexCount,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measured.drawCalls,
    sharedMaterialKeys: sharedMaterials,
    instanced: isFlora,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const creatureMeta =
    spec.category === 'fauna'
      ? Object.freeze({
          rigCategory: spec.rigCategory,
          sizeTier: spec.sizeTier,
          voxelSizeMeters: spec.voxelSizeMeters,
          plainNamingVerified: validatePlainNaturalFaunaName(spec.name).valid,
        })
      : undefined;

  const entry = {
    id: spec.id,
    i18nKey: `pack.c7.flora.${spec.id}.name`,
    i18nLoreKey: `pack.c7.flora.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'flora',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: staticBounds,
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    ...(spec.cropGrowthMeta ? { cropGrowthMeta: spec.cropGrowthMeta } : {}),
    ...(spec.aquaticEcologyMeta ? { aquaticEcologyMeta: spec.aquaticEcologyMeta } : {}),
    ...(spec.toolRoleMeta ? { toolRoleMeta: spec.toolRoleMeta } : {}),
    ...(spec.discoveryMeta ? { discoveryMeta: spec.discoveryMeta } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    createInstance() {
      return createPolymorphicSlowLifeInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildSlowLifeVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

const SLOW_LIFE_ENTRIES = Object.freeze(
  ALL_54_SPECS.map((spec) =>
    upgradeSlowLifePart3Entry(
      upgradeSlowLifePart2Entry(upgradeSlowLifePart1Entry(createSlowLifeEntryDescriptor(spec)))
    )
  )
);

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SLOW_LIFE_ENTRIES,

  async load(scope = null) {
    const instances = SLOW_LIFE_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: 'pack_c7_seasonal_crops_orchards_fish',
      entries: SLOW_LIFE_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const sh = scopeHandle;
        scopeHandle = null;
        if (sh && !sh.disposed && typeof sh.dispose === 'function') {
          sh.dispose();
        }
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      if (typeof scope.track === 'function') {
        scopeHandle = scope.track(record, {
          id: 'pack_c7_seasonal_crops_orchards_fish_loaded',
          kind: 'other',
          category: 'pack_record',
        });
      } else if (typeof scope.onDispose === 'function') {
        cancelCallback = scope.onDispose(() => {
          cancelCallback = null;
          record.dispose();
        });
      }
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of SLOW_LIFE_ENTRIES) {
      const instance = entry.createInstance();
      if (entry.baseClass === 'BiomeAndLandformBase') {
        registry.registerBiome(instance);
      } else if (entry.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
        registry.registerNaturalFaunaArchetype(instance);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(instance);
      } else {
        throw new Error(`Unexpected baseClass "${entry.baseClass}"`);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      rec.dispose();
    }
    activePackRecords.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c7_life_blind_cave_whitefish: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.246 }), max: Object.freeze({ x: 0.099, y: 0.186, z: 0.246 }) }) }),
  c7_life_blueback_mackerel: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.0625, y: 0.0, z: -0.1975 }), max: Object.freeze({ x: 0.0625, y: 0.125, z: 0.1975 }) }) }),
  c7_life_broadback_black_carp: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1665, y: 0.0, z: -0.342 }), max: Object.freeze({ x: 0.1665, y: 0.27, z: 0.342 }) }) }),
  c7_life_coldspring_taimen: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.161, y: 0.0, z: -0.3818 }), max: Object.freeze({ x: 0.161, y: 0.2852, z: 0.3818 }) }) }),
  c7_life_goldfin_sea_bream: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.098, y: 0.0, z: -0.2485 }), max: Object.freeze({ x: 0.098, y: 0.259, z: 0.2485 }) }) }),
  c7_life_goldwhisker_river_carp: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.087, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.087, y: 0.168, z: 0.24 }) }) }),
  c7_life_largemouth_black_bass: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1178, y: 0.0, z: -0.2926 }), max: Object.freeze({ x: 0.1178, y: 0.2204, z: 0.2926 }) }) }),
  c7_life_longwhisker_catfish: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.3444 }), max: Object.freeze({ x: 0.189, y: 0.2184, z: 0.3444 }) }) }),
  c7_life_mottled_swimming_crab: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0.0, z: -0.192 }), max: Object.freeze({ x: 0.204, y: 0.128, z: 0.192 }) }) }),
  c7_life_redspot_brook_trout: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.05825, y: 0.0, z: -0.17925 }), max: Object.freeze({ x: 0.05825, y: 0.1215, z: 0.17925 }) }) }),
  c7_life_silverbelly_sea_bass: Object.freeze({ mod: _p2Mod10, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1102, y: 0.0, z: -0.304 }), max: Object.freeze({ x: 0.1102, y: 0.2128, z: 0.304 }) }) }),
  c7_life_silverscale_minnow: Object.freeze({ mod: _p2Mod11, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.0756, y: 0.0, z: -0.2352 }), max: Object.freeze({ x: 0.0756, y: 0.1624, z: 0.2352 }) }) }),
  c7_life_yellowbelly_pond_loach: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.0055, bounds: Object.freeze({ min: Object.freeze({ x: -0.0605, y: 0.0, z: -0.24475 }), max: Object.freeze({ x: 0.0605, y: 0.11, z: 0.24475 }) }) }),
  c7_life_blueback_river_eel: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.0046, bounds: Object.freeze({ min: Object.freeze({ x: -0.0639, y: 0.0, z: -0.3917 }), max: Object.freeze({ x: 0.0639, y: 0.09, z: 0.3917 }) }) }),
  c7_life_cavern_glass_shrimp: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.0058, bounds: Object.freeze({ min: Object.freeze({ x: -0.0783, y: 0.0, z: -0.2465 }), max: Object.freeze({ x: 0.0783, y: 0.1624, z: 0.2465 }) }) }),
  c7_life_deeppool_snakehead: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.14875, y: 0.0, z: -0.391 }), max: Object.freeze({ x: 0.14875, y: 0.204, z: 0.391 }) }) }),
  c7_life_deepsea_flat_flounder: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.0072, bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.2556 }), max: Object.freeze({ x: 0.162, y: 0.0792, z: 0.2556 }) }) }),
  c7_life_glow_coldwater_squid: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.0045, bounds: Object.freeze({ min: Object.freeze({ x: -0.0825, y: 0.0, z: -0.31375 }), max: Object.freeze({ x: 0.0825, y: 0.085, z: 0.31375 }) }) }),
  c7_life_greenback_softshell_turtle: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.17625, y: 0.0, z: -0.315 }), max: Object.freeze({ x: 0.17625, y: 0.1275, z: 0.315 }) }) }),
  c7_life_greenshell_river_mussel: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0.0, z: -0.18 }), max: Object.freeze({ x: 0.124, y: 0.184, z: 0.18 }) }) }),
  c7_life_ironshell_creek_crab: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.0068, bounds: Object.freeze({ min: Object.freeze({ x: -0.2091, y: 0.0, z: -0.1479 }), max: Object.freeze({ x: 0.2091, y: 0.1292, z: 0.1479 }) }) }),
  c7_life_redshell_sea_prawn: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.0042, bounds: Object.freeze({ min: Object.freeze({ x: -0.0749, y: 0.0, z: -0.2937 }), max: Object.freeze({ x: 0.0749, y: 0.09, z: 0.2937 }) }) }),
  c7_life_reedbed_grass_shrimp: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.0058, bounds: Object.freeze({ min: Object.freeze({ x: -0.0783, y: 0.0, z: -0.2523 }), max: Object.freeze({ x: 0.0783, y: 0.1682, z: 0.2523 }) }) }),
  c7_life_thickmeat_sea_scallop: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.14025, y: 0.0, z: -0.136 }), max: Object.freeze({ x: 0.14025, y: 0.187, z: 0.136 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
