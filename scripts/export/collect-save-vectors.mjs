#!/usr/bin/env node
/**
 * Ticket 410B: Authorized Save Vector Collector & Release Cataloger.
 * Exports catalog_release(tag, platform, format, sha, size, encoding) and
 * collectSaveVectors(options) to generate rust/seed_core/fixtures/native/410b.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  SUPPORTED_ENCODINGS,
  SUPPORTED_FORMATS,
  canonicalJsonStringify,
  encodeLegacyEnvelope,
  sanitizeSavePayload,
  sha256Hex,
} from './lib/legacy-envelope.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_CORPUS_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/410b.json');
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

/**
 * Canonical release cataloging API per Blueprint §3.5 410B.
 */
export function catalog_release(tag, platform, format, sha, size, encoding, extra = {}) {
  if (typeof tag !== 'string' || tag.trim().length === 0) {
    throw new Error('catalog_release: tag must be a non-empty string');
  }
  if (typeof platform !== 'string' || platform.trim().length === 0) {
    throw new Error('catalog_release: platform must be a non-empty string');
  }
  if (!SUPPORTED_FORMATS.includes(format)) {
    throw new Error(`catalog_release: unsupported format "${String(format)}"`);
  }
  if (typeof sha !== 'string' || !SHA256_HEX_RE.test(sha)) {
    throw new Error('catalog_release: sha must be a 64-char lowercase hex SHA-256');
  }
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error('catalog_release: size must be a positive integer');
  }
  if (!SUPPORTED_ENCODINGS.includes(encoding)) {
    throw new Error(`catalog_release: unsupported encoding "${String(encoding)}"`);
  }

  return {
    tag: tag.trim(),
    platform: platform.trim().toLowerCase(),
    format,
    sha256: sha,
    sizeBytes: size,
    encoding,
    schemaVersion: Number.isInteger(extra.schemaVersion) ? extra.schemaVersion : 1,
    redacted: true,
    rawOriginalIsolated: true,
    ...(extra.vectorId ? { vectorId: String(extra.vectorId) } : {}),
    ...(extra.expectedTargetSchemaVersion != null
      ? { expectedTargetSchemaVersion: Number(extra.expectedTargetSchemaVersion) }
      : {}),
    ...(extra.irreversibleFields ? { irreversibleFields: [...extra.irreversibleFields] } : {}),
    ...(extra.notes ? { notes: String(extra.notes) } : {}),
  };
}

export const catalogRelease = catalog_release;

/**
 * Builds deterministic authorized sanitized save vectors covering v1_web_json,
 * v2_compact_json, and v3_seed_envelope without embedding any raw unsanitized host files.
 */
