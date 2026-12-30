#!/usr/bin/env node
import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import raceProfiles from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import slots from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import { adaptRaceAppearance } from '../../../src/avatar/RaceAppearanceAdapter.js';
import { buildV7HumanoidSegments } from '../../../src/avatar/ReusableHumanoidAnatomyCore.js';
import {
  V7_STYLE_ID,
  adaptStockGarmentToV7,
  buildV7TargetCage,
  extractV7GarmentMetadata,
} from '../../../src/avatar/V7WardrobeAdapter.js';
import { HERO_CAGE } from '../../../src/avatar/hero/HeroBody.js';
import { validateHeroDescriptor } from '../../../src/avatar/hero/HeroDescriptor.js';
import { getV7PlayableRacePreset } from '../../../src/content/packs/races_classes/modular_parts/v7_race_presets.js';
import { buildExportBodyCage, DEFAULT_REFERENCE_RACE_ID } from '../lib/body-cage.mjs';
import {
  detectBuilderContract,
  discoverWearableCatalog,
  loadRealAssetCatalog,
  loadStandaloneWearableModule,
  resolveCanonicalSlotInfo,
} from '../lib/wardrobe-catalog.mjs';
import {
  buildReferenceHeroBoneCage,
  duplicateBindCells,
  evaluateFourLayerGarmentFit,
  findBodyProximity,
  FOUR_LAYER_CONSTANTS,
  FROZEN_FIT_STATUSES,
  indexAnatomyGrid,
  measureNeutralOverlap,
  measureSpeciesBodyCage,
  NEUTRAL_PENETRATION_TOLERANCE_M,
  projectDeclaredSocketFit,
  validBindCell,
} from './bind-fit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DEFAULT_INDEX = resolve(REPO_ROOT, 'godot/data/wardrobe_index_v1.json');
const DEFAULT_RECEIPT = resolve(REPO_ROOT, 'artifacts/round6/wardrobe/receipt.json');
const C_GRIP_GLOVES_DIR = resolve(REPO_ROOT, 'src/content/packs/wardrobe/c_grip_gloves');
const EXPECTED = { races: 17, garments: 271, hair: 16 };
const SALTCRUST = 'c11_mhg_saltcrust_seahunter_waistguard';
const LEGACY_STATUS = ['native_fit', 'adapted_fit', 'incompatible_anatomy', 'unverified', 'schema_failed'];
const V7_STATUS = ['v7_native_fit', 'v7_adapted_fit', 'retired_legacy_hair', 'v7_empty_output', 'schema_failed', 'unverified'];
const PROTECTED_REGIONS_SET = new Set(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const VALID_V7_NATIVE_BONES = new Set([
  'root', 'pelvis', 'spine', 'chest', 'neck', 'head',
  'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R', 'hand.L', 'hand.R',
  'thigh.L', 'thigh.R', 'shin.L', 'shin.R', 'foot.L', 'foot.R',
  'skirt_F', 'skirt_B', 'capeCurtain',
  'handL', 'handR', 'armLL', 'armRL',
]);
const digest = value => createHash('sha256').update(value).digest('hex');
const formatJson = value => JSON.stringify(value, null, 2) + '\n';

function allowedBones(slot) {
  if (slot === 'footwear') return slots.hostSlotMappings.footwear_shoes.defaultBones;
  if (slot.startsWith('bracer.')) return ['forearm.' + slot.at(-1)];
  if (slot.startsWith('glove.')) return ['forearm.' + slot.at(-1), 'hand.' + slot.at(-1)];
  if (slot.startsWith('foot.')) return ['shin.' + slot.at(-1), slot];
  if (slot.startsWith('belt') || slot === 'apron') return ['pelvis', 'spine'];
  return Object.values(slots.hostSlotMappings)
    .filter(host => host.allowedMountSlots.includes(slot))
    .flatMap(host => host.defaultBones);
}

function cloneV7Cage(cageTemplate) {
  return {
    ...cageTemplate,
    outerEnv: { ...cageTemplate.outerEnv },
  };
}

export async function discoverStandaloneGlovesSources(existingIds = new Set()) {
  if (!existsSync(C_GRIP_GLOVES_DIR)) return [];
  const discovered = [];
  const seen = new Set(existingIds);
  const indexFile = resolve(C_GRIP_GLOVES_DIR, 'index.js');

  const wrapEntry = (entry, sourcePath, mod = null) => {
    const entryId = entry?.id || entry?.entryId;
    if (!entryId || seen.has(entryId)) return;
    seen.add(entryId);
    const slotInfo = resolveCanonicalSlotInfo({ ...entry, id: entryId });
    discovered.push({
      entryId,
      id: entryId,
      packId: entry?.packId || mod?.PACK_ID || 'pack_v7_c_grip_gloves',
      domain: entry?.domain || 'wardrobe',
      category: entry?.category || 'garment',
      name: entry?.name || entryId,
      nameEn: entry?.nameEn || entry?.name || entryId,
      sourcePath,
      ...slotInfo,
      hostSlot: entry?.hostSlot || 'gloves',
      layer: entry?.layer ?? entry?.garmentMeta?.layer ?? 2,
      entry,
      ...(mod ? { mod } : {}),
    });
  };

  if (existsSync(indexFile)) {
    const mod = await import(pathToFileURL(indexFile).href);
    const packObj = mod.ASSET_PACK || mod.PACK || mod.default || mod;
    const rawEntries =
      (Array.isArray(packObj?.entries) && packObj.entries) ||
      (Array.isArray(mod.entries) && mod.entries) ||
      (Array.isArray(mod.GLOVE_ENTRIES) && mod.GLOVE_ENTRIES) ||
      (Array.isArray(mod.ENTRIES) && mod.ENTRIES) ||
      [];
    const relPath = relative(REPO_ROOT, indexFile).split('\\').join('/');
    for (const entry of rawEntries) {
      wrapEntry(entry, entry?.sourcePath || relPath, null);
    }
  } else {
    const files = (await readdir(C_GRIP_GLOVES_DIR))
      .filter(f => f.endsWith('.js') && !f.startsWith('_'))
      .sort();
    for (const file of files) {
      const abs = resolve(C_GRIP_GLOVES_DIR, file);
      try {
        const loaded = await loadStandaloneWearableModule(abs, { packId: 'pack_v7_c_grip_gloves' });
        if (loaded?.entryId && !seen.has(loaded.entryId) &&
            (typeof loaded.entry?.buildVisual === 'function' || typeof loaded.entry?.build === 'function' || typeof loaded.mod?.build === 'function')) {
          seen.add(loaded.entryId);
          discovered.push({ ...loaded, hostSlot: loaded.hostSlot || 'gloves' });
        }
      } catch {
        // Ignore non-entry helper modules inside c_grip_gloves/
      }
    }
  }

  discovered.sort((a, b) => a.entryId.localeCompare(b.entryId));
  return discovered;
}

function worldSocketCage(cage) {
  const sockets = Object.values({ ...cage.sockets, ...cage.extensionAnchors }).flatMap(socket => {
    const joint = cage.worldJoints[socket.bone];
    if (!joint) return [];
    return [{ id: socket.id, bone: socket.bone, position: socket.pos.map((n, i) => n + joint[i]) }];
  });
  return { ...HERO_CAGE, heightM: cage.landmarks.headCrownY, sockets };
}

function volumeForBone(cage, bone) {
  const expected = bone.replace(/^shoulder\./, 'upperArm.');
  const regions = Object.values(cage.bodyMask).filter(region => region.bone === expected);
  const min = [0, 1, 2].map(i => Math.floor(Math.min(...regions.map(r => r.bounds.min[i])) / 0.01));
  const max = [0, 1, 2].map(i => Math.ceil(Math.max(...regions.map(r => r.bounds.max[i])) / 0.01) - 1);
  return { min, max };
}

async function buildRace(profile, { mode = 'legacy' } = {}) {
  const { raceId, standaloneModulePath, modularity } = profile;
  const record = {
    id: raceId,
    rigProfileId: profile.rigProfileId,
    standaloneModulePath,
    anatomicalTraits: profile.anatomicalTraits,
    requiredAccommodations: profile.requiredAccommodations,
    profileModularity: modularity.modularityTier,
  };
  if (modularity.modularityTier === 'needs_sculpt_split') {
    const strict = adaptRaceAppearance(raceId, {}, null, { strictSpeciesFidelity: true });
    record.sculptSplit = {
      status: 'parity_unverified',
      strictAdapterCode: strict.ok ? null : strict.code,
      adapterRequiredSpeciesParts: strict.requiresSpeciesSculptModules ?? [],
      profileMissingParts: modularity.missingSplitParts,
    };
  }
  let handle;
  try {
    const mod = await import(pathToFileURL(resolve(REPO_ROOT, standaloneModulePath)).href);
    if (mod.ASSET_ENTRY?.id !== raceId || typeof mod.ASSET_ENTRY.buildVisual !== 'function') {
      throw new Error('Standalone module does not build the declared race ID');
    }
    let grid;
    const isSteppe = raceId === DEFAULT_REFERENCE_RACE_ID;
    const stance = { raceId, buildId: profile.defaultBuildId, heightScale: 1 };
    const useLegacy10mm = mode !== 'v7';
    handle = mod.ASSET_ENTRY.buildVisual({
      ...(useLegacy10mm
        ? (isSteppe ? { legacy10mm: true } : { styleVariant: 'modular_v2_base_body' })
        : {}),
      outfitId: 'base_body',
      lod: 0,
      appearanceRecipe: { ...stance, hairstyleId: isSteppe ? null : '' },
      inspectGrid(captured, part) {
        if (part === 'root') {
          if (grid) throw new Error('Standalone exposed several root grids');
          grid = captured;
        }
      },
    });
    if (handle?.assetId !== raceId || !grid) throw new Error('Standalone did not produce its own anatomy grid');
    if (
      useLegacy10mm &&
      (!Number.isFinite(grid.voxelSizeMeters) ||
        Math.abs(grid.voxelSizeMeters - FOUR_LAYER_CONSTANTS.VOXEL_SIZE_M) > 1e-9)
    ) {
      throw new Error(
        `Standalone ${raceId} expected 10 mm modular_v2 anatomy grid, got ${grid.voxelSizeMeters}`,
      );
    }
    const recipe = handle.contracts?.bodyProfile ?? handle.appearanceRecipe?.bodyProfile;
    const bones = handle.contracts?.bones ?? handle.bones;
    const isV7Standalone =
      handle.styleId === V7_STYLE_ID ||
      handle.styleVariant === V7_STYLE_ID ||
      handle.styleVariant === 'underlayer' ||
      Boolean(handle.v7Dimensions);

    if (recipe?.raceId !== raceId || Math.abs((recipe.heightScale ?? 1) - 1) > 1e-6 || !bones) {
      throw new Error('Standalone build did not preserve the requested race, default stature, or anatomy mode');
    }
    if (!isV7Standalone) {
      if (recipe.buildId !== stance.buildId ||
          (isSteppe ? handle.appearanceRecipe?.hairstyleId !== null :
            handle.styleVariant !== 'modular_v2_base_body' || handle.contracts.equippedPieces.length !== 0 ||
            handle.contracts.components.hair !== null)) {
        throw new Error('Standalone build did not preserve the requested race, default stature, or anatomy mode');
      }
    } else if ((handle.contracts?.equippedPieces?.length ?? 0) !== 0) {
      throw new Error('V7 standalone base_body build must not carry equipped starter pieces');
    }

    const anatomy = indexAnatomyGrid(grid, [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)]);
    const cage = buildExportBodyCage(recipe);
    if (cage.rigProfileId !== profile.rigProfileId ||
        (!isV7Standalone && JSON.stringify(cage.skeletonBind) !== JSON.stringify(bones)) ||
        (isV7Standalone && Object.keys(bones).length < 25)) {
      throw new Error('Standalone rig differs from its registered body profile');
    }
    const statureM = isV7Standalone
      ? (handle.v7Dimensions?.landmarksM?.statureBareM ?? cage.landmarks.headCrownY)
      : cage.landmarks.headCrownY;
    record.standalone = {
      status: 'built',
      pose: 'neutral',
      mode: handle.styleVariant ?? 'base_body',
      ...(isV7Standalone ? { styleId: V7_STYLE_ID } : {}),
      buildId: stance.buildId,
      heightScale: 1,
      anatomicalCrownM: statureM,
      voxelCount: anatomy.voxelCount,
      lod0Vertices: handle.stats?.vertexCount ?? null,
      occupancySha256: anatomy.occupancySha256,
      bindBoundsCells: { min: anatomy.min, max: anatomy.max },
      bones: Object.keys(bones).length,
      extensionAnchors: Object.keys(handle.extensionAnchors ?? {}).length,
      floatingAccentIds: (handle.floatingAccentParts ?? []).map(part => part.id),
    };
    const boneVolumes = new Map(Object.keys(bones).map(bone => [bone, volumeForBone(cage, bone)]));
    const speciesCage = measureSpeciesBodyCage(record, cage, anatomy);
    record.bodyCageLandmarks = speciesCage.landmarks;
    record.protectedOrgans = speciesCage.protectedOrgans.map(o => ({
      id: o.id,
      kind: o.kind,
      bone: o.bone,
      requiredAccommodation: o.requiredAccommodation,
      affectedSlots: o.affectedSlots,
    }));

    let v7CageTemplate = null;
    let v7Species = null;
    if (mode === 'v7') {
      const preset = getV7PlayableRacePreset(raceId);
      const builtV7 = buildV7HumanoidSegments({
        ...preset,
        raceId,
        outfitMode: 'underlayer',
      });
      v7CageTemplate = buildV7TargetCage(builtV7);
      v7Species = preset?.species ?? null;
      record.v7 = {
        styleId: V7_STYLE_ID,
        bodyPitchM: builtV7.dims.bodyPitchM,
        handPitchM: builtV7.dims.handPitchM,
        headPitchM: builtV7.dims.headPitchM,
        statureBareM: builtV7.dims.landmarksM.statureBareM,
        bones27: Object.keys(builtV7.skeleton.bones27 ?? {}).length,
      };
    }

    return { record, anatomy, bones, boneVolumes, socketCage: worldSocketCage(cage), speciesCage, v7CageTemplate, v7Species };
  } catch (error) {
    record.standalone = { status: 'build_failed', error: error.message };
    return { record };
  } finally {
    handle?.dispose?.();
  }
}

