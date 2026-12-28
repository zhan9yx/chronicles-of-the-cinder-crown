#!/usr/bin/env node
/**
 * @file scripts/engineering/check-asset-standard.mjs
 * Unified Single Asset Standard Admission, Regression & Production Freeze Gate
 * (WP-AC31 — Astra Motion/Avatar Wave 6 Final Frozen Gate).
 *
 * Unifies all Wave 0..5 validators under one machine-readable entrypoint:
 *   - Wave 0 (WP-AC00): Registry and feature composition
 *   - Wave 1 (WP-AC06): 8 category rule files (buildings, props, furnishings,
 *     creatures, flora, weapons, vehicles, surfaces)
 *   - Wave 1 (WP-AC07): Humanoid craft, modular components, garments & clearance
 *   - Wave 1 (WP-AC08): Motion V2 compiled program & Godot/public parity
 *   - Wave 2..5: Creature motion quality (30 Hz + transformDirection shim fix),
 *     asset quality anti-degradation (0-indexed matId, three import, coarse voxel,
 *     duplicate eyes), pack zero-new-three gate, copy/IP hygiene
 *   - Production Freeze Gate: blocks any unregistered new category or fallback
 *     bucket lacking a registered standard, counter-example fixtures, and real
 *     verified runtime consumer entrypoints.
 *
 * Usage:
 *   node scripts/engineering/check-asset-standard.mjs --self-check [--json]
 *   node scripts/engineering/check-asset-standard.mjs --pass <entry.json> [--json]
 *   node scripts/engineering/check-asset-standard.mjs --pass-manifest <dropin.json> [--json]
 *   node scripts/engineering/check-asset-standard.mjs --domain <all|standards|building|creature|garment|humanoid|vessel|motion> [--json]
 *   node scripts/engineering/check-asset-standard.mjs --scope changed [--base <sha>] [--file <path> ...] [--strict] [--json]
 *   node scripts/engineering/check-asset-standard.mjs --file <path> [--category <cat>] [--probe] [--strict] [--json]
 *   node scripts/engineering/check-asset-standard.mjs --manifest <delivery.json> [--strict] [--json]
 *   node scripts/engineering/check-asset-standard.mjs --check-freeze <category> [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { evaluateCategoryPass, validateCategoryPassPolicy } from './lib/category-pass.mjs';

import {
  CANONICAL_GATES,
  DIAGNOSTIC_STATUSES,
  REGISTRY_ERROR_CODES,
  createDiagnosticRecord,
  loadAssetStandardRegistry,
  resolveStandard,
  tryResolveStandard,
  validateRegistry,
} from './lib/asset-standard-registry.mjs';
import {
  CATEGORY_CHECK_HANDLERS,
  WP_AC06_RULE_FILES,
  analyzeAssetFloatingVoxels,
  checkSourceStaticRules,
  checkWaveAntiClone,
  countStaticBakedWaterVoxels,
  evaluateCategoryAsset,
  inspectGridMaterials,
  validateCategoryRuleFiles,
} from './lib/category-standard-checks.mjs';
import {
  checkGarmentBatchStandard,
  checkGarmentStandard,
  checkHumanoidStandard,
  checkModularComponentStandard,
  loadCharacterStandards,
  validateGarmentContracts,
} from './lib/character-standard-checks.mjs';
import {
  auditGarmentBatch,
  auditGarmentShape,
} from './lib/garment-shape-audit.mjs';
import {
  validateClearanceAgainstBodyCage,
  validateExportedWearable,
  validateHostSlotContract,
  validateOpeningsContract,
  validateProtectedZones,
} from '../export/lib/garment-validation.mjs';
import {
  checkCompiledMotionProgram,
} from '../export/lib/motion-v2-compiler.mjs';
import {
  checkGodotRustActivityParity,
  ensureHeadlessThreeRuntime,
  evaluateCohortChecks,
  evaluateCreatureHandle,
  patchThreeMathShim,
  runSelfCheck as runMotionQualitySelfCheck,
} from './check-motion-quality.mjs';
import {
  compareProbeMetrics,
  detectDuplicateEyesInSockets,
  detectDuplicateEyesInSource,
  detectForbiddenThreeImport,
  detectZeroIndexedMatId,
  inspectGridZeroIndexedMatId,
  inspectStaticAssetFile,
  probeAssetModule,
  runSelfCheck as runQualityRegressionSelfCheck,
} from './check-asset-quality-regression.mjs';
import {
  detectThreeImports,
  scanPackThreeImports,
} from './check-no-new-pack-three.mjs';
import {
  scanSourceForCopyAndIp,
} from './check-copy-and-ip.mjs';
import {
  classifyChangedAssetDomains,
  domainCheckCommands,
} from './lib/asset-impact.mjs';
import {
  plan as planChangedAssets,
  planForChangedFiles,
} from './plan-asset-checks.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_STANDARDS_DIR = path.join(DEFAULT_REPO_ROOT, 'data/asset_standards');

export const FREEZE_ERROR_CODES = Object.freeze({
  MISSING_CATEGORY: 'FREEZE.MISSING_CATEGORY',
  FORBIDDEN_FALLBACK_CATEGORY: 'FREEZE.FORBIDDEN_FALLBACK_CATEGORY',
  UNREGISTERED_CATEGORY: 'FREEZE.UNREGISTERED_CATEGORY',
  MISSING_CATEGORY_STANDARD: 'FREEZE.MISSING_CATEGORY_STANDARD',
  MISSING_COUNTER_EXAMPLES: 'FREEZE.MISSING_COUNTER_EXAMPLES',
  MISSING_RUNTIME_CONSUMER: 'FREEZE.MISSING_RUNTIME_CONSUMER',
  INVALID_STANDARD_RESOLUTION: 'FREEZE.INVALID_STANDARD_RESOLUTION',
});

export const FORBIDDEN_FALLBACK_CATEGORIES = Object.freeze(new Set([
  'misc',
  'other',
  'unknown',
  'generic',
  'default',
  'uncategorized',
  'fallback',
  'temp',
  'todo',
  'unclassified',
]));

/**
 * Maps every canonical consumerId declared across `data/asset_standards/registry.v1.json`
 * and `data/asset_standards/common.v1.json` to verified shipped runtime/gate entrypoints.
 */
