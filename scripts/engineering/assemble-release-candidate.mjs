import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

export const DEFAULT_FIXTURE_PATH = path.join(
  REPO_ROOT,
  "rust/seed_core/fixtures/native/r04a.json"
);

const BASELINE_SHA = "1564dc39426ed35417f3d57844c17180fd47a985";
const GENERATED_AT = "2026-12-18";
const SHA256_RE = /^[a-f0-9]{64}$/;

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

const RTX30_MINIMUM_SPECS = {
  baselineProfile: "NVIDIA RTX 30-series desktop baseline",
  gpu: "NVIDIA GeForce RTX 3060 (12 GB VRAM) or equivalent",
  cpu: "6-core / 12-thread x86_64 or Apple Silicon arm64 desktop CPU",
  memoryGb: 16,
  storage: "NVMe SSD with 12 GB free headroom for dual-branch delta staging",
  graphicsApi: {
    windows: "Vulkan 1.3 (Forward+)",
    linux: "Vulkan 1.3 (Forward+)",
    macos: "Metal 3 (Apple Silicon)",
  },
  qualityTiers: [
    { tier: "Low", targetFps: 60, resolutionScale: 0.75, shadowDistanceM: 45 },
    { tier: "Med", targetFps: 60, resolutionScale: 0.85, shadowDistanceM: 75 },
    { tier: "High", targetFps: 60, resolutionScale: 1.0, shadowDistanceM: 120 },
    { tier: "Ultra", targetFps: 60, resolutionScale: 1.0, shadowDistanceM: 180 },
  ],
};

const SUPPORT_LOG_LOCATIONS = {
  "windows-x86_64": "%APPDATA%\\TheSeed\\logs\\seed_runtime.log",
  "linux-x86_64": "~/.local/share/the_seed/logs/seed_runtime.log",
  "macos-arm64": "~/Library/Application Support/TheSeed/logs/seed_runtime.log",
};

const REPRO_COMMANDS = {
  unitAndContractTests: [
    "node --test tests/seed-413b.test.js tests/seed-414b.test.js tests/seed-r01b.test.js tests/seed-r03a.test.js tests/seed-r04a.test.js",
  ],
  rustBuildAndTest: [
    "cargo test --locked --manifest-path rust/Cargo.toml -p seed_core",
    "cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release",
  ],
  godotHeadlessImportAndTests: [
    "godot --headless --path godot --import",
    "godot --headless --path godot --script res://tests/wp_413b.gd",
    "godot --headless --path godot --script res://tests/wp_r01b.gd",
    "godot --headless --path godot --script res://tests/live_r01b.gd",
  ],
  rtx30SoakBenchmark: [
    "node scripts/engineering/run-desktop-soak.mjs",
    "godot --path godot --script res://tests/release_benchmark.gd",
  ],
  updateRollbackRehearsal: [
    "node scripts/engineering/rehearse-seed-update.mjs",
  ],
};

/**
 * Assemble a deterministic CandidateIndex strictly from verified hashes.
 * Rejects unverified entries, missing/mismatched SHA-256 digests, missing rollback targets,
 * or spoofed "released" status when hardware/signing gaps remain.
 */
