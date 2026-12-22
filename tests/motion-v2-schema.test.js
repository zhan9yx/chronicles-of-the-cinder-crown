import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

const topologiesDoc = readJson('data/motion_library/v2/rig_topologies.json');
const aliasesDoc = readJson('data/motion_library/v2/joint_aliases.json');
const layersDoc = readJson('data/motion_library/v2/layer_masks.json');
const activitiesDoc = readJson('data/motion_library/v2/activity_mapping.json');

const legacyArchetypesDoc = readJson('data/motion_library/archetypes_10.json');
const legacyCladesDoc = readJson('data/motion_library/clade_dignity_matrix_26.json');
const legacyRomDoc = readJson('data/motion_library/rom_constraints.json');

const EXPECTED_TOPOLOGIES = [
  'avian',
  'equine',
  'ruminant',
  'canid_felid',
  'swine_bear',
  'humanoid',
  'serpentine',
  'aquatic',
  'arachnid',
  'winged_drake',
  'slime_amorphous',
];

const EXPECTED_RUST_CLADES_17 = [
  'canid',
  'feline',
  'ursine',
  'cervid',
  'equine',
  'bovid_caprine',
  'suine',
  'small_mammal',
  'avian_ground',
  'avian_raptor',
  'reptile_aquatic',
  'amphibian',
  'arachnid_arthropod',
  'slime_ethereal',
  'undead',
  'tribal_humanoid',
  'brute_colossus',
];

const EXPECTED_COMMIT_STAGES = [
  'read_immutable_bind_pose',
  'sample_base_locomotion_or_posture',
  'posture_transition_and_crossfade',
  'upper_body_combat_and_equipment_override',
  'additive_breath_head_look_ear_tail',
  'joint_rom_and_contact_ik_joint_solve',
  'forward_kinematics_revalidation',
  'face_eye_expression_independent_channel',
  'single_commit_final_skeleton',
  'secondary_cloth_garment_weapon_follow',
];

const REQUIRED_CORE_LAYERS = [
  'base_locomotion',
  'posture_rest',
  'upper_combat_weapon',
  'upper_combat_magic',
  'head_look_at',
  'additive_breath_recoil',
  'face_eye_expression',
];

const REQUIRED_HUMANOID_COMBAT_ACTIVITIES = [
  'unarmed',
  '1h_sword',
  '2h_cleave',
  '2h_hammer',
  'polearm_spear',
  'dagger_dual',
  'bow_draw',
  'shield_bash',
  'magic_staff_channel',
  'magic_wand_flick',
  'magic_hands_chant',
];

test('rig_topologies.json enforces unified right-handed coordinates, units, and 11 topologies', () => {
  assert.equal(topologiesDoc.schemaVersion, 2);
  assert.equal(topologiesDoc.units.distance, 'meter');
  assert.equal(topologiesDoc.units.angle, 'radian');
  assert.equal(topologiesDoc.units.rotationRepresentation, 'local_quaternion_xyzw');
  assert.equal(topologiesDoc.units.eulerFallbackOrder, 'XYZ');
  assert.equal(topologiesDoc.units.time, 'ms');

  assert.equal(topologiesDoc.coordinateSystem.handedness, 'right_handed');
  assert.equal(topologiesDoc.coordinateSystem.upAxis, '+Y');
  assert.equal(topologiesDoc.coordinateSystem.forwardAxis, '+Z');
  assert.equal(topologiesDoc.coordinateSystem.lateralRightAxis, '+X');
  assert.equal(topologiesDoc.coordinateSystem.lateralLeftAxis, '-X');
  assert.equal(topologiesDoc.coordinateSystem.groundPlaneY, 0.0);
  assert.equal(topologiesDoc.coordinateSystem.bendSignLaw.lateralMirrorSignL, -1);

  // Verify mathematical right-handed pitch law for downward segment (0, -1, 0):
  // Rx(rx) * (0, -1, 0) = (0, -cos(rx), -sin(rx))
  const downwardRx = (rx) => [0, -Math.cos(rx), -Math.sin(rx)];
  assert.ok(downwardRx(-0.5)[2] > 0, 'rx < 0 must swing downward segment forward (+Z)');
  assert.ok(downwardRx(0.5)[2] < 0, 'rx > 0 must swing downward segment backward (-Z)');

  const ids = topologiesDoc.topologies.map((t) => t.id);
  assert.equal(ids.length, EXPECTED_TOPOLOGIES.length);
  assert.deepEqual([...ids].sort(), [...EXPECTED_TOPOLOGIES].sort());
});

