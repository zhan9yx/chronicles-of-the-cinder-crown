import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_SAFETY_MARGIN_RATIO = 0.15;
export const DEFAULT_MIN_HEADROOM_BYTES = 4096;

/**
 * Deterministic canonical JSON serialization with recursively sorted object keys.
 */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalJson(item)).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .filter((k) => value[k] !== undefined)
      .map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k]))
      .join(",") +
    "}"
  );
}

export function sha256Hex(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Parse a semantic version string: MAJOR.MINOR.PATCH[-rcN|-alphaN|-betaN]
 */
export function parseSemver(versionStr) {
  if (typeof versionStr !== "string") {
    return null;
  }
  const trimmed = versionStr.trim().replace(/^v/, "");
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z]+)\.?(\d+))?$/.exec(trimmed);
  if (!match) {
    return null;
  }
  return {
    raw: versionStr,
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prereleaseTag: match[4] || null,
    prereleaseNum: match[5] !== undefined ? Number(match[5]) : null,
  };
}

/**
 * Compare two parsed semver objects. Returns -1 if a < b, 0 if equal, 1 if a > b.
 */
export function compareSemver(a, b) {
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  if (a.prereleaseTag === null && b.prereleaseTag === null) return 0;
  if (a.prereleaseTag === null && b.prereleaseTag !== null) return 1;
  if (a.prereleaseTag !== null && b.prereleaseTag === null) return -1;
  if (a.prereleaseTag !== b.prereleaseTag) {
    return a.prereleaseTag < b.prereleaseTag ? -1 : 1;
  }
  if (a.prereleaseNum !== b.prereleaseNum) {
    return a.prereleaseNum < b.prereleaseNum ? -1 : 1;
  }
  return 0;
}

/**
 * Enforces patch version monotonicity and rejects invalid version skips.
 * Allowed single-step transitions:
 *  - Prerelease step on same X.Y.Z: rcN -> rc(N+1) or rcN -> final X.Y.Z
 *  - Patch step: X.Y.Z -> X.Y.(Z+1)
 *  - Minor step: X.Y.Z -> X.(Y+1).0
 *  - Major step: X.Y.Z -> (X+1).0.0
 */
export function checkPatchVersionTransition(oldVersion, newVersion, opts = {}) {
  const oldV = parseSemver(oldVersion);
  const newV = parseSemver(newVersion);
  if (!oldV || !newV) {
    return {
      ok: false,
      reason: "invalid_semver_format",
      oldVersion,
      newVersion,
    };
  }
  const cmp = compareSemver(oldV, newV);
  if (cmp === 0) {
    return {
      ok: false,
      reason: "version_unchanged",
      oldVersion,
      newVersion,
    };
  }
  if (cmp > 0) {
    return {
      ok: false,
      reason: "version_downgrade_rejected",
      oldVersion,
      newVersion,
    };
  }

  if (opts.allowVersionJump === true) {
    return { ok: true, reason: "allowed_by_override", oldVersion, newVersion };
  }

  const sameCore =
    oldV.major === newV.major &&
    oldV.minor === newV.minor &&
    oldV.patch === newV.patch;

  if (sameCore) {
    // rcN -> rc(N+1) or rcN -> final
    if (oldV.prereleaseTag !== null && newV.prereleaseTag === null) {
      return { ok: true, reason: "prerelease_to_release", oldVersion, newVersion };
    }
    if (
      oldV.prereleaseTag !== null &&
      newV.prereleaseTag === oldV.prereleaseTag &&
      newV.prereleaseNum === oldV.prereleaseNum + 1
    ) {
      return { ok: true, reason: "prerelease_increment", oldVersion, newVersion };
    }
    return {
      ok: false,
      reason: "invalid_version_skip",
      oldVersion,
      newVersion,
    };
  }

  const isPatchStep =
    oldV.major === newV.major &&
    oldV.minor === newV.minor &&
    newV.patch === oldV.patch + 1 &&
    (newV.prereleaseNum === null || newV.prereleaseNum === 1);

  const isMinorStep =
    oldV.major === newV.major &&
    newV.minor === oldV.minor + 1 &&
    newV.patch === 0 &&
    (newV.prereleaseNum === null || newV.prereleaseNum === 1);

  const isMajorStep =
    newV.major === oldV.major + 1 &&
    newV.minor === 0 &&
    newV.patch === 0 &&
    (newV.prereleaseNum === null || newV.prereleaseNum === 1);

  if (isPatchStep || isMinorStep || isMajorStep) {
    return {
      ok: true,
      reason: isPatchStep
        ? "patch_increment"
        : isMinorStep
          ? "minor_increment"
          : "major_increment",
      oldVersion,
      newVersion,
    };
  }

  return {
    ok: false,
    reason: "invalid_version_skip",
    oldVersion,
    newVersion,
  };
}

