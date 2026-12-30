import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import raceProfiles from '../data/characters/race_appearance_profiles.json' with { type: 'json' };
import { buildExportBodyCage, DEFAULT_REFERENCE_RACE_ID } from '../scripts/export/lib/body-cage.mjs';
import { detectBuilderContract, discoverWearableCatalog, loadRealAssetCatalog } from '../scripts/export/lib/wardrobe-catalog.mjs';
import {
  buildReferenceHeroBoneCage,
  classifyBodySurface,
  DYNAMIC_VERIFICATION_POSES_10,
  EQUIPMENT_LAYER_BANDS,
  evaluateBodyOcclusion,
  evaluateFourLayerGarmentFit,
  fitGarmentBoneLocal,
  FOUR_LAYER_CONSTANTS,
  FROZEN_FIT_STATUSES,
  indexAnatomyGrid,
  measureSpeciesBodyCage,
  SURFACE_MASK_CLASSES,
} from '../scripts/export/wardrobe/bind-fit.mjs';
import {
  checkFourLayerCompatibility,
  inspectWearableDescriptor,
} from '../scripts/export/wardrobe/compile-wardrobe-index.mjs';

const REPO_ROOT = resolve(new URL('..', import.meta.url).pathname);

function volumeForBone(cage, bone) {
  const expected = bone.replace(/^shoulder\./, 'upperArm.');
  const regions = Object.values(cage.bodyMask).filter(region => region.bone === expected);
  const min = [0, 1, 2].map(i => Math.floor(Math.min(...regions.map(r => r.bounds.min[i])) / 0.01));
  const max = [0, 1, 2].map(i => Math.ceil(Math.max(...regions.map(r => r.bounds.max[i])) / 0.01) - 1);
  return { min, max };
}

async function loadLiveRace(raceId) {
  const profile = raceProfiles.races[raceId];
  assert.ok(profile, `Missing race profile ${raceId}`);
  const mod = await import(pathToFileURL(resolve(REPO_ROOT, profile.standaloneModulePath)).href);
  let grid;
  const isSteppe = raceId === DEFAULT_REFERENCE_RACE_ID;
  // M3 4-layer fitter operates strictly on 10mm modular_v2 base bodies
  // (default buildVisual switched to multi-pitch V7 Option-3 underlayer in e4f06a96).
  const handle = mod.ASSET_ENTRY.buildVisual({
    ...(isSteppe ? { legacy10mm: true } : { styleVariant: 'modular_v2_base_body' }),
    outfitId: 'base_body',
    lod: 0,
    appearanceRecipe: {
      raceId,
      buildId: profile.defaultBuildId,
      heightScale: 1,
      hairstyleId: isSteppe ? null : '',
    },
    inspectGrid(captured, part) {
      if (part === 'root') grid = captured;
    },
  });
  try {
    assert.ok(grid, `Missing captured anatomy grid for ${raceId}`);
    assert.equal(
      grid.voxelSizeMeters,
      FOUR_LAYER_CONSTANTS.VOXEL_SIZE_M,
      `Expected 10mm modular_v2 anatomy pitch for ${raceId}, got ${grid.voxelSizeMeters}`
    );
    const recipe = handle.contracts?.bodyProfile ?? handle.appearanceRecipe?.bodyProfile;
    const bones = handle.contracts?.bones ?? handle.bones;
    const anatomy = indexAnatomyGrid(grid, [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)]);
    const cage = buildExportBodyCage(recipe);
    const record = {
      id: raceId,
      rigProfileId: profile.rigProfileId,
      anatomicalTraits: profile.anatomicalTraits,
      requiredAccommodations: profile.requiredAccommodations,
    };
    const speciesCage = measureSpeciesBodyCage(record, cage, anatomy);
    const boneVolumes = new Map(Object.keys(bones).map(bone => [bone, volumeForBone(cage, bone)]));
    return { record, anatomy, bones, boneVolumes, speciesCage };
  } finally {
    handle?.dispose?.();
  }
}