export function inspectWearableDescriptor(wearable, entryId) {
  const issues = [];
  const declareIssue = (code, message) => issues.push({ code, message });
  if (wearable.id !== entryId) declareIssue('ENTRY_ID_MISMATCH', `Builder returned ${wearable.id}`);

  const isNativeV7 = wearable?.cageId === V7_STYLE_ID;
  const parts = Array.isArray(wearable.wearableParts) ? wearable.wearableParts : [];
  const bones = [...new Set(parts.map(part => part?.bone).filter(Boolean))];

  if (isNativeV7) {
    if (wearable.rigSchema !== 'voxel_v3_wearable') {
      declareIssue('V7_DESCRIPTOR', 'expected voxel_v3_wearable rigSchema');
    }
    if (!Number.isFinite(wearable.voxelSizeMeters) || wearable.voxelSizeMeters <= 0 || !Object.hasOwn(wearable, 'hostSlot')) {
      declareIssue('MISSING_DELIVERY_FIELDS', 'Native V7 delivery requires explicit positive voxelSizeMeters and hostSlot');
    }
    const occludes = Array.isArray(wearable.occludesBodyRegions) ? wearable.occludesBodyRegions : [];
    for (const reg of occludes) {
      if (PROTECTED_REGIONS_SET.has(reg)) {
        declareIssue('PROTECTED_REGION_OCCLUSION', `Native V7 wearable must never occlude protected region ${reg}`);
      }
    }
    if (parts.length === 0) {
      declareIssue('V7_DESCRIPTOR', 'wearableParts must be a non-empty array');
    }
    for (const part of parts) {
      if (!part?.bone || !VALID_V7_NATIVE_BONES.has(part.bone)) {
        declareIssue('MOUNT_BONE_BINDING', `invalid native V7 bone binding ${part?.bone}`);
      }
      if (!Array.isArray(part?.voxels) || part.voxels.length === 0) {
        declareIssue('V7_DESCRIPTOR', `empty voxels in part ${part?.bone}`);
      }
    }
    const sourceCells = parts.flatMap(part => Array.isArray(part?.voxels) ? part.voxels : []);
    const cells = sourceCells.length && sourceCells.every(validBindCell) ? sourceCells : null;
    if (!cells && sourceCells.length > 0) {
      declareIssue('V7_DESCRIPTOR', 'invalid integer voxel coordinates in native V7 descriptor');
    }
    return { issues, bones, cells };
  }

  let descriptorToValidate = wearable;
  if (Object.hasOwn(wearable, 'v7Meta')) {
    if (!wearable.v7Meta || typeof wearable.v7Meta !== 'object' || Array.isArray(wearable.v7Meta)) {
      declareIssue('HERO_DESCRIPTOR', 'wearable.v7Meta must be a plain object');
    }
    const { v7Meta: _v7Meta, ...rest } = wearable;
    descriptorToValidate = rest;
  }
  const { errors } = validateHeroDescriptor(descriptorToValidate);
  for (const error of errors) declareIssue('HERO_DESCRIPTOR', error);
  if (!Object.hasOwn(wearable, 'voxelSizeMeters') || !Object.hasOwn(wearable, 'hostSlot')) {
    declareIssue('MISSING_DELIVERY_FIELDS', 'Delivery requires an explicit voxelSizeMeters and hostSlot');
  }
  if (typeof wearable.mountSlot === 'string' &&
      (wearable.mountSlot === 'footwear' || Object.hasOwn(slots.mountSlots, wearable.mountSlot))) {
    const permitted = allowedBones(wearable.mountSlot);
    for (const bone of bones.filter(bone => !permitted.includes(bone)).sort()) {
      declareIssue('MOUNT_BONE_BINDING', `invalid ${wearable.mountSlot} binding ${bone}`);
    }
  }
  const sourceCells = parts.flatMap(part => Array.isArray(part?.voxels) ? part.voxels : []);
  const cells = wearable.voxelSizeMeters === HERO_CAGE.voxelSizeMeters &&
    wearable.cageId === HERO_CAGE.id && sourceCells.length && sourceCells.every(validBindCell) ? sourceCells : null;
  if (cells) {
    const overlaps = duplicateBindCells(cells);
    if (overlaps) declareIssue('SELF_OVERLAP', `${overlaps} authored bind cells intersect the same wearable`);
  }
  return { issues, bones, cells };
}