/**
 * Check disk space headroom before unpacking.
 */
export function checkDiskSpaceHeadroom(deltaManifest, availableBytes, opts = {}) {
  if (typeof availableBytes !== "number" || !Number.isFinite(availableBytes) || availableBytes < 0) {
    return {
      ok: false,
      reason: "invalid_available_bytes",
      availableBytes,
      requiredBytes: null,
    };
  }
  const deltaBytes = Number(deltaManifest?.totalDeltaBytes || 0);
  const unpackedBytes = Number(deltaManifest?.totalUnpackedBytes || 0);
  const marginRatio =
    typeof opts.safetyMarginRatio === "number"
      ? opts.safetyMarginRatio
      : DEFAULT_SAFETY_MARGIN_RATIO;
  const minHeadroom =
    typeof opts.minHeadroomBytes === "number"
      ? opts.minHeadroomBytes
      : DEFAULT_MIN_HEADROOM_BYTES;
  const safetyMarginBytes = Math.max(Math.ceil(unpackedBytes * marginRatio), minHeadroom);
  const requiredBytes = deltaBytes + unpackedBytes + safetyMarginBytes;
  const ok = availableBytes >= requiredBytes;
  return {
    ok,
    reason: ok ? "sufficient_disk_space" : "insufficient_disk_space",
    availableBytes,
    requiredBytes,
    deltaBytes,
    unpackedBytes,
    safetyMarginBytes,
  };
}

/**
 * Jointly check save-schema compatibility for a forward update.
 */
export function checkSaveCompatibility(oldMeta, newMeta, saveMeta) {
  if (!saveMeta) {
    return { ok: true, reason: "no_existing_save" };
  }
  const saveSchema = Number(saveMeta.schemaVersion);
  const newMin = Number(newMeta?.minSupportedSaveSchema ?? 1);
  const newMax = Number(newMeta?.saveSchemaVersion ?? 1);
  const oldMax = Number(oldMeta?.saveSchemaVersion ?? 1);

  if (!Number.isInteger(saveSchema) || saveSchema < 1) {
    return {
      ok: false,
      reason: "invalid_save_schema_version",
      saveSchema,
    };
  }
  if (saveSchema > newMax) {
    return {
      ok: false,
      reason: "save_newer_than_target_release",
      saveSchema,
      targetSaveSchema: newMax,
    };
  }
  if (saveSchema < newMin) {
    return {
      ok: false,
      reason: "save_schema_too_old_for_target",
      saveSchema,
      minSupportedSaveSchema: newMin,
    };
  }
  return {
    ok: true,
    reason: saveSchema > oldMax ? "save_already_migrated" : "save_compatible",
    saveSchema,
    oldSaveSchema: oldMax,
    targetSaveSchema: newMax,
    migrationRequired: saveSchema < newMax,
  };
}

/**
 * Reject reading a future save after rolling back to an older release root.
 */
export function rejectFutureSaveOnRollback(activeRootMeta, saveMeta) {
  if (!saveMeta) {
    return { ok: true, reason: "no_save_present" };
  }
  const activeSchema = Number(activeRootMeta?.saveSchemaVersion ?? 1);
  const saveSchema = Number(saveMeta.schemaVersion ?? 1);
  if (saveSchema > activeSchema) {
    return {
      ok: false,
      reason: "future_save_rejected_after_rollback",
      activeSaveSchema: activeSchema,
      saveSchema,
    };
  }
  if (saveMeta.writtenByVersion && activeRootMeta?.version) {
    const activeV = parseSemver(activeRootMeta.version);
    const saveV = parseSemver(saveMeta.writtenByVersion);
    if (activeV && saveV && compareSemver(saveV, activeV) > 0) {
      return {
        ok: false,
        reason: "future_save_rejected_after_rollback",
        activeVersion: activeRootMeta.version,
        saveWrittenByVersion: saveMeta.writtenByVersion,
      };
    }
  }
  return {
    ok: true,
    reason: "save_compatible_with_active_root",
    activeSaveSchema: activeSchema,
    saveSchema,
  };
}

/**
 * Read a release root (either directory path on disk or in-memory descriptor)
 * into a normalized deterministic file map.
 */
