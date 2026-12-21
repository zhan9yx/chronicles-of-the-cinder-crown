import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  canonicalJson,
  checkPatchVersionTransition,
  createSignedDeltaBundle,
  sha256Hex,
} from "../scripts/export/lib/release-delta.mjs";
import {
  DEFAULT_FIXTURE_PATH,
  rollback,
  runUpdateRehearsal,
  stage_update,
  switch as switchAlias,
  switch_root,
  validate,
  verifyRollbackSaveGuard,
} from "../scripts/engineering/rehearse-seed-update.mjs";

function makeRoot(version, saveSchemaVersion, payload) {
  const contentFiles = {
    "packs/world.bin": sha256Hex(Buffer.from(payload, "utf8")),
  };
  return {
    version,
    saveSchemaVersion,
    minSupportedSaveSchema: 1,
    files: {
      "release_manifest.json": canonicalJson({
        version,
        saveSchemaVersion,
        minSupportedSaveSchema: 1,
        contentFiles,
      }),
      "packs/world.bin": payload,
      "config/app.cfg": "singleplayer=true\n",
    },
  };
}

test("happy-path stage_update -> validate -> switch preserves both branches", () => {
  assert.equal(switchAlias, switch_root);
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const oldRoot = makeRoot("0.1.0", 1, "world-v010");
  const newRoot = makeRoot("0.1.1", 2, "world-v011");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "r03a-happy-"));
  try {
    const stageDir = path.join(tmpDir, "staged");
    const pointerPath = path.join(tmpDir, "active.json");

    const staged = stage_update(oldRoot, newRoot, {
      signingKey: privateKey,
      verificationKey: publicKey,
      algorithm: "ed25519",
      stagingDir: stageDir,
      availableBytes: 8 * 1024 * 1024,
      saveMeta: { schemaVersion: 1, writtenByVersion: "0.1.0" },
    });
    assert.equal(staged.ok, true);
    assert.equal(staged.unpacked, true);
    assert.equal(staged.verifyResult.verifiedBeforeUnpack, true);

    const validated = validate(staged);
    assert.equal(validated.ok, true);
    assert.equal(validated.validated, true);

    const switched = switchAlias(validated, { activePointerPath: pointerPath });
    assert.equal(switched.ok, true);
    assert.equal(switched.activeBranch, "new");
    assert.equal(switched.activeVersion, "0.1.1");
    assert.deepEqual(switched.branchesPreserved, { oldRoot: true, newRoot: true });
    assert.equal(fs.existsSync(path.join(stageDir, "packs/world.bin")), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("out-of-space rejection blocks update strictly before unpack", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const oldRoot = makeRoot("0.1.0", 1, "world-v010");
  const newRoot = makeRoot("0.1.1", 2, "world-v011");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "r03a-space-"));
  try {
    const stageDir = path.join(tmpDir, "staged_should_not_exist");
    const staged = stage_update(oldRoot, newRoot, {
      signingKey: privateKey,
      verificationKey: publicKey,
      algorithm: "ed25519",
      stagingDir: stageDir,
      availableBytes: 32,
    });
    assert.equal(staged.ok, false);
    assert.equal(staged.unpacked, false);
    assert.equal(staged.reason, "insufficient_disk_space");
    assert.equal(fs.existsSync(stageDir), false);
    assert.equal(staged.activeBranch, "old");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("invalid version jump and downgrade are rejected during validation", () => {
  assert.equal(checkPatchVersionTransition("0.1.0", "0.1.3").reason, "invalid_version_skip");
  assert.equal(checkPatchVersionTransition("0.1.0", "0.3.0").reason, "invalid_version_skip");
  assert.equal(checkPatchVersionTransition("0.1.2", "0.1.1").reason, "version_downgrade_rejected");

  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const oldRoot = makeRoot("0.1.0", 1, "world-v010");
  const skippedRoot = makeRoot("0.1.3", 2, "world-v013");

  const staged = stage_update(oldRoot, skippedRoot, {
    signingKey: privateKey,
    verificationKey: publicKey,
    algorithm: "ed25519",
    availableBytes: 8 * 1024 * 1024,
  });
  const validated = validate(staged);
  assert.equal(validated.ok, false);
  assert.equal(validated.reason, "invalid_version_skip");

  const switched = switch_root(validated);
  assert.equal(switched.activeBranch, "old");
  assert.equal(switched.rolledBack, true);
});

test("bad signature and corrupt chunk are rejected strictly BEFORE unpack", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const oldRoot = makeRoot("0.1.0", 1, "world-v010");
  const newRoot = makeRoot("0.1.1", 2, "world-v011");

  const validBundle = createSignedDeltaBundle(oldRoot, newRoot, privateKey, {
    algorithm: "ed25519",
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "r03a-sig-"));
  try {
    const stageDir = path.join(tmpDir, "must_stay_empty");

    const badSigBundle = {
      ...validBundle,
      signature: Buffer.from("forged-signature-payload").toString("base64"),
    };
    const resBadSig = stage_update(oldRoot, newRoot, {
      bundle: badSigBundle,
      verificationKey: publicKey,
      stagingDir: stageDir,
    });
    assert.equal(resBadSig.ok, false);
    assert.equal(resBadSig.unpacked, false);
    assert.equal(resBadSig.reason, "bad_signature");
    assert.equal(fs.existsSync(stageDir), false);

    const corruptChunkBundle = {
      ...validBundle,
      chunkPayloads: {
        ...validBundle.chunkPayloads,
        "packs/world.bin": Buffer.from("tampered-chunk").toString("base64"),
      },
    };
    const resCorrupt = stage_update(oldRoot, newRoot, {
      bundle: corruptChunkBundle,
      verificationKey: publicKey,
      stagingDir: stageDir,
    });
    assert.equal(resCorrupt.ok, false);
    assert.equal(resCorrupt.unpacked, false);
    assert.equal(resCorrupt.reason, "corrupt_chunk_digest");
    assert.equal(fs.existsSync(stageDir), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("rollback restores oldRoot with both branches preserved and rejects future saves", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const oldRoot = makeRoot("0.1.0", 1, "world-v010");
  const newRoot = makeRoot("0.1.1", 2, "world-v011");

  const staged = stage_update(oldRoot, newRoot, {
    signingKey: privateKey,
    verificationKey: publicKey,
    algorithm: "ed25519",
    availableBytes: 8 * 1024 * 1024,
  });
  const validated = validate(staged);

  // Simulate boot interruption -> automatic rollback to oldRoot
  const interrupted = switch_root(validated, { simulateBootInterrupt: true });
  assert.equal(interrupted.ok, false);
  assert.equal(interrupted.bootInterrupted, true);
  assert.equal(interrupted.autoRolledBack, true);
  assert.equal(interrupted.activeBranch, "old");
  assert.equal(interrupted.activeVersion, "0.1.0");
  assert.deepEqual(interrupted.branchesPreserved, { oldRoot: true, newRoot: true });

  // Explicit rollback from switched state
  const switched = switch_root(validated);
  assert.equal(switched.ok, true);
  const rolled = rollback(switched);
  assert.equal(rolled.ok, true);
  assert.equal(rolled.rolledBack, true);
  assert.equal(rolled.activeBranch, "old");
  assert.equal(rolled.activeVersion, "0.1.0");
  assert.deepEqual(rolled.branchesPreserved, { oldRoot: true, newRoot: true });

  // Future save written by 0.1.1 (schema v2) must be rejected on rolled-back 0.1.0 (schema v1)
  const futureGuard = verifyRollbackSaveGuard(rolled, {
    schemaVersion: 2,
    writtenByVersion: "0.1.1",
  });
  assert.equal(futureGuard.ok, false);
  assert.equal(futureGuard.reason, "future_save_rejected_after_rollback");

  // Compatible old save (schema v1) is accepted
  const compatibleGuard = verifyRollbackSaveGuard(rolled, {
    schemaVersion: 1,
    writtenByVersion: "0.1.0",
  });
  assert.equal(compatibleGuard.ok, true);
});

test("r03a.json fixture exists and matches deterministic runUpdateRehearsal output", () => {
  assert.equal(fs.existsSync(DEFAULT_FIXTURE_PATH), true);
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, "utf8"));
  const fresh = runUpdateRehearsal({ writeFixture: false });
  assert.equal(onDisk.ticket, "R03A");
  assert.equal(onDisk.ok, true);
  assert.equal(onDisk.sha256, fresh.sha256);
  assert.deepEqual(onDisk, fresh);
});
