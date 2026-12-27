import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  EXPECTED_ATLAS_BELT_COUNT,
  EXPECTED_AUDIO_CUE_ID_COUNT,
  EXPECTED_ELEMENTAL_FAMILY_COUNT,
  EXPECTED_MONSTER_CAMP_TEMPLATE_COUNT,
  EXPECTED_MONSTER_WEAPON_VARIANT_COUNT,
  EXPECTED_RACE_COUNT,
  EXPECTED_SUB_BIOME_COUNT,
  EXPECTED_WEAPON_INTENT_CUE_COUNT,
  STUDIO_PARTS_MAX_BYTES,
  checkMonsterAndNpcArmoryCoherence,
  checkNewContentPacksAudit,
  checkRustGodotAiBridgeCoherence,
  checkSubsystemDocsLinkIntegrity,
  runWorldIntegrationCoherence,
} from '../scripts/engineering/check-world-integration-coherence.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXPECTED_CHECK_IDS = [
  'subbiome_atlas_coverage',
  'lair_camp_template_coherence',
  'monster_and_npc_armory_coherence',
  'motion_variant_vfx_coherence',
  'rust_godot_ai_bridge_coherence',
  'character_dual_face_ssot_coherence',
  'new_content_packs_audit',
  'subsystem_docs_link_integrity',
];

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

test('runWorldIntegrationCoherence passes all 8 cross-subsystem checks via imported API', () => {
  const report = runWorldIntegrationCoherence({ rootDir: REPO_ROOT });
  assert.equal(report.ok, true, `Expected ok=true, got failures: ${JSON.stringify(report.summary.blockingFailures)}`);
  assert.equal(report.summary.total, 8);
  assert.equal(report.summary.pass, 8);
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.warn, 0);
  assert.deepEqual(report.summary.blockingFailures, []);
  assert.deepEqual(report.checks.map((c) => c.id), EXPECTED_CHECK_IDS);

  const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
  for (const id of EXPECTED_CHECK_IDS) {
    assert.equal(byId[id].status, 'pass', `${id} failed: ${byId[id].message}`);
    assert.equal(byId[id].blocking, true);
  }

  assert.equal(byId.subbiome_atlas_coverage.details.atlasBeltCount, EXPECTED_ATLAS_BELT_COUNT);
  assert.equal(byId.subbiome_atlas_coverage.details.subBiomeCount, EXPECTED_SUB_BIOME_COUNT);
  assert.equal(byId.subbiome_atlas_coverage.details.lightingMoodCount, EXPECTED_SUB_BIOME_COUNT);
  assert.deepEqual(byId.subbiome_atlas_coverage.details.unmappedBelts, []);
  assert.deepEqual(byId.subbiome_atlas_coverage.details.missingLightingMoods, []);
  assert.deepEqual(byId.subbiome_atlas_coverage.details.missingAssets, []);

  assert.equal(byId.lair_camp_template_coherence.details.campTemplateCount, EXPECTED_MONSTER_CAMP_TEMPLATE_COUNT);
  assert.equal(byId.lair_camp_template_coherence.details.ecoParityDigestsMatch, true);
  assert.deepEqual(byId.lair_camp_template_coherence.details.missingStreamHooks, []);

  assert.ok(byId.monster_and_npc_armory_coherence.details.totalUniqueReferencedWeapons > 0);
  assert.deepEqual(byId.monster_and_npc_armory_coherence.details.missingWeapons, []);
  assert.deepEqual(byId.monster_and_npc_armory_coherence.details.invalidSockets, []);

  assert.equal(byId.motion_variant_vfx_coherence.details.combatSetsMirrorEqual, true);
  assert.equal(byId.motion_variant_vfx_coherence.details.monsterWeaponVariants.length, EXPECTED_MONSTER_WEAPON_VARIANT_COUNT);
  assert.equal(byId.motion_variant_vfx_coherence.details.weaponIntentCueCount, EXPECTED_WEAPON_INTENT_CUE_COUNT);
  assert.equal(byId.motion_variant_vfx_coherence.details.elementalFamilyCount, EXPECTED_ELEMENTAL_FAMILY_COUNT);
  assert.equal(byId.motion_variant_vfx_coherence.details.audioCueIdCount, EXPECTED_AUDIO_CUE_ID_COUNT);

  assert.equal(byId.rust_godot_ai_bridge_coherence.details.hasCollectiveCampFn, true);
  assert.deepEqual(byId.rust_godot_ai_bridge_coherence.details.missingSolvers, []);
  assert.deepEqual(byId.rust_godot_ai_bridge_coherence.details.rustPanicHits, []);
  assert.equal(byId.rust_godot_ai_bridge_coherence.details.worldLifeCheckStatus, 'pass');
  assert.deepEqual(byId.rust_godot_ai_bridge_coherence.details.staticNodeAnnotations, []);

  assert.equal(byId.character_dual_face_ssot_coherence.details.faceProfilesMirrorEqual, true);
  assert.equal(byId.character_dual_face_ssot_coherence.details.raceCount, EXPECTED_RACE_COUNT);
  assert.ok(byId.character_dual_face_ssot_coherence.details.studioPartsBytes < STUDIO_PARTS_MAX_BYTES);
  assert.equal(
    byId.character_dual_face_ssot_coherence.details.sculptedC3MarkPatchCount,
    byId.character_dual_face_ssot_coherence.details.planarNoirMarkPatchCount
  );
  assert.deepEqual(byId.character_dual_face_ssot_coherence.details.missingWave3bModules, []);

  assert.ok(byId.new_content_packs_audit.details.linkedPackCount >= 22);
  assert.deepEqual(byId.new_content_packs_audit.details.threeImportHits, []);
  assert.deepEqual(byId.new_content_packs_audit.details.matteVoxelHits, []);

  assert.ok(byId.subsystem_docs_link_integrity.details.scannedDocCount >= 7);
  assert.deepEqual(byId.subsystem_docs_link_integrity.details.brokenLinks, []);
  assert.deepEqual(byId.subsystem_docs_link_integrity.details.hygieneIssues, []);
});