function buildWardrobeItem(source) {
  const { entryId, packId, sourcePath, entry } = source;
  const record = { id: entryId, packId, sourcePath, hostSlot: source.hostSlot };
  let result;
  try {
    const builder = detectBuilderContract(source);
    result = builder.invoke(entryId, { entryId, mode: 'wearable', lod: 0, lodLevel: 0 });
    if (result?.rigSchema !== 'voxel_v3_wearable') {
      record.build = { status: 'wearable_mode_unsupported', method: builder.contract };
      return { record };
    }
    const { issues, bones, cells } = inspectWearableDescriptor(result, entryId);
    record.hostSlot = result.hostSlot ?? source.hostSlot;
    record.mountSlot = result.mountSlot ?? null;
    record.layer = result.layer ?? null;
    record.build = {
      status: 'built',
      method: builder.contract,
      mode: 'wearable',
      cageId: result.cageId ?? null,
      voxelCount: cells?.length ?? null,
      declaredSocketFit: Boolean(result.fit),
      descriptorSha256: digest(JSON.stringify(result)),
    };
    record.schema = { status: issues.length ? 'failed' : 'passed', issues };
    if (entryId === SALTCRUST && issues.some(issue => issue.code === 'MOUNT_BONE_BINDING')) {
      record.schema.pending = { owner: 'cloud', issue: 'belt_tassets_thigh_binding' };
    }
    return { record, descriptor: result, cells, bones, rigProfiles: entry.compatibleRigProfiles ?? entry.garmentMeta?.compatibleRigProfiles };
  } catch (error) {
    record.build = { status: 'build_failed', error: error.message };
    return { record };
  } finally {
    result?.dispose?.();
  }
}

