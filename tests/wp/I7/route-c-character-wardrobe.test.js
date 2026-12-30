/**
 * @file tests/wp/I7/route-c-character-wardrobe.test.js
 * Wave 7 Track A Integration (`I7-Char`) — Route C Character Facial Expressions &
 * Soft-Cloth Wardrobe Wiring Automated Verification Suite.
 *
 * Verifies:
 * 1. Multi-race character rig creation (`human`, `drow`, `dragonborn`, `tiefling`,
 *    `mountain_dwarf`, `wood_elf`) mounts a valid `facialRig` tagged `FACIAL_EXPRESSION`
 *    on `headPivot` without breaking voxel body invariants (`footPlaneY === 0`, 20 canonical
 *    bones, strict `VOXEL_STRUCTURE` compliance on rigid body parts).
 * 2. V19 custom head swaps & covering-hat clearance rebuilds preserve `rig.facialRig`
 *    cleanly with zero double-mounting and intact `expressionSlotMask`.
 * 3. `updateHeroicMiniatureAnimation` drives facial expressions subtly from actor state
 *    (low HP -> `injured`, talking -> `talking`, combat -> `focused`, attack -> `angry`),
 *    honors distance LOD culling, steps `rig.softClothAttachments` with zero NaN/Inf, and
 *    keeps rigid `capePivot.rotation` strictly neutral when Verlet cloth drives the cape.
 * 4. Equipping real Round C6 (`pack_c6_route_c_cloaks_hair_expressions`) cloaks, scarves,
 *    robe hems, hair clusters, and face masks via both `mountOutfitOnHeroicRig3D` and
 *    `WardrobeFashionAndDyeSystem3D` attaches `softClothAttachments` to matching pivots
 *    (`capePivot` / `headPivot` / `torsoMesh`), applies & restores `expressionSlotMask`,
 *    supports live in-place dual-channel dye re-tint (`att.setColors`), and disposes cleanly
 *    on swap, unequip, and `disposeHeroicMiniatureRig`.
 * 5. Text and smooth-primitive hygiene on owned files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  HeroicMiniatureSculptor3D,
  buildHeroicPartitionedCharacter3D,
  updateHeroicMiniatureAnimation,
  applyV19AppearanceFashionAndInstrumentToRig3D,
  disposeHeroicMiniatureRig,
  CANONICAL_BONE_IDS,
  extractRigDefinition,
} from '../../../src/world/HeroicMiniatureSculptor3D.js';

import {
  WardrobeFashionAndDyeSystem3D,
  mountOutfitOnHeroicRig3D,
  registerFashionPack,
  applyDualChannelGarmentDye,
  equipHybridGarmentOnRig3D,
  unequipHybridSlotOnRig3D,
  updateHybridSlotDyeColorsOnRig3D,
  DEFAULT_FACIAL_EXPRESSION_SLOT_MASK,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';

import {
  RENDER_DOMAINS,
  validateMeshByRenderDomain,
  getObjectRenderDomain,
} from '../../../src/engine/hybrid/index.js';

import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';

import { ROUTE_C_ENTRIES } from '../../../src/content/packs/wardrobe/route_c_cloaks_hair_expressions/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function findC6Entry(id) {
  const hit = ROUTE_C_ENTRIES.find((e) => e.id === id);
  assert.ok(hit, `Expected Round C6 pack entry "${id}" to exist`);
  return hit;
}

function countFacialLayersOnHead(headPivot) {
  let count = 0;
  for (const child of headPivot.children) {
    if (child?.userData?.renderDomain === RENDER_DOMAINS.FACIAL_EXPRESSION) {
      count += 1;
    }
  }
  return count;
}

function floatBuffersDiffer(a, b) {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) {
    if (Math.abs(a[i] - b[i]) > 1e-4) return true;
  }
  return false;
}

/* ============================================================================
 * 1. Multi-Race FacialExpressionRig Mounting & Voxel Invariant Preservation
 * ========================================================================== */

