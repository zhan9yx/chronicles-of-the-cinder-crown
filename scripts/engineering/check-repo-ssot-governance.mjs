#!/usr/bin/env node
/**
 * scripts/engineering/check-repo-ssot-governance.mjs
 * Automated Reuse-First & Single Source of Truth (SSOT) Governance Gate.
 *
 * Flags:
 *   --json     Print machine-readable JSON report.
 *   --strict   Exit with code 1 if any blocking check fails.
 *   --sync     Copy canonical data/ mirrors to public/data/ and godot/data/ before verifying.
 *   --help     Show CLI usage.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runAllSpineChecks } from './check-worldgen-spines.mjs';
import { checkCapabilityIndex } from './build-capability-index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const CHARACTER_MIRROR_FILES = Object.freeze([
  'face_profiles.json',
  'body_profiles.json',
  'palette_sets.json',
  'rig_profiles.json',
  'steppe_outfits.json',
  'cultural_wardrobes.json',
  'npc_demographic_rules.v1.json',
]);

export const MOTION_MIRROR_FILES = Object.freeze([
  'archetypes_10.json',
  'clade_dignity_matrix_26.json',
  'motion_templates_72.json',
  'rom_constraints.json',
]);

export const COMPILED_MOTION_MIRROR = Object.freeze({
  source: 'public/data/motion_library/motion_program.v2.json',
  target: 'godot/data/motion_library/motion_program.v2.json',
});

export const WORLDGEN_MIRROR_FILES = Object.freeze([
  'worldgen_tuning.v1.json',
  'span_catalog.v1.json',
]);

export const WORLDGEN_SUBDIR_MIRROR_FILES = Object.freeze([
  'ecology_spawn_pools.v1.json',
  'urban_block_templates.v1.json',
  'settlement_layout_variants.v1.json',
  'monster_lair_templates.v1.json',
  'modular_snap_kits.v1.json',
]);

export const EFFECTS_MIRROR_FILES = Object.freeze([
  'status_effects.v1.json',
  'chemistry_reactions.v1.json',
  'state_vfx_rules.v1.json',
]);

export const MATTER_MIRROR_FILES = Object.freeze([
  'matter_materials.v1.json',
  'vessel_recipes.v1.json',
]);

export const HYGIENE_SCAN_FILES = Object.freeze([
  'docs/REUSE_AND_SSOT_REGISTRY.md',
  'scripts/engineering/check-repo-ssot-governance.mjs',
  'scripts/engineering/check-production-debt.mjs',
  'src/engine/KinematicCombatAndSpellVfx3D.js',
  'src/dev/combatVfxLabApp.js',
  'combat-vfx-lab.html',
  'src/core/creature_motion/MotionProgramRuntime.js',
  'godot/scripts/combat_vfx_actors.gd',
  'godot/scripts/seed_fp_armory.gd',
  'godot/scripts/seed_third_armory.gd',
  'godot/scripts/seed_ammunition.gd',
]);

export const MONOLITH_SCAN_DIRS = Object.freeze([
  { rel: 'godot/scripts', exts: ['.gd'] },
  { rel: 'src/dev/showcase', exts: ['.js', '.mjs'] },
  { rel: 'src/engine', exts: ['.js', '.mjs'] },
  { rel: 'src/core/creature_motion', exts: ['.js', '.mjs'] },
]);

export const MONOLITH_LOC_THRESHOLD = 3000;

const SPACED_MIDDOT_RE = new RegExp(' \\u00b7 ', 'g');
const EMOJI_RE = /\p{Extended_Pictographic}/gu;

export function sha256Hex(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function stripLineComments(source, lang = 'js') {
  const lines = String(source || '').split(/\r?\n/);
  const cleaned = [];
  let inBlock = false;
  for (const line of lines) {
    if (lang === 'gd') {
      const idx = line.indexOf('#');
      cleaned.push(idx >= 0 ? line.slice(0, idx) : line);
      continue;
    }
    let out = line;
    if (inBlock) {
      const end = out.indexOf('*/');
      if (end < 0) {
        cleaned.push('');
        continue;
      }
      out = out.slice(end + 2);
      inBlock = false;
    }
    const blockStart = out.indexOf('/*');
    if (blockStart >= 0) {
      const blockEnd = out.indexOf('*/', blockStart + 2);
      if (blockEnd >= 0) {
        out = out.slice(0, blockStart) + out.slice(blockEnd + 2);
      } else {
        out = out.slice(0, blockStart);
        inBlock = true;
      }
    }
    const slashIdx = out.indexOf('//');
    if (slashIdx >= 0) {
      const before = out.slice(0, slashIdx);
      const quoteCount = (before.match(/["'`]/g) || []).length;
      if (quoteCount % 2 === 0) {
        out = before;
      }
    }
    cleaned.push(out);
  }
  return cleaned.join('\n');
}

export function findHygieneIssues(text) {
  const middotMatches = String(text || '').match(SPACED_MIDDOT_RE) || [];
  const emojiRaw = String(text || '').match(EMOJI_RE) || [];
  // Ignore copyright/registered/trademark/symbols that match Extended_Pictographic only as text
  const emojiMatches = emojiRaw.filter((ch) => {
    const cp = ch.codePointAt(0);
    return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
  });
  return {
    spacedMiddotCount: middotMatches.length,
    emojiCount: emojiMatches.length,
    emojiSamples: [...new Set(emojiMatches)].slice(0, 6),
  };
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

export function buildMirrorSpecs() {
  const specs = [];
  for (const file of CHARACTER_MIRROR_FILES) {
    specs.push({
      group: 'characters',
      source: `data/characters/${file}`,
      target: `godot/data/characters/${file}`,
    });
  }
  for (const file of MOTION_MIRROR_FILES) {
    specs.push({
      group: 'motion_library',
      source: `data/motion_library/${file}`,
      target: `public/data/motion_library/${file}`,
    });
    specs.push({
      group: 'motion_library',
      source: `data/motion_library/${file}`,
      target: `godot/data/motion_library/${file}`,
    });
  }
  specs.push({
    group: 'motion_program_v2',
    source: COMPILED_MOTION_MIRROR.source,
    target: COMPILED_MOTION_MIRROR.target,
  });
  for (const file of WORLDGEN_MIRROR_FILES) {
    specs.push({
      group: 'worldgen',
      source: `data/worldgen/${file}`,
      target: `godot/data/${file}`,
    });
  }
  for (const file of WORLDGEN_SUBDIR_MIRROR_FILES) {
    specs.push({
      group: 'worldgen_ecology',
      source: `data/worldgen/${file}`,
      target: `godot/data/worldgen/${file}`,
    });
  }
  for (const file of EFFECTS_MIRROR_FILES) {
    specs.push({
      group: 'effects',
      source: `data/effects/${file}`,
      target: `godot/data/effects/${file}`,
    });
  }
  for (const file of MATTER_MIRROR_FILES) {
    specs.push({
      group: 'matter',
      source: `data/matter/${file}`,
      target: `godot/data/matter/${file}`,
    });
  }
  return specs;
}

export function syncDataMirrors(rootDir = REPO_ROOT, specs = buildMirrorSpecs()) {
  const synced = [];
  const skipped = [];
  for (const spec of specs) {
    const srcAbs = path.join(rootDir, spec.source);
    const dstAbs = path.join(rootDir, spec.target);
    if (!fs.existsSync(srcAbs)) {
      skipped.push({ ...spec, reason: 'missing_source' });
      continue;
    }
    const srcBytes = fs.readFileSync(srcAbs);
    const dstExists = fs.existsSync(dstAbs);
    if (dstExists && fs.readFileSync(dstAbs).equals(srcBytes)) {
      continue;
    }
    fs.mkdirSync(path.dirname(dstAbs), { recursive: true });
    fs.writeFileSync(dstAbs, srcBytes);
    synced.push({
      group: spec.group,
      source: spec.source,
      target: spec.target,
      bytes: srcBytes.length,
      sha256: sha256Hex(srcBytes),
    });
  }
  return { synced, skipped };
}

export function checkMirrorParity(rootDir = REPO_ROOT, specs = buildMirrorSpecs()) {
  const drifts = [];
  const checked = [];
  for (const spec of specs) {
    const srcAbs = path.join(rootDir, spec.source);
    const dstAbs = path.join(rootDir, spec.target);
    if (!fs.existsSync(srcAbs)) {
      drifts.push({ ...spec, reason: 'missing_source' });
      continue;
    }
    if (!fs.existsSync(dstAbs)) {
      drifts.push({ ...spec, reason: 'missing_target' });
      continue;
    }
    const srcBytes = fs.readFileSync(srcAbs);
    const dstBytes = fs.readFileSync(dstAbs);
    const srcSha = sha256Hex(srcBytes);
    const dstSha = sha256Hex(dstBytes);
    const equal = srcBytes.equals(dstBytes);
    checked.push({ ...spec, equal, srcSha, dstSha, srcLen: srcBytes.length, dstLen: dstBytes.length });
    if (!equal) {
      drifts.push({
        ...spec,
        reason: 'byte_mismatch',
        srcSha,
        dstSha,
        srcBytes: srcBytes.length,
        dstBytes: dstBytes.length,
      });
    }
  }
  return {
    id: 'data_mirror_parity',
    category: 'parity',
    status: drifts.length === 0 ? 'pass' : 'fail',
    blocking: true,
    checkedCount: checked.length,
    drifts,
    message:
      drifts.length === 0
        ? `All ${checked.length}/${specs.length} data mirror pairs are byte-identical.`
        : `${drifts.length} data mirror drift(s) detected: ${drifts.map((d) => `${d.target} (${d.reason})`).join(', ')}. Run with --sync to mirror canonical data/.`,
  };
}

export function checkArmorySocketConsumption(rootDir = REPO_ROOT) {
  const armoryPath = path.join(rootDir, 'godot/data/armory_v1.json');
  const consumerFiles = [
    'godot/scripts/seed_fp_armory.gd',
    'godot/scripts/seed_third_armory.gd',
    'godot/scripts/seed_armory.gd',
  ];
  if (!fs.existsSync(armoryPath)) {
    return {
      id: 'armory_socket_consumption',
      category: 'reuse',
      status: 'fail',
      blocking: true,
      message: 'Missing godot/data/armory_v1.json.',
      details: {},
    };
  }
  const armoryJson = JSON.parse(fs.readFileSync(armoryPath, 'utf8'));
  const entries = Array.isArray(armoryJson.entries)
    ? armoryJson.entries
    : Object.values(armoryJson.entries || {});
  const withGrip = entries.filter((e) => e && e.grip_m).length;
  const withTip = entries.filter((e) => e && e.tip_m).length;
  const withAxis = entries.filter((e) => e && e.axis_m).length;

  const gripRefs = {};
  const tipRefs = {};
  let totalGripRefs = 0;
  let totalTipRefs = 0;
  for (const rel of consumerFiles) {
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) continue;
    const code = stripLineComments(fs.readFileSync(abs, 'utf8'), 'gd');
    const gCount = (code.match(/grip_m/g) || []).length;
    const tCount = (code.match(/tip_m/g) || []).length;
    gripRefs[rel] = gCount;
    tipRefs[rel] = tCount;
    totalGripRefs += gCount;
    totalTipRefs += tCount;
  }

  const ok = entries.length > 0 && withGrip === entries.length && withTip === entries.length && totalGripRefs > 0 && totalTipRefs > 0;
  const gaps = [];
  if (withGrip < entries.length) gaps.push(`armory_v1 grip_m ${withGrip}/${entries.length}`);
  if (withTip < entries.length) gaps.push(`armory_v1 tip_m ${withTip}/${entries.length}`);
  if (totalGripRefs === 0) gaps.push('0 grip_m references in Godot armory scripts');
  if (totalTipRefs === 0) gaps.push('0 tip_m references in Godot armory scripts');

  return {
    id: 'armory_socket_consumption',
    category: 'reuse',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      entryCount: entries.length,
      withGrip,
      withTip,
      withAxis,
      gripRefs,
      tipRefs,
    },
    message: ok
      ? `armory_v1.json (${entries.length} entries) sockets grip_m (${totalGripRefs} refs) and tip_m (${totalTipRefs} refs) consumed.`
      : `Armory socket wiring gap: ${gaps.join('; ')}.`,
  };
}

