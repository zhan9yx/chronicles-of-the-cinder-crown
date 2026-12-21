import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  canonicalJson,
  checkDiskSpaceHeadroom,
  checkPatchVersionTransition,
  checkSaveCompatibility,
  computeRootDigest,
  createSignedDeltaBundle,
  loadReleaseRoot,
  rejectFutureSaveOnRollback,
  sha256Hex,
  verifySignatureBeforeUnpack,
} from "../export/lib/release-delta.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

export const DEFAULT_FIXTURE_PATH = path.join(
  REPO_ROOT,
  "rust/seed_core/fixtures/native/r03a.json"
);

const BASELINE_SHA = "1564dc39426ed35417f3d57844c17180fd47a985";
const GENERATED_AT = "2026-12-18";

function writeRootFilesToDir(dirPath, filesMap) {
  fs.mkdirSync(dirPath, { recursive: true });
  for (const relPath of Object.keys(filesMap).sort()) {
    const dest = path.join(dirPath, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const content = filesMap[relPath];
    fs.writeFileSync(dest, Buffer.isBuffer(content) ? content : Buffer.from(String(content), "utf8"));
  }
}

/**
 * Apply verified delta chunks onto a copy of oldRoot without mutating oldRoot.
 */
function unpackDeltaIntoStaging(oldLoaded, bundle, stagingDir) {
  const removedSet = new Set((bundle.manifest.chunks?.removed || []).map((c) => c.path));
  const stagedFiles = {};

  for (const relPath of Object.keys(oldLoaded.files).sort()) {
    if (!removedSet.has(relPath)) {
      stagedFiles[relPath] = Buffer.from(oldLoaded.files[relPath]);
    }
  }

  for (const relPath of Object.keys(bundle.chunkPayloads || {}).sort()) {
    stagedFiles[relPath] = Buffer.from(bundle.chunkPayloads[relPath], "base64");
  }

  if (stagingDir) {
    writeRootFilesToDir(stagingDir, stagedFiles);
  }

  return {
    rootDir: stagingDir || null,
    version: bundle.manifest.newVersion,
    saveSchemaVersion: bundle.manifest.newSaveSchemaVersion,
    minSupportedSaveSchema: bundle.manifest.minSupportedSaveSchema,
    files: stagedFiles,
  };
}

/**
 * Stage an update from oldRoot to newRoot.
 * Enforces:
 *   1. Cryptographic signature & chunk digest verification BEFORE unpack.
 *   2. Disk space headroom check BEFORE unpack.
 *   3. Non-destructive unpacking into a separate staging branch (oldRoot untouched).
 */
export function stage_update(oldRoot, newRoot, opts = {}) {
  const oldLoaded = loadReleaseRoot(oldRoot);
  const oldDigest = computeRootDigest(oldLoaded);

  let bundle = opts.bundle || null;
  if (!bundle) {
    if (!opts.signingKey) {
      return {
        ok: false,
        phase: "stage_update",
        reason: "missing_signing_key_or_bundle",
        unpacked: false,
        validated: false,
        switched: false,
        rolledBack: false,
        errors: ["Either opts.bundle or opts.signingKey is required"],
        oldRoot: oldLoaded,
        oldRootSha256: oldDigest.rootSha256,
        activeBranch: "old",
        activeRoot: oldLoaded,
        branchesPreserved: { oldRoot: true, newRoot: false },
      };
    }
    bundle = createSignedDeltaBundle(oldLoaded, newRoot, opts.signingKey, {
      algorithm: opts.algorithm,
    });
  }

  const verificationKey = opts.verificationKey ?? opts.signingKey;

  // Step 1: Verify signature and chunk digests strictly BEFORE unpack
  const verifyResult = verifySignatureBeforeUnpack(bundle, verificationKey);
  if (!verifyResult.ok) {
    return {
      ok: false,
      phase: "verify_before_unpack",
      reason: verifyResult.reason,
      unpacked: false,
      validated: false,
      switched: false,
      rolledBack: false,
      errors: verifyResult.errors,
      verifyResult,
      oldRoot: oldLoaded,
      oldRootSha256: oldDigest.rootSha256,
      bundle,
      activeBranch: "old",
      activeRoot: oldLoaded,
      branchesPreserved: { oldRoot: true, newRoot: false },
    };
  }

  // Step 2: Check disk space headroom BEFORE unpack
  const availableBytes =
    typeof opts.availableBytes === "number" ? opts.availableBytes : 64 * 1024 * 1024;
  const diskCheck = checkDiskSpaceHeadroom(bundle.manifest, availableBytes, opts);
  if (!diskCheck.ok) {
    return {
      ok: false,
      phase: "disk_space_check",
      reason: diskCheck.reason,
      unpacked: false,
      validated: false,
      switched: false,
      rolledBack: false,
      errors: [
        `Insufficient disk space: available=${diskCheck.availableBytes}, required=${diskCheck.requiredBytes}`,
      ],
      verifyResult,
      diskCheck,
      oldRoot: oldLoaded,
      oldRootSha256: oldDigest.rootSha256,
      bundle,
      activeBranch: "old",
      activeRoot: oldLoaded,
      branchesPreserved: { oldRoot: true, newRoot: false },
    };
  }

  // Step 3: Non-destructive unpack into isolated staging branch
  const stagingDir = opts.stagingDir || null;
  const stagedRoot = unpackDeltaIntoStaging(oldLoaded, bundle, stagingDir);
  const stagedDigest = computeRootDigest(stagedRoot);

  return {
    ok: true,
    phase: "staged",
    reason: "staged_verified_delta",
    unpacked: true,
    validated: false,
    switched: false,
    rolledBack: false,
    errors: [],
    verifyResult,
    diskCheck,
    oldRoot: oldLoaded,
    oldRootSha256: oldDigest.rootSha256,
    stagedRoot,
    stagedRootSha256: stagedDigest.rootSha256,
    bundle,
    saveMeta: opts.saveMeta || null,
    activeBranch: "old",
    activeRoot: oldLoaded,
    branchesPreserved: { oldRoot: true, newRoot: true },
  };
}

/**
 * Jointly validate old/new content manifests, patch version monotonicity,
 * staged digest integrity, and save-schema compatibility.
 */
export function validate(staged, opts = {}) {
  if (!staged || !staged.ok || !staged.unpacked || !staged.verifyResult?.verifiedBeforeUnpack) {
    return {
      ...(staged || {}),
      ok: false,
      phase: "validate",
      validated: false,
      reason: staged?.reason || "staging_incomplete",
      errors: staged?.errors?.length ? staged.errors : ["Cannot validate unstaged update"],
    };
  }

  const errors = [];
  const manifest = staged.bundle.manifest;

  // 1. Old root must still match its pre-update digest (non-destructive guarantee)
  const currentOldDigest = computeRootDigest(staged.oldRoot).rootSha256;
  const oldRootIntact =
    currentOldDigest === staged.oldRootSha256 &&
    currentOldDigest === manifest.oldRootSha256;
  if (!oldRootIntact) {
    errors.push("Old root digest mismatch during joint validation");
  }

  // 2. Staged root must match signed newRootSha256
  const currentStagedDigest = computeRootDigest(staged.stagedRoot).rootSha256;
  const newRootMatches = currentStagedDigest === manifest.newRootSha256;
  if (!newRootMatches) {
    errors.push(
      `Staged root digest mismatch: expected ${manifest.newRootSha256}, got ${currentStagedDigest}`
    );
  }

  // 3. Patch version monotonicity check (rejects skips & downgrades)
  const versionCheck = checkPatchVersionTransition(
    manifest.oldVersion,
    manifest.newVersion,
    opts
  );
  if (!versionCheck.ok) {
    errors.push(`Version transition rejected (${versionCheck.reason}): ${manifest.oldVersion} -> ${manifest.newVersion}`);
  }

  // 4. Joint content manifest verification (new manifest files present & hashed)
  let contentManifestValid = true;
  const newManifestBuf = staged.stagedRoot.files["release_manifest.json"];
  if (newManifestBuf) {
    try {
      const parsed = JSON.parse(newManifestBuf.toString("utf8"));
      if (parsed.version !== manifest.newVersion) {
        contentManifestValid = false;
        errors.push(`release_manifest.json version ${parsed.version} != delta ${manifest.newVersion}`);
      }
      if (parsed.contentFiles && typeof parsed.contentFiles === "object") {
        for (const [relPath, expectedSha] of Object.entries(parsed.contentFiles)) {
          const buf = staged.stagedRoot.files[relPath];
          if (!buf) {
            contentManifestValid = false;
            errors.push(`Content manifest missing file: ${relPath}`);
          } else if (sha256Hex(buf) !== expectedSha) {
            contentManifestValid = false;
            errors.push(`Content manifest hash mismatch for ${relPath}`);
          }
        }
      }
    } catch (err) {
      contentManifestValid = false;
      errors.push(`Invalid release_manifest.json: ${err.message}`);
    }
  }

  // 5. Save-schema compatibility check
  const saveMeta = opts.saveMeta ?? staged.saveMeta ?? null;
  const saveCheck = checkSaveCompatibility(
    {
      version: manifest.oldVersion,
      saveSchemaVersion: manifest.oldSaveSchemaVersion,
    },
    {
      version: manifest.newVersion,
      saveSchemaVersion: manifest.newSaveSchemaVersion,
      minSupportedSaveSchema: manifest.minSupportedSaveSchema,
    },
    saveMeta
  );
  if (!saveCheck.ok) {
    errors.push(`Save compatibility rejected (${saveCheck.reason})`);
  }

  const ok = errors.length === 0;
  const primaryReason = ok
    ? "joint_validation_passed"
    : !versionCheck.ok
      ? versionCheck.reason
      : !saveCheck.ok
        ? saveCheck.reason
        : !newRootMatches
          ? "staged_digest_mismatch"
          : !contentManifestValid
            ? "content_manifest_invalid"
            : "old_root_integrity_failed";

  return {
    ...staged,
    ok,
    phase: "validate",
    validated: ok,
    reason: primaryReason,
    errors,
    checks: {
      oldRootIntact,
      newRootMatches,
      versionCheck,
      contentManifestValid,
      saveCheck,
    },
  };
}

/**
 * Roll back cleanly to the compatible oldRoot while preserving BOTH branches non-destructively.
 */
export function rollback(staged, opts = {}) {
  if (!staged || !staged.oldRoot) {
    return {
      ok: false,
      phase: "rollback",
      rolledBack: false,
      reason: "missing_compatible_old_root",
      errors: ["No compatible oldRoot available for rollback"],
    };
  }

  const verifiedOldDigest = computeRootDigest(staged.oldRoot).rootSha256;
  const oldRootVerified = verifiedOldDigest === staged.oldRootSha256;
  const hasNewBranch = Boolean(staged.stagedRoot);

  // If workspace pointer file is used, write active pointer back to old root
  if (opts.activePointerPath) {
    fs.writeFileSync(
      opts.activePointerPath,
      JSON.stringify(
        {
          activeBranch: "old",
          version: staged.oldRoot.version,
          saveSchemaVersion: staged.oldRoot.saveSchemaVersion,
          rootSha256: verifiedOldDigest,
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  }

  return {
    ...staged,
    ok: oldRootVerified,
    phase: "rollback",
    switched: false,
    rolledBack: oldRootVerified,
    reason: opts.rollbackTrigger || "rolled_back_to_compatible_old_root",
    activeBranch: "old",
    activeRoot: staged.oldRoot,
    activeVersion: staged.oldRoot.version,
    activeRootSha256: verifiedOldDigest,
    oldRootVerified,
    branchesPreserved: {
      oldRoot: true,
      newRoot: hasNewBranch,
    },
    futureSaveGuardActive: true,
  };
}

/**
 * Atomically switch active root to staged newRoot while preserving oldRoot for rollback.
 * If boot/startup is interrupted (opts.simulateBootInterrupt), automatically rolls back to oldRoot.
 */
export function switch_root(staged, opts = {}) {
  if (!staged || !staged.ok || !staged.validated) {
    return rollback(staged, {
      ...opts,
      rollbackTrigger: staged?.reason
        ? `switch_blocked_${staged.reason}`
        : "switch_blocked_unvalidated",
    });
  }

  // Simulate startup interruption right after switching pointer -> must cleanly roll back to oldRoot
  if (opts.simulateBootInterrupt === true) {
    const rb = rollback(staged, {
      ...opts,
      rollbackTrigger: "boot_interrupted_auto_rollback",
    });
    return {
      ...rb,
      ok: false,
      bootInterrupted: true,
      autoRolledBack: rb.rolledBack,
      errors: ["Startup interrupted during switch; automatically rolled back to compatible oldRoot"],
    };
  }

  if (opts.activePointerPath) {
    fs.writeFileSync(
      opts.activePointerPath,
      JSON.stringify(
        {
          activeBranch: "new",
          version: staged.stagedRoot.version,
          saveSchemaVersion: staged.stagedRoot.saveSchemaVersion,
          rootSha256: staged.stagedRootSha256,
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  }

  return {
    ...staged,
    ok: true,
    phase: "switched",
    switched: true,
    rolledBack: false,
    reason: "switched_to_new_root",
    activeBranch: "new",
    activeRoot: staged.stagedRoot,
    activeVersion: staged.stagedRoot.version,
    activeRootSha256: staged.stagedRootSha256,
    branchesPreserved: {
      oldRoot: true,
      newRoot: true,
    },
  };
}

export { switch_root as switch };

/**
 * Helper to verify that a future save created by a newer release is rejected after rollback.
 */
export function verifyRollbackSaveGuard(activeState, saveMeta) {
  const activeMeta = {
    version: activeState?.activeRoot?.version || activeState?.activeVersion,
    saveSchemaVersion: activeState?.activeRoot?.saveSchemaVersion ?? 1,
  };
  return rejectFutureSaveOnRollback(activeMeta, saveMeta);
}

function buildRehearsalRoot({ version, saveSchemaVersion, minSupportedSaveSchema, packPayload }) {
  const contentFiles = {
    "packs/core_world.bin": sha256Hex(Buffer.from(packPayload, "utf8")),
    "bin/seed_gdext.meta": sha256Hex(Buffer.from(`gdext-4.7.2-${version}`, "utf8")),
  };
  const releaseManifest = canonicalJson({
    version,
    saveSchemaVersion,
    minSupportedSaveSchema,
    contentFiles,
  });
  return {
    version,
    saveSchemaVersion,
    minSupportedSaveSchema,
    files: {
      "release_manifest.json": releaseManifest,
      "packs/core_world.bin": packPayload,
      "bin/seed_gdext.meta": `gdext-4.7.2-${version}`,
      "config/runtime.cfg": "mode=singleplayer\noffline_degradation=true\n",
    },
  };
}

/**
 * Run deterministic update and failure-rollback rehearsals and produce fixture payload.
 */
export function runUpdateRehearsal(opts = {}) {
  const writeFixture = opts.writeFixture !== false;
  const outPath = opts.outPath || DEFAULT_FIXTURE_PATH;

  // Ephemeral in-memory Ed25519 keypair (never written to disk or fixture)
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");

  const oldRoot = buildRehearsalRoot({
    version: "0.1.0-rc1",
    saveSchemaVersion: 1,
    minSupportedSaveSchema: 1,
    packPayload: "seed-world-pack-rc1-deterministic-payload",
  });
  const newRoot = buildRehearsalRoot({
    version: "0.1.0-rc2",
    saveSchemaVersion: 2,
    minSupportedSaveSchema: 1,
    packPayload: "seed-world-pack-rc2-deterministic-payload-v2",
  });
  const skippedRoot = buildRehearsalRoot({
    version: "0.1.3",
    saveSchemaVersion: 2,
    minSupportedSaveSchema: 1,
    packPayload: "seed-world-pack-skipped-version",
  });

  const tempWorkDir = fs.mkdtempSync(path.join(os.tmpdir(), "seed-r03a-"));
  let fixturePayload;
  try {
    const oldDir = path.join(tempWorkDir, "branch_old");
    const stageDir = path.join(tempWorkDir, "branch_new");
    const pointerPath = path.join(tempWorkDir, "active_root.json");
    writeRootFilesToDir(oldDir, oldRoot.files);

    // 1. Happy path: stage_update -> validate -> switch_root
    const stagedHappy = stage_update(oldDir, newRoot, {
      signingKey: privateKey,
      verificationKey: publicKey,
      algorithm: "ed25519",
      stagingDir: stageDir,
      availableBytes: 10 * 1024 * 1024,
      saveMeta: { schemaVersion: 1, writtenByVersion: "0.1.0-rc1" },
    });
    const validatedHappy = validate(stagedHappy);
    const switchedHappy = switch_root(validatedHappy, { activePointerPath: pointerPath });

    // 2. Rollback rehearsal + future-save rejection
    const rolledBackHappy = rollback(switchedHappy, { activePointerPath: pointerPath });
    const futureSaveGuard = verifyRollbackSaveGuard(rolledBackHappy, {
      schemaVersion: 2,
      writtenByVersion: "0.1.0-rc2",
    });

    // 3. Negative guard: insufficient disk space rejected BEFORE unpack
    const outOfSpace = stage_update(oldDir, newRoot, {
      signingKey: privateKey,
      verificationKey: publicKey,
      algorithm: "ed25519",
      availableBytes: 64,
    });

    // 4. Negative guard: invalid version skip rejected
    const stagedSkip = stage_update(oldDir, skippedRoot, {
      signingKey: privateKey,
      verificationKey: publicKey,
      algorithm: "ed25519",
      availableBytes: 10 * 1024 * 1024,
    });
    const validatedSkip = validate(stagedSkip);

    // 5. Negative guard: bad signature rejected BEFORE unpack
    const validBundle = createSignedDeltaBundle(oldDir, newRoot, privateKey, {
      algorithm: "ed25519",
    });
    const tamperedSigBundle = {
      ...validBundle,
      signature: Buffer.from("invalid-signature-bytes-0000").toString("base64"),
    };
    const badSig = stage_update(oldDir, newRoot, {
      bundle: tamperedSigBundle,
      verificationKey: publicKey,
    });

    // 6. Negative guard: corrupt chunk rejected BEFORE unpack
    const corruptChunkBundle = {
      ...validBundle,
      chunkPayloads: {
        ...validBundle.chunkPayloads,
        "packs/core_world.bin": Buffer.from("corrupted-chunk-bytes").toString("base64"),
      },
    };
    const corruptChunk = stage_update(oldDir, newRoot, {
      bundle: corruptChunkBundle,
      verificationKey: publicKey,
    });

    // 7. Negative guard: boot interrupt triggers auto-rollback to oldRoot preserving both branches
    const bootInterrupt = switch_root(validatedHappy, {
      simulateBootInterrupt: true,
      activePointerPath: pointerPath,
    });

    // 8. Negative guard: incompatible save schema rejected
    const incompatibleSave = validate(stagedHappy, {
      saveMeta: { schemaVersion: 99, writtenByVersion: "9.0.0" },
    });

    const core = {
      ticket: "R03A",
      module: "release_update_rehearsal_r03a",
      baseline_sha: BASELINE_SHA,
      generatedAt: GENERATED_AT,
      happyPath: {
        oldVersion: oldRoot.version,
        newVersion: newRoot.version,
        verifiedBeforeUnpack: Boolean(stagedHappy.verifyResult?.verifiedBeforeUnpack),
        stagedOk: stagedHappy.ok,
        validatedOk: validatedHappy.ok,
        switchedOk: switchedHappy.ok,
        activeBranchAfterSwitch: switchedHappy.activeBranch,
        activeVersionAfterSwitch: switchedHappy.activeVersion,
        oldRootSha256: stagedHappy.oldRootSha256,
        newRootSha256: stagedHappy.stagedRootSha256,
        deltaCounts: stagedHappy.bundle.manifest.counts,
        branchesPreserved: switchedHappy.branchesPreserved,
      },
      rollbackRehearsal: {
        rolledBackOk: rolledBackHappy.ok && rolledBackHappy.rolledBack,
        activeBranchAfterRollback: rolledBackHappy.activeBranch,
        activeVersionAfterRollback: rolledBackHappy.activeVersion,
        oldRootVerified: rolledBackHappy.oldRootVerified,
        branchesPreserved: rolledBackHappy.branchesPreserved,
        futureSaveRejected: !futureSaveGuard.ok && futureSaveGuard.reason === "future_save_rejected_after_rollback",
      },
      negativeGuards: {
        outOfSpaceRejectedBeforeUnpack:
          !outOfSpace.ok && outOfSpace.unpacked === false && outOfSpace.reason === "insufficient_disk_space",
        invalidVersionJumpRejected:
          !validatedSkip.ok && validatedSkip.reason === "invalid_version_skip",
        badSignatureRejectedBeforeUnpack:
          !badSig.ok && badSig.unpacked === false && badSig.reason === "bad_signature",
        corruptChunkRejectedBeforeUnpack:
          !corruptChunk.ok && corruptChunk.unpacked === false && corruptChunk.reason === "corrupt_chunk_digest",
        bootInterruptAutoRolledBack:
          bootInterrupt.bootInterrupted === true &&
          bootInterrupt.autoRolledBack === true &&
          bootInterrupt.activeBranch === "old" &&
          bootInterrupt.branchesPreserved.oldRoot === true &&
          bootInterrupt.branchesPreserved.newRoot === true,
        incompatibleSaveRejected:
          !incompatibleSave.ok && incompatibleSave.reason === "save_newer_than_target_release",
      },
    };

    const allOk =
      core.happyPath.verifiedBeforeUnpack &&
      core.happyPath.switchedOk &&
      core.rollbackRehearsal.rolledBackOk &&
      core.rollbackRehearsal.futureSaveRejected &&
      Object.values(core.negativeGuards).every(Boolean);

    const sha256 = sha256Hex(canonicalJson(core));
    fixturePayload = {
      ...core,
      ok: allOk,
      sha256,
    };

    if (writeFixture) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, JSON.stringify(fixturePayload, null, 2) + "\n", "utf8");
    }
  } finally {
    fs.rmSync(tempWorkDir, { recursive: true, force: true });
  }

  return fixturePayload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = runUpdateRehearsal({ writeFixture: true });
  console.log(
    JSON.stringify({
      ok: result.ok,
      outPath: DEFAULT_FIXTURE_PATH,
      happyPathOk: result.happyPath.switchedOk,
      rollbackOk: result.rollbackRehearsal.rolledBackOk,
      negativeGuards: result.negativeGuards,
      sha256: result.sha256,
    })
  );
  process.exit(result.ok ? 0 : 1);
}