export function assemble_verified(matrix) {
  const errors = [];

  if (!matrix || typeof matrix !== "object") {
    return {
      ok: false,
      status: "rejected",
      errors: ["Evidence matrix must be a non-null object"],
    };
  }

  const artifacts = Array.isArray(matrix.artifacts) ? matrix.artifacts : [];
  if (artifacts.length === 0) {
    errors.push("Evidence matrix must include at least one verified artifact");
  }

  const verifiedArtifacts = [];
  for (const item of artifacts) {
    const id = item?.id || item?.ticket || "unknown";
    if (item?.verified !== true) {
      errors.push(`Unverified artifact rejected: ${id}`);
      continue;
    }
    if (typeof item?.sha256 !== "string" || !SHA256_RE.test(item.sha256)) {
      errors.push(`Invalid or missing sha256 for artifact: ${id}`);
      continue;
    }
    if (
      item?.expectedSha256 !== undefined &&
      item.expectedSha256 !== item.sha256
    ) {
      errors.push(
        `Evidence hash mismatch for ${id}: expected ${item.expectedSha256}, got ${item.sha256}`
      );
      continue;
    }
    verifiedArtifacts.push({
      id: String(id),
      ticket: String(item.ticket || id),
      path: String(item.path || ""),
      kind: String(item.kind || "fixture"),
      sha256: item.sha256,
      verified: true,
    });
  }

  // Rollback version must be available
  const rollbackInfo = matrix.rollbackAvailability;
  if (
    !rollbackInfo ||
    rollbackInfo.available !== true ||
    typeof rollbackInfo.oldRootSha256 !== "string" ||
    !SHA256_RE.test(rollbackInfo.oldRootSha256)
  ) {
    errors.push("Rollback target version (R03A) must be available with a verified oldRootSha256");
  }

  const knownGaps = Array.isArray(matrix.knownGaps) ? matrix.knownGaps : [];
  const hardwareVerified = matrix.hardwareVerified === true;
  const signingCompleted = matrix.signingCompleted === true;

  // Reject spoofed "released" / "ready_to_publish" status when gaps remain
  const requestedStatus = matrix.requestedStatus || "candidate_pending_host_signoff";
  const hasBlockingGaps =
    knownGaps.length > 0 || !hardwareVerified || !signingCompleted;
  if (
    hasBlockingGaps &&
    (requestedStatus === "released" || requestedStatus === "ready_to_publish")
  ) {
    errors.push(
      `Cannot claim status "${requestedStatus}" while hardwareVerified=${hardwareVerified}, signingCompleted=${signingCompleted}, knownGaps=${knownGaps.length}`
    );
  }

  if (errors.length > 0) {
    return {
      ok: false,
      status: "rejected",
      errors,
    };
  }

  verifiedArtifacts.sort((a, b) => a.id.localeCompare(b.id));

  const declaredPlatforms = Array.isArray(matrix.declaredPlatforms) && matrix.declaredPlatforms.length > 0
    ? matrix.declaredPlatforms
    : ["windows-x86_64", "linux-x86_64", "macos-arm64"];

  const platformCapabilities = matrix.platformCapabilities || {
    available: false,
    sdk_loaded: false,
    offline_degradation: true,
    invites: { available: false, blocked: true, status: "multiplayer_tbd_unavailable" },
    multiplayer: { available: false, blocked: true, status: "multiplayer_tbd_unavailable" },
    ticket_storage_policy: "memory_only_ephemeral",
  };

  const platforms = declaredPlatforms.map((platformId) => {
    const osKey = platformId.split("-")[0];
    return {
      platform: platformId,
      minimumSpecs: {
        ...RTX30_MINIMUM_SPECS,
        graphicsApi: RTX30_MINIMUM_SPECS.graphicsApi[osKey] || "Vulkan 1.3 (Forward+)",
      },
      platformCapabilities,
      signingStatus: {
        signed: signingCompleted,
        notarized: osKey === "macos" ? signingCompleted : null,
        performedBy: "release_holder_external",
      },
      supportLogLocation:
        SUPPORT_LOG_LOCATIONS[platformId] || "~/.local/share/the_seed/logs/seed_runtime.log",
      reproductionCommands: REPRO_COMMANDS,
    };
  });

  const finalStatus = hasBlockingGaps
    ? "candidate_pending_host_signoff"
    : "candidate_ready_for_independent_review";

  const core = {
    ticket: "R04A",
    module: "release_candidate_index_r04a",
    baseline_sha: matrix.baseline_sha || BASELINE_SHA,
    generatedAt: matrix.generatedAt || GENERATED_AT,
    releaseTag: matrix.releaseTag || "v0.1.0-rc1",
    scope: "single_player_rc",
    status: finalStatus,
    hardwareVerified,
    signingCompleted,
    publishPermissions: {
      steamPushAllowed: false,
      pagesPushAllowed: false,
      gitPushAllowed: false,
      independentReviewRequired: "R04B",
    },
    verifiedArtifacts,
    platforms,
    rollbackAvailability: {
      available: true,
      ticket: "R03A",
      oldVersion: rollbackInfo.oldVersion,
      newVersion: rollbackInfo.newVersion,
      oldRootSha256: rollbackInfo.oldRootSha256,
      newRootSha256: rollbackInfo.newRootSha256,
      futureSaveRejected: Boolean(rollbackInfo.futureSaveRejected),
      branchesPreserved: rollbackInfo.branchesPreserved || { oldRoot: true, newRoot: true },
      runbookPath: "docs/architecture_research/seed_release_runbook.md",
    },
    backupAndRestore: {
      saveAtomicRestoreTicket: "412A",
      worldRollbackLedgerTicket: "411B",
      procedures: [
        "Snapshot active save directory and release_manifest.json before staging any delta update.",
        "Verify delta signature and chunk digests strictly before unpack (R03A).",
        "On failed boot or validation, switch active root pointer back to preserved oldRoot without deleting staged branch.",
        "Reject loading any save created by a newer release schema after rollback.",
      ],
    },
    knownGaps,
  };

  return {
    ...core,
    ok: true,
    sha256: sha256Hex(canonicalJson(core)),
  };
}

export { assemble_verified as assembleVerified };

