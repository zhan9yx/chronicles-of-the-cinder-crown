/**
 * @file tests/seed-401b.test.js
 * Acceptance `J` test suite for M4 Wave W401 Seat 401B:
 * - Zero `three` import in neutral-geometry.mjs / neutral-loader.mjs / check-neutral-packs.mjs
 * - Live pack scan matches `pack_three_allowlist.json` (zero-three mode when empty, exact 3 `mastercraftPart1.js` in legacy mode)
 * - Geometry-to-Primitive parity: winding/indices, normals, groups, drawRange,
 *   componentType, normalized, stride, localOrigin, and dispose lifecycle
 * - Quaternion Euler order (all 6 orders) & Matrix4 TRS transform equivalence
 * - Counterexample: unknown dynamic Three.js API throws NeutralUnknownApiError with
 *   entryId + callSite (never returns empty Mesh)
 * - Counterexample: disposed geometry rejects setAttribute and geometryToPrimitive
 * - Double-record SHA-256 determinism matching `rust/seed_core/fixtures/native/401b.json`
 * - Zero spaced middle dots and zero Unicode emoji across all 5 files
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  COMPONENT_TYPES,
  NeutralBufferAttribute,
  NeutralBufferGeometry,
  NeutralEuler,
  NeutralMatrix4,
  NeutralQuaternion,
  NeutralVector3,
  compareGeometryToPrimitive,
  geometryToPrimitive,
} from '../scripts/export/lib/neutral-geometry.mjs';
import {
  NeutralUnknownApiError,
  THREE_MASTERCRAFT_GEOMETRY_PACKS,
  buildNeutralMonumentPrimitive,
  createNeutralThreeShim,
} from '../scripts/export/lib/neutral-loader.mjs';
import {
  BASELINE_SHA,
  SCHEMA_VERSION_401B,
  canonicalJson,
  runNeutralPacksCheck,
  sha256Hex,
  verifyQuaternionOrderAndTransform,
} from '../scripts/engineering/check-neutral-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '401b.json');
// Counts follow the live allowlist, which shrinks as packs drop their three imports.
const ALLOWLIST = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs', 'architecture_research', 'pack_three_allowlist.json'), 'utf8'),
);

test('401B double-record SHA-256 determinism matches committed fixture 401b.json', () => {
  const run1 = runNeutralPacksCheck(REPO_ROOT);
  const run2 = runNeutralPacksCheck(REPO_ROOT);
  assert.equal(run1.ok, true);
  assert.equal(run1.fixture_sha256, run2.fixture_sha256);
  assert.equal(run1.ticket, '401B');
  assert.equal(run1.base_sha, BASELINE_SHA);
  assert.equal(run1.schema_version, SCHEMA_VERSION_401B);
  const isZeroThree = ALLOWLIST.totalCount === 0 && ALLOWLIST.files.length === 0;
  assert.equal(run1.allowlist_total, ALLOWLIST.totalCount);
  assert.equal(run1.allowlist_namespace_count, ALLOWLIST.namespaceCount);
  assert.equal(run1.allowlist_math_only_count, ALLOWLIST.mathOnlyCount);
  assert.equal(run1.allowlist_consistent, true);
  assert.equal(run1.live_three_import_count, 0);
  assert.equal(run1.unallowlisted_three_count, 0);
  assert.equal(run1.stale_allowlist_count, 0);
  assert.equal(run1.zero_three_verified, isZeroThree);
  assert.equal(run1.zero_three_source_claimed, isZeroThree);
  assert.equal(run1.exact_three_mastercraft_match, !isZeroThree && ALLOWLIST.namespaceCount === 3);

  const disk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(disk.fixture_sha256, run1.fixture_sha256);
  const { fixture_sha256, ...rest } = disk;
  assert.equal(sha256Hex(canonicalJson(rest)), fixture_sha256);
});

test('401B neutral geometry converts BufferGeometry to Primitive with exact winding, normals, groups, metadata, and disposal', () => {
  const built = buildNeutralMonumentPrimitive(
    'grand_freeport_probe',
    {
      positions: new Float32Array([
        0, 0, 0,
        4, 0, 0,
        4, 2, 0,
        0, 2, 0,
      ]),
      normals: new Float32Array([
        0, 0, 1,
        0, 0, 1,
        0, 0, 1,
        0, 0, 1,
      ]),
      colors: new Float32Array([
        1, 0.5, 0.25,
        1, 0.5, 0.25,
        0.25, 0.5, 1,
        0.25, 0.5, 1,
      ]),
      uv: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
    },
    {
      scale: 0.5,
      yShiftM: 1.0,
      groups: [
        { start: 0, count: 3, materialIndex: 0 },
        { start: 3, count: 3, materialIndex: 1 },
      ],
      drawRange: { start: 0, count: 6 },
    }
  );

  const parity = compareGeometryToPrimitive(built.geometry, built.primitive);
  assert.equal(parity.ok, true);
  assert.deepEqual(Array.from(built.primitive.indices), [0, 1, 2, 0, 2, 3]);
  assert.equal(built.primitive.attributesMeta.position.componentType, COMPONENT_TYPES.FLOAT32);
  assert.equal(built.primitive.attributesMeta.position.normalized, false);
  assert.equal(built.primitive.attributesMeta.position.stride, 12);
  assert.equal(built.primitive.attributesMeta.index.componentType, COMPONENT_TYPES.UINT16);
  assert.equal(built.primitive.attributesMeta.index.stride, 2);
  assert.equal(built.primitive.groups.length, 2);
  assert.equal(built.primitive.groups[0].count, 3);
  assert.equal(built.primitive.groups[1].count, 3);
  assert.deepEqual(built.primitive.boundingBox, { min: [0, 1, 0], max: [2, 2, 0] });

  // Disposal lifecycle check.
  built.dispose();
  assert.equal(built.geometry.disposed, true);
  assert.equal(built.geometry.attributes.position.disposed, true);
  assert.equal(built.geometry.index.disposed, true);
  assert.throws(() => geometryToPrimitive(built.geometry), /disposed/i);
  assert.throws(
    () => built.geometry.setAttribute('position', new NeutralBufferAttribute(new Float32Array(3), 3)),
    /disposed/i
  );
});

test('401B localOrigin updates on translate and validates drawRange bounds', () => {
  const geo = new NeutralBufferGeometry();
  geo.setAttribute('position', new NeutralBufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  geo.translate(2.5, -1.0, 0.5);
  const prim = geometryToPrimitive(geo);
  assert.deepEqual(prim.localOrigin, [2.5, -1.0, 0.5]);
  assert.equal(prim.positions[0], 2.5);
  assert.equal(prim.positions[1], -1.0);
  assert.equal(prim.positions[2], 0.5);

  geo.setDrawRange(10, 3);
  assert.throws(() => geometryToPrimitive(geo), /drawRange\.start/);
});

test('401B all 6 Euler rotation orders match sequential axis-angle quaternions and Matrix4 TRS', () => {
  const res = verifyQuaternionOrderAndTransform();
  assert.equal(res.ok, true);
  assert.equal(res.ordersChecked, 6);

  // Explicit non-commutativity check: XYZ != ZYX for non-zero angles.
  const qXyz = new NeutralQuaternion().setFromEuler(new NeutralEuler(0.6, 0.5, 0.4, 'XYZ'));
  const qZyx = new NeutralQuaternion().setFromEuler(new NeutralEuler(0.6, 0.5, 0.4, 'ZYX'));
  const vXyz = new NeutralVector3(1, 2, 3).applyQuaternion(qXyz);
  const vZyx = new NeutralVector3(1, 2, 3).applyQuaternion(qZyx);
  assert.ok(Math.hypot(vXyz.x - vZyx.x, vXyz.y - vZyx.y, vXyz.z - vZyx.z) > 0.1);

  const m = new NeutralMatrix4().compose(
    new NeutralVector3(10, 0, -5),
    qXyz,
    new NeutralVector3(1, 1, 1)
  );
  const vMat = new NeutralVector3(1, 2, 3).applyMatrix4(m);
  assert.ok(Math.abs(vMat.x - (vXyz.x + 10)) < 1e-12);
  assert.ok(Math.abs(vMat.z - (vXyz.z - 5)) < 1e-12);
});

test('401B counterexample: dynamic unknown Three.js API throws NeutralUnknownApiError with entryId and callSite', () => {
  const shim = createNeutralThreeShim('civic_unknown_test_entry');
  let caught = null;
  try {
    // eslint-disable-next-line no-unused-vars
    const meshCtor = shim.Mesh;
  } catch (err) {
    caught = err;
  }
  assert.ok(caught instanceof NeutralUnknownApiError, 'must throw NeutralUnknownApiError, never return empty Mesh');
  assert.equal(caught.code, 'UNKNOWN_THREE_API');
  assert.equal(caught.entryId, 'civic_unknown_test_entry');
  assert.equal(caught.symbol, 'Mesh');
  assert.ok(typeof caught.callSite === 'string' && caught.callSite.includes('seed-401b.test.js'));
});

test('401B strict zero-three-import in neutral modules and zero redline violations', () => {
  assert.equal(THREE_MASTERCRAFT_GEOMETRY_PACKS.length, 3);
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const threeImportRe = /\bfrom\s*['"]three(?:\/[^'"]*)?['"]/;

  for (const rel of [
    'scripts/export/lib/neutral-geometry.mjs',
    'scripts/export/lib/neutral-loader.mjs',
    'scripts/engineering/check-neutral-packs.mjs',
    'tests/seed-401b.test.js',
    'rust/seed_core/fixtures/native/401b.json',
  ]) {
    const body = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(body.includes(' \u00b7 '), false, `no spaced middle dot in ${rel}`);
    assert.equal(emojiRegex.test(body), false, `no unicode emoji in ${rel}`);
    if (rel.startsWith('scripts/')) {
      assert.equal(threeImportRe.test(body), false, `neutral module ${rel} must not import three`);
    }
  }
});
