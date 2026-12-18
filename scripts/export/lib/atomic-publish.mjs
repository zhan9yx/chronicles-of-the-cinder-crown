/**
 * @file scripts/export/lib/atomic-publish.mjs
 * Session 0 M4 Wave W403 Seat 403A: Atomic Staging, Verification, Root Index Swap & Orphan Cleanup.
 *
 * Ensures:
 * - Pre-publish free disk space check (insufficient disk fails cleanly without touching live index)
 * - Temp write -> SHA-256 verification -> atomic rename
 * - Root index swapped last; any failure leaves previous complete root index intact
 * - Orphan manifest & stale temp file cleanup
 */

import fs from 'node:fs';
import path from 'node:path';

import { canonicalJson, sha256Hex } from './build-cache.mjs';

export const DEFAULT_MIN_FREE_BYTES = 16 * 1024 * 1024;

export class AtomicPublishError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'AtomicPublishError';
    this.code = code;
    this.detail = detail;
  }
}

export function checkFreeDiskSpace(targetDir, requiredBytes = DEFAULT_MIN_FREE_BYTES, freeBytesOverride = null) {
  let availableBytes = freeBytesOverride;
  if (availableBytes === null || availableBytes === undefined) {
    if (typeof fs.statfsSync === 'function') {
      const stats = fs.statfsSync(targetDir);
      availableBytes = Number(stats.bavail) * Number(stats.bsize);
    } else {
      availableBytes = Number.MAX_SAFE_INTEGER;
    }
  }
  if (!Number.isFinite(availableBytes) || availableBytes < requiredBytes) {
    throw new AtomicPublishError(
      'INSUFFICIENT_DISK_SPACE',
      `available disk space (${availableBytes}B) below required (${requiredBytes}B)`,
      { availableBytes, requiredBytes },
    );
  }
  return availableBytes;
}

export function writeVerifyAndRename(targetPath, textContent) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}`;
  const expectedHash = sha256Hex(textContent);
  fs.writeFileSync(tmpPath, textContent, 'utf8');
  const readBack = fs.readFileSync(tmpPath, 'utf8');
  if (sha256Hex(readBack) !== expectedHash) {
    fs.rmSync(tmpPath, { force: true });
    throw new AtomicPublishError('VERIFY_MISMATCH', `post-write hash mismatch for ${targetPath}`);
  }
  fs.renameSync(tmpPath, targetPath);
  return { path: targetPath, sha256: expectedHash, bytes: Buffer.byteLength(textContent, 'utf8') };
}

export function readRootIndex(publishRoot) {
  const indexPath = path.join(publishRoot, 'root-index.json');
  if (!fs.existsSync(indexPath)) return null;
  return JSON.parse(fs.readFileSync(indexPath, 'utf8'));
}

/**
 * Stages a manifest under `manifests/manifest.<revision>.json` and atomically swaps
 * `root-index.json` only after all verification passes. On failure, previous root index stays intact.
 */
export function publishRootIndex(publishRoot, manifestPayload, options = {}) {
  fs.mkdirSync(publishRoot, { recursive: true });
  const manifestsDir = path.join(publishRoot, 'manifests');
  fs.mkdirSync(manifestsDir, { recursive: true });

  const requiredBytes = options.requiredBytes ?? DEFAULT_MIN_FREE_BYTES;
  checkFreeDiskSpace(publishRoot, requiredBytes, options.freeBytesOverride ?? null);

  const manifestDigest = sha256Hex(canonicalJson(manifestPayload));
  const revision = manifestPayload.revision || manifestDigest.slice(0, 16);
  const manifestFilename = `manifest.${revision}.json`;
  const manifestPath = path.join(manifestsDir, manifestFilename);

  const manifestDoc = {
    revision,
    manifestDigest,
    ...manifestPayload,
  };
  writeVerifyAndRename(manifestPath, `${JSON.stringify(manifestDoc, null, 2)}\n`);

  if (options.simulateFailureBeforeSwap) {
    throw new AtomicPublishError(
      'INTERRUPTED_BEFORE_SWAP',
      `simulated interruption before root-index swap for revision ${revision}`,
      { revision, manifestFilename },
    );
  }

  const rootIndex = {
    schemaVersion: 1,
    activeRevision: revision,
    manifestFile: `manifests/${manifestFilename}`,
    manifestDigest,
    platform: manifestPayload.platform,
    assetCount: manifestPayload.assets.length,
  };
  const rootIndexPath = path.join(publishRoot, 'root-index.json');
  writeVerifyAndRename(rootIndexPath, `${JSON.stringify(rootIndex, null, 2)}\n`);

  return {
    ok: true,
    revision,
    manifestFile: rootIndex.manifestFile,
    manifestDigest,
    rootIndexPath,
  };
}

/**
 * Removes unreferenced orphan manifests and leftover `.tmp` staging files while
 * strictly preserving the manifest referenced by the live `root-index.json`.
 */
export function cleanOrphanManifests(publishRoot) {
  const manifestsDir = path.join(publishRoot, 'manifests');
  const rootIndex = readRootIndex(publishRoot);
  const activeManifestName = rootIndex?.manifestFile
    ? path.basename(rootIndex.manifestFile)
    : null;

  const kept = [];
  const removedOrphans = [];
  const removedTempFiles = [];

  if (fs.existsSync(manifestsDir)) {
    for (const name of fs.readdirSync(manifestsDir).sort()) {
      const full = path.join(manifestsDir, name);
      if (name.includes('.tmp.')) {
        fs.rmSync(full, { force: true });
        removedTempFiles.push(name);
      } else if (name === activeManifestName) {
        kept.push(name);
      } else {
        fs.rmSync(full, { force: true });
        removedOrphans.push(name);
      }
    }
  }

  if (fs.existsSync(publishRoot)) {
    for (const name of fs.readdirSync(publishRoot).sort()) {
      if (name.includes('.tmp.')) {
        fs.rmSync(path.join(publishRoot, name), { force: true });
        removedTempFiles.push(name);
      }
    }
  }

  return {
    activeManifestName,
    kept,
    removedOrphans,
    removedTempFiles,
  };
}
