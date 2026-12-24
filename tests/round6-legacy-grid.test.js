import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry } from 'three';
import { HERO_CAGE } from '../src/avatar/hero/HeroBody.js';
import { buildHeroModel } from '../src/avatar/hero/HeroModel.js';
import { GarmentFitResolver, createContractCharacterRig3D } from '../src/physics/GarmentFitResolver.js';
import {
  WardrobeFashionAndDyeSystem3D,
  getFashionGarmentById,
  mountOutfitOnHeroicRig3D,
} from '../src/systems/WardrobeFashionAndDyeSystem3D.js';

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} differs from ${expected}`);
}

test('the saved seven-slot wardrobe preserves its sleeve reach, trouser span and boot grounding', (t) => {
  const rig = createContractCharacterRig3D();
  const fitResolver = new GarmentFitResolver();
  const wardrobe = new WardrobeFashionAndDyeSystem3D({ fitResolver, seedStarterHumbleOutfit: false });
  t.after(() => {
    mountOutfitOnHeroicRig3D(rig, {}, { fitResolver });
    fitResolver.dispose();
  });
  wardrobe.bindActorRig3D('player', rig);

  const ids = [
    'upper_sunspire_velvet_tailcoat',
    'lower_sunspire_court_riding_breeches',
    'shoe_sunspire_cavalier_riding_boots',
  ];
  const ownedGarments = ids.map((garmentId, i) => {
    const { slot, defaultPrimaryDye, defaultAccentDye } = getFashionGarmentById(garmentId);
    return {
      uid: `fash_${i + 1}_${garmentId}`,
      garmentId,
      slot,
      primaryDyeId: defaultPrimaryDye,
      accentDyeId: defaultAccentDye,
    };
  });
  const equippedByActor = { player: Object.fromEntries(ownedGarments.map(({ slot, uid }) => [slot, uid])) };
  assert.equal(wardrobe.deserializeWardrobeState({
    version: 'V19-R7-01', uidCounter: 4, ownedGarments, equippedByActor,
  }), true);

  const mounted = rig.root.userData.mountedFashionBySlot;
  const bounds = (slot, pivot) => mounted[slot].partMeshes
    .find(mesh => mesh.userData.targetPivot === pivot).geometry.boundingBox;
  near(rig.voxelSize, 0.036);
  near(bounds('upper_outfit', 'leftArmPivot').min.y, -0.432);
  near(bounds('lower_outfit', 'leftLegPivot').min.y, -0.417);
  near(bounds('lower_outfit', 'leftLegPivot').max.y, 0.015);
  const boot = bounds('footwear_shoes', 'leftLegPivot');
  near(rig.leftLegPivot.position.y + boot.min.y, 0);
  near(boot.max.y, -0.2304);
});

test('meter-authored geometry and legacy-grid geometry use separate cache entries', (t) => {
  const rig = createContractCharacterRig3D();
  const resolver = new GarmentFitResolver();
  const geometry = new BoxGeometry(0.04, 0.10, 0.04).translate(0, -0.15, 0);
  t.after(() => {
    resolver.dispose();
    geometry.dispose();
  });
  const descriptor = { id: 'test_sleeve', slotId: 'upper_outfit', shellLayer: 'L2' };
  const build = () => [{ partName: 'sleeve', targetPivot: 'leftArmPivot', geometry }];
  const legacyOptions = { legacyGrid: true };
  const legacy = resolver.resolveFittedGarmentTemplate(rig, descriptor, build, 0.02, legacyOptions);
  const meters = resolver.resolveFittedGarmentTemplate(rig, descriptor, build, 0.02);

  assert.equal(legacy.cacheKey, meters.cacheKey);
  assert.equal(meters.cacheHit, false);
  near(legacy.parts[0].geometry.boundingBox.min.y, -0.24);
  near(meters.parts[0].geometry.boundingBox.min.y, -0.20);
  assert.equal(resolver.resolveFittedGarmentTemplate(rig, descriptor, build, 0.02, legacyOptions).cacheHit, true);
  assert.equal(resolver.resolveFittedGarmentTemplate(rig, descriptor, build, 0.02).cacheHit, true);
  assert.equal(resolver.getStats().sdfEvaluations, 1);
});

test('the Hero V3 model fits and meshes a garment on its declared 1 cm bind grid', (t) => {
  const bone = 'upperArm.L';
  const descriptor = {
    id: 'test_hero_sleeve',
    rigSchema: 'voxel_v3_wearable',
    cageId: HERO_CAGE.id,
    voxelSizeMeters: 0.01,
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone, voxels: [122, 123].map(y => ({
      x: -22, y, z: 0, bone, region: 'UPPER_ARM_L', color: 0x092a5c, material: 'fabric',
    })) }],
  };
  const body = { cage: HERO_CAGE, voxels: [], raceTraits: [] };
  const model = buildHeroModel('base', { body, garments: [descriptor] });
  t.after(() => model.dispose());

  assert.equal(model.fitted.report.passed, true);
  assert.equal(model.fitted.report.fittedGarmentCells, 2);
  const geometry = model.group.children[0].geometry;
  geometry.computeBoundingBox();
  near(geometry.boundingBox.min.y, 1.22);
  near(geometry.boundingBox.max.y, 1.24);
  assert.throws(() => buildHeroModel('base', { body, garments: [{ ...descriptor, voxelSizeMeters: 0.030 }] }),
    { code: 'INVALID_HERO_DESCRIPTOR' });
});
