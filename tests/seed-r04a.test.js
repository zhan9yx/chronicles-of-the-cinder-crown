import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  DEFAULT_FIXTURE_PATH,
  assemble_verified,
  assembleVerified,
  buildCandidateIndexFromRepo,
  loadUpstreamEvidenceMatrix,
} from "../scripts/engineering/assemble-release-candidate.mjs";

test("assemble_verified produces deterministic CandidateIndex from real upstream fixtures", () => {
  assert.equal(assembleVerified, assemble_verified);
  const matrix = loadUpstreamEvidenceMatrix();
  const index = assemble_verified(matrix);

  assert.equal(index.ok, true);
  assert.equal(index.ticket, "R04A");
  assert.equal(index.status, "candidate_pending_host_signoff");
  assert.equal(index.hardwareVerified, false);
  assert.equal(index.signingCompleted, false);
  assert.equal(index.publishPermissions.steamPushAllowed, false);
  assert.equal(index.publishPermissions.pagesPushAllowed, false);
  assert.equal(index.publishPermissions.gitPushAllowed, false);

  assert.equal(index.verifiedArtifacts.length, 6);
  for (const artifact of index.verifiedArtifacts) {
    assert.equal(artifact.verified, true);
    assert.match(artifact.sha256, /^[a-f0-9]{64}$/);
  }

  assert.equal(index.platforms.length, 3);
  for (const plat of index.platforms) {
    assert.equal(plat.minimumSpecs.qualityTiers.length, 4);
    assert.deepEqual(
      plat.minimumSpecs.qualityTiers.map((t) => t.tier),
      ["Low", "Med", "High", "Ultra"]
    );
    assert.equal(plat.platformCapabilities.offline_degradation, true);
    assert.equal(plat.platformCapabilities.invites.status, "multiplayer_tbd_unavailable");
  }

  assert.equal(index.rollbackAvailability.available, true);
  assert.equal(index.rollbackAvailability.futureSaveRejected, true);
  assert.equal(index.knownGaps.length, 4);
});

test("assemble_verified rejects unverified or missing-hash artifacts", () => {
  const matrix = loadUpstreamEvidenceMatrix();
  const unverifiedMatrix = {
    ...matrix,
    artifacts: [
      ...matrix.artifacts,
      {
        id: "unverified_sample",
        ticket: "R99",
        path: "fake.json",
        verified: false,
        sha256: "a".repeat(64),
      },
    ],
  };
  const res1 = assemble_verified(unverifiedMatrix);
  assert.equal(res1.ok, false);
  assert.equal(res1.status, "rejected");

  const missingHashMatrix = {
    ...matrix,
    artifacts: [
      ...matrix.artifacts,
      {
        id: "missing_hash_sample",
        ticket: "R99",
        path: "fake.json",
        verified: true,
        sha256: "not-a-sha256",
      },
    ],
  };
  const res2 = assemble_verified(missingHashMatrix);
  assert.equal(res2.ok, false);
  assert.equal(res2.status, "rejected");
});

test("assemble_verified rejects swapped binary hash mismatch and spoofed released status", () => {
  const matrix = loadUpstreamEvidenceMatrix();

  // Swapped binary invalidating evidence
  const swappedMatrix = {
    ...matrix,
    artifacts: matrix.artifacts.map((a, idx) =>
      idx === 0 ? { ...a, expectedSha256: "0".repeat(64) } : a
    ),
  };
  const resSwap = assemble_verified(swappedMatrix);
  assert.equal(resSwap.ok, false);
  assert.equal(resSwap.status, "rejected");

  // Spoofed "released" status while hardware/signing gaps remain
  const spoofedMatrix = {
    ...matrix,
    requestedStatus: "released",
  };
  const resSpoof = assemble_verified(spoofedMatrix);
  assert.equal(resSpoof.ok, false);
  assert.equal(resSpoof.status, "rejected");
});

test("assemble_verified rejects missing rollback target", () => {
  const matrix = loadUpstreamEvidenceMatrix();
  const noRollbackMatrix = {
    ...matrix,
    rollbackAvailability: { available: false },
  };
  const res = assemble_verified(noRollbackMatrix);
  assert.equal(res.ok, false);
  assert.equal(res.status, "rejected");
});

test("r04a.json fixture exists and matches deterministic buildCandidateIndexFromRepo output", () => {
  assert.equal(fs.existsSync(DEFAULT_FIXTURE_PATH), true);
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, "utf8"));
  const fresh = buildCandidateIndexFromRepo({ writeFixture: false });
  assert.equal(onDisk.ticket, "R04A");
  assert.equal(onDisk.ok, true);
  assert.equal(onDisk.sha256, fresh.sha256);
  assert.deepEqual(onDisk, fresh);
});