test('I7-Char.1 Multi-race rigs mount FACIAL_EXPRESSION layer on headPivot without breaking voxel body invariants', () => {
  const races = [
    { raceId: 'human', expectedProfile: 'human', glowingEyes: false, hasSnout: false },
    { raceId: 'drow', expectedProfile: 'drow', glowingEyes: true, hasSnout: false },
    { raceId: 'dragonborn', expectedProfile: 'dragonborn', glowingEyes: true, hasSnout: true },
    { raceId: 'tiefling', expectedProfile: 'tiefling', glowingEyes: true, hasSnout: false },
    { raceId: 'mountain_dwarf', expectedProfile: 'mountain_dwarf', glowingEyes: false, hasSnout: false },
    { raceId: 'wood_elf', expectedProfile: 'wood_elf', glowingEyes: false, hasSnout: false },
  ];

  const worldBox = new THREE.Box3();

  for (let i = 0; i < races.length; i += 1) {
    const spec = races[i];
    const actor = buildHeroicPartitionedCharacter3D('fighter', {
      raceId: spec.raceId,
      isPlayer: true,
      seed: 700 + i,
    });
    const rig = actor.userData.rig;

    // Facial rig mounted on headPivot and exposed on both rig & root
    assert.ok(rig.facialRig, `Missing rig.facialRig on ${spec.raceId}`);
    assert.equal(actor.facialRig, rig.facialRig, `root.facialRig mismatch on ${spec.raceId}`);
    assert.equal(actor.userData.facialRig, rig.facialRig);
    assert.equal(rig.facialRig.raceId, spec.expectedProfile);
    assert.equal(rig.facialRig.profile.glowingEyes, spec.glowingEyes);
    assert.equal(rig.facialRig.profile.hasSnout, spec.hasSnout);
    assert.equal(rig.facialRig.root.parent, rig.headPivot);
    assert.equal(countFacialLayersOnHead(rig.headPivot), 1);

    // Tagged FACIAL_EXPRESSION and passes Route C domain policy
    assert.equal(getObjectRenderDomain(rig.facialRig.root), RENDER_DOMAINS.FACIAL_EXPRESSION);
    const faceDomainRes = validateMeshByRenderDomain(rig.facialRig.root, RENDER_DOMAINS.FACIAL_EXPRESSION);
    assert.equal(
      faceDomainRes.ok,
      true,
      `FACIAL_EXPRESSION validation failed for ${spec.raceId}: ${JSON.stringify(faceDomainRes.errors)}`
    );

    // Rigid voxel body parts preserve strict VOXEL_STRUCTURE compliance
    for (const partMesh of [rig.torsoMesh, rig.headMesh, rig.leftArmMesh, rig.rightArmMesh]) {
      assert.equal(getObjectRenderDomain(partMesh), RENDER_DOMAINS.VOXEL_STRUCTURE);
      const voxelRes = validateMeshByRenderDomain(partMesh, RENDER_DOMAINS.VOXEL_STRUCTURE);
      assert.equal(
        voxelRes.ok,
        true,
        `VOXEL_STRUCTURE check failed on ${partMesh.name} for ${spec.raceId}: ${JSON.stringify(voxelRes.errors)}`
      );
    }

    // Standing foot plane y === 0 (<= 1mm) and 20 canonical bones intact
    actor.updateMatrixWorld(true);
    worldBox.setFromObject(actor);
    assert.ok(
      Number.isFinite(worldBox.min.y) && Math.abs(worldBox.min.y) <= 0.001,
      `Standing foot plane drifted on ${spec.raceId}: min.y=${worldBox.min.y}`
    );
    const rigDef = extractRigDefinition(actor);
    assert.deepEqual(Object.keys(rigDef.bindPose), [...CANONICAL_BONE_IDS]);

    // Clean idempotent disposal
    const d1 = disposeHeroicMiniatureRig(actor);
    assert.equal(d1.disposed, true);
    assert.equal(d1.facialDisposed, true);
    assert.equal(rig.facialRig.getState().disposed, true);
    assert.equal(rig.facialRig.root.parent, null);

    const d2 = disposeHeroicMiniatureRig(actor);
    assert.equal(d2.disposed, true);
    assert.equal(d2.facialDisposed, false);
  }
});

/* ============================================================================
 * 2. V19 Head Swap & Covering Hat Rebuild Preservation
 * ========================================================================== */

