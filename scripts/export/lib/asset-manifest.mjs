/**
 * Standard Asset Bundle Manifest & Index writer/validator (Blueprint 3.1 & 3.3 203A).
 *
 * Schema:
 *   BundleIndex = {
 *     schema,
 *     contentVersion,
 *     sourceSha,
 *     toolHash,
 *     requirements,
 *     entries,
 *     dependencies,
 *     hashes
 *   }
 *
 *   AssetRef = {
 *     pack,
 *     entry,
 *     variant,
 *     part,
 *     lod,
 *     sourceHash,
 *     bundleHash
 *   }
 *
 * Enforces:
 *   - Mandatory LOD0 presence (explicit error when LOD0 is missing or empty).
 *   - Every LOD declares either an independent file (`separate_file`) or an explicit
 *     layer tag (`layer_tag`, with only LOD0 active by default).
 *   - Deterministic canonical SHA-256 `bundleHash` across all entries and hashes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { canonicalJsonStringify, computeSha256Hex } from './voxel-pack-format.mjs';

export const BUNDLE_SCHEMA = 'seed.asset_bundle.v2';
export const DEFAULT_CONTENT_VERSION = '2.0.0';
export const ASSET_REF_FIELDS = Object.freeze([
  'pack',
  'entry',
  'variant',
  'part',
  'lod',
  'sourceHash',
  'bundleHash',
]);

export const BUNDLE_INDEX_REQUIRED_FIELDS = Object.freeze([
  'schema',
  'contentVersion',
  'sourceSha',
  'toolHash',
  'requirements',
  'entries',
  'dependencies',
  'hashes',
]);

const SHA256_RE = /^[0-9a-f]{64}$/;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isValidSha256(v) {
  return typeof v === 'string' && SHA256_RE.test(v);
}

function hashBytes(bytes) {
  if (!bytes) return null;
  if (bytes instanceof Uint8Array) return computeSha256Hex(bytes);
  if (ArrayBuffer.isView(bytes)) {
    return computeSha256Hex(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength));
  }
  if (bytes instanceof ArrayBuffer) return computeSha256Hex(new Uint8Array(bytes));
  if (typeof bytes === 'string') return computeSha256Hex(bytes);
  return null;
}

/**
 * Constructs and validates a Blueprint 3.1 `AssetRef`.
 *
 * @param {object} spec
 * @returns {{ pack: string, entry: string, variant: string, part: string, lod: number, sourceHash: string, bundleHash: string }}
 */
export function buildAssetRef(spec) {
  if (!spec || typeof spec !== 'object') {
    throw new TypeError('buildAssetRef requires an object');
  }
  const ref = {
    pack: String(spec.pack ?? ''),
    entry: String(spec.entry ?? ''),
    variant: String(spec.variant ?? 'default'),
    part: String(spec.part ?? 'root'),
    lod: Number(spec.lod),
    sourceHash: String(spec.sourceHash ?? ''),
    bundleHash: String(spec.bundleHash ?? ''),
  };

  if (!isNonEmptyString(ref.pack)) throw new Error('AssetRef.pack must be a non-empty string');
  if (!isNonEmptyString(ref.entry)) throw new Error('AssetRef.entry must be a non-empty string');
  if (!isNonEmptyString(ref.variant)) throw new Error('AssetRef.variant must be a non-empty string');
  if (!isNonEmptyString(ref.part)) throw new Error('AssetRef.part must be a non-empty string');
  if (!Number.isInteger(ref.lod) || ref.lod < 0) {
    throw new RangeError(`AssetRef.lod must be a non-negative integer, got ${spec.lod}`);
  }
  if (!isValidSha256(ref.sourceHash)) {
    throw new Error(`AssetRef.sourceHash must be a 64-char hex SHA-256, got "${ref.sourceHash}"`);
  }
  if (!isValidSha256(ref.bundleHash)) {
    throw new Error(`AssetRef.bundleHash must be a 64-char hex SHA-256, got "${ref.bundleHash}"`);
  }
  return ref;
}

function normalizePartList(parts) {
  if (!parts) return [];
  if (Array.isArray(parts)) return parts;
  if (Array.isArray(parts.parts)) return parts.parts;
  throw new TypeError('writeBundle: parts must be a PartGraph or an array of parts');
}

