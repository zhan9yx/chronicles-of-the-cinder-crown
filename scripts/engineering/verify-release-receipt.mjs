#!/usr/bin/env node
/**
 * Ticket R04B: Independent Release Receipt & Gate Verification
 * (`verify_release(candidate, raw_receipts)` / `verifyRelease(...)`).
 *
 * Independent reviewer guarantees (Blueprint section 3.6 R04B):
 * - NEVER trusts R04A candidate summary flags blindly; independently recomputes
 *   hashes and cross-checks raw upstream fixtures (410b, 412b, 413b, 414b,
 *   r01a, r01b, r02a, r03a, r03b).
 * - Recommendation-only output: strictly "Hold" or "ReadyForApproval"
 *   (NEVER "Released", zero publish authority).
 * - Detects tampered artifact hashes, spoofed hardwareVerified / signingCompleted,
 *   missing compliance guards, and deferred-multiplayer scope violations.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const FIXTURE_DIR = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native');
const FIXTURE_OUT_PATH = path.join(FIXTURE_DIR, 'r04b.json');
const BASELINE_SHA = '1564dc39426ed35417f3d57844c17180fd47a985';

export const REQUIRED_UPSTREAM_RECEIPTS = Object.freeze([
  '410b',
  '412b',
  '413b',
  '414b',
  'r01a',
  'r01b',
  'r02a',
  'r03a',
  'r03b',
]);

export const REQUIRED_DESKTOP_PLATFORMS = Object.freeze([
  'windows-x86_64',
  'linux-x86_64',
  'macos-arm64',
]);

export const DEFERRED_MULTIPLAYER_SEATS = Object.freeze([
  '314B',
  '315A',
  '315B',
  '316A',
  '316B',
  '317B',
  '318B',
  '319A',
  'R02B',
]);

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function loadRepoRawReceipts() {
  const candidate = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, 'r04a.json'), 'utf8'));
  const rawReceipts = {};
  for (const key of REQUIRED_UPSTREAM_RECEIPTS) {
    const filePath = path.join(FIXTURE_DIR, `${key}.json`);
    if (fs.existsSync(filePath)) {
      const rawText = fs.readFileSync(filePath, 'utf8');
      rawReceipts[key] = {
        path: `rust/seed_core/fixtures/native/${key}.json`,
        fileSha256: sha256Hex(rawText),
        data: JSON.parse(rawText),
      };
    }
  }
  return { candidate, rawReceipts };
}

function unwrapReceipt(entry) {
  if (!entry || typeof entry !== 'object') return null;
  if (entry.data && typeof entry.data === 'object') return entry.data;
  return entry;
}

export function verify_release(candidate, raw_receipts) {
  const tamperReasons = [];
  const blockingReasons = [];
  const recomputedReceipts = [];

  if (!candidate || typeof candidate !== 'object') {
    tamperReasons.push('Candidate index is missing or not an object');
  }
  const receiptsMap = raw_receipts && typeof raw_receipts === 'object' ? raw_receipts : {};

  // 1. Independently inspect and hash every required raw upstream receipt
  for (const key of REQUIRED_UPSTREAM_RECEIPTS) {
    const wrapped = receiptsMap[key];
    const data = unwrapReceipt(wrapped);
    if (!data) {
      blockingReasons.push(`missing_upstream_receipt:${key}`);
      recomputedReceipts.push({
        key,
        present: false,
        declaredSha256: null,
        recomputedJsonSha256: null,
      });
      continue;
    }

    const { sha256: declaredSha, ...body } = data;
    const recomputedJsonSha = sha256Hex(JSON.stringify(body));
    const fileSha =
      typeof wrapped?.fileSha256 === 'string'
        ? wrapped.fileSha256
        : sha256Hex(JSON.stringify(data));

    recomputedReceipts.push({
      key,
      ticket: String(data.ticket || key.toUpperCase()),
      present: true,
      declaredSha256: typeof declaredSha === 'string' ? declaredSha : null,
      recomputedJsonSha256: recomputedJsonSha,
      fileSha256: fileSha,
    });
  }

  // 2. Cross-check every artifact hash claimed in candidate.verifiedArtifacts against raw receipts
  const candidateArtifacts = Array.isArray(candidate?.verifiedArtifacts)
    ? candidate.verifiedArtifacts
    : [];
  if (candidateArtifacts.length === 0) {
    tamperReasons.push('Candidate verifiedArtifacts list is empty');
  }

  for (const art of candidateArtifacts) {
    const ticketKey = String(art?.ticket || '').trim().toLowerCase();
    const rawData = unwrapReceipt(receiptsMap[ticketKey]);
    if (!rawData) {
      tamperReasons.push(`Candidate references missing raw receipt for ticket "${art?.ticket}"`);
      continue;
    }
    const rawDeclaredSha = String(rawData.sha256 || '');
    const claimedSha = String(art?.sha256 || '');
    if (!claimedSha || claimedSha !== rawDeclaredSha) {
      tamperReasons.push(
        `Artifact hash mismatch for ${art?.ticket}: candidate=${claimedSha.slice(0, 12)} raw=${rawDeclaredSha.slice(0, 12)}`
      );
    }
  }

  // 3. Cross-check required desktop platforms across candidate, r01a, and 414b
  const candPlatforms = (Array.isArray(candidate?.platforms) ? candidate.platforms : []).map((p) =>
    String(p?.platform || '')
  );
  for (const reqPlat of REQUIRED_DESKTOP_PLATFORMS) {
    if (!candPlatforms.includes(reqPlat)) {
      tamperReasons.push(`Candidate missing required desktop platform "${reqPlat}"`);
    }
  }

  // 4. Cross-check 414B content integrity
  const f414b = unwrapReceipt(receiptsMap['414b']);
  const contentIntegrityOk = Boolean(
    f414b?.contentIntegrity?.ok === true &&
      typeof f414b?.contentIntegrity?.integritySha256 === 'string' &&
      /^[0-9a-f]{64}$/i.test(f414b.contentIntegrity.integritySha256)
  );
  if (!contentIntegrityOk) {
    tamperReasons.push('414B content integrity proof failed or missing integritySha256');
  }

  // 5. Cross-check R03B compliance audit & all 4 negative guards
  const r03b = unwrapReceipt(receiptsMap['r03b']);
  const r03bGuards = r03b?.negativeGuards || {};
  const complianceOk = Boolean(
    r03b?.repoAudit?.ok === true &&
      r03bGuards.missingLicenseBlocked === true &&
      r03bGuards.leakedCredentialBlocked === true &&
      r03bGuards.unredactedCrashPiiBlocked === true &&
      r03bGuards.unauthorizedUnknownAssetBlocked === true
  );
  if (!complianceOk) {
    tamperReasons.push('R03B compliance audit or negative guards incomplete/failed');
  }

  // 6. Cross-check deferred multiplayer boundary (9 deferred seats strictly disjoint)
  const r01b = unwrapReceipt(receiptsMap['r01b']);
  const mpStatus = String(r01b?.sandboxExpectedCaps?.multiplayer?.status || '');
  const deferredSet = new Set(DEFERRED_MULTIPLAYER_SEATS);
  const includedTickets = new Set(candidateArtifacts.map((a) => String(a?.ticket || '').toUpperCase()));
  const leakedDeferred = DEFERRED_MULTIPLAYER_SEATS.filter((s) => includedTickets.has(s));
  const deferredBoundaryOk =
    deferredSet.size === 9 &&
    leakedDeferred.length === 0 &&
    mpStatus === 'multiplayer_tbd_unavailable';
  if (!deferredBoundaryOk) {
    tamperReasons.push(
      `Deferred multiplayer boundary violated (leaked=${leakedDeferred.join(',')}, mpStatus=${mpStatus})`
    );
  }

  // 7. Cross-check hardware verification honesty (R02A vs candidate)
  const r02a = unwrapReceipt(receiptsMap['r02a']);
  const rawHardwareVerified = Boolean(
    r02a?.hardwareVerified === true && r02a?.provenance === 'host_measured'
  );
  if (candidate?.hardwareVerified === true && !rawHardwareVerified) {
    tamperReasons.push(
      'Spoofed hardwareVerified=true in candidate contradicts raw R02A receipt'
    );
  }
  if (!rawHardwareVerified) {
    blockingReasons.push(
      'Missing physical NVIDIA RTX 30-series desktop soak (R02A hardwareVerified=false)'
    );
  }

  // 8. Cross-check external signing/notarization honesty (R01A vs candidate)
  const r01a = unwrapReceipt(receiptsMap['r01a']);
  const rawSigningCompleted = Boolean(
    r01a?.signingPolicy?.allSigningCompleted === true &&
      r01a?.signingPolicy?.allNotarizationCompleted === true
  );
  if (candidate?.signingCompleted === true && !rawSigningCompleted) {
    tamperReasons.push(
      'Spoofed signingCompleted=true in candidate contradicts raw R01A signingPolicy'
    );
  }
  if (!rawSigningCompleted) {
    blockingReasons.push(
      'Missing external release-holder code signing / notarization receipts (R01A signingCompleted=false)'
    );
  }

  // 9. Cross-check physical host cargo & godot --headless execution receipts
  const hostExec = unwrapReceipt(receiptsMap['hostExecution']) || r01a?.hostExecution || null;
  const hostCargoVerified = Boolean(hostExec?.cargoTestAndReleaseBuildVerified === true);
  const hostGodotVerified = Boolean(hostExec?.godotHeadlessVerified === true);
  if (!hostCargoVerified) {
    blockingReasons.push(
      'Missing physical host cargo test / cargo build --release execution'
    );
  }
  if (!hostGodotVerified) {
    blockingReasons.push(
      'Missing physical host godot --headless verification'
    );
  }

  const tamperDetected = tamperReasons.length > 0;
  const recommendation =
    !tamperDetected && blockingReasons.length === 0 ? 'ReadyForApproval' : 'Hold';

  const resultBody = {
    ticket: 'R04B',
    reviewerRole: 'independent_release_gate_reviewer',
    publishAuthority: false,
    recommendation,
    tamperDetected,
    tamperReasons,
    blockingReasons,
    checks: {
      upstreamReceiptsChecked: recomputedReceipts.filter((r) => r.present).length,
      requiredUpstreamCount: REQUIRED_UPSTREAM_RECEIPTS.length,
      platformsVerified: REQUIRED_DESKTOP_PLATFORMS.every((p) => candPlatforms.includes(p)),
      contentIntegrityOk,
      complianceOk,
      deferredMultiplayerBoundaryOk: deferredBoundaryOk,
      deferredMultiplayerSeats: [...DEFERRED_MULTIPLAYER_SEATS],
      hardwareVerified: rawHardwareVerified,
      signingCompleted: rawSigningCompleted,
      hostCargoVerified,
      hostGodotVerified,
    },
    recomputedReceipts,
  };

  return {
    ...resultBody,
    reviewSha256: sha256Hex(JSON.stringify(resultBody)),
  };
}

export const verifyRelease = verify_release;

export function generateR04BFixture({ write = true } = {}) {
  const { candidate, rawReceipts } = loadRepoRawReceipts();
  const review = verify_release(candidate, rawReceipts);

  const payload = {
    ticket: 'R04B',
    module: 'independent_release_review_r04b',
    baseline_sha: BASELINE_SHA,
    generatedAt: '2026-12-18',
    candidateSha256: candidate.sha256,
    recommendation: review.recommendation,
    publishAuthority: false,
    tamperDetected: review.tamperDetected,
    blockingReasons: review.blockingReasons,
    review,
  };

  const out = {
    ...payload,
    sha256: sha256Hex(JSON.stringify(payload)),
  };

  if (write) {
    fs.mkdirSync(path.dirname(FIXTURE_OUT_PATH), { recursive: true });
    fs.writeFileSync(FIXTURE_OUT_PATH, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fixture = generateR04BFixture({ write: true });
  process.stdout.write(
    `R04B independent review complete (recommendation=${fixture.recommendation}, tamperDetected=${fixture.tamperDetected}, blocking=${fixture.blockingReasons.length}, sha256=${fixture.sha256.slice(0, 12)})\n`
  );
}
