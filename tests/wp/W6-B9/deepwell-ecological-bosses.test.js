/**
 * @file tests/wp/W6-B9/deepwell-ecological-bosses.test.js
 * Automated verification suite for Wave 6 Track B Round B5 — W6-B9:
 *   1. Re-architecture of the 3 Deepwell Ecological Floor Bosses (`钟背猪` / `玻璃鳐` / `搬山蟹`)
 *      aligned with `src/i18n/lexicon.js` (`resolveTerm`).
 *   2. Bespoke 3D micro-voxel anatomical part meshes & joint kinematics for all 3 ecological bosses.
 *   3. Authentic ecological combat mechanics (boar barrier-breaking charge, CON-save bell concussion
 *      with falling ceiling rubble cover, 50% HP frenzy haste; glassray water-skim wing cleave,
 *      stone-pillar-shadow-occluded refraction beam, salt-spine tail sweep; ridge crab siege-claw
 *      fissure slam, retracted-shell lateral bulldozer, brine-foam lane denial & breakable dorsal
 *      stone temple pedestal armor reduction).
 *   4. Multi-layer Deepwell progression (Floors 1 -> 2 -> 3) + safe-zone rest points (campfire supply,
 *      elevator anchor, safe vestibule) + legacy defeated boss ID read-only save compatibility.
 *   5. Zero errors & zero warnings under `scripts/engineering/check-copy-and-ip.mjs --strict src/dungeons`,
 *      plus zero smooth Three.js primitives and zero text hygiene violations.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { LEXICON_LEGACY_ALIASES, resolveTerm } from '../../../src/i18n/index.js';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ANCIENT_LABYRINTH_RELIC_TREASURES,
  DungeonMechanismController,
  EXOTIC_COMPANIONS,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  createLabyrinthTrapInstanceDef,
} from '../../../src/dungeons/InteractivePuzzlesAndTraps.js';
import {
  AincradSeededRNG,
  DeepwellSeededRNG,
  DEEPWELL_ECOLOGICAL_BOSS_IDS,
  DEEPWELL_THREE_LAYER_BOSS_PROGRESSION,
  LABYRINTH_BOSS_CATALOG,
  LABYRINTH_BOSS_LIST,
  LABYRINTH_ROOM_SPECS,
  LABYRINTH_ROOM_TYPES,
  LabyrinthInstanceController3D,
  ProceduralAincradLabyrinth3D,
  ProceduralDeepwellLabyrinth3D,
  animateLabyrinthBoss3D,
  awakenLabyrinthBossPhase2,
  breakRidgeCrabDorsalPedestal3D,
  buildLabyrinthBoss3DMesh,
  normalizeLegacyDefeatedBossIds,
  resolveDeepwellBossId,
  resolveDeepwellBossSkillAction,
} from '../../../src/dungeons/ProceduralAincradLabyrinth3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function countGroupMeshGeometryStats(rootGroup) {
  rootGroup.updateMatrixWorld(true);
  let meshCount = 0;
  let totalVertices = 0;
  const box = new THREE.Box3();
  rootGroup.traverse((node) => {
    if (!node.isMesh || !node.geometry) return;
    meshCount += 1;
    const posAttr = node.geometry.getAttribute('position');
    if (posAttr) totalVertices += posAttr.count;
    if (!node.userData?.isVfxOverlay && node.visible) {
      box.expandByObject(node);
    }
  });
  return { meshCount, totalVertices, box };
}

describe('W6-B9 | Backward-Compatible Exports & Strict Copy/IP Gate on src/dungeons', () => {
  it('passes check-copy-and-ip.mjs --strict src/dungeons with 0 errors and 0 warnings, plus text & geometry hygiene', () => {
    const rawJson = execFileSync(
      process.execPath,
      [
        path.join(REPO_ROOT, 'scripts/engineering/check-copy-and-ip.mjs'),
        '--strict',
        '--json',
        'src/dungeons',
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const report = JSON.parse(rawJson);
    assert.equal(report.filesScanned, 2);
    assert.equal(report.errorCount, 0, `Expected 0 IP/copy errors, got: ${JSON.stringify(report.issues)}`);
    assert.equal(report.warnCount, 0, `Expected 0 IP/copy warnings, got: ${JSON.stringify(report.issues)}`);

    for (const rel of [
      'src/dungeons/ProceduralAincradLabyrinth3D.js',
      'src/dungeons/InteractivePuzzlesAndTraps.js',
      'tests/wp/W6-B9/deepwell-ecological-bosses.test.js',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
      const smoothCheck = validateNoSmoothPrimitives(content, rel);
      const textCheck = validateTextHygiene(content, rel);
      assert.equal(smoothCheck.ok, true, `${rel} smooth primitive check failed: ${JSON.stringify(smoothCheck.errors)}`);
      assert.equal(textCheck.ok, true, `${rel} text hygiene check failed: ${JSON.stringify(textCheck.errors)}`);
    }
  });

  it('preserves backward-compatible exported class aliases and cleanses InteractivePuzzlesAndTraps lore & companions', () => {
    assert.equal(ProceduralDeepwellLabyrinth3D, ProceduralAincradLabyrinth3D);
    assert.equal(DeepwellSeededRNG, AincradSeededRNG);
    assert.equal(ProceduralDeepwellLabyrinth3D.prototype instanceof LabyrinthInstanceController3D, true);

    const rngA = new DeepwellSeededRNG('deepwell-seed-42');
    const rngB = new AincradSeededRNG('deepwell-seed-42');
    assert.equal(rngA.next(), rngB.next());

    // Verify InteractivePuzzlesAndTraps lexicon alignment (Saltlamp, Clifferry Folk, Clifferry, Veinsilver, Otto Renn)
    const exoticList = Array.isArray(EXOTIC_COMPANIONS) ? EXOTIC_COMPANIONS : Object.values(EXOTIC_COMPANIONS);
    const zeth = exoticList.find((c) => c.id === 'zeth_astralwind');
    assert.ok(zeth);
    assert.equal(zeth.raceLabel, resolveTerm('race.clifferry_folk'));
    assert.equal(zeth.bio.includes(resolveTerm('city.clifferry')), true);

    const velna = exoticList.find((c) => c.id === 'velna_duskwhisper');
    assert.ok(velna);
    assert.equal(
      velna.recruitmentOptions.some((o) => String(o.reply || '').includes(resolveTerm('city.saltlamp'))),
      true
    );

    const veinsilverCog = ANCIENT_LABYRINTH_RELIC_TREASURES.find(
      (r) => r.id === 'relic_dwarven_mithril_cog_core'
    );
    assert.ok(veinsilverCog);
    assert.equal(veinsilverCog.nameZh.includes(resolveTerm('material.veinsilver')), true);

    const hearthDef = createLabyrinthTrapInstanceDef(
      'subterranean_cottage_hearth_stewpot_station',
      'test_deepwell_hearth_1',
      { x: 0, y: 0, z: 0 }
    );
    assert.equal(hearthDef.mantelpieceJournalItem.nameZh, '《深井石庐炊事手记》');
    assert.equal(
      LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.subterranean_cottage_hearth_stewpot_station.nameZh,
      '石庐壁炉铁锅炊事台'
    );

    const mechCtrl = new DungeonMechanismController({ mechanisms: [hearthDef] });
    const restRes = mechCtrl.interact('test_deepwell_hearth_1', null, { mode: 'cook_stew' });
    assert.equal(restRes.ok, true);
    assert.equal(restRes.message.includes(resolveTerm('npc.otto_renn')), true);
  });
});

describe('W6-B9 | Three Deepwell Ecological Floor Bosses: Lexicon, 3D Micro-Voxel Anatomy & Legacy Alias Mapping', () => {
  it('aligns Floor 1/2/3 ecological boss specs with src/i18n/lexicon.js and eliminates legacy sword-skill clones', () => {
    assert.deepEqual(DEEPWELL_ECOLOGICAL_BOSS_IDS, [
      'boss_bellback',
      'boss_glassray',
      'boss_ridge_crab',
    ]);
    assert.equal(DEEPWELL_THREE_LAYER_BOSS_PROGRESSION.length, 3);

    const bellback = LABYRINTH_BOSS_CATALOG.boss_bellback;
    const glassray = LABYRINTH_BOSS_CATALOG.boss_glassray;
    const ridgeCrab = LABYRINTH_BOSS_CATALOG.boss_ridge_crab;

    assert.equal(bellback.nameZh, '钟背猪');
    assert.equal(bellback.nameZh, resolveTerm('boss.bellback', 'zh-CN'));
    assert.equal(bellback.nameEn, resolveTerm('boss.bellback', 'en-US'));
    assert.equal(bellback.deepwellFloor, 1);
    assert.deepEqual(
      bellback.signatureSkills.map((s) => s.nameZh),
      ['重蹄犁地冲撞', '裂钟震鸣', '护崽狂奔']
    );

    assert.equal(glassray.nameZh, '玻璃鳐');
    assert.equal(glassray.nameZh, resolveTerm('boss.glassray', 'zh-CN'));
    assert.equal(glassray.nameEn, resolveTerm('boss.glassray', 'en-US'));
    assert.equal(glassray.deepwellFloor, 2);
    assert.deepEqual(
      glassray.signatureSkills.map((s) => s.nameZh),
      ['滑翔掠水斩翼', '矿晶折光束', '晶棘甩尾']
    );

    assert.equal(ridgeCrab.nameZh, '搬山蟹');
    assert.equal(ridgeCrab.nameZh, resolveTerm('boss.ridge_crab', 'zh-CN'));
    assert.equal(ridgeCrab.nameEn, resolveTerm('boss.ridge_crab', 'en-US'));
    assert.equal(ridgeCrab.deepwellFloor, 3);
    assert.deepEqual(
      ridgeCrab.signatureSkills.map((s) => s.nameZh),
      ['巨螯砸地裂波', '缩壳横推碾压', '泡沫盐雾封路']
    );
    assert.equal(ridgeCrab.breakablePartSpec.partId, 'dorsal_stone_pedestal');

    // Canonical catalog list contains only canonical clean keys
    const catalogIds = LABYRINTH_BOSS_LIST.map((b) => b.id);
    assert.equal(catalogIds.includes('boss_bellback'), true);
    assert.equal(catalogIds.includes('boss_glassray'), true);
    assert.equal(catalogIds.includes('boss_ridge_crab'), true);
  });

  it('constructs genuine articulated 3D micro-voxel anatomical meshes and kinematics for Bellback, Glassray & Ridge Crab', () => {
    // 1. Floor 1 `钟背猪` (`boss_bellback`)
    const bellbackMesh = buildLabyrinthBoss3DMesh('boss_bellback');
    const bellRig = bellbackMesh.userData.bossRig;
    assert.equal(bellRig.kind, 'bellback_boar');
    assert.ok(bellRig.bodyGroup);
    assert.ok(bellRig.bellPivot, 'Bellback Boar must have embedded cracked bronze half-bell pivot');
    assert.ok(bellRig.masonryArchGroup, 'Bellback Boar must have collapsed stone belfry arch masonry');
    assert.ok(bellRig.headPivot, 'Bellback Boar must have tusked boar skull pivot');
    assert.equal(bellRig.quadLegs.length, 4, 'Bellback Boar must be a 4-legged quadrupedal boar');
    const bellStats = countGroupMeshGeometryStats(bellbackMesh);
    assert.equal(bellStats.meshCount >= 7, true);
    assert.equal(bellStats.totalVertices > 400, true);
    assert.equal(bellStats.box.min.y >= -0.05 && bellStats.box.min.y <= 0.12, true);
    animateLabyrinthBoss3D(bellbackMesh, 'attack', 0.65, 0.016);
    awakenLabyrinthBossPhase2(bellbackMesh);
    assert.equal(bellRig.phase2Active, true);

    // 2. Floor 2 `玻璃鳐` (`boss_glassray`)
    const glassrayMesh = buildLabyrinthBoss3DMesh('boss_glassray');
    const rayRig = glassrayMesh.userData.bossRig;
    assert.equal(rayRig.kind, 'glassray_manta');
    assert.ok(rayRig.skimBase);
    assert.ok(rayRig.bodyGroup);
    assert.ok(rayRig.headPivot);
    assert.ok(rayRig.wingLPivot, 'Glassray must have left diamond crystal pectoral wing');
    assert.ok(rayRig.wingRPivot, 'Glassray must have right diamond crystal pectoral wing');
    assert.ok(rayRig.tailPivot, 'Glassray must have salt-crystal spine whip tail');
    const rayStats = countGroupMeshGeometryStats(glassrayMesh);
    assert.equal(rayStats.meshCount >= 6, true);
    assert.equal(rayStats.totalVertices > 400, true);
    animateLabyrinthBoss3D(glassrayMesh, 'attack', 0.8, 0.016);
    assert.equal(Math.abs(rayRig.wingLPivot.rotation.z) > 0, true);

    // 3. Floor 3 `搬山蟹` (`boss_ridge_crab`)
    const crabMesh = buildLabyrinthBoss3DMesh('boss_ridge_crab');
    const crabRig = crabMesh.userData.bossRig;
    assert.equal(crabRig.kind, 'ridge_crab');
    assert.ok(crabRig.dorsalTempleRuinPivot, 'Ridge Crab must carry collapsed stone temple column & mossy pedestal');
    assert.ok(crabRig.dorsalShatteredStumpPivot, 'Ridge Crab must have post-break shattered dorsal pedestal mesh');
    assert.equal(crabRig.dorsalTempleRuinPivot.visible, true);
    assert.equal(crabRig.dorsalShatteredStumpPivot.visible, false);
    assert.ok(crabRig.siegeClawRightPivot);
    assert.ok(crabRig.pincerClawLeftPivot);
    assert.equal(crabRig.crabLegs.length, 6, 'Ridge Crab must have 6 articulated crustacean walking legs');

    // Verify asymmetric siege crusher claw has strictly larger geometry volume/vertices than left cutter claw
    const rightClawStats = countGroupMeshGeometryStats(crabRig.siegeClawRightPivot);
    const leftClawStats = countGroupMeshGeometryStats(crabRig.pincerClawLeftPivot);
    assert.equal(
      rightClawStats.totalVertices > leftClawStats.totalVertices,
      true,
      'Right siege crusher chela must be asymmetrically larger than left cutter chela'
    );

    // Trigger breakable dorsal pedestal visual destruction
    assert.equal(breakRidgeCrabDorsalPedestal3D(crabMesh), true);
    assert.equal(crabRig.dorsalPedestalBroken, true);
    assert.equal(crabRig.dorsalTempleRuinPivot.visible, false);
    assert.equal(crabRig.dorsalShatteredStumpPivot.visible, true);
  });

  it('maps read-only legacy defeated boss IDs losslessly onto boss_bellback, boss_glassray & boss_ridge_crab', () => {
    const legacyBossAliases = Object.entries(LEXICON_LEGACY_ALIASES).filter(([, lexKey]) =>
      ['boss.bellback', 'boss.glassray', 'boss.ridge_crab'].includes(lexKey)
    );
    assert.equal(legacyBossAliases.length >= 3, true);

    for (const [legacyKey, lexKey] of legacyBossAliases) {
      const expectedCanonical =
        lexKey === 'boss.bellback'
          ? 'boss_bellback'
          : lexKey === 'boss.glassray'
            ? 'boss_glassray'
            : 'boss_ridge_crab';
      assert.equal(resolveDeepwellBossId(legacyKey), expectedCanonical);
      assert.equal(resolveDeepwellBossId(`floorboss_f1_${legacyKey}`), expectedCanonical);
      assert.equal(LABYRINTH_BOSS_CATALOG[legacyKey]?.id, expectedCanonical);
      const compatMesh = buildLabyrinthBoss3DMesh(legacyKey);
      assert.equal(compatMesh.userData.bossId, expectedCanonical);
    }

    const normalizedList = normalizeLegacyDefeatedBossIds(
      legacyBossAliases.map(([alias]) => alias)
    );
    assert.deepEqual(normalizedList, ['boss_bellback', 'boss_glassray', 'boss_ridge_crab']);
  });
});

describe('W6-B9 | Multi-Layer Deepwell Progression, Safe-Zone Rest Points & Ecological Combat Mechanics', () => {
  it('progresses across Deepwell Floors 1 -> 2 -> 3 with safe-zone rest hubs, elevator anchors, and all ecological boss mechanics', () => {
    const scene = new THREE.Scene();
    const deepwell = new ProceduralDeepwellLabyrinth3D({
      scene,
      instanceOffset: { x: 2400, y: -65, z: 2400 },
    });

    const party = [
      { id: 'vanguard', name: '盾卫', hp: 90, maxHp: 110, abilities: { CON: 16 }, conditions: ['chilled'], position: { x: -16.5, y: 8.5, z: -13.3 } },
      { id: 'scout', name: '斥候', hp: 72, maxHp: 85, abilities: { CON: 10 }, forcedSaveRoll: 5, conditions: [], position: { x: -15.5, y: 8.5, z: -13.3 } },
    ];

    // --- FLOOR 1: 钟背猪 (boss_bellback) + Safe-Zone Rest Hub ---
    const f1Enter = deepwell.enterDeepwellExpedition(party, { seed: 'w6_b9_deepwell_seed' });
    assert.equal(f1Enter.ok, true);
    assert.equal(f1Enter.floorNumber, 1);
    assert.equal(deepwell.activeFloorData.floorBoss.bossId, 'boss_bellback');
    assert.equal(deepwell.activeFloorData.floorBoss.nameZh, '钟背猪');

    // Safe-zone rest anchors (safe vestibule + campfire supply + elevator anchor)
    assert.equal(LABYRINTH_ROOM_SPECS[LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL].blocksHostiles, true);
    assert.equal(LABYRINTH_ROOM_SPECS[LABYRINTH_ROOM_TYPES.SAFE_HAVEN].blocksHostiles, true);
    const f1SafeAnchors = deepwell.getSafeZoneRestAnchors();
    assert.equal(f1SafeAnchors.length >= 2, true);
    assert.equal(f1SafeAnchors.some((a) => a.facilities.includes('campfire_supply')), true);
    assert.equal(f1SafeAnchors.some((a) => a.facilities.includes('elevator_anchor')), true);
    assert.equal(f1SafeAnchors.some((a) => a.facilities.includes('safe_vestibule')), true);

    const restOut = deepwell.restAtSafeHaven(party);
    assert.equal(restOut.ok, true);
    assert.equal(party[0].hp, party[0].maxHp);
    assert.deepEqual(party[0].conditions, []);

    // Floor 1 Ecological Mechanics: 重蹄犁地冲撞 + 裂钟震鸣 + 50% HP 护崽狂奔
    const obstacles = [{ id: 'old_belfry_barricade_1', destructible: true, destroyed: false }];
    const preZ = party[0].position.z;
    const chargeRes = deepwell.executeActiveBossEcologicalSkill('heavy_hoof_plow_charge', {
      partyUnits: party,
      obstacles,
      chargeDir: { x: 0, z: 1 },
    });
    assert.equal(chargeRes.ok, true);
    assert.equal(chargeRes.skillNameZh, '重蹄犁地冲撞');
    assert.deepEqual(chargeRes.smashedObstacleIds, ['old_belfry_barricade_1']);
    assert.equal(party[0].position.z > preZ, true, 'Plow charge must knock back hit targets');

    const bellRes = deepwell.executeActiveBossEcologicalSkill('cracked_bell_concussion', {
      partyUnits: party,
    });
    assert.equal(bellRes.ok, true);
    assert.equal(bellRes.skillNameZh, '裂钟震鸣');
    assert.equal(bellRes.saveAbility, 'CON');
    assert.equal(bellRes.spawnedRubbleCovers.length, 2);
    assert.equal(party[1].conditions.includes('concussed_stagger'), true, 'Low-CON roll must fail concussion save');

    // Damage Bellback below 50% HP -> triggers `护崽狂奔` speedMultiplier = 1.35
    const f1Boss = deepwell.activeFloorData.floorBoss;
    const halfDmg = Math.ceil(f1Boss.maxHp * 0.55);
    const hitF1 = deepwell.damageActiveBoss(halfDmg, { damageType: 'Thunder' });
    assert.equal(hitF1.ok, true);
    assert.equal(hitF1.triggeredPhase2Now, true);
    assert.equal(f1Boss.speedMultiplier, 1.35);

    // --- FLOOR 2: 玻璃鳐 (boss_glassray) + Stone Pillar Shadow Refraction Evasion ---
    const f2Res = deepwell.nextFloor(party);
    assert.equal(f2Res.ok, true);
    assert.equal(f2Res.floorNumber, 2);
    const f2Boss = deepwell.activeFloorData.floorBoss;
    assert.equal(f2Boss.bossId, 'boss_glassray');
    assert.equal(f2Boss.nameZh, '玻璃鳐');

    const bPos = f2Boss.position;
    const cavernPillar = { id: 'brine_cavern_pillar_1', x: bPos.x, z: bPos.z + 4.0, radiusM: 1.5, destroyed: false };
    const shadowedUnit = { id: 'shadowed', hp: 80, maxHp: 80, position: { x: bPos.x, z: bPos.z + 8.0 } };
    const exposedUnit = { id: 'exposed', hp: 80, maxHp: 80, position: { x: bPos.x + 6.0, z: bPos.z + 4.0 } };

    const beamRes = deepwell.executeActiveBossEcologicalSkill('mineral_crystal_refraction_beam', {
      partyUnits: [shadowedUnit, exposedUnit],
      stonePillars: [cavernPillar],
    });
    assert.equal(beamRes.ok, true);
    assert.equal(beamRes.skillNameZh, '矿晶折光束');
    const shadowedOutcome = beamRes.beamOutcomes.find((o) => o.id === 'shadowed');
    const exposedOutcome = beamRes.beamOutcomes.find((o) => o.id === 'exposed');
    assert.equal(shadowedOutcome.evadedViaPillarShadow, true);
    assert.equal(shadowedOutcome.damageTaken, 0);
    assert.equal(exposedOutcome.evadedViaPillarShadow, false);
    assert.equal(exposedOutcome.damageTaken > 0, true);

    const tailRes = resolveDeepwellBossSkillAction(f2Boss, 'crystal_spine_tail_sweep', {
      partyUnits: [exposedUnit],
    });
    assert.equal(tailRes.ok, true);
    assert.equal(exposedUnit.conditions.includes('brine_bleed'), true);

    // --- FLOOR 3: 搬山蟹 (boss_ridge_crab) + Breakable Dorsal Stone Pedestal & Brine-Foam Denial ---
    const f3Res = deepwell.nextFloor(party);
    assert.equal(f3Res.ok, true);
    assert.equal(f3Res.floorNumber, 3);
    const f3Boss = deepwell.activeFloorData.floorBoss;
    assert.equal(f3Boss.bossId, 'boss_ridge_crab');
    assert.equal(f3Boss.nameZh, '搬山蟹');

    const initialAc = f3Boss.ac;
    const preBreakCrush = deepwell.executeActiveBossEcologicalSkill('retracted_shell_lateral_crush', {
      partyUnits: [{ id: 'frontliner', hp: 100, maxHp: 100 }],
    });
    assert.equal(preBreakCrush.pedestalIntact, true);
    assert.equal(preBreakCrush.shellAcBonus, 3);

    const foamRes = deepwell.executeActiveBossEcologicalSkill('brine_foam_mist_barricade');
    assert.equal(foamRes.ok, true);
    assert.equal(foamRes.spawnedHazardZone.kind, 'brine_foam_mist');

    const slamPillar = { id: 'chasm_bridge_pillar_1', x: 0, z: 2, crushableByChela: true, destroyed: false };
    const slamRes = deepwell.executeActiveBossEcologicalSkill('giant_chela_fissure_slam', {
      partyUnits: [],
      stonePillars: [slamPillar],
    });
    assert.deepEqual(slamRes.crushedPillarIds, ['chasm_bridge_pillar_1']);

    // Shatter dorsal stone pedestal (`背负神殿断柱与苔藓钟座`) and verify permanent armor drop & 3D mesh break
    const partBreakHit = deepwell.damageBossBreakablePart('dorsal_stone_pedestal', 500, {
      damageType: 'Bludgeoning',
    });
    assert.equal(partBreakHit.ok, true);
    assert.equal(partBreakHit.partBreakResult?.brokenNow, true);
    assert.equal(f3Boss.ac, initialAc - 3);
    assert.equal(f3Boss.mesh.userData.bossRig.dorsalPedestalBroken, true);

    const postBreakCrush = deepwell.executeActiveBossEcologicalSkill('retracted_shell_lateral_crush', {
      partyUnits: [{ id: 'frontliner', hp: 100, maxHp: 100 }],
    });
    assert.equal(postBreakCrush.pedestalIntact, false);
    assert.equal(postBreakCrush.shellAcBonus, 0);

    // Inter-floor elevator anchor return + legacy ledger deserialization check
    const elevRes = deepwell.useDeepwellElevatorAnchor(1, party);
    assert.equal(elevRes.ok, true);
    assert.equal(elevRes.floorNumber, 1);
    assert.equal(elevRes.floorBossId, 'boss_bellback');

    const legacyAliasKey = Object.keys(LEXICON_LEGACY_ALIASES).find(
      (k) => LEXICON_LEGACY_ALIASES[k] === 'boss.ridge_crab'
    );
    const snap = deepwell.serialize(party);
    snap.guildSubjugationLedger = [
      {
        entranceId: 'gate_mill_gorge_starter_rift',
        floorNumber: 3,
        difficultyRank: 'C',
        bossId: legacyAliasKey,
        bossNameZh: '旧存档首领',
        guildPointsEarned: 95,
        xpReward: 740,
        claimed: false,
      },
    ];
    const restored = new ProceduralAincradLabyrinth3D({ scene: new THREE.Scene() });
    const deser = restored.deserialize(snap, party);
    assert.equal(deser.ok, true);
    assert.equal(restored.guildSubjugationLedger[0].bossId, 'boss_ridge_crab');
    assert.equal(restored.guildSubjugationLedger[0].bossNameZh, '搬山蟹');

    deepwell.dispose();
    restored.dispose();
  });
});