function bindProximity(cells, race, maxGapM) {
  const byBone = new Map();
  for (const cell of cells) {
    if (!byBone.has(cell.bone)) byBone.set(cell.bone, []);
    byBone.get(cell.bone).push(cell);
  }
  const unattachedBones = [];
  let maxWitnessGapM = null;
  for (const [bone, segment] of byBone) {
    const volume = race.boneVolumes.get(bone);
    const witness = volume && findBodyProximity(segment, { ...volume, solid: race.anatomy.solid }, maxGapM);
    if (witness) maxWitnessGapM = Math.max(maxWitnessGapM ?? 0, witness.gapM);
    else unattachedBones.push(bone);
  }
  return {
    boneSegments: byBone.size,
    nearBoneSegments: byBone.size - unattachedBones.length,
    maxWitnessGapM,
    ...(unattachedBones.length ? { unattachedBones } : {}),
  };
}

/** Legacy Round 6 single-pass compatibility check (preserved for backward compatibility). */
export function checkCompatibility(item, race) {
  const { record, descriptor, bones } = item;
  const row = { raceId: race.record.id, evidence: 'unverified' };
  const finish = (status, reason) => ({ ...row, status, ...(reason ? { reason } : {}) });
  if (!item.cells || !race.anatomy) {
    if (record.schema?.status === 'failed') return finish('schema_failed', 'wearable_schema');
    return finish('unverified', !item.cells ? 'missing_bind_cells' : 'standalone_build_failed');
  }

  let cells = item.cells;
  let adapted = false;
  if (descriptor.fit && record.schema.status === 'passed') {
    try {
      const projection = projectDeclaredSocketFit(descriptor, race.socketCage);
      cells = projection.cells;
      row.socketFit = projection.transform;
      adapted = projection.transform.scale !== 1 || projection.transform.offset.some(n => Math.abs(n) > 1e-9);
    } catch (error) {
      row.fitError = error.message;
      row.evidence = 'authored_neutral_voxels';
      row.neutral = measureNeutralOverlap(cells, race.anatomy);
      return finish('unverified', 'declared_socket_fit_rejected');
    }
  }
  row.evidence = adapted ? 'socket_resampled_neutral_voxels' : 'authored_neutral_voxels';
  row.neutral = measureNeutralOverlap(cells, race.anatomy);
  if (record.schema.status === 'failed') return finish('schema_failed', 'wearable_schema');

  const excluded = (descriptor.exclusions ?? []).filter(trait =>
    race.record.anatomicalTraits.includes(trait) && !descriptor.accommodations?.includes(trait));
  if (excluded.length) {
    row.excludedTraits = excluded;
    return finish('incompatible_anatomy', 'excluded_anatomical_traits');
  }
  if (item.rigProfiles?.length && !item.rigProfiles.includes('*') && !item.rigProfiles.includes(race.record.rigProfileId)) {
    return finish('incompatible_anatomy', 'rig_profile_not_allowed');
  }
  if (bones.some(bone => !Object.hasOwn(race.bones, bone))) return finish('incompatible_anatomy', 'required_bone_missing');
  if (row.neutral.overlapCells) return finish('incompatible_anatomy', 'neutral_body_intersection');
  if (row.neutral.belowSoleCells) return finish('incompatible_anatomy', 'wearable_below_sole');
  if (descriptor.occludesBodyRegions.length) return finish('unverified', 'region_occlusion_proof_required');

  row.proximity = bindProximity(cells, race, slots.shellLayers[descriptor.layer].maxClearanceM);
  if (row.proximity.unattachedBones) return finish('unverified', 'missing_bone_proximity');
  if (race.record.sculptSplit) return finish('unverified', 'species_split_parity_unverified');
  return finish(adapted ? 'adapted_fit' : 'native_fit');
}