export function buildAuthorizedSaveVectors() {
  const rawSamples = [
    {
      vectorId: 'vec_v1_web_harbor_start',
      tag: 'v0.9.1-web',
      platform: 'web',
      format: 'v1_web_json',
      encoding: 'utf8',
      schemaVersion: 1,
      expectedTargetSchemaVersion: 20,
      dualSliceExpected: true,
      irreversibleFields: ['legacyClientBuildHash'],
      notes: 'V1 web JSON save with zero-gold/empty-inventory falsy edge values and redacted host email/path.',
      rawPayload: {
        schemaVersion: 1,
        saveId: 'save_v1_harbor_001',
        playerEmail: 'tester@example.org',
        localPath: '/Users/dev/cinder_crown/raw_v1.json',
        character: {
          name: 'Alden',
          hp: 0,
          gold: 0,
          isCursed: false,
          equipment: { mainHand: null, offHand: null },
        },
        inventory: [],
        world: {
          mapId: 'harbor_town_v1',
          generatorVersion: 1,
          day: 1,
        },
        extensions: {
          mod_custom_marker: { enabled: true, count: 0 },
        },
      },
    },
    {
      vectorId: 'vec_v2_compact_v19_four_domains',
      tag: 'v1.4.0-steam-win64',
      platform: 'windows-x64',
      format: 'v2_compact_json',
      encoding: 'utf8',
      schemaVersion: 19,
      expectedTargetSchemaVersion: 20,
      dualSliceExpected: true,
      irreversibleFields: ['steamCloudEtag'],
      notes: 'V19 compact JSON carrying all 4 fidelity domains (Appearance, Wardrobe, Maritime, Leases) and unknown extensions.',
      rawPayload: {
        schemaVersion: 19,
        saveId: 'save_v19_capital_002',
        authToken: 'Bearer secret_live_session_token_991122',
        character: {
          name: 'Seraphina',
          hp: 140,
          gold: 4820,
          appearanceMorph: {
            jawShape: 'oval_02',
            hairstyle: 'braid_07',
            heightScale: 1.02,
          },
        },
        systems: {
          wardrobe: { dyes: ['cinder_red', 'indigo_deep'], equippedSlot: 'cloak' },
          maritime: { vesselClass: 'brigantine_02', islandId: 'isle_ash_harbor' },
          leasedPremises: { premisesId: 'guild_shop_tier2_04', staffCount: 3 },
        },
        world: {
          mapId: 'pilot_port_hydro_megacity',
          generatorVersion: 19,
          tick: 184200,
          precisionCoordM: 1234.5625,
        },
        extensions: {
          _v19LegacyConflictBackups: [],
          community_blueprint_notes: 'preserve_verbatim',
        },
      },
    },
    {
      vectorId: 'vec_v3_seed_dual_slice_v20',
      tag: 'v2.0.0-seed-rc1',
      platform: 'linux-x64',
      format: 'v3_seed_envelope',
      encoding: 'base64',
      schemaVersion: 20,
      expectedTargetSchemaVersion: 20,
      dualSliceExpected: true,
      irreversibleFields: ['externalReceiptWatermark'],
      notes: 'V20 Seed dual-slice envelope (passport + worldInstance) base64 encoded with deterministic key ordering.',
      rawPayload: {
        schemaVersion: 20,
        saveId: 'save_v20_seed_003',
        hostPath: '/working_dir/private/raw_slot_03.seed',
        passport: {
          passportId: 'pass_det_0003',
          profileId: 'prof_det_0003',
          certifiedSeason: false,
          companions: ['wolf_grey_01'],
        },
        worldInstance: {
          worldId: 'world_det_0003',
          generatorVersion: 20,
          regionId: 'pilot_port_hydro_megacity',
          epoch: 4,
          tick: 512000,
        },
        extensions: {
          future_plugin_hint: { v: 1 },
        },
      },
    },
  ];

  const vectors = [];
  for (const sample of rawSamples) {
    // Isolate raw original: only the sanitized payload enters the envelope and fixture.
    const { sanitized, redactedCount } = sanitizeSavePayload(sample.rawPayload);
    const encoded = encodeLegacyEnvelope(sample.format, sanitized, {
      encoding: sample.encoding,
      schemaVersion: sample.schemaVersion,
      autoSanitize: false,
    });
    if (!encoded.ok) {
      throw new Error(`Failed to encode vector ${sample.vectorId}: ${encoded.error}`);
    }

    const catalog = catalog_release(
      sample.tag,
      sample.platform,
      sample.format,
      encoded.sha256,
      encoded.sizeBytes,
      sample.encoding,
      {
        vectorId: sample.vectorId,
        schemaVersion: sample.schemaVersion,
        expectedTargetSchemaVersion: sample.expectedTargetSchemaVersion,
        irreversibleFields: sample.irreversibleFields,
        notes: sample.notes,
      }
    );

    vectors.push({
      ...catalog,
      redactedFieldsCount: redactedCount,
      dualSliceExpected: sample.dualSliceExpected,
      envelope: encoded.envelope,
      envelopeJson: encoded.envelopeJson,
    });
  }

  return vectors;
}

export function collectSaveVectors(options = {}) {
  const outPath = options.outPath ? path.resolve(options.outPath) : DEFAULT_CORPUS_PATH;
  const vectors = buildAuthorizedSaveVectors();

  const corpusWithoutHash = {
    ticket: '410B',
    module: 'save_corpus_vectors_410b',
    baseline_sha: '1564dc39426ed35417f3d57844c17180fd47a985',
    generatedAt: '2026-12-18',
    rawOriginalsIsolated: true,
    supportedFormats: [...SUPPORTED_FORMATS],
    coveredSchemaVersions: vectors.map((v) => v.schemaVersion),
    missingSchemaVersions: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
    vectors,
  };

  const corpusSha256 = sha256Hex(canonicalJsonStringify(corpusWithoutHash));
  const corpus = {
    ...corpusWithoutHash,
    sha256: corpusSha256,
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(corpus, null, 2)}\n`, 'utf8');
  }

  return { outPath, corpus };
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out' && i + 1 < argv.length) {
      opts.outPath = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const opts = parseCliArgs(process.argv.slice(2));
  const { outPath, corpus } = collectSaveVectors(opts);
  console.log(
    JSON.stringify({
      ok: true,
      outPath,
      vectorCount: corpus.vectors.length,
      formats: corpus.vectors.map((v) => v.format),
      sha256: corpus.sha256,
    })
  );
}
