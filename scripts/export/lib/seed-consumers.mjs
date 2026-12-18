/**
 * @file scripts/export/lib/seed-consumers.mjs
 * Static consumer graph, blueprint M3 seat parser, and HUD/receipt wiring
 * verifier for The Seed (Blueprint §3.4 Seat 320B).
 */

import fs from 'node:fs';
import path from 'node:path';

export const BLUEPRINT_REL_PATH =
  'docs/architecture_research/12_astra_godot_seed_master_blueprint.md';

/**
 * Scope ruling: 9 multiplayer seats are explicitly deferred (TBD) and MUST NOT
 * be flagged as missing single-player M3 failures.
 */
export const DEFERRED_MULTIPLAYER_SEATS = Object.freeze([
  '314B',
  '315A',
  '315B',
  '316A',
  '316B',
  '317B',
  '318B',
  '319A',
  'R02B',
]);

export const DEFERRED_MULTIPLAYER_SET = new Set(DEFERRED_MULTIPLAYER_SEATS);

/**
 * Legacy 7 reference seats verified semantically against native fixtures
 * without launching the deprecated legacy JS runtime plan.
 */
export const LEGACY_SEMANTIC_SEATS = Object.freeze([
  {
    seat: '301A',
    legacyOracle: 'launch_policy / SessionFrame',
    nativeFixture: 'rust/seed_core/fixtures/native/301a.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '301B',
    legacyOracle: 'world_registry / WorldCompatibility',
    nativeFixture: 'rust/seed_core/fixtures/native/301b.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '302A',
    legacyOracle: 'AtomicSpec / AtomicWorld',
    nativeFixture: 'rust/seed_core/fixtures/native/302a.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '302B',
    legacyOracle: 'DormantRegion / WorldGen',
    nativeFixture: 'rust/seed_core/fixtures/native/302b.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '305A',
    legacyOracle: 'resident_protocol / ResidentAuthority',
    nativeFixture: 'rust/seed_core/fixtures/native/305a.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '307A',
    legacyOracle: 'QuestTopology / SeedQuestSchema',
    nativeFixture: 'rust/seed_core/fixtures/native/307a.json',
    verificationMode: 'semantic_static',
  },
  {
    seat: '309B',
    legacyOracle: 'LocalNpcLlmAdapter / DialoguePolicy',
    nativeFixture: 'rust/seed_core/fixtures/native/309b.json',
    verificationMode: 'semantic_static',
  },
]);

export const PREFIX_MAP = Object.freeze({
  C: 'rust/seed_core/src/',
  D: 'rust/seed_gdext/src/',
  G: 'godot/scripts/',
  S: 'godot/shaders/',
  V: 'godot/scenes/',
  E: 'scripts/export/',
  L: 'scripts/export/lib/',
  P: 'scripts/engineering/',
  X: '',
});

/**
 * Canonical single-player M3 production consumer wiring table.
 * Each entry binds a production entry point to its authoritative receipt or
 * command source so HUD-only dead wiring is statically detectable.
 */
export const CANONICAL_HUD_CONSUMERS = Object.freeze([
  {
    id: 'launch_gate_hud',
    seat: '301A',
    productionEntry: 'godot/scenes/launch_menu.tscn',
    scriptPath: 'godot/scripts/session_frame.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: ['rust/seed_core/src/launch.rs::finish'],
  },
  {
    id: 'encounter_hud_panel',
    seat: '310B',
    productionEntry: 'godot/scenes/encounter_hud.tscn',
    scriptPath: 'godot/scripts/encounter_hud.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: ['rust/seed_core/src/encounter.rs::queue_action', 'godot/scripts/combat_feedback.gd'],
  },
  {
    id: 'workshop_room_hud',
    seat: '312A',
    productionEntry: 'godot/scenes/workshop_room.tscn',
    scriptPath: 'godot/scripts/fixture_controller.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: ['rust/seed_core/src/room_layout.rs', 'rust/seed_core/src/leases.rs'],
  },
  {
    id: 'journal_life_panels',
    seat: '313B',
    productionEntry: 'godot/scenes/journal.tscn',
    scriptPath: 'godot/scripts/journal.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: ['rust/seed_core/src/quest_graph.rs', 'godot/scripts/life_panels.gd'],
  },
  {
    id: 'outfit_lab_probe',
    seat: '314A',
    productionEntry: 'godot/scenes/outfit_lab.tscn',
    scriptPath: 'godot/scripts/wearable_fitter.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: ['rust/seed_core/src/outfit.rs', 'godot/scripts/outfit_probe.gd'],
  },
  {
    id: 'seed_game_root_composition',
    seat: '318A',
    productionEntry: 'godot/scenes/seed_game.tscn',
    scriptPath: 'godot/scripts/session_composition.gd',
    hudBound: true,
    receiptBound: true,
    receiptSources: [
      'godot/scripts/seed_game.gd',
      'rust/seed_core/src/world_checkpoint.rs::barrier',
      'rust/seed_core/src/campaign_replay.rs',
    ],
  },
]);

/**
 * Expands a blueprint writePath token (e.g. `C:launch.rs`) into a canonical
 * repo-relative path.
 */
export function expandBlueprintPath(token) {
  if (typeof token !== 'string') return null;
  const idx = token.indexOf(':');
  if (idx <= 0) return null;
  const prefix = token.slice(0, idx);
  const rel = token.slice(idx + 1).trim();
  if (!Object.prototype.hasOwnProperty.call(PREFIX_MAP, prefix) || !rel) {
    return null;
  }
  return `${PREFIX_MAP[prefix]}${rel}`;
}

