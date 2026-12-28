#!/usr/bin/env node
/**
 * scripts/engineering/check-world-integration-coherence.mjs
 * Read-only End-to-End Cross-Subsystem World Coherence Gate.
 *
 * Verifies that biomes, monster camps/lairs, weapon armory sockets, motion
 * variants & VFX/audio cues, Rust/Godot AI bridges, dual-face character SSOT,
 * new linked content packs, and subsystem architecture docs are wired together
 * end-to-end with zero drift or hygiene violations.
 *
 * Flags:
 *   --json     Print machine-readable JSON report.
 *   --strict   Exit with code 1 if any blocking check fails.
 *   --help     Show CLI usage.
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  REPO_ROOT,
  checkNoMonsterAiInWorldLife,
  findHygieneIssues,
  sha256Hex,
  stripLineComments,
} from './check-repo-ssot-governance.mjs';

export const EXPECTED_ATLAS_BELT_COUNT = 13;
export const EXPECTED_SUB_BIOME_COUNT = 12;
export const EXPECTED_MONSTER_CAMP_TEMPLATE_COUNT = 11;
export const EXPECTED_LAIR_TIERS = Object.freeze([
  'T1_outpost',
  'T2_camp',
  'T3_stronghold',
]);
export const EXPECTED_MONSTER_WEAPON_VARIANT_COUNT = 7;
export const EXPECTED_WEAPON_INTENT_CUE_COUNT = 11;
export const EXPECTED_ELEMENTAL_FAMILY_COUNT = 4;
export const EXPECTED_AUDIO_CUE_ID_COUNT = 26;
export const EXPECTED_RACE_COUNT = 17;
export const EXPECTED_EXPANSION_CATALOG_MIN_ASSETS = 300;
export const EXPECTED_TOOL_MOTION_CLIP_COUNT = 13;
export const EXPECTED_TOOL_MOTION_BINDING_COUNT = 18;
export const STUDIO_PARTS_MAX_BYTES = 8 * 1024 * 1024;

export const NPC_SOCIAL_GROUP_SOLVERS = Object.freeze([
  'evaluate_social_clusters',
  'assign_tavern_hearth_seats',
  'compute_shelter_migration',
  'compute_raid_civilian_response',
  'compute_caravan_convoy_slots',
]);

export const ECOSYSTEM_MIGRATION_SOLVERS = Object.freeze([
  'resolve_diurnal_lair_shift',
  'resolve_predator_prey_encounter',
  'step_biome_ecosystem_migration',
]);

export const FACTION_ECONOMY_SOLVERS = Object.freeze([
  'evaluate_polity_diplomacy',
  'solve_trade_route_prices',
  'generate_bounty_board_contracts',
]);

export const WORLD_QUESTS_AND_DELVES_SOLVERS = Object.freeze([
  'generate_dungeon_delve_plan',
  'compose_regional_quest_chain',
  'evaluate_exploration_discovery',
]);

export const SEASONAL_WEATHER_HAZARDS_SOLVERS = Object.freeze([
  'forecast_regional_weather_front',
  'evaluate_environmental_hazard_and_shelter',
  'compute_seasonal_harvest_yields',
]);

export const CRAFTING_AND_ENCHANTING_SOLVERS = Object.freeze([
  'resolve_crafting_recipe',
  'brew_alchemy_tonic',
  'temper_and_enchant_equipment',
]);

export const WAVE_3B_MODULAR_RACE_MODULES = Object.freeze([
  'half_orc_parts.js',
  'underdark_drow_parts.js',
  'elven_ears_parts.js',
  'gnome_clockwork_parts.js',
  'dwarven_braid_parts.js',
]);

export const PACK_LINK_EXPORT_TOKENS = Object.freeze([
  'REGIONAL_BIOME_LINKS',
  'LAIR_TIER_INDEX',
  'ARMORY_SOCKET_SPECS',
  'FACTION_ROSTER_LINKS',
  'CRITTER_BIOME_LINKS',
  'LANDMARK_BIOME_LINKS',
  'CAMP_INTENT_PROP_LINKS',
  'CIVIC_AI_ANCHOR_LINKS',
  'CORRIDOR_WAYMARKER_LINKS',
  'REWARD_INTERACTION_LINKS',
]);

const PACK_LINK_EXPORT_RE = new RegExp(
  `export\\s+const\\s+(?:${PACK_LINK_EXPORT_TOKENS.join('|')}|[A-Z][A-Z0-9_]*_LINKS)\\b`
);
const THREE_IMPORT_RE =
  /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s+['"]three(?:\/[^'"]*)?['"]|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const MATTE_VOXEL_LITERAL_RE = /['"`]matte_voxel['"`]/;
const RUST_UNSAFE_OR_PANIC_RE = /\.unwrap\s*\(|\.expect\s*\(|\bunsafe\b|\bpanic!\s*\(/;
const STATIC_SEED_NODE_TYPE_RE =
  /(?::\s*Seed[A-Za-z0-9_]*Node\b|->\s*Seed[A-Za-z0-9_]*Node\b|\bas\s+Seed[A-Za-z0-9_]*Node\b)/;
const REPO_PATH_PREFIX_RE = /^(?:godot|rust|src|data|public|scripts|docs|tests)\//;

function readJson(absPath) {
  return JSON.parse(fs.readFileSync(absPath, 'utf8'));
}

function listFilesRecursive(absDir, exts, out = []) {
  if (!fs.existsSync(absDir)) return out;
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const full = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      listFilesRecursive(full, exts, out);
    } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function stripJsCommentsFull(source) {
  // Handle multiple /* ... */ blocks per line and full-line // comments safely.
  const withoutBlocks = String(source || '').replace(/\/\*[\s\S]*?\*\//g, '');
  return stripLineComments(withoutBlocks, 'js');
}

function stripRustComments(source) {
  const withoutBlocks = String(source || '').replace(/\/\*[\s\S]*?\*\//g, '');
  return stripLineComments(withoutBlocks, 'rs');
}

function extractGdConstBlock(source, constName, openChar = '{', closeChar = '}') {
  const escaped = constName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const openEsc = openChar === '[' ? '\\[' : '\\{';
  const re = new RegExp(`const\\s+${escaped}\\b[^=\\n]*=\\s*${openEsc}`);
  const match = re.exec(source);
  if (!match) return null;
  const startBrace = match.index + match[0].length - 1;
  if (source[startBrace] !== openChar) return null;
  let depth = 0;
  let inString = false;
  let quote = '';
  let inComment = false;
  for (let i = startBrace; i < source.length; i++) {
    const ch = source[i];
    const prev = i > 0 ? source[i - 1] : '';
    if (inComment) {
      if (ch === '\n') inComment = false;
      continue;
    }
    if (inString) {
      if (ch === quote && prev !== '\\') inString = false;
      continue;
    }
    if (ch === '#') {
      inComment = true;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return source.slice(startBrace + 1, i);
      }
    }
  }
  return null;
}

function parseGdTopLevelDictEntries(body) {
  if (body == null) return [];
  const entries = [];
  let depth = 0;
  for (const line of body.split(/\r?\n/)) {
    const clean = stripLineComments(line, 'gd');
    if (depth === 0) {
      const m = /^\s*"([^"]+)"\s*:\s*(.*)$/.exec(clean);
      if (m) {
        entries.push({ key: m[1], rest: m[2].trim() });
      }
    }
    let inString = false;
    let quote = '';
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const prev = i > 0 ? clean[i - 1] : '';
      if (inString) {
        if (ch === quote && prev !== '\\') inString = false;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inString = true;
        quote = ch;
        continue;
      }
      if (ch === '{' || ch === '[') depth++;
      else if (ch === '}' || ch === ']') depth = Math.max(0, depth - 1);
    }
  }
  return entries;
}