function normalizeLodDescriptors(pagesInput, meta) {
  if (!pagesInput) {
    throw new Error('Missing required LOD0: pages input is null or undefined');
  }

  // Case 1: Single MeshBatch object { pages: [...], surfaces: [...], bounds, stats }
  if (!Array.isArray(pagesInput) && typeof pagesInput === 'object' && Array.isArray(pagesInput.pages)) {
    const lod = pagesInput.lod !== undefined ? Number(pagesInput.lod) : 0;
    return [
      {
        lod,
        name: pagesInput.name || `LOD${lod}`,
        lodMode: pagesInput.file ? 'separate_file' : 'layer_tag',
        file: pagesInput.file ?? meta?.defaultGlbFile ?? `${meta?.entry || 'asset'}.glb`,
        layerTag: pagesInput.layerTag ?? (pagesInput.file ? null : `LOD${lod}`),
        pages: pagesInput.pages,
        surfaces: pagesInput.surfaces || [],
        bounds: pagesInput.bounds || null,
        stats: pagesInput.stats || null,
        glbBytes: pagesInput.glbBytes || null,
        partToBone: pagesInput.partToBone || null,
      },
    ];
  }

  if (!Array.isArray(pagesInput)) {
    throw new TypeError('writeBundle: pages must be a MeshBatch, an array of pages, or an array of LOD descriptors');
  }

  if (pagesInput.length === 0) {
    throw new Error('Missing required LOD0: pages/lods list is empty');
  }

  // Detect whether elements are LOD descriptors (have explicit numeric `lod` or `pages` array or `batch`)
  const looksLikeLodList = pagesInput.some(
    (item) =>
      item &&
      typeof item === 'object' &&
      (typeof item.lod === 'number' || Array.isArray(item.pages) || item.batch !== undefined || item.lodMode !== undefined)
  );

  if (!looksLikeLodList) {
    // Plain array of atlas pages for LOD0
    return [
      {
        lod: 0,
        name: 'LOD0',
        lodMode: meta?.lodMode === 'separate_file' ? 'separate_file' : 'layer_tag',
        file: meta?.defaultGlbFile ?? `${meta?.entry || 'asset'}.glb`,
        layerTag: meta?.lodMode === 'separate_file' ? null : 'LOD0',
        pages: pagesInput,
        surfaces: [],
        bounds: meta?.bounds || null,
        stats: meta?.stats || null,
        glbBytes: meta?.glbBytes || null,
        partToBone: meta?.partToBone || null,
      },
    ];
  }

  return pagesInput.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new TypeError(`Invalid LOD descriptor at index ${idx}`);
    }
    const lod = Number(item.lod);
    if (!Number.isInteger(lod) || lod < 0) {
      throw new RangeError(`LOD descriptor at index ${idx} must specify a non-negative integer "lod", got ${item.lod}`);
    }
    const batch = item.batch || null;
    const pages = Array.isArray(item.pages) ? item.pages : Array.isArray(batch?.pages) ? batch.pages : [];
    const surfaces = Array.isArray(item.surfaces) ? item.surfaces : Array.isArray(batch?.surfaces) ? batch.surfaces : [];
    const lodMode =
      item.lodMode ||
      (item.file && !item.layerTag ? 'separate_file' : 'layer_tag');
    const file = item.file ?? (lodMode === 'separate_file' ? `${meta?.entry || 'asset'}_lod${lod}.glb` : meta?.defaultGlbFile ?? `${meta?.entry || 'asset'}.glb`);
    const layerTag = lodMode === 'layer_tag' ? String(item.layerTag || item.name || `LOD${lod}`) : (item.layerTag ?? null);

    return {
      lod,
      name: String(item.name || `LOD${lod}`),
      lodMode,
      file,
      layerTag,
      pages,
      surfaces,
      bounds: item.bounds || batch?.bounds || null,
      stats: item.stats || batch?.stats || null,
      glbBytes: item.glbBytes || null,
      partToBone: item.partToBone || null,
      emptyAllowed: Boolean(item.emptyAllowed),
    };
  });
}