/** M3-01 4-Layer Bone-Local Compatibility Check emitting the frozen 6-state verdict. */
export function checkFourLayerCompatibility(item, race, options = {}) {
  const { record, descriptor, bones } = item;
  const baseRow = { raceId: race.record.id };
  if (!item.cells || !race.anatomy || !race.speciesCage) {
    return {
      ...baseRow,
      status: 'unverified',
      reason: record.schema?.status === 'failed'
        ? 'wearable_schema'
        : (!item.cells ? 'missing_bind_cells' : 'standalone_build_failed'),
      evidence: 'unverified',
    };
  }
  if (record.schema?.status === 'failed') {
    return {
      ...baseRow,
      status: 'unverified',
      reason: 'wearable_schema',
      evidence: 'authored_neutral_voxels',
      neutral: measureNeutralOverlap(item.cells, race.anatomy),
    };
  }
  if (bones.some(bone => !Object.hasOwn(race.bones, bone))) {
    return {
      ...baseRow,
      status: 'requires_sculpt',
      reason: 'required_bone_missing',
      evidence: 'authored_neutral_voxels',
      neutral: measureNeutralOverlap(item.cells, race.anatomy),
    };
  }

  const verdict = evaluateFourLayerGarmentFit(descriptor, race.speciesCage, race.anatomy, {
    referenceCage: options.referenceCage ?? buildReferenceHeroBoneCage(),
    allowedRigProfiles: item.rigProfiles,
    checkProximity: (cells, maxGapM) => bindProximity(cells, race, maxGapM),
  });

  return {
    ...baseRow,
    status: verdict.status,
    ...(verdict.reason ? { reason: verdict.reason } : {}),
    evidence: verdict.evidence ?? 'bone_local_cage_resampled',
    neutral: verdict.rawNeutral,
    postFitNeutral: verdict.postFitNeutral,
    boneTransforms: verdict.boneTransforms,
    occlusionProof: {
      provedHiddenRegions: verdict.occlusionProof.provedHiddenRegions,
      rejectedOcclusionRegions: verdict.occlusionProof.rejectedOcclusionRegions,
      totalExposedSeamHoles: verdict.occlusionProof.totalExposedSeamHoles,
      zeroSeamHolesProved: verdict.occlusionProof.zeroSeamHolesProved,
      verifiedPoseCount: verdict.occlusionProof.verifiedPoses.length,
    },
    ...(verdict.layeredVerification ? { layeredVerification: verdict.layeredVerification } : {}),
    ...(verdict.proximity ? { proximity: verdict.proximity } : {}),
    ...(verdict.failure ? { failure: verdict.failure } : {}),
  };
}