function parseGdStringArray(body) {
  if (body == null) return [];
  const clean = stripLineComments(body, 'gd');
  return [...clean.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function loadWorldAssetPoolIds(rootDir) {
  const poolPath = path.join(rootDir, 'godot/data/world_asset_pool_v1.json');
  if (!fs.existsSync(poolPath)) return null;
  const pool = readJson(poolPath);
  const rows = Array.isArray(pool.entries) ? pool.entries : Object.values(pool.entries || {});
  const ids = new Set();
  for (const row of rows) {
    const id = row?.assetId || row?.id;
    if (typeof id === 'string' && id.length > 0) ids.add(id);
  }
  return ids;
}

function isFiniteVec3(vec) {
  return Array.isArray(vec) && vec.length === 3 && vec.every((n) => typeof n === 'number' && Number.isFinite(n));
}

function parseRustStringArray(source, constName) {
  const re = new RegExp(`(?:pub\\s+)?const\\s+${constName}\\b[^=]*=\\s*\\[([\\s\\S]*?)\\];`);
  const match = re.exec(source);
  if (!match) return null;
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function extractJsObjectBlock(source, constName) {
  const escaped = constName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:export\\s+)?const\\s+${escaped}\\s*=\\s*(?:Object\\.freeze\\s*\\(\\s*)?\\{`);
  const match = re.exec(source);
  if (!match) return null;
  const startBrace = match.index + match[0].length - 1;
  let depth = 0;
  let inString = false;
  let quote = '';
  for (let i = startBrace; i < source.length; i++) {
    const ch = source[i];
    const prev = i > 0 ? source[i - 1] : '';
    if (inString) {
      if (ch === quote && prev !== '\\') inString = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inString = true;
      quote = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return source.slice(startBrace + 1, i);
    }
  }
  return null;
}

function parseJsTopLevelObjectEntries(body) {
  if (body == null) return [];
  const entries = [];
  let depth = 0;
  let inString = false;
  let quote = '';
  const lines = body.split(/\r?\n/);
  for (const line of lines) {
    if (depth === 0 && !inString) {
      const m = /^\s*(?:['"]([^'"]+)['"]|([A-Za-z_][A-Za-z0-9_]*))\s*:\s*(.*)$/.exec(line);
      if (m) {
        entries.push({ key: m[1] || m[2], rest: m[3].trim() });
      }
    }
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const prev = i > 0 ? line[i - 1] : '';
      if (inString) {
        if (ch === quote && prev !== '\\') inString = false;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        inString = true;
        quote = ch;
        continue;
      }
      if (ch === '{' || ch === '[' || ch === '(') depth++;
      else if (ch === '}' || ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
    }
  }
  return entries;
}

function parseStringValueMap(entries) {
  const map = new Map();
  for (const entry of entries) {
    const valMatch = /^['"]([^'"]+)['"]/.exec(entry.rest);
    map.set(entry.key, valMatch ? valMatch[1] : '');
  }
  return map;
}

function setsMatchExact(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  return sa.size === sb.size && a.length === b.length && [...sa].every((x) => sb.has(x));
}

function failMissingFiles(id, category, missing) {
  return {
    id,
    category,
    status: 'fail',
    blocking: true,
    details: { missingFiles: missing },
    message: `Missing required file(s): ${missing.join(', ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 1: subbiome_atlas_coverage
// ---------------------------------------------------------------------------
export function checkSubbiomeAtlasCoverage(rootDir = REPO_ROOT) {
  const required = [
    'godot/data/world_atlas_v1.json',
    'godot/data/full_catalog_biome_rules.json',
    'godot/data/world_asset_pool_v1.json',
    'godot/scripts/seed_lighting_frame.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('subbiome_atlas_coverage', 'world_atlas', missingFiles);
  }

  const atlas = readJson(path.join(rootDir, 'godot/data/world_atlas_v1.json'));
  const biomeRules = readJson(path.join(rootDir, 'godot/data/full_catalog_biome_rules.json'));
  const poolIds = loadWorldAssetPoolIds(rootDir);
  const lightingSrc = fs.readFileSync(path.join(rootDir, 'godot/scripts/seed_lighting_frame.gd'), 'utf8');
  const moodBlock = extractGdConstBlock(lightingSrc, 'SUB_BIOME_LIGHTING_MOODS');
  const moodKeys = new Set(parseGdTopLevelDictEntries(moodBlock).map((e) => e.key));

  const belts = Array.isArray(atlas.belts) ? atlas.belts : [];
  const subBiomes = biomeRules.sub_biomes && typeof biomeRules.sub_biomes === 'object'
    ? biomeRules.sub_biomes
    : {};
  const subBiomeIds = Object.keys(subBiomes);

  const beltToSubBiomes = new Map();
  for (const belt of belts) {
    beltToSubBiomes.set(belt.id, []);
  }
  for (const [sbId, sb] of Object.entries(subBiomes)) {
    const beltIds = Array.isArray(sb?.belt_ids) ? sb.belt_ids : [];
    for (const bid of beltIds) {
      if (beltToSubBiomes.has(bid)) {
        beltToSubBiomes.get(bid).push(sbId);
      }
    }
  }

  const unmappedBelts = belts
    .map((b) => b.id)
    .filter((bid) => (beltToSubBiomes.get(bid) || []).length === 0);
  const missingLightingMoods = subBiomeIds.filter((sbId) => !moodKeys.has(sbId));

  const missingAssets = [];
  let totalAssetRefs = 0;
  for (const [sbId, sb] of Object.entries(subBiomes)) {
    const assetIds = [
      ...Object.keys(sb?.tree_species_weights || {}),
      ...(Array.isArray(sb?.regional_buildings) ? sb.regional_buildings : []),
      ...(Array.isArray(sb?.lair_archetypes) ? sb.lair_archetypes : []),
      ...(Array.isArray(sb?.fauna_and_monsters) ? sb.fauna_and_monsters : []),
    ];
    totalAssetRefs += assetIds.length;
    for (const aid of assetIds) {
      if (!poolIds.has(aid)) {
        missingAssets.push({ subBiomeId: sbId, assetId: aid });
      }
    }
  }

  const gaps = [];
  if (belts.length !== EXPECTED_ATLAS_BELT_COUNT) {
    gaps.push(`atlas belts ${belts.length} != ${EXPECTED_ATLAS_BELT_COUNT}`);
  }
  if (subBiomeIds.length !== EXPECTED_SUB_BIOME_COUNT) {
    gaps.push(`sub_biomes ${subBiomeIds.length} != ${EXPECTED_SUB_BIOME_COUNT}`);
  }
  if (unmappedBelts.length > 0) {
    gaps.push(`unmapped belts: ${unmappedBelts.join(', ')}`);
  }
  if (missingLightingMoods.length > 0) {
    gaps.push(`missing SUB_BIOME_LIGHTING_MOODS: ${missingLightingMoods.join(', ')}`);
  }
  if (missingAssets.length > 0) {
    gaps.push(`${missingAssets.length} missing asset ID(s) in world_asset_pool_v1.json`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'subbiome_atlas_coverage',
    category: 'world_atlas',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      atlasBeltCount: belts.length,
      subBiomeCount: subBiomeIds.length,
      lightingMoodCount: moodKeys.size,
      assetPoolSize: poolIds.size,
      totalAssetRefsChecked: totalAssetRefs,
      unmappedBelts,
      missingLightingMoods,
      missingAssets: missingAssets.slice(0, 20),
    },
    message: ok
      ? `All ${belts.length} atlas belts map to ${subBiomeIds.length} sub-biomes with ${moodKeys.size} lighting moods and ${totalAssetRefs}/${totalAssetRefs} valid asset pool refs.`
      : `Sub-biome atlas coverage gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 2: lair_camp_template_coherence
// ---------------------------------------------------------------------------
export function checkLairCampTemplateCoherence(rootDir = REPO_ROOT) {
  const required = [
    'godot/scripts/seed_wilderness_composition.gd',
    'godot/data/world_asset_pool_v1.json',
    'rust/seed_core/src/ecology_bands.rs',
    'godot/scripts/world_services/world_streaming_service.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('lair_camp_template_coherence', 'camps_and_lairs', missingFiles);
  }

  const poolIds = loadWorldAssetPoolIds(rootDir);
  const wcSrc = fs.readFileSync(path.join(rootDir, 'godot/scripts/seed_wilderness_composition.gd'), 'utf8');
  const rustEcoSrc = fs.readFileSync(path.join(rootDir, 'rust/seed_core/src/ecology_bands.rs'), 'utf8');
  const streamSrc = stripLineComments(
    fs.readFileSync(path.join(rootDir, 'godot/scripts/world_services/world_streaming_service.gd'), 'utf8'),
    'gd'
  );

  const campTemplatesBlock = extractGdConstBlock(wcSrc, 'MONSTER_CAMP_TEMPLATES');
  const campTemplateNames = parseGdTopLevelDictEntries(campTemplatesBlock).map((e) => e.key);
  const lairTiersBlock = extractGdConstBlock(wcSrc, 'LAIR_TIER_SPECS');
  const lairTierNames = parseGdTopLevelDictEntries(lairTiersBlock).map((e) => e.key);

  const campEntryIds = new Set();
  for (const m of (campTemplatesBlock || '').matchAll(/"entry"\s*:\s*"([^"]+)"/g)) {
    campEntryIds.add(m[1]);
  }
  const tierEntryIds = new Set();
  for (const m of (lairTiersBlock || '').matchAll(/"entry"\s*:\s*"([^"]+)"/g)) {
    tierEntryIds.add(m[1]);
  }

  const missingCampAssets = [...campEntryIds].filter((id) => !poolIds.has(id));
  const missingTierAssets = [...tierEntryIds].filter((id) => !poolIds.has(id));
  const missingTiers = EXPECTED_LAIR_TIERS.filter((t) => !lairTierNames.includes(t));

  const gdDigests = parseGdStringArray(extractGdConstBlock(wcSrc, 'ECO_PARITY_DIGESTS', '[', ']'));
  const rsDigests = parseRustStringArray(rustEcoSrc, 'SYNTHETIC_PARITY_DIGESTS') || [];
  const digestsMatch =
    gdDigests.length > 0 &&
    gdDigests.length === rsDigests.length &&
    gdDigests.every((d, i) => d === rsDigests[i] && /^[0-9a-f]{64}$/.test(d));

  const requiredStreamSymbols = [
    'func _hydrate_monster_camp_physical',
    'func _unload_monster_camps_for_chunk',
    'func _unload_all_monster_camps',
    'register_monster_camp',
    'unregister_monster_camp',
  ];
  const missingStreamHooks = requiredStreamSymbols.filter((sym) => !streamSrc.includes(sym));

  const gaps = [];
  if (campTemplateNames.length !== EXPECTED_MONSTER_CAMP_TEMPLATE_COUNT) {
    gaps.push(`MONSTER_CAMP_TEMPLATES count ${campTemplateNames.length} != ${EXPECTED_MONSTER_CAMP_TEMPLATE_COUNT}`);
  }
  if (missingTiers.length > 0) {
    gaps.push(`missing LAIR_TIER_SPECS: ${missingTiers.join(', ')}`);
  }
  if (missingCampAssets.length > 0) {
    gaps.push(`${missingCampAssets.length} missing camp template asset(s)`);
  }
  if (missingTierAssets.length > 0) {
    gaps.push(`${missingTierAssets.length} missing lair tier asset(s)`);
  }
  if (!digestsMatch) {
    gaps.push(`ECO_PARITY_DIGESTS (${gdDigests.length}) != SYNTHETIC_PARITY_DIGESTS (${rsDigests.length})`);
  }
  if (missingStreamHooks.length > 0) {
    gaps.push(`missing streaming camp hooks: ${missingStreamHooks.join(', ')}`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'lair_camp_template_coherence',
    category: 'camps_and_lairs',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      campTemplateCount: campTemplateNames.length,
      lairTierNames,
      uniqueCampAssetIds: campEntryIds.size,
      uniqueTierAssetIds: tierEntryIds.size,
      missingCampAssets,
      missingTierAssets,
      missingTiers,
      ecoParityDigestCount: gdDigests.length,
      ecoParityDigestsMatch: digestsMatch,
      missingStreamHooks,
    },
    message: ok
      ? `${campTemplateNames.length} camp templates (${campEntryIds.size} assets) + ${lairTierNames.length} lair tiers (${tierEntryIds.size} assets) verified; ${gdDigests.length} M2-09 parity digests match Rust; hydration/teardown wired.`
      : `Lair/camp template coherence gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 3: monster_and_npc_armory_coherence
// ---------------------------------------------------------------------------
export function checkMonsterAndNpcArmoryCoherence(rootDir = REPO_ROOT) {
  const required = [
    'godot/data/armory_v1.json',
    'godot/scripts/seed_npc_ecology_runtime.gd',
    'godot/scripts/seed_wilderness_composition.gd',
    'godot/scripts/npc_appearance_presenter.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('monster_and_npc_armory_coherence', 'armory', missingFiles);
  }

  const armory = readJson(path.join(rootDir, 'godot/data/armory_v1.json'));
  const entries = armory.entries && typeof armory.entries === 'object' ? armory.entries : {};

  const sources = [
    { rel: 'godot/scripts/seed_npc_ecology_runtime.gd', constName: 'MONSTER_ROLE_WEAPON_PROFILES' },
    { rel: 'godot/scripts/seed_npc_ecology_runtime.gd', constName: 'CAMP_ROLE_SPECIAL_WEAPONS' },
    { rel: 'godot/scripts/seed_wilderness_composition.gd', constName: 'CAMP_ROLE_WEAPON_DEFAULTS' },
    { rel: 'godot/scripts/npc_appearance_presenter.gd', constName: 'PROFESSION_ARMORY_WEAPONS' },
  ];

  const fileCache = new Map();
  const tableStats = {};
  const missingWeapons = [];
  const invalidSockets = [];
  const allWeaponIds = new Set();

  for (const spec of sources) {
    if (!fileCache.has(spec.rel)) {
      fileCache.set(spec.rel, fs.readFileSync(path.join(rootDir, spec.rel), 'utf8'));
    }
    const block = extractGdConstBlock(fileCache.get(spec.rel), spec.constName);
    if (block == null) {
      missingWeapons.push({ source: `${spec.rel}:${spec.constName}`, weaponId: '<MISSING_CONST_BLOCK>' });
      tableStats[spec.constName] = { uniqueWeapons: 0, missing: 1, invalidSockets: 0 };
      continue;
    }
    const cleanBlock = stripLineComments(block, 'gd');
    const localIds = new Set();
    const re = /"(?:weapon_id|offhand_weapon_id|main_hand|off_hand|spear)"\s*:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(cleanBlock)) !== null) {
      if (m[1]) {
        localIds.add(m[1]);
        allWeaponIds.add(m[1]);
      }
    }
    let localMissing = 0;
    let localInvalid = 0;
    for (const wid of localIds) {
      const entry = entries[wid];
      if (!entry) {
        localMissing++;
        missingWeapons.push({ source: `${spec.rel}:${spec.constName}`, weaponId: wid });
        continue;
      }
      const gripOk = isFiniteVec3(entry.grip_m);
      const minOk = isFiniteVec3(entry.bounds_min_m);
      const maxOk = isFiniteVec3(entry.bounds_max_m);
      const orderedOk =
        minOk &&
        maxOk &&
        entry.bounds_min_m[0] <= entry.bounds_max_m[0] &&
        entry.bounds_min_m[1] <= entry.bounds_max_m[1] &&
        entry.bounds_min_m[2] <= entry.bounds_max_m[2];
      if (!gripOk || !minOk || !maxOk || !orderedOk) {
        localInvalid++;
        invalidSockets.push({
          source: `${spec.rel}:${spec.constName}`,
          weaponId: wid,
          gripOk,
          minOk,
          maxOk,
          orderedOk,
        });
      }
    }
    tableStats[spec.constName] = {
      uniqueWeapons: localIds.size,
      missing: localMissing,
      invalidSockets: localInvalid,
    };
  }

  const ok = allWeaponIds.size > 0 && missingWeapons.length === 0 && invalidSockets.length === 0;
  const gaps = [];
  if (allWeaponIds.size === 0) gaps.push('0 weapon IDs extracted');
  if (missingWeapons.length > 0) gaps.push(`${missingWeapons.length} missing armory weapon(s)`);
  if (invalidSockets.length > 0) gaps.push(`${invalidSockets.length} invalid grip/bounds socket(s)`);

  return {
    id: 'monster_and_npc_armory_coherence',
    category: 'armory',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      armoryEntryCount: Object.keys(entries).length,
      totalUniqueReferencedWeapons: allWeaponIds.size,
      tableStats,
      missingWeapons: missingWeapons.slice(0, 20),
      invalidSockets: invalidSockets.slice(0, 20),
    },
    message: ok
      ? `All ${allWeaponIds.size} unique monster/NPC weapon IDs across 4 tables exist in armory_v1.json (${Object.keys(entries).length} entries) with finite grip_m and ordered bounds.`
      : `Armory coherence gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 4: motion_variant_vfx_coherence
// ---------------------------------------------------------------------------
export function checkMotionVariantVfxCoherence(rootDir = REPO_ROOT) {
  const required = [
    'data/motion_library/v2/combat_sets.json',
    'godot/data/motion_library/v2/combat_sets.json',
    'godot/scripts/creature_animator.gd',
    'godot/scripts/combat_feedback.gd',
    'godot/scripts/seed_audio_director.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('motion_variant_vfx_coherence', 'motion_and_vfx', missingFiles);
  }

  const srcBytes = fs.readFileSync(path.join(rootDir, 'data/motion_library/v2/combat_sets.json'));
  const dstBytes = fs.readFileSync(path.join(rootDir, 'godot/data/motion_library/v2/combat_sets.json'));
  const combatSetsEqual = srcBytes.equals(dstBytes);
  const combatSetsJson = JSON.parse(srcBytes.toString('utf8'));
  const variantIds = (Array.isArray(combatSetsJson.monsterWeaponVariants)
    ? combatSetsJson.monsterWeaponVariants
    : []
  ).map((v) => v.variantId || v.id);

  const caSrc = fs.readFileSync(path.join(rootDir, 'godot/scripts/creature_animator.gd'), 'utf8');
  const cfSrc = fs.readFileSync(path.join(rootDir, 'godot/scripts/combat_feedback.gd'), 'utf8');
  const adSrc = fs.readFileSync(path.join(rootDir, 'godot/scripts/seed_audio_director.gd'), 'utf8');

  const animatorVariantIds = parseGdStringArray(
    extractGdConstBlock(caSrc, 'MONSTER_WEAPON_VARIANT_IDS', '[', ']')
  );
  const styleMapEntries = parseGdTopLevelDictEntries(
    extractGdConstBlock(cfSrc, 'MONSTER_WEAPON_VARIANT_STYLE_MAP')
  );
  const styleMapKeys = styleMapEntries.map((e) => e.key);
  const weaponStyleKeys = new Set(
    parseGdTopLevelDictEntries(extractGdConstBlock(cfSrc, 'WEAPON_STYLE_PROFILES')).map((e) => e.key)
  );
  const invalidStyleTargets = [];
  for (const entry of styleMapEntries) {
    const valMatch = /^"([^"]+)"/.exec(entry.rest);
    const targetStyle = valMatch ? valMatch[1] : '';
    if (!targetStyle || !weaponStyleKeys.has(targetStyle)) {
      invalidStyleTargets.push({ variantId: entry.key, targetStyle });
    }
  }

  const sameSet = (a, b) => {
    const sa = new Set(a);
    const sb = new Set(b);
    return sa.size === sb.size && a.length === b.length && [...sa].every((x) => sb.has(x));
  };
  const animatorMatches = sameSet(variantIds, animatorVariantIds);
  const styleMapMatches = sameSet(variantIds, styleMapKeys);

  const weaponIntentCueCount = parseGdTopLevelDictEntries(
    extractGdConstBlock(cfSrc, 'WEAPON_INTENT_CUES')
  ).length;
  const elementalFamilyCount = parseGdTopLevelDictEntries(
    extractGdConstBlock(cfSrc, 'ELEMENTAL_FAMILY_PROFILES')
  ).length;
  const audioCueIdCount = parseGdStringArray(
    extractGdConstBlock(adSrc, 'CUE_IDS', '[', ']')
  ).length;

  const gaps = [];
  if (!combatSetsEqual) gaps.push('combat_sets.json mirror byte mismatch');
  if (variantIds.length !== EXPECTED_MONSTER_WEAPON_VARIANT_COUNT) {
    gaps.push(`monsterWeaponVariants count ${variantIds.length} != ${EXPECTED_MONSTER_WEAPON_VARIANT_COUNT}`);
  }
  if (!animatorMatches) gaps.push('MONSTER_WEAPON_VARIANT_IDS mismatch with combat_sets.json');
  if (!styleMapMatches) gaps.push('MONSTER_WEAPON_VARIANT_STYLE_MAP mismatch with combat_sets.json');
  if (invalidStyleTargets.length > 0) {
    gaps.push(`invalid style target(s): ${invalidStyleTargets.map((x) => x.variantId).join(', ')}`);
  }
  if (weaponIntentCueCount !== EXPECTED_WEAPON_INTENT_CUE_COUNT) {
    gaps.push(`WEAPON_INTENT_CUES ${weaponIntentCueCount} != ${EXPECTED_WEAPON_INTENT_CUE_COUNT}`);
  }
  if (elementalFamilyCount !== EXPECTED_ELEMENTAL_FAMILY_COUNT) {
    gaps.push(`ELEMENTAL_FAMILY_PROFILES ${elementalFamilyCount} != ${EXPECTED_ELEMENTAL_FAMILY_COUNT}`);
  }
  if (audioCueIdCount !== EXPECTED_AUDIO_CUE_ID_COUNT) {
    gaps.push(`CUE_IDS ${audioCueIdCount} != ${EXPECTED_AUDIO_CUE_ID_COUNT}`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'motion_variant_vfx_coherence',
    category: 'motion_and_vfx',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      combatSetsMirrorEqual: combatSetsEqual,
      combatSetsSha256: sha256Hex(srcBytes),
      monsterWeaponVariants: variantIds,
      animatorVariantCount: animatorVariantIds.length,
      styleMapVariantCount: styleMapKeys.length,
      weaponStyleProfileCount: weaponStyleKeys.size,
      invalidStyleTargets,
      weaponIntentCueCount,
      elementalFamilyCount,
      audioCueIdCount,
    },
    message: ok
      ? `combat_sets.json mirror byte-identical; ${variantIds.length}/7 monsterWeaponVariants mapped 1:1 in animator and VFX styles; WEAPON_INTENT_CUES=${weaponIntentCueCount}, ELEMENTAL_FAMILY_PROFILES=${elementalFamilyCount}, CUE_IDS=${audioCueIdCount}.`
      : `Motion/VFX coherence gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 5: rust_godot_ai_bridge_coherence
// ---------------------------------------------------------------------------
export function checkRustGodotAiBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/ecology_ai.rs',
    'rust/seed_core/src/npc_social_group.rs',
    'godot/scripts/world_services/world_society_service.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('rust_godot_ai_bridge_coherence', 'ai_bridge', missingFiles);
  }

  const ecoAiRaw = fs.readFileSync(path.join(rootDir, 'rust/seed_core/src/ecology_ai.rs'), 'utf8');
  const socialRaw = fs.readFileSync(path.join(rootDir, 'rust/seed_core/src/npc_social_group.rs'), 'utf8');
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );

  const hasCollectiveCampFn = /\bpub\s+fn\s+decide_collective_camp_behavior\s*\(/.test(
    stripRustComments(ecoAiRaw)
  );
  const socialProdCode = stripRustComments(socialRaw.split(/^\s*#\[cfg\(test\)\]/m)[0]);
  const missingSolvers = NPC_SOCIAL_GROUP_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(socialProdCode)
  );

  const rustPanicHits = [];
  for (const [rel, raw] of [
    ['rust/seed_core/src/ecology_ai.rs', ecoAiRaw],
    ['rust/seed_core/src/npc_social_group.rs', socialRaw],
  ]) {
    const testIdx = raw.search(/^\s*#\[cfg\(test\)\]/m);
    const prod = testIdx >= 0 ? raw.slice(0, testIdx) : raw;
    const cleaned = stripRustComments(prod);
    const lines = cleaned.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
        rustPanicHits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }

  const worldLifeCheck = checkNoMonsterAiInWorldLife(rootDir);
  const worldLifeClean = worldLifeCheck.status === 'pass';

  const societyCleanedLines = stripLineComments(societyRaw, 'gd').split(/\r?\n/);
  const staticNodeAnnotations = [];
  societyCleanedLines.forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const gaps = [];
  if (!hasCollectiveCampFn) gaps.push('missing decide_collective_camp_behavior in ecology_ai.rs');
  if (missingSolvers.length > 0) gaps.push(`missing npc_social_group solvers: ${missingSolvers.join(', ')}`);
  if (rustPanicHits.length > 0) gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe hit(s) in Rust AI prod code`);
  if (!worldLifeClean) gaps.push(worldLifeCheck.message);
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'rust_godot_ai_bridge_coherence',
    category: 'ai_bridge',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      hasCollectiveCampFn,
      npcSocialGroupSolversExpected: NPC_SOCIAL_GROUP_SOLVERS.length,
      missingSolvers,
      rustPanicHits: rustPanicHits.slice(0, 20),
      worldLifeCheckStatus: worldLifeCheck.status,
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
    },
    message: ok
      ? `ecology_ai::decide_collective_camp_behavior + ${NPC_SOCIAL_GROUP_SOLVERS.length}/5 npc_social_group solvers present with 0 unwrap/expect/unsafe; 0 monster AI in world_life.rs; 0 static Seed*Node annotations in world_society_service.gd.`
      : `Rust/Godot AI bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 6: character_dual_face_ssot_coherence
// ---------------------------------------------------------------------------
export function checkCharacterDualFaceSsotCoherence(rootDir = REPO_ROOT) {
  const required = [
    'data/characters/face_profiles.json',
    'godot/data/characters/face_profiles.json',
    'data/characters/race_appearance_profiles.json',
    'godot/data/studio_parts_v1.json',
    'src/avatar/RaceAppearanceAdapter.js',
    'src/avatar/CharacterAssembler.js',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('character_dual_face_ssot_coherence', 'characters', missingFiles);
  }

  const fpSrcBytes = fs.readFileSync(path.join(rootDir, 'data/characters/face_profiles.json'));
  const fpDstBytes = fs.readFileSync(path.join(rootDir, 'godot/data/characters/face_profiles.json'));
  const faceProfilesEqual = fpSrcBytes.equals(fpDstBytes);
  const faceProfiles = JSON.parse(fpSrcBytes.toString('utf8'));
  const raceProfiles = readJson(path.join(rootDir, 'data/characters/race_appearance_profiles.json'));

  const races = raceProfiles.races && typeof raceProfiles.races === 'object' ? raceProfiles.races : {};
  const raceIds = Object.keys(races);
  const incompleteRaces = [];
  for (const rid of raceIds) {
    const r = races[rid] || {};
    const hasNonEmpty = (arr) => Array.isArray(arr) && arr.filter((x) => typeof x === 'string' && x.length > 0).length > 0;
    const faceOk = hasNonEmpty(r.allowedFacePresetIds);
    const markOk = hasNonEmpty(r.allowedTattooScarIds);
    const accOk = hasNonEmpty(r.allowedFaceAccessoryIds);
    if (!faceOk || !markOk || !accOk) {
      incompleteRaces.push({ raceId: rid, faceOk, markOk, accOk });
    }
  }

  const studioPartsAbs = path.join(rootDir, 'godot/data/studio_parts_v1.json');
  const studioPartsBytes = fs.statSync(studioPartsAbs).size;
  const studioPartsUnderBudget = studioPartsBytes < STUDIO_PARTS_MAX_BYTES;
  const studioParts = readJson(studioPartsAbs);
  const c3Parts = studioParts.parts && typeof studioParts.parts === 'object' ? studioParts.parts : {};
  const pnParts =
    studioParts.styleParts && studioParts.styleParts.planar_noir && typeof studioParts.styleParts.planar_noir === 'object'
      ? studioParts.styleParts.planar_noir
      : {};

  const markIds = Object.keys(faceProfiles.tattooScars || {});
  const presetIds = Object.keys(faceProfiles.facePresets || {});
  const isMarkPatchKey = (key) =>
    key.includes('face_marked') ||
    key.includes('/mark/') ||
    markIds.some((mid) => key.endsWith(`/${mid}`));
  const c3MarkKeys = Object.keys(c3Parts).filter(isMarkPatchKey);
  const pnMarkKeys = Object.keys(pnParts).filter(isMarkPatchKey);
  const expectedMarkPatchCount = presetIds.length * markIds.length;
  const markParityOk =
    c3MarkKeys.length > 0 &&
    c3MarkKeys.length === pnMarkKeys.length &&
    (expectedMarkPatchCount === 0 || c3MarkKeys.length === expectedMarkPatchCount);

  const adapterSrc = fs.readFileSync(path.join(rootDir, 'src/avatar/RaceAppearanceAdapter.js'), 'utf8');
  const assemblerSrc = fs.readFileSync(path.join(rootDir, 'src/avatar/CharacterAssembler.js'), 'utf8');
  const missingWave3bModules = [];
  for (const modFile of WAVE_3B_MODULAR_RACE_MODULES) {
    const modAbs = path.join(rootDir, 'src/content/packs/races_classes/modular_parts', modFile);
    const existsOnDisk = fs.existsSync(modAbs);
    const inAdapter = adapterSrc.includes(modFile);
    const inAssembler = assemblerSrc.includes(modFile);
    if (!existsOnDisk || !inAdapter || !inAssembler) {
      missingWave3bModules.push({ module: modFile, existsOnDisk, inAdapter, inAssembler });
    }
  }

  const gaps = [];
  if (!faceProfilesEqual) gaps.push('face_profiles.json mirror byte mismatch');
  if (raceIds.length !== EXPECTED_RACE_COUNT) gaps.push(`race count ${raceIds.length} != ${EXPECTED_RACE_COUNT}`);
  if (incompleteRaces.length > 0) gaps.push(`${incompleteRaces.length} race(s) missing allowed face/mark/accessory pools`);
  if (!studioPartsUnderBudget) {
    gaps.push(`studio_parts_v1.json size ${(studioPartsBytes / (1024 * 1024)).toFixed(2)} MB >= 8 MB`);
  }
  if (!markParityOk) {
    gaps.push(`mark patch parity mismatch: sculpted_c3=${c3MarkKeys.length}, planar_noir=${pnMarkKeys.length}, expected=${expectedMarkPatchCount}`);
  }
  if (missingWave3bModules.length > 0) {
    gaps.push(`unwired Wave 3B module(s): ${missingWave3bModules.map((m) => m.module).join(', ')}`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'character_dual_face_ssot_coherence',
    category: 'characters',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      faceProfilesMirrorEqual: faceProfilesEqual,
      faceProfilesSha256: sha256Hex(fpSrcBytes),
      raceCount: raceIds.length,
      incompleteRaces,
      studioPartsBytes,
      studioPartsMB: Number((studioPartsBytes / (1024 * 1024)).toFixed(3)),
      sculptedC3PartCount: Object.keys(c3Parts).length,
      planarNoirPartCount: Object.keys(pnParts).length,
      sculptedC3MarkPatchCount: c3MarkKeys.length,
      planarNoirMarkPatchCount: pnMarkKeys.length,
      expectedMarkPatchCount,
      wave3bModulesChecked: WAVE_3B_MODULAR_RACE_MODULES.length,
      missingWave3bModules,
    },
    message: ok
      ? `face_profiles.json byte-identical; ${raceIds.length}/17 races have complete pools; studio_parts_v1.json ${(studioPartsBytes / (1024 * 1024)).toFixed(2)} MB (< 8 MB) with ${c3MarkKeys.length}/${pnMarkKeys.length} mark patch parity; ${WAVE_3B_MODULAR_RACE_MODULES.length}/5 Wave 3B modules wired.`
      : `Character dual-face SSOT gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 7: new_content_packs_audit
// ---------------------------------------------------------------------------
export function checkNewContentPacksAudit(rootDir = REPO_ROOT) {
  const packsRoot = path.join(rootDir, 'src/content/packs');
  if (!fs.existsSync(packsRoot)) {
    return failMissingFiles('new_content_packs_audit', 'content_packs', ['src/content/packs']);
  }

  const allJsFiles = listFilesRecursive(packsRoot, ['.js', '.mjs', '.cjs']);
  const linkedPackDirs = new Set();
  for (const abs of allJsFiles) {
    const raw = fs.readFileSync(abs, 'utf8');
    if (PACK_LINK_EXPORT_RE.test(raw)) {
      linkedPackDirs.add(path.dirname(abs));
    }
  }

  const scannedPacks = [];
  const threeImportHits = [];
  const matteVoxelHits = [];
  let totalFilesScanned = 0;

  for (const packDir of [...linkedPackDirs].sort()) {
    const files = listFilesRecursive(packDir, ['.js', '.mjs', '.cjs']);
    totalFilesScanned += files.length;
    const relDir = path.relative(rootDir, packDir).replace(/\\/g, '/');
    let localThree = 0;
    let localMatte = 0;
    for (const f of files) {
      const cleaned = stripJsCommentsFull(fs.readFileSync(f, 'utf8'));
      const relFile = path.relative(rootDir, f).replace(/\\/g, '/');
      if (THREE_IMPORT_RE.test(cleaned)) {
        localThree++;
        threeImportHits.push(relFile);
      }
      if (MATTE_VOXEL_LITERAL_RE.test(cleaned)) {
        localMatte++;
        matteVoxelHits.push(relFile);
      }
    }
    scannedPacks.push({ dir: relDir, files: files.length, threeImports: localThree, matteVoxelLiterals: localMatte });
  }

  const gaps = [];
  if (linkedPackDirs.size === 0) gaps.push('0 linked content pack directories discovered');
  if (threeImportHits.length > 0) gaps.push(`${threeImportHits.length} file(s) import three`);
  if (matteVoxelHits.length > 0) gaps.push(`${matteVoxelHits.length} file(s) contain literal matte_voxel`);

  const ok = gaps.length === 0;
  return {
    id: 'new_content_packs_audit',
    category: 'content_packs',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      linkedPackCount: linkedPackDirs.size,
      totalFilesScanned,
      threeImportHits,
      matteVoxelHits,
      scannedPacks,
    },
    message: ok
      ? `Audited ${linkedPackDirs.size} linked content pack(s) (${totalFilesScanned} JS files): 0 three imports and 0 literal matte_voxel.`
      : `New content pack audit gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 8: subsystem_docs_link_integrity
// ---------------------------------------------------------------------------
export function checkSubsystemDocsLinkIntegrity(rootDir = REPO_ROOT) {
  const subsystemsDir = path.join(rootDir, 'docs/subsystems');
  const docPaths = [];
  if (fs.existsSync(subsystemsDir)) {
    for (const entry of fs.readdirSync(subsystemsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isFile() && entry.name.endsWith('.md')) {
        docPaths.push(path.join(subsystemsDir, entry.name));
      }
    }
  }
  const archDoc = path.join(rootDir, 'rust/seed_core/ARCHITECTURE.md');
  if (fs.existsSync(archDoc)) {
    docPaths.push(archDoc);
  }

  if (docPaths.length === 0) {
    return failMissingFiles('subsystem_docs_link_integrity', 'documentation', [
      'docs/subsystems/*.md',
      'rust/seed_core/ARCHITECTURE.md',
    ]);
  }

  const brokenLinks = [];
  const hygieneIssues = [];
  let checkedLinkCount = 0;

  for (const absDoc of docPaths) {
    const relDoc = path.relative(rootDir, absDoc).replace(/\\/g, '/');
    const docDir = path.dirname(absDoc);
    const text = fs.readFileSync(absDoc, 'utf8');

    const hygiene = findHygieneIssues(text);
    if (hygiene.spacedMiddotCount > 0 || hygiene.emojiCount > 0) {
      hygieneIssues.push({ file: relDoc, ...hygiene });
    }

    for (const m of text.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
      const target = m[1].trim();
      if (/^(?:https?:|mailto:)/.test(target)) continue;
      checkedLinkCount++;
      const resolved = path.resolve(docDir, target);
      if (!fs.existsSync(resolved)) {
        brokenLinks.push({ file: relDoc, kind: 'markdown_link', target });
      }
    }

    for (const m of text.matchAll(/`([^`\n]+)`/g)) {
      const raw = m[1].trim().replace(/:\d+(?:-\d+)?$/, '');
      if (!REPO_PATH_PREFIX_RE.test(raw)) continue;
      if (/[*{}$<>|\s]/.test(raw) || raw.includes('...')) continue;
      checkedLinkCount++;
      const repoAbs = path.join(rootDir, raw);
      const localAbs = path.resolve(docDir, raw);
      if (!fs.existsSync(repoAbs) && !fs.existsSync(localAbs)) {
        brokenLinks.push({ file: relDoc, kind: 'backtick_path', target: raw });
      }
    }
  }

  const gaps = [];
  if (brokenLinks.length > 0) gaps.push(`${brokenLinks.length} broken local link/path ref(s)`);
  if (hygieneIssues.length > 0) gaps.push(`${hygieneIssues.length} doc hygiene violation(s)`);

  const ok = gaps.length === 0;
  return {
    id: 'subsystem_docs_link_integrity',
    category: 'documentation',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      scannedDocCount: docPaths.length,
      checkedLinkCount,
      brokenLinks,
      hygieneIssues,
    },
    message: ok
      ? `Verified ${docPaths.length} architecture doc(s) (${checkedLinkCount} local links/paths): 0 broken references, 0 spaced middots, 0 Unicode emoji.`
      : `Subsystem docs integrity gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 9: world_event_scheduler_bridge_coherence
// ---------------------------------------------------------------------------
export function checkWorldEventSchedulerBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/world_event_scheduler.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('world_event_scheduler_bridge_coherence', 'world_events', missingFiles);
  }

  const schedulerRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/world_event_scheduler.rs'),
    'utf8'
  );
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );

  const schedTestIdx = schedulerRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const schedProdClean = stripRustComments(schedTestIdx >= 0 ? schedulerRaw.slice(0, schedTestIdx) : schedulerRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const hasWorldEventKind = /\bpub\s+enum\s+WorldEventKind\b/.test(schedProdClean);
  const hasScheduleFn = /\bpub\s+fn\s+schedule_regional_world_events\s*\(/.test(schedProdClean);
  const hasAdvanceFn = /\bpub\s+fn\s+advance_world_event_lifecycle\s*\(/.test(schedProdClean);

  const schedulerPanicHits = [];
  schedProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      schedulerPanicHits.push({ line: idx + 1, text: line.trim() });
    }
  });

  const hasGdextScheduleJson = /\bpub\s+fn\s+schedule_regional_world_events_json\s*\(/.test(gdextProdClean);
  const hasGdextAdvanceJson = /\bpub\s+fn\s+advance_world_event_lifecycle_json\s*\(/.test(gdextProdClean);

  const requiredSocietyTokens = [
    'func schedule_regional_world_events(',
    'func advance_world_event_lifecycle(',
    'schedule_regional_world_events_json',
    'advance_world_event_lifecycle_json',
    'is_ashfall',
    'is_foggy',
  ];
  const missingSocietyTokens = requiredSocietyTokens.filter((tok) => !societyClean.includes(tok));

  const gaps = [];
  if (!hasWorldEventKind) gaps.push('missing pub enum WorldEventKind in world_event_scheduler.rs');
  if (!hasScheduleFn) gaps.push('missing pub fn schedule_regional_world_events in world_event_scheduler.rs');
  if (!hasAdvanceFn) gaps.push('missing pub fn advance_world_event_lifecycle in world_event_scheduler.rs');
  if (schedulerPanicHits.length > 0) {
    gaps.push(`${schedulerPanicHits.length} unwrap/expect/unsafe hit(s) in world_event_scheduler.rs prod code`);
  }
  if (!hasGdextScheduleJson) gaps.push('missing schedule_regional_world_events_json in npc_agent_node.rs');
  if (!hasGdextAdvanceJson) gaps.push('missing advance_world_event_lifecycle_json in npc_agent_node.rs');
  if (missingSocietyTokens.length > 0) {
    gaps.push(`missing world_society_service.gd token(s): ${missingSocietyTokens.join(', ')}`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'world_event_scheduler_bridge_coherence',
    category: 'world_events',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      hasWorldEventKind,
      hasScheduleFn,
      hasAdvanceFn,
      schedulerPanicHits: schedulerPanicHits.slice(0, 20),
      hasGdextScheduleJson,
      hasGdextAdvanceJson,
      missingSocietyTokens,
    },
    message: ok
      ? 'world_event_scheduler.rs (WorldEventKind, schedule/advance, 0 unwrap/expect/unsafe) bridged via npc_agent_node.rs JSON exports to world_society_service.gd (schedule/advance, is_ashfall, is_foggy).'
      : `World event scheduler bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 10: expansion_catalog_and_tool_motion_coherence
// ---------------------------------------------------------------------------
export function checkExpansionCatalogAndToolMotionCoherence(rootDir = REPO_ROOT) {
  const required = [
    'godot/data/full_catalog_biome_rules.json',
    'godot/data/wave_expansion_biome_catalog_v1.json',
    'godot/scripts/world_services/world_expansion_catalog_service.gd',
    'godot/scripts/seed_wilderness_composition.gd',
    'src/motion/ArtisanInstrumentOffhandMotion.js',
    'godot/scripts/motion/npc_tool_instrument_motion.gd',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('expansion_catalog_and_tool_motion_coherence', 'expansion_and_motion', missingFiles);
  }

  const biomeRules = readJson(path.join(rootDir, 'godot/data/full_catalog_biome_rules.json'));
  let expansionCatalog = null;
  let expansionJsonError = '';
  try {
    expansionCatalog = readJson(path.join(rootDir, 'godot/data/wave_expansion_biome_catalog_v1.json'));
  } catch (err) {
    expansionJsonError = String(err?.message || err);
  }

  const canonicalSubBiomes = Object.keys(biomeRules?.sub_biomes || {}).sort();
  const expansionBySubBiome = expansionCatalog?.by_sub_biome && typeof expansionCatalog.by_sub_biome === 'object'
    ? expansionCatalog.by_sub_biome
    : {};
  const missingCanonicalSubBiomes = canonicalSubBiomes.filter((sbId) => !(sbId in expansionBySubBiome));
  const expansionAssetCount = expansionCatalog?.assets && typeof expansionCatalog.assets === 'object'
    ? Object.keys(expansionCatalog.assets).length
    : 0;

  const serviceClean = stripLineComments(
    fs.readFileSync(path.join(rootDir, 'godot/scripts/world_services/world_expansion_catalog_service.gd'), 'utf8'),
    'gd'
  );
  const compClean = stripLineComments(
    fs.readFileSync(path.join(rootDir, 'godot/scripts/seed_wilderness_composition.gd'), 'utf8'),
    'gd'
  );

  const hasServiceClass = /^class_name\s+WorldExpansionCatalogService\b/m.test(serviceClean);
  const requiredCompHooks = [
    'res://scripts/world_services/world_expansion_catalog_service.gd',
    'func get_expansion_catalog_service(',
    'func resolve_expansion_chunk_assets(',
    'select_biome_structures(',
    'select_biome_flora(',
    'select_biome_fauna_and_monsters(',
  ];
  const missingCompHooks = requiredCompHooks.filter((tok) => !compClean.includes(tok));

  const hygieneViolations = [];
  for (const [label, src] of [
    ['world_expansion_catalog_service.gd', serviceClean],
    ['seed_wilderness_composition.gd', compClean],
  ]) {
    if (STATIC_SEED_NODE_TYPE_RE.test(src)) {
      hygieneViolations.push(`${label}: static Seed*Node type annotation`);
    }
    if (/\bParticleProcessMaterial\b/.test(src)) {
      hygieneViolations.push(`${label}: ParticleProcessMaterial usage`);
    }
  }

  const jsMotionClean = stripJsCommentsFull(
    fs.readFileSync(path.join(rootDir, 'src/motion/ArtisanInstrumentOffhandMotion.js'), 'utf8')
  );
  const gdMotionRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/motion/npc_tool_instrument_motion.gd'),
    'utf8'
  );

  const jsClipEntries = parseJsTopLevelObjectEntries(extractJsObjectBlock(jsMotionClean, 'CLIP_PROFILES'));
  const jsBindingEntries = parseJsTopLevelObjectEntries(extractJsObjectBlock(jsMotionClean, 'ITEM_CLIP_BINDINGS'));
  const gdClipEntries = parseGdTopLevelDictEntries(extractGdConstBlock(gdMotionRaw, 'CLIP_PROFILES'));
  const gdBindingEntries = parseGdTopLevelDictEntries(extractGdConstBlock(gdMotionRaw, 'ITEM_CLIP_BINDINGS'));

  const jsClipIds = jsClipEntries.map((e) => e.key);
  const gdClipIds = gdClipEntries.map((e) => e.key);
  const jsBindingMap = parseStringValueMap(jsBindingEntries);
  const gdBindingMap = parseStringValueMap(gdBindingEntries);
  const jsBindingIds = [...jsBindingMap.keys()];
  const gdBindingIds = [...gdBindingMap.keys()];

  const clipsMatch = setsMatchExact(jsClipIds, gdClipIds);
  const bindingsMatch =
    setsMatchExact(jsBindingIds, gdBindingIds) &&
    jsBindingIds.every((id) => jsBindingMap.get(id) === gdBindingMap.get(id));
  const clipSet = new Set(jsClipIds);
  const danglingBindings = jsBindingIds.filter((id) => !clipSet.has(jsBindingMap.get(id)));

  const gaps = [];
  if (expansionJsonError) gaps.push(`invalid expansion catalog JSON: ${expansionJsonError}`);
  if (canonicalSubBiomes.length !== EXPECTED_SUB_BIOME_COUNT) {
    gaps.push(`canonical sub-biomes ${canonicalSubBiomes.length} != ${EXPECTED_SUB_BIOME_COUNT}`);
  }
  if (missingCanonicalSubBiomes.length > 0) {
    gaps.push(`expansion catalog missing sub-biome(s): ${missingCanonicalSubBiomes.join(', ')}`);
  }
  if (expansionAssetCount < EXPECTED_EXPANSION_CATALOG_MIN_ASSETS) {
    gaps.push(`expansion asset count ${expansionAssetCount} < ${EXPECTED_EXPANSION_CATALOG_MIN_ASSETS}`);
  }
  if (!hasServiceClass) gaps.push('missing class_name WorldExpansionCatalogService');
  if (missingCompHooks.length > 0) {
    gaps.push(`seed_wilderness_composition.gd missing expansion hook(s): ${missingCompHooks.join(', ')}`);
  }
  if (hygieneViolations.length > 0) gaps.push(hygieneViolations.join('; '));
  if (jsClipIds.length !== EXPECTED_TOOL_MOTION_CLIP_COUNT || gdClipIds.length !== EXPECTED_TOOL_MOTION_CLIP_COUNT) {
    gaps.push(`tool/instrument clip count js=${jsClipIds.length} gd=${gdClipIds.length} != ${EXPECTED_TOOL_MOTION_CLIP_COUNT}`);
  }
  if (!clipsMatch) gaps.push('CLIP_PROFILES keys mismatch between JS and GDScript');
  if (
    jsBindingIds.length !== EXPECTED_TOOL_MOTION_BINDING_COUNT ||
    gdBindingIds.length !== EXPECTED_TOOL_MOTION_BINDING_COUNT
  ) {
    gaps.push(
      `tool/instrument item binding count js=${jsBindingIds.length} gd=${gdBindingIds.length} != ${EXPECTED_TOOL_MOTION_BINDING_COUNT}`
    );
  }
  if (!bindingsMatch) gaps.push('ITEM_CLIP_BINDINGS mismatch between JS and GDScript');
  if (danglingBindings.length > 0) {
    gaps.push(`dangling item clip binding(s): ${danglingBindings.join(', ')}`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'expansion_catalog_and_tool_motion_coherence',
    category: 'expansion_and_motion',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      canonicalSubBiomeCount: canonicalSubBiomes.length,
      missingCanonicalSubBiomes,
      expansionAssetCount,
      hasServiceClass,
      missingCompHooks,
      hygieneViolations,
      jsClipCount: jsClipIds.length,
      gdClipCount: gdClipIds.length,
      clipsMatch,
      jsBindingCount: jsBindingIds.length,
      gdBindingCount: gdBindingIds.length,
      bindingsMatch,
      danglingBindings,
    },
    message: ok
      ? `Expansion catalog valid (${canonicalSubBiomes.length}/${EXPECTED_SUB_BIOME_COUNT} canonical sub-biomes, ${expansionAssetCount} assets) wired into seed_wilderness_composition.gd; JS/GDScript tool motion mirrored (${jsClipIds.length} clips, ${jsBindingIds.length} item bindings).`
      : `Expansion catalog/tool motion gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 11: ecosystem_migration_bridge_coherence
// ---------------------------------------------------------------------------
export function checkEcosystemMigrationBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/ecosystem_migration.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
    'docs/REUSE_AND_SSOT_REGISTRY.md',
    'docs/subsystems/ecosystem_foodchain_and_migration_ai.md',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('ecosystem_migration_bridge_coherence', 'ecosystem_ai', missingFiles);
  }

  const migrationRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/ecosystem_migration.rs'),
    'utf8'
  );
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );
  const registryRaw = fs.readFileSync(
    path.join(rootDir, 'docs/REUSE_AND_SSOT_REGISTRY.md'),
    'utf8'
  );
  const guideRaw = fs.readFileSync(
    path.join(rootDir, 'docs/subsystems/ecosystem_foodchain_and_migration_ai.md'),
    'utf8'
  );

  const migTestIdx = migrationRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const migProdClean = stripRustComments(migTestIdx >= 0 ? migrationRaw.slice(0, migTestIdx) : migrationRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const missingRustSolvers = ECOSYSTEM_MIGRATION_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(migProdClean)
  );
  const rustPanicHits = [];
  migProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      rustPanicHits.push({ file: 'rust/seed_core/src/ecosystem_migration.rs', line: idx + 1, text: line.trim() });
    }
  });

  const missingGdextExports = ECOSYSTEM_MIGRATION_SOLVERS.filter(
    (fn) => !new RegExp(`#\\[func\\]\\s*pub\\s+fn\\s+${fn}_json\\s*\\(`).test(gdextProdClean)
  );

  const missingSocietyWrappers = ECOSYSTEM_MIGRATION_SOLVERS.filter(
    (fn) => !societyClean.includes(`func ${fn}(`)
  );
  const missingSocietyDuckChecks = ECOSYSTEM_MIGRATION_SOLVERS.filter(
    (fn) => !societyClean.includes(`has_method("${fn}_json")`)
  );
  const missingSocietyFallbacks = ECOSYSTEM_MIGRATION_SOLVERS.filter(
    (fn) => !societyClean.includes(`func _fallback_${fn}(`)
  );

  const staticNodeAnnotations = [];
  societyClean.split(/\r?\n/).forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const registryIndexesGuide = /\[[^\]]+\]\(subsystems\/ecosystem_foodchain_and_migration_ai\.md\)/.test(
    registryRaw
  );
  const registryHygiene = findHygieneIssues(registryRaw);
  const guideHygiene = findHygieneIssues(guideRaw);
  const hygieneViolationCount =
    registryHygiene.spacedMiddotCount +
    registryHygiene.emojiCount +
    guideHygiene.spacedMiddotCount +
    guideHygiene.emojiCount;

  const gaps = [];
  if (missingRustSolvers.length > 0) {
    gaps.push(`missing ecosystem_migration.rs solver(s): ${missingRustSolvers.join(', ')}`);
  }
  if (rustPanicHits.length > 0) {
    gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe hit(s) in ecosystem_migration.rs prod code`);
  }
  if (missingGdextExports.length > 0) {
    gaps.push(`missing #[func] JSON bridge(s) in npc_agent_node.rs: ${missingGdextExports.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyWrappers.length > 0) {
    gaps.push(`missing wrapper(s) in world_society_service.gd: ${missingSocietyWrappers.join(', ')}`);
  }
  if (missingSocietyDuckChecks.length > 0) {
    gaps.push(`missing duck-typed has_method check(s) in world_society_service.gd: ${missingSocietyDuckChecks.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyFallbacks.length > 0) {
    gaps.push(`missing fallback(s) in world_society_service.gd: ${missingSocietyFallbacks.map((f) => `_fallback_${f}`).join(', ')}`);
  }
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }
  if (!registryIndexesGuide) {
    gaps.push('docs/REUSE_AND_SSOT_REGISTRY.md does not index subsystems/ecosystem_foodchain_and_migration_ai.md');
  }
  if (hygieneViolationCount > 0) {
    gaps.push(`${hygieneViolationCount} hygiene violation(s) in ecosystem registry/guide docs`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'ecosystem_migration_bridge_coherence',
    category: 'ecosystem_ai',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      expectedSolvers: ECOSYSTEM_MIGRATION_SOLVERS.length,
      missingRustSolvers,
      rustPanicHits: rustPanicHits.slice(0, 20),
      missingGdextExports: missingGdextExports.map((f) => `${f}_json`),
      missingSocietyWrappers,
      missingSocietyDuckChecks: missingSocietyDuckChecks.map((f) => `${f}_json`),
      missingSocietyFallbacks: missingSocietyFallbacks.map((f) => `_fallback_${f}`),
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
      registryIndexesGuide,
      registryHygiene,
      guideHygiene,
    },
    message: ok
      ? `ecosystem_migration.rs (${ECOSYSTEM_MIGRATION_SOLVERS.length}/3 solvers, 0 unwrap/expect/unsafe) bridged via 3 #[func] JSON exports in npc_agent_node.rs to duck-typed world_society_service.gd wrappers + fallbacks (0 static Seed*Node); docs/REUSE_AND_SSOT_REGISTRY.md indexes ecosystem_foodchain_and_migration_ai.md cleanly.`
      : `Ecosystem migration bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 12: faction_economy_bridge_coherence
// ---------------------------------------------------------------------------
export function checkFactionEconomyBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/faction_economy_contracts.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
    'docs/REUSE_AND_SSOT_REGISTRY.md',
    'docs/subsystems/faction_economy_and_bounty_contracts.md',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('faction_economy_bridge_coherence', 'faction_economy', missingFiles);
  }

  const factionRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/faction_economy_contracts.rs'),
    'utf8'
  );
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );
  const registryRaw = fs.readFileSync(
    path.join(rootDir, 'docs/REUSE_AND_SSOT_REGISTRY.md'),
    'utf8'
  );
  const guideRaw = fs.readFileSync(
    path.join(rootDir, 'docs/subsystems/faction_economy_and_bounty_contracts.md'),
    'utf8'
  );

  const facTestIdx = factionRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const facProdClean = stripRustComments(facTestIdx >= 0 ? factionRaw.slice(0, facTestIdx) : factionRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const missingRustSolvers = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(facProdClean)
  );
  const missingRustJsonEntrypoints = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}_json\\s*\\(`).test(facProdClean)
  );
  const rustPanicHits = [];
  facProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      rustPanicHits.push({ file: 'rust/seed_core/src/faction_economy_contracts.rs', line: idx + 1, text: line.trim() });
    }
  });

  const missingGdextExports = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !new RegExp(`#\\[func\\]\\s*pub\\s+fn\\s+${fn}_json\\s*\\(`).test(gdextProdClean)
  );

  const missingSocietyWrappers = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !societyClean.includes(`func ${fn}(`)
  );
  const missingSocietyDuckChecks = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !societyClean.includes(`has_method("${fn}_json")`)
  );
  const missingSocietyFallbacks = FACTION_ECONOMY_SOLVERS.filter(
    (fn) => !societyClean.includes(`func _fallback_${fn}(`)
  );

  const staticNodeAnnotations = [];
  societyClean.split(/\r?\n/).forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const registryIndexesGuide = /\[[^\]]+\]\(subsystems\/faction_economy_and_bounty_contracts\.md\)/.test(
    registryRaw
  );
  const registryHygiene = findHygieneIssues(registryRaw);
  const guideHygiene = findHygieneIssues(guideRaw);
  const hygieneViolationCount =
    registryHygiene.spacedMiddotCount +
    registryHygiene.emojiCount +
    guideHygiene.spacedMiddotCount +
    guideHygiene.emojiCount;

  const gaps = [];
  if (missingRustSolvers.length > 0) {
    gaps.push(`missing faction_economy_contracts.rs solver(s): ${missingRustSolvers.join(', ')}`);
  }
  if (missingRustJsonEntrypoints.length > 0) {
    gaps.push(`missing faction_economy_contracts.rs JSON entrypoint(s): ${missingRustJsonEntrypoints.map((f) => `${f}_json`).join(', ')}`);
  }
  if (rustPanicHits.length > 0) {
    gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe/panic! hit(s) in faction_economy_contracts.rs prod code`);
  }
  if (missingGdextExports.length > 0) {
    gaps.push(`missing #[func] JSON bridge(s) in npc_agent_node.rs: ${missingGdextExports.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyWrappers.length > 0) {
    gaps.push(`missing wrapper(s) in world_society_service.gd: ${missingSocietyWrappers.join(', ')}`);
  }
  if (missingSocietyDuckChecks.length > 0) {
    gaps.push(`missing duck-typed has_method check(s) in world_society_service.gd: ${missingSocietyDuckChecks.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyFallbacks.length > 0) {
    gaps.push(`missing fallback(s) in world_society_service.gd: ${missingSocietyFallbacks.map((f) => `_fallback_${f}`).join(', ')}`);
  }
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }
  if (!registryIndexesGuide) {
    gaps.push('docs/REUSE_AND_SSOT_REGISTRY.md does not index subsystems/faction_economy_and_bounty_contracts.md');
  }
  if (hygieneViolationCount > 0) {
    gaps.push(`${hygieneViolationCount} hygiene violation(s) in faction economy registry/guide docs`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'faction_economy_bridge_coherence',
    category: 'faction_economy',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      expectedSolvers: FACTION_ECONOMY_SOLVERS.length,
      missingRustSolvers,
      missingRustJsonEntrypoints: missingRustJsonEntrypoints.map((f) => `${f}_json`),
      rustPanicHits: rustPanicHits.slice(0, 20),
      missingGdextExports: missingGdextExports.map((f) => `${f}_json`),
      missingSocietyWrappers,
      missingSocietyDuckChecks: missingSocietyDuckChecks.map((f) => `${f}_json`),
      missingSocietyFallbacks: missingSocietyFallbacks.map((f) => `_fallback_${f}`),
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
      registryIndexesGuide,
      registryHygiene,
      guideHygiene,
    },
    message: ok
      ? `faction_economy_contracts.rs (${FACTION_ECONOMY_SOLVERS.length}/3 solvers + 3 JSON entrypoints, 0 unwrap/expect/unsafe/panic!) bridged via 3 #[func] JSON exports in npc_agent_node.rs to duck-typed world_society_service.gd wrappers + fallbacks (0 static Seed*Node); docs/REUSE_AND_SSOT_REGISTRY.md indexes faction_economy_and_bounty_contracts.md cleanly.`
      : `Faction economy bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 13: world_quests_and_delves_bridge_coherence
// ---------------------------------------------------------------------------
export function checkWorldQuestsAndDelvesBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/world_quests_and_delves.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
    'docs/REUSE_AND_SSOT_REGISTRY.md',
    'docs/subsystems/world_quests_and_delve_progression.md',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('world_quests_and_delves_bridge_coherence', 'world_quests_and_delves', missingFiles);
  }

  const questsRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/world_quests_and_delves.rs'),
    'utf8'
  );
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );
  const registryRaw = fs.readFileSync(
    path.join(rootDir, 'docs/REUSE_AND_SSOT_REGISTRY.md'),
    'utf8'
  );
  const guideRaw = fs.readFileSync(
    path.join(rootDir, 'docs/subsystems/world_quests_and_delve_progression.md'),
    'utf8'
  );

  const questsTestIdx = questsRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const questsProdClean = stripRustComments(questsTestIdx >= 0 ? questsRaw.slice(0, questsTestIdx) : questsRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const missingRustSolvers = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(questsProdClean)
  );
  const missingRustJsonEntrypoints = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}_json\\s*\\(`).test(questsProdClean)
  );
  const rustPanicHits = [];
  questsProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      rustPanicHits.push({ file: 'rust/seed_core/src/world_quests_and_delves.rs', line: idx + 1, text: line.trim() });
    }
  });

  const missingGdextExports = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !new RegExp(`#\\[func\\]\\s*pub\\s+fn\\s+${fn}_json\\s*\\(`).test(gdextProdClean)
  );

  const missingSocietyWrappers = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !societyClean.includes(`func ${fn}(`)
  );
  const missingSocietyDuckChecks = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !societyClean.includes(`has_method("${fn}_json")`)
  );
  const missingSocietyFallbacks = WORLD_QUESTS_AND_DELVES_SOLVERS.filter(
    (fn) => !societyClean.includes(`func _fallback_${fn}(`)
  );

  const staticNodeAnnotations = [];
  societyClean.split(/\r?\n/).forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const registryIndexesGuide = /\[[^\]]+\]\(subsystems\/world_quests_and_delve_progression\.md\)/.test(
    registryRaw
  );
  const registryHygiene = findHygieneIssues(registryRaw);
  const guideHygiene = findHygieneIssues(guideRaw);
  const hygieneViolationCount =
    registryHygiene.spacedMiddotCount +
    registryHygiene.emojiCount +
    guideHygiene.spacedMiddotCount +
    guideHygiene.emojiCount;

  const gaps = [];
  if (missingRustSolvers.length > 0) {
    gaps.push(`missing world_quests_and_delves.rs solver(s): ${missingRustSolvers.join(', ')}`);
  }
  if (missingRustJsonEntrypoints.length > 0) {
    gaps.push(`missing world_quests_and_delves.rs JSON entrypoint(s): ${missingRustJsonEntrypoints.map((f) => `${f}_json`).join(', ')}`);
  }
  if (rustPanicHits.length > 0) {
    gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe/panic! hit(s) in world_quests_and_delves.rs prod code`);
  }
  if (missingGdextExports.length > 0) {
    gaps.push(`missing #[func] JSON bridge(s) in npc_agent_node.rs: ${missingGdextExports.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyWrappers.length > 0) {
    gaps.push(`missing wrapper(s) in world_society_service.gd: ${missingSocietyWrappers.join(', ')}`);
  }
  if (missingSocietyDuckChecks.length > 0) {
    gaps.push(`missing duck-typed has_method check(s) in world_society_service.gd: ${missingSocietyDuckChecks.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyFallbacks.length > 0) {
    gaps.push(`missing fallback(s) in world_society_service.gd: ${missingSocietyFallbacks.map((f) => `_fallback_${f}`).join(', ')}`);
  }
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }
  if (!registryIndexesGuide) {
    gaps.push('docs/REUSE_AND_SSOT_REGISTRY.md does not index subsystems/world_quests_and_delve_progression.md');
  }
  if (hygieneViolationCount > 0) {
    gaps.push(`${hygieneViolationCount} hygiene violation(s) in world quests/delves registry/guide docs`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'world_quests_and_delves_bridge_coherence',
    category: 'world_quests_and_delves',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      expectedSolvers: WORLD_QUESTS_AND_DELVES_SOLVERS.length,
      missingRustSolvers,
      missingRustJsonEntrypoints: missingRustJsonEntrypoints.map((f) => `${f}_json`),
      rustPanicHits: rustPanicHits.slice(0, 20),
      missingGdextExports: missingGdextExports.map((f) => `${f}_json`),
      missingSocietyWrappers,
      missingSocietyDuckChecks: missingSocietyDuckChecks.map((f) => `${f}_json`),
      missingSocietyFallbacks: missingSocietyFallbacks.map((f) => `_fallback_${f}`),
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
      registryIndexesGuide,
      registryHygiene,
      guideHygiene,
    },
    message: ok
      ? `world_quests_and_delves.rs (${WORLD_QUESTS_AND_DELVES_SOLVERS.length}/3 solvers + 3 JSON entrypoints, 0 unwrap/expect/unsafe/panic!) bridged via 3 #[func] JSON exports in npc_agent_node.rs to duck-typed world_society_service.gd wrappers + fallbacks (0 static Seed*Node); docs/REUSE_AND_SSOT_REGISTRY.md indexes world_quests_and_delve_progression.md cleanly.`
      : `World quests and delves bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 14: seasonal_weather_hazards_bridge_coherence
// ---------------------------------------------------------------------------
export function checkSeasonalWeatherHazardsBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/seasonal_weather_and_hazards.rs',
    'rust/seed_core/src/lib.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
    'docs/REUSE_AND_SSOT_REGISTRY.md',
    'docs/subsystems/seasonal_weather_and_hazards.md',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('seasonal_weather_hazards_bridge_coherence', 'seasonal_weather_hazards', missingFiles);
  }

  const weatherRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/seasonal_weather_and_hazards.rs'),
    'utf8'
  );
  const libRaw = fs.readFileSync(path.join(rootDir, 'rust/seed_core/src/lib.rs'), 'utf8');
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );
  const registryRaw = fs.readFileSync(
    path.join(rootDir, 'docs/REUSE_AND_SSOT_REGISTRY.md'),
    'utf8'
  );
  const guideRaw = fs.readFileSync(
    path.join(rootDir, 'docs/subsystems/seasonal_weather_and_hazards.md'),
    'utf8'
  );

  const weatherTestIdx = weatherRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const weatherProdClean = stripRustComments(
    weatherTestIdx >= 0 ? weatherRaw.slice(0, weatherTestIdx) : weatherRaw
  );
  const libClean = stripRustComments(libRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const libExportsModule = /\bpub\s+mod\s+seasonal_weather_and_hazards\s*;/.test(libClean);
  const missingRustSolvers = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(weatherProdClean)
  );
  const missingRustJsonEntrypoints = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}_json\\s*\\(`).test(weatherProdClean)
  );
  const rustPanicHits = [];
  weatherProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      rustPanicHits.push({
        file: 'rust/seed_core/src/seasonal_weather_and_hazards.rs',
        line: idx + 1,
        text: line.trim(),
      });
    }
  });

  const missingGdextExports = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !new RegExp(`#\\[func\\]\\s*pub\\s+fn\\s+${fn}_json\\s*\\(`).test(gdextProdClean)
  );

  const missingSocietyWrappers = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !societyClean.includes(`func ${fn}(`)
  );
  const missingSocietyDuckChecks = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !societyClean.includes(`has_method("${fn}_json")`)
  );
  const missingSocietyFallbacks = SEASONAL_WEATHER_HAZARDS_SOLVERS.filter(
    (fn) => !societyClean.includes(`func _fallback_${fn}(`)
  );

  const staticNodeAnnotations = [];
  societyClean.split(/\r?\n/).forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const registryIndexesGuide = /\[[^\]]+\]\(subsystems\/seasonal_weather_and_hazards\.md\)/.test(
    registryRaw
  );
  const registryHygiene = findHygieneIssues(registryRaw);
  const guideHygiene = findHygieneIssues(guideRaw);
  const hygieneViolationCount =
    registryHygiene.spacedMiddotCount +
    registryHygiene.emojiCount +
    guideHygiene.spacedMiddotCount +
    guideHygiene.emojiCount;

  const gaps = [];
  if (!libExportsModule) {
    gaps.push('rust/seed_core/src/lib.rs does not export pub mod seasonal_weather_and_hazards;');
  }
  if (missingRustSolvers.length > 0) {
    gaps.push(`missing seasonal_weather_and_hazards.rs solver(s): ${missingRustSolvers.join(', ')}`);
  }
  if (missingRustJsonEntrypoints.length > 0) {
    gaps.push(`missing seasonal_weather_and_hazards.rs JSON entrypoint(s): ${missingRustJsonEntrypoints.map((f) => `${f}_json`).join(', ')}`);
  }
  if (rustPanicHits.length > 0) {
    gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe/panic! hit(s) in seasonal_weather_and_hazards.rs prod code`);
  }
  if (missingGdextExports.length > 0) {
    gaps.push(`missing #[func] JSON bridge(s) in npc_agent_node.rs: ${missingGdextExports.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyWrappers.length > 0) {
    gaps.push(`missing wrapper(s) in world_society_service.gd: ${missingSocietyWrappers.join(', ')}`);
  }
  if (missingSocietyDuckChecks.length > 0) {
    gaps.push(`missing duck-typed has_method check(s) in world_society_service.gd: ${missingSocietyDuckChecks.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyFallbacks.length > 0) {
    gaps.push(`missing fallback(s) in world_society_service.gd: ${missingSocietyFallbacks.map((f) => `_fallback_${f}`).join(', ')}`);
  }
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }
  if (!registryIndexesGuide) {
    gaps.push('docs/REUSE_AND_SSOT_REGISTRY.md does not index subsystems/seasonal_weather_and_hazards.md');
  }
  if (hygieneViolationCount > 0) {
    gaps.push(`${hygieneViolationCount} hygiene violation(s) in seasonal weather registry/guide docs`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'seasonal_weather_hazards_bridge_coherence',
    category: 'seasonal_weather_hazards',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      expectedSolvers: SEASONAL_WEATHER_HAZARDS_SOLVERS.length,
      libExportsModule,
      missingRustSolvers,
      missingRustJsonEntrypoints: missingRustJsonEntrypoints.map((f) => `${f}_json`),
      rustPanicHits: rustPanicHits.slice(0, 20),
      missingGdextExports: missingGdextExports.map((f) => `${f}_json`),
      missingSocietyWrappers,
      missingSocietyDuckChecks: missingSocietyDuckChecks.map((f) => `${f}_json`),
      missingSocietyFallbacks: missingSocietyFallbacks.map((f) => `_fallback_${f}`),
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
      registryIndexesGuide,
      registryHygiene,
      guideHygiene,
    },
    message: ok
      ? `seasonal_weather_and_hazards.rs (${SEASONAL_WEATHER_HAZARDS_SOLVERS.length}/3 solvers + 3 JSON entrypoints, exported in lib.rs, 0 unwrap/expect/unsafe/panic!) bridged via 3 #[func] JSON exports in npc_agent_node.rs to duck-typed world_society_service.gd wrappers + fallbacks (0 static Seed*Node); docs/REUSE_AND_SSOT_REGISTRY.md indexes seasonal_weather_and_hazards.md cleanly.`
      : `Seasonal weather and hazards bridge gap: ${gaps.join('; ')}.`,
  };
}