function summarizePageRecord(page, pageHashesOut) {
  const key = String(page.key || `page_${page.bucket || 'opaque'}_${page.pageIndex ?? 0}`);
  const albedoHash = page.albedoAoHash || hashBytes(page.albedoAoPng);
  const matHash = page.matRg8BaHash || page.matIdHash || hashBytes(page.matRg8BaPng || page.matIdPng);
  const ao4Hash = page.ao4Hash || hashBytes(page.ao4Png);
  const covHash = page.coverageEmissiveHash || hashBytes(page.coverageEmissivePng);

  const texHashes = {};
  if (albedoHash) texHashes.albedo_ao = albedoHash;
  if (matHash) texHashes.mat_rg8_ba = matHash;
  if (ao4Hash) texHashes.ao4 = ao4Hash;
  if (covHash) texHashes.coverage_emissive = covHash;
  pageHashesOut[key] = texHashes;

  return {
    pageIndex: Number(page.pageIndex ?? 0),
    key,
    bucket: String(page.bucket || 'opaque'),
    width: Number(page.width ?? 0),
    height: Number(page.height ?? 0),
    gutterPx: Number(page.gutterPx ?? 1),
    quadCount: Number(page.quadCount ?? 0),
    texelCount: Number(page.texelCount ?? 0),
    residentBytes: Number(page.residentBytes ?? 0),
    textures: {
      albedo_ao: page.albedoAoFile || (albedoHash ? `embedded:${key}:albedo_ao` : null),
      mat_rg8_ba: page.matRg8BaFile || page.matIdFile || (matHash ? `embedded:${key}:mat_rg8_ba` : null),
      ao4: page.ao4File || (ao4Hash ? `embedded:${key}:ao4` : null),
      coverage_emissive: page.coverageEmissiveFile || (covHash ? `embedded:${key}:coverage_emissive` : null),
    },
  };
}

function computeCanonicalBundleHash(indexWithoutBundleHash) {
  const payload = {
    schema: indexWithoutBundleHash.schema,
    contentVersion: indexWithoutBundleHash.contentVersion,
    sourceSha: indexWithoutBundleHash.sourceSha,
    toolHash: indexWithoutBundleHash.toolHash,
    requirements: indexWithoutBundleHash.requirements,
    dependencies: indexWithoutBundleHash.dependencies,
    entries: indexWithoutBundleHash.entries.map((e) => ({
      ...e,
      ref: {
        pack: e.ref.pack,
        entry: e.ref.entry,
        variant: e.ref.variant,
        part: e.ref.part,
        lod: e.ref.lod,
        sourceHash: e.ref.sourceHash,
      },
    })),
    hashes: {
      sourceHash: indexWithoutBundleHash.hashes.sourceHash,
      files: indexWithoutBundleHash.hashes.files,
      pages: indexWithoutBundleHash.hashes.pages,
    },
  };
  return computeSha256Hex(`SEED_ASSET_BUNDLE_V2\0${canonicalJsonStringify(payload)}`);
}

/**
 * Builds a deterministic Blueprint 3.1 / 3.3 `BundleIndex` from captured `parts`,
 * paged LOD outputs `pages`, and asset metadata `meta`.
 *
 * Explicitly throws if LOD0 is missing or empty.
 *
 * @param {object|Array<object>} parts - PartGraph from `captureParts` or part array
 * @param {object|Array<object>} pages - MeshBatch, array of pages, or array of LOD descriptors
 * @param {object} [meta]
 * @returns {object} BundleIndex
 */