/** V7 multi-pitch adaptation check against a race's canonical `teardown_v7_option3` target cage. */
export function checkV7Compatibility(item, race) {
  const { record, descriptor } = item;
  const raceId = race.record.id;
  if (!descriptor || !race.v7CageTemplate) {
    return {
      raceId,
      status: record.schema?.status === 'failed' ? 'schema_failed' : 'unverified',
      reason: !descriptor ? 'missing_descriptor' : 'missing_v7_target_cage',
      evidence: 'unverified',
    };
  }
  const v7Meta = record.v7 ?? extractV7GarmentMetadata(record.id, descriptor);
  if (v7Meta.retiredLegacyHair) {
    return {
      raceId,
      status: 'retired_legacy_hair',
      evidence: 'option3_24_hair_alias',
      targetPitchM: v7Meta.targetPitchM,
      legacyHairAliasTarget: v7Meta.legacyHairAliasTarget,
      totalVoxels: 0,
      bones: [],
    };
  }
  if (record.schema?.status === 'failed') {
    return {
      raceId,
      status: 'schema_failed',
      reason: 'wearable_schema',
      evidence: 'unverified',
    };
  }
  const freshCage = cloneV7Cage(race.v7CageTemplate);
  const adapted = adaptStockGarmentToV7(record.id, descriptor, freshCage, {
    species: race.v7Species,
  });
  if (adapted.totalVoxels <= 0) {
    return {
      raceId,
      status: 'v7_empty_output',
      reason: 'zero_adapted_voxels',
      evidence: 'v7_bone_cage_resampled',
      adaptedTier: adapted.adaptedTier,
      targetPitchM: adapted.targetPitchM,
      totalVoxels: 0,
      bones: [],
    };
  }
  return {
    raceId,
    status: adapted.glovesNative ? 'v7_native_fit' : 'v7_adapted_fit',
    evidence: adapted.glovesNative ? 'v7_native_passthrough' : 'v7_bone_cage_resampled',
    adaptedTier: adapted.adaptedTier,
    targetPitchM: adapted.targetPitchM,
    totalVoxels: adapted.totalVoxels,
    bones: adapted.boneGrids.map(bg => bg.boneKey).sort(),
    ...(adapted.headwearTier ? { headwearTier: adapted.headwearTier, hairRenderVariant: adapted.hairRenderVariant } : {}),
    ...(adapted.skirtSplit ? { skirtSplit: true } : {}),
    ...(adapted.hidesDefaultBoots ? { footwearL1: true } : {}),
    ...(adapted.rigidBackpiece ? { rigidBackpiece: true } : {}),
    ...(adapted.glovesNative ? { glovesNative: true } : {}),
  };
}