function loadLiveWearable(sources, entryId) {
  const source = sources.find(entry => entry.entryId === entryId);
  assert.ok(source, `Missing live catalog wearable ${entryId}`);
  const builder = detectBuilderContract(source);
  const descriptor = builder.invoke(entryId, { entryId, mode: 'wearable', lod: 0, lodLevel: 0 });
  const { issues, bones, cells } = inspectWearableDescriptor(descriptor, entryId);
  assert.deepEqual(issues, [], `Unexpected schema issues on ${entryId}`);
  return {
    record: {
      id: entryId,
      hostSlot: descriptor.hostSlot,
      mountSlot: descriptor.mountSlot,
      layer: descriptor.layer,
      schema: { status: 'passed', issues: [] },
    },
    descriptor,
    bones,
    cells,
    rigProfiles: source.entry.compatibleRigProfiles ?? source.entry.garmentMeta?.compatibleRigProfiles,
  };
}

test('JS 4-layer constants, statuses, masks, and clearance bands match Rust 1:1', () => {
  assert.deepEqual(FROZEN_FIT_STATUSES, [
    'native_fit',
    'adapted_fit',
    'verified_layered_fit',
    'requires_sculpt',
    'intentional_exclusion',
    'unverified',
  ]);
  assert.deepEqual(SURFACE_MASK_CLASSES, [
    'always_visible',
    'coverable_under_garment',
    'joint_dynamic_guard',
    'species_feature_guard',
  ]);
  assert.equal(DYNAMIC_VERIFICATION_POSES_10.length, 10);
  assert.equal(FOUR_LAYER_CONSTANTS.VOXEL_SIZE_M, 0.01);
  assert.equal(FOUR_LAYER_CONSTANTS.MIN_INTER_LAYER_GAP_M, 0.006);
  assert.equal(FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MIN, 0.50);
  assert.equal(FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MAX, 1.55);
  assert.equal(FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MIN, 0.55);
  assert.equal(FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MAX, 1.65);
  assert.equal(EQUIPMENT_LAYER_BANDS[1].minClearanceM, 0.008);
  assert.equal(EQUIPMENT_LAYER_BANDS[2].minClearanceM, 0.018);
  assert.equal(EQUIPMENT_LAYER_BANDS[3].minClearanceM, 0.032);
  assert.equal(EQUIPMENT_LAYER_BANDS[4].minClearanceM, 0.052);
  const refCage = buildReferenceHeroBoneCage();
  assert.equal(refCage.cageId, 'body_cage_8head_v1');
  assert.ok(refCage.bones.chest && refCage.bones.pelvis && refCage.bones['foot.L'] && refCage.bones.head);
});