export function writeBundle(parts, pages, meta = {}) {
  if (!meta || typeof meta !== 'object') {
    throw new TypeError('writeBundle requires a meta object');
  }

  const partList = normalizePartList(parts);
  const lodDescriptors = normalizeLodDescriptors(pages, meta);

  // Strict LOD0 check: LOD0 MUST be present and non-empty
  const seenLods = new Set();
  for (const d of lodDescriptors) {
    if (seenLods.has(d.lod)) {
      throw new Error(`Duplicate LOD level ${d.lod} in bundle for "${meta.entry || 'unknown'}"`);
    }
    seenLods.add(d.lod);
  }
  const lod0 = lodDescriptors.find((d) => d.lod === 0);
  if (!lod0) {
    throw new Error(
      `Missing required LOD0 for asset "${meta.entry || 'unknown'}" (received LODs: [${lodDescriptors.map((d) => d.lod).join(', ')}])`
    );
  }
  const lod0HasGeometry =
    lod0.pages.length > 0 ||
    lod0.surfaces.length > 0 ||
    (lod0.glbBytes && lod0.glbBytes.byteLength > 0) ||
    (lod0.stats && Number(lod0.stats.vertexCount) > 0) ||
    lod0.emptyAllowed;
  if (!lod0HasGeometry) {
    throw new Error(`Missing required LOD0 geometry/pages for asset "${meta.entry || 'unknown'}"`);
  }

  // Sort LOD descriptors deterministically by ascending lod index
  const sortedLods = [...lodDescriptors].sort((a, b) => a.lod - b.lod);

  const pack = String(meta.pack || meta.packId || 'default_pack');
  const entry = String(meta.entry || meta.entryId || 'unnamed_entry');
  const variant = String(meta.variant || 'default');
  const contentVersion = String(meta.contentVersion || DEFAULT_CONTENT_VERSION);

  const sourceSha = isValidSha256(meta.sourceSha)
    ? meta.sourceSha
    : isValidSha256(parts?.sourceHash)
      ? parts.sourceHash
      : computeSha256Hex(canonicalJsonStringify({ pack, entry, variant, parts: partList.map((p) => p.id) }));

  const toolHash = isValidSha256(meta.toolHash)
    ? meta.toolHash
    : computeSha256Hex(
        canonicalJsonStringify({
          tool: 'cinder-crown-neutral-exporter',
          schema: BUNDLE_SCHEMA,
          meshMode: meta.meshMode || 'atlas',
          gutterPx: meta.gutterPx ?? 1,
        })
      );

  const fileHashes = { ...(meta.fileHashes || {}) };
  const pageHashes = {};

  // Determine part scope list
  const rootPartId =
    meta.part ||
    (partList.length === 1 ? String(partList[0].id || 'root') : 'root');

  const partToBoneDefault = {};
  for (const p of partList) {
    if (p && p.id) {
      partToBoneDefault[p.id] = String(p.bone || p.boneId || p.id);
    }
  }

  const lodModes = new Set();
  const entries = [];

  for (const lodDesc of sortedLods) {
    if (lodDesc.lodMode !== 'separate_file' && lodDesc.lodMode !== 'layer_tag') {
      throw new Error(`Invalid lodMode "${lodDesc.lodMode}" on LOD${lodDesc.lod}`);
    }
    if (lodDesc.lodMode === 'separate_file' && !isNonEmptyString(lodDesc.file)) {
      throw new Error(`LOD${lodDesc.lod} in separate_file mode must specify a non-empty file path`);
    }
    if (lodDesc.lodMode === 'layer_tag' && !isNonEmptyString(lodDesc.layerTag)) {
      throw new Error(`LOD${lodDesc.lod} in layer_tag mode must specify a non-empty layerTag`);
    }
    lodModes.add(lodDesc.lodMode);

    if (lodDesc.file && lodDesc.glbBytes) {
      fileHashes[lodDesc.file] = hashBytes(lodDesc.glbBytes);
    }

    const summarizedPages = lodDesc.pages.map((p) => summarizePageRecord(p, pageHashes));

    const partIds =
      Array.isArray(meta.emitPerPartEntries) && meta.emitPerPartEntries.length > 0
        ? meta.emitPerPartEntries
        : [rootPartId];

    for (const partId of partIds) {
      const entryPartToBone = lodDesc.partToBone || meta.partToBone || (Object.keys(partToBoneDefault).length > 0 ? partToBoneDefault : null);
      entries.push({
        ref: {
          pack,
          entry,
          variant,
          part: String(partId),
          lod: lodDesc.lod,
          sourceHash: sourceSha,
          bundleHash: '0'.repeat(64), // filled after canonical bundleHash calculation
        },
        name: lodDesc.name,
        lodMode: lodDesc.lodMode,
        file: lodDesc.file || null,
        layerTag: lodDesc.layerTag || null,
        activeByDefault: lodDesc.lod === 0,
        pages: summarizedPages,
        partToBone: entryPartToBone,
        bounds: lodDesc.bounds || null,
        stats: {
          pageCount: summarizedPages.length,
          vertexCount: Number(lodDesc.stats?.vertexCount ?? 0),
          triangleCount: Number(lodDesc.stats?.triangleCount ?? 0),
          quadCount: Number(lodDesc.stats?.quadCount ?? 0),
          ...(lodDesc.glbBytes ? { glbBytes: lodDesc.glbBytes.byteLength } : {}),
        },
      });
    }
  }

  const requirements = {
    gltfVersion: '2.0',
    meshMode: String(meta.meshMode || 'atlas'),
    textureChannels: ['albedo_ao', 'mat_rg8_ba', 'ao4', 'coverage_emissive'],
    sampler: {
      magFilter: 9728,
      minFilter: 9728,
      wrapS: 33071,
      wrapT: 33071,
    },
    lodPolicy: {
      requireLod0: true,
      modes: [...lodModes].sort(),
      singleActiveLayer: lodModes.has('layer_tag'),
    },
    ...(meta.requirements && typeof meta.requirements === 'object' ? meta.requirements : {}),
  };

  const dependencies = Array.isArray(meta.dependencies)
    ? [...meta.dependencies].sort((a, b) =>
        String(a?.kind || '').localeCompare(String(b?.kind || '')) ||
        String(a?.ref || '').localeCompare(String(b?.ref || ''))
      )
    : [];

  const draft = {
    schema: BUNDLE_SCHEMA,
    contentVersion,
    sourceSha,
    toolHash,
    requirements,
    entries,
    dependencies,
    hashes: {
      sourceHash: sourceSha,
      bundleHash: '0'.repeat(64),
      files: fileHashes,
      pages: pageHashes,
    },
  };

  const bundleHash = computeCanonicalBundleHash(draft);
  draft.hashes.bundleHash = bundleHash;
  for (const e of draft.entries) {
    e.ref = buildAssetRef({
      ...e.ref,
      bundleHash,
    });
  }

  // Optionally write manifest to disk if explicitly requested
  if (meta.writeManifestPath) {
    fs.mkdirSync(path.dirname(meta.writeManifestPath), { recursive: true });
    fs.writeFileSync(meta.writeManifestPath, `${JSON.stringify(draft, null, 2)}\n`, 'utf8');
  }

  return draft;
}