export function loadReleaseRoot(rootInput) {
  if (typeof rootInput === "string") {
    const absDir = path.resolve(rootInput);
    if (!fs.existsSync(absDir)) {
      throw new Error(`Release root does not exist: ${absDir}`);
    }
    const files = {};
    const walk = (dir, relBase) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          walk(fullPath, relPath);
        } else if (entry.isFile()) {
          files[relPath] = fs.readFileSync(fullPath);
        }
      }
    };
    walk(absDir, "");
    let manifestMeta = {};
    if (files["release_manifest.json"]) {
      manifestMeta = JSON.parse(files["release_manifest.json"].toString("utf8"));
    }
    return {
      rootDir: absDir,
      version: manifestMeta.version || "0.0.0",
      saveSchemaVersion: Number(manifestMeta.saveSchemaVersion ?? 1),
      minSupportedSaveSchema: Number(manifestMeta.minSupportedSaveSchema ?? 1),
      contentManifest: manifestMeta.contentManifest || {},
      files,
    };
  }

  if (rootInput && typeof rootInput === "object") {
    const files = {};
    const rawFiles = rootInput.files || {};
    for (const relPath of Object.keys(rawFiles).sort()) {
      const val = rawFiles[relPath];
      files[relPath] = Buffer.isBuffer(val) ? val : Buffer.from(String(val), "utf8");
    }
    return {
      rootDir: rootInput.rootDir || null,
      version: rootInput.version || "0.0.0",
      saveSchemaVersion: Number(rootInput.saveSchemaVersion ?? 1),
      minSupportedSaveSchema: Number(rootInput.minSupportedSaveSchema ?? 1),
      contentManifest: rootInput.contentManifest || {},
      files,
    };
  }

  throw new Error("Invalid release root input");
}

export function computeRootDigest(loadedRoot) {
  const entries = Object.keys(loadedRoot.files)
    .sort()
    .map((relPath) => ({
      path: relPath,
      sizeBytes: loadedRoot.files[relPath].length,
      sha256: sha256Hex(loadedRoot.files[relPath]),
    }));
  return {
    rootSha256: sha256Hex(canonicalJson(entries)),
    files: entries,
    totalBytes: entries.reduce((sum, item) => sum + item.sizeBytes, 0),
  };
}

/**
 * Compute deterministic chunk diff between oldRoot and newRoot.
 */
export function computeRootDiff(oldRootInput, newRootInput) {
  const oldRoot = loadReleaseRoot(oldRootInput);
  const newRoot = loadReleaseRoot(newRootInput);

  const oldDigest = computeRootDigest(oldRoot);
  const newDigest = computeRootDigest(newRoot);

  const allPaths = Array.from(
    new Set([...Object.keys(oldRoot.files), ...Object.keys(newRoot.files)])
  ).sort();

  const added = [];
  const modified = [];
  const removed = [];
  const unchanged = [];
  const chunkPayloads = {};

  let totalDeltaBytes = 0;
  let totalUnpackedBytes = 0;

  for (const relPath of allPaths) {
    const oldBuf = oldRoot.files[relPath];
    const newBuf = newRoot.files[relPath];

    if (!oldBuf && newBuf) {
      const newSha = sha256Hex(newBuf);
      added.push({ path: relPath, oldSha256: null, newSha256: newSha, sizeBytes: newBuf.length });
      chunkPayloads[relPath] = newBuf.toString("base64");
      totalDeltaBytes += newBuf.length;
      totalUnpackedBytes += newBuf.length;
    } else if (oldBuf && !newBuf) {
      const oldSha = sha256Hex(oldBuf);
      removed.push({ path: relPath, oldSha256: oldSha, newSha256: null, sizeBytes: 0 });
    } else if (oldBuf && newBuf) {
      const oldSha = sha256Hex(oldBuf);
      const newSha = sha256Hex(newBuf);
      totalUnpackedBytes += newBuf.length;
      if (oldSha === newSha) {
        unchanged.push({ path: relPath, oldSha256: oldSha, newSha256: newSha, sizeBytes: newBuf.length });
      } else {
        modified.push({ path: relPath, oldSha256: oldSha, newSha256: newSha, sizeBytes: newBuf.length });
        chunkPayloads[relPath] = newBuf.toString("base64");
        totalDeltaBytes += newBuf.length;
      }
    }
  }

  const chunkPayloadDigestSha256 = sha256Hex(canonicalJson(chunkPayloads));

  const manifest = {
    schema: "seed.release_delta.v1",
    oldVersion: oldRoot.version,
    newVersion: newRoot.version,
    oldSaveSchemaVersion: oldRoot.saveSchemaVersion,
    newSaveSchemaVersion: newRoot.saveSchemaVersion,
    minSupportedSaveSchema: newRoot.minSupportedSaveSchema,
    oldRootSha256: oldDigest.rootSha256,
    newRootSha256: newDigest.rootSha256,
    chunkPayloadDigestSha256,
    totalDeltaBytes,
    totalUnpackedBytes,
    counts: {
      added: added.length,
      modified: modified.length,
      removed: removed.length,
      unchanged: unchanged.length,
    },
    chunks: {
      added,
      modified,
      removed,
      unchanged,
    },
  };

  return {
    manifest,
    chunkPayloads,
    oldRoot,
    newRoot,
  };
}