function readUpstreamFixture(repoRoot, relPath) {
  const fullPath = path.join(repoRoot, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  const parsed = JSON.parse(raw);
  const fileSha256 = sha256Hex(Buffer.from(raw, "utf8"));
  return {
    relPath,
    parsed,
    embeddedSha256: parsed.sha256,
    fileSha256,
  };
}

/**
 * Load real upstream verified fixtures from the repository to construct the R04A evidence matrix.
 */
export function loadUpstreamEvidenceMatrix(repoRoot = REPO_ROOT) {
  const f413b = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/413b.json");
  const f414b = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/414b.json");
  const fr01a = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/r01a.json");
  const fr01b = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/r01b.json");
  const fr02a = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/r02a.json");
  const fr03a = readUpstreamFixture(repoRoot, "rust/seed_core/fixtures/native/r03a.json");

  const artifacts = [
    {
      id: "413B_desktop_packaging",
      ticket: f413b.parsed.ticket,
      path: f413b.relPath,
      kind: "packaging_manifest",
      verified: f413b.parsed.configParityOk === true,
      sha256: f413b.embeddedSha256,
    },
    {
      id: "414B_package_integrity",
      ticket: f414b.parsed.ticket,
      path: f414b.relPath,
      kind: "integrity_manifest",
      verified: f414b.parsed.contentIntegrity?.ok === true,
      sha256: f414b.embeddedSha256,
    },
    {
      id: "R01A_release_plan",
      ticket: fr01a.parsed.ticket,
      path: fr01a.relPath,
      kind: "release_stage_plan",
      verified: Array.isArray(fr01a.parsed.stagePlans) && fr01a.parsed.stagePlans.length >= 3,
      sha256: fr01a.embeddedSha256,
    },
    {
      id: "R01B_steam_capabilities",
      ticket: fr01b.parsed.ticket,
      path: fr01b.relPath,
      kind: "platform_capabilities",
      verified: fr01b.parsed.auditOk === true,
      sha256: fr01b.embeddedSha256,
    },
    {
      id: "R02A_soak_benchmark_contract",
      ticket: fr02a.parsed.ticket,
      path: fr02a.relPath,
      kind: "soak_contract_fixture",
      verified: typeof fr02a.embeddedSha256 === "string" && SHA256_RE.test(fr02a.embeddedSha256),
      sha256: fr02a.embeddedSha256,
    },
    {
      id: "R03A_update_rollback_rehearsal",
      ticket: fr03a.parsed.ticket,
      path: fr03a.relPath,
      kind: "update_rollback_rehearsal",
      verified: fr03a.parsed.ok === true,
      sha256: fr03a.embeddedSha256,
    },
  ];

  const hardwareVerified = fr02a.parsed.hardwareVerified === true;
  const signingCompleted =
    fr01a.parsed.signingPolicy?.allSigningCompleted === true &&
    fr01a.parsed.signingPolicy?.allNotarizationCompleted === true;

  const knownGaps = [
    {
      id: "missing_host_cargo_godot_runtime",
      severity: "blocking_host_verification",
      summary:
        "Host cargo test, cargo build --release, and godot --headless native test execution must run on physical target OS hosts (not installed in sandbox).",
    },
    {
      id: "missing_host_rtx30_soak_measurement",
      severity: "blocking_hardware_signoff",
      summary:
        "R02A desktop soak fixture is currently synthetic_sandbox_verification (hardwareVerified=false); 3 independent runs and long thermal soak on NVIDIA RTX 30-series hardware are pending.",
    },
    {
      id: "unsigned_release_binaries",
      severity: "blocking_external_signing",
      summary:
        "Windows Authenticode signing and macOS codesign/notarization must be completed by the external release holder (R01A signingPolicy).",
    },
    {
      id: "multiplayer_deferred_9_seats",
      severity: "out_of_scope_single_player_rc",
      summary:
        "9 multiplayer seats are deferred (multiplayer_tbd_unavailable); invites and multiplayer networking remain disabled for this Single-Player RC.",
    },
  ];

  return {
    baseline_sha: BASELINE_SHA,
    generatedAt: GENERATED_AT,
    releaseTag: fr01a.parsed.releaseTag || "v0.1.0-rc1",
    declaredPlatforms: fr01a.parsed.declaredPlatforms,
    artifacts,
    platformCapabilities: fr01b.parsed.sandboxExpectedCaps,
    rollbackAvailability: {
      available: fr03a.parsed.rollbackRehearsal?.rolledBackOk === true,
      oldVersion: fr03a.parsed.happyPath?.oldVersion,
      newVersion: fr03a.parsed.happyPath?.newVersion,
      oldRootSha256: fr03a.parsed.happyPath?.oldRootSha256,
      newRootSha256: fr03a.parsed.happyPath?.newRootSha256,
      futureSaveRejected: fr03a.parsed.rollbackRehearsal?.futureSaveRejected === true,
      branchesPreserved: fr03a.parsed.rollbackRehearsal?.branchesPreserved,
    },
    hardwareVerified,
    signingCompleted,
    knownGaps,
  };
}

export function buildCandidateIndexFromRepo(opts = {}) {
  const repoRoot = opts.repoRoot || REPO_ROOT;
  const writeFixture = opts.writeFixture !== false;
  const outPath = opts.outPath || DEFAULT_FIXTURE_PATH;

  const matrix = loadUpstreamEvidenceMatrix(repoRoot);
  const index = assemble_verified(matrix);
  if (index.ok && writeFixture) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(index, null, 2) + "\n", "utf8");
  }
  return index;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const index = buildCandidateIndexFromRepo({ writeFixture: true });
  console.log(
    JSON.stringify({
      ok: index.ok,
      status: index.status,
      outPath: DEFAULT_FIXTURE_PATH,
      verifiedArtifactCount: index.verifiedArtifacts?.length || 0,
      platformCount: index.platforms?.length || 0,
      knownGapCount: index.knownGaps?.length || 0,
      sha256: index.sha256,
    })
  );
  process.exit(index.ok ? 0 : 1);
}
