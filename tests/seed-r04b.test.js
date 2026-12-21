import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFERRED_MULTIPLAYER_SEATS,
  loadRepoRawReceipts,
  sha256Hex,
  verify_release,
  verifyRelease,
} from '../scripts/engineering/verify-release-receipt.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r04b.json');

test('R04B verify_release independently recomputes real repo hashes and outputs Hold with 4 honest blocking reasons', () => {
  assert.equal(verify_release, verifyRelease);
  assert.equal(DEFERRED_MULTIPLAYER_SEATS.length, 9);

  const { candidate, rawReceipts } = loadRepoRawReceipts();
  const review = verify_release(candidate, rawReceipts);

  assert.equal(review.recommendation, 'Hold');
  assert.equal(review.publishAuthority, false);
  assert.equal(review.tamperDetected, false);
  assert.equal(review.checks.upstreamReceiptsChecked, 9);
  assert.equal(review.checks.platformsVerified, true);
  assert.equal(review.checks.contentIntegrityOk, true);
  assert.equal(review.checks.complianceOk, true);
  assert.equal(review.checks.deferredMultiplayerBoundaryOk, true);
  assert.equal(review.blockingReasons.length, 4);
  assert.ok(review.blockingReasons.some((r) => r.includes('cargo test')));
  assert.ok(review.blockingReasons.some((r) => r.includes('godot --headless')));
  assert.ok(review.blockingReasons.some((r) => r.includes('RTX 30-series')));
  assert.ok(review.blockingReasons.some((r) => r.includes('signing')));
});

test('R04B negative guards detect tampered artifact hash, spoofed hardwareVerified, and missing compliance guard', () => {
  const { candidate, rawReceipts } = loadRepoRawReceipts();

  // (a) Tampered upstream artifact hash
  const tamperedCand = structuredClone(candidate);
  tamperedCand.verifiedArtifacts[0].sha256 = '0'.repeat(64);
  const resTamper = verify_release(tamperedCand, rawReceipts);
  assert.equal(resTamper.tamperDetected, true);
  assert.equal(resTamper.recommendation, 'Hold');
  assert.ok(resTamper.tamperReasons.some((r) => r.includes('Artifact hash mismatch')));

  // (b) Spoofed hardwareVerified=true without matching raw R02A receipt
  const spoofHwCand = structuredClone(candidate);
  spoofHwCand.hardwareVerified = true;
  const resSpoofHw = verify_release(spoofHwCand, rawReceipts);
  assert.equal(resSpoofHw.tamperDetected, true);
  assert.equal(resSpoofHw.recommendation, 'Hold');
  assert.ok(resSpoofHw.tamperReasons.some((r) => r.includes('Spoofed hardwareVerified=true')));

  // (c) Dropped compliance guard in raw R03B
  const badReceipts = structuredClone(rawReceipts);
  badReceipts.r03b.data.negativeGuards.leakedCredentialBlocked = false;
  const resBadComp = verify_release(candidate, badReceipts);
  assert.equal(resBadComp.tamperDetected, true);
  assert.equal(resBadComp.recommendation, 'Hold');
  assert.ok(resBadComp.tamperReasons.some((r) => r.includes('R03B compliance')));
});

test('R04B transitions cleanly to ReadyForApproval (never Released) when all host receipts are verified', () => {
  const { candidate, rawReceipts } = loadRepoRawReceipts();
  const fullCand = structuredClone(candidate);
  const fullReceipts = structuredClone(rawReceipts);

  fullCand.hardwareVerified = true;
  fullCand.signingCompleted = true;
  fullReceipts.r02a.data.hardwareVerified = true;
  fullReceipts.r02a.data.provenance = 'host_measured';
  fullReceipts.r01a.data.signingPolicy.allSigningCompleted = true;
  fullReceipts.r01a.data.signingPolicy.allNotarizationCompleted = true;
  fullReceipts.hostExecution = {
    cargoTestAndReleaseBuildVerified: true,
    godotHeadlessVerified: true,
  };

  const res = verify_release(fullCand, fullReceipts);
  assert.equal(res.tamperDetected, false);
  assert.equal(res.blockingReasons.length, 0);
  assert.equal(res.recommendation, 'ReadyForApproval');
  assert.equal(res.publishAuthority, false);
});

test('R04B fixture r04b.json exists and matches its top-level SHA-256', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), 'r04b.json must exist');
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(raw.ticket, 'R04B');
  assert.equal(raw.recommendation, 'Hold');
  assert.equal(raw.publishAuthority, false);
  assert.equal(raw.tamperDetected, false);
  assert.equal(raw.blockingReasons.length, 4);

  const { sha256, ...body } = raw;
  assert.equal(sha256, sha256Hex(JSON.stringify(body)));
});
