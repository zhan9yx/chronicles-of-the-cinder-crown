import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  ECOSYSTEM_MIGRATION_SOLVERS,
  checkEcosystemMigrationBridgeCoherence,
  runWorldIntegrationCoherence,
} from '../scripts/engineering/check-world-integration-coherence.mjs';
import { WAVE26_PACKS, buildMergedArmory } from '../scripts/export/sync-wave2-6-armory.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const EPS = 0.000002;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

const WAVE13D_RELIC_IDS = [
  'off_morningstar_dawn_storm_lantern',
  'off_sunken_bell_plague_censer',
  'off_silver_spire_astral_armillary_orb',
  'off_emeraldbough_spirit_bloom_totem',
  'off_copperanvil_deepdelve_miners_lamp',
  'off_drow_abyssal_soul_chalice',
];

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => {
      let inStr = false;
      let quote = '';
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inStr) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) inStr = false;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inStr = true;
          quote = ch;
          continue;
        }
        if (ch === '#') return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function extractConstBlock(source, constName, openChar = '{', closeChar = '}') {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\${openChar}`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = startIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(startIdx, i + 1);
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inStr = false;
  let inTriple = false;
  let quote = '';
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        i += 2;
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      line += 1;
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ open: ch, expect: pairs[ch], line });
    } else if (ch === ')' || ch === ']' || ch === '}') {
      const top = stack.pop();
      assert.ok(
        top && ch === top.expect,
        `${relPath}:${line} unbalanced '${ch}' (expected '${top?.expect ?? 'none'}' from line ${top?.line ?? '?'})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function checkNoDuplicateTopLevelFunctions(source, relPath) {
  const seen = new Map();
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!m) continue;
    const fn = m[1];
    assert.ok(!seen.has(fn), `${relPath}:${i + 1} duplicate top-level func ${fn} (previously line ${seen.get(fn)})`);
    seen.set(fn, i + 1);
  }
}

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

test('1. armory_v1.json expands reproducibly with all 6 Wave 13D-1 off-hand relics', () => {
  const armoryPath = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
  const currentText = fs.readFileSync(armoryPath, 'utf8');
  const existingArmory = JSON.parse(currentText);
  const wave26Ids = new Set(WAVE26_PACKS.flatMap((p) => p.entries.map((e) => e.id)));
  const expectedPreserved = Object.keys(existingArmory.entries).filter((id) => !wave26Ids.has(id)).length;
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath });
  const expectedAdded = WAVE26_PACKS.reduce((sum, p) => sum + p.expectedCount, 0);
  const expectedTotal = preservedCount + expectedAdded;
  assert.equal(currentText, `${JSON.stringify(armory, null, 2)}\n`);
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.ok(preservedCount >= 190, `Expected at least 190 preserved entries, got ${preservedCount}`);
  assert.equal(preservedCount, expectedPreserved);
  assert.ok(expectedAdded >= 98, `Expected at least 98 synced entries, got ${expectedAdded}`);
  assert.equal(addedCount, expectedAdded);
  assert.equal(armory.count, expectedTotal);

  const keys = Object.keys(armory.entries);
  assert.equal(keys.length, expectedTotal);
  assert.deepEqual(
    keys,
    [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  );

  const relicPack = WAVE26_PACKS.find((p) => p.packId === 'pack_enchanted_relics_and_lanterns');
  assert.ok(relicPack, 'WAVE26_PACKS missing pack_enchanted_relics_and_lanterns');
  assert.equal(relicPack.expectedCount, 6);
  assert.equal(relicPack.entries.length, 6);

  for (const id of WAVE13D_RELIC_IDS) {
    const entry = armory.entries[id];
    assert.ok(entry, `Missing ${id} in armory_v1.json`);
    assert.equal(entry.pack_id, 'pack_enchanted_relics_and_lanterns');
    assert.equal(entry.kind, 'shield');
    assert.equal(entry.combat_set, 'sword_shield');
    assert.equal(entry.hand, 'offhand');
    assert.equal(entry.primary_side, 'left');
    assert.equal(entry.glb_path, `res://assets/catalog/${id}.glb`);
    assert.ok(Array.isArray(entry.grip_m) && entry.grip_m.length === 3 && entry.grip_m.every(Number.isFinite));
    assert.ok(Array.isArray(entry.tip_m) && entry.tip_m.length === 3 && entry.tip_m.every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(...entry.axis_m) - 1) < EPS);
    assert.ok(Math.abs(Math.hypot(...entry.face_m) - 1) < EPS);
    assert.ok(Math.abs(dot(entry.axis_m, entry.face_m)) < EPS);
    for (let i = 0; i < 3; i += 1) {
      assert.ok(entry.bounds_min_m[i] <= entry.bounds_max_m[i]);
    }
    const hygiene = findHygieneIssues(entry.label);
    assert.equal(hygiene.spacedMiddotCount, 0);
    assert.equal(hygiene.emojiCount, 0);
  }
});

