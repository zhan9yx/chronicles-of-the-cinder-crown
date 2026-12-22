#!/usr/bin/env node
/**
 * @file scripts/export/export-character-catalog.mjs
 * Deterministic Character Customization & Wardrobe Catalog Exporter (WP-AC18).
 *
 * Exports the unified character customization & wardrobe catalog manifest combining:
 *   - Body profiles & 17-race parametric skeleton/socket/shell contracts
 *     (`data/characters/body_profiles.json` + `data/characters/rig_profiles.json`)
 *   - Face profiles & Rev C3 Option B expression contracts
 *     (`data/characters/face_profiles.json`)
 *   - Swappable appearance components (hair, brows, beards, ears/horns, marks)
 *     cross-checked against `src/avatar/AppearanceComponents.js`
 *   - Canonical slot mapping & hair-vs-headwear policy (`data/characters/slot_mapping.json`)
 *   - Cultural wardrobes (`data/characters/cultural_wardrobes.json`)
 *   - Palette sets (`data/characters/palette_sets.json`)
 *   - Real repository wearable catalog discovered via `loadAssetCatalog()`, with
 *     honest separation between `verifiedItems` (truly passed v2) and unmigrated
 *     legacy catalog entries (zero fake passes!).
 *
 * Deterministic SHA-256 `contentDigest` with zero timestamps in hashed payload.
 * Strictly zero filesystem writes when `--dry-run` or `--check` is passed.
 * Zero `three` imports.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  HAIR_RENDER_VARIANTS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
} from '../../src/avatar/AppearanceComponents.js';
import {
  verifyWave8bExpectedDistribution,
} from '../engineering/lib/character-standard-checks.mjs';
import {
  buildReferenceBodyCage,
} from './lib/body-cage.mjs';
import {
  validateExportedWearable,
} from './lib/garment-validation.mjs';
import {
  REPO_ROOT,
  assessGarmentV2SchemaCompleteness,
  buildWearableEntry,
  discoverWearableCatalog,
} from './lib/wardrobe-catalog.mjs';
import {
  canonicalJson,
  sha256Hex,
} from './fit-wearables.mjs';

const __filename = fileURLToPath(import.meta.url);

export const CHARACTER_CATALOG_SCHEMA = 'seed.character_catalog.v2';
export const CHARACTER_CATALOG_SCHEMA_VERSION = 2;
export const DEFAULT_CHARACTER_CATALOG_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'exports',
  'characters',
  'character_catalog.v2.json',
);

const AUTHORITATIVE_DATA_FILES = Object.freeze([
  'data/characters/appearance.schema.json',
  'data/characters/body_profiles.json',
  'data/characters/cultural_wardrobes.json',
  'data/characters/face_profiles.json',
  'data/characters/garment.schema.json',
  'data/characters/palette_sets.json',
  'data/characters/rig_profiles.json',
  'data/characters/slot_mapping.json',
]);

function readJsonAndDigest(relPath) {
  const absPath = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(absPath, 'utf8');
  return {
    relPath,
    digest: sha256Hex(raw),
    data: JSON.parse(raw),
  };
}

function sortedKeysMatch(a, b) {
  const sa = [...a].sort();
  const sb = [...b].sort();
  if (sa.length !== sb.length) return false;
  for (let i = 0; i < sa.length; i += 1) {
    if (sa[i] !== sb[i]) return false;
  }
  return true;
}

function toSortedObjectEntries(obj, idField) {
  return Object.keys(obj || {})
    .sort()
    .map((key) => ({
      [idField]: key,
      ...obj[key],
    }));
}

function summarizeDiscoveredWearable(rec, built = null, validation = null) {
  const entry = rec.entry || {};
  const gm = entry.garmentMeta || {};
  const hrh = entry.hybridRenderHints || {};

  const requiredBones = built
    ? built.requiredBones
    : Array.isArray(entry.requiredBones)
      ? [...entry.requiredBones]
      : Array.isArray(gm.requiredBones)
        ? [...gm.requiredBones]
        : [];

  const bodyMask = built
    ? built.bodyMask
    : Array.isArray(entry.coverageMask)
      ? [...entry.coverageMask]
      : Array.isArray(entry.bodyMask)
        ? [...entry.bodyMask]
        : Array.isArray(gm.bodyMask)
          ? [...gm.bodyMask]
          : [];

  const preserveMask = built
    ? built.preserveMask
    : Array.isArray(entry.preserveMask)
      ? [...entry.preserveMask]
      : Array.isArray(gm.preserveMask)
        ? [...gm.preserveMask]
        : null;

  const clothParts = built
    ? built.clothParts
    : Array.isArray(entry.clothParts)
      ? entry.clothParts
      : [];

  const legacySoftClothZones = built
    ? built.legacySoftClothZones
    : Array.isArray(hrh.softClothZones)
      ? hrh.softClothZones
      : [];

  const requiredSockets = built
    ? built.sockets?.requiredSockets || []
    : Array.isArray(entry.requiredSockets)
      ? [...entry.requiredSockets]
      : Array.isArray(gm.requiredSockets)
        ? [...gm.requiredSockets]
        : [];

  const rigidSockets = built
    ? built.sockets?.rigidSockets || []
    : [...new Set([
      ...requiredSockets,
      ...(Array.isArray(hrh.anchorSockets) ? hrh.anchorSockets : []),
    ])].sort();

  const preliminary = built || {
    entryId: rec.entryId,
    hostSlot: rec.hostSlot,
    hostSlotValid: rec.hostSlotValid,
    invalidSlotReason: rec.invalidSlotReason,
    declaredMountSlots: rec.declaredMountSlots,
    layer: rec.layer,
    shellOffsetMeters: rec.shellOffsetMeters,
    optTier: rec.optTier,
    requiredBones,
    bodyMask,
    preserveMask,
    clearanceByRegionM: entry.clearanceByRegionM || gm.clearanceByRegion || {},
    compatibleRigProfiles: entry.compatibleRigProfiles || gm.compatibleRigProfiles || null,
    paletteSlots: entry.paletteSlots || gm.paletteSlots || null,
    sockets: { requiredSockets, rigidSockets },
    clothParts,
    legacySoftClothZones,
    materials: { hasForbiddenMaterial: false, forbiddenMaterialsUsed: [] },
  };

  const completeness = built
    ? {
      schemaComplete: built.schemaComplete,
      legacyNeedsV2Upgrade: built.legacyNeedsV2Upgrade,
      missingV2Fields: built.missingV2Fields,
      legacyGapReasons: built.legacyGapReasons,
    }
    : assessGarmentV2SchemaCompleteness(preliminary);

  const verificationStatus = validation
    ? validation.status
    : 'unverified';

  return {
    entryId: rec.entryId,
    packId: rec.packId,
    domain: rec.domain || 'wardrobe',
    sourcePath: rec.sourcePath || null,
    name: rec.name || rec.entryId,
    nameEn: rec.nameEn || rec.name || rec.entryId,
    hostSlot: rec.hostSlot,
    hostSlotValid: Boolean(rec.hostSlotValid),
    mountSlots: Array.isArray(rec.mountSlots) ? [...rec.mountSlots] : [],
    isMisfiledHair: Boolean(rec.isMisfiledHair),
    layer: rec.layer ?? null,
    shellOffsetMeters: rec.shellOffsetMeters ?? null,
    optTier: rec.optTier ?? null,
    requiredBones: [...requiredBones],
    bodyMask: [...bodyMask],
    preserveMask: Array.isArray(preserveMask) ? [...preserveMask] : null,
    declaredOpenings: built ? [...built.declaredOpenings] : [],
    clothPartsCount: clothParts.length,
    legacySoftClothZonesCount: legacySoftClothZones.length,
    rigidSockets,
    materialChannels: built ? [...(built.materials?.channels || [])] : [],
    hasPerBoneSplit: built ? Boolean(built.hasPerBoneSplit) : false,
    buildContract: built ? built.buildContract : null,
    lod0Verts: built ? built.lod0Verts : null,
    lod1Verts: built ? built.lod1Verts : null,
    schemaComplete: completeness.schemaComplete,
    legacyNeedsV2Upgrade: completeness.legacyNeedsV2Upgrade,
    missingV2Fields: [...completeness.missingV2Fields],
    verificationStatus,
    validationErrorCount: validation ? validation.errors.length : null,
  };
}

/**
 * Builds the deterministic unified character customization & wardrobe catalog manifest
 * with SHA-256 `contentDigest` (zero timestamps, zero silent pass-through).
 */
