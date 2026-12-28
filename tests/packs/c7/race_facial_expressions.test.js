/**
 * @file tests/packs/c7/race_facial_expressions.test.js
 * Verification suite for the pure-data runtime racial facial expression library
 * (`src/avatar/raceFacialExpressionData.js`) after retiring the 17 disembodied
 * face-mask/bust showcase catalog entries (`pack_c7_race_facial_expressions`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EMOTION_STATE_KEYS,
  PUPIL_SHAPES,
  RACE_FACIAL_SPECS,
  RUNTIME_RACE_FACIAL_PACK,
  getRuntimeRaceFacialExpressionPack,
  resolveRaceFacialExpression,
} from '../../../src/avatar/raceFacialExpressionData.js';
import { createRouteCPackAdapter } from '../../../src/engine/hybrid/RouteCPackAdapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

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

test('1. disembodied face-mask pack is removed from manifest.json and runtime data library preserves all 17 races', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), 'utf8')
  );
  const packList = manifest.packs || manifest;
  assert.equal(
    packList.some((p) => p.packId === 'pack_c7_race_facial_expressions'),
    false,
    'pack_c7_race_facial_expressions must NOT be registered in manifest.json'
  );

  assert.equal(RACE_FACIAL_SPECS.length, 17);
  assert.equal(RUNTIME_RACE_FACIAL_PACK.entries.length, 17);
  assert.equal(getRuntimeRaceFacialExpressionPack(), RUNTIME_RACE_FACIAL_PACK);
  assert.deepEqual(
    RACE_FACIAL_SPECS.map((s) => s.raceKey),
    EXPECTED_17_RACE_KEYS
  );
});

test('2. all 17 races define complete anatomyProfile & 8 emotions, and resolveRaceFacialExpression resolves legacy + C2 aliases', () => {
  for (const entry of RUNTIME_RACE_FACIAL_PACK.entries) {
    const meta = entry.facialExpressionMeta;
    assert.ok(meta, `${entry.id} missing facialExpressionMeta`);
    assert.ok(PUPIL_SHAPES.includes(meta.anatomyProfile.pupilShape), `${entry.id} invalid pupilShape`);
    for (const emoKey of EMOTION_STATE_KEYS) {
      assert.ok(meta.emotions[emoKey], `${entry.id} missing emotion ${emoKey}`);
    }
  }

  for (const [query, expected] of [
    ['human', 'human'],
    ['race.drow', 'drow'],
    ['c7_face_catfolk', 'catfolk'],
    ['aasimar', 'lampborn'],
    ['goliath', 'ridgeborn'],
    ['tabaxi', 'catfolk'],
    ['firbolg', 'woodland_giant'],
    ['svirfneblin', 'saltcave_gnome'],
  ]) {
    const resolved = resolveRaceFacialExpression(query);
    assert.equal(resolved?.raceKey, expected, `Alias "${query}" should resolve to "${expected}"`);
  }
  assert.equal(resolveRaceFacialExpression('unknown_nonexistent_race'), null);
  assert.equal(resolveRaceFacialExpression(''), null);
});

test('3. RouteCPackAdapter loads runtime facial expression parameters lazily without manifest catalog registration', async () => {
  const adapter = createRouteCPackAdapter();
  try {
    const loaded = await adapter.loadPack('pack_c7_race_facial_expressions');
    assert.equal(loaded.packId, 'pack_c7_race_facial_expressions');
    assert.equal(loaded.entries.length, 17);
  } finally {
    adapter.dispose();
  }
});
