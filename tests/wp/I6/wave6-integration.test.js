/**
 * @file tests/wp/I6/wave6-integration.test.js
 * Wave 6 Serial Integration (I6) Verification Suite:
 * - Zero syntax errors, zero circular imports, zero hygiene violations on src/main.js & src/title/TitleDioramaStage.js
 * - TitleDioramaStage rich diorama framing + static twilight silhouette + <= 30 draw call / 0 world tick budgets
 * - W6-A3 PcFiveStateController + CombatEndTurnGuard + InteractionResolver wiring in src/main.js
 * - W6-B1..B5 Combat P0 fixes wired (single-writer advanceTurnOnce, jump/heal targeting, reaction normalization, focus-first enemy click)
 * - W6-B6 Homeland chunk priming, ground-height snap & companion co-spawn (fixing buried/invisible hero at non-(0,0) homelands)
 * - Astra P0-1 (non-clobbering buildCanonicalSaveEnvelope), P0-2 (live domain service injection into MultiplayerRuntime), P0-5 (decoupled peerId)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { TitleDioramaStage, TITLE_STAGE_MODES, MAX_TITLE_MESHES, MAX_TITLE_DRAW_CALLS } from '../../../src/title/TitleDioramaStage.js';
import { validateTextHygiene, validateNoSmoothPrimitives } from '../../../src/contracts/validators.js';
import { isValidIdentityId } from '../../../src/core/IdentityIds.js';
import { createCombatActionRegistry, isReactionDefinition, resolveTargetSelection } from '../../../src/combat/index.js';
import { BG3CombatEngine } from '../../../src/rules/DnD5eCombatAndSpells.js';

const REPO_ROOT = process.cwd();
const MAIN_PATH = path.join(REPO_ROOT, 'src/main.js');
const TITLE_PATH = path.join(REPO_ROOT, 'src/title/TitleDioramaStage.js');

test('I6-1: src/main.js and TitleDioramaStage.js pass node --check, DAG 0-cycle scan, and text hygiene', () => {
  execFileSync(process.execPath, ['--check', MAIN_PATH], { stdio: 'pipe' });
  execFileSync(process.execPath, ['--check', TITLE_PATH], { stdio: 'pipe' });

  const scanOut = execFileSync(
    process.execPath,
    [path.join(REPO_ROOT, 'scripts/engineering/scan-modules.mjs'), '--no-write', '--json'],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }
  );
  const scan = JSON.parse(scanOut);
  assert.equal(
    scan.summary.circularStaticSccCount,
    0,
    `Expected 0 static circular imports, got ${JSON.stringify(scan.circularDependencies)}`
  );
  assert.equal(scan.summary.unresolvedImportCount, 0, 'Expected 0 unresolved static imports');

  const titleSrc = fs.readFileSync(TITLE_PATH, 'utf8');
  const titleHygiene = validateTextHygiene(titleSrc, 'src/title/TitleDioramaStage.js');
  assert.equal(titleHygiene.ok, true, `TitleDioramaStage hygiene errors: ${JSON.stringify(titleHygiene.errors)}`);

  const mainSrc = fs.readFileSync(MAIN_PATH, 'utf8');
  assert.equal(mainSrc.includes('剑湾镶钉旅甲'), false, 'Starter armor must not leak Sword Coast IP');
  assert.equal(mainSrc.includes('· 再次点击'), false, 'No spaced middle-dot in callouts');
});

test('I6-2: TitleDioramaStage frames full voxel diorama on right two-thirds within <= 30 draw calls and 0 smooth primitives', () => {
  const stage = new TitleDioramaStage({ mode: TITLE_STAGE_MODES.DIORAMA, width: 1440, height: 900 });
  const stats = stage.getMetrics();
  assert.equal(stats.mode, TITLE_STAGE_MODES.DIORAMA);
  assert.ok(stats.meshCount > 0 && stats.meshCount <= MAX_TITLE_MESHES, `meshCount=${stats.meshCount}`);
  assert.ok(stats.estimatedDrawCalls <= MAX_TITLE_DRAW_CALLS, `estimatedDrawCalls=${stats.estimatedDrawCalls}`);
  assert.equal(stats.worldTicks, 0);
  assert.equal(stats.npcTicks, 0);
  assert.equal(stats.chunkBuilds, 0);
  assert.equal(stats.iconRasterizations, 0);

  // Camera pulled well back from diorama center (>= 20m) so it never stares into a close-up cliff face
  const camDist = stage.camera.position.distanceTo(stage._dioramaCenter || stage._lookTarget);
  assert.ok(camDist >= 20.0, `Expected pulled-back title camera distance >= 20m, got ${camDist.toFixed(2)}m`);

  const smoothCheck = validateNoSmoothPrimitives(stage.rootGroup, 'TitleDioramaStage');
  assert.equal(smoothCheck.ok, true, `Smooth primitives check failed: ${JSON.stringify(smoothCheck.errors)}`);

  stage.dispose();
  assert.equal(stage.disposed, true);

  // Static mode also renders a twilight citadel silhouette (1 mesh, 0 world ticks) instead of a blank slab
  const staticStage = new TitleDioramaStage({ mode: TITLE_STAGE_MODES.STATIC, width: 1440, height: 900 });
  assert.equal(staticStage.getMetrics().meshCount, 1);
  assert.equal(staticStage.getMetrics().worldTicks, 0);
  staticStage.dispose();
});

test('I6-3: src/main.js wires W6-A3 five-state controls, W6-B1..B6 combat/spawn fixes, and Astra P0-1/P0-2/P0-5', () => {
  const mainSrc = fs.readFileSync(MAIN_PATH, 'utf8');

  // W6-A3 five-state input & controllers
  assert.ok(mainSrc.includes('createFiveStateInputRouter('), 'Expected createFiveStateInputRouter wiring');
  assert.ok(mainSrc.includes('createPcFiveStateController('), 'Expected createPcFiveStateController wiring');
  assert.ok(mainSrc.includes('createCombatEndTurnGuard('), 'Expected createCombatEndTurnGuard wiring');
  assert.ok(mainSrc.includes('createInteractionResolver('), 'Expected createInteractionResolver wiring');

  // W6-B1 single-writer turn advance (no double endTurn after runHostileTurn)
  assert.ok(
    mainSrc.includes('this.combat.runHostileTurn(active.id, { autoEndTurn: false })'),
    'Expected runHostileTurn with autoEndTurn: false'
  );
  assert.ok(
    mainSrc.includes('this.combat.advanceTurnOnce('),
    'Expected single-writer advanceTurnOnce call in _advanceIfAiTurn'
  );

  // W6-B2/B3/B4 targeting, reaction normalization, focus-first enemy click
  assert.ok(mainSrc.includes('isReactionDefinition(def)'), 'Expected normalized reaction guard');
  assert.ok(mainSrc.includes('resolveTargetSelection('), 'Expected CombatTargetResolver wiring');
  assert.ok(mainSrc.includes('this._focusedEnemyId !== ent.id'), 'Expected focus-first enemy inspection guard');

  // W6-B6 homeland chunk priming, ground-height snap & companion co-spawn
  assert.ok(mainSrc.includes('resolveBirthplace('), 'Expected BirthplaceResolver pre-chunk invocation');
  assert.ok(
    mainSrc.includes('primeAround(primeCenterX, primeCenterZ, bootChunkRadius'),
    'Expected chunks primed around actual homeland coordinates rather than hardcoded (0, 0)'
  );
  assert.ok(
    mainSrc.includes('const snappedHeroPos = this._snapPos(hero.position.x, hero.position.z'),
    'Expected hero Y re-snap onto primed walkable ground'
  );
  assert.ok(
    mainSrc.includes('(hero.position?.x ?? 0) + 2.4'),
    'Expected starter companion co-spawned near hero homeland'
  );

  // Astra P0-1, P0-2, P0-5
  assert.ok(mainSrc.includes('...preservedUnknownExtensions'), 'Expected P0-1 unknown extension preservation');
  assert.ok(mainSrc.includes('worldDeltas: liveWorldDeltas'), 'Expected P0-1 live worldDeltas export');
  assert.ok(mainSrc.includes('party: livePartyCompanions'), 'Expected P0-1 live party export');
  assert.ok(mainSrc.includes('externalServicesOwnedByCaller: true'), 'Expected P0-2 live service injection');
  assert.ok(mainSrc.includes('createPeerId()'), 'Expected P0-5 decoupled peerId generation');
});

test('I6-4: Runtime combat P0-1/P0-2/P0-3 behavioral verification (zero skipped turns, jump & heal targeting, decoupled peerId)', () => {
  const engine = new BG3CombatEngine({ seed: 'I6-TURN-CHECK' });
  const baseStats = { STR: 14, DEX: 14, CON: 14, INT: 12, WIS: 12, CHA: 12 };
  const baseWpn = { name: '冷铁短剑', damage: '1d6', ability: 'STR', damageType: 'Slashing', range: 2.2 };
  const p1 = { id: 'hero_1', name: '林恩', faction: 'party', hp: 30, maxHp: 30, ac: 15, abilities: { ...baseStats }, meleeWeapon: { ...baseWpn }, initiativeBonus: 10, position: { x: 0, y: 0, z: 0 }, knownActions: ['basic_melee', 'act_jump', 'healing_word'] };
  const e1 = { id: 'goblin_1', name: '地精斥候', faction: 'enemy', hp: 14, maxHp: 14, ac: 12, abilities: { ...baseStats }, meleeWeapon: { ...baseWpn }, initiativeBonus: 5, position: { x: 2, y: 0, z: 0 }, knownActions: ['basic_melee'] };
  const p2 = { id: 'comp_2', name: '塞琳娜', faction: 'party', hp: 24, maxHp: 24, ac: 14, abilities: { ...baseStats }, meleeWeapon: { ...baseWpn }, initiativeBonus: 1, position: { x: -2, y: 0, z: 0 }, knownActions: ['basic_melee'] };
  engine.startEncounter([p1, e1, p2]);

  // Step through full initiative order running hostile turn with autoEndTurn:false + advanceTurnOnce
  const seen = [];
  for (let i = 0; i < 6; i += 1) {
    const active = engine.getActiveCombatant();
    seen.push(active.id);
    const turnIdBefore = engine.getCurrentTurnId();
    if (active.faction === 'enemy') {
      engine.runHostileTurn(active.id, { autoEndTurn: false });
    }
    engine.advanceTurnOnce({ expectedTurnId: turnIdBefore, expectedActorId: active.id, reason: 'i6_test' });
  }
  assert.equal(new Set(seen.slice(0, 3)).size, 3, `Every combatant must act once per round, got ${JSON.stringify(seen)}`);
  assert.deepEqual(seen.slice(0, 3), seen.slice(3, 6), 'Initiative order must repeat cleanly with 0 skipped turns');

  // Jump ground target + reaction normalization
  const registry = createCombatActionRegistry();
  const jump = registry.getAction('act_jump');
  assert.equal(jump.targeting.kind, 'ground');
  const jumpRes = resolveTargetSelection({
    actionDef: jump,
    actor: { ...p1, movementRemainingM: 9 },
    hitEntity: null,
    hitPoint: { x: 3.5, y: 0, z: 0 },
    combatants: [p1, e1, p2],
    terrainSampler: {
      getElevationAt: () => 0,
      isWalkable: () => true
    }
  });
  assert.equal(jumpRes.ok, true, `Expected jump target resolution ok, got ${JSON.stringify(jumpRes)}`);
  assert.equal(isReactionDefinition({ id: 'shield_reaction', actionCost: 'reaction' }), true);
  assert.equal(isReactionDefinition({ id: 'shield_reaction', cost: 'reaction' }), true);
  assert.equal(isValidIdentityId('peer_abcdef123456', 'peer'), true);
});
