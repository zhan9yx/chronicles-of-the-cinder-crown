import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  RULE_LAYERS,
  TABLE_NAMES,
  RulePackError,
  canonicalJson,
  compileRegistry,
  preflightUnload,
  review,
  sha256Hex,
  verifyBundleDigest,
} from '../scripts/export/lib/rule-bundle.mjs';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  exportWorldCardsFixture,
} from '../scripts/export/export-world-cards.mjs';

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadCommittedFixture() {
  assert.equal(fs.existsSync(DEFAULT_OUTPUT_PATH), true, 'fixtures/native/301b.json must exist');
  return JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
}

test('1. Committed 301b.json matches fresh exporter output, canonical SHA-256, and 5-layer 7-table schema', () => {
  const committed = loadCommittedFixture();
  const fresh = exportWorldCardsFixture(null);

  assert.equal(committed.module, 'world_cards_registry_301b');
  assert.equal(committed.version, 1);
  assert.equal(committed.baselineSha, BASELINE_SHA);
  assert.deepEqual(committed.layers, [...RULE_LAYERS]);
  assert.deepEqual(committed.tableNames, [...TABLE_NAMES]);
  assert.equal(committed.materialFixtureCount, 32);
  assert.equal(committed.speciesFixtureCount, 70);

  const { sha256: declaredSha, ...payload } = committed;
  assert.equal(declaredSha, sha256Hex(canonicalJson(payload)), 'embedded sha256 must match canonical payload');
  assert.equal(declaredSha, fresh.sha256, 'committed 301b.json sha256 must match fresh exporter output');

  const bundle = committed.primaryBundle;
  for (const key of [
    'namespace',
    'version',
    'contentDigest',
    'dependencies',
    'layers',
    'tables',
    'archetypes',
    'rules',
    'locales',
    'sourceRefs',
    'permissions',
    'limits',
  ]) {
    assert.ok(Object.prototype.hasOwnProperty.call(bundle, key), `RuleBundle missing required field "${key}"`);
  }
  assert.equal(verifyBundleDigest(bundle), true);
  assert.equal(bundle.layers.length, 5);
  assert.equal(Object.keys(bundle.tables).length, 7);
  assert.equal(Object.keys(bundle.tables.materials).length, 32);
  assert.equal(bundle.tables.recipes['ashlands_biome:ash_filter_cloak'].overriddenBy, 'hearth_balance_patch');
  assert.equal(bundle.tables.recipes['ashlands_biome:ash_filter_cloak'].data.inputCounts.fabric, 1);
  assert.equal(committed.primaryAgreement.compatible, true);
  assert.equal(committed.primaryAgreement.readOnly, true);
});

test('2. Circular dependency vector is rejected with CircularDependency', () => {
  const fixture = loadCommittedFixture();
  const vec = fixture.negativeVectors.circularDependency;
  assert.throws(
    () => compileRegistry(RULE_LAYERS, vec.packs),
    (err) => err instanceof RulePackError && err.code === 'CircularDependency'
  );
});

test('3. Unloading a pack referenced by active tables or save header is rejected with UnloadBrokenReference', () => {
  const fixture = loadCommittedFixture();
  const vec = fixture.negativeVectors.missingReferenceOnUnload;

  assert.throws(
    () => preflightUnload(fixture.primaryBundle, vec.unloadNamespace, vec.save),
    (err) => err instanceof RulePackError && err.code === 'UnloadBrokenReference'
  );

  // Unloading an unreferenced leaf mod_override pack succeeds cleanly.
  const ok = preflightUnload(fixture.primaryBundle, 'hearth_balance_patch', vec.save);
  assert.equal(ok.ok, true);
  assert.equal(ok.unloadedNamespace, 'hearth_balance_patch');
});

test('4. Conflicting same-ID semantics across packs is rejected with ConflictingIdSemantics', () => {
  const fixture = loadCommittedFixture();
  const vec = fixture.negativeVectors.conflictingIdSemantics;
  assert.throws(
    () => compileRegistry(RULE_LAYERS, vec.packs),
    (err) => err instanceof RulePackError && err.code === 'ConflictingIdSemantics'
  );
});

test('5. Executable script/eval/function payloads are strictly rejected with ExecutableCodeRejected', () => {
  const fixture = loadCommittedFixture();
  const vec = fixture.negativeVectors.executableCodeRejected;
  assert.throws(
    () => compileRegistry(RULE_LAYERS, vec.packs),
    (err) => err instanceof RulePackError && err.code === 'ExecutableCodeRejected'
  );

  // Also reject inline JS function values directly.
  assert.throws(
    () =>
      compileRegistry(RULE_LAYERS, [
        {
          namespace: 'fn_pack',
          version: '1.0.0',
          layer: 'core',
          dependencies: [],
          tables: {
            world_cards: [{ id: 'bad', data: { compute: () => 42 } }],
          },
          rules: [],
        },
      ]),
    (err) => err instanceof RulePackError && err.code === 'ExecutableCodeRejected'
  );
});

test('6. Second-genre mini pack (sci_fi_orbital) compiles and reviews cleanly with zero kernel changes', () => {
  const fixture = loadCommittedFixture();
  const bundle = compileRegistry(RULE_LAYERS, fixture.secondGenrePacks);

  assert.equal(bundle.namespace, 'sci_fi_orbital');
  assert.equal(bundle.contentDigest, fixture.secondGenreBundle.contentDigest);
  assert.equal(verifyBundleDigest(bundle), true);
  assert.ok(bundle.tables.world_cards['sci_fi_orbital:ring_station_alpha']);
  assert.ok(bundle.tables.world_cards['sci_fi_hydroponics:kelp_carousel_bay']);

  const agreement = review(bundle, fixture.secondGenreSave, fixture.secondGenreFeatures);
  assert.equal(agreement.compatible, true);
  assert.equal(agreement.bundleNamespace, 'sci_fi_orbital');
  assert.equal(agreement.agreementDigest, fixture.secondGenreAgreement.agreementDigest);
});

test('7. Tamper detection and version downgrade incompatibility fail review', () => {
  const fixture = loadCommittedFixture();

  // Tamper with a single numeric field inside the compiled bundle without recomputing contentDigest.
  const tampered = cloneJson(fixture.primaryBundle);
  tampered.tables.materials['cinder_core:stone'].data.densityKgM3 = 99999.0;
  assert.equal(verifyBundleDigest(tampered), false);
  assert.throws(
    () => review(tampered, fixture.primarySave, fixture.primaryFeatures),
    (err) => err instanceof RulePackError && err.code === 'DigestMismatch'
  );

  // Version downgrade: save requires cinder_core 2.0.0 while bundle provides 1.0.0.
  const downgradeVec = fixture.negativeVectors.versionDowngradeIncompatible;
  assert.throws(
    () => review(fixture.primaryBundle, downgradeVec.save, fixture.primaryFeatures),
    (err) => err instanceof RulePackError && err.code === 'VersionDowngradeIncompatible'
  );
});