export function checkAmmunitionRibbonReuse(rootDir = REPO_ROOT) {
  const ammoRel = 'godot/scripts/seed_ammunition.gd';
  const shaderRel = 'godot/shaders/seed_vfx_beam_bolt.gdshader';
  const ammoAbs = path.join(rootDir, ammoRel);
  const shaderExists = fs.existsSync(path.join(rootDir, shaderRel));
  if (!fs.existsSync(ammoAbs)) {
    return {
      id: 'ammunition_ribbon_reuse',
      category: 'anti_duplication',
      status: 'warn',
      blocking: false,
      details: { shaderExists, ammoExists: false },
      message: `${ammoRel} not found.`,
    };
  }
  const code = stripLineComments(fs.readFileSync(ammoAbs, 'utf8'), 'gd');
  const ribbonStdMat = /_get_ribbon_material[\s\S]{0,220}StandardMaterial3D\.new\(\)/.test(code) ||
    /StandardMaterial3D\.new\(\)/.test(code);
  const usesBeamShader = code.includes('seed_vfx_beam_bolt.gdshader') || code.includes('ShaderMaterial');

  if (shaderExists && ribbonStdMat) {
    return {
      id: 'ammunition_ribbon_reuse',
      category: 'anti_duplication',
      status: 'fail',
      blocking: true,
      details: { shaderExists, ribbonStdMat, usesBeamShader },
      message: `${ammoRel} still creates duplicate StandardMaterial3D ribbon(s) while ${shaderRel} exists.`,
    };
  }
  if (!shaderExists && ribbonStdMat) {
    return {
      id: 'ammunition_ribbon_reuse',
      category: 'anti_duplication',
      status: 'warn',
      blocking: false,
      details: { shaderExists, ribbonStdMat, usesBeamShader },
      message: `${ammoRel} uses StandardMaterial3D ribbons (${shaderRel} not yet present to migrate onto).`,
    };
  }
  return {
    id: 'ammunition_ribbon_reuse',
    category: 'anti_duplication',
    status: 'pass',
    blocking: true,
    details: { shaderExists, ribbonStdMat, usesBeamShader },
    message: `${ammoRel} does not duplicate StandardMaterial3D ribbons.`,
  };
}

