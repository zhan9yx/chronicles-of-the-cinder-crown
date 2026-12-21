/**
 * Ticket R01A: Pure Node ESM desktop release target specification,
 * debug symbol separation, CycloneDX/SPDX SBOM builder, third-party
 * license map, and honest external signing/notarization status builder.
 */

import crypto from 'node:crypto';

export const PINNED_RELEASE_LOCK = Object.freeze({
  godotVersion: '4.7.2',
  exportTemplateTag: '4.7.2-stable',
  physicsEngine: 'Jolt Physics',
  gdextCrateVersion: '0.5',
  gdextAbi: 'godot-rust-0.5-api-4-7',
  entrySymbol: 'gdext_rust_init',
  mainScene: 'res://scenes/desktop_main.tscn',
});

export const CORE_DESKTOP_PLATFORMS = Object.freeze([
  'windows-x86_64',
  'linux-x86_64',
  'macos-arm64',
]);

export const OPTIONAL_INTEL_MAC_PLATFORMS = Object.freeze([
  'macos-x86_64',
  'macos-universal',
]);

export const RELEASE_TARGETS = Object.freeze({
  'windows-x86_64': Object.freeze({
    id: 'windows-x86_64',
    os: 'windows',
    arch: 'x86_64',
    rustTriple: 'x86_64-pc-windows-msvc',
    presetName: 'Windows Desktop',
    executableName: 'the_seed.exe',
    gdextLibrary: 'seed_gdext.dll',
    stagedLibraryPath: 'bin/windows-x86_64/seed_gdext.dll',
    symbolsDir: 'symbols/windows-x86_64',
    symbolExt: '.pdb',
    symbolFiles: Object.freeze(['the_seed.pdb', 'seed_gdext.pdb']),
    signingMethod: 'authenticode_sha256',
    requiresNotarization: false,
    optionalIntelMac: false,
  }),
  'linux-x86_64': Object.freeze({
    id: 'linux-x86_64',
    os: 'linux',
    arch: 'x86_64',
    rustTriple: 'x86_64-unknown-linux-gnu',
    presetName: 'Linux/X11',
    executableName: 'the_seed.x86_64',
    gdextLibrary: 'libseed_gdext.so',
    stagedLibraryPath: 'bin/linux-x86_64/libseed_gdext.so',
    symbolsDir: 'symbols/linux-x86_64',
    symbolExt: '.debug',
    symbolFiles: Object.freeze(['the_seed.x86_64.debug', 'libseed_gdext.so.debug']),
    signingMethod: 'gpg_detached_sig',
    requiresNotarization: false,
    optionalIntelMac: false,
  }),
  'macos-arm64': Object.freeze({
    id: 'macos-arm64',
    os: 'macos',
    arch: 'arm64',
    rustTriple: 'aarch64-apple-darwin',
    presetName: 'macOS',
    executableName: 'TheSeed.app',
    packageArtifact: 'TheSeed-arm64.dmg',
    gdextLibrary: 'libseed_gdext.dylib',
    stagedLibraryPath: 'bin/macos-arm64/libseed_gdext.dylib',
    symbolsDir: 'symbols/macos-arm64',
    symbolExt: '.dSYM',
    symbolFiles: Object.freeze(['TheSeed.app.dSYM', 'libseed_gdext.dylib.dSYM']),
    signingMethod: 'apple_developer_id_application',
    requiresNotarization: true,
    optionalIntelMac: false,
  }),
  'macos-x86_64': Object.freeze({
    id: 'macos-x86_64',
    os: 'macos',
    arch: 'x86_64',
    rustTriple: 'x86_64-apple-darwin',
    presetName: 'macOS Intel',
    executableName: 'TheSeed.app',
    packageArtifact: 'TheSeed-x86_64.dmg',
    gdextLibrary: 'libseed_gdext.dylib',
    stagedLibraryPath: 'bin/macos-x86_64/libseed_gdext.dylib',
    symbolsDir: 'symbols/macos-x86_64',
    symbolExt: '.dSYM',
    symbolFiles: Object.freeze(['TheSeed.app.dSYM', 'libseed_gdext.dylib.dSYM']),
    signingMethod: 'apple_developer_id_application',
    requiresNotarization: true,
    optionalIntelMac: true,
  }),
  'macos-universal': Object.freeze({
    id: 'macos-universal',
    os: 'macos',
    arch: 'universal',
    rustTriple: 'universal-apple-darwin',
    presetName: 'macOS Universal',
    executableName: 'TheSeed.app',
    packageArtifact: 'TheSeed-universal.dmg',
    gdextLibrary: 'libseed_gdext.dylib',
    stagedLibraryPath: 'bin/macos-universal/libseed_gdext.dylib',
    symbolsDir: 'symbols/macos-universal',
    symbolExt: '.dSYM',
    symbolFiles: Object.freeze(['TheSeed.app.dSYM', 'libseed_gdext.dylib.dSYM']),
    signingMethod: 'apple_developer_id_application',
    requiresNotarization: true,
    optionalIntelMac: true,
  }),
});