/**
 * Parses M3 seats (`301A`..`320B`) plus `R02B` from the master blueprint table.
 */
export function parseBlueprintM3Seats(repoRoot) {
  const blueprintPath = path.join(repoRoot, BLUEPRINT_REL_PATH);
  if (!fs.existsSync(blueprintPath)) {
    throw new Error(`Blueprint file not found at ${blueprintPath}`);
  }
  const content = fs.readFileSync(blueprintPath, 'utf8');
  const seats = [];
  const rowRe = /^\| (3\d\d[AB]|R02B) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/;

  for (const line of content.split(/\r?\n/)) {
    const match = rowRe.exec(line);
    if (!match) continue;
    const seat = match[1].trim();
    const rawPaths = match[2].trim().split(/\s+/).filter(Boolean);
    const writePaths = rawPaths.map(expandBlueprintPath).filter(Boolean);
    const contractSummary = match[3].trim();
    const acceptanceCell = match[4].trim();
    const accMatch = /^([CJHM](?:\+[CJHM])*)/.exec(acceptanceCell);
    const acceptanceCodes = accMatch ? accMatch[1].split('+') : [];
    const deferredMultiplayer = DEFERRED_MULTIPLAYER_SET.has(seat);

    seats.push({
      seat,
      category: deferredMultiplayer ? 'deferred_multiplayer' : 'single_player_m3',
      deferredMultiplayer,
      writePaths,
      contractSummary,
      acceptanceCodes,
    });
  }

  return seats;
}

/**
 * Validates a single consumer binding for production-entry existence and
 * HUD-to-receipt wiring integrity.
 */
export function validateConsumerBinding(binding, repoRoot = null) {
  const errors = [];
  if (!binding || typeof binding !== 'object') {
    return { ok: false, errors: [{ code: 'INVALID_BINDING', reason: 'binding must be an object' }] };
  }

  const entry = typeof binding.productionEntry === 'string' ? binding.productionEntry.trim() : '';
  if (!entry) {
    errors.push({
      code: 'MISSING_PRODUCTION_ENTRY',
      id: binding.id || binding.seat || 'unknown',
      reason: 'productionEntry is missing or empty',
    });
  } else if (repoRoot) {
    const absEntry = path.join(repoRoot, entry);
    if (!fs.existsSync(absEntry)) {
      errors.push({
        code: 'MISSING_PRODUCTION_ENTRY',
        id: binding.id || binding.seat || 'unknown',
        reason: `productionEntry does not exist on disk: ${entry}`,
      });
    }
  }

  if (binding.hudBound === true) {
    const sources = Array.isArray(binding.receiptSources)
      ? binding.receiptSources.filter((s) => typeof s === 'string' && s.trim().length > 0)
      : [];
    if (binding.receiptBound !== true || sources.length === 0) {
      errors.push({
        code: 'HUD_WITHOUT_RECEIPT',
        id: binding.id || binding.seat || 'unknown',
        reason: 'HUD binding lacks an authoritative receiptBound source',
      });
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Performs static disk and consumer wiring inspection across all M3 seats,
 * explicitly segregating the 9 deferred multiplayer seats.
 */
export function inspectSeedConsumers(repoRoot, options = {}) {
  const excludeSeats = new Set(options.excludeSeats || []);
  const seats = parseBlueprintM3Seats(repoRoot);
  const singlePlayerSeats = [];
  const deferredMultiplayer = [];
  const missingSinglePlayerFiles = [];

  for (const item of seats) {
    const presentFiles = [];
    const missingFiles = [];
    for (const rel of item.writePaths) {
      if (fs.existsSync(path.join(repoRoot, rel))) {
        presentFiles.push(rel);
      } else {
        missingFiles.push(rel);
      }
    }

    if (item.deferredMultiplayer) {
      deferredMultiplayer.push({
        seat: item.seat,
        status: 'deferred_multiplayer_tbd',
        expectedPaths: item.writePaths,
        presentCount: presentFiles.length,
      });
      continue;
    }

    if (excludeSeats.has(item.seat)) {
      continue;
    }

    const seatRecord = {
      seat: item.seat,
      status: missingFiles.length === 0 ? 'present' : 'missing_files',
      presentFiles,
      missingFiles,
      acceptanceCodes: item.acceptanceCodes,
    };
    singlePlayerSeats.push(seatRecord);
    for (const rel of missingFiles) {
      missingSinglePlayerFiles.push({ seat: item.seat, path: rel });
    }
  }

  const hudBindings = [];
  const bindingErrors = [];
  for (const binding of CANONICAL_HUD_CONSUMERS) {
    const check = validateConsumerBinding(binding, repoRoot);
    hudBindings.push({
      ...binding,
      ok: check.ok,
      errors: check.errors,
    });
    bindingErrors.push(...check.errors);
  }

  const legacySemanticAudit = LEGACY_SEMANTIC_SEATS.map((entry) => ({
    ...entry,
    fixturePresent: fs.existsSync(path.join(repoRoot, entry.nativeFixture)),
    jsRuntimePlanStarted: false,
  }));

  return {
    ok: missingSinglePlayerFiles.length === 0 && bindingErrors.length === 0,
    singlePlayerSeats,
    deferredMultiplayer,
    missingSinglePlayerFiles,
    hudBindings,
    bindingErrors,
    legacySemanticAudit,
  };
}