test('CLI --json --strict, --strict, and --help exit 0 with valid output and zero hygiene issues', () => {
  const jsonRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--json', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(jsonRun.status, 0, `Unexpected exit ${jsonRun.status}: ${jsonRun.stderr}\n${jsonRun.stdout}`);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.summary.total, 8);
  assert.equal(parsed.summary.pass, 8);
  assert.equal(parsed.summary.fail, 0);
  const jsonHygiene = findHygieneIssues(jsonRun.stdout);
  assert.equal(jsonHygiene.spacedMiddotCount, 0);
  assert.equal(jsonHygiene.emojiCount, 0);

  const textRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(textRun.status, 0, `Unexpected exit ${textRun.status}: ${textRun.stderr}\n${textRun.stdout}`);
  assert.ok(textRun.stdout.includes('8/8 pass'));
  const textHygiene = findHygieneIssues(textRun.stdout);
  assert.equal(textHygiene.spacedMiddotCount, 0);
  assert.equal(textHygiene.emojiCount, 0);

  const helpRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--help'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(helpRun.status, 0);
  assert.ok(helpRun.stdout.includes('Usage:'));
});

test('new validator script and test file contain zero spaced middots and zero Unicode emoji', () => {
  for (const rel of [
    'scripts/engineering/check-world-integration-coherence.mjs',
    'tests/world-integration-coherence.test.js',
  ]) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = findHygieneIssues(content);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});