test('real catalog tops, bottoms, boots, belts, and hats resolve bone-local fits across races', async () => {
  const catalog = await loadRealAssetCatalog();
  const sources = await discoverWearableCatalog({ catalog });

  const steppe = await loadLiveRace('c2_rc_race_steppe_nomad_human');
  const woodElf = await loadLiveRace('c2_rc_race_wood_elf');
  const dwarf = await loadLiveRace('c2_rc_race_copperanvil_shield_dwarf');

  // Representative real catalog garments spanning tops, bottoms, boots, belts, hats, capes, hair
  const boots = loadLiveWearable(sources, 'c11_wdb_catfolk_softsole_nightboots');
  const belt = loadLiveWearable(sources, 'c11_mhg_saltcrust_seahunter_waistguard');
  const bottom = loadLiveWearable(sources, 'c11_mhg_tigershark_volt_kiltskirt');
  const hat = loadLiveWearable(sources, 'c11_mhg_sulfurox_bighorn_warcrown');
  const shawlTop = loadLiveWearable(sources, 'c11_wda_hum_winter_thick_scarf');
  const cape = loadLiveWearable(sources, 'c11_mhg_glowsilk_spiderweb_mantilla');
  const hair = loadLiveWearable(sources, 'c6_rc_hair_fluffy_curled_bun');

  // Find a real upper_outfit|outer_top that admits cleanly on steppe
  const upperCandidates = sources.filter(s => s.hostSlot === 'upper_outfit').slice(0, 20);
  let admittedTop = null;
  for (const cand of upperCandidates) {
    const item = loadLiveWearable(sources, cand.entryId);
    const res = checkFourLayerCompatibility(item, steppe);
    if (res.status === 'adapted_fit' || res.status === 'verified_layered_fit') {
      admittedTop = { item, res };
      break;
    }
  }
  assert.ok(admittedTop, 'Expected at least one real upper_outfit garment to achieve adapted_fit or verified_layered_fit on steppe');
  assert.ok(admittedTop.res.neutral.overlapCells > 0, 'Raw pre-fit overlap must remain preserved verbatim');
  assert.equal(admittedTop.res.postFitNeutral.overlapCells, 0, 'Post-fit overlap must be 0');
  assert.equal(admittedTop.res.postFitNeutral.belowSoleCells, 0);

  // Boots on Steppe, Wood Elf, and Stout Dwarf
  for (const race of [steppe, woodElf, dwarf]) {
    const res = checkFourLayerCompatibility(boots, race);
    assert.ok(['adapted_fit', 'verified_layered_fit'].includes(res.status),
      `Expected boots to fit ${race.record.id}, got ${res.status} (${res.reason})`);
    assert.ok(res.neutral.overlapCells > 0, `Raw overlap preserved on ${race.record.id}`);
    assert.equal(res.postFitNeutral.overlapCells, 0);
    assert.equal(res.postFitNeutral.belowSoleCells, 0);
  }

  // Prove Stout Dwarf uses non-uniform per-bone scales (NOT uniform whole-garment scaling)
  const dwarfBootRes = checkFourLayerCompatibility(boots, dwarf);
  const footXf = dwarfBootRes.boneTransforms['foot.L'];
  const shinXf = dwarfBootRes.boneTransforms['shin.L'];
  assert.ok(footXf && shinXf, 'Expected independent foot.L and shin.L transforms');
  assert.notEqual(footXf.longitudinalScale, shinXf.longitudinalScale,
    'Foot and shin must have distinct per-bone longitudinal scales');
  assert.notEqual(footXf.radialScaleX, shinXf.longitudinalScale,
    'Radial width and longitudinal length must not use uniform whole-garment scale');

  // Belt, bottom, shawl top, hat, cape, hair
  const beltRes = checkFourLayerCompatibility(belt, steppe);
  assert.ok(['adapted_fit', 'verified_layered_fit'].includes(beltRes.status), `belt status=${beltRes.status}`);
  assert.ok(beltRes.neutral.overlapCells > 0);
  assert.equal(beltRes.postFitNeutral.overlapCells, 0);

  const bottomRes = checkFourLayerCompatibility(bottom, steppe);
  assert.ok(['adapted_fit', 'verified_layered_fit'].includes(bottomRes.status), `bottom status=${bottomRes.status}`);
  assert.equal(bottomRes.postFitNeutral.overlapCells, 0);

  const shawlRes = checkFourLayerCompatibility(shawlTop, steppe);
  assert.ok(['adapted_fit', 'verified_layered_fit'].includes(shawlRes.status), `shawl status=${shawlRes.status}`);
  assert.equal(shawlRes.postFitNeutral.overlapCells, 0);

  const hatRes = checkFourLayerCompatibility(hat, steppe);
  assert.ok(['native_fit', 'adapted_fit', 'verified_layered_fit'].includes(hatRes.status), `hat status=${hatRes.status}`);

  const capeRes = checkFourLayerCompatibility(cape, steppe);
  assert.ok(['native_fit', 'adapted_fit'].includes(capeRes.status), `cape status=${capeRes.status}`);

  const hairRes = checkFourLayerCompatibility(hair, steppe);
  assert.equal(hairRes.status, 'adapted_fit');
  assert.equal(hairRes.postFitNeutral.overlapCells, 0);

  // Confirm we achieved non-zero native_fit, adapted_fit, AND verified_layered_fit across real items
  const allStatuses = new Set([
    admittedTop.res.status,
    dwarfBootRes.status,
    beltRes.status,
    bottomRes.status,
    hatRes.status,
    capeRes.status,
    hairRes.status,
  ]);
  assert.ok(allStatuses.has('adapted_fit'), `Expected adapted_fit in ${[...allStatuses]}`);
  assert.ok(allStatuses.has('verified_layered_fit'), `Expected verified_layered_fit in ${[...allStatuses]}`);
  assert.ok(allStatuses.has('native_fit'), `Expected native_fit in ${[...allStatuses]}`);
});