test('I7-Char.2 V19 custom head swaps and covering-hat rebuilds preserve facialRig without double-mounting or losing expressionSlotMask', () => {
  const actor = buildHeroicPartitionedCharacter3D('bard', {
    raceId: 'human',
    isPlayer: true,
    seed: 101,
  });
  const rig = actor.userData.rig;
  const halfWoodMask = findC6Entry('c6_rc_mask_half_carved_wood');

  // Apply Round C6 upper half-mask masking eyes/brows so only mouth shows
  equipHybridGarmentOnRig3D(actor, halfWoodMask);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: false,
    eyelid: false,
    mouth: true,
  });

  // Swap V19 custom head within same race (human) -> same facialRig kept, 0 duplicates, mask preserved
  const firstFacialRef = rig.facialRig;
  applyV19AppearanceFashionAndInstrumentToRig3D(actor, {
    appearance: { raceId: 'human', hairstyleId: 'braided_crown', heightScale: 1.02 },
  });
  assert.equal(rig.facialRig, firstFacialRef);
  assert.equal(rig.facialRig.root.parent, rig.headPivot);
  assert.equal(countFacialLayersOnHead(rig.headPivot), 1);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: false,
    eyelid: false,
    mouth: true,
  });

  // Swap V19 custom head to a different race (dragonborn) + mount covering hat forcing tucked head rebuild
  applyV19AppearanceFashionAndInstrumentToRig3D(actor, {
    appearance: { raceId: 'dragonborn', heightScale: 1.05 },
    fashionLoadout: {
      headwear_hat: 'hat_sunspire_velvet_cavalier',
      face_accessory: halfWoodMask,
    },
  });
  assert.equal(rig.facialRig.raceId, 'dragonborn');
  assert.equal(firstFacialRef.getState().disposed, true);
  assert.equal(rig.facialRig.root.parent, rig.headPivot);
  assert.equal(actor.facialRig, rig.facialRig);
  assert.equal(countFacialLayersOnHead(rig.headPivot), 1);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: false,
    eyelid: false,
    mouth: true,
  });

  disposeHeroicMiniatureRig(actor);
});

/* ============================================================================
 * 3. Animation State Expression Driving & Distance LOD
 * ========================================================================== */

test('I7-Char.3 updateHeroicMiniatureAnimation drives facial expressions from actor state and respects cameraDistanceM LOD', () => {
  const actor = buildHeroicPartitionedCharacter3D('paladin', {
    raceId: 'wood_elf',
    isPlayer: true,
    seed: 202,
  });
  const rig = actor.userData.rig;

  // Low HP -> 'injured'
  actor.userData.hpRatio = 0.22;
  updateHeroicMiniatureAnimation(actor, 'idle', 0.1, 1 / 60, { cameraDistanceM: 3.0 });
  assert.equal(rig.facialRig.getState().expression, 'injured');
  assert.equal(rig.facialRig.getState().lodTier, 'NEAR');

  // Recover HP & enter dialogue -> 'talking'
  actor.userData.hpRatio = 0.95;
  actor.userData.isTalking = true;
  updateHeroicMiniatureAnimation(actor, 'idle', 0.2, 1 / 60, { cameraDistanceM: 3.0 });
  assert.equal(rig.facialRig.getState().expression, 'talking');

  // Leave dialogue & enter combat -> 'focused', then swing attack -> 'angry'
  actor.userData.isTalking = false;
  actor.userData.inCombat = true;
  updateHeroicMiniatureAnimation(actor, 'idle', 0.3, 1 / 60, { cameraDistanceM: 3.0 });
  assert.equal(rig.facialRig.getState().expression, 'focused');

  updateHeroicMiniatureAnimation(actor, 'attack', 0.4, 1 / 60, { cameraDistanceM: 3.0 });
  assert.equal(rig.facialRig.getState().expression, 'angry');

  // Exit combat -> returns smoothly to 'neutral'
  actor.userData.inCombat = false;
  updateHeroicMiniatureAnimation(actor, 'idle', 0.5, 1 / 60, { cameraDistanceM: 3.0 });
  assert.equal(rig.facialRig.getState().expression, 'neutral');

  // Far camera distance hides facial layer via LOD
  updateHeroicMiniatureAnimation(actor, 'idle', 0.6, 1 / 60, { cameraDistanceM: 25.0 });
  assert.equal(rig.facialRig.root.visible, false);
  assert.equal(rig.facialRig.getState().lodTier, 'HIDDEN');

  disposeHeroicMiniatureRig(actor);
});

/* ============================================================================
 * 4. Round C6 Cloak & Face Mask Equip, Neutral capePivot, Smooth Sim, Dye & Unequip
 * ========================================================================== */