test('rig_topologies.json resolves cross-layer bendSign polarity consistently across all topologies', () => {
  const byId = new Map(topologiesDoc.topologies.map((t) => [t.id, t]));

  for (const topo of topologiesDoc.topologies) {
    const capSet = new Set(topo.capabilities);
    for (const forbidden of topo.forbiddenCapabilities) {
      assert.equal(
        capSet.has(forbidden),
        false,
        `${topo.id} capability '${forbidden}' cannot be both allowed and forbidden`
      );
    }
    for (const limb of topo.limbs) {
      assert.ok([-1, 0, 1].includes(limb.bendSign), `${topo.id}.${limb.id} invalid bendSign`);
      const poleLen = Math.hypot(...limb.poleLocal);
      const axisLen = Math.hypot(...limb.flexionAxis);
      assert.ok(Math.abs(poleLen - 1) < 1e-3, `${topo.id}.${limb.id} poleLocal must be unit length`);
      assert.ok(Math.abs(axisLen - 1) < 1e-3, `${topo.id}.${limb.id} flexionAxis must be unit length`);
      assert.ok(limb.flexionRangeRad[0] <= limb.flexionRangeRad[1]);
      if (limb.bendSign === 1) {
        assert.ok(limb.flexionRangeRad[0] >= -0.05 && limb.flexionRangeRad[1] > 0);
      } else if (limb.bendSign === -1) {
        assert.ok(limb.flexionRangeRad[1] <= 0.25 && limb.flexionRangeRad[0] < 0);
      }
    }
  }

  // Avian intertarsal joint: backward apex (-Z), lower shank folds forward (+Z, rx <= 0, bendSign = -1)
  const avian = byId.get('avian');
  for (const legId of ['leg_L', 'leg_R']) {
    const leg = avian.limbs.find((l) => l.id === legId);
    assert.equal(leg.bendSign, -1);
    assert.deepEqual(leg.poleLocal, [0, 0, -1]);
    assert.equal(leg.anatomicalJoint, 'intertarsal');
  }

  // Humanoid knees (+1) vs elbows (-1)
  const humanoid = byId.get('humanoid');
  for (const legId of ['leg_L', 'leg_R']) {
    const leg = humanoid.limbs.find((l) => l.id === legId);
    assert.equal(leg.bendSign, 1);
    assert.deepEqual(leg.poleLocal, [0, 0, 1]);
  }
  for (const armId of ['arm_L', 'arm_R']) {
    const arm = humanoid.limbs.find((l) => l.id === armId);
    assert.equal(arm.bendSign, -1);
    assert.deepEqual(arm.poleLocal, [0, 0, -1]);
  }

  // Quadruped foreleg carpus (+1, forward apex, folds backward under chest) vs hindleg hock (-1, backward apex, folds forward)
  for (const quadId of ['equine', 'ruminant', 'canid_felid', 'swine_bear']) {
    const quad = byId.get(quadId);
    for (const foreId of ['leg_FL', 'leg_FR']) {
      const limb = quad.limbs.find((l) => l.id === foreId);
      assert.equal(limb.bendSign, 1, `${quadId}.${foreId} carpus bendSign must be +1`);
      assert.deepEqual(limb.poleLocal, [0, 0, 1]);
    }
    for (const hindId of ['leg_BL', 'leg_BR']) {
      const limb = quad.limbs.find((l) => l.id === hindId);
      assert.equal(limb.bendSign, -1, `${quadId}.${hindId} hock bendSign must be -1`);
      assert.deepEqual(limb.poleLocal, [0, 0, -1]);
    }
  }
});