test('2. All 6 Wave 13D-1 off-hand relics are live-wired in npc_appearance_presenter.gd and seed_npc_ecology_runtime.gd', () => {
  const armory = readJson('godot/data/armory_v1.json').entries;
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');

  const relicDictBlock = extractConstBlock(npcSrc, 'REGIONAL_OFFHAND_RELICS', '{', '}');
  const npcProfBlock = extractConstBlock(npcSrc, 'PROFESSION_ARMORY_WEAPONS', '{', '}');
  const ecoLoadoutsBlock = extractConstBlock(ecoSrc, 'REGIONAL_OFFHAND_RELIC_LOADOUTS', '{', '}');

  assert.ok(npcSrc.includes('static func resolve_regional_offhand_relic('));
  assert.ok(npcSrc.includes('resolve_regional_offhand_relic("morningstar") if weapon_slot == "off_hand" else "c6_mhg_wep_lantern_shark_staff"'));
  assert.ok(ecoSrc.includes('static func resolve_regional_offhand_relic_loadout('));
  assert.ok(ecoSrc.includes('if REGIONAL_OFFHAND_RELIC_LOADOUTS.has(fam_key):'));

  for (const id of WAVE13D_RELIC_IDS) {
    assert.ok(relicDictBlock.includes(`"${id}"`), `REGIONAL_OFFHAND_RELICS missing ${id}`);
    assert.ok(npcProfBlock.includes(`"${id}"`), `PROFESSION_ARMORY_WEAPONS missing ${id}`);
    assert.ok(ecoLoadoutsBlock.includes(`"${id}"`), `REGIONAL_OFFHAND_RELIC_LOADOUTS missing ${id}`);
  }

  for (const role of ['gatewatch_scout', 'plague_friar', 'astromancer', 'deep_delver', 'drow_arcanist', 'astral_sage', 'void_warlock', 'druid', 'cleric', 'scout', 'miner']) {
    assert.ok(npcProfBlock.includes(`"${role}":`), `PROFESSION_ARMORY_WEAPONS missing ${role}`);
  }
  for (const archetype of [
    'morningstar_gatewatch_scout',
    'sunken_bell_quarantine_friar',
    'silver_spire_astromancer',
    'silverwoods_circle_druid',
    'copperanvil_tunnel_delver',
    'drow_ritual_arcanist',
    'cinder_cult_ritualist',
  ]) {
    assert.ok(ecoLoadoutsBlock.includes(`"${archetype}":`), `REGIONAL_OFFHAND_RELIC_LOADOUTS missing ${archetype}`);
  }

  const cleanLoadouts = stripGdComments(ecoLoadoutsBlock);
  for (const m of cleanLoadouts.matchAll(/"weapon_id":\s*"([^"]+)",\s*"combat_set":\s*"([^"]+)",\s*"offhand_weapon_id":\s*"([^"]+)"/g)) {
    const [, wid, cs, offId] = m;
    assert.ok(armory[wid], `Missing main-hand weapon ${wid} in armory_v1.json`);
    assert.ok(armory[offId], `Missing off-hand relic ${offId} in armory_v1.json`);
    assert.equal(cs, armory[wid].combat_set, `${wid} combat_set mismatch: ${cs} vs ${armory[wid].combat_set}`);
    assert.equal(armory[offId].hand, 'offhand', `${offId} must have hand == 'offhand'`);
  }

  const cleanNpcProf = stripGdComments(npcProfBlock);
  for (const m of cleanNpcProf.matchAll(/"(?:main_hand|off_hand|spear|tool)":\s*"([^"]+)"/g)) {
    assert.ok(armory[m[1]], `Missing NPC weapon/relic ${m[1]} in armory_v1.json`);
  }
});