test('negative fixtures prove validators catch real cross-subsystem regressions', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'world-coherence-'));
  try {
    // 1. Pack audit ignores comments but catches real three imports & matte_voxel literals
    writeFile(
      tmp,
      'src/content/packs/demo/clean_pack/index.js',
      '// Zero three imports, zero matte_voxel\nexport const REGIONAL_BIOME_LINKS = {};\n'
    );
    assert.equal(checkNewContentPacksAudit(tmp).status, 'pass');

    writeFile(
      tmp,
      'src/content/packs/demo/bad_pack/index.js',
      "import * as THREE from 'three';\nexport const LAIR_TIER_INDEX = { mat: 'matte_voxel' };\n"
    );
    const badPack = checkNewContentPacksAudit(tmp);
    assert.equal(badPack.status, 'fail');
    assert.equal(badPack.details.threeImportHits.length, 1);
    assert.equal(badPack.details.matteVoxelHits.length, 1);

    // 2. Docs integrity catches broken backtick paths and spaced middots
    writeFile(
      tmp,
      'docs/subsystems/sample.md',
      '# Sample\nBroken ref: `godot/scripts/does_not_exist.gd`\nBad \u00b7 dot\n'
    );
    const badDocs = checkSubsystemDocsLinkIntegrity(tmp);
    assert.equal(badDocs.status, 'fail');
    assert.equal(badDocs.details.brokenLinks.length, 1);
    assert.equal(badDocs.details.hygieneIssues.length, 1);

    // 3. Armory check catches missing weapons and inverted bounds
    writeFile(
      tmp,
      'godot/data/armory_v1.json',
      JSON.stringify({
        entries: {
          bad_bounds_wpn: { grip_m: [0, 0.2, 0], bounds_min_m: [1, 0, 0], bounds_max_m: [0, 1, 1] },
        },
      })
    );
    writeFile(
      tmp,
      'godot/scripts/seed_npc_ecology_runtime.gd',
      'const MONSTER_ROLE_WEAPON_PROFILES: Dictionary = {\n\t"goblin": { "T0": {"weapon_id": "bad_bounds_wpn"} },\n}\nconst CAMP_ROLE_SPECIAL_WEAPONS: Dictionary = {\n\t"shaman": { "T0": {"weapon_id": "missing_wpn"} },\n}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/seed_wilderness_composition.gd',
      'const CAMP_ROLE_WEAPON_DEFAULTS: Dictionary = {\n\t"goblin": { "T0": {"weapon_id": "bad_bounds_wpn"} },\n}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/npc_appearance_presenter.gd',
      'const PROFESSION_ARMORY_WEAPONS: Dictionary = {\n\t"guard": {"main_hand": "bad_bounds_wpn"},\n}\n'
    );
    const badArmory = checkMonsterAndNpcArmoryCoherence(tmp);
    assert.equal(badArmory.status, 'fail');
    assert.ok(badArmory.details.missingWeapons.length >= 1);
    assert.ok(badArmory.details.invalidSockets.length >= 1);

    // 4. AI bridge check catches .unwrap() in prod Rust and static Seed*Node type annotations
    writeFile(
      tmp,
      'rust/seed_core/src/ecology_ai.rs',
      'pub fn decide_collective_camp_behavior() { let _x = Some(1).unwrap(); }\n#[cfg(test)]\nmod tests {}\n'
    );
    writeFile(
      tmp,
      'rust/seed_core/src/npc_social_group.rs',
      [
        'pub fn evaluate_social_clusters() {}',
        'pub fn assign_tavern_hearth_seats() {}',
        'pub fn compute_shelter_migration() {}',
        'pub fn compute_raid_civilian_response() {}',
        'pub fn compute_caravan_convoy_slots() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_core/src/world_life.rs',
      'pub struct Worksite {}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      'var _agent: SeedNpcAgentNode = null\n'
    );
    const badAi = checkRustGodotAiBridgeCoherence(tmp);
    assert.equal(badAi.status, 'fail');
    assert.equal(badAi.details.rustPanicHits.length, 1);
    assert.equal(badAi.details.staticNodeAnnotations.length, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