/**
 * Validates a `BundleIndex` against Blueprint 3.1 & 3.3 invariants.
 *
 * @param {object} index
 * @param {object} [options]
 * @param {boolean} [options.verifyHash=true]
 * @param {string} [options.baseDir] - Optional directory to verify file hashes on disk
 * @param {boolean} [options.throwOnError=false]
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateBundleIndex(index, options = {}) {
  const errors = [];
  if (!index || typeof index !== 'object') {
    errors.push('BundleIndex must be a non-null object');
    if (options.throwOnError) throw new Error(errors.join('; '));
    return { valid: false, errors };
  }

  for (const field of BUNDLE_INDEX_REQUIRED_FIELDS) {
    if (index[field] === undefined || index[field] === null) {
      errors.push(`Missing required BundleIndex field "${field}"`);
    }
  }

  if (index.schema !== BUNDLE_SCHEMA) {
    errors.push(`Unexpected BundleIndex.schema "${index.schema}" (expected "${BUNDLE_SCHEMA}")`);
  }
  if (!isNonEmptyString(index.contentVersion)) {
    errors.push('BundleIndex.contentVersion must be a non-empty string');
  }
  if (!isValidSha256(index.sourceSha)) {
    errors.push('BundleIndex.sourceSha must be a valid 64-char hex SHA-256');
  }
  if (!isValidSha256(index.toolHash)) {
    errors.push('BundleIndex.toolHash must be a valid 64-char hex SHA-256');
  }
  if (!index.requirements || typeof index.requirements !== 'object') {
    errors.push('BundleIndex.requirements must be an object');
  }
  if (!Array.isArray(index.dependencies)) {
    errors.push('BundleIndex.dependencies must be an array');
  }
  if (!index.hashes || typeof index.hashes !== 'object') {
    errors.push('BundleIndex.hashes must be an object');
  } else if (!isValidSha256(index.hashes.bundleHash)) {
    errors.push('BundleIndex.hashes.bundleHash must be a valid 64-char hex SHA-256');
  }

  if (!Array.isArray(index.entries) || index.entries.length === 0) {
    errors.push('BundleIndex.entries must be a non-empty array');
  } else {
    const groups = new Map();
    const expectedBundleHash = index.hashes?.bundleHash;

    for (let i = 0; i < index.entries.length; i += 1) {
      const item = index.entries[i];
      if (!item || typeof item !== 'object') {
        errors.push(`entries[${i}] must be an object`);
        continue;
      }
      const ref = item.ref;
      if (!ref || typeof ref !== 'object') {
        errors.push(`entries[${i}].ref is missing`);
        continue;
      }
      for (const rf of ASSET_REF_FIELDS) {
        if (ref[rf] === undefined || ref[rf] === null) {
          errors.push(`entries[${i}].ref.${rf} is missing`);
        }
      }
      if (!isNonEmptyString(ref.pack)) errors.push(`entries[${i}].ref.pack must be non-empty`);
      if (!isNonEmptyString(ref.entry)) errors.push(`entries[${i}].ref.entry must be non-empty`);
      if (!isNonEmptyString(ref.variant)) errors.push(`entries[${i}].ref.variant must be non-empty`);
      if (!isNonEmptyString(ref.part)) errors.push(`entries[${i}].ref.part must be non-empty`);
      if (!Number.isInteger(ref.lod) || ref.lod < 0) {
        errors.push(`entries[${i}].ref.lod must be a non-negative integer`);
      }
      if (!isValidSha256(ref.sourceHash)) {
        errors.push(`entries[${i}].ref.sourceHash is not a valid SHA-256`);
      }
      if (!isValidSha256(ref.bundleHash)) {
        errors.push(`entries[${i}].ref.bundleHash is not a valid SHA-256`);
      } else if (expectedBundleHash && ref.bundleHash !== expectedBundleHash) {
        errors.push(`entries[${i}].ref.bundleHash does not match hashes.bundleHash`);
      }

      if (item.lodMode === 'separate_file') {
        if (!isNonEmptyString(item.file)) {
          errors.push(`entries[${i}] in separate_file mode must provide a non-empty file`);
        }
      } else if (item.lodMode === 'layer_tag') {
        if (!isNonEmptyString(item.layerTag)) {
          errors.push(`entries[${i}] in layer_tag mode must provide a non-empty layerTag`);
        }
      } else {
        errors.push(`entries[${i}].lodMode "${item.lodMode}" must be "separate_file" or "layer_tag"`);
      }

      const groupKey = `${ref.pack}::${ref.entry}::${ref.variant}::${ref.part}`;
      let grp = groups.get(groupKey);
      if (!grp) {
        grp = { lods: new Set(), activeLayerCount: 0, hasLayerMode: false };
        groups.set(groupKey, grp);
      }
      if (grp.lods.has(ref.lod)) {
        errors.push(`Duplicate LOD${ref.lod} for ${groupKey}`);
      }
      grp.lods.add(ref.lod);
      if (item.lodMode === 'layer_tag') {
        grp.hasLayerMode = true;
        if (item.activeByDefault) grp.activeLayerCount += 1;
      }
    }

    for (const [groupKey, grp] of groups.entries()) {
      if (!grp.lods.has(0)) {
        errors.push(`Missing required LOD0 for ${groupKey}`);
      }
      if (grp.hasLayerMode && grp.activeLayerCount !== 1) {
        errors.push(`Expected exactly 1 active default LOD layer for ${groupKey}, found ${grp.activeLayerCount}`);
      }
    }
  }

  if (options.verifyHash !== false && errors.length === 0) {
    const recomputed = computeCanonicalBundleHash(index);
    if (recomputed !== index.hashes.bundleHash) {
      errors.push(`BundleIndex bundleHash mismatch (expected ${recomputed}, got ${index.hashes.bundleHash})`);
    }
  }

  if (options.baseDir && index.hashes?.files && typeof index.hashes.files === 'object') {
    for (const [relFile, expectedSha] of Object.entries(index.hashes.files)) {
      const absFile = path.resolve(options.baseDir, relFile);
      if (!fs.existsSync(absFile)) {
        errors.push(`Referenced bundle file missing on disk: ${relFile}`);
      } else {
        const actualSha = computeSha256Hex(fs.readFileSync(absFile));
        if (actualSha !== expectedSha) {
          errors.push(`SHA-256 mismatch for bundle file ${relFile}`);
        }
      }
    }
  }

  if (options.throwOnError && errors.length > 0) {
    throw new Error(`Invalid BundleIndex: ${errors.join('; ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================================================
// Ticket 312B: Option B Eye Pipeline Metadata Export (Backward-Compatible)
// Recessed Orbital Socket + Layered Micro-Voxel + Integer-Stepped Voxel Shutter
// ============================================================================

export const OPTION_B_EYE_PIPELINE_SCHEMA = 'seed.eye_option_b.v1';
export const OPTION_B_EYE_STATES = Object.freeze(['blink', 'nocturnal', 'hostile']);
export const OPTION_B_EYE_UNIFORMS = Object.freeze([
  'eye_shutter_steps',
  'eye_shutter_step',
  'eye_recess_depth_vox',
  'eye_mood_tint',
  'eye_blink_closed',
  'eye_pupil_dilation',
  'eye_night_glow',
]);

/**
 * Builds and validates Option B micro-voxel eye pipeline metadata for creature bundles.
 * Explicitly forbids smooth sphere / SphereMesh eyeballs.
 *
 * @param {object} [spec]
 * @returns {object}
 */