test('honestly flags un-fittable protected species anatomy as requires_sculpt or intentional_exclusion', async () => {
  const catalog = await loadRealAssetCatalog();
  const sources = await discoverWearableCatalog({ catalog });

  const myconid = await loadLiveRace('c2_rc_race_sporelight_myconid_kin');
  const tiefling = await loadLiveRace('c2_rc_race_cinder_tiefling');
  const dragonborn = await loadLiveRace('c2_rc_race_ancient_dragonborn');

  // 1. Hair on Myconid fungal_cap_crown -> intentional_exclusion
  const hair = loadLiveWearable(sources, 'c6_rc_hair_fluffy_curled_bun');
  const myconidHair = checkFourLayerCompatibility(hair, myconid);
  assert.equal(myconidHair.status, 'intentional_exclusion');
  assert.match(myconidHair.reason, /fungal_cap_crown_adapter/);

  // 2. Closed hat on Myconid fungal cap -> requires_sculpt (OrganCollision)
  const hat = loadLiveWearable(sources, 'c11_mhg_sulfurox_bighorn_warcrown');
  const myconidHat = checkFourLayerCompatibility(hat, myconid);
  assert.equal(myconidHat.status, 'requires_sculpt');
  assert.equal(myconidHat.failure?.kind, 'organ_collision');

  // 3. Closed hat on Tiefling swept horns -> requires_sculpt (OrganCollision)
  const tieflingHat = checkFourLayerCompatibility(hat, tiefling);
  assert.equal(tieflingHat.status, 'requires_sculpt');
  assert.equal(tieflingHat.failure?.kind, 'organ_collision');
  assert.match(tieflingHat.reason, /horn_cutout_helm|ear_slit_hood_or_helm/);

  // 4. Face mask on Dragonborn snout -> requires_sculpt (OrganCollision)
  const mask = loadLiveWearable(sources, 'c11_wdb_clifferry_highwind_visorwrap');
  const dragonbornMask = checkFourLayerCompatibility(mask, dragonborn);
  assert.equal(dragonbornMask.status, 'requires_sculpt');
  assert.equal(dragonbornMask.failure?.kind, 'organ_collision');
  assert.match(dragonbornMask.reason, /snout_open_visor/);

  // 5. Boots on Tiefling do NOT touch horns/tail and still fit cleanly!
  const boots = loadLiveWearable(sources, 'c11_wdb_catfolk_softsole_nightboots');
  const tieflingBoots = checkFourLayerCompatibility(boots, tiefling);
  assert.ok(['adapted_fit', 'verified_layered_fit'].includes(tieflingBoots.status),
    `Boots on tiefling should fit cleanly without hitting horns/tail, got ${tieflingBoots.status} (${tieflingBoots.reason})`);

  // 6. Explicit descriptor exclusion -> intentional_exclusion
  const excludedBelt = loadLiveWearable(sources, 'c11_mhg_saltcrust_seahunter_waistguard');
  excludedBelt.descriptor = { ...excludedBelt.descriptor, exclusions: ['tiefling_tail'] };
  const exclRes = checkFourLayerCompatibility(excludedBelt, tiefling);
  assert.equal(exclRes.status, 'intentional_exclusion');
});

test('Layer 3 surface classification & strict occlusion guard never hides AlwaysVisible or SpeciesFeatureGuard', async () => {
  const tiefling = await loadLiveRace('c2_rc_race_cinder_tiefling');
  const masks = classifyBodySurface(tiefling.speciesCage);

  assert.equal(masks.HEAD.maskClass, 'always_visible');
  assert.equal(masks.NECK.maskClass, 'always_visible');
  assert.equal(masks.HAND_L.maskClass, 'always_visible');
  assert.equal(masks.HAND_R.maskClass, 'always_visible');
  assert.equal(masks.CHEST.maskClass, 'coverable_under_garment');
  assert.equal(masks.PELVIS.maskClass, 'species_feature_guard');

  const fakeFitted = {
    rawNeutral: { sampleCount: 1, overlapCells: 0, belowSoleCells: 0, maxPenetrationM: 0 },
    postFitNeutral: { sampleCount: 1, overlapCells: 0, belowSoleCells: 0, maxPenetrationM: 0 },
    fittedCells: [{ x: 0, y: 165, z: 12, bone: 'head', cloth: false }],
  };
  const proof = evaluateBodyOcclusion(
    { occludesBodyRegions: ['HEAD', 'PELVIS', 'CHEST'] },
    fakeFitted,
    tiefling.speciesCage,
  );
  assert.equal(proof.rejectedOcclusionRegions.HEAD, 'always_visible_protected');
  assert.equal(proof.rejectedOcclusionRegions.PELVIS, 'species_feature_protected');
  assert.equal(proof.rejectedOcclusionRegions.CHEST, 'incomplete_angular_enclosure');
  assert.equal(proof.provedHiddenRegions.length, 0);
  assert.equal(proof.zeroSeamHolesProved, false);
});