export const RUNTIME_CONSUMER_ENTRYPOINTS = Object.freeze({
  aquatic_motion_v2: Object.freeze(['src/core/creature_motion/MotionProgramRuntime.js', 'godot/scripts/creature_animator.gd']),
  atomic_interaction_runtime: Object.freeze(['rust/seed_core/src/atomic.rs', 'rust/seed_core/src/atomic_scene.rs']),
  avian_motion_v2: Object.freeze(['src/core/creature_motion/MotionProgramRuntime.js', 'godot/scripts/creature_animator.gd']),
  body_mask_culler: Object.freeze(['src/avatar/HumanoidBodyCage.js', 'godot/scripts/wearable_fitter.gd']),
  building_craft_gate: Object.freeze(['scripts/engineering/check-asset-quality-regression.mjs', 'src/core/ArchitecturalRelief.js']),
  character_assembler_v2: Object.freeze(['src/avatar/CharacterAssembler.js', 'godot/scripts/character_assembler.gd']),
  character_palette_instancer: Object.freeze(['src/avatar/AppearancePalette.js', 'godot/scripts/npc_appearance_presenter.gd']),
  combat_weapon_driver: Object.freeze(['rust/seed_core/src/combat.rs', 'src/avatar/FirstPersonViewmodel.js']),
  complex_precinct_assembler: Object.freeze(['src/core/asset_runtime/MonumentalModularAssembler.js', 'rust/seed_core/src/complex_fit.rs']),
  copy_and_ip_gate: Object.freeze(['scripts/engineering/check-copy-and-ip.mjs']),
  creature_motion_driver: Object.freeze(['src/core/creature_motion/CreatureMotionDriver.js', 'src/core/creature_motion/FittedMotion.js', 'godot/scripts/creature_animator.gd']),
  cross_engine_meta_exporter: Object.freeze(['scripts/export/lib/voxel-pack-format.mjs', 'rust/seed_core/src/cvox.rs']),
  facial_expression_driver: Object.freeze(['src/avatar/ExpressionBinding.js', 'src/content/packs/shared/FacialExpressionContract.js', 'godot/scripts/facial_channels.gd']),
  first_person_equipment_rig: Object.freeze(['src/avatar/FirstPersonViewmodel.js', 'godot/scripts/seed_wardrobe_1p_sync.gd']),
  floating_motion_v2: Object.freeze(['src/core/creature_motion/MotionProgramRuntime.js', 'src/core/creature_motion/GelCycle.js']),
  flora_standard_gate: Object.freeze(['scripts/engineering/lib/category-standard-checks.mjs', 'rust/seed_core/src/plant_cycle.rs']),
  furnishing_standard_gate: Object.freeze(['scripts/engineering/lib/category-standard-checks.mjs', 'rust/seed_core/src/room_kit.rs']),
  hair_headwear_coexistence: Object.freeze(['src/avatar/AppearanceComponents.js', 'src/avatar/CharacterAssembler.js', 'godot/scripts/character_assembler.gd']),
  humanoid_head_module: Object.freeze(['src/avatar/HeadModule.js', 'godot/scripts/facial_channels.gd']),
  kinetic_parts_driver: Object.freeze(['src/core/asset_runtime/KineticAndWaterDriver.js']),
  living_eye_and_shutter_blink: Object.freeze(['src/avatar/HeadModule.js', 'src/avatar/ExpressionBinding.js', 'godot/scripts/facial_channels.gd']),
  narrative_preview_adapter: Object.freeze(['src/core/asset_runtime/PackAssetRuntime.js']),
  neutral_pack_admission_gate: Object.freeze(['scripts/engineering/check-neutral-admission.mjs', 'scripts/engineering/check-no-new-pack-three.mjs']),
  offline_multiview_review_pipeline: Object.freeze(['scripts/engineering/render-voxel-contact-sheet.mjs']),
  pack_lazy_loader: Object.freeze(['src/content/packs/PackLoader.js']),
  pelvis_skirt_secondary_rig: Object.freeze(['src/avatar/DrapeCadence.js', 'src/avatar/SteppeNomadDeel.js', 'godot/scripts/wearable_fitter.gd']),
  prop_standard_gate: Object.freeze(['scripts/engineering/lib/category-standard-checks.mjs']),
  quadruped_motion_v2: Object.freeze(['src/core/creature_motion/GaitLibrary.js', 'src/core/creature_motion/MotionProgramRuntime.js', 'godot/scripts/creature_animator.gd']),
  roomkit_navigation_and_interior: Object.freeze(['rust/seed_core/src/room_kit.rs', 'rust/seed_core/src/room_layout.rs']),
  seed_fluid_physics_solver: Object.freeze(['rust/seed_core/src/fluid_container.rs', 'rust/seed_core/src/fluid_exchange.rs']),
  seed_hydro_torque_solver: Object.freeze(['rust/seed_core/src/hydro.rs', 'rust/seed_core/src/mill_vertical_slice.rs']),
  semantic_material_exporter: Object.freeze(['scripts/export/lib/semantic-materials.mjs', 'docs/architecture_research/semantic_material_table.json']),
  serpentine_motion_v2: Object.freeze(['src/core/creature_motion/MotionProgramRuntime.js', 'godot/scripts/creature_animator.gd']),
  species_anatomy_contract: Object.freeze(['src/core/creature_motion/AnatomyLoft.js', 'scripts/engineering/lib/v3-anatomy.mjs']),
  standard_surface_glass_renderer: Object.freeze(['src/core/asset_runtime/SpecialMaterialChannels.js']),
  vehicle_standard_gate: Object.freeze(['scripts/engineering/lib/category-standard-checks.mjs', 'rust/seed_core/src/vessel_wind_hydro.rs']),
  volumetric_weather_runtime: Object.freeze(['rust/seed_core/src/weather_cells.rs', 'src/core/asset_runtime/SpecialMaterialChannels.js']),
  voxel_craft_kernel_mesher: Object.freeze(['src/core/VoxelCraftKernel.js', 'rust/seed_core/src/atlas_mesher.rs']),
  voxel_mesh_verifier: Object.freeze(['scripts/engineering/lib/category-standard-checks.mjs', 'scripts/engineering/check-asset-quality-regression.mjs']),
  wearable_fitter_and_avatar_mount: Object.freeze(['src/avatar/WearableMounts.js', 'godot/scripts/wearable_fitter.gd', 'scripts/export/lib/garment-validation.mjs']),
  wind_field_runtime: Object.freeze(['rust/seed_core/src/vessel_wind_hydro.rs', 'rust/seed_core/src/weather_cells.rs']),
  xpbd_cloth_solver: Object.freeze(['rust/seed_core/src/cloth.rs', 'godot/scripts/xpbd_cloth_collider.gd']),
});

/**
 * Frozen proof-fixture registry mapping every rule file in `data/asset_standards/`
 * to its verified positive & negative counter-example test suite.
 */
export const RULE_FILE_COUNTER_EXAMPLES = Object.freeze({
  'buildings.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#building_pass',
    negative: 'tests/category-standard-checks.test.js#building_coarse_or_wet_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'props.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#prop_pass',
    negative: 'tests/category-standard-checks.test.js#prop_floating_or_clone_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'furnishings.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#furnishing_pass',
    negative: 'tests/category-standard-checks.test.js#furnishing_scale_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'creatures.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#creature_option_b_pass',
    negative: 'tests/category-standard-checks.test.js#creature_duplicate_or_missing_eye_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'flora.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#flora_pass',
    negative: 'tests/category-standard-checks.test.js#flora_lollipop_sphere_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'weapons.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#weapon_pass',
    negative: 'tests/category-standard-checks.test.js#weapon_bounds_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'vehicles.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#vehicle_pass',
    negative: 'tests/category-standard-checks.test.js#vehicle_water_baked_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'surfaces.v1.json': Object.freeze({
    positive: 'tests/category-standard-checks.test.js#surface_pass',
    negative: 'tests/category-standard-checks.test.js#surface_invalid_reject',
    testFile: 'tests/category-standard-checks.test.js',
  }),
  'humanoids.v1.json': Object.freeze({
    positive: 'tests/character-standard-checks.test.js#humanoid_rev_c3_pass',
    negative: 'tests/character-standard-checks.test.js#humanoid_skull_pit_or_coarse_reject',
    testFile: 'tests/character-standard-checks.test.js',
  }),
  'garments.v1.json': Object.freeze({
    positive: 'tests/character-standard-checks.test.js#garment_opt2_pass',
    negative: 'tests/character-standard-checks.test.js#garment_penetration_or_wrong_slot_reject',
    testFile: 'tests/character-standard-checks.test.js',
  }),
  'components.v1.json': Object.freeze({
    positive: 'tests/character-standard-checks.test.js#component_hair_hat_pass',
    negative: 'tests/character-standard-checks.test.js#component_invalid_anchor_reject',
    testFile: 'tests/character-standard-checks.test.js',
  }),
});

const CHARACTER_CATEGORIES = new Set([
  'humanoid_body',
  'humanoid_head',
  'humanoid_npc',
  'garment',
  'appearance_component',
]);

const USAGE = [
  'Usage: node scripts/engineering/check-asset-standard.mjs [options]',
  '  --self-check                   Run built-in positive + counter-example verification suite',
  '  --pass <path>                  Strict measured receipt with PNG evidence relative to the receipt directory',
  '  --pass-manifest <path>         Check assigned IDs and every receipt in one drop-in manifest',
  '  --domain <name>                Validate Wave 0..5 suite for domain (all|standards|building|creature|garment|humanoid|vessel|motion)',
  '  --scope <changed|suite>        Audit changed files (with --base <sha> or --file <path>) or full standards suite',
  '  --base <sha>                   Base git SHA for --scope changed',
  '  --file <path>                  Audit one or more asset source files (repeatable)',
  '  --category <name>              Explicit category override for --file checks',
  '  --manifest <path>              Audit a delivery or batch queue manifest JSON via Production Freeze Gate',
  '  --check-freeze <category>      Verify Production Freeze Gate readiness for a category',
  '  --probe                        Build and probe module geometry during --file audit',
  '  --strict                       Fail on unverified or warning findings as well as errors',
  '  --json                         Emit machine-readable JSON output',
  '  --help                         Print usage and exit 0',
].join('\n');

function normalizeRel(repoRoot, filePath) {
  return path.relative(repoRoot, path.resolve(repoRoot, filePath)).split(path.sep).join('/');
}

function getLoadedRegistry(options = {}) {
  if (options.registry) return options.registry;
  return loadAssetStandardRegistry({
    dir: options.standardsDir || DEFAULT_STANDARDS_DIR,
  });
}

function verifyConsumerFilesExist(consumerId, repoRoot, extraConsumers = null) {
  const paths = extraConsumers?.[consumerId] || RUNTIME_CONSUMER_ENTRYPOINTS[consumerId] || null;
  if (!Array.isArray(paths) || paths.length === 0) {
    return { ok: false, consumerId, paths: [], missing: [`unregistered consumer '${consumerId}'`] };
  }
  const missing = [];
  for (const rel of paths) {
    const abs = path.resolve(repoRoot, rel);
    if (!fs.existsSync(abs)) missing.push(rel);
  }
  return { ok: missing.length === 0, consumerId, paths, missing };
}