export async function compileWardrobeIndex({ onProgress = () => {}, mode = 'legacy', includeGloves = false } = {}) {
  const isFourLayer = mode === 'four_layer';
  const isV7 = mode === 'v7';
  const catalog = await loadRealAssetCatalog();
  const liveIds = new Set(catalog.descriptors.flatMap(pack => pack.entries.map(entry => entry.id)));
  const catalogSources = await discoverWearableCatalog({ catalog });
  const existingIds = new Set(catalogSources.map(s => s.entryId));
  const extraGloves = includeGloves ? await discoverStandaloneGlovesSources(existingIds) : [];
  const sources = [...catalogSources, ...extraGloves].sort((a, b) => a.entryId.localeCompare(b.entryId));
  if (new Set(sources.map(source => source.entryId)).size !== sources.length) throw new Error('Duplicate wearable IDs');
  const raceIds = raceProfiles.raceOrder;
  if (raceIds.length !== EXPECTED.races || new Set(raceIds).size !== raceIds.length ||
      raceIds.some(id => !liveIds.has(id) || raceProfiles.races[id]?.raceId !== id)) {
    throw new Error('Playable race census does not match the live catalog');
  }
  const races = [];
  for (const id of raceIds) races.push(await buildRace(raceProfiles.races[id], { mode }));
  onProgress(`Built ${races.filter(race => race.anatomy).length}/${raceIds.length} standalone anatomy grids`);

  const refCage = buildReferenceHeroBoneCage();
  const statusKeys = isV7 ? V7_STATUS : (isFourLayer ? FROZEN_FIT_STATUSES : LEGACY_STATUS);
  const wearables = [];
  const byStatus = Object.fromEntries(statusKeys.map(status => [status, 0]));
  const byReason = {};
  const bySlot = {};
  let measuredPairs = 0;
  let rawOverlappingPairs = 0;
  let postFitOverlappingPairs = 0;

  for (const source of sources) {
    const item = buildWardrobeItem(source);
    item.record.kind = item.record.hostSlot === 'hair'
      ? 'hair'
      : (item.record.hostSlot === 'gloves' ? 'gloves' : 'garment');
    if (isV7 && item.descriptor) {
      item.record.v7 = extractV7GarmentMetadata(item.record.id, item.descriptor);
    }
    const slotKey = `${item.record.hostSlot}|${item.record.mountSlot ?? 'none'}`;
    bySlot[slotKey] ??= Object.fromEntries(statusKeys.map(s => [s, 0]));

    item.record.compatibility = races.map(race => {
      const result = isV7
        ? checkV7Compatibility(item, race)
        : (isFourLayer
          ? checkFourLayerCompatibility(item, race, { referenceCage: refCage })
          : checkCompatibility(item, race));
      byStatus[result.status] = (byStatus[result.status] ?? 0) + 1;
      bySlot[slotKey][result.status] = (bySlot[slotKey][result.status] ?? 0) + 1;
      if (isV7) {
        if (result.status !== 'unverified') measuredPairs++;
      } else {
        if (result.neutral) measuredPairs++;
        if (result.neutral?.overlapCells) rawOverlappingPairs++;
        if (isFourLayer && result.postFitNeutral?.overlapCells) postFitOverlappingPairs++;
      }
      if (result.reason) byReason[result.reason] = (byReason[result.reason] ?? 0) + 1;
      return result;
    });
    wearables.push(item.record);
    if (wearables.length % 50 === 0) onProgress(`Checked ${wearables.length}/${sources.length} wearable builds`);
  }

  const hair = wearables.filter(item => item.kind === 'hair').length;
  const gloves = wearables.filter(item => item.kind === 'gloves').length;
  const stockGarments = wearables.length - hair - gloves;
  const garments = wearables.length - hair;
  if (hair !== EXPECTED.hair || stockGarments !== EXPECTED.garments) {
    throw new Error(`Expected ${EXPECTED.garments} stock garments and ${EXPECTED.hair} hair, found ${stockGarments} and ${hair} (gloves=${gloves})`);
  }
  const admittedStatuses = isV7
    ? ['v7_native_fit', 'v7_adapted_fit']
    : ['native_fit', 'adapted_fit', 'verified_layered_fit'];
  const admittedPairs = admittedStatuses.reduce((sum, key) => sum + (byStatus[key] ?? 0), 0);
  const wearablesWithAdmittedPath = wearables.filter(item =>
    item.compatibility.some(row => admittedStatuses.includes(row.status))).length;

  const summary = {
    mode,
    races: races.length,
    standaloneBuilds: races.filter(race => race.anatomy).length,
    wearables: wearables.length,
    garments,
    ...(gloves > 0 ? { stockGarments, gloves } : {}),
    hair,
    wearableBuilds: wearables.filter(item => item.build.status === 'built').length,
    authoredCells: wearables.reduce((sum, item) => sum + (item.build.voxelCount ?? 0), 0),
    wearablesWithDeclaredSocketFit: wearables.filter(item => item.build.declaredSocketFit).length,
    schemaFailedWearables: wearables.filter(item => item.schema?.status === 'failed').length,
    matrixPairs: races.length * wearables.length,
    measuredPairs,
    overlappingPairs: rawOverlappingPairs,
    ...(isFourLayer ? {
      rawOverlappingPairs,
      postFitOverlappingPairs,
      admittedPairs,
      wearablesWithAdmittedPath,
      bySlot,
    } : {}),
    ...(isV7 ? {
      v7CageId: V7_STYLE_ID,
      admittedPairs,
      wearablesWithAdmittedPath,
      retiredLegacyHairCount: wearables.filter(item => item.v7?.retiredLegacyHair).length,
      splitSkirtCount: wearables.filter(item => item.v7?.splitSkirt).length,
      rigidBackpieceCount: wearables.filter(item => item.v7?.rigidBackpiece).length,
      footwearL1Count: wearables.filter(item => item.v7?.footwearL1).length,
      glovesNativeCount: wearables.filter(item => item.v7?.glovesNative).length,
      bySlot,
    } : {}),
    byStatus,
    byReason,
  };
  return {
    schemaVersion: isV7 ? 3 : (isFourLayer ? 2 : 1),
    scope: {
      source: 'live garment catalog buildVisual wearable mode and playable standalone base_body builds',
      raceProfileSource: 'data/characters/race_appearance_profiles.json',
      raceAdapterSource: 'src/avatar/RaceAppearanceAdapter.js',
      ...(isV7 ? { v7AdapterSource: 'src/avatar/V7WardrobeAdapter.js', v7CageId: V7_STYLE_ID } : {}),
      pose: isV7
        ? 'v7_option3_multi_pitch_bone_cage_27bone'
        : (isFourLayer ? 'neutral_plus_10_dynamic_pose_guards' : 'neutral'),
      heightScale: 1,
      voxelSizeM: isV7 ? 0.015625 : HERO_CAGE.voxelSizeMeters,
      ...(isV7 ? { headwearVoxelSizeM: 0.0125, bodyVoxelSizeM: 0.03125 } : {}),
      maxAllowedPenetrationM: NEUTRAL_PENETRATION_TOLERANCE_M,
      authoredTransformPolicy: isV7
        ? 'v7 multi-pitch bone-cage adaptation (1.5625 cm garments/capes/gloves, 1.25 cm headwear, 4-tier non-destructive hair coexistence, L1 footwear, split-skirt, torso-bound rigid backpacks)'
        : (isFourLayer
          ? '4-layer per-bone local cage fitting (no uniform scaling) with protected organ rejection and strict occlusion proof'
          : 'apply only declared fit socket transforms'),
      nativeFitMeaning: 'zero direct neutral penetration and occupied-body proximity within each bound bone region',
      diagnosticScope: 'raw neutral overlap remains preserved verbatim alongside post-fit clearance',
    },
    summary,
    races: races.map(race => race.record),
    wearables,
  };
}