export async function buildCharacterCatalogManifest(options = {}) {
  const loaded = {};
  const sourceDigests = {};
  for (const relPath of AUTHORITATIVE_DATA_FILES) {
    const res = readJsonAndDigest(relPath);
    loaded[relPath] = res.data;
    sourceDigests[relPath] = res.digest;
  }

  const bodyProfiles = loaded['data/characters/body_profiles.json'];
  const rigProfiles = loaded['data/characters/rig_profiles.json'];
  const faceProfiles = loaded['data/characters/face_profiles.json'];
  const slotMapping = loaded['data/characters/slot_mapping.json'];
  const culturalWardrobes = loaded['data/characters/cultural_wardrobes.json'];
  const paletteSets = loaded['data/characters/palette_sets.json'];
  const garmentSchema = loaded['data/characters/garment.schema.json'];
  const appearanceSchema = loaded['data/characters/appearance.schema.json'];

  const runtimeRegistryParity = {
    hairstylesMatch: sortedKeysMatch(Object.keys(faceProfiles.hairstyles || {}), HAIRSTYLE_IDS),
    eyebrowsMatch: sortedKeysMatch(Object.keys(faceProfiles.eyebrows || {}), EYEBROW_IDS),
    beardsMatch: sortedKeysMatch(Object.keys(faceProfiles.beards || {}), BEARD_IDS),
    earHornAttachmentsMatch: sortedKeysMatch(
      Object.keys(faceProfiles.earHornAttachments || {}),
      EAR_HORN_ATTACHMENT_IDS,
    ),
    tattooScarsMatch: sortedKeysMatch(Object.keys(faceProfiles.tattooScars || {}), TATTOO_SCAR_IDS),
    hairRenderVariantsMatch: sortedKeysMatch(
      slotMapping.hairVsHeadwearPolicy?.renderVariants || [],
      HAIR_RENDER_VARIANTS,
    ),
  };

  const raceProfilesSorted = toSortedObjectEntries(bodyProfiles.raceProfiles, 'raceId');
  const buildsSorted = toSortedObjectEntries(bodyProfiles.builds, 'buildId');
  const heroScalePresetsSorted = toSortedObjectEntries(bodyProfiles.heroScalePresets, 'presetId');
  const facePresetsSorted = toSortedObjectEntries(faceProfiles.facePresets, 'facePresetId');
  const hairstylesSorted = toSortedObjectEntries(faceProfiles.hairstyles, 'hairstyleId');
  const eyebrowsSorted = toSortedObjectEntries(faceProfiles.eyebrows, 'eyebrowId');
  const beardsSorted = toSortedObjectEntries(faceProfiles.beards, 'beardId');
  const earHornSorted = toSortedObjectEntries(faceProfiles.earHornAttachments, 'attachmentId');
  const tattooScarsSorted = toSortedObjectEntries(faceProfiles.tattooScars, 'markId');

  // Discover real catalog garments from `loadAssetCatalog()`
  const discovered = await discoverWearableCatalog({
    catalog: options.catalog,
    packIds: options.packIds,
    entryIds: options.entryIds,
    hostSlots: options.hostSlots,
  });

  // Optionally build & verify a deterministic sample (or specific IDs) of catalog garments
  const verifyIds = new Set(Array.isArray(options.verifyEntryIds) ? options.verifyEntryIds : []);
  if (Number.isInteger(options.verifySample) && options.verifySample > 0) {
    const perSlot = Math.max(1, Math.ceil(options.verifySample / 7));
    const sampled = await discoverWearableCatalog({
      catalog: options.catalog,
      samplePerSlot: perSlot,
      limit: options.verifySample,
    });
    for (const s of sampled) verifyIds.add(s.entryId);
  }

  const refCage = verifyIds.size > 0 || (Array.isArray(options.extraWearables) && options.extraWearables.length > 0)
    ? buildReferenceBodyCage()
    : null;

  const items = [];
  for (const rec of discovered) {
    let built = null;
    let validation = null;
    if (verifyIds.has(rec.entryId)) {
      built = buildWearableEntry(rec, { skipLod1: options.skipLod1 === true });
      validation = validateExportedWearable(built, { bodyCage: refCage });
    }
    items.push(summarizeDiscoveredWearable(rec, built, validation));
  }

  // Optional caller-supplied prebuilt v2 wearables (e.g., validated new garments / tests)
  if (Array.isArray(options.extraWearables) && options.extraWearables.length > 0) {
    for (const extra of options.extraWearables) {
      const validation = validateExportedWearable(extra, { bodyCage: refCage });
      items.push(
        summarizeDiscoveredWearable(
          {
            entryId: extra.entryId || extra.id,
            packId: extra.packId || 'extra_verified',
            domain: extra.domain || 'wardrobe',
            sourcePath: extra.sourcePath || null,
            name: extra.name || extra.entryId || extra.id,
            nameEn: extra.nameEn || extra.name || extra.entryId || extra.id,
            hostSlot: extra.hostSlot,
            hostSlotValid: extra.hostSlotValid !== false,
            mountSlots: extra.mountSlots || [],
            isMisfiledHair: Boolean(extra.isMisfiledHair),
            layer: extra.layer,
            shellOffsetMeters: extra.shellOffsetMeters,
            optTier: extra.optTier,
            declaredMountSlots: extra.declaredMountSlots || extra.mountSlots || null,
            entry: extra,
          },
          extra,
          validation,
        ),
      );
    }
  }

  items.sort((a, b) => a.entryId.localeCompare(b.entryId));

  // Honest verifiedItems list: ONLY items that actually passed full v2 validation AND are schemaComplete
  const verifiedItems = items.filter(
    (item) => item.verificationStatus === 'passed' && item.schemaComplete === true,
  );

  const byHostSlot = {};
  const byVerificationStatus = {
    passed: 0,
    failed: 0,
    unverified: 0,
  };
  let legacyNeedsV2UpgradeCount = 0;
  let misfiledHairCount = 0;

  for (const item of items) {
    const slotKey = item.hostSlot || 'invalid_slot';
    byHostSlot[slotKey] = (byHostSlot[slotKey] || 0) + 1;
    byVerificationStatus[item.verificationStatus] =
      (byVerificationStatus[item.verificationStatus] || 0) + 1;
    if (item.legacyNeedsV2Upgrade) legacyNeedsV2UpgradeCount += 1;
    if (item.isMisfiledHair) misfiledHairCount += 1;
  }

  const wave8b = verifyWave8bExpectedDistribution();

  const core = {
    schema: CHARACTER_CATALOG_SCHEMA,
    schemaVersion: CHARACTER_CATALOG_SCHEMA_VERSION,
    rigVersion: bodyProfiles.rigVersion,
    sourceDigests,
    schemas: {
      garmentSchemaId: garmentSchema.$id || null,
      appearanceSchemaId: appearanceSchema.$id || null,
    },
    bodyProfiles: {
      voxelSizeMeters: bodyProfiles.voxelSizeMeters,
      referenceStatureMeters: bodyProfiles.referenceStatureMeters,
      footPlaneY: bodyProfiles.footPlaneY,
      heightScaleRange: bodyProfiles.heightScaleRange,
      scaleTiers: bodyProfiles.scaleTiers,
      bodyMaskProtection: bodyProfiles.bodyMaskProtection,
      concentricShellLayers: bodyProfiles.concentricShellLayers,
      builds: buildsSorted,
      heroScalePresets: heroScalePresetsSorted,
      raceProfiles: raceProfilesSorted,
      skeleton: {
        coordinates: rigProfiles.coordinates,
        voxelTiers: rigProfiles.voxelTiers,
        canonicalBones: rigProfiles.canonicalBones,
        sockets: rigProfiles.sockets,
        fitInvariants: rigProfiles.fitInvariants,
      },
    },
    faceProfiles: {
      headRevC3Standard: faceProfiles.headRevC3Standard,
      facePresets: facePresetsSorted,
      extendedExpressions5: faceProfiles.extendedExpressions5,
      expressionAliases: faceProfiles.expressionAliases,
    },
    appearanceComponents: {
      runtimeRegistryParity,
      hairVsHeadwearPolicy: slotMapping.hairVsHeadwearPolicy,
      hairstyles: hairstylesSorted,
      eyebrows: eyebrowsSorted,
      beards: beardsSorted,
      earHornAttachments: earHornSorted,
      tattooScars: tattooScarsSorted,
    },
    slotMapping: {
      shellLayers: slotMapping.shellLayers,
      optTiers: slotMapping.optTiers,
      hostSlotMappings: slotMapping.hostSlotMappings,
      mountSlots: slotMapping.mountSlots,
      legacyRuntimeSlotMigrations: slotMapping.legacyRuntimeSlotMigrations,
      wave8bDistribution: slotMapping.wave8bDistribution,
    },
    culturalWardrobes: {
      catalogVersion: culturalWardrobes.catalogVersion,
      outfitDefinitions: [...(culturalWardrobes.outfitDefinitions || [])].sort((a, b) =>
        String(a.id).localeCompare(String(b.id)),
      ),
      accessoryPools: culturalWardrobes.accessoryPools || {},
      culturalPools: [...(culturalWardrobes.culturalPools || [])].sort((a, b) =>
        String(a.id).localeCompare(String(b.id)),
      ),
    },
    paletteSets: {
      catalogVersion: paletteSets.catalogVersion,
      skinPalettes: paletteSets.skinPalettes || [],
      hairPalettes: paletteSets.hairPalettes || [],
      eyeIrisPalettes: paletteSets.eyeIrisPalettes || [],
      browPalettes: paletteSets.browPalettes || [],
      markPalettes: paletteSets.markPalettes || [],
      regionalDyePalettes: paletteSets.regionalDyePalettes || [],
      diversityPools: {
        facePresets: paletteSets.facePresets || [],
        hairstyles: paletteSets.hairstyles || [],
        eyebrows: paletteSets.eyebrows || [],
        beards: paletteSets.beards || [],
        surfaceMarks: paletteSets.surfaceMarks || [],
      },
    },
    wardrobe: {
      wave8bContract: {
        contractConsistent: wave8b.contractConsistent,
        deliveryStatus: wave8b.deliveryStatus,
        expectedTotal: wave8b.expectedTotal,
        expectedByHostSlot: wave8b.expectedByHostSlot,
        expectedByOptTier: wave8b.expectedByOptTier,
        expectedSplitSkirtCount: wave8b.expectedSplitSkirtCount,
        expectedXpbdClothCount: wave8b.expectedXpbdClothCount,
        expectedMisfiledHairCount: wave8b.expectedMisfiledHairCount,
        crossRaceBaseMatrix: wave8b.crossRaceBaseMatrix,
        crossRaceFullMatrix: wave8b.crossRaceFullMatrix,
      },
      summary: {
        totalCatalogItems: items.length,
        verifiedCount: verifiedItems.length,
        unverifiedCount: byVerificationStatus.unverified,
        failedVerificationCount: byVerificationStatus.failed,
        legacyNeedsV2UpgradeCount,
        misfiledHairCount,
        byHostSlot,
        byVerificationStatus,
      },
      verifiedItems,
      items,
    },
    stats: {
      raceCount: raceProfilesSorted.length,
      buildCount: buildsSorted.length,
      heroScalePresetCount: heroScalePresetsSorted.length,
      bodyBoneCount: rigProfiles.canonicalBones?.body?.length || 0,
      facialBoneCount: rigProfiles.canonicalBones?.facial?.length || 0,
      skirtBoneCount: rigProfiles.canonicalBones?.opt2SkirtExtensions?.length || 0,
      baseSocketCount: rigProfiles.sockets?.base?.length || 0,
      extensionSocketCount: rigProfiles.sockets?.extensions?.length || 0,
      facePresetCount: facePresetsSorted.length,
      hairstyleCount: hairstylesSorted.length,
      eyebrowCount: eyebrowsSorted.length,
      beardCount: beardsSorted.length,
      earHornAttachmentCount: earHornSorted.length,
      earAttachmentCount: earHornSorted.filter((x) => x.kind === 'ear').length,
      hornAttachmentCount: earHornSorted.filter((x) => x.kind === 'horn').length,
      tattooScarCount: tattooScarsSorted.length,
      outfitDefinitionCount: culturalWardrobes.outfitDefinitions?.length || 0,
      accessoryPoolCount: Object.keys(culturalWardrobes.accessoryPools || {}).length,
      culturalPoolCount: culturalWardrobes.culturalPools?.length || 0,
      skinPaletteCount: paletteSets.skinPalettes?.length || 0,
      hairPaletteCount: paletteSets.hairPalettes?.length || 0,
      eyeIrisPaletteCount: paletteSets.eyeIrisPalettes?.length || 0,
      browPaletteCount: paletteSets.browPalettes?.length || 0,
      markPaletteCount: paletteSets.markPalettes?.length || 0,
      regionalDyePaletteCount: paletteSets.regionalDyePalettes?.length || 0,
      catalogGarmentCount: items.length,
      verifiedGarmentCount: verifiedItems.length,
    },
  };

  return {
    ...core,
    contentDigest: sha256Hex(canonicalJson(core)),
  };
}