export const THIRD_PARTY_LICENSES = Object.freeze([
  Object.freeze({
    name: 'Godot Engine',
    version: '4.7.2',
    spdxLicense: 'MIT',
    role: 'runtime_export_template',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'Jolt Physics',
    version: '5.2.0',
    spdxLicense: 'MIT',
    role: 'physics_engine',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'godot-rust (gdext)',
    version: '0.5',
    spdxLicense: 'MPL-2.0',
    role: 'native_extension_binding',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'serde',
    version: '1.0',
    spdxLicense: 'MIT OR Apache-2.0',
    role: 'serialization',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'serde_json',
    version: '1.0',
    spdxLicense: 'MIT OR Apache-2.0',
    role: 'json_codec',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'crc32fast',
    version: '1.4',
    spdxLicense: 'MIT OR Apache-2.0',
    role: 'checksum',
    noticeRequired: true,
  }),
  Object.freeze({
    name: 'thiserror',
    version: '2.0',
    spdxLicense: 'MIT OR Apache-2.0',
    role: 'error_types',
    noticeRequired: true,
  }),
]);

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function getReleaseTarget(platform, { declareIntelMac = false } = {}) {
  const key = String(platform || '').trim().toLowerCase();
  const target = RELEASE_TARGETS[key];
  if (!target) {
    throw new Error(`Unsupported release target platform: "${String(platform)}"`);
  }
  if (target.optionalIntelMac && !declareIntelMac) {
    throw new Error(
      `Platform "${key}" requires declareIntelMac=true in lockfile before planning`
    );
  }
  return target;
}

export function buildSbomDocument(tag, targetSpec, lock) {
  const components = [
    {
      name: 'the-seed-core',
      version: tag,
      type: 'application',
      purl: `pkg:generic/the-seed-core@${tag}?arch=${targetSpec.arch}&os=${targetSpec.os}`,
      spdxLicense: 'MIT',
      sha256: lock.baseSha,
    },
    ...THIRD_PARTY_LICENSES.map((dep) => ({
      name: dep.name,
      version: dep.version,
      type: 'library',
      spdxLicense: dep.spdxLicense,
      role: dep.role,
    })),
  ];

  const docWithoutHash = {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    spdxCompatible: true,
    releaseTag: tag,
    targetId: targetSpec.id,
    rustTriple: targetSpec.rustTriple,
    componentCount: components.length,
    components,
  };

  return {
    ...docWithoutHash,
    sbomSha256: sha256Hex(JSON.stringify(docWithoutHash)),
  };
}

export function buildSigningStatus(targetSpec, signingClaim = null) {
  const claim = signingClaim && typeof signingClaim === 'object' ? signingClaim : null;
  const hasValidSignReceipt = Boolean(
    claim &&
      typeof claim.receiptId === 'string' &&
      claim.receiptId.trim().length > 0 &&
      typeof claim.postSignSha256 === 'string' &&
      /^[0-9a-f]{64}$/i.test(claim.postSignSha256)
  );

  // Reject any attempt to mark signing/notarization completed without cryptographic receipt.
  if (claim && claim.completed === true && !hasValidSignReceipt) {
    throw new Error(
      `Signing spoofing rejected for ${targetSpec.id}: completed=true requires receiptId and 64-hex postSignSha256`
    );
  }
  if (
    claim &&
    claim.notarizationCompleted === true &&
    (!hasValidSignReceipt ||
      typeof claim.notarizationTicketId !== 'string' ||
      claim.notarizationTicketId.trim().length === 0)
  ) {
    throw new Error(
      `Notarization spoofing rejected for ${targetSpec.id}: notarizationCompleted=true requires notarizationTicketId and signing receipt`
    );
  }

  const preSignSha256 =
    claim && typeof claim.preSignSha256 === 'string' && /^[0-9a-f]{64}$/i.test(claim.preSignSha256)
      ? claim.preSignSha256.toLowerCase()
      : null;

  return {
    signing: {
      completed: hasValidSignReceipt ? Boolean(claim.completed) : false,
      performedBy: 'release_holder_external',
      method: targetSpec.signingMethod,
      receiptId: hasValidSignReceipt ? claim.receiptId.trim() : null,
      preSignSha256,
      postSignSha256: hasValidSignReceipt ? claim.postSignSha256.toLowerCase() : null,
    },
    notarization: {
      required: targetSpec.requiresNotarization,
      completed:
        targetSpec.requiresNotarization &&
        hasValidSignReceipt &&
        Boolean(claim.notarizationCompleted),
      performedBy: 'release_holder_external',
      ticketId:
        targetSpec.requiresNotarization &&
        hasValidSignReceipt &&
        typeof claim.notarizationTicketId === 'string' &&
        claim.notarizationTicketId.trim().length > 0
          ? claim.notarizationTicketId.trim()
          : null,
    },
  };
}
