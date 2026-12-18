/**
 * @file tests/seed-407b.test.js
 * Acceptance `J` test suite for M4 Wave W407 Seat 407B:
 * - Double-record SHA-256 determinism matching `rust/seed_core/fixtures/native/407b.json`
 * - Exact 22 real `cx_*.js` prototypes scanned (11 courtyard_hotel + 11 palace_precinct)
 *   and grounded in `docs/city_bibles/pilot/site_plan_metrics.json`
 * - Wrong-axis projection counterexample (`BoundaryPairs.js:55` / `PrototypeLibrary.js:2653`)
 * - 3-axis tests (X, Y, Z) for joint, disjoint, overlap, reversed
 * - 2-story corner & 10-module array whole-site validation + single-module != site counterexample
 * - Rust safety, GDScript static check, and zero redlines across all 7 files
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_SHA,
  SCHEMA_VERSION_407B,
  buildFixture407b,
  canonicalJson,
  mateCells,
  sha256Hex,
  transverseAxes,
  validateComplexSiteJs,
} from '../scripts/export/export-complexes.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '407b.json');

function makeCell(id, position_mm, size_mm, floor_index = 0, repeat_params = {}) {
  return {
    id,
    prototype_id: 'cx_courtyard_hotel_lobby',
    plan_id: 'courtyard_hotel',
    position_mm,
    size_mm,
    floor_index,
    rot_y_deg: 0,
    repeat_params,
  };
}

test('407B double-record SHA-256 determinism matches committed 407b.json and covers all 22 cx prototypes', () => {
  const run1 = buildFixture407b(REPO_ROOT);
  const run2 = buildFixture407b(REPO_ROOT);

  assert.equal(run1.fixture_sha256, run2.fixture_sha256);
  assert.equal(run1.ticket, '407B');
  assert.equal(run1.base_sha, BASELINE_SHA);
  assert.equal(run1.schema_version, SCHEMA_VERSION_407B);
  assert.equal(run1.prototype_count, 22);
  assert.equal(run1.plan_counts.courtyard_hotel, 11);
  assert.equal(run1.plan_counts.palace_precinct, 11);
  assert.equal(run1.site_plan_grounding.city_id, 'pilot_port_hydro_megacity');
  assert.equal(run1.two_story_corner_report.ok, true);
  assert.equal(run1.ten_module_array_report.ok, true);

  const disk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(disk.fixture_sha256, run1.fixture_sha256);
  const { fixture_sha256, ...rest } = disk;
  assert.equal(sha256Hex(canonicalJson(rest)), fixture_sha256);
});

test('407B projection basis and wrong-axis counterexample (X -> [Y,Z], Y -> [X,Z], Z -> [X,Y])', () => {
  assert.deepEqual(transverseAxes('X'), ['Y', 'Z']);
  assert.deepEqual(transverseAxes('Y'), ['X', 'Z']);
  assert.deepEqual(transverseAxes('Z'), ['X', 'Y']);

  const a = makeCell('a', [0, 0, 0], [8000, 4000, 10000]);
  const b = makeCell('b', [8000, 0, 0], [8000, 4000, 10000]);
  const j = mateCells(a, b, 'X');
  assert.equal(j.kind, 'joint');
  assert.equal(j.u_axis, 'Y');
  assert.equal(j.v_axis, 'Z');
  assert.deepEqual(j.span_u_mm, [0, 4000]);
  assert.deepEqual(j.span_v_mm, [-5000, 5000]);
});

test('407B all 3 axes verify joint, disjoint, overlap, and reversed facing', () => {
  const cases = [
    ['X', [8000, 0, 0], [9000, 0, 0], [7000, 0, 0], [-8000, 0, 0]],
    ['Y', [0, 4000, 0], [0, 5000, 0], [0, 3000, 0], [0, -4000, 0]],
    ['Z', [0, 0, 8000], [0, 0, 9000], [0, 0, 7000], [0, 0, -8000]],
  ];
  for (const [axis, posJ, posD, posO, posR] of cases) {
    const a = makeCell('a', [0, 0, 0], [8000, 4000, 8000]);
    assert.equal(mateCells(a, makeCell('j', posJ, [8000, 4000, 8000]), axis).kind, 'joint');
    assert.equal(mateCells(a, makeCell('d', posD, [8000, 4000, 8000]), axis).reason, 'disjoint_on_axis');
    assert.equal(mateCells(a, makeCell('o', posO, [8000, 4000, 8000]), axis).reason, 'overlap_on_axis');
    assert.equal(mateCells(a, makeCell('r', posR, [8000, 4000, 8000]), axis).reason, 'reversed_facing');
  }
});

test('407B counterexample: single-module pass never masks whole-site overlap or unapproved repeat param', () => {
  const fixture = buildFixture407b(REPO_ROOT);
  const approved = new Set(['window_bay', 'balcony_trim']);

  const badArray = fixture.ten_module_array_cells.map((c, idx) =>
    idx === 5 ? { ...c, position_mm: [c.position_mm[0] - 500, 0, 0] } : c
  );
  const badSite = validateComplexSiteJs(badArray, approved);
  assert.equal(badSite.ok, false);
  assert.ok(badSite.errors.some((e) => e.includes('site overlap')));

  const badRepeat = fixture.two_story_corner_cells.map((c, idx) =>
    idx === 2 ? { ...c, repeat_params: { unapproved_structural_span: '14m' } } : c
  );
  const badRepeatReport = validateComplexSiteJs(badRepeat, approved);
  assert.equal(badRepeatReport.ok, false);
  assert.ok(badRepeatReport.errors.some((e) => e.includes('unapproved repeat-floor parameter')));
});

test('407B Rust safety, GDScript static checks, and redline rules pass across all 7 files', () => {
  const rustSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'complex_fit.rs'),
    'utf8'
  );
  assert.equal(rustSrc.includes('.unwrap('), false);
  assert.equal(rustSrc.includes('.expect('), false);
  assert.equal(/\bunsafe\b/.test(rustSrc), false);
  assert.equal(rustSrc.includes('std::time'), false);
  assert.ok(rustSrc.includes('pub fn mate('));
  assert.ok(rustSrc.includes('pub fn validate_complex_site('));

  const gdAsm = fs.readFileSync(
    path.join(REPO_ROOT, 'godot', 'scripts', 'complex_assembler.gd'),
    'utf8'
  );
  const gdTest = fs.readFileSync(
    path.join(REPO_ROOT, 'godot', 'tests', 'wp_407b.gd'),
    'utf8'
  );
  const seedNodeTypeRe = /(?::|->|\bas\b)\s*Seed[A-Za-z0-9_]*Node\b/;
  assert.equal(seedNodeTypeRe.test(gdAsm), false);
  assert.equal(seedNodeTypeRe.test(gdTest), false);
  assert.ok(gdAsm.includes('func mate('));
  assert.ok(gdAsm.includes('func assemble_complex('));
  assert.ok(gdTest.includes('extends SceneTree'));
  assert.ok(gdTest.includes('PASS 407b'));
  assert.ok(gdTest.includes('quit(0)'));

  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of [
    'rust/seed_core/src/complex_fit.rs',
    'scripts/export/export-complexes.mjs',
    'godot/scripts/complex_assembler.gd',
    'rust/seed_core/tests/wp_407b.rs',
    'tests/seed-407b.test.js',
    'rust/seed_core/fixtures/native/407b.json',
    'godot/tests/wp_407b.gd',
  ]) {
    const body = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(body.includes(' \u00b7 '), false, `no spaced middle dot in ${rel}`);
    assert.equal(emojiRegex.test(body), false, `no unicode emoji in ${rel}`);
  }
});