test('rig_topologies.json covers all 10 legacy archetypes, 17 Rust clades, 26 legacy clades, and equine/ruminant/swine splits', () => {
  const validTopos = new Set(EXPECTED_TOPOLOGIES);

  for (const arch of legacyArchetypesDoc.archetypes) {
    const mapped = topologiesDoc.legacyArchetypeToTopologies[arch.id];
    assert.ok(Array.isArray(mapped) && mapped.length > 0, `missing mapping for archetype ${arch.id}`);
    for (const topoId of mapped) {
      assert.ok(validTopos.has(topoId), `invalid target topology ${topoId} for ${arch.id}`);
    }
  }

  for (const rustClade of EXPECTED_RUST_CLADES_17) {
    const mapped = topologiesDoc.rustCladeToTopology[rustClade];
    assert.ok(validTopos.has(mapped), `missing mapping for Rust clade ${rustClade}`);
  }

  for (const clade of legacyCladesDoc.clades) {
    const mapped = topologiesDoc.legacyCladeToTopology[clade.id];
    assert.ok(validTopos.has(mapped), `missing mapping for legacy 26-clade ${clade.id}`);
  }

  // Clade splits verified in forensics: equine != ruminant != swine_bear != avian != canid_felid
  assert.equal(topologiesDoc.speciesTopologyOverrides.horse, 'equine');
  assert.equal(topologiesDoc.speciesTopologyOverrides.donkey, 'equine');
  assert.equal(topologiesDoc.speciesTopologyOverrides.sheep, 'ruminant');
  assert.equal(topologiesDoc.speciesTopologyOverrides.cattle, 'ruminant');
  assert.equal(topologiesDoc.speciesTopologyOverrides.deer, 'ruminant');
  assert.equal(topologiesDoc.speciesTopologyOverrides.pig, 'swine_bear');
  assert.equal(topologiesDoc.speciesTopologyOverrides.bear, 'swine_bear');
  assert.equal(topologiesDoc.speciesTopologyOverrides.goose, 'avian');
  assert.equal(topologiesDoc.speciesTopologyOverrides.chicken, 'avian');
  assert.equal(topologiesDoc.speciesTopologyOverrides.duck, 'avian');
  assert.equal(topologiesDoc.speciesTopologyOverrides.wolf, 'canid_felid');
  assert.equal(topologiesDoc.speciesTopologyOverrides.cat, 'canid_felid');
});