/**
 * Validates structural integrity, runtime parity, protected zones, honest verification
 * status, and deterministic SHA-256 `contentDigest` of a character catalog manifest.
 */
export function validateCharacterCatalogManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') {
    return { ok: false, errors: ['Manifest must be a non-null object.'] };
  }
  if (manifest.schema !== CHARACTER_CATALOG_SCHEMA) {
    errors.push(`Invalid schema '${String(manifest.schema)}'; expected '${CHARACTER_CATALOG_SCHEMA}'.`);
  }
  if (manifest.schemaVersion !== CHARACTER_CATALOG_SCHEMA_VERSION) {
    errors.push(`Invalid schemaVersion '${String(manifest.schemaVersion)}'; expected ${CHARACTER_CATALOG_SCHEMA_VERSION}.`);
  }
  if (typeof manifest.contentDigest !== 'string' || !/^[0-9a-f]{64}$/.test(manifest.contentDigest)) {
    errors.push('Missing or malformed 64-char hex contentDigest.');
  } else {
    const { contentDigest, ...core } = manifest;
    const expectedDigest = sha256Hex(canonicalJson(core));
    if (contentDigest !== expectedDigest) {
      errors.push(`contentDigest mismatch: expected ${expectedDigest}, got ${contentDigest}.`);
    }
  }

  // Verify body profiles & 17 races
  const races = manifest.bodyProfiles?.raceProfiles;
  if (!Array.isArray(races) || races.length !== 17) {
    errors.push(`Expected 17 playable raceProfiles, got ${Array.isArray(races) ? races.length : 'none'}.`);
  }
  const builds = manifest.bodyProfiles?.builds;
  if (!Array.isArray(builds) || builds.length < 4) {
    errors.push(`Expected >= 4 body builds, got ${Array.isArray(builds) ? builds.length : 'none'}.`);
  }
  const prot = manifest.bodyProfiles?.bodyMaskProtection?.permanentlyProtected || [];
  for (const r of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
    if (!prot.includes(r)) {
      errors.push(`bodyMaskProtection.permanentlyProtected missing '${r}'.`);
    }
  }

  // Verify appearance component parity against src/avatar/AppearanceComponents.js
  const parity = manifest.appearanceComponents?.runtimeRegistryParity || {};
  for (const [k, v] of Object.entries(parity)) {
    if (v !== true) {
      errors.push(`Appearance component runtime registry parity failed for '${k}'.`);
    }
  }
  if (!Array.isArray(manifest.appearanceComponents?.hairstyles) || manifest.appearanceComponents.hairstyles.length === 0) {
    errors.push('appearanceComponents.hairstyles must be non-empty.');
  }
  if (!Array.isArray(manifest.appearanceComponents?.eyebrows) || manifest.appearanceComponents.eyebrows.length === 0) {
    errors.push('appearanceComponents.eyebrows must be non-empty.');
  }
  if (!Array.isArray(manifest.appearanceComponents?.beards) || manifest.appearanceComponents.beards.length === 0) {
    errors.push('appearanceComponents.beards must be non-empty.');
  }
  if (!Array.isArray(manifest.appearanceComponents?.earHornAttachments) || manifest.appearanceComponents.earHornAttachments.length === 0) {
    errors.push('appearanceComponents.earHornAttachments must be non-empty.');
  }
  if (!Array.isArray(manifest.appearanceComponents?.tattooScars) || manifest.appearanceComponents.tattooScars.length === 0) {
    errors.push('appearanceComponents.tattooScars must be non-empty.');
  }

  // Verify cultural wardrobes & palettes
  if (!Array.isArray(manifest.culturalWardrobes?.outfitDefinitions) || manifest.culturalWardrobes.outfitDefinitions.length === 0) {
    errors.push('culturalWardrobes.outfitDefinitions must be non-empty.');
  }
  if (!Array.isArray(manifest.culturalWardrobes?.culturalPools) || manifest.culturalWardrobes.culturalPools.length === 0) {
    errors.push('culturalWardrobes.culturalPools must be non-empty.');
  }
  if (!Array.isArray(manifest.paletteSets?.skinPalettes) || manifest.paletteSets.skinPalettes.length === 0) {
    errors.push('paletteSets.skinPalettes must be non-empty.');
  }
  if (!Array.isArray(manifest.paletteSets?.regionalDyePalettes) || manifest.paletteSets.regionalDyePalettes.length === 0) {
    errors.push('paletteSets.regionalDyePalettes must be non-empty.');
  }

  // Verify honest wardrobe accounting (verifiedItems must never contain unverified/legacy items)
  const verifiedItems = manifest.wardrobe?.verifiedItems || [];
  for (const vi of verifiedItems) {
    if (vi.verificationStatus !== 'passed' || vi.schemaComplete !== true) {
      errors.push(`verifiedItems contains non-verified or incomplete item '${vi.entryId}'.`);
    }
  }
  if (manifest.wardrobe?.wave8bContract?.contractConsistent !== true) {
    errors.push('Wave-8B expected distribution contract is inconsistent.');
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Exports (or dry-run / checks) the unified character customization & wardrobe catalog.
 * Performs ZERO filesystem writes whenever `options.dryRun === true` or `options.check === true`.
 */
export async function exportCharacterCatalog(options = {}) {
  const dryRun = options.dryRun === true;
  const check = options.check === true;
  const outPath = options.outputPath || DEFAULT_CHARACTER_CATALOG_OUTPUT_PATH;

  const manifest = await buildCharacterCatalogManifest(options);
  const validation = validateCharacterCatalogManifest(manifest);

  let diskMatch = null;
  if (check && outPath && fs.existsSync(outPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      diskMatch = existing?.contentDigest === manifest.contentDigest;
      if (!diskMatch) {
        validation.ok = false;
        validation.errors.push(
          `On-disk catalog at '${outPath}' digest '${existing?.contentDigest}' differs from fresh digest '${manifest.contentDigest}'.`,
        );
      }
    } catch (err) {
      diskMatch = false;
      validation.ok = false;
      validation.errors.push(`Failed reading existing catalog '${outPath}': ${err.message}`);
    }
  }

  let wroteFile = false;
  if (!dryRun && !check) {
    if (!validation.ok) {
      throw new Error(`Refusing to write invalid character catalog: ${validation.errors.join('; ')}`);
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    wroteFile = true;
  }

  return {
    ok: validation.ok,
    mode: check ? 'check' : dryRun ? 'dry-run' : 'write',
    wroteFile,
    outputPath: wroteFile ? outPath : null,
    diskMatch,
    contentDigest: manifest.contentDigest,
    stats: manifest.stats,
    wardrobeSummary: manifest.wardrobe.summary,
    errors: validation.errors,
    manifest,
  };
}

function parseCliArgs(argv) {
  const opts = {
    help: false,
    dryRun: false,
    check: false,
    outputPath: null,
    verifySample: 0,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--check') {
      opts.check = true;
    } else if (arg === '--out' && argv[i + 1]) {
      opts.outputPath = argv[i + 1];
      i += 1;
    } else if (arg === '--verify-sample') {
      const next = argv[i + 1];
      if (next && /^\d+$/.test(next)) {
        opts.verifySample = Number.parseInt(next, 10);
        i += 1;
      } else {
        opts.verifySample = 7;
      }
    }
  }
  return opts;
}

function printHelp() {
  console.log([
    'Usage: node scripts/export/export-character-catalog.mjs [options]',
    '',
    'Options:',
    '  --dry-run              Build & validate catalog in memory with zero disk writes',
    '  --check                Validate catalog determinism & compare against --out if present (zero disk writes)',
    '  --out <path>           Output JSON path (default: exports/characters/character_catalog.v2.json)',
    '  --verify-sample [N]    Build & validate N stratified catalog garments during export',
    '  --help, -h             Show this help message',
  ].join('\n'));
}

async function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const res = await exportCharacterCatalog({
    dryRun: opts.dryRun,
    check: opts.check,
    outputPath: opts.outputPath || undefined,
    verifySample: opts.verifySample,
  });

  console.log(
    JSON.stringify({
      ok: res.ok,
      schema: CHARACTER_CATALOG_SCHEMA,
      mode: res.mode,
      wroteFile: res.wroteFile,
      outputPath: res.outputPath,
      diskMatch: res.diskMatch,
      contentDigest: res.contentDigest,
      stats: res.stats,
      wardrobeSummary: res.wardrobeSummary,
      errors: res.errors,
    }, null, 2),
  );

  if (!res.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