test('I7-Char.4 Equipping real Round C6 cloak & face mask attaches softClothAttachments, applies expressionSlotMask, animates smoothly with neutral capePivot, re-tints live, and disposes cleanly', () => {
  const actor = buildHeroicPartitionedCharacter3D('ranger', {
    raceId: 'drow',
    isPlayer: true,
    seed: 303,
  });
  const rig = actor.userData.rig;

  const ashCloak = findC6Entry('c6_rc_cloak_ash_wool');
  const doubleCapelet = findC6Entry('c6_rc_cloak_double_capelet');
  const halfWoodMask = findC6Entry('c6_rc_mask_half_carved_wood');
  const ironmeshGuard = findC6Entry('c6_rc_mask_ironmesh_guard');
  const ponytailHair = findC6Entry('c6_rc_hair_high_ponytail');
  const slitRobeSkirt = findC6Entry('c6_rc_hem_slit_robe_skirt');

  // Equip top-level Round C6 entries: ashCloak retains softClothZones, while Wave-9C upgraded
  // ponytailHair (top-level slot "hair", canonical garmentMeta.slot "headwear_hat") and slitRobeSkirt
  // intentionally dropped top-level softClothZones for rigid/skinned v2 geometry.
  mountOutfitOnHeroicRig3D(actor, {
    cloak_backpiece: {
      entry: ashCloak,
      primaryDyeId: 'dye_woad_indigo',
      accentDyeId: 'dye_marigold_warm_yellow',
    },
    face_accessory: halfWoodMask,
    headwear_hat: ponytailHair,
    lower_outfit: slitRobeSkirt,
  });
  assert.equal(rig.softClothAttachments.length, 1);
  assert.equal(rig.softClothAttachmentsBySlot.cloak_backpiece[0].clothZone, 'cloak_tail_hem');
  assert.equal(rig.softClothAttachmentsBySlot.headwear_hat, undefined);
  assert.equal(rig.softClothAttachmentsBySlot.lower_outfit, undefined);
  assert.equal(actor.userData.mountedFashionBySlot.headwear_hat?.garmentId, 'c6_rc_hair_high_ponytail');
  assert.equal(actor.userData.mountedFashionBySlot.lower_outfit?.garmentId, 'c6_rc_hem_slit_robe_skirt');

  // Re-equip with preserved pre-Wave-9C budgetVariants for ponytailHair & slitRobeSkirt to keep
  // full 3-pivot (capePivot, headPivot, torsoMesh) soft-cloth simulation & disposal coverage.
  mountOutfitOnHeroicRig3D(actor, {
    cloak_backpiece: {
      entry: ashCloak,
      primaryDyeId: 'dye_woad_indigo',
      accentDyeId: 'dye_marigold_warm_yellow',
    },
    face_accessory: halfWoodMask,
    headwear_hat: ponytailHair.budgetVariant,
    lower_outfit: slitRobeSkirt.budgetVariant,
  });

  // Verify softClothAttachments built & mounted on exact matching pivots
  assert.equal(rig.softClothAttachments.length, 3);
  const cloakAtt = rig.softClothAttachmentsBySlot.cloak_backpiece[0];
  const hairAtt = rig.softClothAttachmentsBySlot.headwear_hat[0];
  const skirtAtt = rig.softClothAttachmentsBySlot.lower_outfit[0];

  assert.equal(cloakAtt.clothZone, 'cloak_tail_hem');
  assert.equal(cloakAtt.mesh.parent, rig.capePivot);
  assert.equal(hairAtt.clothZone, 'high_ponytail_plume');
  assert.equal(hairAtt.mesh.parent, rig.headPivot);
  assert.equal(skirtAtt.clothZone, 'front_back_robe_panels');
  assert.equal(skirtAtt.mesh.parent, rig.torsoMesh);

  // Built-in rigid capeMesh hidden while soft cloth cloak is worn
  if (rig.capeMesh) {
    assert.equal(rig.capeMesh.visible, false);
  }

  // Every soft cloth attachment passes SOFT_CLOTH Route C domain validation
  for (const att of rig.softClothAttachments) {
    assert.equal(getObjectRenderDomain(att.mesh), RENDER_DOMAINS.SOFT_CLOTH);
    const domRes = validateMeshByRenderDomain(att.mesh, RENDER_DOMAINS.SOFT_CLOTH);
    assert.equal(domRes.ok, true, `SOFT_CLOTH domain failed for ${att.clothZone}: ${JSON.stringify(domRes.errors)}`);
  }

  // expressionSlotMask from halfWoodMask (['mouth']) applied to facialRig (even though cloak allows all 3!)
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: false,
    eyelid: false,
    mouth: true,
  });

  // Step 60 frames of running + wind + yaw turning through updateHeroicMiniatureAnimation
  const initialPos = new Float32Array(cloakAtt.geometry.attributes.position.array);
  for (let frame = 0; frame < 60; frame += 1) {
    actor.rotation.y = Math.sin(frame * 0.08) * 0.5;
    updateHeroicMiniatureAnimation(actor, frame < 30 ? 'run' : 'walk', frame / 60, 1 / 60, {
      windVec: { x: 4.5, y: 0.2, z: -6.5 },
      cameraDistanceM: 4.0,
    });

    // Rigid capePivot.rotation MUST remain strictly neutral (zero double-swinging!)
    assert.equal(rig.capePivot.rotation.x, 0);
    assert.equal(rig.capePivot.rotation.y, 0);
    assert.equal(rig.capePivot.rotation.z, 0);

    for (const att of rig.softClothAttachments) {
      assert.equal(att.countNonFiniteValues(), 0, `NaN detected on ${att.clothZone} at frame ${frame}`);
      assert.ok(att.measureMinCapsuleClearance() >= -1e-4, `Body penetration on ${att.clothZone} at frame ${frame}`);
    }
  }
  // Confirm cloth actually moved under wind & run velocity
  assert.equal(
    floatBuffersDiffer(initialPos, cloakAtt.geometry.attributes.position.array),
    true,
    'Expected Verlet cloak vertices to animate smoothly across frames'
  );

  // Live dual-channel dye re-tint without rebuilding geometry
  const geomRefBefore = cloakAtt.geometry;
  const colorsBefore = new Float32Array(cloakAtt.geometry.attributes.color.array);
  const dyeRes = updateHybridSlotDyeColorsOnRig3D(actor, 'cloak_backpiece', {
    primaryDyeId: 'dye_madder_crimson',
    accentDyeId: 'dye_sunflower_lemon',
  });
  assert.equal(dyeRes.updatedAttachments, 1);
  assert.equal(cloakAtt.geometry, geomRefBefore, 'Dye update must not rebuild soft cloth geometry');
  assert.equal(
    floatBuffersDiffer(colorsBefore, cloakAtt.geometry.attributes.color.array),
    true,
    'Expected ribbon vertex colors to change after live dual-channel dye re-tint'
  );

  // Also verify applyDualChannelGarmentDye works directly on SoftClothAttachment
  const colorsBeforeDirect = new Float32Array(cloakAtt.geometry.attributes.color.array);
  const directDyeRes = applyDualChannelGarmentDye(cloakAtt, {
    primaryHex: '#1f7a5c',
    secondaryHex: '#f0e2c4',
  });
  assert.equal(directDyeRes.updatedSoftClothAttachments, 1);
  assert.equal(floatBuffersDiffer(colorsBeforeDirect, cloakAtt.geometry.attributes.color.array), true);

  // Swap cloak_backpiece to double capelet (2 zones) and face_accessory to ironmesh guard (['brow', 'eyelid'])
  mountOutfitOnHeroicRig3D(actor, {
    cloak_backpiece: doubleCapelet,
    face_accessory: ironmeshGuard,
  });
  assert.equal(cloakAtt.disposed, true, 'Old cloak attachment must be disposed on swap');
  assert.equal(cloakAtt.mesh.parent, null);
  assert.equal(hairAtt.disposed, true, 'Removed hair attachment must be disposed on swap');
  assert.equal(skirtAtt.disposed, true, 'Removed skirt attachment must be disposed on swap');
  assert.equal(rig.softClothAttachments.length, 2);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: true,
    eyelid: true,
    mouth: false,
  });

  // Unequip face_accessory -> expressionSlotMask restores cleanly to default ['brow', 'eyelid', 'mouth']
  const unequipMaskRes = unequipHybridSlotOnRig3D(actor, 'face_accessory');
  assert.deepEqual(unequipMaskRes.expressionSlotMask, [...DEFAULT_FACIAL_EXPRESSION_SLOT_MASK]);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: true,
    eyelid: true,
    mouth: true,
  });

  // Unequip all -> every remaining soft cloth attachment disposed, rigid capeMesh restored
  const activeCapeletAtts = [...rig.softClothAttachments];
  mountOutfitOnHeroicRig3D(actor, {});
  for (const att of activeCapeletAtts) {
    assert.equal(att.disposed, true);
    assert.equal(att.mesh.parent, null);
    assert.equal(att.mesh.userData.hybridDisposal.disposed, true);
  }
  assert.equal(rig.softClothAttachments.length, 0);
  if (rig.capeMesh) {
    assert.equal(rig.capeMesh.visible, true);
  }

  disposeHeroicMiniatureRig(actor);
});