/**
 * Enforces the Production Freeze Gate (WP-AC31):
 * Any asset category entering batch production MUST already have:
 *   1. Explicit registration in `data/asset_standards/registry.v1.json` (no fallback buckets)
 *   2. Existing, valid rule file under `data/asset_standards/`
 *   3. Positive and negative counter-example fixtures registered and present
 *   4. Real, verified runtime consumer entrypoint(s) existing on disk
 *
 * Also validates a `newCategoryProposal` payload when someone attempts to onboard
 * a new category before registration, failing closed on any missing prerequisite.
 */
export function evaluateProductionFreezeGate(input, options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const standardsDir = options.standardsDir || path.join(repoRoot, 'data/asset_standards');
  const registry = getLoadedRegistry({ ...options, standardsDir });
  const assetId = input?.id || input?.entryId || input?.category || '<unknown>';
  const category = typeof input?.category === 'string' ? input.category.trim() : '';
  const diagnostics = [];

  const pushFailure = (rule, message, extra = {}) => {
    diagnostics.push(createDiagnosticRecord({
      entryId: assetId,
      standard: input?.standardId || 'common.freeze_gate',
      gate: 'S0',
      rule,
      severity: 'error',
      measured: extra.measured ?? category,
      limit: extra.limit ?? 'registered_category_with_standard_counterexamples_and_consumer',
      unit: extra.unit ?? 'contract',
      sourcePath: input?.filePath || null,
      status: 'failed',
      message,
    }));
  };

  if (!category) {
    pushFailure(
      FREEZE_ERROR_CODES.MISSING_CATEGORY,
      'Asset or queue entry is missing an explicit canonical category; implicit or regex category inference is forbidden.'
    );
    return { ok: false, status: 'failed', category, diagnostics, resolved: null, consumers: [] };
  }

  if (FORBIDDEN_FALLBACK_CATEGORIES.has(category.toLowerCase())) {
    pushFailure(
      FREEZE_ERROR_CODES.FORBIDDEN_FALLBACK_CATEGORY,
      `Category '${category}' is a forbidden fallback bucket; register a dedicated category standard before production.`
    );
    return { ok: false, status: 'failed', category, diagnostics, resolved: null, consumers: [] };
  }

  const catSpec = registry.categories?.[category] || null;
  if (!catSpec) {
    pushFailure(
      FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY,
      `Category '${category}' is not registered in data/asset_standards/registry.v1.json. Freeze Gate requires registering (1) rule file standard, (2) positive & negative counter-example fixtures, and (3) real runtime consumer entrypoints before batch production.`
    );

    // If a newCategoryProposal was supplied, also enumerate every missing onboarding prerequisite.
    const proposal = input?.newCategoryProposal || null;
    if (proposal && typeof proposal === 'object') {
      const ruleFilePath = proposal.ruleFile
        ? path.resolve(standardsDir, proposal.ruleFile)
        : null;
      if (!ruleFilePath || !fs.existsSync(ruleFilePath)) {
        pushFailure(
          FREEZE_ERROR_CODES.MISSING_CATEGORY_STANDARD,
          `New category '${category}' proposal is missing an existing standard rule file under data/asset_standards/.`
        );
      }
      const pos = proposal.counterExamples?.positive;
      const neg = proposal.counterExamples?.negative;
      if (!pos || !neg) {
        pushFailure(
          FREEZE_ERROR_CODES.MISSING_COUNTER_EXAMPLES,
          `New category '${category}' proposal must register both positive and negative counter-example fixtures.`
        );
      }
      const consumers = Array.isArray(proposal.runtimeConsumers) ? proposal.runtimeConsumers : [];
      const existingConsumers = consumers.filter((p) => typeof p === 'string' && fs.existsSync(path.resolve(repoRoot, p)));
      if (consumers.length === 0 || existingConsumers.length !== consumers.length) {
        pushFailure(
          FREEZE_ERROR_CODES.MISSING_RUNTIME_CONSUMER,
          `New category '${category}' proposal must bind at least one real existing runtime consumer entrypoint.`
        );
      }
    }
    return { ok: false, status: 'failed', category, diagnostics, resolved: null, consumers: [] };
  }

  // 1. Rule file must exist on disk
  const ruleFileName = catSpec.ruleFile;
  const ruleFileAbs = ruleFileName ? path.join(standardsDir, ruleFileName) : null;
  if (!ruleFileAbs || !fs.existsSync(ruleFileAbs)) {
    pushFailure(
      FREEZE_ERROR_CODES.MISSING_CATEGORY_STANDARD,
      `Registered category '${category}' references missing rule file '${ruleFileName || '<none>'}'.`
    );
  }

  // 2. Counter-example fixtures must be registered and exist on disk
  const counterExampleMeta = input?.counterExamples || RULE_FILE_COUNTER_EXAMPLES[ruleFileName] || null;
  const testFileOk = !counterExampleMeta?.testFile || fs.existsSync(path.resolve(repoRoot, counterExampleMeta.testFile));
  if (!counterExampleMeta || !counterExampleMeta.positive || !counterExampleMeta.negative || !testFileOk) {
    pushFailure(
      FREEZE_ERROR_CODES.MISSING_COUNTER_EXAMPLES,
      `Category '${category}' (${ruleFileName}) is missing registered positive/negative counter-example fixtures.`
    );
  }

  // 3. Resolve full standard (catches unknown standardId, unknown feature, incompatible features)
  const resolvedAttempt = tryResolveStandard(
    {
      id: assetId,
      category,
      standardId: input?.standardId || catSpec.defaultStandardId,
      features: Array.isArray(input?.features) ? input.features : [],
      hostSlot: input?.hostSlot,
    },
    registry,
    options
  );
  if (!resolvedAttempt.ok) {
    const firstErr = Array.isArray(resolvedAttempt.errors) ? resolvedAttempt.errors[0] : resolvedAttempt.error;
    pushFailure(
      FREEZE_ERROR_CODES.INVALID_STANDARD_RESOLUTION,
      firstErr?.message || `Failed to resolve standard for category '${category}'.`,
      { measured: firstErr?.code || 'resolution_error' }
    );
    return { ok: false, status: 'failed', category, diagnostics, resolved: null, consumers: [] };
  }

  const resolved = resolvedAttempt.standard;

  // 4. Every consumerId declared by the resolved standard's rules must bind to real files on disk
  const requiredConsumerIds = new Set();
  for (const rule of resolved.rules || []) {
    if (rule?.consumerId) requiredConsumerIds.add(rule.consumerId);
  }
  const checkedConsumers = [];
  for (const cid of [...requiredConsumerIds].sort()) {
    const check = verifyConsumerFilesExist(cid, repoRoot, options.extraConsumers);
    checkedConsumers.push(check);
    if (!check.ok) {
      pushFailure(
        FREEZE_ERROR_CODES.MISSING_RUNTIME_CONSUMER,
        `Standard '${resolved.standardId}' references consumer '${cid}' with missing runtime entrypoint(s): ${check.missing.join(', ')}`,
        { measured: cid }
      );
    }
  }
  if (checkedConsumers.length === 0) {
    pushFailure(
      FREEZE_ERROR_CODES.MISSING_RUNTIME_CONSUMER,
      `Standard '${resolved.standardId}' for category '${category}' declares zero runtime consumers.`
    );
  }

  const ok = diagnostics.length === 0;
  if (ok) {
    diagnostics.push(createDiagnosticRecord({
      entryId: assetId,
      standard: resolved.standardId,
      gate: 'S0',
      rule: 'FREEZE.CATEGORY_VERIFIED',
      severity: 'info',
      measured: `${category}:${ruleFileName}:${checkedConsumers.length}_consumers`,
      limit: 'registered_standard_counterexamples_and_consumers',
      unit: 'contract',
      sourcePath: input?.filePath || null,
      status: 'passed',
      message: `Category '${category}' passes Production Freeze Gate (${resolved.standardId}, ${checkedConsumers.length} verified runtime consumers).`,
    }));
  }

  return {
    ok,
    status: ok ? 'passed' : 'failed',
    category,
    ruleFile: ruleFileName,
    counterExamples: counterExampleMeta,
    consumers: checkedConsumers,
    resolved,
    diagnostics,
  };
}

/**
 * Evaluates a batch production queue or delivery manifest against the Production Freeze Gate.
 */
export function evaluateBatchQueueFreezeGate(manifest, options = {}) {
  const entries = Array.isArray(manifest)
    ? manifest
    : Array.isArray(manifest?.entries)
      ? manifest.entries
      : Array.isArray(manifest?.items)
        ? manifest.items
        : [];
  const results = entries.map((entry) => ({
    id: entry?.id || entry?.entryId || '<unknown>',
    ...evaluateProductionFreezeGate(entry, options),
  }));
  const failed = results.filter((r) => !r.ok);
  return {
    ok: failed.length === 0 && results.length > 0,
    total: results.length,
    passed: results.length - failed.length,
    failedCount: failed.length,
    results,
  };
}