export function buildOptionBEyeMetadata(spec = {}) {
  if (spec && spec.usesSphereMesh === true) {
    throw new Error('Option B eye pipeline forbids smooth SphereMesh eyeballs');
  }
  const depthVox = Number.isInteger(spec?.orbitalSocketDepthVox) && spec.orbitalSocketDepthVox >= 1
    ? spec.orbitalSocketDepthVox
    : 1;
  const shutterSteps = Number.isInteger(spec?.shutterSteps) && spec.shutterSteps >= 2 && spec.shutterSteps <= 8
    ? spec.shutterSteps
    : 4;
  const layers = Array.isArray(spec?.microVoxelLayers) && spec.microVoxelLayers.length >= 3
    ? [...spec.microVoxelLayers]
    : ['sclera', 'iris', 'pupil', 'cornea_catchlight'];

  return Object.freeze({
    schema: OPTION_B_EYE_PIPELINE_SCHEMA,
    mode: 'option_b_recessed_micro_voxel',
    usesSphereMesh: false,
    recessedOrbitalSocket: Object.freeze({
      enabled: true,
      depthVox,
    }),
    microVoxelLayers: Object.freeze(layers),
    eyelidShutter: Object.freeze({
      hardEdged: true,
      integerStepped: true,
      steps: shutterSteps,
    }),
    states: OPTION_B_EYE_STATES,
    shaderUniforms: OPTION_B_EYE_UNIFORMS,
  });
}

