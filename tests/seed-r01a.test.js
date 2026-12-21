import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan_release, planRelease } from '../scripts/engineering/build-seed-rc.mjs';
import {
  CORE_DESKTOP_PLATFORMS,
  PINNED_RELEASE_LOCK,
  sha256Hex,
} from '../scripts/export/lib/release-targets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r01a.json');

const BASE_LOCK = {
  godotVersion: PINNED_RELEASE_LOCK.godotVersion,
  physicsEngine: PINNED_RELEASE_LOCK.physicsEngine,
  gdextAbi: PINNED_RELEASE_LOCK.gdextAbi,
  baseSha: '1564dc39426ed35417f3d57844c17180fd47a985',
  cargoLockSha256: 'a'.repeat(64),
  declareIntelMac: false,
  hostCompiledVerified: false,
};

test('R01A plan_release produces deterministic StagePlans across all 3 desktop platforms', () => {
  assert.equal(plan_release, planRelease);
  const expectedExts = {
    'windows-x86_64': '.pdb',
    'linux-x86_64': '.debug',
    'macos-arm64': '.dSYM',
  };

  for (const plat of CORE_DESKTOP_PLATFORMS) {
    const p1 = plan_release('v0.1.0-rc1', BASE_LOCK, plat);
    const p2 = plan_release('v0.1.0-rc1', BASE_LOCK, plat);
    assert.equal(p1.stagePlanSha256, p2.stagePlanSha256);
    assert.equal(p1.engine.godotVersion, '4.7.2');
    assert.equal(p1.engine.physicsEngine, 'Jolt Physics');
    assert.equal(p1.symbolSeparation.separated, true);
    assert.equal(p1.symbolSeparation.strippedFromDistribution, true);
    assert.equal(p1.symbolSeparation.symbolExt, expectedExts[plat]);
    assert.equal(p1.sbom.bomFormat, 'CycloneDX');
    assert.ok(p1.sbom.componentCount >= 7);
    assert.ok(p1.licenses.length >= 6);
    assert.equal(p1.signing.completed, false);
    assert.equal(p1.signing.performedBy, 'release_holder_external');
    assert.equal(p1.notarization.completed, false);
    assert.equal(p1.notarization.performedBy, 'release_holder_external');
    assert.equal(p1.readyForDistribution, false);
  }
});

test('R01A enforces Intel Mac opt-in declaration for macos-x86_64 and macos-universal', () => {
  assert.throws(
    () => plan_release('v0.1.0-rc1', BASE_LOCK, 'macos-x86_64'),
    /declareIntelMac=true/
  );
  const intelLock = { ...BASE_LOCK, declareIntelMac: true };
  const x64Plan = plan_release('v0.1.0-rc1', intelLock, 'macos-x86_64');
  const uniPlan = plan_release('v0.1.0-rc1', intelLock, 'macos-universal');
  assert.equal(x64Plan.rustTriple, 'x86_64-apple-darwin');
  assert.equal(uniPlan.rustTriple, 'universal-apple-darwin');
});

test('R01A rejects unpinned Godot versions, missing lock fields, and unsigned-claim spoofing', () => {
  assert.throws(
    () => plan_release('v0.1.0-rc1', { ...BASE_LOCK, godotVersion: '4.6.0' }, 'windows-x86_64'),
    /Unpinned Godot version/
  );
  assert.throws(
    () => plan_release('v0.1.0-rc1', { ...BASE_LOCK, cargoLockSha256: '' }, 'linux-x86_64'),
    /cargoLockSha256/
  );
  assert.throws(
    () =>
      plan_release(
        'v0.1.0-rc1',
        { ...BASE_LOCK, signingClaim: { completed: true } },
        'windows-x86_64'
      ),
    /Signing spoofing rejected/
  );
  assert.throws(
    () =>
      plan_release(
        'v0.1.0-rc1',
        {
          ...BASE_LOCK,
          signingClaim: {
            completed: true,
            receiptId: 'sig-001',
            postSignSha256: 'b'.repeat(64),
            notarizationCompleted: true,
          },
        },
        'macos-arm64'
      ),
    /Notarization spoofing rejected/
  );
});

test('R01A fixture r01a.json matches SHA-256 and honest unsigned status', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), 'r01a.json must exist');
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(raw.ticket, 'R01A');
  assert.equal(raw.stagePlans.length, 3);
  assert.equal(raw.signingPolicy.performedBy, 'release_holder_external');
  assert.equal(raw.signingPolicy.allSigningCompleted, false);
  assert.equal(raw.signingPolicy.allNotarizationCompleted, false);

  const { sha256, ...body } = raw;
  assert.equal(sha256, sha256Hex(JSON.stringify(body)));
});