test('joint_aliases.json enforces 20+5 humanoid rig, reciprocal mirrors, ROM keys, and anti-collapse guards', () => {
  assert.equal(aliasesDoc.schemaVersion, 2);
  assert.equal(aliasesDoc.humanoidCanonicalBones20.length, 20);
  assert.equal(aliasesDoc.humanoidFacialBones5.length, 5);
  assert.equal(aliasesDoc.humanoidStandardSockets9.length, 9);

  const jointsByName = new Map();
  for (const joint of aliasesDoc.canonicalJoints) {
    assert.equal(jointsByName.has(joint.canonicalName), false, `duplicate joint ${joint.canonicalName}`);
    jointsByName.set(joint.canonicalName, joint);
    assert.ok(
      Object.hasOwn(legacyRomDoc.joints, joint.romKey),
      `joint ${joint.canonicalName} references unknown romKey '${joint.romKey}'`
    );
  }

  // Every required bone on every topology must exist in canonicalJoints
  for (const topo of topologiesDoc.topologies) {
    for (const reqBone of topo.requiredBones) {
      assert.ok(
        jointsByName.has(reqBone),
        `topology ${topo.id} requiredBone '${reqBone}' missing from joint_aliases.json`
      );
    }
  }

  // Reciprocal bilateral mirrors
  for (const joint of aliasesDoc.canonicalJoints) {
    if (joint.mirrorPartner !== null) {
      const partner = jointsByName.get(joint.mirrorPartner);
      assert.ok(partner, `missing mirror partner ${joint.mirrorPartner} for ${joint.canonicalName}`);
      assert.equal(
        partner.mirrorPartner,
        joint.canonicalName,
        `asymmetric mirror link ${joint.canonicalName} <-> ${joint.mirrorPartner}`
      );
    }
  }

  // Quadruped fore/hind legs stay strictly separated across FL/FR/BL/BR
  for (const quadId of ['equine', 'ruminant', 'canid_felid', 'swine_bear']) {
    const scoped = aliasesDoc.topologyScopedAliases[quadId];
    assert.ok(scoped, `missing topologyScopedAliases for ${quadId}`);
    for (const [alias, target] of Object.entries(scoped)) {
      for (const rule of aliasesDoc.forbiddenCollapses) {
        if (!rule.appliesToTopologies.includes(quadId)) continue;
        const srcHit = rule.sourceAliases.some((s) => s.toLowerCase() === alias.toLowerCase());
        const dstHit = rule.forbiddenTargets.some((t) => t.toLowerCase() === target.toLowerCase());
        assert.equal(srcHit && dstHit, false, `forbidden collapse ${alias} -> ${target} on ${quadId}`);
      }
    }
  }

  // Saddle must never alias to seat
  assert.notEqual(aliasesDoc.anchorAliases.saddle, 'seat');
  assert.ok(
    aliasesDoc.disallowedAnchorAliases.some(
      (entry) => entry.alias === 'saddle' && entry.forbiddenTarget === 'seat'
    )
  );
});

test('layer_masks.json enforces 10-stage commit order, 7 core masks, and zero unguarded same-priority overlaps', () => {
  assert.equal(layersDoc.schemaVersion, 2);
  assert.equal(layersDoc.forbidPostConstraintBoneMutation, true);
  assert.equal(layersDoc.rejectSamePriorityReplaceOverlap, true);

  assert.equal(layersDoc.poseCommitOrder.length, EXPECTED_COMMIT_STAGES.length);
  const stageOrderById = new Map();
  layersDoc.poseCommitOrder.forEach((stage, index) => {
    assert.equal(stage.order, index + 1);
    assert.equal(stage.stageId, EXPECTED_COMMIT_STAGES[index]);
    assert.equal(stage.afterConstraintSolver, stage.order > 6);
    stageOrderById.set(stage.stageId, stage);
  });

  const layerById = new Map();
  for (const layer of layersDoc.layers) {
    assert.equal(layerById.has(layer.id), false, `duplicate layer ${layer.id}`);
    layerById.set(layer.id, layer);

    const stage = stageOrderById.get(layer.commitStage);
    assert.ok(stage, `unknown commitStage '${layer.commitStage}' on layer '${layer.id}'`);
    if (layer.afterConstraintWriteForbidden) {
      assert.equal(
        stage.afterConstraintSolver,
        false,
        `layer '${layer.id}' cannot execute after constraint solver`
      );
    }

    const excluded = new Set(layer.excludedBones);
    for (const [bone, weight] of Object.entries(layer.boneWeights)) {
      assert.ok(Number.isFinite(weight) && weight >= 0 && weight <= 1, `bad weight ${layer.id}.${bone}`);
      assert.equal(excluded.has(bone), false, `bone ${bone} both weighted and excluded in ${layer.id}`);
    }
  }

  for (const coreId of REQUIRED_CORE_LAYERS) {
    assert.ok(layerById.has(coreId), `missing required core layer '${coreId}'`);
  }

  // Face layer must be disjoint from solved IK limb/pelvis bones
  const ikBones = new Set(Object.keys(layerById.get('ik_contact_constraint').boneWeights));
  for (const faceBone of Object.keys(layerById.get('face_eye_expression').boneWeights)) {
    assert.equal(ikBones.has(faceBone), false, `face_eye_expression overlaps IK bone '${faceBone}'`);
  }

  // Same-priority replace layers with overlapping bones must declare symmetric mutual exclusion
  for (let i = 0; i < layersDoc.layers.length; i += 1) {
    for (let j = i + 1; j < layersDoc.layers.length; j += 1) {
      const a = layersDoc.layers[i];
      const b = layersDoc.layers[j];
      if (a.priority === b.priority && a.blendMode === 'replace' && b.blendMode === 'replace') {
        const overlap = Object.keys(a.boneWeights).filter((k) => Object.hasOwn(b.boneWeights, k));
        if (overlap.length > 0) {
          assert.ok(
            a.mutuallyExclusiveWith.includes(b.id) && b.mutuallyExclusiveWith.includes(a.id),
            `unguarded priority ${a.priority} replace conflict between ${a.id} and ${b.id}`
          );
        }
      }
    }
  }
});

