#!/usr/bin/env node
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import raceProfiles from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import slots from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import { adaptRaceAppearance } from '../../../src/avatar/RaceAppearanceAdapter.js';
import { HERO_CAGE } from '../../../src/avatar/hero/HeroBody.js';
import { validateHeroDescriptor } from '../../../src/avatar/hero/HeroDescriptor.js';
import { allowedBones } from '../../engineering/check-hero-wearable.mjs';
import { buildExportBodyCage, DEFAULT_REFERENCE_RACE_ID } from '../lib/body-cage.mjs';
import { detectBuilderContract, discoverWearableCatalog, loadRealAssetCatalog } from '../lib/wardrobe-catalog.mjs';
import { duplicateBindCells, findBodyProximity, indexAnatomyGrid, measureNeutralOverlap,
  NEUTRAL_PENETRATION_TOLERANCE_M, projectDeclaredSocketFit, validBindCell } from './bind-fit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DEFAULT_INDEX = resolve(REPO_ROOT, 'godot/data/wardrobe_index_v1.json');
const DEFAULT_RECEIPT = resolve(REPO_ROOT, 'artifacts/round6/wardrobe/receipt.json');
const EXPECTED = { races: 17, garments: 271, hair: 16 };
const SALTCRUST = 'c11_mhg_saltcrust_seahunter_waistguard';
const STATUS = ['native_fit', 'adapted_fit', 'incompatible_anatomy', 'unverified', 'schema_failed'];
const digest = value => createHash('sha256').update(value).digest('hex');
const formatJson = value => JSON.stringify(value, null, 2) + '\n';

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