test('3. check-world-integration-coherence passes all checks (>= 11) including Check 11 ecosystem_migration_bridge_coherence', () => {
  const report = runWorldIntegrationCoherence({ rootDir: REPO_ROOT });
  assert.equal(report.ok, true, `Blocking failures: ${JSON.stringify(report.summary.blockingFailures)}`);
  assert.ok(report.summary.total >= 11, `Expected at least 11 checks, got ${report.summary.total}`);
  assert.equal(report.summary.pass, report.summary.total);
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.warn, 0);

  const check11 = report.checks.find((c) => c.id === 'ecosystem_migration_bridge_coherence');
  assert.ok(check11, 'Missing Check 11 ecosystem_migration_bridge_coherence');
  assert.equal(check11.status, 'pass');
  assert.equal(check11.blocking, true);
  assert.equal(check11.details.expectedSolvers, ECOSYSTEM_MIGRATION_SOLVERS.length);
  assert.deepEqual(check11.details.missingRustSolvers, []);
  assert.deepEqual(check11.details.rustPanicHits, []);
  assert.deepEqual(check11.details.missingGdextExports, []);
  assert.deepEqual(check11.details.missingSocietyWrappers, []);
  assert.deepEqual(check11.details.missingSocietyDuckChecks, []);
  assert.deepEqual(check11.details.missingSocietyFallbacks, []);
  assert.deepEqual(check11.details.staticNodeAnnotations, []);
  assert.equal(check11.details.registryIndexesGuide, true);

  const cliRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(cliRun.status, 0, cliRun.stderr || cliRun.stdout);
  assert.ok(
    cliRun.stdout.includes(`${report.summary.total}/${report.summary.total} pass`),
    cliRun.stdout
  );

  const jsonRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--json', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(jsonRun.status, 0, jsonRun.stderr || jsonRun.stdout);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.ok(parsed.summary.total >= 11, `Expected at least 11 checks, got ${parsed.summary.total}`);
  assert.equal(parsed.summary.pass, parsed.summary.total);
  assert.equal(parsed.summary.fail, 0);
});

test('4. Check 11 negative fixtures catch Rust panics, missing GDExt exports, missing fallbacks, static Seed*Node, and unindexed docs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wave13e-eco-'));
  try {
    writeFile(
      tmp,
      'rust/seed_core/src/ecosystem_migration.rs',
      'pub fn resolve_diurnal_lair_shift() { let _ = Some(1).unwrap(); }\npub fn resolve_predator_prey_encounter() {}\npub fn step_biome_ecosystem_migration() {}\n'
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      '#[func]\npub fn resolve_diurnal_lair_shift_json(&self) {}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      'var bad: SeedNpcAgentNode = null\nfunc resolve_diurnal_lair_shift():\n\tagent.has_method("resolve_diurnal_lair_shift_json")\n'
    );
    writeFile(tmp, 'docs/REUSE_AND_SSOT_REGISTRY.md', '# Registry\n');
    writeFile(tmp, 'docs/subsystems/ecosystem_foodchain_and_migration_ai.md', '# Guide\n');

    const res = checkEcosystemMigrationBridgeCoherence(tmp);
    assert.equal(res.status, 'fail');
    assert.equal(res.details.rustPanicHits.length, 1);
    assert.deepEqual(res.details.missingGdextExports, [
      'resolve_predator_prey_encounter_json',
      'step_biome_ecosystem_migration_json',
    ]);
    assert.deepEqual(res.details.missingSocietyWrappers, [
      'resolve_predator_prey_encounter',
      'step_biome_ecosystem_migration',
    ]);
    assert.deepEqual(res.details.missingSocietyFallbacks, [
      '_fallback_resolve_diurnal_lair_shift',
      '_fallback_resolve_predator_prey_encounter',
      '_fallback_step_biome_ecosystem_migration',
    ]);
    assert.equal(res.details.staticNodeAnnotations.length, 1);
    assert.equal(res.details.registryIndexesGuide, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('5. Wave 13E touched GDScript, JS, and test files pass hygiene, delimiter, duplicate-func, and Seed*Node checks', () => {
  for (const rel of [
    'godot/scripts/npc_appearance_presenter.gd',
    'godot/scripts/seed_npc_ecology_runtime.gd',
  ]) {
    const src = readText(rel);
    const code = stripGdComments(src);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(code), false, `${rel} contains static Seed*Node annotation`);
    assert.equal(PARTICLE_PROCESS_RE.test(code), false, `${rel} contains ParticleProcessMaterial`);
    checkBalancedDelimiters(src, rel);
    checkNoDuplicateTopLevelFunctions(src, rel);
  }
  for (const rel of [
    'scripts/export/sync-wave2-6-armory.mjs',
    'scripts/engineering/check-world-integration-coherence.mjs',
    'tests/wave13e-armory-and-coherence.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
