/**
 * @file tests/packs/c7/race_facial_expressions.test.js
 * Wave 7 Round C7 Agent 1 Verification Suite for `pack_c7_race_facial_expressions`:
 * 17 Playable Race Facial Expression Metadata, 8-Emotion Parameter Tables, Legacy & C2
 * Alias Resolution (`resolveRaceFacialExpression`), Copy/IP Cleanliness, and Grounded
 * Micro-Voxel Bust Sculptures.
 *
 * Run with:
 *   node --test tests/packs/c7/race_facial_expressions.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  EMOTION_STATE_KEYS,
  PUPIL_SHAPES,
  pack,
  resolveRaceFacialExpression,
} from '../../../src/content/packs/races_classes/race_facial_expressions/index.js';
import { DEFAULT_LEXICON } from '../../../src/i18n/lexicon.js';
import {
  validateAssetPackDescriptor,
  validateBodyProfile,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  RaceAndSubraceBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/races_classes/race_facial_expressions');

const EXPECTED_17_RACE_KEYS = [
  'human',
  'elf',
  'drow',
  'dwarf',
  'duergar',
  'halfling',
  'half_orc',
  'half_elf',
  'gnome',
  'saltcave_gnome',
  'tiefling',
  'dragonborn',
  'clifferry_folk',
  'lampborn',
  'ridgeborn',
  'catfolk',
  'woodland_giant',
];

const EXPECTED_8_EMOTIONS = [
  'calm',
  'joy',
  'anger',
  'surprise',
  'focus',
  'fatigue',
  'talk',
  'hurt',
];

const FORBIDDEN_SMOOTH_WORDS = /\b(sphere|cylinder|cone|torus|capsule|ring|circle)\b/i;

test('1. validateAssetPackDescriptor passes 0 errors and aligns all 17 races with src/i18n/lexicon.js', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_race_facial_expressions');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'races_classes');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...pack.baseClassesUsed], ['RaceAndSubraceBase']);
  assert.equal(pack.entries.length, 17);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(
    pack.entries.map((e) => e.facialExpressionMeta.raceKey),
    EXPECTED_17_RACE_KEYS
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'races_classes');
    assert.equal(entry.category, 'creature');
    assert.ok(entry.id.startsWith('c7_face_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_face_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.i18nKey, `pack.c7.races_classes.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.races_classes.${entry.id}.lore`);
    assert.equal(entry.bounds.min.y, 0);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // Naming & lore gates
    assert.ok(
      /^[\u4e00-\u9fff]{2,6}$/.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2-6 pure Chinese characters`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    // Lexicon key alignment
    const lexKey = entry.facialExpressionMeta.lexiconKey;
    assert.equal(lexKey, `race.${entry.facialExpressionMeta.raceKey}`);
    assert.ok(
      Object.prototype.hasOwnProperty.call(DEFAULT_LEXICON, lexKey),
      `Missing lexicon key "${lexKey}" in src/i18n/lexicon.js`
    );

    const bpVal = validateBodyProfile(entry.creatureMeta.bodyProfile);
    assert.equal(bpVal.ok, true, `${entry.id} BodyProfile failed: ${JSON.stringify(bpVal.errors)}`);
  }

  const registry = new WorldContentRegistry();
  const regReport = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(regReport.registeredCount, 17);
  assert.equal(registry.races.size, 17);
  for (const inst of registry.races.values()) {
    assert.ok(inst instanceof RaceAndSubraceBase);
  }
});

test('2. auditPackJsSource, check-copy-and-ip (0 errors, 0 warnings), and 0 smooth geometry words across all files', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 3);

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `races_classes/race_facial_expressions/${file}`;
    const repoRelPath = `src/content/packs/races_classes/race_facial_expressions/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 copy/IP errors or warnings in ${repoRelPath}, got: ${JSON.stringify(copyIpIssues)}`
    );

    // Verify 0 smooth geometry words & 0 Mithril anywhere in source
    assert.equal(
      FORBIDDEN_SMOOTH_WORDS.test(source),
      false,
      `${repoRelPath} contains forbidden smooth geometry word matching ${FORBIDDEN_SMOOTH_WORDS}`
    );
    assert.equal(/\bmithril\b/i.test(source), false, `${repoRelPath} must not contain \u004dithril`);

    // Verify no import touches src/i18n
    assert.equal(/^\s*import\b[^\n]*i18n/m.test(source), false);
  }
});

test('3. all 17 races define complete anatomyProfile & 8 emotions, and resolveRaceFacialExpression resolves legacy + C2 aliases', () => {
  assert.deepEqual([...EMOTION_STATE_KEYS], EXPECTED_8_EMOTIONS);

  for (const entry of pack.entries) {
    const meta = entry.facialExpressionMeta;
    const anat = meta.anatomyProfile;

    assert.ok(Array.isArray(anat.irisPresetsHex) && anat.irisPresetsHex.length >= 4);
    for (const hex of anat.irisPresetsHex) {
      assert.ok(Number.isInteger(hex) && hex >= 0 && hex <= 0xffffff);
    }
    assert.ok(Number.isInteger(anat.scleraHex) && anat.scleraHex >= 0 && anat.scleraHex <= 0xffffff);
    assert.ok(PUPIL_SHAPES.includes(anat.pupilShape));

    // Brow archetype
    assert.ok(anat.browArchetype.browWidthM > 0);
    assert.ok(anat.browArchetype.browThicknessM > 0);
    assert.ok(Number.isFinite(anat.browArchetype.ridgeForwardOffsetM));
    assert.ok(Number.isFinite(anat.browArchetype.defaultArchSlope));

    // Muzzle & jaw offset
    assert.ok(anat.muzzleAndJawOffset.muzzleForwardM >= 0);
    assert.ok(anat.muzzleAndJawOffset.jawWidthScale > 0.5);
    assert.ok(anat.muzzleAndJawOffset.tuskProtrusionM >= 0);
    assert.ok(
      anat.muzzleAndJawOffset.beardMaskCoverage >= 0 &&
        anat.muzzleAndJawOffset.beardMaskCoverage <= 1
    );

    // Ear & horn offsets
    assert.equal(typeof anat.earAndHornOffsets.hasMovableEars, 'boolean');
    assert.ok(anat.earAndHornOffsets.earPitchMobilityRad >= 0);
    assert.ok(Number.isFinite(anat.earAndHornOffsets.earTipOffsetM.x));
    assert.ok(Number.isFinite(anat.earAndHornOffsets.hornBaseOffsetM.y));

    // Blink cadence
    assert.ok(anat.blinkCadence.meanIntervalSec >= 2 && anat.blinkCadence.meanIntervalSec <= 10);
    assert.ok(anat.blinkCadence.jitterSec > 0);
    assert.ok(anat.blinkCadence.closeDurationMs >= 40);
    assert.ok(anat.blinkCadence.openDurationMs >= 50);
    assert.ok(
      anat.blinkCadence.doubleBlinkProbability >= 0 &&
        anat.blinkCadence.doubleBlinkProbability <= 1
    );

    // All 8 standard emotions
    assert.deepEqual(Object.keys(meta.emotions), EXPECTED_8_EMOTIONS);
    for (const emoKey of EXPECTED_8_EMOTIONS) {
      const e = meta.emotions[emoKey];
      assert.ok(/^[\u4e00-\u9fff]{2}$/.test(e.labelZh), `${entry.id}.${emoKey}.labelZh must be 2 Chinese chars`);
      assert.ok(e.upperLidOpenRatio > 0 && e.upperLidOpenRatio <= 1.35);
      assert.ok(e.lowerLidSquintRatio >= 0 && e.lowerLidSquintRatio <= 1);
      assert.ok(Number.isFinite(e.browPitchDeg));
      assert.ok(Number.isFinite(e.browInnerLiftM));
      assert.ok(e.pupilScale >= 0.4 && e.pupilScale <= 1.5);
      assert.ok(e.mouthOpenRatio >= 0 && e.mouthOpenRatio <= 1);
      assert.ok(Number.isFinite(e.mouthCornerLiftM));
      assert.ok(Number.isFinite(e.earFoldAngleDeg));
      assert.ok(e.cheekFlushIntensity >= 0 && e.cheekFlushIntensity <= 1);
      assert.ok(e.blendInMs >= 40 && e.blendInMs <= 500);
      if (emoKey === 'talk') {
        assert.ok(e.mouthLipSyncCadenceHz > 0, `${entry.id} talk emotion must have mouthLipSyncCadenceHz > 0`);
      } else {
        assert.equal(e.mouthLipSyncCadenceHz, 0);
      }
    }
  }

  // Legacy save alias & C2 entry ID resolution checks
  const aliasPairs = [
    ['aasimar', 'lampborn'],
    ['goliath', 'ridgeborn'],
    ['tabaxi', 'catfolk'],
    ['firbolg', 'woodland_giant'],
    ['svirfneblin', 'saltcave_gnome'],
    ['c2_rc_race_underdark_drow', 'drow'],
    ['c2_rc_race_morningstar_human', 'human'],
    ['c2_rc_race_steppe_nomad_human', 'human'],
    ['c2_rc_race_wood_elf', 'elf'],
    ['c2_rc_race_astral_high_elf', 'elf'],
    ['c2_rc_race_copperanvil_shield_dwarf', 'dwarf'],
    ['c2_rc_race_deepforge_gold_dwarf', 'dwarf'],
    ['c2_rc_race_rivervale_lightfoot_halfling', 'halfling'],
    ['c2_rc_race_clockwork_rock_gnome', 'gnome'],
    ['c2_rc_race_diplomat_half_elf', 'half_elf'],
    ['c2_rc_race_ironthorn_half_orc', 'half_orc'],
    ['c2_rc_race_dawn_aasimar', 'lampborn'],
    ['c2_rc_race_cinder_tiefling', 'tiefling'],
    ['c2_rc_race_ancient_dragonborn', 'dragonborn'],
    ['c2_rc_race_frostspine_goliath', 'ridgeborn'],
    ['c2_rc_race_astral_bladekin', 'clifferry_folk'],
    ['c2_rc_race_sporelight_myconid_kin', 'woodland_giant'],
    ['race.catfolk', 'catfolk'],
    ['Half-Orc', 'half_orc'],
  ];

  for (const [query, expectedRaceKey] of aliasPairs) {
    const resolved = resolveRaceFacialExpression(query);
    assert.ok(resolved, `Failed to resolve alias "${query}"`);
    assert.equal(resolved.raceKey, expectedRaceKey, `Alias "${query}" resolved to ${resolved.raceKey}, expected ${expectedRaceKey}`);
    assert.equal(resolved.lexiconKey, `race.${expectedRaceKey}`);
  }

  assert.equal(resolveRaceFacialExpression('unknown_nonexistent_race'), null);
  assert.equal(resolveRaceFacialExpression(''), null);
});

test('4. buildVisual sculpts grounded 0-floating-voxel portrait busts reacting to emotions and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c7_race_facial_busts');

  for (const entry of pack.entries) {
    const calmHandle = entry.buildVisual({ scope, emotion: 'calm', irisPresetIndex: 0 });
    const joyHandle = entry.buildVisual({ scope, emotion: 'joy', irisPresetIndex: 1 });
    const angerHandle = entry.buildVisual({ scope, emotion: 'anger', irisPresetIndex: 2 });

    for (const h of [calmHandle, joyHandle, angerHandle]) {
      assert.equal(h.craftTier, 'v2_sculpted');
      assert.equal(h.stats.hasBakedAO, true);
      assert.ok(entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.018);
      assert.equal(h.object3D.mesh.usesSmoothPrimitives, false);
      assert.equal(h.object3D.voxelStats.floatingVoxelCount, 0);
      assert.equal(h.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
      assert.ok(
        h.vertexCount >= 1600 && h.vertexCount <= 2400 && h.vertexCount <= entry.budget.declaredVertices,
        `${entry.id} [${h.emotion}] vertexCount (${h.vertexCount}) must sit inside V2 window [1600, 2400]`
      );
      assert.ok(h.object3D.mesh.drawCallCount >= 1 && h.object3D.mesh.drawCallCount <= 4);
      assert.ok(h.distinctColors >= 7);
    }

    joyHandle.dispose();
    angerHandle.dispose();
  }

  assert.equal(scope.getStats().activeHandles, 17, 'Expected 17 remaining calm handles before scope.dispose()');
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.getStats().activeHandles, 0);
});