async function buildRace(profile) {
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
    // Steppe uses null for bare scalp. The shared race builder uses an empty optional hairstyle.
    // Species-specific parts are still sculpted by the standalone builder in base_body mode.
    handle = mod.ASSET_ENTRY.buildVisual({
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
    const recipe = handle.contracts?.bodyProfile ?? handle.appearanceRecipe?.bodyProfile;
    const bones = handle.contracts?.bones ?? handle.bones;
    if (recipe?.raceId !== raceId || recipe.heightScale !== 1 || recipe.buildId !== stance.buildId || !bones ||
        (isSteppe ? handle.appearanceRecipe.hairstyleId !== null :
          handle.styleVariant !== 'modular_v2_base_body' || handle.contracts.equippedPieces.length !== 0 ||
          handle.contracts.components.hair !== null)) {
      throw new Error('Standalone build did not preserve the requested race, default stature, or anatomy mode');
    }
    // Both standalone entry paths use the centered brush from computeSteppeCanvasLayout.
    const anatomy = indexAnatomyGrid(grid, [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)]);
    const cage = buildExportBodyCage(recipe);
    if (cage.rigProfileId !== profile.rigProfileId || JSON.stringify(cage.skeletonBind) !== JSON.stringify(bones)) {
      throw new Error('Standalone rig differs from its registered body profile');
    }
    const statureM = cage.landmarks.headCrownY;
    record.standalone = {
      status: 'built',
      pose: 'neutral',
      mode: handle.styleVariant ?? 'base_body',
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
    return { record, anatomy, bones, boneVolumes, socketCage: worldSocketCage(cage) };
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
  const { errors } = validateHeroDescriptor(wearable);
  for (const error of errors) declareIssue('HERO_DESCRIPTOR', error);
  if (!Object.hasOwn(wearable, 'voxelSizeMeters') || !Object.hasOwn(wearable, 'hostSlot')) {
    declareIssue('MISSING_DELIVERY_FIELDS', 'Delivery requires an explicit voxelSizeMeters and hostSlot');
  }
  const parts = Array.isArray(wearable.wearableParts) ? wearable.wearableParts : [];
  const bones = [...new Set(parts.map(part => part?.bone).filter(Boolean))];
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

function bindProximity(cells, race, layer) {
  const byBone = new Map();
  for (const cell of cells) {
    if (!byBone.has(cell.bone)) byBone.set(cell.bone, []);
    byBone.get(cell.bone).push(cell);
  }
  const unattachedBones = [];
  let maxWitnessGapM = null;
  for (const [bone, segment] of byBone) {
    const volume = race.boneVolumes.get(bone);
    const witness = volume && findBodyProximity(segment, { ...volume, solid: race.anatomy.solid },
      slots.shellLayers[layer].maxClearanceM);
    if (witness) maxWitnessGapM = Math.max(maxWitnessGapM ?? 0, witness.gapM);
    else unattachedBones.push(bone);
  }
  return { boneSegments: byBone.size, nearBoneSegments: byBone.size - unattachedBones.length,
    maxWitnessGapM,
    ...(unattachedBones.length ? { unattachedBones } : {}) };
}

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

  row.proximity = bindProximity(cells, race, descriptor.layer);
  if (row.proximity.unattachedBones) return finish('unverified', 'missing_bone_proximity');
  if (race.record.sculptSplit) return finish('unverified', 'species_split_parity_unverified');
  return finish(adapted ? 'adapted_fit' : 'native_fit');
}

export async function compileWardrobeIndex({ onProgress = () => {} } = {}) {
  const catalog = await loadRealAssetCatalog();
  const liveIds = new Set(catalog.descriptors.flatMap(pack => pack.entries.map(entry => entry.id)));
  const sources = await discoverWearableCatalog({ catalog });
  if (new Set(sources.map(source => source.entryId)).size !== sources.length) throw new Error('Duplicate wearable IDs');
  const raceIds = raceProfiles.raceOrder;
  if (raceIds.length !== EXPECTED.races || new Set(raceIds).size !== raceIds.length ||
      raceIds.some(id => !liveIds.has(id) || raceProfiles.races[id]?.raceId !== id)) {
    throw new Error('Playable race census does not match the live catalog');
  }
  const races = [];
  for (const id of raceIds) races.push(await buildRace(raceProfiles.races[id]));
  onProgress(`Built ${races.filter(race => race.anatomy).length}/${raceIds.length} standalone anatomy grids`);

  const wearables = [];
  const byStatus = Object.fromEntries(STATUS.map(status => [status, 0]));
  const byReason = {};
  let measuredPairs = 0;
  let overlappingPairs = 0;
  for (const source of sources) {
    const item = buildWardrobeItem(source);
    item.record.kind = item.record.hostSlot === 'hair' ? 'hair' : 'garment';
    item.record.compatibility = races.map(race => {
      const result = checkCompatibility(item, race);
      byStatus[result.status]++;
      if (result.neutral) measuredPairs++;
      if (result.neutral?.overlapCells) overlappingPairs++;
      if (result.reason) byReason[result.reason] = (byReason[result.reason] ?? 0) + 1;
      return result;
    });
    wearables.push(item.record);
    if (wearables.length % 50 === 0) onProgress(`Checked ${wearables.length}/${sources.length} wearable builds`);
  }

  const hair = wearables.filter(item => item.kind === 'hair').length;
  const garments = wearables.length - hair;
  if (hair !== EXPECTED.hair || garments !== EXPECTED.garments) {
    throw new Error(`Expected ${EXPECTED.garments} garments and ${EXPECTED.hair} hair, found ${garments} and ${hair}`);
  }
  const summary = {
    races: races.length,
    standaloneBuilds: races.filter(race => race.anatomy).length,
    wearables: wearables.length,
    garments,
    hair,
    wearableBuilds: wearables.filter(item => item.build.status === 'built').length,
    authoredCells: wearables.reduce((sum, item) => sum + (item.build.voxelCount ?? 0), 0),
    wearablesWithDeclaredSocketFit: wearables.filter(item => item.build.declaredSocketFit).length,
    schemaFailedWearables: wearables.filter(item => item.schema?.status === 'failed').length,
    matrixPairs: races.length * wearables.length,
    measuredPairs,
    overlappingPairs,
    byStatus,
    byReason,
  };
  return {
    schemaVersion: 1,
    scope: {
      source: 'live garment catalog buildVisual wearable mode and playable standalone base_body builds',
      raceProfileSource: 'data/characters/race_appearance_profiles.json',
      raceAdapterSource: 'src/avatar/RaceAppearanceAdapter.js',
      pose: 'neutral',
      heightScale: 1,
      voxelSizeM: HERO_CAGE.voxelSizeMeters,
      maxAllowedPenetrationM: NEUTRAL_PENETRATION_TOLERANCE_M,
      authoredTransformPolicy: 'apply only declared fit socket transforms',
      nativeFitMeaning: 'zero direct neutral penetration and occupied-body proximity within each bound bone region',
      diagnosticScope: 'neutral overlap remains recorded for schema failures when bind cells are measurable',
      limits: ['single wearable', 'default build and stature', 'neutral geometry only',
        'no animation, wardrobe coexistence, art acceptance, or Godot equip admission'],
    },
    summary,
    races: races.map(race => race.record),
    wearables,
  };
}

function buildReceipt(index, indexContent) {
  return {
    schemaVersion: index.schemaVersion,
    indexSha256: digest(indexContent),
    ...index.summary,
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
    out: { type: 'string' }, receipt: { type: 'string' }, check: { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('node scripts/export/wardrobe/compile-wardrobe-index.mjs [--out path] [--receipt path] [--check]');
    return;
  }
  const outputPath = values.out ? resolve(values.out) : DEFAULT_INDEX;
  const receiptPath = values.receipt ? resolve(values.receipt) : DEFAULT_RECEIPT;
  if (outputPath === receiptPath) throw new Error('Index and receipt need distinct paths');
  const index = await compileWardrobeIndex({ onProgress: message => console.error(message) });
  const indexContent = formatJson(index);
  const receipt = buildReceipt(index, indexContent);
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
