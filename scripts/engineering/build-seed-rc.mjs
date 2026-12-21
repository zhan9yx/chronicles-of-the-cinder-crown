#!/usr/bin/env node
/**
 * Ticket R01A: Deterministic desktop release-candidate planner (`plan_release`)
 * and fixture generator (`rust/seed_core/fixtures/native/r01a.json`).
 *
 * Enforces:
 * - Pinned Godot 4.7.2, Jolt Physics, gdext ABI, Rust triples, and Cargo.lock hash.
 * - Debug symbol separation (.pdb / .debug / .dSYM) outside user distribution root.
 * - CycloneDX/SPDX SBOM + third-party license mapping.
 * - Strict signing & notarization honesty (completed=false, performedBy=release_holder_external
 *   whenever verified receipts are absent; rejects unsigned-claim spoofing).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CORE_DESKTOP_PLATFORMS,
  PINNED_RELEASE_LOCK,
  THIRD_PARTY_LICENSES,
  buildSbomDocument,
  buildSigningStatus,
  getReleaseTarget,
  sha256Hex,
} from '../export/lib/release-targets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const FIXTURE_OUT_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r01a.json');
const BASELINE_SHA = '1564dc39426ed35417f3d57844c17180fd47a985';

function validateLock(lock) {
  if (!lock || typeof lock !== 'object') {
    throw new Error('Release lock object is required');
  }
  if (lock.godotVersion !== PINNED_RELEASE_LOCK.godotVersion) {
    throw new Error(
      `Unpinned Godot version "${String(lock.godotVersion)}"; expected exact "${PINNED_RELEASE_LOCK.godotVersion}"`
    );
  }
  if (lock.physicsEngine !== PINNED_RELEASE_LOCK.physicsEngine) {
    throw new Error(
      `Unexpected physicsEngine "${String(lock.physicsEngine)}"; expected "${PINNED_RELEASE_LOCK.physicsEngine}"`
    );
  }
  if (lock.gdextAbi !== PINNED_RELEASE_LOCK.gdextAbi) {
    throw new Error(
      `Unexpected gdextAbi "${String(lock.gdextAbi)}"; expected "${PINNED_RELEASE_LOCK.gdextAbi}"`
    );
  }
  if (typeof lock.baseSha !== 'string' || !/^[0-9a-f]{40}$/i.test(lock.baseSha)) {
    throw new Error('Lockfile requires valid 40-hex baseSha');
  }
  if (typeof lock.cargoLockSha256 !== 'string' || !/^[0-9a-f]{64}$/i.test(lock.cargoLockSha256)) {
    throw new Error('Lockfile requires valid 64-hex cargoLockSha256');
  }
}

export function plan_release(tag, lock, platform) {
  const cleanTag = String(tag || '').trim();
  if (!cleanTag || !/^v\d+\.\d+\.\d+([-.][0-9A-Za-z.]+)?$/.test(cleanTag)) {
    throw new Error(`Invalid release tag "${String(tag)}"`);
  }
  validateLock(lock);

  const target = getReleaseTarget(platform, {
    declareIntelMac: Boolean(lock.declareIntelMac),
  });
  const sbom = buildSbomDocument(cleanTag, target, lock);
  const { signing, notarization } = buildSigningStatus(target, lock.signingClaim || null);

  const symbolSeparation = {
    separated: true,
    strippedFromDistribution: true,
    symbolsDir: target.symbolsDir,
    symbolExt: target.symbolExt,
    symbolFiles: [...target.symbolFiles],
  };

  const prePostSignMap = {
    artifact: target.packageArtifact || target.executableName,
    preSignSha256: signing.preSignSha256,
    postSignSha256: signing.postSignSha256,
    signingCompleted: signing.completed,
    notarizationCompleted: notarization.completed,
  };

  const planBody = {
    tag: cleanTag,
    platform: target.id,
    os: target.os,
    arch: target.arch,
    rustTriple: target.rustTriple,
    engine: {
      godotVersion: PINNED_RELEASE_LOCK.godotVersion,
      exportTemplateTag: PINNED_RELEASE_LOCK.exportTemplateTag,
      physicsEngine: PINNED_RELEASE_LOCK.physicsEngine,
      gdextCrateVersion: PINNED_RELEASE_LOCK.gdextCrateVersion,
      gdextAbi: PINNED_RELEASE_LOCK.gdextAbi,
      entrySymbol: PINNED_RELEASE_LOCK.entrySymbol,
      mainScene: PINNED_RELEASE_LOCK.mainScene,
    },
    lock: {
      baseSha: lock.baseSha.toLowerCase(),
      cargoLockSha256: lock.cargoLockSha256.toLowerCase(),
      declareIntelMac: Boolean(lock.declareIntelMac),
    },
    staging: {
      presetName: target.presetName,
      executableName: target.executableName,
      gdextLibrary: target.gdextLibrary,
      stagedLibraryPath: target.stagedLibraryPath,
      relocatedOutsideTarget: !target.stagedLibraryPath.includes('rust/target'),
    },
    symbolSeparation,
    sbom,
    licenses: THIRD_PARTY_LICENSES.map((l) => ({ ...l })),
    signing,
    notarization,
    prePostSignMap,
    hostCompiledVerified: Boolean(lock.hostCompiledVerified),
    readyForDistribution:
      Boolean(lock.hostCompiledVerified) &&
      signing.completed &&
      (!notarization.required || notarization.completed),
  };

  return {
    ...planBody,
    stagePlanSha256: sha256Hex(JSON.stringify(planBody)),
  };
}

export const planRelease = plan_release;

function computeCargoLockSha() {
  const cargoLockPath = path.join(REPO_ROOT, 'rust/Cargo.lock');
  if (fs.existsSync(cargoLockPath)) {
    return sha256Hex(fs.readFileSync(cargoLockPath));
  }
  return sha256Hex('rust/Cargo.toml:' + BASELINE_SHA);
}

export function generateR01AFixture({ write = true } = {}) {
  const cargoLockSha256 = computeCargoLockSha();
  const lock = {
    godotVersion: PINNED_RELEASE_LOCK.godotVersion,
    physicsEngine: PINNED_RELEASE_LOCK.physicsEngine,
    gdextAbi: PINNED_RELEASE_LOCK.gdextAbi,
    baseSha: BASELINE_SHA,
    cargoLockSha256,
    declareIntelMac: false,
    hostCompiledVerified: false,
  };

  const tag = 'v0.1.0-rc1';
  const stagePlans = CORE_DESKTOP_PLATFORMS.map((plat) => plan_release(tag, lock, plat));

  const payload = {
    ticket: 'R01A',
    module: 'desktop_release_plan_r01a',
    baseline_sha: BASELINE_SHA,
    generatedAt: '2026-12-18',
    releaseTag: tag,
    engine: { ...PINNED_RELEASE_LOCK },
    cargoLockSha256,
    declaredPlatforms: [...CORE_DESKTOP_PLATFORMS],
    intelMacDeclared: false,
    signingPolicy: {
      performedBy: 'release_holder_external',
      allSigningCompleted: stagePlans.every((p) => p.signing.completed),
      allNotarizationCompleted: stagePlans
        .filter((p) => p.notarization.required)
        .every((p) => p.notarization.completed),
    },
    stagePlans,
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
  const fixture = generateR01AFixture({ write: true });
  process.stdout.write(
    `R01A stage plans generated (${fixture.stagePlans.length} platforms, sha256=${fixture.sha256.slice(0, 12)})\n`
  );
}