function buildReceipt(index, indexContent, baselineSummary = null) {
  return {
    schemaVersion: index.schemaVersion,
    indexSha256: digest(indexContent),
    ...index.summary,
    ...(baselineSummary ? {
      beforeVsAfter: {
        before: {
          native_fit: baselineSummary.byStatus?.native_fit ?? 0,
          adapted_fit: baselineSummary.byStatus?.adapted_fit ?? 0,
          incompatible_anatomy: baselineSummary.byStatus?.incompatible_anatomy ?? 0,
          unverified: baselineSummary.byStatus?.unverified ?? 0,
          rawOverlappingPairs: baselineSummary.overlappingPairs ?? 0,
        },
        after: {
          native_fit: index.summary.byStatus?.native_fit ?? 0,
          adapted_fit: index.summary.byStatus?.adapted_fit ?? 0,
          verified_layered_fit: index.summary.byStatus?.verified_layered_fit ?? 0,
          admittedTotal: index.summary.admittedPairs ?? 0,
          requires_sculpt: index.summary.byStatus?.requires_sculpt ?? 0,
          intentional_exclusion: index.summary.byStatus?.intentional_exclusion ?? 0,
          unverified: index.summary.byStatus?.unverified ?? 0,
          rawOverlappingPairs: index.summary.rawOverlappingPairs ?? 0,
          postFitOverlappingPairs: index.summary.postFitOverlappingPairs ?? 0,
          wearablesWithAdmittedPath: index.summary.wearablesWithAdmittedPath ?? 0,
        },
      },
    } : {}),
    speciesSplitCases: index.races.filter(race => race.sculptSplit).map(race => ({
      id: race.id,
      profileStatus: race.profileModularity,
      standaloneStatus: race.standalone.status,
      sourcePath: race.standaloneModulePath,
      parityStatus: race.sculptSplit.status,
      strictAdapterCode: race.sculptSplit.strictAdapterCode,
      adapterRequiredSpeciesParts: race.sculptSplit.adapterRequiredSpeciesParts,
    })),
    cloudPendingSchemaCases: index.wearables.filter(item => item.schema?.pending).map(item => ({
      id: item.id, ...item.schema.pending, issues: item.schema.issues,
    })),
  };
}

async function writeAtomically(path, content) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, content, { flag: 'wx' });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function run() {
  const { values } = parseArgs({ options: {
    out: { type: 'string' },
    receipt: { type: 'string' },
    mode: { type: 'string' },
    'include-gloves': { type: 'boolean' },
    check: { type: 'boolean' },
    help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('node scripts/export/wardrobe/compile-wardrobe-index.mjs [--mode v7|four_layer|legacy] [--include-gloves] [--out path] [--receipt path] [--check]');
    return;
  }
  const mode = values.mode ?? (values.check ? 'legacy' : 'four_layer');
  if (!['legacy', 'four_layer', 'v7'].includes(mode)) {
    throw new Error(`Unknown mode '${mode}' (expected 'v7', 'four_layer', or 'legacy')`);
  }
  const outputPath = values.out ? resolve(values.out) : DEFAULT_INDEX;
  const receiptPath = values.receipt ? resolve(values.receipt) : DEFAULT_RECEIPT;
  if (outputPath === receiptPath) throw new Error('Index and receipt need distinct paths');

  let baselineSummary = null;
  if (mode === 'four_layer') {
    try {
      const baseline = JSON.parse(await readFile(DEFAULT_INDEX, 'utf8'));
      baselineSummary = baseline.summary;
    } catch {
      baselineSummary = null;
    }
  }

  const index = await compileWardrobeIndex({
    mode,
    includeGloves: Boolean(values['include-gloves']),
    onProgress: message => console.error(message),
  });
  const indexContent = formatJson(index);
  const receipt = buildReceipt(index, indexContent, baselineSummary);
  const receiptContent = formatJson(receipt);
  if (values.check) {
    if (await readFile(outputPath, 'utf8') !== indexContent) throw new Error(`Wardrobe index is stale: ${outputPath}`);
    if (await readFile(receiptPath, 'utf8') !== receiptContent) throw new Error(`Wardrobe receipt is stale: ${receiptPath}`);
  } else {
    await writeAtomically(outputPath, indexContent);
    await writeAtomically(receiptPath, receiptContent);
  }
  console.log(receiptContent.trim());
  if (index.summary.standaloneBuilds !== index.summary.races || index.summary.wearableBuilds !== index.summary.wearables ||
      index.summary.measuredPairs !== index.summary.matrixPairs) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
