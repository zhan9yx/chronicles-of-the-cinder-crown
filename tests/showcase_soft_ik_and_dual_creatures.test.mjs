/**
 * @file tests/showcase_soft_ik_and_dual_creatures.test.mjs
 * Comprehensive verification suite for V06-SHOWCASE-SOFTIK-AND-DUAL-CREATURES:
 *   1. ShowcaseSoftIk 3D 2-Bone Soft-IK solver (<= 1 mm ground residual, 0 knee inversion
 *      across +X plantigrade & -X digitigrade/avian/elbow, >0.94*L exponential damping,
 *      >0.96*L pelvis drop, belly abduction clearance, ShowcaseSoftIkRig integration).
 *   2. 16 / 16 canonical ATTACK_STYLES parity in ExtendedCreatureCueDriver & CUE_SPEC_REGISTRY.
 *   3. Real catalog dual-variant creatures: all 319 legacy creatures exposed as
 *      styleVariants: { v1, v2 } (total 377 + 319 = 696 DUAL_VARIANT entries),
 *      LIVE_EXPRESSION stamped for standalone expressionSpec (>= 49 entries),
 *      zero lost triangles across all 3 legacy buckets (flat meshers, articulatedMonsterMesher,
 *      full-skeleton fam_*), zero `three` imports in legacyCreatureRetrofit.js, and
 *      AssetMuseumViewer v1 <-> v2 live switching with full controller re-binding.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  GROUND_TOLERANCE_M,
  PELVIS_DROP_TRIGGER_RATIO,
  SOFT_IK_SLACK_RATIO,
  SOFT_IK_START_RATIO,
  ShowcaseSoftIkRig,
  solveContacts,
  solveTwoBoneIk3D,
} from '../src/dev/showcase/ShowcaseSoftIk.js';
import {
  CANONICAL_ATTACK_STYLES,
  CUE_SPEC_REGISTRY,
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  attachLivingEyeController,
  loadMotionLibraryRules,
  clearMotionLibraryData,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import {
  CAPABILITY_FLAGS,
  classifyEntryCapabilities,
  hasLiveExpressionAdapter,
  isDualVariantAsset,
} from '../src/dev/showcase/PreviewCapabilities.js';
import {
  AssetMuseumViewer,
  convertHandleToThreeGroup,
  describeStyleVariantStatus,
  resolveStyleVariantEntry,
} from '../src/dev/assetViewerApp.js';
import { ExpressionSpecController } from '../src/dev/showcase/ExpressionSpecController.js';
import { StageActionBarController } from '../src/dev/showcase/StageActionBar.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeTwoBoneCreatureGroup({ isDigitigrade = false, withQuadLegs = false } = {}) {
  const root = new THREE.Group();
  root.name = 'root';
  const makeBone = (name, parent, x, y, z) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const pelvis = makeBone('pelvis', root, 0, 0.86, 0);
  const torso = makeBone('torso', pelvis, 0, 0.22, 0);
  const neck = makeBone('neck_0', torso, 0, 0.18, 0.04);
  const head = makeBone('head', neck, 0, 0.16, 0.04);
  makeBone('jaw', head, 0, -0.04, 0.06);

  const armLU = makeBone('arm_L_upper', torso, -0.24, 0.08, 0);
  makeBone('arm_L_lower', armLU, 0, -0.26, 0);
  const armRU = makeBone('arm_R_upper', torso, 0.24, 0.08, 0);
  makeBone('arm_R_lower', armRU, 0, -0.26, 0);

  const kz = isDigitigrade ? -0.04 : 0.04;
  if (withQuadLegs) {
    for (const [tag, x, z, lz] of [
      ['FL', -0.18, 0.24, 0.03],
      ['FR', 0.18, 0.24, 0.03],
      ['BL', -0.18, -0.24, -0.04],
      ['BR', 0.18, -0.24, -0.04],
    ]) {
      const parent = tag.startsWith('F') ? torso : pelvis;
      const py = tag.startsWith('F') ? -0.22 : 0;
      const u = makeBone(`leg_${tag}_upper`, parent, x, py, z);
      const l = makeBone(`leg_${tag}_lower`, u, 0, -0.43, lz);
      makeBone(`foot_${tag}`, l, 0, -0.43, -lz);
    }
  } else {
    const legLU = makeBone('leg_L_upper', pelvis, -0.14, 0, 0);
    const legLL = makeBone('leg_L_lower', legLU, 0, -0.43, kz);
    makeBone('foot_L', legLL, 0, -0.43, -kz);
    const legRU = makeBone('leg_R_upper', pelvis, 0.14, 0, 0);
    const legRL = makeBone('leg_R_lower', legRU, 0, -0.43, kz);
    makeBone('foot_R', legRL, 0, -0.43, -kz);
  }

  const wLS = makeBone('wing_L_shoulder', torso, -0.2, 0.06, -0.02);
  makeBone('wing_L_inner', wLS, -0.24, 0, 0);
  const wRS = makeBone('wing_R_shoulder', torso, 0.2, 0.06, -0.02);
  makeBone('wing_R_inner', wRS, 0.24, 0, 0);
  const tail0 = makeBone('tail_0', pelvis, 0, 0, -0.2);
  makeBone('tail_1', tail0, 0, 0, -0.22);
  makeBone('core', torso, 0, 0, 0);

  // Mesh covering exact [0..1.4] height so Box3 dimensions align with floor y=0
  const bodyGeo = new THREE.BoxGeometry(0.42, 1.4, 0.56);
  const bodyMesh = new THREE.Mesh(bodyGeo, new THREE.MeshBasicMaterial());
  bodyMesh.position.set(0, -0.38, 0);
  torso.add(bodyMesh);

  root.updateMatrixWorld(true);
  return root;
}

function makeFakeElement(tag = 'div') {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  return {
    tagName: tag.toUpperCase(),
    children: [],
    style: {},
    dataset: {},
    textContent: '',
    innerHTML: '',
    title: '',
    hidden: false,
    classList: {
      toggle(cls, force) {
        const next = force === undefined ? !classes.has(cls) : Boolean(force);
        if (next) classes.add(cls);
        else classes.delete(cls);
        return next;
      },
      contains(cls) {
        return classes.has(cls);
      },
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    removeAttribute(k) {
      attrs.delete(k);
    },
    addEventListener(evt, fn) {
      listeners.set(evt, fn);
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
    get childElementCount() {
      return this.children.length;
    },
    click() {
      if (typeof this.onclick === 'function') this.onclick();
      if (listeners.has('click')) listeners.get('click')();
    },
    remove() {},
  };
}

test('ShowcaseSoftIk: <= 1 mm ground residual, 0 knee inversion (+X/-X), >0.94*L exponential damping, >0.96*L pelvis drop, and belly abduction clearance', () => {
  assert.equal(GROUND_TOLERANCE_M, 0.001);
  assert.equal(SOFT_IK_START_RATIO, 0.94);
  assert.equal(SOFT_IK_SLACK_RATIO, 0.055);
  assert.equal(PELVIS_DROP_TRIGGER_RATIO, 0.96);

  const hip = { x: -0.14, y: 0.86, z: 0 };
  const knee = { x: -0.14, y: 0.43, z: 0.04 };
  const ankle = { x: -0.14, y: 0.0, z: 0 };
  const L = Math.hypot(0, -0.43, 0.04) + Math.hypot(0, -0.43, -0.04);

  // 1. Standard within-reach grounded target: <= 1 mm residual, +X plantigrade knee (>= 0), -X digitigrade hock (<= 0)
  const targetMid = { x: -0.14, y: 0.12, z: 0.10 };
  const plantigrade = solveTwoBoneIk3D(hip, knee, ankle, targetMid, { x: 0, y: 0, z: 1 }, {
    bendSign: 1,
    bellyRadius: 0.16,
    sideSign: -1,
  });
  assert.equal(plantigrade.ok, true);
  assert.ok(plantigrade.residualM <= GROUND_TOLERANCE_M, `residual=${plantigrade.residualM}`);
  assert.equal(plantigrade.poleAligned, true);
  assert.ok(plantigrade.lowerEuler.x >= 0, `plantigrade knee must stay >= 0 (+X), got ${plantigrade.lowerEuler.x}`);
  assert.ok(plantigrade.abductionRz < 0, 'left thigh (-1) must abduct outward (-Z) to clear belly');

  const digitigrade = solveTwoBoneIk3D(hip, knee, ankle, targetMid, { x: 0, y: 0, z: 1 }, {
    bendSign: -1,
    bellyRadius: 0.16,
    sideSign: 1,
  });
  assert.equal(digitigrade.ok, true);
  assert.ok(digitigrade.residualM <= GROUND_TOLERANCE_M);
  assert.equal(digitigrade.poleAligned, true);
  assert.ok(digitigrade.lowerEuler.x <= 0, `digitigrade/avian hock must stay <= 0 (-X), got ${digitigrade.lowerEuler.x}`);
  assert.ok(digitigrade.abductionRz > 0, 'right thigh (+1) must abduct outward (+Z) to clear belly');

  // 2. Exponential reach damping strictly active above 0.94 * L_total
  const dist95 = L * 0.955;
  const target95 = { x: hip.x, y: hip.y - dist95, z: 0 };
  const dampedRes = solveTwoBoneIk3D(hip, knee, ankle, target95, { x: 0, y: 0, z: 1 }, { bendSign: 1 });
  assert.equal(dampedRes.softDamped, true, 'must trigger Soft-IK exponential damping above 0.94 * L');
  assert.ok(dampedRes.effectiveDistM < dampedRes.rawDistM, 'soft-damped reach must stay strictly below raw extension');
  assert.ok(dampedRes.effectiveDistM > L * 0.94 && dampedRes.effectiveDistM < L * 0.998);
  assert.ok(dampedRes.residualM <= GROUND_TOLERANCE_M);
  assert.equal(dampedRes.pelvisDropM, 0, 'below 0.96 * L must not drop pelvis');

  // 3. Automatic pelvis drop strictly active above 0.96 * L_total
  const dist98 = L * 0.985;
  const target98 = { x: hip.x, y: hip.y - dist98, z: 0 };
  const dropRes = solveTwoBoneIk3D(hip, knee, ankle, target98, { x: 0, y: 0, z: 1 }, { bendSign: 1 });
  assert.equal(dropRes.softDamped, true);
  assert.ok(dropRes.pelvisDropM > 0, `above 0.96 * L must trigger pelvis drop (got ${dropRes.pelvisDropM})`);
  assert.ok(Math.abs(dropRes.pelvisDropM - (dist98 - 0.96 * L)) < 1e-6);
  assert.ok(dropRes.residualM <= GROUND_TOLERANCE_M);

  // 4. Multi-contact solveContacts applies pelvis drop to pose and keeps residual <= 1 mm
  const pose = {
    boneOffsets: { pelvis: { x: 0, y: 0, z: 0 } },
    boneRotations: { leg_L_upper: { x: 0, y: 0, z: 0 }, leg_L_lower: { x: 0, y: 0, z: 0 }, foot_L: { x: 0, y: 0, z: 0 } },
  };
  const batch = solveContacts(
    pose,
    [{ id: 'L', grounded: true, hipPos: hip, targetPos: target98, upperLen: L * 0.5, lowerLen: L * 0.5, reachM: L }],
    1,
    L
  );
  assert.equal(batch.ok, true);
  assert.ok(batch.maxErrorM <= GROUND_TOLERANCE_M);
  assert.ok(batch.pelvisDropM > 0);
  assert.ok(pose.boneOffsets.pelvis.y < 0);

  // 5. ShowcaseSoftIkRig on both plantigrade biped (+X) and quadruped/avian (-X) rigs
  const bipedGroup = makeTwoBoneCreatureGroup({ isDigitigrade: false });
  const bipedIk = new ShowcaseSoftIkRig(bipedGroup, { entry: { id: 'humanoid_guard', motionProfile: { archetype: 'biped' } } });
  assert.equal(bipedIk.legChains.length, 2);
  assert.equal(bipedIk.armChains.length, 2);
  assert.equal(bipedIk.legChains[0].bendSign, 1);

  // Force an inverted knee & inverted elbow before Soft-IK runs -> must zero out both!
  bipedGroup.getObjectByName('leg_L_lower').rotation.x = -0.85;
  bipedGroup.getObjectByName('arm_L_lower').rotation.x = 0.72;
  const repBiped = bipedIk.applySoftIk(bipedGroup, 0.25, 'walk', 0.016, 0);
  assert.equal(repBiped.ok, true);
  assert.equal(repBiped.kneeInversions, 0);
  assert.ok(repBiped.maxGroundResidualM <= GROUND_TOLERANCE_M);
  assert.ok(bipedGroup.getObjectByName('leg_L_lower').rotation.x >= 0);
  assert.ok(bipedGroup.getObjectByName('arm_L_lower').rotation.x <= 0);
  bipedIk.dispose();

  const avianGroup = makeTwoBoneCreatureGroup({ isDigitigrade: true });
  const avianIk = new ShowcaseSoftIkRig(avianGroup, { entry: { id: 'c4_wildlife_sparrow', motionProfile: { archetype: 'avian_winged' } } });
  assert.equal(avianIk.legChains[0].bendSign, -1);
  avianGroup.getObjectByName('leg_L_lower').rotation.x = 0.9;
  const repAvian = avianIk.applySoftIk(avianGroup, 0.3, 'walk', 0.016, 0);
  assert.equal(repAvian.ok, true);
  assert.equal(repAvian.kneeInversions, 0);
  assert.ok(avianGroup.getObjectByName('leg_L_lower').rotation.x <= 0);
  avianIk.dispose();

  const quadGroup = makeTwoBoneCreatureGroup({ withQuadLegs: true });
  const quadIk = new ShowcaseSoftIkRig(quadGroup, { entry: { id: 'c4_wildlife_deer', motionProfile: { archetype: 'quadruped' } } });
  assert.equal(quadIk.legChains.length, 4);
  const repQuad = quadIk.applySoftIk(quadGroup, 0.4, 'walk', 0.016, 0);
  assert.equal(repQuad.ok, true);
  assert.equal(repQuad.kneeInversions, 0);
  assert.ok(repQuad.maxGroundResidualM <= GROUND_TOLERANCE_M);
  quadIk.dispose();
});

test('All 16 / 16 canonical ATTACK_STYLES exist in ExtendedCreatureCueDriver & CUE_SPEC_REGISTRY and articulate cleanly', () => {
  const dnaStyles = Object.keys(ATTACK_STYLES);
  assert.equal(dnaStyles.length, 16);
  assert.deepEqual([...CANONICAL_ATTACK_STYLES], dnaStyles);

  // Verify the 6 newly added canonical styles + all 16 total
  for (const style of [
    'horn_butt',
    'hoof_kick',
    'spider_fang_stab',
    'slime_body_slam',
    'club_overhead',
    'shield_bash',
    ...dnaStyles,
  ]) {
    assert.ok(CUE_SPEC_REGISTRY[style], `Missing canonical attack style ${style} in CUE_SPEC_REGISTRY`);
    assert.equal(CUE_SPEC_REGISTRY[style].category, 'combat');
  }

  // Test every single one of the 16 styles on both biped & quadruped Three.js rigs
  const quadGroup = makeTwoBoneCreatureGroup({ withQuadLegs: true });
  const bipedGroup = makeTwoBoneCreatureGroup({ isDigitigrade: false });
  const cfQ = new CreaturePoseCrossfader(quadGroup, 0.22);
  const cfB = new CreaturePoseCrossfader(bipedGroup, 0.22);
  const drvQ = new ExtendedCreatureCueDriver(quadGroup, cfQ, { entry: { id: 'test_quad_beast' } });
  const drvB = new ExtendedCreatureCueDriver(bipedGroup, cfB, { entry: { id: 'test_biped_hero' } });
  const stabQ = new ShowcaseAnatomicalStabilizer(quadGroup, { entry: { id: 'test_quad_beast' } });
  const stabB = new ShowcaseAnatomicalStabilizer(bipedGroup, { entry: { id: 'test_biped_hero' } });
  const ikQ = new ShowcaseSoftIkRig(quadGroup, { entry: { id: 'test_quad_beast' } });
  const ikB = new ShowcaseSoftIkRig(bipedGroup, { entry: { id: 'test_biped_hero' } });

  for (const style of dnaStyles) {
    assert.equal(drvQ.apply(style, 0.45), true, `Quadruped driver failed to apply ${style}`);
    stabQ.stabilize(style, 0.016, 0.45);
    const rq = ikQ.applySoftIk(quadGroup, 0.45, style, 0.016, 0);
    assert.equal(rq.kneeInversions, 0, `Quadruped ${style} had knee inversion`);

    assert.equal(drvB.apply(style, 0.45), true, `Biped driver failed to apply ${style}`);
    stabB.stabilize(style, 0.016, 0.45);
    const rb = ikB.applySoftIk(bipedGroup, 0.45, style, 0.016, 0);
    assert.equal(rb.kneeInversions, 0, `Biped ${style} had knee inversion`);
  }

  ikQ.dispose();
  ikB.dispose();
  stabQ.dispose();
  stabB.dispose();
  drvQ.dispose();
  drvB.dispose();
  cfQ.dispose();
  cfB.dispose();
});

test('Real catalog: all 319 legacy creatures expose styleVariants.v1/v2, DUAL_VARIANT === 696 (377 + 319), LIVE_EXPRESSION >= 49', async () => {
  let dualTotal = 0;
  let dualBuildings = 0;
  let dualCreatures = 0;
  let liveExpressionCount = 0;
  let sightedLegacyCount = 0;
  let eyelessLegacyCount = 0;
  const invalidExprSpecs = [];
  let mossbackBearIsDualVariant = false;
  let mossbackBearTrophy = null;

  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries || []) {
      const cap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO: true });
      if (rec.packId === 'pack_c6_mh_monster_ecology_parts') {
        if (entry.id === 'c6_mhe_mossback_bear') {
          mossbackBearIsDualVariant = Boolean(cap.flags & CAPABILITY_FLAGS.DUAL_VARIANT)
            && entry.styleVariants?.v2?.isLegacyRetrofitted === true;
        } else if (entry.id === 'c6_mhe_part_mossback_bear') {
          mossbackBearTrophy = entry;
        }
      }
      if ((cap.flags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0) {
        liveExpressionCount += 1;
      }
      if ((cap.flags & CAPABILITY_FLAGS.DUAL_VARIANT) !== 0) {
        dualTotal += 1;
        assert.ok(entry.styleVariants?.v1 && entry.styleVariants?.v2, `${entry.id} DUAL_VARIANT must have v1 & v2`);
        if (entry.styleVariants.v2.isLegacyRetrofitted) {
          dualCreatures += 1;
          const v1 = entry.styleVariants.v1;
          const v2 = entry.styleVariants.v2;
          assert.equal(entry.defaultStyleVariant, 'v1');
          assert.equal(entry.hasDualVariant, true);
          assert.equal(entry.variantB, v2);
          assert.ok(entry.budgetVariant, `${entry.id} must preserve budgetVariant for backward compatibility`);
          assert.equal(Object.isFrozen(entry.styleVariants), true);
          assert.equal(Object.isFrozen(v1), true);
          assert.equal(Object.isFrozen(v2), true);
          assert.ok(v2.motionProfile && v2.motionProfile.archetype, `${entry.id} v2 missing motionProfile`);
          assert.ok(v2.motionFit, `${entry.id} v2 missing motionFit`);
          assert.ok(Array.isArray(v2.availableActions) && v2.availableActions.length >= 5, `${entry.id} v2 missing availableActions`);
          assert.ok(v2.expressionSpec, `${entry.id} v2 missing expressionSpec`);
          const exprCheck = validateExpressionSpec(v2.expressionSpec);
          if (!exprCheck.ok) invalidExprSpecs.push({ id: entry.id, errors: exprCheck.errors });
          assert.equal(hasLiveExpressionAdapter(v2), true, `${entry.id} v2 must pass hasLiveExpressionAdapter`);
          if (v2.eyeless) {
            eyelessLegacyCount += 1;
            assert.equal(v2.eyeSockets.length, 0, `${entry.id} eyeless v2 must have 0 eyeSockets`);
          } else {
            sightedLegacyCount += 1;
            assert.ok(Array.isArray(v2.eyeSockets) && v2.eyeSockets.length > 0, `${entry.id} v2 missing eyeSockets`);
          }
        } else {
          dualBuildings += 1;
        }
      }
    }
  }

  assert.equal(mossbackBearIsDualVariant, true, 'The mossback bear keeps both creature styles');
  assert.equal(mossbackBearTrophy?.category, 'relic');
  assert.ok(!mossbackBearTrophy.styleVariants?.v2?.isLegacyRetrofitted, 'The mossback bear trophy stays out of creature retrofits');
  assert.equal(dualBuildings, 377, `Expected 377 dual-variant buildings, got ${dualBuildings}`);
  assert.equal(dualCreatures, 319, `Expected 319 dual-variant legacy creatures, got ${dualCreatures}`);
  assert.equal(dualTotal, 696, `Expected 377 + 319 = 696 DUAL_VARIANT entries, got ${dualTotal}`);
  assert.equal(sightedLegacyCount + eyelessLegacyCount, 319);
  assert.equal(eyelessLegacyCount, 8, 'All 8 biologically eyeless creatures stay strictly eyeless');
  assert.deepEqual(invalidExprSpecs, [], 'Every v2 expressionSpec must pass FacialExpressionContract validation');
  assert.ok(liveExpressionCount >= 49, `Expected LIVE_EXPRESSION >= 49 across catalog, got ${liveExpressionCount}`);

  // hasExpressionSpec boolean flag also stamps LIVE_EXPRESSION without touching getters
  const flagCap = classifyEntryCapabilities('pack_c2_fauna_natural_wildlife', {
    id: 'synthetic_expr_creature',
    category: 'fauna',
    hasExpressionSpec: true,
  });
  assert.equal((flagCap.flags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0, true);
  let getterFired = 0;
  const getterTrap = { id: 'trapped_creature', category: 'fauna' };
  Object.defineProperty(getterTrap, 'expressionSpec', {
    enumerable: true,
    get() {
      getterFired += 1;
      return { presets: { neutral: {} } };
    },
  });
  assert.equal(hasLiveExpressionAdapter(getterTrap), false);
  assert.equal(getterFired, 0, 'hasLiveExpressionAdapter must never invoke expressionSpec getters');
});

test('Representative v2 legacy creatures from all 3 buckets & meshers build rigged bones, animate cleanly, lose 0 triangles, and mount Soft-IK + eyes + expressions', async () => {
  await loadMotionLibraryRules('./data/motion_library');

  // Representative fixtures spanning every bucket & mesher:
  //   - Flat unrigged: ambientFauna (c10_amb_*), mhVoxelMesher (c6_mhe_*),
  //     voxelRanchMesher (c8_ranch_*), voxelSlowLifeMesher (c7_life_*),
  //     c2_fauna_* (bird & frog), c2_pet_* (quadruped), c4_mf_mon_* (Three-style mesh children)
  //   - Named-group articulatedMonsterMesher: c2_mon_colonial_living_plate_armor, c2_mon_petrifying_crest_cockatrice
  //   - Full-skeleton: c4_wildlife_deer, cfam_goblin_elite_hierarchy, cfam_slime_mire_gel
  //   - Eyeless: c7_life_blind_cave_whitefish
  const targetFixtures = [
    { packId: 'pack_c10_ambient_wildlife_and_critters', id: 'c10_amb_meadow_hedgehog', bucket: 'spatial_partitioned' },
    { packId: 'pack_c10_ambient_wildlife_and_critters', id: 'c10_amb_stream_red_koi', bucket: 'spatial_partitioned' },
    { packId: 'pack_c6_mh_monster_ecology_parts', id: 'c6_mhe_redscale_wyvern', bucket: 'spatial_partitioned' },
    { packId: 'pack_c8_ranch_livestock_pets_and_coops', id: 'c8_rnch_holstein_dairy_cow', bucket: 'spatial_partitioned' },
    { packId: 'pack_c7_seasonal_crops_orchards_fish', id: 'c7_life_redspot_brook_trout', bucket: 'spatial_partitioned' },
    { packId: 'pack_c7_seasonal_crops_orchards_fish', id: 'c7_life_blind_cave_whitefish', bucket: 'spatial_partitioned', eyeless: true },
    { packId: 'pack_c2_fauna_natural_wildlife', id: 'c2_fauna_tree_sparrow', bucket: 'spatial_partitioned' },
    { packId: 'pack_c4_culture_mistfen_spore_alchemists_market', id: 'c4_mf_mon_lantern_spore_mire_toad', bucket: 'spatial_partitioned' },
    { packId: 'pack_c2_monsters_isekai_ecology', id: 'c2_mon_colonial_living_plate_armor', bucket: 'named_group_articulated' },
    { packId: 'pack_c2_monsters_isekai_ecology', id: 'c2_mon_petrifying_crest_cockatrice', bucket: 'named_group_articulated' },
    { packId: 'pack_fauna_creature_families_wildlife', id: 'c4_wildlife_deer', bucket: 'full_skeleton' },
    { packId: 'pack_fauna_creature_families_core', id: 'cfam_goblin_elite_hierarchy', bucket: 'full_skeleton' },
    { packId: 'pack_fauna_creature_families_core', id: 'cfam_slime_mire_gel', bucket: 'full_skeleton', headlessSlime: true },
  ];

  const packById = new Map(packSources().map((r) => [r.packId, r]));
  const loadedPacks = new Map();

  for (const fx of targetFixtures) {
    let pack = loadedPacks.get(fx.packId);
    if (!pack) {
      pack = await readDescriptor(packById.get(fx.packId));
      loadedPacks.set(fx.packId, pack);
    }
    const entry = fx.id
      ? pack.entries.find((e) => e.id === fx.id)
      : pack.entries.find((e) => e.styleVariants?.v2?.isLegacyRetrofitted && e.id.startsWith(fx.prefix || ''));
    assert.ok(entry, `Missing fixture ${fx.id || fx.packId}`);
    assert.ok(entry.styleVariants?.v1 && entry.styleVariants?.v2);

    const v2 = entry.styleVariants.v2;
    const rawBaseHandle = entry.budgetVariant.buildVisual({ lodLevel: 1 });
    const rawCv = convertHandleToThreeGroup(rawBaseHandle, false, 1, entry.budgetVariant);
    const origTris = rawCv.stats.totalTriangles;
    rawCv.dispose();
    rawBaseHandle.dispose?.();

    const h2 = v2.buildVisual({ lodLevel: 1 });
    const cv2 = convertHandleToThreeGroup(h2, false, 1, v2);
    try {
      assert.equal(h2.retrofitBucket, fx.bucket, `${entry.id} expected bucket ${fx.bucket}`);
      assert.equal(typeof h2.animate, 'function', `${entry.id} v2 must expose animate()`);
      assert.ok(h2.bones && Object.keys(h2.bones).length >= 3, `${entry.id} v2 must expose normalized bones`);

      // Zero lost triangles compared to original untouched legacy visual!
      if (h2.triangleStats) {
        assert.equal(h2.triangleStats.lostTriangles, 0, `${entry.id} v2 lost triangles`);
        assert.equal(h2.triangleStats.outputTriangles, h2.triangleStats.inputTriangles);
      }
      assert.equal(
        cv2.stats.totalTriangles,
        origTris,
        `${entry.id} v2 converted triangles (${cv2.stats.totalTriangles}) must exactly match legacy original (${origTris})`
      );

      // Drive animation (both signatures) + ExtendedCreatureCueDriver + Stabilizer + Soft-IK + Eyes + Expressions
      const cf = new CreaturePoseCrossfader(cv2.group, 0.22);
      const stab = new ShowcaseAnatomicalStabilizer(cv2.group, { entry: v2, handle: h2 });
      const ik = new ShowcaseSoftIkRig(cv2.group, { entry: v2, handle: h2 });
      const drv = new ExtendedCreatureCueDriver(cv2.group, cf, { entry: v2, handle: h2 });
      const expr = new ExpressionSpecController({ entry: v2, handle: h2, converted: cv2 });
      const eyes = attachLivingEyeController(cv2.group, { entry: v2, handle: h2 });

      assert.equal(expr.isSupported(), true, `${entry.id} v2 must support ExpressionSpecController`);
      if (fx.eyeless || fx.headlessSlime) {
        assert.equal(eyes.mounted, false, `${entry.id} eyeless/headless-slime creature must mount 0 eyes`);
      } else {
        assert.equal(eyes.mounted, true, `${entry.id} sighted v2 creature must mount Option B eyes`);
      }

      h2.animate(0.35, 'walk');
      h2.animate('attack', 0.4);
      stab.stabilize('walk', 0.016, 0.35);
      const ikRep = ik.applySoftIk(cv2.group, 0.35, 'walk', 0.016, 0);
      assert.equal(ikRep.kneeInversions, 0, `${entry.id} v2 must have 0 knee inversions`);
      assert.ok(ikRep.maxGroundResidualM <= GROUND_TOLERANCE_M, `${entry.id} v2 residual ${ikRep.maxGroundResidualM}`);

      eyes.dispose();
      expr.dispose();
      drv.dispose();
      ik.dispose();
      stab.dispose();
      cf.dispose();
    } finally {
      cv2.dispose();
      h2.dispose?.();
    }
  }

  clearMotionLibraryData();
});

test('AssetMuseumViewer switches seamlessly between v1 (主风格) and v2 (风格变体) on dual-variant creatures with full controller re-binding', async (t) => {
  const rec = packSources().find((p) => p.packId === 'pack_c2_fauna_natural_wildlife');
  const pack = await readDescriptor(rec);
  const sparrow = pack.entries.find((e) => e.id === 'c2_fauna_tree_sparrow');
  assert.ok(sparrow?.styleVariants?.v1 && sparrow?.styleVariants?.v2);

  assert.equal(resolveStyleVariantEntry(sparrow, 'v1'), sparrow.styleVariants.v1);
  assert.equal(resolveStyleVariantEntry(sparrow, 'v2'), sparrow.styleVariants.v2);
  assert.equal(describeStyleVariantStatus(sparrow, 'v1').detailLabel, '主风格');
  assert.equal(describeStyleVariantStatus(sparrow, 'v2').detailLabel, '风格变体');

  const elements = new Map([
    ['preview-controls', makeFakeElement('div')],
    ['style-variant-bar', makeFakeElement('div')],
    ['style-variant-toggle', makeFakeElement('div')],
    ['btn-style-v1', makeFakeElement('button')],
    ['btn-style-v2', makeFakeElement('button')],
    ['style-variant-pill', makeFakeElement('span')],
    ['expression-spec-bar', makeFakeElement('div')],
    ['expression-spec-chips', makeFakeElement('div')],
  ]);
  const origDoc = globalThis.document;
  globalThis.document = {
    getElementById: (id) => elements.get(id) || null,
    createElement: (tag) => makeFakeElement(tag),
    querySelectorAll: () => [],
  };

  const item = {
    entry: sparrow,
    packId: rec.packId,
    domain: 'fauna',
    pack,
    manifestRec: rec,
    _hydrated: true,
    hasDualVariant: true,
    capabilityFlags: CAPABILITY_FLAGS.DUAL_VARIANT | CAPABILITY_FLAGS.ANIMATED_RIG | CAPABILITY_FLAGS.LIVE_EXPRESSION,
  };
  assert.equal(isDualVariantAsset(item), true);

  const stageBar = new StageActionBarController();
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    currentItem: item,
    activeStyleVariant: 'v1',
    currentLod: 1,
    wireframe: false,
    lightPresetIdx: 0,
    paused: false,
    autoSpin: false,
    _isHidden: false,
    _contextLost: false,
    _selectionToken: 1,
    turntableGroup: new THREE.Group(),
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    target: new THREE.Vector3(),
    hemiLight: new THREE.HemisphereLight(),
    sunLight: new THREE.DirectionalLight(),
    rimLight: new THREE.DirectionalLight(),
    renderer: { toneMappingExposure: 1, render() {} },
    stageActionBar: stageBar,
    _syncUrlState() {},
    _renderInspectorPanel() {},
    _updateRowTierBadge() {},
    _updateV2CoveragePill() {},
    requestRender() {},
    _drawView() {},
    _hasContinuousAnimation() {
      return false;
    },
  });
  viewer.scene.background = new THREE.Color(0xcce8fd);

  t.after(() => {
    viewer._clearActiveVisual(true);
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  });

  // Render v1 (主风格)
  const okV1 = await viewer._renderHydratedEntry(item, 1);
  assert.equal(okV1, true);
  assert.equal(viewer.activeStyleVariant, 'v1');
  assert.ok(viewer._softIkRig instanceof ShowcaseSoftIkRig);
  assert.ok(viewer._creatureCueDriver instanceof ExtendedCreatureCueDriver);
  assert.ok(viewer._expressionSpecController instanceof ExpressionSpecController);
  assert.ok(viewer._livingEyeController);
  assert.equal(elements.get('style-variant-bar').hidden, false);
  assert.equal(elements.get('btn-style-v1').getAttribute('aria-pressed'), 'true');
  const v1SoftIk = viewer._softIkRig;
  const v1Eyes = viewer._livingEyeController;

  // Tick frame on v1
  viewer.lastTick = performance.now() - 32;
  viewer._tick();
  assert.ok(viewer._softIkRig.lastReport && viewer._softIkRig.lastReport.kneeInversions === 0);

  // Switch seamlessly to v2 (风格变体 retrofitted legacy creature)
  const swapRes = await viewer.setStyleVariant('v2');
  assert.equal(swapRes.ok, true);
  assert.equal(swapRes.variant, 'v2');
  assert.equal(viewer.activeBuiltHandle.isLegacyRetrofitted, true);
  assert.ok(viewer._softIkRig instanceof ShowcaseSoftIkRig);
  assert.notEqual(viewer._softIkRig, v1SoftIk, 'Soft-IK rig must be freshly re-bound on variant switch');
  assert.notEqual(viewer._livingEyeController, v1Eyes, 'LivingEyeController must be freshly re-bound on variant switch');
  assert.equal(v1SoftIk._disposed, true, 'Previous v1 Soft-IK rig must be cleanly disposed');
  assert.ok(viewer._expressionSpecController?.isSupported());
  assert.equal(viewer._livingEyeController?.mounted, true);
  assert.equal(elements.get('btn-style-v2').getAttribute('aria-pressed'), 'true');

  // Tick frame on v2
  viewer.lastTick = performance.now() - 32;
  viewer._tick();
  assert.ok(viewer._softIkRig.lastReport && viewer._softIkRig.lastReport.kneeInversions === 0);

  // Switch back to v1 cleanly
  const backRes = await viewer.setStyleVariant('v1');
  assert.equal(backRes.ok, true);
  assert.equal(backRes.variant, 'v1');
  assert.notEqual(viewer.activeBuiltHandle.isLegacyRetrofitted, true);
});

test('Zero three imports in src/content/packs/legacyCreatureRetrofit.js & phase2Wire.js, and strict character hygiene across all touched files', () => {
  const packFiles = [
    'src/content/packs/legacyCreatureRetrofit.js',
    'src/content/packs/phase2Wire.js',
  ];
  const threeImportRe = /\bfrom\s+['"]three['"]|\bimport\s*\(\s*['"]three['"]\s*\)|\brequire\s*\(\s*['"]three['"]\s*\)/;
  for (const rel of packFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(threeImportRe.test(src), false, `${rel} must have ZERO three imports`);
  }

  const allTouchedFiles = [
    'src/dev/showcase/ShowcaseSoftIk.js',
    'src/dev/showcase/Turn24ShowcaseExtensions.js',
    'src/dev/showcase/PreviewCapabilities.js',
    'src/dev/assetViewerApp.js',
    'src/content/packs/legacyCreatureRetrofit.js',
    'src/content/packs/phase2Wire.js',
    'tests/showcase_soft_ik_and_dual_creatures.test.mjs',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of allTouchedFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middle-dot in ${rel}`);
    assert.equal(emojiRe.test(src), false, `Forbidden emoji in ${rel}`);
  }
});