export function checkNoParticleProcessMaterial(rootDir = REPO_ROOT) {
  const gdDir = path.join(rootDir, 'godot/scripts');
  const files = listFilesRecursive(gdDir, ['.gd']);
  const hits = [];
  for (const abs of files) {
    const code = stripLineComments(fs.readFileSync(abs, 'utf8'), 'gd');
    const lines = code.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (line.includes('ParticleProcessMaterial')) {
        hits.push({ file: path.relative(rootDir, abs).replace(/\\/g, '/'), line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'zero_particle_process_material',
    category: 'anti_duplication',
    status: hits.length === 0 ? 'pass' : 'fail',
    blocking: true,
    details: { scannedFiles: files.length, hits },
    message:
      hits.length === 0
        ? `0 ParticleProcessMaterial references across ${files.length} GDScript files.`
        : `${hits.length} ParticleProcessMaterial code reference(s) found in: ${[...new Set(hits.map((h) => h.file))].join(', ')}.`,
  };
}

export function checkNoMonsterAiInWorldLife(rootDir = REPO_ROOT) {
  const rel = 'rust/seed_core/src/world_life.rs';
  const abs = path.join(rootDir, rel);
  if (!fs.existsSync(abs)) {
    return {
      id: 'zero_monster_ai_in_world_life',
      category: 'anti_duplication',
      status: 'warn',
      blocking: false,
      details: { exists: false },
      message: `${rel} not found.`,
    };
  }
  const code = stripLineComments(fs.readFileSync(abs, 'utf8'), 'rs');
  const monsterAiRe = /\b(struct|enum|fn)\s+[A-Za-z0-9_]*(MonsterAi|GoblinAi|BoarAi|WolfAi|EnemyAi|CreatureCombatAi|AggroState|MonsterBrain)[A-Za-z0-9_]*\b/g;
  const matches = code.match(monsterAiRe) || [];
  return {
    id: 'zero_monster_ai_in_world_life',
    category: 'anti_duplication',
    status: matches.length === 0 ? 'pass' : 'fail',
    blocking: true,
    details: { matches },
    message:
      matches.length === 0
        ? `0 monster AI symbols found in ${rel} (AI lives in ecology_ai.rs / SeedNpcAgentNode).`
        : `Monster AI symbol(s) leaked into ${rel}: ${matches.join(', ')}.`,
  };
}

export function checkFaunaPackAntiDuplication(rootDir = REPO_ROOT) {
  const faunaDir = path.join(rootDir, 'src/content/packs/fauna');
  const files = listFilesRecursive(faunaDir, ['.js', '.mjs']);
  const hits = [];
  const pattern = /_apply[A-Za-z0-9_]*BotwClip|\bHIGH_TIER_VARIANTS\b/;
  for (const abs of files) {
    const raw = fs.readFileSync(abs, 'utf8');
    if (!pattern.test(raw)) continue;
    const code = stripLineComments(raw, 'js');
    const match = code.match(pattern);
    if (match) {
      hits.push({ file: path.relative(rootDir, abs).replace(/\\/g, '/'), symbol: match[0] });
    }
  }
  return {
    id: 'fauna_pack_anti_duplication',
    category: 'anti_duplication',
    status: hits.length === 0 ? 'pass' : 'fail',
    blocking: true,
    details: { scannedFiles: files.length, hits },
    message:
      hits.length === 0
        ? `0 _apply*BotwClip or HIGH_TIER_VARIANTS across ${files.length} fauna pack files.`
        : `Deprecated fauna override(s) detected: ${hits.map((h) => `${h.file} (${h.symbol})`).join(', ')}.`,
  };
}

export async function checkV2ActionVocabAlignment(rootDir = REPO_ROOT) {
  const runtimePath = path.join(rootDir, 'src/core/creature_motion/MotionProgramRuntime.js');
  const vocabPath = path.join(rootDir, 'src/core/creature_motion/CreatureVocabulary.js');
  if (!fs.existsSync(runtimePath) || !fs.existsSync(vocabPath)) {
    return {
      id: 'v2_action_vocab_alignment',
      category: 'parity',
      status: 'warn',
      blocking: false,
      message: 'MotionProgramRuntime.js or CreatureVocabulary.js missing.',
      details: {},
    };
  }
  const runtimeMod = await import(pathToFileURL(runtimePath).href);
  const vocabMod = await import(pathToFileURL(vocabPath).href);
  const runtimeActions = [...(runtimeMod.V2_MIGRATED_ACTIVITIES || [])];
  const rawVocab = vocabMod.creatureVocabulary?.v2MigratedActions;
  const vocabActions = Array.isArray(rawVocab)
    ? [...rawVocab]
    : Array.isArray(rawVocab?.canonical)
      ? [...rawVocab.canonical]
      : [];
  const runtimeSet = new Set(runtimeActions);
  const vocabSet = new Set(vocabActions);
  const missingInVocab = runtimeActions.filter((a) => !vocabSet.has(a));
  const missingInRuntime = vocabActions.filter((a) => !runtimeSet.has(a));
  const aligned = runtimeActions.length > 0 && missingInVocab.length === 0 && missingInRuntime.length === 0;
  return {
    id: 'v2_action_vocab_alignment',
    category: 'parity',
    status: aligned ? 'pass' : 'fail',
    blocking: true,
    details: {
      runtimeCount: runtimeActions.length,
      vocabCount: vocabActions.length,
      missingInVocab,
      missingInRuntime,
    },
    message: aligned
      ? `V2 migrated actions aligned 1:1 (${runtimeActions.length}/${vocabActions.length}).`
      : `V2 action drift: missingInVocab=[${missingInVocab.join(',')}], missingInRuntime=[${missingInRuntime.join(',')}].`,
  };
}

export function checkTextHygiene(rootDir = REPO_ROOT, relFiles = HYGIENE_SCAN_FILES) {
  const issues = [];
  let scannedCount = 0;
  for (const rel of relFiles) {
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) continue;
    scannedCount++;
    const text = fs.readFileSync(abs, 'utf8');
    const found = findHygieneIssues(text);
    if (found.spacedMiddotCount > 0 || found.emojiCount > 0) {
      issues.push({ file: rel, ...found });
    }
  }
  return {
    id: 'text_hygiene',
    category: 'hygiene',
    status: issues.length === 0 ? 'pass' : 'fail',
    blocking: true,
    details: { scannedCount, issues },
    message:
      issues.length === 0
        ? `0 spaced middots and 0 Unicode emoji across ${scannedCount} core governance/combat/motion files.`
        : `Hygiene issue(s) in: ${issues.map((i) => `${i.file} (middot=${i.spacedMiddotCount}, emoji=${i.emojiCount})`).join(', ')}.`,
  };
}

export function collectTelemetry(rootDir = REPO_ROOT) {
  const monoliths = [];
  const helperOrigins = new Map();

  for (const dirSpec of MONOLITH_SCAN_DIRS) {
    const absDir = path.join(rootDir, dirSpec.rel);
    const files = listFilesRecursive(absDir, dirSpec.exts);
    for (const abs of files) {
      const content = fs.readFileSync(abs, 'utf8');
      const lines = content.split(/\r?\n/);
      const rel = path.relative(rootDir, abs).replace(/\\/g, '/');
      if (lines.length > MONOLITH_LOC_THRESHOLD) {
        monoliths.push({ file: rel, loc: lines.length });
      }
      if (rel.startsWith('src/dev/showcase/') || rel.startsWith('godot/scripts/')) {
        const re = rel.endsWith('.gd')
          ? /^func\s+(_?[a-z][a-z0-9_]{12,})\s*\(/gm
          : /^(?:export\s+)?function\s+([a-zA-Z_][a-zA-Z0-9_]{12,})\s*\(/gm;
        let match;
        while ((match = re.exec(content)) !== null) {
          const fnName = match[1];
          // Skip common Godot lifecycle hooks and trivial helpers
          if (/^(_ready|_process|_physics_process|_exit_tree|_enter_tree|_unhandled_input)$/.test(fnName)) continue;
          if (!helperOrigins.has(fnName)) helperOrigins.set(fnName, new Set());
          helperOrigins.get(fnName).add(rel);
        }
      }
    }
  }

  monoliths.sort((a, b) => b.loc - a.loc);
  const duplicateHelpers = [];
  for (const [name, set] of helperOrigins.entries()) {
    if (set.size >= 2) {
      duplicateHelpers.push({ name, files: [...set].sort() });
    }
  }
  duplicateHelpers.sort((a, b) => b.files.length - a.files.length || a.name.localeCompare(b.name));

  // Report scratch/dev scripts that may be stale
  const staleScriptCandidates = [];
  for (const relDir of ['scripts/scratch', 'scripts/dev']) {
    const absDir = path.join(rootDir, relDir);
    for (const abs of listFilesRecursive(absDir, ['.js', '.mjs', '.py', '.sh'])) {
      staleScriptCandidates.push(path.relative(rootDir, abs).replace(/\\/g, '/'));
    }
  }

  return {
    monolithThresholdLoc: MONOLITH_LOC_THRESHOLD,
    monolithCount: monoliths.length,
    monoliths,
    duplicateHelperCount: duplicateHelpers.length,
    duplicateHelpers: duplicateHelpers.slice(0, 40),
    staleScriptCandidates,
  };
}

export function checkWorldgenSpinesRatchet(rootDir = REPO_ROOT) {
  const report = runAllSpineChecks(rootDir);
  const summaryPairs = Object.entries(report.countsByRule || {})
    .map(([k, v]) => `${k}=${v}`)
    .join(' ');
  const strictFail = report.totalViolations > 0;
  return {
    id: 'worldgen_spines_ratchet',
    category: 'worldgen_spines',
    status: strictFail ? 'fail' : 'pass',
    blocking: strictFail,
    details: {
      mode: 'strict',
      totalViolations: report.totalViolations,
      countsByRule: report.countsByRule,
    },
    message: strictFail
      ? `Worldgen spines strict check failed (total=${report.totalViolations}): ${summaryPairs}`
      : `Worldgen spines strict check passed (0 violations): ${summaryPairs}`,
  };
}

export async function runSsotGovernance({ rootDir = REPO_ROOT, sync = false } = {}) {
  const syncResult = sync ? syncDataMirrors(rootDir) : null;
  const checks = [
    checkMirrorParity(rootDir),
    checkArmorySocketConsumption(rootDir),
    checkAmmunitionRibbonReuse(rootDir),
    checkNoParticleProcessMaterial(rootDir),
    checkNoMonsterAiInWorldLife(rootDir),
    checkFaunaPackAntiDuplication(rootDir),
    await checkV2ActionVocabAlignment(rootDir),
    checkTextHygiene(rootDir),
    checkWorldgenSpinesRatchet(rootDir),
    checkCapabilityIndex(rootDir),
  ];
  const telemetry = collectTelemetry(rootDir);
  const summary = {
    total: checks.length,
    pass: checks.filter((c) => c.status === 'pass').length,
    warn: checks.filter((c) => c.status === 'warn').length,
    fail: checks.filter((c) => c.status === 'fail').length,
    blockingFailures: checks.filter((c) => c.blocking && c.status === 'fail').map((c) => c.id),
    monolithCount: telemetry.monolithCount,
    duplicateHelperCount: telemetry.duplicateHelperCount,
  };
  return {
    ok: summary.blockingFailures.length === 0,
    generatedAt: new Date().toISOString(),
    syncResult,
    summary,
    checks,
    telemetry,
  };
}

function formatTextReport(report) {
  const lines = [
    `SSOT Governance: ${report.summary.pass} pass, ${report.summary.warn} warn, ${report.summary.fail} fail`,
  ];
  if (report.syncResult) {
    lines.push(`Synced mirrors: ${report.syncResult.synced.length} (skipped: ${report.syncResult.skipped.length})`);
  }
  for (const c of report.checks) {
    const tag = c.status.toUpperCase().padEnd(4);
    lines.push(`[${tag}] ${c.id}: ${c.message}`);
  }
  lines.push(
    `[INFO] Telemetry: ${report.telemetry.monolithCount} file(s) > ${report.telemetry.monolithThresholdLoc} LOC, ${report.telemetry.duplicateHelperCount} duplicate helper name(s), ${report.telemetry.staleScriptCandidates.length} scratch/dev script candidate(s).`
  );
  return lines.join('\n');
}

async function main() {
  const { values } = parseArgs({
    options: {
      json: { type: 'boolean' },
      strict: { type: 'boolean' },
      sync: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      'Usage: npm run eng:ssot-governance -- [--json] [--strict] [--sync] [--help]'
    );
    return;
  }
  const report = await runSsotGovernance({ rootDir: REPO_ROOT, sync: Boolean(values.sync) });
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }
  if (values.strict && !report.ok) {
    process.exitCode = 1;
  }
}

if (resolveEntrypoint(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`SSOT governance error: ${err?.stack || err}`);
    process.exitCode = 1;
  });
}

function resolveEntrypoint(arg) {
  if (!arg) return '';
  try {
    return path.resolve(arg);
  } catch {
    return '';
  }
}