/**
 * Sign a delta bundle using either Ed25519 private KeyObject/PEM or HMAC-SHA256 secret.
 */
export function createSignedDeltaBundle(oldRootInput, newRootInput, signingKey, opts = {}) {
  const diff = computeRootDiff(oldRootInput, newRootInput);
  const canonicalManifest = canonicalJson(diff.manifest);
  const manifestBytes = Buffer.from(canonicalManifest, "utf8");
  const algorithm = opts.algorithm || (typeof signingKey === "string" || Buffer.isBuffer(signingKey) ? "hmac-sha256" : "ed25519");

  let signature;
  if (algorithm === "ed25519") {
    signature = crypto.sign(null, manifestBytes, signingKey).toString("base64");
  } else if (algorithm === "hmac-sha256") {
    signature = crypto.createHmac("sha256", signingKey).update(manifestBytes).digest("hex");
  } else {
    throw new Error(`Unsupported signing algorithm: ${algorithm}`);
  }

  return {
    manifest: diff.manifest,
    chunkPayloads: diff.chunkPayloads,
    algorithm,
    signature,
    manifestSha256: sha256Hex(manifestBytes),
  };
}

/**
 * Cryptographically verify bundle signature AND chunk payload digests strictly BEFORE unpack.
 */
export function verifySignatureBeforeUnpack(bundle, verificationKey) {
  const errors = [];
  if (!bundle || typeof bundle !== "object" || !bundle.manifest) {
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "malformed_delta_bundle",
      errors: ["Delta bundle or manifest is missing"],
    };
  }

  if (!bundle.signature || typeof bundle.signature !== "string") {
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "missing_signature",
      errors: ["Delta bundle signature is missing"],
    };
  }

  if (!verificationKey) {
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "missing_verification_key",
      errors: ["Verification key is required before unpack"],
    };
  }

  const canonicalManifest = canonicalJson(bundle.manifest);
  const manifestBytes = Buffer.from(canonicalManifest, "utf8");

  // 1. Verify cryptographic signature over canonical manifest
  let sigValid = false;
  try {
    if (bundle.algorithm === "ed25519") {
      const sigBuf = Buffer.from(bundle.signature, "base64");
      sigValid = crypto.verify(null, manifestBytes, verificationKey, sigBuf);
    } else if (bundle.algorithm === "hmac-sha256") {
      const expectedHex = crypto
        .createHmac("sha256", verificationKey)
        .update(manifestBytes)
        .digest("hex");
      const a = Buffer.from(bundle.signature, "utf8");
      const b = Buffer.from(expectedHex, "utf8");
      sigValid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else {
      errors.push(`Unsupported signature algorithm: ${bundle.algorithm}`);
    }
  } catch (err) {
    errors.push(`Signature verification threw: ${err.message}`);
  }

  if (!sigValid) {
    errors.push("Cryptographic signature verification failed before unpack");
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "bad_signature",
      errors,
    };
  }

  // 2. Verify aggregate chunk payload digest matches signed manifest
  const actualPayloadDigest = sha256Hex(canonicalJson(bundle.chunkPayloads || {}));
  if (actualPayloadDigest !== bundle.manifest.chunkPayloadDigestSha256) {
    errors.push(
      `Chunk payload digest mismatch: expected ${bundle.manifest.chunkPayloadDigestSha256}, got ${actualPayloadDigest}`
    );
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "corrupt_chunk_digest",
      errors,
    };
  }

  // 3. Verify every added/modified chunk matches its signed SHA-256
  const expectedChunks = [
    ...(bundle.manifest.chunks?.added || []),
    ...(bundle.manifest.chunks?.modified || []),
  ];
  for (const chunk of expectedChunks) {
    const b64 = bundle.chunkPayloads?.[chunk.path];
    if (typeof b64 !== "string") {
      errors.push(`Missing chunk payload for ${chunk.path}`);
      continue;
    }
    const raw = Buffer.from(b64, "base64");
    const actualSha = sha256Hex(raw);
    if (actualSha !== chunk.newSha256) {
      errors.push(`Corrupt chunk ${chunk.path}: expected ${chunk.newSha256}, got ${actualSha}`);
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      verifiedBeforeUnpack: false,
      reason: "corrupt_chunk_payload",
      errors,
    };
  }

  return {
    ok: true,
    verifiedBeforeUnpack: true,
    reason: "signature_and_chunks_verified",
    errors: [],
    manifestSha256: sha256Hex(manifestBytes),
  };
}