test('activity_mapping.json separates species rest, quadruped gallops, and 11 humanoid weapon/magic combat sets', () => {
  assert.equal(activitiesDoc.schemaVersion, 2);
  assert.equal(activitiesDoc.forbidDisplayNameRouting, true);

  const validTopos = new Set(EXPECTED_TOPOLOGIES);
  const validLayers = new Set(layersDoc.layers.map((l) => l.id));
  const validJoints = new Set(aliasesDoc.canonicalJoints.map((j) => j.canonicalName));
  const actById = new Map();

  for (const rule of activitiesDoc.activities) {
    assert.equal(actById.has(rule.activityId), false, `duplicate activity ${rule.activityId}`);
    actById.set(rule.activityId, rule);
    assert.ok(rule.allowedTopologies.length > 0, `${rule.activityId} must allow >= 1 topology`);
    assert.ok(validLayers.has(rule.layerId), `${rule.activityId} references unknown layer ${rule.layerId}`);
    for (const sup of rule.suppressedLayers) {
      assert.ok(validLayers.has(sup), `${rule.activityId} suppresses unknown layer ${sup}`);
    }
    const allowedSet = new Set(rule.allowedTopologies);
    for (const topo of rule.allowedTopologies) {
      assert.ok(validTopos.has(topo), `${rule.activityId} references unknown topology ${topo}`);
    }
    for (const forbid of rule.forbiddenTopologies) {
      assert.ok(validTopos.has(forbid), `${rule.activityId} forbids unknown topology ${forbid}`);
      assert.equal(allowedSet.has(forbid), false, `${rule.activityId} both allows and forbids ${forbid}`);
    }
    for (const reqBone of rule.requiredBones) {
      assert.ok(validJoints.has(reqBone), `${rule.activityId} requires unknown bone ${reqBone}`);
    }
  }

  // Species-specific rest separation
  assert.deepEqual(actById.get('avian_tucked_rest').allowedTopologies, ['avian']);
  assert.deepEqual(actById.get('equine_standing_rest').allowedTopologies, ['equine']);
  assert.deepEqual(actById.get('ruminant_sternal_rest').allowedTopologies, ['ruminant']);
  assert.deepEqual(actById.get('canid_curled_rest').allowedTopologies, ['canid_felid']);

  // Independent collapse and death (death suppresses breathing and locomotion)
  assert.equal(actById.get('collapse_loss_of_support').category, 'collapse');
  assert.equal(actById.get('death_terminal').category, 'death');
  assert.ok(actById.get('death_terminal').suppressedLayers.includes('additive_breath_recoil'));
  assert.ok(actById.get('death_terminal').suppressedLayers.includes('base_locomotion'));

  // Quadruped gallop separation (transverse vs rotary)
  const transverse = actById.get('quadruped_gallop_transverse');
  const rotary = actById.get('quadruped_gallop_rotary');
  assert.deepEqual(transverse.gaitPhaseOffsets, { BL: 0, BR: 0.12, FL: 0.375, FR: 0.505 });
  assert.deepEqual(rotary.gaitPhaseOffsets, { BL: 0, BR: 0.095, FL: 0.46, FR: 0.56 });
  assert.ok(transverse.allowedTopologies.includes('ruminant'));
  assert.ok(transverse.allowedTopologies.includes('equine'));
  assert.deepEqual(rotary.allowedTopologies, ['canid_felid']);

  // All 11 required humanoid weapon x physical/magic combat activities
  for (const id of REQUIRED_HUMANOID_COMBAT_ACTIVITIES) {
    const rule = actById.get(id);
    assert.ok(rule, `missing humanoid combat activity '${id}'`);
    assert.deepEqual(rule.allowedTopologies, ['humanoid']);
    assert.equal(rule.requiresActionTimeline, true, `${id} must bind to ActionTimeline`);
    assert.ok(rule.combatKey, `${id} must define combatKey`);
    if (id.startsWith('magic_')) {
      assert.equal(rule.layerId, 'upper_combat_magic');
      assert.equal(rule.combatKey.delivery, 'magic');
      assert.equal(rule.combatKey.requiresMagicCapability, true);
    } else {
      assert.ok(['upper_combat_weapon', 'full_body_combat'].includes(rule.layerId));
      assert.equal(rule.combatKey.delivery, 'physical');
      assert.equal(rule.combatKey.requiresMagicCapability, false);
    }
  }

  // Legacy route resolution separates sleep and gallop cleanly by topology
  const sleepRoute = activitiesDoc.legacyActivityRoutes.find((r) => r.legacyName === 'sleep');
  assert.equal(sleepRoute.byTopology.avian, 'avian_tucked_rest');
  assert.equal(sleepRoute.byTopology.equine, 'equine_standing_rest');
  assert.equal(sleepRoute.byTopology.ruminant, 'ruminant_sternal_rest');
  assert.equal(sleepRoute.byTopology.canid_felid, 'canid_curled_rest');
  assert.equal(sleepRoute.byTopology.humanoid, 'humanoid_bed_sleep');

  const gallopRoute = activitiesDoc.legacyActivityRoutes.find((r) => r.legacyName === 'gallop_bound');
  assert.equal(gallopRoute.byTopology.equine, 'quadruped_gallop_transverse');
  assert.equal(gallopRoute.byTopology.ruminant, 'quadruped_gallop_transverse');
  assert.equal(gallopRoute.byTopology.canid_felid, 'quadruped_gallop_rotary');

  // Every approvedFallback and topology default must resolve cleanly
  for (const rule of activitiesDoc.activities) {
    if (rule.approvedFallback !== null) {
      assert.ok(actById.has(rule.approvedFallback), `unknown fallback ${rule.approvedFallback}`);
      assert.notEqual(rule.approvedFallback, rule.activityId);
    }
  }
  for (const topo of topologiesDoc.topologies) {
    assert.ok(actById.get(topo.defaultRestActivity)?.allowedTopologies.includes(topo.id));
    assert.ok(actById.get(topo.defaultGaitActivity)?.allowedTopologies.includes(topo.id));
  }
});

test('all 8 WP-AC01 write-locked files enforce zero middle-dot spacing and zero emoji hygiene', () => {
  const lockedFiles = [
    'data/motion_library/v2/rig_topologies.json',
    'data/motion_library/v2/joint_aliases.json',
    'data/motion_library/v2/layer_masks.json',
    'data/motion_library/v2/activity_mapping.json',
    'rust/seed_core/src/motion_v2/mod.rs',
    'rust/seed_core/src/motion_v2/types.rs',
    'rust/seed_core/src/lib.rs',
    'tests/motion-v2-schema.test.js',
  ];
  const badMiddleDot = ' \u00b7 ';
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const rel of lockedFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(content.includes(badMiddleDot), false, `disallowed middle-dot separator in ${rel}`);
    assert.equal(emojiRe.test(content), false, `disallowed emoji character in ${rel}`);
  }
});