/* ============================================================================
 * 5. WardrobeFashionAndDyeSystem3D Runtime Manager End-to-End with Round C6 Pack
 * ========================================================================== */

test('I7-Char.5 WardrobeFashionAndDyeSystem3D equips, live-dyes, and unequips Round C6 pack entries cleanly', () => {
  registerFashionPack(ROUTE_C_ENTRIES, { allowOverwrite: true });

  const actor = buildHeroicPartitionedCharacter3D('fighter', {
    raceId: 'tiefling',
    isPlayer: true,
    seed: 404,
  });
  const rig = actor.userData.rig;

  const wardrobe = new WardrobeFashionAndDyeSystem3D({ seedStarterHumbleOutfit: false });
  wardrobe.bindActorRig3D('hero_1', actor);

  const starweaveCloak = findC6Entry('c6_rc_cloak_starweave_mage');
  const woodMask = findC6Entry('c6_rc_mask_half_carved_wood');

  // Equip via WardrobeFashionAndDyeSystem3D
  const outfitAfterEquip = wardrobe.equipGarment('hero_1', starweaveCloak, {
    primaryDyeId: 'dye_woad_indigo',
    accentDyeId: 'dye_pearl_silver_grey',
  });
  wardrobe.equipGarment('hero_1', woodMask);

  assert.equal(outfitAfterEquip.slots.cloak_backpiece.garmentId, 'c6_rc_cloak_starweave_mage');
  assert.equal(rig.softClothAttachments.length, 1);
  const cloakAtt = rig.softClothAttachments[0];
  assert.equal(cloakAtt.mesh.parent, rig.capePivot);
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: false,
    eyelid: false,
    mouth: true,
  });

  // Live dye via wardrobe.dyeOwnedGarment -> updates soft cloth vertex colors in-place
  const cloakUid = outfitAfterEquip.slots.cloak_backpiece.uid;
  const geomRef = cloakAtt.geometry;
  const beforeColors = new Float32Array(cloakAtt.geometry.attributes.color.array);
  const dyeOut = wardrobe.dyeOwnedGarment(cloakUid, {
    primaryDyeId: 'dye_madder_crimson',
    accentDyeId: 'dye_marigold_warm_yellow',
  });
  assert.equal(dyeOut.ok, true);
  assert.equal(cloakAtt.geometry, geomRef);
  assert.equal(floatBuffersDiffer(beforeColors, cloakAtt.geometry.attributes.color.array), true);

  // Animate a few frames & verify zero NaN
  for (let i = 0; i < 15; i += 1) {
    updateHeroicMiniatureAnimation(actor, 'walk', i / 60, 1 / 60);
    assert.equal(cloakAtt.countNonFiniteValues(), 0);
  }

  // Unequip both via wardrobe.unequipSlot
  wardrobe.unequipSlot('hero_1', 'face_accessory');
  assert.deepEqual(rig.facialRig.getState().slotVisibility, {
    brow: true,
    eyelid: true,
    mouth: true,
  });

  wardrobe.unequipSlot('hero_1', 'cloak_backpiece');
  assert.equal(cloakAtt.disposed, true);
  assert.equal(cloakAtt.mesh.parent, null);
  assert.equal(rig.softClothAttachments.length, 0);

  // Full rig teardown is idempotent
  const disposeRes = HeroicMiniatureSculptor3D.disposeRig(actor);
  assert.equal(disposeRes.disposed, true);
  assert.equal(disposeRes.facialDisposed, true);
  assert.equal(rig.facialRig.getState().disposed, true);
});

/* ============================================================================
 * 6. Hygiene Audit across I7-Char Owned Files
 * ========================================================================== */

test('I7-Char.6 Hygiene: owned source and test files satisfy zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive rules', () => {
  const ownedFiles = [
    'src/world/HeroicMiniatureSculptor3D.js',
    'src/systems/WardrobeFashionAndDyeSystem3D.js',
    'tests/wp/I7/route-c-character-wardrobe.test.js',
  ];

  for (const relPath of ownedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    const textCheck = validateTextHygiene(content, relPath);
    assert.equal(textCheck.ok, true, `Text hygiene error in ${relPath}: ${JSON.stringify(textCheck.errors)}`);
    const smoothCheck = validateNoSmoothPrimitives(content, relPath);
    assert.equal(smoothCheck.ok, true, `Smooth primitive violation in ${relPath}: ${JSON.stringify(smoothCheck.errors)}`);
  }
});
