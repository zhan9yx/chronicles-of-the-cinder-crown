import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit, buildRepoAuditInputs } from '../scripts/engineering/audit-seed-release.mjs';
import { EVIDENCE_STATES, sha256Hex } from '../scripts/export/lib/release-evidence.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r03b.json');

test('R03B clean repo evidence passes audit with 5 explicit states separated', () => {
  assert.deepEqual(EVIDENCE_STATES, [
    'unauthorized',
    'demo',
    'enabled',
    'measured',
    'released',
  ]);
  const { mapping, receipts, licenses } = buildRepoAuditInputs();
  const res = audit(mapping, receipts, licenses);
  assert.equal(res.ok, true);
  assert.equal(res.blocked, false);
  assert.equal(res.errors.length, 0);
  assert.equal(res.stateCounts.unauthorized, 1);
  assert.equal(res.stateCounts.demo, 1);
  assert.equal(res.stateCounts.enabled, 2);
  assert.equal(res.stateCounts.released, 0);
});

test('R03B negative guards strictly reject missing license, leaked credentials, unredacted PII, and unknown/unauthorized assets', () => {
  const { mapping, receipts, licenses } = buildRepoAuditInputs();

  // (a) Missing license entry
  const missingLic = audit(mapping, receipts, licenses.slice(1));
  assert.equal(missingLic.ok, false);
  assert.equal(missingLic.blocked, true);
  assert.ok(missingLic.errors.some((e) => e.includes('Missing license entry')));

  // (b) Leaked credential/token/private-key field
  const leakedCred = audit(
    mapping,
    { ...receipts, privateKey: '-----BEGIN RSA PRIVATE KEY-----ABC123' },
    licenses
  );
  assert.equal(leakedCred.ok, false);
  assert.equal(leakedCred.blocked, true);
  assert.ok(leakedCred.errors.some((e) => e.includes('Leaked')));

  // (c) Unredacted PII in crash log
  const leakedPii = audit(
    mapping,
    { ...receipts, crashLogs: ['ERR user=bob@example.com dir=/home/bob/seed'] },
    licenses
  );
  assert.equal(leakedPii.ok, false);
  assert.equal(leakedPii.blocked, true);
  assert.ok(leakedPii.errors.some((e) => e.includes('Unredacted email PII')));
  assert.ok(leakedPii.errors.some((e) => e.includes('Unredacted home directory path')));

  // (d) Unknown/unauthorized asset or demo screenshot impersonating released
  const badAsset = audit(
    [
      ...mapping,
      {
        id: 'rogue_asset',
        source: 'unknown',
        state: 'released',
        authorized: false,
        frozen: true,
        provenance: 'demo_screenshot',
      },
    ],
    receipts,
    licenses
  );
  assert.equal(badAsset.ok, false);
  assert.equal(badAsset.blocked, true);
  assert.ok(badAsset.errors.some((e) => e.includes('Unknown or unmapped asset source')));
  assert.ok(badAsset.errors.some((e) => e.includes('Frozen asset')));
  assert.ok(badAsset.errors.some((e) => e.includes('Demo/synthetic provenance')));
});

test('R03B fixture r03b.json matches SHA-256 and records all 4 negative guards', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), 'r03b.json must exist');
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(raw.ticket, 'R03B');
  assert.equal(raw.repoAudit.ok, true);
  assert.deepEqual(raw.negativeGuards, {
    missingLicenseBlocked: true,
    leakedCredentialBlocked: true,
    unredactedCrashPiiBlocked: true,
    unauthorizedUnknownAssetBlocked: true,
  });

  const { sha256, ...body } = raw;
  assert.equal(sha256, sha256Hex(JSON.stringify(body)));
});