// ---------------------------------------------------------------------------
// Check 15: crafting_and_enchanting_bridge_coherence
// ---------------------------------------------------------------------------
export function checkCraftingAndEnchantingBridgeCoherence(rootDir = REPO_ROOT) {
  const required = [
    'rust/seed_core/src/crafting_and_enchanting.rs',
    'rust/seed_core/src/lib.rs',
    'rust/seed_gdext/src/npc_agent_node.rs',
    'godot/scripts/world_services/world_society_service.gd',
    'docs/REUSE_AND_SSOT_REGISTRY.md',
    'docs/subsystems/crafting_and_enchanting.md',
  ];
  const missingFiles = required.filter((rel) => !fs.existsSync(path.join(rootDir, rel)));
  if (missingFiles.length > 0) {
    return failMissingFiles('crafting_and_enchanting_bridge_coherence', 'crafting_and_enchanting', missingFiles);
  }

  const craftRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_core/src/crafting_and_enchanting.rs'),
    'utf8'
  );
  const libRaw = fs.readFileSync(path.join(rootDir, 'rust/seed_core/src/lib.rs'), 'utf8');
  const gdextRaw = fs.readFileSync(
    path.join(rootDir, 'rust/seed_gdext/src/npc_agent_node.rs'),
    'utf8'
  );
  const societyRaw = fs.readFileSync(
    path.join(rootDir, 'godot/scripts/world_services/world_society_service.gd'),
    'utf8'
  );
  const registryRaw = fs.readFileSync(
    path.join(rootDir, 'docs/REUSE_AND_SSOT_REGISTRY.md'),
    'utf8'
  );
  const guideRaw = fs.readFileSync(
    path.join(rootDir, 'docs/subsystems/crafting_and_enchanting.md'),
    'utf8'
  );

  const craftTestIdx = craftRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const craftProdClean = stripRustComments(
    craftTestIdx >= 0 ? craftRaw.slice(0, craftTestIdx) : craftRaw
  );
  const libClean = stripRustComments(libRaw);
  const gdextTestIdx = gdextRaw.search(/^\s*#\[cfg\(test\)\]/m);
  const gdextProdClean = stripRustComments(gdextTestIdx >= 0 ? gdextRaw.slice(0, gdextTestIdx) : gdextRaw);
  const societyClean = stripLineComments(societyRaw, 'gd');

  const libExportsModule = /\bpub\s+mod\s+crafting_and_enchanting\s*;/.test(libClean);
  const missingRustSolvers = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}\\s*\\(`).test(craftProdClean)
  );
  const missingRustJsonEntrypoints = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !new RegExp(`\\bpub\\s+fn\\s+${fn}_json\\s*\\(`).test(craftProdClean)
  );
  const rustPanicHits = [];
  craftProdClean.split(/\r?\n/).forEach((line, idx) => {
    if (RUST_UNSAFE_OR_PANIC_RE.test(line)) {
      rustPanicHits.push({
        file: 'rust/seed_core/src/crafting_and_enchanting.rs',
        line: idx + 1,
        text: line.trim(),
      });
    }
  });

  const missingGdextExports = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !new RegExp(`#\\[func\\]\\s*pub\\s+fn\\s+${fn}_json\\s*\\(`).test(gdextProdClean)
  );

  const missingSocietyWrappers = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !societyClean.includes(`func ${fn}(`)
  );
  const missingSocietyDuckChecks = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !societyClean.includes(`has_method("${fn}_json")`)
  );
  const missingSocietyFallbacks = CRAFTING_AND_ENCHANTING_SOLVERS.filter(
    (fn) => !societyClean.includes(`func _fallback_${fn}(`)
  );

  const staticNodeAnnotations = [];
  societyClean.split(/\r?\n/).forEach((line, idx) => {
    if (STATIC_SEED_NODE_TYPE_RE.test(line)) {
      staticNodeAnnotations.push({ line: idx + 1, text: line.trim() });
    }
  });

  const registryIndexesGuide = /\[[^\]]+\]\(subsystems\/crafting_and_enchanting\.md\)/.test(
    registryRaw
  );
  const registryHygiene = findHygieneIssues(registryRaw);
  const guideHygiene = findHygieneIssues(guideRaw);
  const hygieneViolationCount =
    registryHygiene.spacedMiddotCount +
    registryHygiene.emojiCount +
    guideHygiene.spacedMiddotCount +
    guideHygiene.emojiCount;

  const gaps = [];
  if (!libExportsModule) {
    gaps.push('rust/seed_core/src/lib.rs does not export pub mod crafting_and_enchanting;');
  }
  if (missingRustSolvers.length > 0) {
    gaps.push(`missing crafting_and_enchanting.rs solver(s): ${missingRustSolvers.join(', ')}`);
  }
  if (missingRustJsonEntrypoints.length > 0) {
    gaps.push(`missing crafting_and_enchanting.rs JSON entrypoint(s): ${missingRustJsonEntrypoints.map((f) => `${f}_json`).join(', ')}`);
  }
  if (rustPanicHits.length > 0) {
    gaps.push(`${rustPanicHits.length} unwrap/expect/unsafe/panic! hit(s) in crafting_and_enchanting.rs prod code`);
  }
  if (missingGdextExports.length > 0) {
    gaps.push(`missing #[func] JSON bridge(s) in npc_agent_node.rs: ${missingGdextExports.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyWrappers.length > 0) {
    gaps.push(`missing wrapper(s) in world_society_service.gd: ${missingSocietyWrappers.join(', ')}`);
  }
  if (missingSocietyDuckChecks.length > 0) {
    gaps.push(`missing duck-typed has_method check(s) in world_society_service.gd: ${missingSocietyDuckChecks.map((f) => `${f}_json`).join(', ')}`);
  }
  if (missingSocietyFallbacks.length > 0) {
    gaps.push(`missing fallback(s) in world_society_service.gd: ${missingSocietyFallbacks.map((f) => `_fallback_${f}`).join(', ')}`);
  }
  if (staticNodeAnnotations.length > 0) {
    gaps.push(`${staticNodeAnnotations.length} static Seed*Node annotation(s) in world_society_service.gd`);
  }
  if (!registryIndexesGuide) {
    gaps.push('docs/REUSE_AND_SSOT_REGISTRY.md does not index subsystems/crafting_and_enchanting.md');
  }
  if (hygieneViolationCount > 0) {
    gaps.push(`${hygieneViolationCount} hygiene violation(s) in crafting/enchanting registry/guide docs`);
  }

  const ok = gaps.length === 0;
  return {
    id: 'crafting_and_enchanting_bridge_coherence',
    category: 'crafting_and_enchanting',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      expectedSolvers: CRAFTING_AND_ENCHANTING_SOLVERS.length,
      libExportsModule,
      missingRustSolvers,
      missingRustJsonEntrypoints: missingRustJsonEntrypoints.map((f) => `${f}_json`),
      rustPanicHits: rustPanicHits.slice(0, 20),
      missingGdextExports: missingGdextExports.map((f) => `${f}_json`),
      missingSocietyWrappers,
      missingSocietyDuckChecks: missingSocietyDuckChecks.map((f) => `${f}_json`),
      missingSocietyFallbacks: missingSocietyFallbacks.map((f) => `_fallback_${f}`),
      staticNodeAnnotations: staticNodeAnnotations.slice(0, 20),
      registryIndexesGuide,
      registryHygiene,
      guideHygiene,
    },
    message: ok
      ? `crafting_and_enchanting.rs (${CRAFTING_AND_ENCHANTING_SOLVERS.length}/3 solvers + 3 JSON entrypoints, exported in lib.rs, 0 unwrap/expect/unsafe/panic!) bridged via 3 #[func] JSON exports in npc_agent_node.rs to duck-typed world_society_service.gd wrappers + fallbacks (0 static Seed*Node); docs/REUSE_AND_SSOT_REGISTRY.md indexes crafting_and_enchanting.md cleanly.`
      : `Crafting and enchanting bridge gap: ${gaps.join('; ')}.`,
  };
}