const LAND_VEHICLE_PATH_RE = /(?:orecart|minecart|handcart|cart|wagon|carriage|coach|sled|chariot|barrow|dray|rickshaw)/i;
const WATERCRAFT_PATH_RE = /(?:ship|boat|skiff|brigantine|sloop|galleon|caravel|barge|ferry|longship|trimaran|vessel|airship|skybarge|yacht|cutter|dinghy)/i;
const OUTDOOR_FURNISHING_FILE_RE = /(?:^|\/)(?:at\d+_.*|p\d+[a-z]*_.*)(?:_stalls?|_bench|_stand|_pallet|_planter|_bollard|_noticeboard)\.m?js$/i;
const BUILDING_PREFIX_RE = /(?:^|\/)(?:la\d+|p3b|p4s2|p5b|p4b|r18)_/;

export function isPackAggregatorOrRouter(relPath) {
  const p = String(relPath || '').split(path.sep).join('/').toLowerCase();
  if (!p.startsWith('src/content/packs/')) return false;
  if (/(?:^|\/)index\.m?js$/.test(p)) return true;
  if (/(?:^|\/)mastercraftpart\d+\.m?js$/.test(p)) return true;
  return false;
}

function extractStaticModuleMetadata(mod) {
  if (!mod || typeof mod !== 'object') return null;
  const entry =
    mod.GARMENT_DESCRIPTOR ||
    mod.ASSET_ENTRY ||
    mod.default?.GARMENT_DESCRIPTOR ||
    mod.default?.ASSET_ENTRY ||
    mod.spec ||
    mod.ASSET_META ||
    null;
  const furnishingMeta =
    mod.furnishingMeta ||
    mod.spec?.furnishingMeta ||
    entry?.furnishingMeta ||
    mod.default?.furnishingMeta ||
    undefined;
  const atomicSpec =
    mod.atomicSpec ||
    mod.spec?.atomicSpec ||
    entry?.atomicSpec ||
    mod.default?.atomicSpec ||
    undefined;
  const eyeSockets =
    mod.EYE_SOCKETS ||
    mod.eyeSockets ||
    entry?.eyeSockets ||
    mod.default?.eyeSockets ||
    undefined;
  const fluidContainers =
    mod.fluidContainers ||
    mod.spec?.fluidContainers ||
    entry?.fluidContainers ||
    mod.default?.fluidContainers ||
    undefined;
  const hostSlot =
    entry?.hostSlot ||
    entry?.slot ||
    mod.hostSlot ||
    undefined;
  const bounds =
    mod.spec?.bounds ||
    mod.ASSET_META?.bounds ||
    entry?.bounds ||
    mod.DEFAULT_BOUNDS ||
    undefined;
  const declaredCategory =
    typeof entry?.category === 'string'
      ? entry.category
      : typeof mod.spec?.category === 'string'
        ? mod.spec.category
        : typeof furnishingMeta?.category === 'string' && furnishingMeta.category === 'furnishing'
          ? 'furnishing'
          : null;
  const declaredStandardId =
    typeof entry?.standardId === 'string'
      ? entry.standardId
      : typeof mod.spec?.standardId === 'string'
        ? mod.spec.standardId
        : undefined;
  const voxelSizeMeters =
    mod.spec?.voxelSizeMeters ??
    mod.ASSET_META?.voxelSizeMeters ??
    entry?.voxelSizeMeters ??
    entry?.budget?.voxelSizeMeters ??
    undefined;
  const speciesTaxonomy =
    mod.SPECIES_TAXONOMY ||
    mod.speciesTaxonomy ||
    entry?.speciesTaxonomy ||
    undefined;
  const id =
    mod.entryId ||
    mod.ASSET_ID ||
    entry?.entryId ||
    entry?.id ||
    undefined;
  return {
    id,
    entry,
    furnishingMeta,
    atomicSpec,
    eyeSockets,
    fluidContainers,
    hostSlot,
    bounds,
    declaredCategory,
    declaredStandardId,
    voxelSizeMeters,
    speciesTaxonomy,
  };
}

const CREATURE_SUBCATEGORIES = new Set([
  'quadruped',
  'wildlife',
  'mount',
  'avian',
  'aquatic',
  'monster',
  'creature',
  'fauna',
  'pet',
]);

