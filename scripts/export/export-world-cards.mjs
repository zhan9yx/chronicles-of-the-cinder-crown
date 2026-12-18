#!/usr/bin/env node
/**
 * @file scripts/export/export-world-cards.mjs
 * Session 0 M3 Wave 301B: World Cards, 5-Layer 7-Table Registry & Declarative Rule Bundle Exporter.
 *
 * Compiles:
 *  1. Canonical Chronicles of the Cinder Crown 5-layer 7-table world-card bundle
 *     (importing the 32 semantic materials from docs/architecture_research/semantic_material_table.json
 *     and referencing species.json fixture count without hardcoding genre constants).
 *  2. An unrelated second-genre compatibility mini-pack (sci_fi_orbital:1.0.0) proving
 *     zero engine-kernel changes are needed across genres.
 *  3. Negative test vectors (circular dependency, missing reference on unload,
 *     conflicting same-ID semantics, executable code injection, version downgrade).
 *
 * Writes deterministic `rust/seed_core/fixtures/native/301b.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  RULE_LAYERS,
  TABLE_NAMES,
  canonicalJson,
  compileRegistry,
  computePackContentDigest,
  review,
  sha256Hex,
} from './lib/rule-bundle.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '301b.json'
);

const SEMANTIC_MATERIAL_TABLE_PATH = path.join(
  REPO_ROOT,
  'docs',
  'architecture_research',
  'semantic_material_table.json'
);
const SPECIES_FIXTURE_PATH = path.join(
  REPO_ROOT,
  'src',
  'content',
  'world_registry',
  '20_ecology',
  'species.json'
);

function finalizePack(rawPack) {
  return {
    ...rawPack,
    contentDigest: computePackContentDigest(rawPack),
  };
}

function loadSemanticMaterials() {
  const raw = JSON.parse(fs.readFileSync(SEMANTIC_MATERIAL_TABLE_PATH, 'utf8'));
  return Array.isArray(raw.materials) ? raw.materials : [];
}

function loadSpeciesFixtureCount() {
  if (!fs.existsSync(SPECIES_FIXTURE_PATH)) return 0;
  const raw = JSON.parse(fs.readFileSync(SPECIES_FIXTURE_PATH, 'utf8'));
  if (Array.isArray(raw)) return raw.length;
  if (Array.isArray(raw.species)) return raw.species.length;
  return 0;
}

export function buildPrimaryPacks(semanticMaterials) {
  const materialEntries = semanticMaterials.map((mat) => ({
    id: mat.key,
    semanticKind: 'semantic_material',
    unit: 'kg/m^3',
    schemaTag: 'material.v1',
    refs: [],
    data: {
      numericId: mat.id,
      densityKgM3: mat.densityKgM3,
      flammability01: mat.flammability01,
      burnTempC: mat.burnTempC,
      conductivity01: mat.conductivity01,
      thermalConductivity: mat.thermalConductivity,
      hardness01: mat.hardness01,
      buoyancyFactor: mat.buoyancyFactor,
      absorbency01: mat.absorbency01,
      fluidPermeable: Boolean(mat.fluidPermeable),
      soundGroup: mat.soundGroup,
    },
  }));

  const corePack = finalizePack({
    namespace: 'cinder_core',
    version: '1.0.0',
    layer: 'core',
    dependencies: [],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'hearth_settlement_card',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['cinder_core:stone', 'cinder_core:timber', 'cinder_core:resident_artisan'],
          data: {
            titleKey: 'cinder_core:loc_hearth_settlement',
            biomeTag: 'temperate_basin',
            hazardTier: 1,
          },
        },
      ],
      item_sources: [
        {
          id: 'quarry_vein',
          semanticKind: 'item_source',
          schemaTag: 'source.v1',
          refs: ['cinder_core:stone', 'cinder_core:iron'],
          data: { yieldKgPerCycle: 12.5, renewable: false },
        },
      ],
      materials: materialEntries,
      habits: [
        {
          id: 'dawn_foraging',
          semanticKind: 'habit',
          schemaTag: 'habit.v1',
          refs: [],
          data: { activePhase: 'dawn', energyCost: 8, socialWeight: 0.4 },
        },
      ],
      recipes: [
        {
          id: 'iron_hearth_grate',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          refs: ['cinder_core:iron', 'cinder_core:stone'],
          data: { inputCounts: { iron: 2, stone: 1 }, outputCount: 1, station: 'forge' },
        },
      ],
      archetypes: [
        {
          id: 'resident_artisan',
          semanticKind: 'archetype',
          schemaTag: 'archetype.v1',
          refs: ['cinder_core:dawn_foraging'],
          data: { role: 'crafter', baseVitality: 100, carryCapKg: 35.0 },
        },
      ],
      locales: [
        {
          id: 'loc_hearth_settlement',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Hearth Settlement', zhCN: '炉火聚落' },
        },
      ],
    },
    rules: [
      {
        id: 'ignition_threshold_rule',
        semanticKind: 'declarative_rule',
        trigger: 'thermal_contact',
        condition: { minFlammability01: 0.5, minTempC: 210.0 },
        effect: { stateTransition: 'ignited', emitEvent: 'fire_started' },
        refs: ['cinder_core:timber', 'cinder_core:thatch'],
      },
    ],
  });

  const worldSettingPack = finalizePack({
    namespace: 'cinder_crown_world',
    version: '1.0.0',
    layer: 'world_setting',
    dependencies: [{ namespace: 'cinder_core', minVersion: '1.0.0', optional: false }],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'cinder_gate_bastion',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['cinder_core:ashlar', 'cinder_core:forged_metal', 'cinder_crown_world:gate_warden'],
          data: {
            titleKey: 'cinder_crown_world:loc_cinder_gate',
            regionRole: 'frontier_hub',
            hazardTier: 2,
          },
        },
      ],
      item_sources: [
        {
          id: 'cinder_kiln_salvage',
          semanticKind: 'item_source',
          schemaTag: 'source.v1',
          refs: ['cinder_core:forged_metal', 'cinder_core:brass'],
          data: { yieldKgPerCycle: 6.0, renewable: false },
        },
      ],
      materials: [],
      habits: [
        {
          id: 'ember_watch_patrol',
          semanticKind: 'habit',
          schemaTag: 'habit.v1',
          refs: [],
          data: { activePhase: 'dusk', energyCost: 12, socialWeight: 0.7 },
        },
      ],
      recipes: [
        {
          id: 'brass_lantern_casing',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          refs: ['cinder_core:brass', 'cinder_core:iron'],
          data: { inputCounts: { brass: 2, iron: 1 }, outputCount: 1, station: 'tinker_bench' },
        },
      ],
      archetypes: [
        {
          id: 'gate_warden',
          semanticKind: 'archetype',
          schemaTag: 'archetype.v1',
          refs: ['cinder_crown_world:ember_watch_patrol'],
          data: { role: 'warden', baseVitality: 140, carryCapKg: 45.0 },
        },
      ],
      locales: [
        {
          id: 'loc_cinder_gate',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Gate of the Cinder Crown', zhCN: '烬冠之门' },
        },
      ],
    },
    rules: [
      {
        id: 'cinder_gate_curfew_rule',
        semanticKind: 'declarative_rule',
        trigger: 'phase_change',
        condition: { phase: 'dusk', zoneTag: 'frontier_hub' },
        effect: { activateHabit: 'cinder_crown_world:ember_watch_patrol' },
        refs: ['cinder_crown_world:ember_watch_patrol', 'cinder_crown_world:cinder_gate_bastion'],
      },
    ],
  });

  const biomePack = finalizePack({
    namespace: 'ashlands_biome',
    version: '1.0.0',
    layer: 'biome_pack',
    dependencies: [
      { namespace: 'cinder_core', minVersion: '1.0.0', optional: false },
      { namespace: 'cinder_crown_world', minVersion: '1.0.0', optional: false },
    ],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'ash_moss_card',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['cinder_core:stone', 'ashlands_biome:ash_vent_source'],
          data: {
            titleKey: 'ashlands_biome:loc_ash_moss_basin',
            biomeTag: 'ashlands',
            hazardTier: 3,
          },
        },
      ],
      item_sources: [
        {
          id: 'ash_vent_source',
          semanticKind: 'item_source',
          schemaTag: 'source.v1',
          refs: ['cinder_core:stone', 'cinder_core:metal'],
          data: { yieldKgPerCycle: 4.5, renewable: true },
        },
      ],
      materials: [],
      habits: [
        {
          id: 'ash_shelter_huddle',
          semanticKind: 'habit',
          schemaTag: 'habit.v1',
          refs: [],
          data: { activePhase: 'ashfall', energyCost: 4, socialWeight: 0.85 },
        },
      ],
      recipes: [
        {
          id: 'ash_filter_cloak',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          refs: ['cinder_core:fabric', 'cinder_core:silk'],
          data: { inputCounts: { fabric: 2, silk: 1 }, outputCount: 1, station: 'loom' },
        },
      ],
      archetypes: [
        {
          id: 'ash_scout',
          semanticKind: 'archetype',
          schemaTag: 'archetype.v1',
          refs: ['ashlands_biome:ash_shelter_huddle'],
          data: { role: 'scout', baseVitality: 115, carryCapKg: 30.0 },
        },
      ],
      locales: [
        {
          id: 'loc_ash_moss_basin',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Ash Moss Basin', zhCN: '灰苔盆地' },
        },
      ],
    },
    rules: [
      {
        id: 'ashfall_shelter_rule',
        semanticKind: 'declarative_rule',
        trigger: 'weather_state',
        condition: { weather: 'ashfall', visibilityBelowM: 25.0 },
        effect: { activateHabit: 'ashlands_biome:ash_shelter_huddle' },
        refs: ['ashlands_biome:ash_shelter_huddle'],
      },
    ],
  });

  const expansionPack = finalizePack({
    namespace: 'deepwell_chronicles',
    version: '1.0.0',
    layer: 'expansion',
    dependencies: [
      { namespace: 'cinder_crown_world', minVersion: '1.0.0', optional: false },
      { namespace: 'ashlands_biome', minVersion: '1.0.0', optional: false },
    ],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'deepwell_descent_card',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['cinder_core:ashlar', 'deepwell_chronicles:deepwell_delver'],
          data: {
            titleKey: 'deepwell_chronicles:loc_deepwell_shaft',
            biomeTag: 'subterranean_deepwell',
            hazardTier: 4,
          },
        },
      ],
      item_sources: [
        {
          id: 'deepwell_relic_cache',
          semanticKind: 'item_source',
          schemaTag: 'source.v1',
          refs: ['cinder_core:forged_metal'],
          data: { yieldKgPerCycle: 2.0, renewable: false },
        },
      ],
      materials: [],
      habits: [
        {
          id: 'echo_probe_march',
          semanticKind: 'habit',
          schemaTag: 'habit.v1',
          refs: [],
          data: { activePhase: 'any', energyCost: 15, socialWeight: 0.6 },
        },
      ],
      recipes: [
        {
          id: 'resonant_piton_set',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          refs: ['cinder_core:forged_metal', 'cinder_core:brass'],
          data: { inputCounts: { forged_metal: 2, brass: 1 }, outputCount: 4, station: 'forge' },
        },
      ],
      archetypes: [
        {
          id: 'deepwell_delver',
          semanticKind: 'archetype',
          schemaTag: 'archetype.v1',
          refs: ['deepwell_chronicles:echo_probe_march'],
          data: { role: 'delver', baseVitality: 130, carryCapKg: 40.0 },
        },
      ],
      locales: [
        {
          id: 'loc_deepwell_shaft',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Deepwell Shaft', zhCN: '深井竖道' },
        },
      ],
    },
    rules: [
      {
        id: 'deepwell_pressure_rule',
        semanticKind: 'declarative_rule',
        trigger: 'depth_threshold',
        condition: { minDepthM: 120.0 },
        effect: { staminaDrainMultiplier: 1.15 },
        refs: ['deepwell_chronicles:deepwell_descent_card'],
      },
    ],
  });

  const modOverridePack = finalizePack({
    namespace: 'hearth_balance_patch',
    version: '1.0.0',
    layer: 'mod_override',
    dependencies: [
      { namespace: 'cinder_core', minVersion: '1.0.0', optional: false },
      { namespace: 'ashlands_biome', minVersion: '1.0.0', optional: false },
    ],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [],
      item_sources: [],
      materials: [],
      habits: [],
      recipes: [
        {
          id: 'ashlands_biome:ash_filter_cloak',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          override: true,
          refs: ['cinder_core:fabric', 'cinder_core:silk'],
          data: { inputCounts: { fabric: 1, silk: 1 }, outputCount: 1, station: 'loom' },
        },
      ],
      archetypes: [],
      locales: [],
    },
    rules: [],
  });

  return [corePack, worldSettingPack, biomePack, expansionPack, modOverridePack];
}

export function buildSecondGenrePacks() {
  const orbitalCore = finalizePack({
    namespace: 'sci_fi_orbital',
    version: '1.0.0',
    layer: 'core',
    dependencies: [],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'ring_station_alpha',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['sci_fi_orbital:titanium_foam', 'sci_fi_orbital:eva_technician'],
          data: {
            titleKey: 'sci_fi_orbital:loc_ring_alpha',
            gravityG: 0.38,
            atmosphereKpa: 101.3,
          },
        },
      ],
      item_sources: [
        {
          id: 'asteroid_slag_hopper',
          semanticKind: 'item_source',
          schemaTag: 'source.v1',
          refs: ['sci_fi_orbital:titanium_foam'],
          data: { yieldKgPerCycle: 18.0, renewable: false },
        },
      ],
      materials: [
        {
          id: 'titanium_foam',
          semanticKind: 'semantic_material',
          unit: 'kg/m^3',
          schemaTag: 'material.v1',
          refs: [],
          data: { densityKgM3: 1850.0, flammability01: 0.0, hardness01: 0.91 },
        },
        {
          id: 'aerogel_insulator',
          semanticKind: 'semantic_material',
          unit: 'kg/m^3',
          schemaTag: 'material.v1',
          refs: [],
          data: { densityKgM3: 120.0, flammability01: 0.0, hardness01: 0.25 },
        },
      ],
      habits: [
        {
          id: 'bulkhead_seal_check',
          semanticKind: 'habit',
          schemaTag: 'habit.v1',
          refs: [],
          data: { activePhase: 'shift_start', energyCost: 6, socialWeight: 0.5 },
        },
      ],
      recipes: [
        {
          id: 'pressure_patch_kit',
          semanticKind: 'recipe',
          schemaTag: 'recipe.v1',
          refs: ['sci_fi_orbital:titanium_foam', 'sci_fi_orbital:aerogel_insulator'],
          data: { inputCounts: { titanium_foam: 1, aerogel_insulator: 2 }, outputCount: 1, station: 'fab_bay' },
        },
      ],
      archetypes: [
        {
          id: 'eva_technician',
          semanticKind: 'archetype',
          schemaTag: 'archetype.v1',
          refs: ['sci_fi_orbital:bulkhead_seal_check'],
          data: { role: 'engineer', baseVitality: 100, oxygenMinutes: 240 },
        },
      ],
      locales: [
        {
          id: 'loc_ring_alpha',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Orbital Ring Alpha', zhCN: '阿尔法轨道环站' },
        },
      ],
    },
    rules: [
      {
        id: 'hull_depressurization_alert',
        semanticKind: 'declarative_rule',
        trigger: 'pressure_drop',
        condition: { belowKpa: 60.0 },
        effect: { sealBulkheads: true, emitEvent: 'depressurization_alarm' },
        refs: ['sci_fi_orbital:ring_station_alpha'],
      },
    ],
  });

  const orbitalSetting = finalizePack({
    namespace: 'sci_fi_hydroponics',
    version: '1.0.0',
    layer: 'world_setting',
    dependencies: [{ namespace: 'sci_fi_orbital', minVersion: '1.0.0', optional: false }],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    tables: {
      world_cards: [
        {
          id: 'kelp_carousel_bay',
          semanticKind: 'world_card',
          schemaTag: 'card.v1',
          refs: ['sci_fi_orbital:aerogel_insulator'],
          data: { titleKey: 'sci_fi_hydroponics:loc_kelp_bay', humidity01: 0.78 },
        },
      ],
      item_sources: [],
      materials: [],
      habits: [],
      recipes: [],
      archetypes: [],
      locales: [
        {
          id: 'loc_kelp_bay',
          semanticKind: 'locale_entry',
          schemaTag: 'locale.v1',
          refs: [],
          data: { enUS: 'Hydroponic Kelp Bay', zhCN: '水培海藻舱' },
        },
      ],
    },
    rules: [],
  });

  return [orbitalCore, orbitalSetting];
}

export function buildNegativeVectors() {
  const cyclePackA = finalizePack({
    namespace: 'cycle_alpha',
    version: '1.0.0',
    layer: 'world_setting',
    dependencies: [{ namespace: 'cycle_beta', minVersion: '1.0.0', optional: false }],
    tables: {},
    rules: [],
  });
  const cyclePackB = finalizePack({
    namespace: 'cycle_beta',
    version: '1.0.0',
    layer: 'biome_pack',
    dependencies: [{ namespace: 'cycle_alpha', minVersion: '1.0.0', optional: false }],
    tables: {},
    rules: [],
  });

  const conflictPackA = finalizePack({
    namespace: 'conflict_base',
    version: '1.0.0',
    layer: 'core',
    dependencies: [],
    tables: {
      materials: [
        {
          id: 'shared_core:ember_crystal',
          semanticKind: 'semantic_material',
          unit: 'kg/m^3',
          refs: [],
          data: { densityKgM3: 3100.0 },
        },
      ],
    },
    rules: [],
  });
  const conflictPackB = finalizePack({
    namespace: 'conflict_rival',
    version: '1.0.0',
    layer: 'expansion',
    dependencies: [{ namespace: 'conflict_base', minVersion: '1.0.0', optional: false }],
    tables: {
      materials: [
        {
          id: 'shared_core:ember_crystal',
          semanticKind: 'consumable_currency',
          unit: 'coins',
          refs: [],
          data: { stackLimit: 99 },
        },
      ],
    },
    rules: [],
  });

  const executableCodePack = {
    namespace: 'malicious_script_pack',
    version: '1.0.0',
    layer: 'mod_override',
    dependencies: [],
    tables: {},
    rules: [
      {
        id: 'bad_rule',
        trigger: 'tick',
        script: 'return 1 + 1;',
      },
    ],
  };

  return {
    circularDependency: {
      expectedError: 'CircularDependency',
      packs: [cyclePackA, cyclePackB],
    },
    conflictingIdSemantics: {
      expectedError: 'ConflictingIdSemantics',
      packs: [conflictPackA, conflictPackB],
    },
    executableCodeRejected: {
      expectedError: 'ExecutableCodeRejected',
      packs: [executableCodePack],
    },
    missingReferenceOnUnload: {
      expectedError: 'UnloadBrokenReference',
      unloadNamespace: 'ashlands_biome',
      save: {
        saveId: 'save_cinder_slot_01',
        requiredPacks: [
          { namespace: 'cinder_core', version: '1.0.0' },
          { namespace: 'ashlands_biome', version: '1.0.0' },
        ],
        referencedIds: ['ashlands_biome:ash_moss_card', 'cinder_core:stone'],
        requiredFeatures: ['declarative_world_cards'],
      },
    },
    versionDowngradeIncompatible: {
      expectedError: 'VersionDowngradeIncompatible',
      save: {
        saveId: 'save_future_slot_02',
        requiredPacks: [{ namespace: 'cinder_core', version: '2.0.0' }],
        referencedIds: ['cinder_core:stone'],
        requiredFeatures: ['declarative_world_cards'],
      },
    },
  };
}

export function exportWorldCardsFixture(outputPath = DEFAULT_OUTPUT_PATH) {
  const semanticMaterials = loadSemanticMaterials();
  const speciesFixtureCount = loadSpeciesFixtureCount();

  const primaryPacks = buildPrimaryPacks(semanticMaterials);
  const primaryBundle = compileRegistry(RULE_LAYERS, primaryPacks);
  const primarySave = {
    saveId: 'save_cinder_crown_001',
    requiredPacks: [
      { namespace: 'cinder_core', version: '1.0.0' },
      { namespace: 'cinder_crown_world', version: '1.0.0' },
      { namespace: 'ashlands_biome', version: '1.0.0' },
      { namespace: 'deepwell_chronicles', version: '1.0.0' },
    ],
    referencedIds: [
      'cinder_core:stone',
      'cinder_crown_world:cinder_gate_bastion',
      'ashlands_biome:ash_moss_card',
      'deepwell_chronicles:deepwell_descent_card',
    ],
    requiredFeatures: ['declarative_world_cards', 'read_only_rules'],
  };
  const primaryFeatures = {
    declarative_world_cards: true,
    read_only_rules: true,
    second_genre_portable: true,
  };
  const primaryAgreement = review(primaryBundle, primarySave, primaryFeatures);

  const secondGenrePacks = buildSecondGenrePacks();
  const secondGenreBundle = compileRegistry(RULE_LAYERS, secondGenrePacks);
  const secondGenreSave = {
    saveId: 'save_orbital_001',
    requiredPacks: [
      { namespace: 'sci_fi_orbital', version: '1.0.0' },
      { namespace: 'sci_fi_hydroponics', version: '1.0.0' },
    ],
    referencedIds: [
      'sci_fi_orbital:ring_station_alpha',
      'sci_fi_orbital:titanium_foam',
      'sci_fi_hydroponics:kelp_carousel_bay',
    ],
    requiredFeatures: ['declarative_world_cards'],
  };
  const secondGenreFeatures = {
    declarative_world_cards: true,
    read_only_rules: true,
  };
  const secondGenreAgreement = review(secondGenreBundle, secondGenreSave, secondGenreFeatures);

  const negativeVectors = buildNegativeVectors();

  const payload = {
    module: 'world_cards_registry_301b',
    version: 1,
    baselineSha: BASELINE_SHA,
    generatedAt: '2026-12-17',
    layers: [...RULE_LAYERS],
    tableNames: [...TABLE_NAMES],
    materialFixtureCount: semanticMaterials.length,
    speciesFixtureCount,
    primaryPacks,
    primaryBundle,
    primarySave,
    primaryFeatures,
    primaryAgreement,
    secondGenrePacks,
    secondGenreBundle,
    secondGenreSave,
    secondGenreFeatures,
    secondGenreAgreement,
    negativeVectors,
  };

  const sha256 = sha256Hex(canonicalJson(payload));
  const fixture = { ...payload, sha256 };

  if (outputPath) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  }

  return fixture;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUTPUT_PATH;
  const fixture = exportWorldCardsFixture(outArg);
  console.log(
    JSON.stringify(
      {
        status: 'ok',
        output: outArg,
        module: fixture.module,
        layers: fixture.layers.length,
        tables: fixture.tableNames.length,
        materialFixtureCount: fixture.materialFixtureCount,
        speciesFixtureCount: fixture.speciesFixtureCount,
        primaryBundleDigest: fixture.primaryBundle.contentDigest,
        secondGenreBundleDigest: fixture.secondGenreBundle.contentDigest,
        sha256: fixture.sha256,
      },
      null,
      2
    )
  );
}