export function runWorldIntegrationCoherence({ rootDir = REPO_ROOT } = {}) {
  const checks = [
    checkSubbiomeAtlasCoverage(rootDir),
    checkLairCampTemplateCoherence(rootDir),
    checkMonsterAndNpcArmoryCoherence(rootDir),
    checkMotionVariantVfxCoherence(rootDir),
    checkRustGodotAiBridgeCoherence(rootDir),
    checkCharacterDualFaceSsotCoherence(rootDir),
    checkNewContentPacksAudit(rootDir),
    checkSubsystemDocsLinkIntegrity(rootDir),
    checkWorldEventSchedulerBridgeCoherence(rootDir),
    checkExpansionCatalogAndToolMotionCoherence(rootDir),
    checkEcosystemMigrationBridgeCoherence(rootDir),
    checkFactionEconomyBridgeCoherence(rootDir),
    checkWorldQuestsAndDelvesBridgeCoherence(rootDir),
    checkSeasonalWeatherHazardsBridgeCoherence(rootDir),
    checkCraftingAndEnchantingBridgeCoherence(rootDir),
  ];
  const summary = {
    total: checks.length,
    pass: checks.filter((c) => c.status === 'pass').length,
    warn: checks.filter((c) => c.status === 'warn').length,
    fail: checks.filter((c) => c.status === 'fail').length,
    blockingFailures: checks.filter((c) => c.blocking && c.status === 'fail').map((c) => c.id),
  };
  return {
    ok: summary.blockingFailures.length === 0,
    generatedAt: new Date().toISOString(),
    summary,
    checks,
  };
}

function formatTextReport(report) {
  const lines = [
    `World Integration Coherence: ${report.summary.pass}/${report.summary.total} pass, ${report.summary.warn} warn, ${report.summary.fail} fail`,
  ];
  for (const c of report.checks) {
    const tag = c.status.toUpperCase().padEnd(4);
    lines.push(`[${tag}] ${c.id}: ${c.message}`);
  }
  return lines.join('\n');
}

function resolveEntrypoint(arg) {
  if (!arg) return '';
  try {
    return path.resolve(arg);
  } catch {
    return '';
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      json: { type: 'boolean' },
      strict: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log('Usage: node scripts/engineering/check-world-integration-coherence.mjs [--json] [--strict] [--help]');
    return;
  }
  const report = runWorldIntegrationCoherence({ rootDir: REPO_ROOT });
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }
  if (values.strict && !report.ok) {
    process.exitCode = 1;
  }
}

if (resolveEntrypoint(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  main().catch((err) => {
    console.error(`World integration coherence error: ${err?.stack || err}`);
    process.exitCode = 1;
  });
}