export function inferCategoryFromPath(relPath, modMeta = null) {
  const p = String(relPath || '').split(path.sep).join('/').toLowerCase();
  if (isPackAggregatorOrRouter(p)) return null;
  if (/\/complex_prototypes\/|(?:^|\/)cx_/.test(p)) return 'complex';
  if (/\/wardrobe\//.test(p) || /(?:garment|wearable|deel|cloak|tunic|trouser|footwear|headwear)/.test(p)) return 'garment';
  if (/\/races_classes\/|\/hero_avatar_exemplars\/|\/src\/avatar\//.test(p)) return 'humanoid_npc';
  if (/\/maritime\/|\/vehicles\/|shipyard/.test(p)) {
    const base = path.posix.basename(p);
    if (
      modMeta?.declaredCategory === 'vehicle' ||
      (LAND_VEHICLE_PATH_RE.test(base) && !WATERCRAFT_PATH_RE.test(base))
    ) {
      return 'vehicle';
    }
    return 'vessel';
  }
  if (/\/fauna\/|\/monsters\/|\/pets\/|(?:^|\/)(?:cfam|c2_fauna|c2_mon|c4_wildlife|c5_fau|c7_life)_/.test(p)) {
    if (modMeta?.declaredCategory && CREATURE_SUBCATEGORIES.has(modMeta.declaredCategory)) {
      return modMeta.declaredCategory;
    }
    return 'creature';
  }
  if (/\/flora\/|\/biomes\//.test(p)) return 'flora';
  if (/\/weapons_tools\//.test(p)) return 'weapon_tool';
  if (/\/furnishings\//.test(p)) return 'furnishing';

  // Outdoor market stalls, roadside benches, and plaza noticeboards under settlement_layouts / quests_factions
  if (/\/settlement_layouts\//.test(p) && !BUILDING_PREFIX_RE.test(p)) {
    if (
      modMeta?.declaredCategory === 'furnishing' ||
      Boolean(modMeta?.furnishingMeta) ||
      OUTDOOR_FURNISHING_FILE_RE.test(p)
    ) {
      return 'furnishing';
    }
  }
  if (/\/quests_factions\//.test(p)) {
    const fp = modMeta?.furnishingMeta?.footprint;
    const maxFootprint = fp
      ? Math.max(Number(fp.widthM) || 0, Number(fp.depthM) || 0, Number(fp.heightM) || 0)
      : 0;
    if (modMeta?.declaredCategory === 'furnishing' || maxFootprint > 1.2) {
      return 'furnishing';
    }
    return 'prop';
  }

  if (BUILDING_PREFIX_RE.test(p) || /\/buildings_(?:civic|rural)\/|\/settlement_layouts\/|\/labyrinth_structures\/|\/premises\//.test(p)) {
    return 'building';
  }
  if (/\/relics_artifacts\//.test(p)) return 'prop';
  return null;
}

/**
 * Evaluates a single asset subject across S0..S7 using all Wave 0..5 validators:
 *   - S0: Production Freeze Gate + Registry Resolution
 *   - S1: Static hygiene (0-indexed matId, forbidden three import, eager build,
 *         duplicate/smooth eyes, copy/IP hygiene)
 *   - S2..S6: Category checks (WP-AC06), Character/Humanoid/Garment checks (WP-AC07
 *         + garment shape & BodyCage clearance), Quality regression, Creature motion
 *   - S7: Honest visual evidence check (`passed` only with verified evidence,
 *         otherwise `unverified`, never faked)
 */
export function evaluateUnifiedAsset(subject, options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const standardsDir = options.standardsDir || path.join(repoRoot, 'data/asset_standards');
  const registry = getLoadedRegistry({ ...options, standardsDir });
  const assetId = subject?.id || subject?.entryId || '<unknown>';
  const diagnostics = [];

  // S0: Freeze Gate
  const freeze = evaluateProductionFreezeGate(subject, { ...options, repoRoot, standardsDir, registry });
  diagnostics.push(...freeze.diagnostics);
  if (!freeze.ok) {
    return {
      ok: false,
      status: 'failed',
      assetId,
      category: freeze.category,
      standardId: null,
      freezeGate: freeze,
      diagnostics,
      errorCount: diagnostics.filter((d) => d.status === 'failed' || d.status === 'blocked').length,
      unverifiedCount: diagnostics.filter((d) => d.status === 'unverified').length,
    };
  }

  const resolved = freeze.resolved;
  const standardId = resolved.standardId;
  const standardVersion = resolved.standardVersion;

  const pushDiag = (gate, rule, status, message, extra = {}) => {
    diagnostics.push(createDiagnosticRecord({
      entryId: assetId,
      standard: standardId,
      gate,
      rule,
      severity: extra.severity || (status === 'failed' || status === 'blocked' ? 'error' : status === 'unverified' ? 'warning' : 'info'),
      measured: extra.measured ?? status,
      limit: extra.limit ?? 'pass',
      unit: extra.unit ?? 'rule',
      sourcePath: subject.filePath || null,
      status,
      message,
    }));
  };

  // S1: Static source checks (if source provided)
  if (typeof subject.sourceCode === 'string' && subject.sourceCode.length > 0) {
    const filePath = subject.filePath || `${assetId}.js`;
    const isBuilding = ['building', 'complex', 'megacity_module'].includes(freeze.category);
    const staticRep = inspectStaticAssetFile(filePath, {
      root: repoRoot,
      source: subject.sourceCode,
      isBuilding,
      allowThreeImport: Boolean(options.allowThreeImport),
      maxVoxelSizeMeters: resolved.maxVoxelSizeMeters,
      existingMastercraftOwners: options.existingMastercraftOwners,
    });
    for (const err of staticRep.errors) {
      pushDiag('S1', `STATIC.${err.code.toUpperCase()}`, 'failed', err.message, {
        measured: err.code,
        consumerId: err.code === 'forbidden_three_import' ? 'neutral_pack_admission_gate' : 'voxel_craft_kernel_mesher',
      });
    }
    const copyIssues = scanSourceForCopyAndIp(subject.sourceCode, filePath);
    for (const issue of copyIssues.filter((i) => i.severity === 'error')) {
      pushDiag('S1', `COPY_IP.${String(issue.code || 'VIOLATION').toUpperCase()}`, 'failed', issue.message || 'Copy/IP violation', {
        consumerId: 'copy_and_ip_gate',
      });
    }
    if (staticRep.errors.length === 0 && copyIssues.filter((i) => i.severity === 'error').length === 0) {
      pushDiag('S1', 'STATIC.HYGIENE_AND_IRON_LAWS', 'passed', 'Source passes static hygiene, zero-three, 1-based matId, and Option B eye checks.');
    }
  }

  // Live grid 0-indexed matId guard (catches raw Uint32Array high-byte=0 bugs even without sourceCode)
  if (subject.grid) {
    const matCheck = inspectGridZeroIndexedMatId(subject.grid);
    if (!matCheck.ok) {
      pushDiag(
        'S3',
        'COMMON.ZERO_INDEXED_MAT_ID',
        'failed',
        `Grid contains ${matCheck.zeroIndexedMatCells} solid voxel(s) with 0-indexed matId (must be >= 1).`,
        {
          measured: matCheck.zeroIndexedMatCells,
          threshold: 0,
          unit: 'voxels',
          consumerId: 'semantic_material_exporter',
        }
      );
    }
  }

  // Live eyeSockets duplicate guard
  if (Array.isArray(subject.eyeSockets)) {
    const dupEyeIssues = detectDuplicateEyesInSockets(subject.eyeSockets, {
      hasLegacyEyeMeshes: Boolean(subject.hasLegacyEyeMeshes),
    });
    for (const issue of dupEyeIssues) {
      pushDiag('S2', `EYES.${issue.code.toUpperCase()}`, 'failed', issue.message, {
        measured: subject.eyeSockets.length,
        threshold: 'unique_option_b_eye_sockets',
        consumerId: 'living_eye_and_shutter_blink',
      });
    }
  }

  // S2..S6: Dispatch to WP-AC06 or WP-AC07 specialized validator
  let specializedReport = null;
  if (CHARACTER_CATEGORIES.has(freeze.category)) {
    if (freeze.category === 'garment') {
      const charReport = checkGarmentStandard(subject, { standardsDir });
      specializedReport = { kind: 'garment', charReport };
      for (const d of charReport.diagnostics || []) {
        diagnostics.push(d);
      }
      if (subject.grid || subject.voxels) {
        const shapeReport = auditGarmentShape(subject);
        specializedReport.shapeReport = shapeReport;
        for (const issue of shapeReport.errors || shapeReport.issues?.filter((i) => i.severity === 'error') || []) {
          pushDiag('S4', `GARMENT_SHAPE.${String(issue.code || issue.rule || 'FAIL').toUpperCase()}`, 'failed', issue.message || String(issue.code), {
            consumerId: 'wearable_fitter_and_avatar_mount',
          });
        }
      }
      if (subject.exportedWearable) {
        const fitReport = validateExportedWearable(subject.exportedWearable);
        specializedReport.fitReport = fitReport;
        for (const err of fitReport.errors || []) {
          pushDiag('S4', `GARMENT_CLEARANCE.${String(err.code || 'FAIL').toUpperCase()}`, 'failed', err.message || String(err.code), {
            consumerId: 'wearable_fitter_and_avatar_mount',
          });
        }
      }
    } else if (freeze.category === 'appearance_component') {
      const compReport = checkModularComponentStandard(subject, { standardsDir });
      specializedReport = { kind: 'appearance_component', compReport };
      for (const d of compReport.diagnostics || []) diagnostics.push(d);
    } else {
      const humReport = checkHumanoidStandard(subject, { standardsDir, adultCalibration: options.adultCalibration });
      specializedReport = { kind: 'humanoid', humReport };
      for (const d of humReport.diagnostics || []) diagnostics.push(d);
    }
  } else {
    const catReport = evaluateCategoryAsset(
      {
        ...subject,
        id: assetId,
        category: freeze.category,
        standardId,
      },
      registry,
      { standardsDir }
    );
    specializedReport = { kind: 'category', catReport };
    for (const d of catReport.diagnostics || []) diagnostics.push(d);
  }

  // Optional probe regression comparison
  if (subject.probeMetrics) {
    const isBuilding = ['building', 'complex', 'megacity_module'].includes(freeze.category);
    const probeCmp = compareProbeMetrics(subject.probeMetrics, subject.baselineMetrics || null, {
      isBuilding,
      isComplex: freeze.category === 'complex',
      maxVoxelSizeMeters: resolved.maxVoxelSizeMeters,
    });
    for (const err of probeCmp.errors) {
      pushDiag('S6', `REGRESSION.${err.code.toUpperCase()}`, 'failed', err.message, {
        consumerId: 'building_craft_gate',
      });
    }
  }

  // Optional animated creature handle evaluation (30 Hz motion gate)
  if (subject.creatureHandle && typeof subject.creatureHandle.animate === 'function') {
    const motionRep = evaluateCreatureHandle(assetId, subject.creatureHandle);
    for (const issue of motionRep.issues || []) {
      pushDiag('S5', `MOTION.${String(issue.rule || 'FAIL').toUpperCase()}`, 'failed', issue.detail || issue.rule, {
        consumerId: 'creature_motion_driver',
      });
    }
    if ((motionRep.issues || []).length === 0) {
      pushDiag('S5', 'MOTION.QUALITY_30HZ', 'passed', 'Creature handle passes 30 Hz motion quality audit.', {
        consumerId: 'creature_motion_driver',
      });
    }
  }

  // S7: Honest Visual Evidence Gate (never fake passed!)
  const hasVerifiedVisual = Boolean(
    subject.visualEvidence &&
    subject.visualEvidence.verified === true &&
    Array.isArray(subject.visualEvidence.views) &&
    subject.visualEvidence.views.length > 0
  );
  pushDiag(
    'S7',
    'VISUAL.MULTIVIEW_EVIDENCE',
    hasVerifiedVisual ? 'passed' : 'unverified',
    hasVerifiedVisual
      ? `Verified multi-view visual evidence present (${subject.visualEvidence.views.length} view(s)).`
      : 'Multi-view visual inspection evidence not provided in automated pass (status honestly marked unverified).',
    {
      measured: hasVerifiedVisual ? subject.visualEvidence.views.length : 0,
      threshold: 1,
      unit: 'views',
      consumerId: 'offline_multiview_review_pipeline',
    }
  );

  const errorCount = diagnostics.filter((d) => d.status === 'failed' || d.status === 'blocked').length;
  const unverifiedCount = diagnostics.filter((d) => d.status === 'unverified').length;
  const ok = errorCount === 0 && (!options.strict || unverifiedCount === 0);

  return {
    ok,
    status: errorCount > 0 ? 'failed' : unverifiedCount > 0 && options.strict ? 'unverified' : 'passed',
    assetId,
    category: freeze.category,
    standardId,
    standardVersion,
    freezeGate: freeze,
    specializedReport,
    diagnostics,
    errorCount,
    unverifiedCount,
  };
}

/**
 * Inspects a single source file on disk using the unified static + optional probe pipeline.
 */
export async function inspectAssetFileUnified(filePath, options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const absPath = path.resolve(repoRoot, filePath);
  const relPath = normalizeRel(repoRoot, absPath);
  const sourceCode = fs.readFileSync(absPath, 'utf8');

  let modMeta = null;
  if (!isPackAggregatorOrRouter(relPath)) {
    try {
      const mod = await import(pathToFileURL(absPath).href);
      modMeta = extractStaticModuleMetadata(mod);
    } catch {
      modMeta = null;
    }
  }

  const category = options.category || inferCategoryFromPath(relPath, modMeta);

  if (!category) {
    // Non-asset, pack coordinator, or legacy multi-entry router: still enforce static hygiene, 0-indexed matId, and zero-three.
    const errors = [];
    if (relPath.startsWith('src/content/packs/')) {
      for (const e of detectForbiddenThreeImport(sourceCode)) errors.push(e);
    }
    for (const e of detectZeroIndexedMatId(sourceCode)) errors.push(e);
    for (const e of detectDuplicateEyesInSource(sourceCode)) errors.push(e);
    for (const issue of scanSourceForCopyAndIp(sourceCode, relPath).filter((i) => i.severity === 'error')) {
      errors.push({ code: issue.code || 'copy_ip', message: issue.message });
    }
    return {
      ok: errors.length === 0,
      file: relPath,
      category: null,
      mode: 'hygiene-only',
      errors,
    };
  }

  let probeMetrics = null;
  if (options.probe) {
    await ensureHeadlessThreeRuntime();
    probeMetrics = await probeAssetModule(absPath);
  }

  const garmentExtra = category === 'garment' && modMeta?.entry
    ? {
        hostSlot: modMeta.hostSlot,
        garmentMeta: modMeta.entry,
        optTier: modMeta.entry.optTier,
        layer: modMeta.entry.layer,
        layerToken: modMeta.entry.layerToken,
        shellOffsetMeters: modMeta.entry.shellOffsetMeters,
        clearanceM: modMeta.entry.clearanceM,
        hasSplitSkirt: modMeta.entry.hasSplitSkirt,
        hasDynamicCloth: modMeta.entry.hasDynamicCloth,
        clothParts: modMeta.entry.clothParts,
        clothPanel: modMeta.entry.clothPanel,
        requiredBones: modMeta.entry.requiredBones,
        requiredSockets: modMeta.entry.requiredSockets,
        declaredOpenings: modMeta.entry.declaredOpenings,
        coverageMask: modMeta.entry.coverageMask,
        preserveMask: modMeta.entry.preserveMask,
      }
    : {};

  const inferredCreatureStdId =
    !options.standardId &&
    !modMeta?.declaredStandardId &&
    CREATURE_SUBCATEGORIES.has(category) &&
    /(?:amphibian|aquatic|fish|frog|toad|crab)/i.test(String(modMeta?.speciesTaxonomy?.clade || ''))
      ? 'creature.aquatic'
      : undefined;

  const evaluation = evaluateUnifiedAsset(
    {
      id: modMeta?.id || path.basename(absPath, path.extname(absPath)),
      category,
      standardId: options.standardId || modMeta?.declaredStandardId || inferredCreatureStdId,
      filePath: relPath,
      sourceCode,
      probeMetrics,
      voxelSizeMeters: probeMetrics?.voxelSizeMeters ?? modMeta?.voxelSizeMeters,
      eyeSockets: probeMetrics?.eyeSockets || modMeta?.eyeSockets || undefined,
      furnishingMeta: modMeta?.furnishingMeta,
      atomicSpec: modMeta?.atomicSpec,
      fluidContainers: modMeta?.fluidContainers,
      bounds: modMeta?.bounds,
      ...garmentExtra,
    },
    { ...options, repoRoot }
  );
  return {
    ok: evaluation.ok,
    file: relPath,
    category,
    mode: 'unified',
    evaluation,
  };
}

/**
 * Validates the complete Wave 0..5 frozen standards suite (fast, deterministic, zero browser).
 */
export async function validateUnifiedStandardsSuite(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const standardsDir = options.standardsDir || path.join(repoRoot, 'data/asset_standards');
  const domain = String(options.domain || 'all').toLowerCase();
  const checks = [];
  const runCheck = (name, ok, detail = {}) => {
    checks.push({ name, ok: Boolean(ok), detail });
  };

  // 1. Wave 0 Registry & Freeze Gate across all 28 registered categories & 42 runtime consumers
  const registry = loadAssetStandardRegistry({ dir: standardsDir });
  const regValidation = validateRegistry(registry);
  runCheck('wave0_registry_valid', regValidation.ok, {
    categoryCount: Object.keys(registry.categories || {}).length,
    standardCount: Object.keys(registry.standards || {}).length,
    errorCount: regValidation.errors?.length ?? 0,
  });

  const freezeFailures = [];
  const categoryNames = Object.keys(registry.categories || {}).sort();
  for (const cat of categoryNames) {
    const catSpec = registry.categories[cat];
    const probeStandardId = catSpec.defaultStandardId || catSpec.allowedStandardIds?.[0] || undefined;
    const probeHostSlot = catSpec.requiresExplicitHostSlot
      ? (probeStandardId === 'garment.headwear' ? 'headwear_hat' : 'upper_outfit')
      : undefined;
    const fg = evaluateProductionFreezeGate(
      {
        id: `freeze_check_${cat}`,
        category: cat,
        standardId: probeStandardId,
        hostSlot: probeHostSlot,
      },
      { repoRoot, standardsDir, registry }
    );
    if (!fg.ok) {
      freezeFailures.push({ category: cat, errors: fg.diagnostics.filter((d) => d.status !== 'passed').map((d) => d.message) });
    }
  }
  runCheck('freeze_gate_all_registered_categories', freezeFailures.length === 0, {
    checkedCategories: categoryNames.length,
    failedCount: freezeFailures.length,
    failures: freezeFailures,
  });

  const missingConsumers = [];
  for (const cid of Object.keys(RUNTIME_CONSUMER_ENTRYPOINTS)) {
    const res = verifyConsumerFilesExist(cid, repoRoot);
    if (!res.ok) missingConsumers.push(res);
  }
  runCheck('runtime_consumer_entrypoints_exist', missingConsumers.length === 0, {
    consumerCount: Object.keys(RUNTIME_CONSUMER_ENTRYPOINTS).length,
    missingConsumers,
  });

  // 2. Semantic Material Table channels 30/31/32 parity
  const matTablePath = path.join(repoRoot, 'docs/architecture_research/semantic_material_table.json');
  const matTableOk = (() => {
    if (!fs.existsSync(matTablePath)) return { ok: false, reason: 'missing_file' };
    const table = JSON.parse(fs.readFileSync(matTablePath, 'utf8'));
    const mats = Array.isArray(table.materials) ? table.materials : Object.values(table.materials || {});
    const byId = new Map(mats.map((m) => [m.id, m.key || m.name]));
    const ok =
      byId.get(30) === 'eye_cornea' &&
      byId.get(31) === 'eyelid_skin' &&
      byId.get(32) === 'skin_living' &&
      byId.get(33) === 'eye_luminous';
    return {
      ok,
      channel30: byId.get(30),
      channel31: byId.get(31),
      channel32: byId.get(32),
      channel33: byId.get(33),
    };
  })();
  runCheck('semantic_material_channels_30_31_32', matTableOk.ok, matTableOk);

  // 3. Zero new `three` imports in packs
  const threeScan = scanPackThreeImports({ repoRoot });
  runCheck('pack_zero_new_three_imports', threeScan.ok, {
    ok: threeScan.ok,
    scannedFiles: threeScan.scannedFiles,
    violationCount: threeScan.violationCount ?? threeScan.violations?.length ?? 0,
  });

  // 4. Domain-scoped or full Wave 1..5 validators
  const needCategoryRules = ['all', 'standards', 'building', 'creature', 'vessel'].includes(domain);
  if (needCategoryRules) {
    const passPolicy = validateCategoryPassPolicy();
    runCheck('catalog_measured_pass_policy', passPolicy.ok, passPolicy);
    const catRules = validateCategoryRuleFiles({ standardsDir });
    runCheck('wave1_wp_ac06_category_rule_files', catRules.ok, {
      fileCount: WP_AC06_RULE_FILES.length,
      errorCount: catRules.errors?.length ?? 0,
    });
  }

  const needCharacterRules = ['all', 'standards', 'garment', 'humanoid'].includes(domain);
  if (needCharacterRules) {
    const charStandards = loadCharacterStandards({
      standardsDir,
      charactersDir: path.join(repoRoot, 'data/characters'),
    });
    const garmentContracts = validateGarmentContracts(charStandards);
    runCheck('wave1_wp_ac07_character_and_garment_standards', garmentContracts.ok, garmentContracts);
  }

  const needMotion = ['all', 'standards', 'creature', 'motion'].includes(domain);
  if (needMotion) {
    const motionProg = checkCompiledMotionProgram({ repoRoot });
    runCheck('wave1_wp_ac08_motion_v2_program_parity', motionProg.ok, {
      ok: motionProg.ok,
      issueCount: motionProg.issues?.length ?? 0,
    });

    const motionSelf = runMotionQualitySelfCheck();
    runCheck('motion_quality_self_check_and_transform_direction_shim', motionSelf.ok, {
      passed: motionSelf.passed,
      total: motionSelf.total,
    });

    const motionParity = checkGodotRustActivityParity(repoRoot);
    runCheck('motion_godot_rust_activity_parity', motionParity.ok, {
      activityCount: motionParity.activityCount,
      rustResolved: motionParity.rustActivityResolvedCount,
      additiveLeaks: motionParity.rustAdditiveLeakCount,
      godotPrimitives: `${motionParity.godotPrimitiveResolvedCount}/${motionParity.primitiveCount}`,
    });
  }

  const needBuildingRegression = ['all', 'standards', 'building'].includes(domain);
  if (needBuildingRegression) {
    const regSelf = await runQualityRegressionSelfCheck();
    runCheck('asset_quality_regression_self_check', regSelf.ok, {
      passed: regSelf.passed,
      total: regSelf.total,
    });
  }

  const failed = checks.filter((c) => !c.ok);
  return {
    mode: 'suite',
    domain,
    ok: failed.length === 0,
    passed: checks.length - failed.length,
    total: checks.length,
    failed,
    checks,
  };
}

/**
 * Built-in end-to-end self-check testing Freeze Gate, counter-example rejection
 * (0-indexed matId, three import, coarse voxel downgrade, duplicate eyes),
 * valid fixture acceptance, motion transformDirection shim, and Wave 0..5 suite.
 */
export async function runUnifiedSelfCheck(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const standardsDir = options.standardsDir || path.join(repoRoot, 'data/asset_standards');
  const registry = loadAssetStandardRegistry({ dir: standardsDir });
  const cases = [];
  const check = (name, cond, detail = '') => {
    cases.push({ name, ok: Boolean(cond), detail });
  };

  // 1. Freeze Gate rejects unregistered new category & fallback buckets
  const unreg = evaluateProductionFreezeGate(
    { id: 'sky_glider_01', category: 'unregistered_sky_glider' },
    { repoRoot, standardsDir, registry }
  );
  check(
    'freeze_reject_unregistered_category',
    !unreg.ok && unreg.diagnostics.some((d) => d.rule === FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY),
    JSON.stringify(unreg.diagnostics.map((d) => d.rule))
  );

  const fallbackCat = evaluateProductionFreezeGate(
    { id: 'misc_item_01', category: 'misc' },
    { repoRoot, standardsDir, registry }
  );
  check(
    'freeze_reject_fallback_bucket',
    !fallbackCat.ok && fallbackCat.diagnostics.some((d) => d.rule === FREEZE_ERROR_CODES.FORBIDDEN_FALLBACK_CATEGORY),
    JSON.stringify(fallbackCat.diagnostics.map((d) => d.rule))
  );

  const badProposal = evaluateProductionFreezeGate(
    {
      id: 'new_cat_01',
      category: 'flying_carpet_unregistered',
      newCategoryProposal: {
        ruleFile: 'nonexistent_carpet.v1.json',
        counterExamples: { positive: null, negative: null },
        runtimeConsumers: ['src/does/not/exist.js'],
      },
    },
    { repoRoot, standardsDir, registry }
  );
  const badPropRules = new Set(badProposal.diagnostics.map((d) => d.rule));
  check(
    'freeze_reject_incomplete_new_category_proposal',
    !badProposal.ok &&
      badPropRules.has(FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY) &&
      badPropRules.has(FREEZE_ERROR_CODES.MISSING_CATEGORY_STANDARD) &&
      badPropRules.has(FREEZE_ERROR_CODES.MISSING_COUNTER_EXAMPLES) &&
      badPropRules.has(FREEZE_ERROR_CODES.MISSING_RUNTIME_CONSUMER),
    JSON.stringify([...badPropRules])
  );

  // 2. Counter-examples rejected by unified evaluator
  const goodBuildingSource = [
    "import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';",
    "import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';",
    "export const entryId = 'la99_unified_valid_house';",
    'const VS = 1 / 16;',
    'export function build(id = entryId, ctx = {}) {',
    '  const g = grid(32, 32, 32, VS);',
    "  const stone = paint('ashlar', 0x7a7670);",
    '  g.box(2, 0, 2, 29, 20, 29, stone);',
    "  const w = wallFrame(g, 'front', 29);",
    '  steppedPier(w, { center: 8, base: 0, spring: 18, half: 2, stone, trim: 0x99938b });',
    '  archRing(w, { center: 16, spring: 14, radius: 5, thickness: 2, depth: 3, stone, joint: 0x55524d, key: 0xa09a92 });',
    '  return finish(id, g, ctx);',
    '}',
  ].join('\n');

  const zeroMatEval = evaluateUnifiedAsset(
    {
      id: 'la99_bad_zero_mat',
      category: 'building',
      filePath: 'la99_bad_zero_mat.js',
      sourceCode: `${goodBuildingSource}\nconst broken = { matId: 0 };\n`,
      grid: { cells: new Uint32Array([0x00807870]), materialKeys: ['stone'] },
    },
    { repoRoot, standardsDir, registry }
  );
  check(
    'unified_reject_zero_indexed_mat_id',
    !zeroMatEval.ok &&
      zeroMatEval.diagnostics.some((d) => d.rule === 'STATIC.ZERO_INDEXED_MAT_ID') &&
      zeroMatEval.diagnostics.some((d) => d.rule === 'COMMON.ZERO_INDEXED_MAT_ID'),
    JSON.stringify(zeroMatEval.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule))
  );

  const threeEval = evaluateUnifiedAsset(
    {
      id: 'la99_bad_three',
      category: 'building',
      filePath: 'la99_bad_three.js',
      sourceCode: `import * as THREE from 'three';\n${goodBuildingSource}`,
    },
    { repoRoot, standardsDir, registry }
  );
  check(
    'unified_reject_forbidden_three_import',
    !threeEval.ok && threeEval.diagnostics.some((d) => d.rule === 'STATIC.FORBIDDEN_THREE_IMPORT'),
    JSON.stringify(threeEval.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule))
  );

  const coarseEval = evaluateUnifiedAsset(
    {
      id: 'p3b_bad_coarse',
      category: 'building',
      filePath: 'p3b_bad_coarse.js',
      sourceCode: goodBuildingSource.replace('1 / 16', '0.10'),
      probeMetrics: { voxelSizeMeters: 0.10, vertices: 120000, uniqueColors: 3000 },
      baselineMetrics: { voxelSizeMeters: 0.0625, vertices: 140000, uniqueColors: 4000 },
    },
    { repoRoot, standardsDir, registry }
  );
  check(
    'unified_reject_coarse_voxel_downgrade',
    !coarseEval.ok &&
      coarseEval.diagnostics.some((d) => d.rule === 'STATIC.VOXEL_TOO_COARSE') &&
      coarseEval.diagnostics.some((d) => d.rule === 'REGRESSION.VOXEL_COARSENED'),
    JSON.stringify(coarseEval.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule))
  );

  const dupEyeEval = evaluateUnifiedAsset(
    {
      id: 'cfam_bad_dup_eyes',
      category: 'creature',
      filePath: 'cfam_bad_dup_eyes.js',
      sourceCode: [
        "export const entryId = 'cfam_bad_dup_eyes';",
        "export const eyeSockets = [{ id: 'eye_L', pos: [-0.03, 0.4, 0.2] }, { id: 'eye_L', pos: [-0.03, 0.4, 0.2] }];",
      ].join('\n'),
      eyeSockets: [
        { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
        { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
      ],
    },
    { repoRoot, standardsDir, registry }
  );
  check(
    'unified_reject_duplicate_eyes',
    !dupEyeEval.ok &&
      dupEyeEval.diagnostics.some((d) => d.rule === 'STATIC.DUPLICATE_EYES') &&
      dupEyeEval.diagnostics.some((d) => d.rule === 'EYES.DUPLICATE_EYES'),
    JSON.stringify(dupEyeEval.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule))
  );

  // 3. Valid building passes S0..S6 and honestly reports S7 unverified when screenshots omitted
  const { VoxelCraftGrid } = await import('../../src/core/VoxelCraftKernel.js');
  const validGrid = new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.0625 });
  validGrid.box(1, 0, 1, 2, 2, 2, 0x807870, 'ashlar');
  const validBuildingEval = evaluateUnifiedAsset(
    {
      id: 'la99_unified_valid_house',
      category: 'building',
      filePath: 'la99_unified_valid_house.js',
      sourceCode: goodBuildingSource,
      voxelSizeMeters: 0.0625,
      bounds: { width: 8.5, height: 6.2, depth: 7.5 },
      colliders: [{ type: 'box', min: [-4.25, 0, -3.75], max: [4.25, 6.2, 3.75] }],
      lod0Vertices: 120000,
      lod1Vertices: 48000,
      uniqueColors: 3200,
      visibleBaseColors: 28,
      drawCalls: 2,
      grid: validGrid,
    },
    { repoRoot, standardsDir, registry }
  );
  const validFailed = validBuildingEval.diagnostics.filter((d) => d.status === 'failed');
  const validS7 = validBuildingEval.diagnostics.find((d) => d.gate === 'S7');
  check(
    'unified_accept_valid_building_and_honest_s7',
    validFailed.length === 0 && validS7?.status === 'unverified',
    JSON.stringify({ failed: validFailed.map((d) => ({ rule: d.rule, msg: d.message })), s7: validS7?.status })
  );

  // 4. Full Wave 0..5 suite passes
  const suite = await validateUnifiedStandardsSuite({ repoRoot, standardsDir, domain: 'all' });
  check('wave0_to_wave5_suite_all_pass', suite.ok, JSON.stringify(suite.failed));

  const failed = cases.filter((c) => !c.ok);
  return {
    mode: 'self-check',
    ok: failed.length === 0,
    passed: cases.length - failed.length,
    total: cases.length,
    failed,
    cases,
    suite,
  };
}

export async function evaluatePassManifest(manifest, options) {
  const { validateDropInManifest } = await import('./lib/asset-dropin.mjs');
  const errors = [];
  const results = [];
  const imageOwners = new Map();
  try {
    const entries = validateDropInManifest(manifest);
    for (const row of entries.values()) {
      const result = evaluateCategoryPass(row, options);
      results.push(result);
      if (!result.ok) continue;
      for (const proof of Object.values(row.review.views ?? {})) {
        const sha = proof?.sha256;
        if (!sha) continue;
        const owner = imageOwners.get(sha);
        if (owner && owner !== row.id) errors.push('Review image reused for ' + owner + ' and ' + row.id);
        imageOwners.set(sha, row.id);
      }
    }
  } catch (err) {
    errors.push(err.message);
  }
  const passed = results.filter(r => r.ok).length;
  return { ok: !errors.length && passed === results.length && passed > 0, errors, total: results.length, passed, results };
}

function formatText(report) {
  if (report.mode === 'self-check') {
    const lines = [`[check-asset-standard] self-check ok=${report.ok} (${report.passed}/${report.total})`];
    for (const c of report.cases) {
      lines.push(`  - ${c.ok ? 'PASS' : 'FAIL'} ${c.name}${c.ok ? '' : `: ${c.detail}`}`);
    }
    return lines.join('\n');
  }
  if (report.mode === 'suite') {
    const lines = [`[check-asset-standard] suite domain=${report.domain} ok=${report.ok} (${report.passed}/${report.total})`];
    for (const c of report.checks) {
      lines.push(`  - ${c.ok ? 'PASS' : 'FAIL'} ${c.name}`);
    }
    return lines.join('\n');
  }
  return JSON.stringify(report, null, 2);
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      args: process.argv.slice(2),
      options: {
        'self-check': { type: 'boolean', default: false },
        pass: { type: 'string', multiple: true },
        'pass-manifest': { type: 'string', multiple: true },
        domain: { type: 'string' },
        scope: { type: 'string' },
        base: { type: 'string' },
        file: { type: 'string', multiple: true, default: [] },
        category: { type: 'string' },
        manifest: { type: 'string' },
        'check-freeze': { type: 'string' },
        probe: { type: 'boolean', default: false },
        strict: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
    });
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  const opts = parsed.values;
  if (opts.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  let report;
  if (opts.pass || opts['pass-manifest']) {
    const paths = [...(opts.pass ?? []), ...(opts['pass-manifest'] ?? [])];
    report = { mode: opts.pass ? 'pass' : 'pass-manifest', ok: false, errors: [] };
    if (paths.length !== 1 || !paths[0] || opts['self-check'] || opts.domain || opts.scope ||
        opts.base || opts.file.length || opts.category || opts.manifest || opts['check-freeze'] || opts.probe) {
      report.errors.push('Pass mode requires exactly one input and cannot be combined with other audit modes');
    } else {
      try {
        const receipt = fs.realpathSync(paths[0]);
        const entry = JSON.parse(fs.readFileSync(receipt, 'utf8'));
        const options = { evidenceRoot: path.dirname(receipt) };
        Object.assign(report, opts.pass ? evaluateCategoryPass(entry, options) : await evaluatePassManifest(entry, options));
      } catch (error) {
        report.errors.push(error.message);
      }
    }
  } else if (opts['self-check']) {
    report = await runUnifiedSelfCheck();
  } else if (opts['check-freeze']) {
    const reg = loadAssetStandardRegistry();
    const cat = opts['check-freeze'];
    const catSpec = reg.categories?.[cat];
    const stdId = catSpec?.defaultStandardId || catSpec?.allowedStandardIds?.[0];
    const hostSlot = catSpec?.requiresExplicitHostSlot
      ? (stdId === 'garment.headwear' ? 'headwear_hat' : 'upper_outfit')
      : undefined;
    report = {
      mode: 'check-freeze',
      ...evaluateProductionFreezeGate({ id: `cli_${cat}`, category: cat, standardId: stdId, hostSlot }, { registry: reg }),
    };
  } else if (opts.manifest) {
    const data = JSON.parse(fs.readFileSync(path.resolve(opts.manifest), 'utf8'));
    report = {
      mode: 'manifest-freeze',
      manifest: opts.manifest,
      ...evaluateBatchQueueFreezeGate(data),
    };
  } else if (opts.scope === 'changed') {
    const impact = opts.file.length > 0
      ? planForChangedFiles(opts.file, { detailed: true })
      : planChangedAssets(opts.base, { detailed: true });
    const domains = impact.domains || classifyChangedAssetDomains(impact.paths, impact.packs);
    const suiteDomain = impact.mode === 'full' || domains.includes('standards')
      ? 'all'
      : domains.length === 1
        ? domains[0]
        : 'all';
    const suite = impact.mode === 'none'
      ? { mode: 'suite', domain: 'none', ok: true, passed: 0, total: 0, checks: [] }
      : await validateUnifiedStandardsSuite({ domain: suiteDomain });

    const fileReports = [];
    for (const rel of impact.paths || []) {
      if (!/\.(?:m?js)$/.test(rel)) continue;
      const abs = path.resolve(DEFAULT_REPO_ROOT, rel);
      if (!fs.existsSync(abs)) continue;
      if (!rel.startsWith('src/content/packs/')) continue;
      fileReports.push(await inspectAssetFileUnified(abs, { probe: opts.probe, strict: opts.strict }));
    }
    const filesOk = fileReports.every((r) => r.ok);
    report = {
      mode: 'scope-changed',
      ok: suite.ok && filesOk,
      impact: { mode: impact.mode, domains, packCount: impact.packs.length, pathCount: impact.paths.length },
      suite,
      fileReports,
    };
  } else if (opts.file.length > 0) {
    const fileReports = [];
    for (const f of opts.file) {
      fileReports.push(await inspectAssetFileUnified(f, {
        category: opts.category || undefined,
        probe: opts.probe,
        strict: opts.strict,
      }));
    }
    report = {
      mode: 'files',
      ok: fileReports.every((r) => r.ok),
      fileReports,
    };
  } else {
    report = await validateUnifiedStandardsSuite({ domain: opts.domain || 'all' });
  }

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatText(report)}\n`);
  }
  if (!report.ok) {
    process.exitCode = 1;
  }
}

export {
  CANONICAL_GATES,
  DIAGNOSTIC_STATUSES,
  REGISTRY_ERROR_CODES,
  WP_AC06_RULE_FILES,
  CATEGORY_CHECK_HANDLERS,
  auditGarmentBatch,
  auditGarmentShape,
  analyzeAssetFloatingVoxels,
  checkCompiledMotionProgram,
  checkGarmentBatchStandard,
  checkGarmentStandard,
  checkGodotRustActivityParity,
  checkHumanoidStandard,
  checkModularComponentStandard,
  checkSourceStaticRules,
  checkWaveAntiClone,
  classifyChangedAssetDomains,
  compareProbeMetrics,
  countStaticBakedWaterVoxels,
  createDiagnosticRecord,
  detectDuplicateEyesInSockets,
  detectDuplicateEyesInSource,
  detectForbiddenThreeImport,
  detectThreeImports,
  detectZeroIndexedMatId,
  domainCheckCommands,
  ensureHeadlessThreeRuntime,
  evaluateCategoryPass,
  evaluateCategoryAsset,
  evaluateCohortChecks,
  evaluateCreatureHandle,
  inspectGridMaterials,
  inspectGridZeroIndexedMatId,
  inspectStaticAssetFile,
  loadAssetStandardRegistry,
  loadCharacterStandards,
  patchThreeMathShim,
  probeAssetModule,
  resolveStandard,
  scanPackThreeImports,
  scanSourceForCopyAndIp,
  tryResolveStandard,
  validateCategoryRuleFiles,
  validateClearanceAgainstBodyCage,
  validateExportedWearable,
  validateHostSlotContract,
  validateOpeningsContract,
  validateProtectedZones,
  validateRegistry,
  validateGarmentContracts,
};

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  main().catch((err) => {
    process.stderr.write(`[check-asset-standard] ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}