/**
 * Validates Option B eye pipeline metadata invariants.
 *
 * @param {object} meta
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateOptionBEyeMetadata(meta) {
  const errors = [];
  if (!meta || typeof meta !== 'object') {
    return { valid: false, errors: ['Option B eye metadata must be an object'] };
  }
  if (meta.schema !== OPTION_B_EYE_PIPELINE_SCHEMA) {
    errors.push(`Unexpected eye metadata schema "${meta.schema}"`);
  }
  if (meta.usesSphereMesh !== false) {
    errors.push('Option B eye metadata must enforce usesSphereMesh === false');
  }
  if (!meta.recessedOrbitalSocket?.enabled || !(meta.recessedOrbitalSocket?.depthVox >= 1)) {
    errors.push('Option B eye metadata requires recessedOrbitalSocket.depthVox >= 1');
  }
  if (!meta.eyelidShutter?.hardEdged || !meta.eyelidShutter?.integerStepped) {
    errors.push('Option B eye metadata requires hard-edged integer-stepped eyelid shutter');
  }
  for (const reqState of OPTION_B_EYE_STATES) {
    if (!Array.isArray(meta.states) || !meta.states.includes(reqState)) {
      errors.push(`Option B eye metadata missing required state "${reqState}"`);
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Non-destructively attaches validated Option B eye metadata onto a BundleIndex copy
 * and recomputes its canonical bundleHash.
 *
 * @param {object} bundleIndex
 * @param {object} [eyeSpec]
 * @returns {object}
 */
export function attachOptionBEyeMetadata(bundleIndex, eyeSpec = {}) {
  const eyeMeta = buildOptionBEyeMetadata(eyeSpec);
  const next = {
    ...bundleIndex,
    requirements: {
      ...(bundleIndex.requirements ?? {}),
      eyePipeline: eyeMeta,
    },
    entries: (bundleIndex.entries ?? []).map((e) => ({ ...e, ref: { ...e.ref } })),
    hashes: { ...(bundleIndex.hashes ?? {}) },
  };
  const nextHash = computeCanonicalBundleHash(next);
  next.hashes.bundleHash = nextHash;
  for (const e of next.entries) {
    e.ref = buildAssetRef({ ...e.ref, bundleHash: nextHash });
  }
  return next;
}
